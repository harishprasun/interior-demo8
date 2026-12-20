/* =========================================================
   admin.js – visual website editor (vanilla JS, no server)
   - Sign in with Website ID + password (PBKDF2 hash in the tenant file)
   - Edit text / photos in place, hide/show sections, theme, fonts, business details
   - Per-section undo / redo (3 steps each)
   - Draft lives in this browser (localStorage + IndexedDB for files)
   - Publish writes data/overrides/<id>.json and media/<id>/* to GitHub
     (directly with a GitHub token, or through the optional Cloudflare Worker)
   ========================================================= */
(function () {
  "use strict";
  var d = document, CFG = window.SITE_CONFIG;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var BASE = new URL("../", location.href);
  var SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/;
  var MAX_HISTORY = 3;
  var REQ = { m: { w: 720, h: 900, name: "Mobile", shape: "4:5 portrait" }, t: { w: 1024, h: 768, name: "Tablet", shape: "4:3" }, d: { w: 1600, h: 900, name: "Laptop / desktop", shape: "16:9 wide" } };
  var VREQ = { m: { w: 720, h: 900, name: "Mobile", shape: "4:5" }, t: { w: 1024, h: 768, name: "Tablet", shape: "4:3" }, d: { w: 1920, h: 1080, name: "Desktop", shape: "16:9" } };
  var S = { slug: "", tenant: null, overrides: {}, draft: null, frame: null, pages: [], sections: [], pageKey: "", pubCfg: {} };

  // ---------------- utilities ----------------
  function isObj(o) { return o && typeof o === "object" && !Array.isArray(o); }
  function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }
  function merge(a, b) {
    if (!isObj(b)) return a;
    Object.keys(b).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      if (isObj(b[k]) && isObj(a[k])) a[k] = merge(Object.assign({}, a[k]), b[k]); else a[k] = clone(b[k]);
    });
    return a;
  }
  function toast(msg, ms) { var t = $("#toast"); t.textContent = msg; t.classList.add("is-on"); clearTimeout(t.__t); t.__t = setTimeout(function () { t.classList.remove("is-on"); }, ms || 3200); }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function unhex(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function pbkdf2(pass, saltHex, iter) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(saltHex), iterations: iter }, k, 256);
    }).then(hex);
  }
  function getJSON(path) { return fetch(new URL(path, BASE).href, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function rid() { var a = new Uint8Array(6); crypto.getRandomValues(a); return hex(a.buffer); }
  function fmtMB(b) { return (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + " MB"; }
  function ytId(u) { u = String(u || "").trim(); if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u; var m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ""; }

  // ---------------- IndexedDB file store ----------------
  function db() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open("aakar-media", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("files"); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
  }
  function idbPut(id, rec) { return db().then(function (x) { return new Promise(function (res, rej) { var t = x.transaction("files", "readwrite"); t.objectStore("files").put(rec, id); t.oncomplete = res; t.onerror = function () { rej(t.error); }; }); }); }
  function idbGet(id) { return db().then(function (x) { return new Promise(function (res) { var g = x.transaction("files").objectStore("files").get(id); g.onsuccess = function () { res(g.result); }; g.onerror = function () { res(null); }; }); }); }

  // ---------------- login ----------------
  function lockInfo() { try { return JSON.parse(localStorage.getItem("aakar:lock") || "{}"); } catch (e) { return {}; } }
  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("#loginErr"), f = e.target, slug = f.slug.value.trim().toLowerCase(), pw = f.password.value;
    var L = lockInfo();
    if (L.until && Date.now() < L.until) { err.hidden = false; err.textContent = "Too many attempts. Try again in " + Math.ceil((L.until - Date.now()) / 1000) + " seconds."; return; }
    if (!SLUG_RE.test(slug)) { err.hidden = false; err.textContent = "Website ID can use lowercase letters, numbers and hyphens."; return; }
    if (!window.crypto || !crypto.subtle) { err.hidden = false; err.textContent = "Please open the editor over https."; return; }
    getJSON("data/tenants/" + slug + ".json").then(function (t) {
      if (!t || !t.admin || !t.admin.hash) throw new Error("x");
      return pbkdf2(pw, t.admin.salt, t.admin.iter || 100000).then(function (h) {
        if (h !== t.admin.hash) throw new Error("x");
        localStorage.removeItem("aakar:lock");
        sessionStorage.setItem("aakar:session", JSON.stringify({ slug: slug, exp: Date.now() + 8 * 3600e3 }));
        start(slug, t);
      });
    }).catch(function () {
      var n = (L.n || 0) + 1; localStorage.setItem("aakar:lock", JSON.stringify({ n: n, until: n >= 5 ? Date.now() + 60e3 * Math.min(30, n - 4) : 0 }));
      err.hidden = false; err.textContent = "Website ID or password is not correct.";
    });
  });
  (function resume() {
    try {
      var s = JSON.parse(sessionStorage.getItem("aakar:session") || "null");
      if (s && s.exp > Date.now() && SLUG_RE.test(s.slug)) getJSON("data/tenants/" + s.slug + ".json").then(function (t) { if (t) start(s.slug, t); });
    } catch (e) {}
  })();
  $("#logoutBtn").addEventListener("click", function () { sessionStorage.removeItem("aakar:session"); sessionStorage.removeItem("aakar:token"); location.reload(); });

  // ---------------- start ----------------
  function start(slug, tenant) {
    S.slug = slug; S.tenant = tenant; delete S.tenant.admin;
    S.pubCfg = Object.assign({}, CFG.publish || {}, tenant.publish || {});
    Promise.all([getJSON("data/overrides/" + slug + ".json"), getJSON("data/pages.json")]).then(function (r) {
      S.overrides = r[0] || {}; S.pages = r[1] || [];
      loadDraft();
      $("#login").hidden = true; $("#app").hidden = false;
      $("#viewLive").href = BASE.href + "?c=" + slug;
      buildPages(); buildBusiness(); buildTheme(); buildMedia(); pubInfo();
      openPage("");
    });
  }

  // ---------------- draft + history ----------------
  function dKey() { return "aakar:draft:" + S.slug; }
  function loadDraft() {
    try { S.draft = JSON.parse(localStorage.getItem(dKey()) || "null"); } catch (e) { S.draft = null; }
    if (!S.draft || !isObj(S.draft.data)) S.draft = { v: 1, data: {}, history: {} };
    status();
  }
  function saveDraft() {
    try { localStorage.setItem(dKey(), JSON.stringify(S.draft)); }
    catch (e) { toast("Browser storage is full. Please publish or download a backup."); }
    status();
  }
  function isDirty() { return Object.keys(S.draft.data).length > 0; }
  function status() { var s = $("#status"); if (!s) return; var dirty = S.draft && isDirty(); s.textContent = dirty ? "Unpublished changes (draft saved)" : "Everything is published"; s.classList.toggle("is-dirty", !!dirty); }
  function effective() { return merge(merge(merge({}, clone(S.tenant)), clone(S.overrides)), clone(S.draft.data)); }
  function getPath(o, path) { for (var i = 0; i < path.length; i++) { if (!isObj(o) || !(path[i] in o)) return "__ABSENT__"; o = o[path[i]]; } return clone(o); }
  // record the draft-level values that a patch is about to replace
  function capture(patch, base, path, out) {
    base = base || S.draft.data; path = path || []; out = out || {};
    Object.keys(patch).forEach(function (k) {
      var p = path.concat(k);
      if (isObj(patch[k]) && patch[k] !== null && !(k === "hidden")) {
        var o = out; p.forEach(function (x, i) { if (i < p.length - 1) { o[x] = o[x] || {}; o = o[x]; } });
        var cur = getPath(base, p);
        if (cur === "__ABSENT__" || !isObj(cur)) setPath(out, p, cur === "__ABSENT__" ? "__ABSENT__" : cur);
        else capture(patch[k], base, p, out);
      } else setPath(out, p, getPath(base, p));
    });
    return out;
  }
  function setPath(o, p, v) { for (var i = 0; i < p.length - 1; i++) { if (!isObj(o[p[i]])) o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
  function applyPatch(t, p) {
    Object.keys(p).forEach(function (k) {
      if (k === "__proto__" || k === "constructor") return;
      if (p[k] === "__ABSENT__") { delete t[k]; }
      else if (isObj(p[k]) && k !== "hidden") { if (!isObj(t[k])) t[k] = {}; applyPatch(t[k], p[k]); if (!Object.keys(t[k]).length) delete t[k]; }
      else t[k] = clone(p[k]);
    });
  }
  function hist(sec) { var h = S.draft.history[sec]; if (!h) h = S.draft.history[sec] = { undo: [], redo: [] }; return h; }
  function commit(sec, patch, quiet) {
    var h = hist(sec);
    h.undo.push(capture(patch)); if (h.undo.length > MAX_HISTORY) h.undo.shift();
    h.redo = [];
    applyPatch(S.draft.data, patch);
    saveDraft(); refresh();
    if (!quiet) toast("Saved to draft. Undo available for this section.", 1800);
  }
  function step(sec, from, to) {
    var h = hist(sec); if (!h[from].length) return;
    var p = h[from].pop();
    h[to].push(capture(p)); if (h[to].length > MAX_HISTORY) h[to].shift();
    applyPatch(S.draft.data, p);
    saveDraft(); refresh(); buildBusiness(); buildTheme();
  }
  function refresh() {
    if (S.frame && S.frame.TENANT) S.frame.TENANT.reapply(effective());
    renderSections();
  }

  // ---------------- API used by editor.js inside the iframe ----------------
  window.ADMIN = {
    frameReady: function (w) { S.frame = w; },
    commit: commit,
    toast: toast,
    historyInfo: function (sec) { var h = (S.draft.history || {})[sec] || { undo: [], redo: [] }; return { undo: h.undo.length, redo: h.redo.length }; },
    undo: function (sec) { step(sec, "undo", "redo"); },
    redo: function (sec) { step(sec, "redo", "undo"); },
    toggleSection: function (key) {
      var hidden = ((effective().sections || {}).hidden || []).slice(), i = hidden.indexOf(key);
      if (i >= 0) hidden.splice(i, 1); else hidden.push(key);
      commit(key, { sections: { hidden: hidden } }, true);
      toast(i >= 0 ? "Section will be visible to visitors." : "Section hidden from visitors.");
    },
    reportSections: function (list, pageKey) { S.sections = list; S.pageKey = pageKey; renderSections(); },
    pickImage: function (key, sec, alt) { openImageDialog(key, sec, alt); },
    navigate: function (url) {
      var u = new URL(url); if (u.origin !== location.origin) return;
      u.searchParams.set("c", S.slug); u.searchParams.set("edit", "1");
      $("#site").src = u.pathname + u.search;
      var path = u.pathname.slice(BASE.pathname.length); $("#pageSel").value = path;
    }
  };

  // ---------------- pages + preview ----------------
  function buildPages() {
    var sel = $("#pageSel"); sel.textContent = "";
    var groups = {};
    S.pages.forEach(function (p) { (groups[p.group] = groups[p.group] || []).push(p); });
    Object.keys(groups).forEach(function (g) {
      var og = d.createElement("optgroup"); og.label = g;
      groups[g].forEach(function (p) { var o = d.createElement("option"); o.value = p.path; o.textContent = p.title; og.appendChild(o); });
      sel.appendChild(og);
    });
    sel.addEventListener("change", function () { openPage(sel.value); });
  }
  function openPage(path) {
    S.frame = null; S.sections = []; renderSections();
    $("#site").src = BASE.pathname + path + "?c=" + encodeURIComponent(S.slug) + "&edit=1";
    $("#pageSel").value = path;
  }
  $$(".dev").forEach(function (b) {
    b.addEventListener("click", function () { $$(".dev").forEach(function (x) { x.classList.toggle("is-on", x === b); }); $("#frameWrap").setAttribute("data-dev", b.getAttribute("data-dev")); });
  });
  $$(".tab").forEach(function (t) {
    t.addEventListener("click", function () {
      $$(".tab").forEach(function (x) { x.classList.toggle("is-on", x === t); });
      $$(".panel").forEach(function (p) { p.classList.toggle("is-on", p.getAttribute("data-panel") === t.getAttribute("data-tab")); });
      if (t.getAttribute("data-tab") === "media") buildMedia();
    });
  });

  // ---------------- sections panel ----------------
  function renderSections() {
    var ul = $("#secList"); if (!ul) return; ul.textContent = "";
    var hidden = ((effective().sections || {}).hidden || []);
    if (!S.sections.length) { var li0 = d.createElement("li"); li0.textContent = "Loading page…"; ul.appendChild(li0); return; }
    S.sections.forEach(function (s) {
      var off = hidden.indexOf(s.key) >= 0, h = window.ADMIN.historyInfo(s.key);
      var li = d.createElement("li"); if (off) li.className = "is-off";
      var nm = d.createElement("span"); nm.className = "nm"; nm.textContent = s.label;
      var sm = d.createElement("small"); sm.textContent = off ? "Hidden from visitors" : s.key.indexOf("global.") === 0 ? "On every page" : "Visible"; nm.appendChild(sm);
      nm.addEventListener("click", function () { var el = S.frame && S.frame.document.querySelector('[data-section="' + s.key.replace(/"/g, "") + '"]'); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
      function ib(txt, title, fn, dis, pressed) { var b = d.createElement("button"); b.className = "ib"; b.type = "button"; b.textContent = txt; b.title = title; b.setAttribute("aria-label", title); b.disabled = !!dis; if (pressed != null) b.setAttribute("aria-pressed", String(pressed)); b.addEventListener("click", fn); return b; }
      li.appendChild(nm);
      li.appendChild(ib(off ? "◌" : "◉", off ? "Show section" : "Hide section", function () { window.ADMIN.toggleSection(s.key); }, false, !off));
      li.appendChild(ib("↶", "Undo (" + h.undo + ")", function () { window.ADMIN.undo(s.key); }, !h.undo));
      li.appendChild(ib("↷", "Redo (" + h.redo + ")", function () { window.ADMIN.redo(s.key); }, !h.redo));
      ul.appendChild(li);
    });
  }

  // ---------------- business panel ----------------
  var SOCIAL = { facebook: ["facebook.com", "fb.com"], instagram: ["instagram.com"], youtube: ["youtube.com", "youtu.be"], pinterest: ["pinterest.com", "pinterest.in", "pin.it"] };
  function hostOk(u, hosts) { try { var x = new URL(u); return x.protocol === "https:" && hosts.some(function (h) { return x.hostname === h || x.hostname.slice(-(h.length + 1)) === "." + h; }); } catch (e) { return false; } }
  function buildBusiness() {
    var b = effective().business || {}, f = $("#bizForm");
    ["businessName", "tagline", "shortTag", "phone", "whatsapp", "email", "address", "city", "state", "hours", "mapQuery", "mapsUrl", "whatsappMessage"].forEach(function (k) { f.elements[k].value = b[k] || ""; });
    f.elements.areasServed.value = (b.areasServed || []).join(", ");
    Object.keys(SOCIAL).forEach(function (k) { f.elements[k].value = (b.social || {})[k] || ""; });
    $("#bizName").textContent = b.businessName || "Editor";
  }
  $("#bizForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, err = $("#bizErr"), b = {}, social = {}, problems = [];
    ["businessName", "tagline", "shortTag", "phone", "email", "address", "city", "state", "hours", "mapQuery", "whatsappMessage"].forEach(function (k) { b[k] = f.elements[k].value.trim(); });
    b.whatsapp = f.elements.whatsapp.value.replace(/\D/g, "");
    b.mapsUrl = f.elements.mapsUrl.value.trim();
    b.areasServed = f.elements.areasServed.value.split(",").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 30);
    if (!b.businessName) problems.push("Business name is required.");
    if (b.phone && !/^[0-9+ ()-]{8,20}$/.test(b.phone)) problems.push("Phone number looks wrong.");
    if (b.whatsapp && !/^[0-9]{10,15}$/.test(b.whatsapp)) problems.push("WhatsApp number should be 10 to 15 digits with country code, e.g. 919876543210.");
    if (b.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(b.email)) problems.push("Email address looks wrong.");
    if (b.mapsUrl && !hostOk(b.mapsUrl, ["google.com", "goo.gl", "g.page"])) problems.push("Google Maps link must start with https:// and be a Google Maps link.");
    Object.keys(SOCIAL).forEach(function (k) {
      var v = f.elements[k].value.trim();
      if (v && !hostOk(v, SOCIAL[k])) problems.push(k[0].toUpperCase() + k.slice(1) + " link must be an https:// " + SOCIAL[k][0] + " address.");
      social[k] = v;
    });
    if (problems.length) { err.hidden = false; err.textContent = problems.join(" "); return; }
    err.hidden = true; b.social = social;
    commit("business", { business: b });
    $("#bizName").textContent = b.businessName;
  });

  // ---------------- theme panel ----------------
  var COLOR_LABELS = { accent: "Accent (brass)", deep: "Dark sections", bg: "Page background", surface: "Cards", ink: "Text", accentText: "Accent text" };
  function lum(h) { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function buildTheme() {
    var th = effective().theme || {}, P = window.THEME_PRESETS, F = window.FONT_CHOICES;
    var pre = $("#presets"); pre.textContent = "";
    Object.keys(P).forEach(function (k) {
      var b = d.createElement("button"); b.type = "button"; b.className = "preset" + (th.preset === k ? " is-on" : "");
      var sw = d.createElement("span"); ["bg", "deep", "accent", "ink"].forEach(function (c) { var i = d.createElement("i"); i.style.background = P[k][c]; sw.appendChild(i); });
      b.appendChild(sw); b.appendChild(d.createTextNode(k.replace(/-/g, " ")));
      b.addEventListener("click", function () { commit("theme", { theme: { preset: k, colors: Object.assign({}, P[k]) } }); buildTheme(); });
      pre.appendChild(b);
    });
    var cur = Object.assign({}, P[th.preset] || P["brass-ink"], th.colors || {});
    var box = $("#colors"); box.textContent = "";
    Object.keys(COLOR_LABELS).forEach(function (k) {
      var l = d.createElement("label"), i = d.createElement("input"); i.type = "color"; i.value = cur[k];
      i.addEventListener("change", function () {
        var c = {}; c[k] = i.value; commit("theme", { theme: { colors: c } });
        var t = Object.assign({}, cur, c);
        if (contrast(t.ink, t.bg) < 4.5 || contrast(t.accentText, t.bg) < 4.5) toast("Heads up: text may be hard to read with these colours (low contrast).", 4500);
      });
      l.appendChild(i); l.appendChild(d.createTextNode(COLOR_LABELS[k])); box.appendChild(l);
    });
    function fill(sel, list, val, key) {
      sel.textContent = ""; list.forEach(function (n) { var o = d.createElement("option"); o.value = o.textContent = n; sel.appendChild(o); }); sel.value = val;
      sel.onchange = function () { var f = {}; f[key] = sel.value; commit("theme", { theme: { fonts: f } }); };
    }
    var fonts = th.fonts || {};
    fill($("#fontDisplay"), F.display, fonts.display || "Marcellus", "display");
    fill($("#fontBody"), F.body, fonts.body || "Jost", "body");
  }
  d.addEventListener("click", function (e) {
    var u = e.target.closest("[data-undo]"), r = e.target.closest("[data-redo]");
    if (u) window.ADMIN.undo(u.getAttribute("data-undo")); if (r) window.ADMIN.redo(r.getAttribute("data-redo"));
  });

  // ---------------- quota ----------------
  function quota() { return Object.assign({ images: 200, videos: 30, storageMB: 1024 }, CFG.quota || {}, S.tenant.quota || {}); }
  function usage() {
    var lib = (effective().mediaLibrary || []), u = { images: 0, videos: 0, bytes: 0 };
    lib.forEach(function (m) { if (m.kind === "image") u.images++; if (m.kind === "video") u.videos++; u.bytes += m.bytes || 0; });
    (S.draft.pending || []).forEach(function (m) { if (m.kind === "image") u.images++; if (m.kind === "video") u.videos++; u.bytes += m.bytes || 0; });
    return u;
  }
  function canAdd(kind, bytes) {
    var q = quota(), u = usage();
    if (kind === "image" && u.images + 1 > q.images) return "You have used all " + q.images + " photos in your plan. Extra photos are billed separately. Please contact us to add more.";
    if (kind === "video" && u.videos + 1 > q.videos) return "You have used all " + q.videos + " videos in your plan. Extra videos are billed separately. Please contact us to add more.";
    if (u.bytes + bytes > q.storageMB * 1048576) return "This upload would exceed your " + fmtMB(q.storageMB * 1048576) + " storage. Extra storage is billed separately. Please contact us.";
    return "";
  }
  function meter(label, used, max, unit) {
    var pct = Math.min(100, used / max * 100), m = d.createElement("div"); m.className = "meter" + (pct >= 100 ? " is-full" : pct >= 85 ? " is-warn" : "");
    var t = d.createElement("div"); t.innerHTML = ""; var b = d.createElement("b"); b.textContent = label + ": "; t.appendChild(b); t.appendChild(d.createTextNode(unit === "MB" ? fmtMB(used) + " of " + fmtMB(max) : used + " of " + max));
    var bar = d.createElement("span"), i = d.createElement("i"); i.style.width = pct + "%"; bar.appendChild(i);
    m.appendChild(t); m.appendChild(bar); return m;
  }

  // ---------------- media panel ----------------
  function buildMedia() {
    if (!S.tenant) return;
    var q = quota(), u = usage(), box = $("#quota"); box.textContent = "";
    box.appendChild(meter("Photos", u.images, q.images));
    box.appendChild(meter("Videos", u.videos, q.videos));
    box.appendChild(meter("Storage", u.bytes, q.storageMB * 1048576, "MB"));
    var md = effective().media || {};
    $("#ytReel").value = md.showreelYoutube ? "https://youtu.be/" + md.showreelYoutube : "";
    $("#ytTesti").value = md.testimonialYoutube ? "https://youtu.be/" + md.testimonialYoutube : "";
    var vs = $("#videoSlots"); vs.textContent = "";
    var wrap = d.createElement("div"); wrap.className = "slots";
    Object.keys(VREQ).forEach(function (v) { wrap.appendChild(videoSlot(v, (md.heroVideo || {})[v])); });
    vs.appendChild(wrap);
    var ml = $("#mediaList"); ml.textContent = "";
    (effective().mediaLibrary || []).slice(-40).reverse().forEach(function (m) { var li = d.createElement("li"); var a = d.createElement("span"); a.textContent = m.path.split("/").pop(); var b = d.createElement("span"); b.textContent = m.kind + " · " + fmtMB(m.bytes || 0); li.appendChild(a); li.appendChild(b); ml.appendChild(li); });
    (S.draft.pending || []).forEach(function (m) { var li = d.createElement("li"); li.textContent = "Not yet published: " + m.kind + " · " + fmtMB(m.bytes); ml.appendChild(li); });
  }
  $("#ytSave").addEventListener("click", function () {
    var a = $("#ytReel").value, b = $("#ytTesti").value, ia = ytId(a), ib = ytId(b);
    if ((a && !ia) || (b && !ib)) { toast("Please paste a full YouTube video link."); return; }
    commit("media", { media: { showreelYoutube: ia, testimonialYoutube: ib } });
  });
  function msgBox(el, ok, title, lines) {
    el.className = "msg " + (ok ? "is-ok" : "is-err"); el.textContent = "";
    var b = d.createElement("b"); b.textContent = title; el.appendChild(b);
    if (lines && lines.length) { var ol = d.createElement("ol"); lines.forEach(function (l) { var li = d.createElement("li"); li.textContent = l; ol.appendChild(li); }); el.appendChild(ol); }
  }
  function videoSlot(v, cur) {
    var r = VREQ[v], el = d.createElement("div"); el.className = "slot"; el.setAttribute("data-v", v === "d" ? "d" : v);
    el.innerHTML = '<h4></h4><span class="req"></span><div class="pv"></div><input type="file" accept="video/mp4,video/webm"><div class="msg"></div><button type="button" class="abtn">Remove</button>';
    $("h4", el).textContent = r.name; $(".req", el).textContent = r.w + " × " + r.h + " (" + r.shape + "), 6–10 s, MP4, max 15 MB";
    var pv = $(".pv", el), msg = $(".msg", el);
    if (cur) { var src = S.frame && S.frame.TENANT ? S.frame.TENANT.safeMedia(cur) : ""; if (/^idb:/.test(cur)) idbGet(cur.slice(4)).then(function (rec) { if (rec) addVid(URL.createObjectURL(rec.blob)); }); else if (src) addVid(src); }
    function addVid(s) { pv.textContent = ""; var x = d.createElement("video"); x.src = s; x.muted = true; x.loop = true; x.autoplay = true; x.playsInline = true; pv.appendChild(x); }
    $("button", el).addEventListener("click", function () { var p = { media: { heroVideo: {} } }; p.media.heroVideo[v] = ""; commit("media", p); buildMedia(); });
    $("input", el).addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return;
      var probs = [];
      if (!/^video\/(mp4|webm)$/.test(f.type)) probs.push("Use an MP4 (H.264) or WebM file.");
      if (f.size > 15 * 1048576) probs.push("File is " + fmtMB(f.size) + ". Keep it under 15 MB.");
      var q = canAdd("video", f.size); if (q) { msgBox(msg, false, q); return; }
      var url = URL.createObjectURL(f), probe = d.createElement("video"); probe.preload = "metadata"; probe.muted = true; probe.src = url;
      probe.onloadedmetadata = function () {
        var w = probe.videoWidth, h = probe.videoHeight, dur = probe.duration;
        if (Math.abs(w / h - r.w / r.h) > 0.02) probs.push("Shape is " + w + " × " + h + ". It must be " + r.shape + " (" + r.w + " × " + r.h + ").");
        else if (w < r.w * 0.66) probs.push("Video is only " + w + " × " + h + "; it will look blurry. Export at " + r.w + " × " + r.h + ".");
        if (dur > 15) probs.push("Video is " + Math.round(dur) + " seconds. Trim it to 6–10 seconds.");
        if (probs.length) {
          var ar = r.w + "/" + r.h;
          msgBox(msg, false, "This video needs a fix:", probs.concat([
            "Easy fix: open the free HandBrake app → Dimensions → crop to " + r.w + " × " + r.h + " → Video: H.264, quality 26 → Audio: none.",
            "Or with ffmpeg: ffmpeg -i input.mp4 -t 10 -an -vf \"crop='min(iw,ih*" + ar + ")':'min(ih,iw/(" + ar + "))',scale=" + r.w + ":" + r.h + "\" -c:v libx264 -crf 26 -preset slow -movflags +faststart hero-" + v + ".mp4",
            "Online: Clideo or Kapwing → Crop to " + r.shape + " → Trim → export MP4."]));
          URL.revokeObjectURL(url); e.target.value = ""; return;
        }
        var id = S.slug + "-v" + v + "-" + rid();
        idbPut(id, { blob: f, kind: "video", ext: f.type === "video/webm" ? "webm" : "mp4", w: w, h: h }).then(function () {
          S.draft.pending = (S.draft.pending || []).concat([{ id: id, kind: "video", bytes: f.size }]);
          var p = { media: { heroVideo: {} } }; p.media.heroVideo[v] = "idb:" + id; commit("media", p);
          msgBox(msg, true, "Looks good: " + w + " × " + h + ", " + Math.round(dur) + " s."); addVid(url); buildMedia();
        });
      };
      probe.onerror = function () { msgBox(msg, false, "This file could not be read as a video. Export it again as MP4 (H.264)."); };
    });
    return el;
  }

  // ---------------- image dialog with dimension checks + auto-fix ----------------
  var IMG = { key: "", sec: "", blobs: {}, files: {} };
  function loadImage(file) {
    return new Promise(function (res, rej) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = u; });
  }
  function cropResize(img, r, fx, fy) {
    var tr = r.w / r.h, sr = img.naturalWidth / img.naturalHeight, sw, sh;
    if (sr > tr) { sh = img.naturalHeight; sw = sh * tr; } else { sw = img.naturalWidth; sh = sw / tr; }
    var sx = (img.naturalWidth - sw) * fx, sy = (img.naturalHeight - sh) * fy;
    var c = d.createElement("canvas"); c.width = r.w; c.height = r.h;
    var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, sx, sy, sw, sh, 0, 0, r.w, r.h);
    return new Promise(function (res) { c.toBlob(function (b) { res(b); }, "image/webp", 0.82); });
  }
  function slotEl(v, curSrc) {
    var r = REQ[v], el = d.createElement("div"); el.className = "slot"; el.setAttribute("data-v", v);
    el.innerHTML = '<h4></h4><span class="req"></span><div class="pv"><img alt=""></div><input type="file" accept="image/jpeg,image/png,image/webp"><div class="msg"></div>' +
      '<div class="fix"><label>Move crop left / right<input type="range" min="0" max="100" value="50" data-fx></label><label>Move crop up / down<input type="range" min="0" max="100" value="50" data-fy></label><button type="button" class="abtn abtn--primary" data-fixbtn>Crop &amp; resize for me</button></div>';
    $("h4", el).textContent = r.name; $(".req", el).textContent = r.w + " × " + r.h + " px · " + r.shape;
    if (curSrc) $("img", el).src = curSrc;
    $("input[type=file]", el).addEventListener("change", function (e) { var f = e.target.files[0]; if (f) checkFile(v, el, f); });
    return el;
  }
  function checkFile(v, el, f, auto) {
    var r = REQ[v], msg = $(".msg", el), fix = $(".fix", el);
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { msgBox(msg, false, "Please upload a JPG, PNG or WebP photo."); return Promise.resolve(); }
    if (f.size > 15 * 1048576) { msgBox(msg, false, "This photo is " + fmtMB(f.size) + ". Please use a file under 15 MB."); return Promise.resolve(); }
    return loadImage(f).then(function (img) {
      var w = img.naturalWidth, h = img.naturalHeight, ratioOk = Math.abs(w / h - r.w / r.h) <= 0.02, sizeOk = w >= r.w && h >= r.h;
      IMG.files[v] = img;
      function finish(fx, fy) {
        return cropResize(img, r, fx, fy).then(function (b) { IMG.blobs[v] = b; $("img", el).src = URL.createObjectURL(b); });
      }
      if (ratioOk && sizeOk) { fix.classList.remove("is-on"); msgBox(msg, true, "Perfect fit: " + w + " × " + h + ". Optimised to " + r.w + " × " + r.h + "."); return finish(.5, .5); }
      var probs = [];
      if (!ratioOk) probs.push("Your photo is " + w + " × " + h + " (" + (w / h).toFixed(2) + ":1). This spot needs " + r.shape + " – " + r.w + " × " + r.h + " px.");
      if (!sizeOk) probs.push("It is smaller than " + r.w + " × " + r.h + " and may look blurry on " + r.name.toLowerCase() + " screens. Use a larger original if you can.");
      if (auto) { msgBox(msg, sizeOk, sizeOk ? "Auto-cropped from " + w + " × " + h + " to " + r.w + " × " + r.h + ". Adjust the crop below if needed." : "Auto-cropped, but the photo is small:", sizeOk ? [] : probs.slice(-1)); }
      else msgBox(msg, false, "This photo does not match the size for this spot:", probs.concat([
        "Quick fix: press “Crop & resize for me” below and move the sliders to choose what stays in the frame.",
        "Or resize it yourself in Canva (Resize → Custom size " + r.w + " × " + r.h + "), Photopea (Image → Canvas/Crop) or squoosh.app, then upload again."]));
      fix.classList.add("is-on");
      var fx = $("[data-fx]", el), fy = $("[data-fy]", el);
      fx.disabled = !(w / h > r.w / r.h + 0.005); fy.disabled = !(w / h < r.w / r.h - 0.005);
      function go() { return finish(fx.value / 100, fy.value / 100).then(function () { if (!auto) msgBox(msg, sizeOk, sizeOk ? "Cropped and resized to " + r.w + " × " + r.h + "." : "Cropped. The photo is still small and may look soft.", []); }); }
      $("[data-fixbtn]", el).onclick = go; fx.oninput = fy.oninput = function () { if (IMG.blobs[v]) go(); };
      if (auto) return go(); else IMG.blobs[v] = null;
    }).catch(function () { msgBox(msg, false, "This file could not be opened as an image."); });
  }
  function openImageDialog(key, sec, alt) {
    IMG = { key: key, sec: sec, blobs: {}, files: {} };
    var slots = $("#slots"); slots.textContent = "";
    var pic = S.frame && S.frame.document.querySelector('picture[data-img="' + key.replace(/"/g, "") + '"]');
    var srcs = pic ? { m: pic.querySelectorAll("source")[0].srcset, t: pic.querySelectorAll("source")[1].srcset, d: pic.querySelector("img").currentSrc || pic.querySelector("img").src } : {};
    ["m", "t", "d"].forEach(function (v) { slots.appendChild(slotEl(v, srcs[v])); });
    $("#imgAlt").value = alt || "";
    $("#oneFile").value = "";
    $("#imgDlg").showModal();
  }
  $("#oneFile").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    Promise.all(["m", "t", "d"].map(function (v) { return checkFile(v, $('.slot[data-v="' + v + '"]', $("#slots")), f, true); }));
  });
  $("#imgDlg").addEventListener("close", function () {
    var act = $("#imgDlg").returnValue;
    if (act === "reset") { var p = { images: {} }; p.images[IMG.key] = "__ABSENT__"; commit(IMG.sec, p); return; }
    if (act !== "apply") return;
    var vs = Object.keys(IMG.blobs).filter(function (v) { return IMG.blobs[v]; });
    var alt = $("#imgAlt").value.trim().slice(0, 200);
    var cur = (effective().images || {})[IMG.key] || {};
    if (!vs.length) { if (alt !== (cur.alt || "")) { var pa = { images: {} }; pa.images[IMG.key] = Object.assign({}, cur, { alt: alt }); commit(IMG.sec, pa); } return; }
    var bytes = vs.reduce(function (s, v) { return s + IMG.blobs[v].size; }, 0), q = canAdd("image", bytes);
    if (q) { toast(q, 6000); return; }
    var set = Object.assign({}, cur, { alt: alt }), pending = [];
    Promise.all(vs.map(function (v) {
      var id = S.slug + "-" + rid() + "-" + v; set[v] = "idb:" + id;
      pending.push({ id: id, kind: "image", bytes: IMG.blobs[v].size, part: v });
      return idbPut(id, { blob: IMG.blobs[v], kind: "image", ext: "webp" });
    })).then(function () {
      // a set of up to three crops counts as one photo in the plan
      pending.forEach(function (p, i) { if (i) p.kind = "image-part"; });
      S.draft.pending = (S.draft.pending || []).concat(pending);
      var p = { images: {} }; p.images[IMG.key] = set; commit(IMG.sec, p);
    });
  });

  // ---------------- backup / discard ----------------
  $("#exportBtn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify({ slug: S.slug, savedAt: new Date().toISOString(), draft: S.draft }, null, 1)], { type: "application/json" });
    var a = d.createElement("a"); a.href = URL.createObjectURL(blob); a.download = S.slug + "-draft-backup.json"; a.click();
  });
  $("#importFile").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) {
      var j = JSON.parse(t); if (!j || j.slug !== S.slug || !isObj(j.draft) || !isObj(j.draft.data)) throw new Error();
      S.draft = { v: 1, data: j.draft.data, history: j.draft.history || {}, pending: j.draft.pending || [] }; saveDraft(); refresh(); buildBusiness(); buildTheme(); toast("Backup restored.");
    }).catch(function () { toast("That backup file is not valid for this website."); });
  });
  $("#discardBtn").addEventListener("click", function () {
    if (!confirm("Discard all unpublished changes? This cannot be undone.")) return;
    S.draft = { v: 1, data: {}, history: {} }; saveDraft(); refresh(); buildBusiness(); buildTheme(); buildMedia(); toast("Draft discarded.");
  });

  // ---------------- publishing ----------------
  function pubInfo() {
    var m = S.pubCfg.mode === "worker" ? "Publishing goes through your secure publishing service." : "Publishing needs the publishing key we gave you (a GitHub access token). It is kept only in this browser.";
    $("#pubInfo").textContent = m + " After publishing, the live site updates in about 1 minute.";
  }
  $("#forgetToken").addEventListener("click", function () { localStorage.removeItem("aakar:token:" + S.slug); sessionStorage.removeItem("aakar:token"); toast("Publishing key removed from this browser."); });
  $("#publishBtn").addEventListener("click", function () {
    if (!isDirty() && !(S.draft.pending || []).length) { toast("Nothing new to publish."); return; }
    var worker = S.pubCfg.mode === "worker";
    $("#pubBody").textContent = "";
    var p = d.createElement("p"); p.className = "hint";
    var n = Object.keys((S.draft.data.content || {})).length, im = Object.keys(S.draft.data.images || {}).length;
    p.textContent = "You are about to publish " + n + " text change(s), " + im + " photo change(s) and any theme, section or business updates. Visitors will see them in about a minute. Undo history is cleared after publishing.";
    $("#pubBody").appendChild(p);
    $("#tokenWrap").firstChild.nodeValue = worker ? "Confirm your password" : "Publishing key";
    $("#token").value = worker ? "" : (sessionStorage.getItem("aakar:token") || localStorage.getItem("aakar:token:" + S.slug) || "");
    $("#rememberWrap").hidden = worker;
    $("#pubErr").hidden = true; $("#pubProg").hidden = true;
    $("#pubDlg").showModal();
  });
  $("#pubGo").addEventListener("click", function (e) {
    e.preventDefault();
    var secret = $("#token").value.trim(), worker = S.pubCfg.mode === "worker";
    if (!secret) { showPubErr(worker ? "Please enter your password." : "Please enter your publishing key."); return; }
    if (!worker) { sessionStorage.setItem("aakar:token", secret); if ($("#remember").checked) localStorage.setItem("aakar:token:" + S.slug, secret); }
    $("#pubGo").disabled = true; $("#pubProg").hidden = false; prog(0.05);
    publish(secret, worker).then(function () {
      prog(1); $("#pubDlg").close(); toast("Published! Your live site updates in about a minute.", 5000);
    }).catch(function (err) { showPubErr(err && err.message ? err.message : "Publishing failed."); }).then(function () { $("#pubGo").disabled = false; });
  });
  function showPubErr(m) { var e = $("#pubErr"); e.hidden = false; e.textContent = m; }
  function prog(x) { $("#pubProg span").style.width = Math.round(x * 100) + "%"; }
  function b64(blob) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(",")[1]); }; r.readAsDataURL(blob); }); }
  function b64text(s) { return btoa(unescape(encodeURIComponent(s))); }
  function gh(secret, method, path, body) {
    var repo = S.pubCfg.repo || "";
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) return Promise.reject(new Error("Publishing is not set up yet (repository missing). Please contact us."));
    return fetch("https://api.github.com/repos/" + repo + "/contents/" + path + (method === "GET" ? "?ref=" + encodeURIComponent(S.pubCfg.branch || "main") : ""), {
      method: method, headers: { Authorization: "Bearer " + secret, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (method === "GET" && r.status === 404) return null;
      if (r.status === 401 || r.status === 403) throw new Error("The publishing key was refused. Check that it is correct and has not expired.");
      if (!r.ok) throw new Error("GitHub returned an error (" + r.status + "). Please try again.");
      return r.json();
    });
  }
  function putFile(secret, worker, path, contentB64, message) {
    if (worker) {
      return fetch(S.pubCfg.workerUrl.replace(/\/$/, "") + "/publish-file", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: S.slug, password: secret, path: path, content: contentB64 }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Publishing service error (" + r.status + ")."); return j; }); });
    }
    return gh(secret, "GET", path).then(function (cur) {
      return gh(secret, "PUT", path, { message: message, content: contentB64, branch: S.pubCfg.branch || "main", sha: cur ? cur.sha : undefined });
    });
  }
  function publish(secret, worker) {
    if (worker && !/^https:\/\/[A-Za-z0-9.-]+\.workers\.dev(\/|$)/.test(S.pubCfg.workerUrl || "")) return Promise.reject(new Error("Publishing service address is not configured."));
    var final = merge(clone(S.overrides) || {}, clone(S.draft.data));
    var refs = [];
    (function walk(o) { Object.keys(o || {}).forEach(function (k) { if (typeof o[k] === "string" && o[k].indexOf("idb:") === 0) refs.push({ o: o, k: k, id: o[k].slice(4) }); else if (isObj(o[k])) walk(o[k]); }); })(final);
    final.mediaLibrary = final.mediaLibrary || [];
    var total = refs.length + 1, done = 0, chain = Promise.resolve();
    refs.forEach(function (ref) {
      chain = chain.then(function () { return idbGet(ref.id); }).then(function (rec) {
        if (!rec) throw new Error("A file in your draft is missing from this browser. Upload it again.");
        var path = "media/" + S.slug + "/" + ref.id + "." + (rec.ext || "webp");
        return b64(rec.blob).then(function (c) { return putFile(secret, worker, path, c, "Upload " + path); }).then(function () {
          ref.o[ref.k] = path;
          var pend = (S.draft.pending || []).filter(function (p) { return p.id === ref.id; })[0];
          final.mediaLibrary.push({ path: path, kind: pend && pend.kind === "image-part" ? "image-part" : rec.kind, bytes: rec.blob.size, date: new Date().toISOString().slice(0, 10) });
          prog(++done / total);
        });
      });
    });
    return chain.then(function () {
      final.updated = new Date().toISOString();
      return putFile(secret, worker, "data/overrides/" + S.slug + ".json", b64text(JSON.stringify(final, null, 1)), "Publish website changes for " + S.slug);
    }).then(function () {
      S.overrides = final; S.draft = { v: 1, data: {}, history: {} }; saveDraft(); refresh(); buildMedia();
    });
  }
})();
