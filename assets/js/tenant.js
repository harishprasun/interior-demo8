/* =========================================================
   tenant.js – multi-tenant engine
   URL ?c=<slug> selects a customer. Loads
     data/tenants/<slug>.json   (from Excel, owner-controlled)
     data/overrides/<slug>.json (published from the admin dashboard)
   and applies business details, theme, menu, sections, text and images.
   Everything is written with textContent / validated URLs (no innerHTML).
   ========================================================= */
(function () {
  "use strict";
  if (window.__LOCKED__) return;
  var d = document, html = d.documentElement, body = d.body;
  var ROOT = body.getAttribute("data-root") || "./";
  var BASE = new URL(ROOT, location.href);                 // absolute site root (works in any repo sub-folder)
  var params = new URLSearchParams(location.search);
  var EDIT = params.get("edit") === "1" && window.self !== window.top;
  var SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/;

  // ---------- helpers ----------
  function isObj(o) { return o && typeof o === "object" && !Array.isArray(o); }
  function merge(a, b) {
    if (!isObj(b)) return a;
    Object.keys(b).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      if (isObj(b[k]) && isObj(a[k])) a[k] = merge(Object.assign({}, a[k]), b[k]);
      else a[k] = b[k];
    });
    return a;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o || {})); }
  function getJSON(path) {
    return fetch(new URL(path, BASE).href, { cache: "no-cache", credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function () { return null; });
  }
  function digits(s) { return String(s || "").replace(/[^0-9]/g, ""); }
  function safeHttps(u, hosts) {
    try {
      var x = new URL(String(u));
      if (x.protocol !== "https:") return "";
      if (hosts && !hosts.some(function (h) { return x.hostname === h || x.hostname.slice(-(h.length + 1)) === "." + h; })) return "";
      return x.href;
    } catch (e) { return ""; }
  }
  var SOCIAL_HOSTS = { facebook: ["facebook.com", "fb.com"], instagram: ["instagram.com"], youtube: ["youtube.com", "youtu.be"], pinterest: ["pinterest.com", "pinterest.in", "pin.it"] };
  // Media URLs allowed in content: our own files, Unsplash, raw GitHub, and (in the editor only) blob previews
  function safeMedia(u) {
    u = String(u || "");
    if (/^(assets|media)\/[A-Za-z0-9/_.\-]+$/.test(u) && u.indexOf("..") < 0) return new URL(u, BASE).href;
    if (EDIT && /^blob:/.test(u)) return u;
    return safeHttps(u, ["images.unsplash.com", "raw.githubusercontent.com"]);
  }
  function setText(el, v) {
    v = String(v == null ? "" : v);
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) { n.nodeValue = v + (/\s$/.test(n.nodeValue) ? " " : ""); return; }
    }
    if (!el.children.length) el.textContent = v;
    else el.insertBefore(d.createTextNode(v + " "), el.firstChild);
  }
  function getText(el) {
    for (var i = 0; i < el.childNodes.length; i++) { var n = el.childNodes[i]; if (n.nodeType === 3 && n.nodeValue.trim()) return n.nodeValue.trim(); }
    return el.textContent.trim();
  }

  // ---------- which tenant? ----------
  var slug = (params.get("c") || "").toLowerCase();
  try { if (!slug) slug = sessionStorage.getItem("tenant") || ""; } catch (e) {}
  if (!SLUG_RE.test(slug)) slug = (window.SITE_CONFIG && window.SITE_CONFIG.defaultTenant) || "";
  if (slug && !SLUG_RE.test(slug)) slug = "";

  var CFG = clone(window.SITE_CONFIG);
  CFG.content = {}; CFG.images = {};

  function load() {
    if (!slug) return Promise.resolve();
    return Promise.all([getJSON("data/tenants/" + slug + ".json"), getJSON("data/overrides/" + slug + ".json")]).then(function (r) {
      if (!r[0]) { slug = ""; return; }                     // unknown customer → default demo
      try { sessionStorage.setItem("tenant", slug); } catch (e) {}
      var t = r[0]; delete t.admin;                           // never keep the password hash in memory
      merge(CFG, t);
      if (r[1]) merge(CFG, r[1]);
    });
  }
  function draftKey() { return "aakar:draft:" + (slug || "_default"); }
  function applyDraft() {
    if (!EDIT) return Promise.resolve();
    try { var dr = JSON.parse(localStorage.getItem(draftKey()) || "null"); if (dr && dr.data) merge(CFG, dr.data); } catch (e) {}
    return resolveIdb();
  }
  // Editor previews: images stored in IndexedDB as "idb:<id>" → blob URLs
  var blobCache = {};
  function idbGet(id) {
    return new Promise(function (res) {
      try {
        var rq = indexedDB.open("aakar-media", 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore("files"); };
        rq.onsuccess = function () { var tx = rq.result.transaction("files", "readonly").objectStore("files").get(id); tx.onsuccess = function () { res(tx.result || null); }; tx.onerror = function () { res(null); }; };
        rq.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function resolveIdb() {
    var jobs = [];
    function walk(o) {
      Object.keys(o || {}).forEach(function (k) {
        var v = o[k];
        if (typeof v === "string" && v.indexOf("idb:") === 0) {
          var id = v.slice(4);
          if (blobCache[id]) { o[k] = blobCache[id]; return; }
          jobs.push(idbGet(id).then(function (rec) { if (rec && rec.blob) { blobCache[id] = URL.createObjectURL(rec.blob); o[k] = blobCache[id]; } }));
        } else if (isObj(v)) walk(v);
      });
    }
    walk(CFG.images); walk(CFG.media);
    return Promise.all(jobs);
  }

  // ---------- apply ----------
  function applyTheme() {
    var th = CFG.theme || {}, P = window.THEME_PRESETS || {};
    var c = Object.assign({}, P[th.preset] || P["brass-ink"] || {}, th.colors || {});
    var map = { bg: "--c-bg", surface: "--c-surface", soft: "--c-soft", ink: "--c-ink", muted: "--c-muted", deep: "--c-deep", deep2: "--c-deep-2", accent: "--c-accent", accentInk: "--c-accent-ink", accentText: "--c-accent-text" };
    Object.keys(map).forEach(function (k) { if (/^#[0-9a-fA-F]{3,8}$/.test(c[k] || "")) html.style.setProperty(map[k], c[k]); });
    var meta = d.querySelector('meta[name="theme-color"]'); if (meta && c.deep) meta.setAttribute("content", c.deep);
    var F = window.FONT_CHOICES || { display: [], body: [], bundled: [] }, f = th.fonts || {}, load = [];
    if (F.display.indexOf(f.display) >= 0) { html.style.setProperty("--f-display", '"' + f.display + '",Georgia,serif'); if (F.bundled.indexOf(f.display) < 0) load.push(f.display); }
    if (F.body.indexOf(f.body) >= 0) { html.style.setProperty("--f-body", '"' + f.body + '",system-ui,sans-serif'); if (F.bundled.indexOf(f.body) < 0) load.push(f.body); }
    var old = d.getElementById("gfonts"); if (old) old.remove();
    if (load.length) {
      var l = d.createElement("link"); l.id = "gfonts"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?" + load.map(function (n) { return "family=" + encodeURIComponent(n).replace(/%20/g, "+") + ":wght@300;400;500;600"; }).join("&") + "&display=swap";
      d.head.appendChild(l);
    }
  }

  function applyBusiness() {
    var b = CFG.business || {};
    var bind = {
      businessName: b.businessName, tagline: b.tagline, shortTag: b.shortTag, phone: b.phone, email: b.email, address: b.address,
      city: b.city, state: b.state, hours: b.hours, year: String(new Date().getFullYear()),
      areasText: (b.areasServed || []).join(", ")
    };
    d.querySelectorAll("[data-bind]").forEach(function (el) {
      var k = el.getAttribute("data-bind"); if (bind[k] != null && bind[k] !== "") el.textContent = bind[k];
    });
    var wa = digits(b.whatsapp), tel = digits(b.phone);
    var mapHref = safeHttps(b.mapsUrl, ["google.com", "goo.gl", "maps.app.goo.gl", "g.page"]) || ("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(b.mapQuery || b.address || ""));
    d.querySelectorAll("[data-link]").forEach(function (a) {
      var t = a.getAttribute("data-link"), href = "";
      if (t === "tel") href = tel ? "tel:+" + (tel.length === 10 ? "91" + tel : tel) : "";
      else if (t === "whatsapp") href = wa ? "https://wa.me/" + wa + "?text=" + encodeURIComponent(a.getAttribute("data-wa-text") || b.whatsappMessage || "Hello") : "";
      else if (t === "email") href = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(b.email || "") ? "mailto:" + b.email : "";
      else if (t === "map") href = mapHref;
      else if (SOCIAL_HOSTS[t]) href = safeHttps((b.social || {})[t], SOCIAL_HOSTS[t]);
      if (href) { a.setAttribute("href", href); a.classList.remove("is-empty-link"); if (/^https:/.test(href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; } }
      else if (SOCIAL_HOSTS[t]) a.classList.add("is-empty-link");
      else a.setAttribute("href", "#");
    });
    d.querySelectorAll("[data-areas]").forEach(function (ul) {
      ul.textContent = "";
      (b.areasServed || []).forEach(function (n) { var li = d.createElement("li"); li.textContent = n; ul.appendChild(li); });
    });
    d.querySelectorAll("[data-map]").forEach(function (m) {
      if (m.querySelector("iframe")) m.querySelector("iframe").remove();
      var q = b.mapQuery || b.address; if (!q) return;
      var f = d.createElement("iframe");
      f.src = "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed";
      f.title = "Map showing " + (b.businessName || "our location"); f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade";
      m.appendChild(f);
    });
    if (b.businessName) d.title = d.title.replace(/Aakar Interiors/g, b.businessName);
    // structured data → tenant values
    d.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try {
        var j = JSON.parse(s.textContent);
        if (j["@id"] === "#business") {
          j.name = b.businessName; j.telephone = b.phone; j.email = b.email;
          j.address = { "@type": "PostalAddress", streetAddress: b.address, addressLocality: b.city, addressRegion: b.state, addressCountry: "IN" };
          j.areaServed = (b.areasServed || []).map(function (n) { return { "@type": "City", name: n }; });
          j.sameAs = Object.keys(b.social || {}).map(function (k) { return safeHttps(b.social[k]); }).filter(Boolean);
          j.url = CFG.siteUrl;
          s.textContent = JSON.stringify(j);
        }
      } catch (e) {}
    });
    var canon = d.querySelector("link[data-canon]");
    if (canon && CFG.siteUrl) {
      var path = location.pathname.slice(BASE.pathname.length).replace(/index\.html$/, "");
      canon.href = CFG.siteUrl.replace(/\/?$/, "/") + path;
      var og = d.querySelector('meta[property="og:url"]'); if (og) og.content = canon.href;
    }
  }

  function applyContent() {
    var c = CFG.content || {};
    d.querySelectorAll("[data-edit]").forEach(function (el) {
      var k = el.getAttribute("data-edit");
      if (!el.hasAttribute("data-default")) el.setAttribute("data-default", getText(el));
      if (Object.prototype.hasOwnProperty.call(c, k) && typeof c[k] === "string") setText(el, c[k].slice(0, 2000));
      else if (EDIT) setText(el, el.getAttribute("data-default"));
    });
    var im = CFG.images || {};
    d.querySelectorAll("picture[data-img]").forEach(function (p) {
      var k = p.getAttribute("data-img"), img = p.querySelector("img"), s = p.querySelectorAll("source");
      if (!p.__orig) p.__orig = { m: s[0] && s[0].srcset, t: s[1] && s[1].srcset, d: img.getAttribute("src"), ds: img.getAttribute("srcset"), alt: img.alt };
      var v = im[k], o = p.__orig;
      var m = v && safeMedia(v.m), t = v && safeMedia(v.t), dd = v && safeMedia(v.d);
      if (s[0]) s[0].srcset = m || o.m;
      if (s[1]) s[1].srcset = t || o.t;
      img.src = dd || o.d;
      if (dd) img.removeAttribute("srcset"); else if (o.ds) img.setAttribute("srcset", o.ds);
      img.alt = (v && typeof v.alt === "string") ? v.alt.slice(0, 200) : o.alt;
      // keep lightbox in sync
      var btn = p.closest("[data-full]"); if (btn) btn.setAttribute("data-full", dd || o.d);
    });
  }

  function applySections() {
    var hidden = ((CFG.sections || {}).hidden) || [];
    d.querySelectorAll("[data-section]").forEach(function (s) {
      var off = hidden.indexOf(s.getAttribute("data-section")) >= 0;
      if (EDIT) { s.classList.toggle("ed-hidden", off); s.removeAttribute("data-hidden-by-tenant"); }
      else if (off) s.setAttribute("data-hidden-by-tenant", "");
      else s.removeAttribute("data-hidden-by-tenant");
    });
  }

  function applyMenu() {
    var V = ((CFG.menu || {}).visible) || [];
    function parent(k) { var i = k.lastIndexOf("/"); return i > 0 ? k.slice(0, i) : ""; }
    function show(k) {
      if (!V.length || !k) return true;
      if (V.indexOf(k) >= 0) return true;
      if (V.some(function (v) { return v.indexOf(k + "/") === 0; })) return true;
      var p = parent(k);
      if (p && V.indexOf(p) >= 0 && !V.some(function (v) { return v.indexOf(p + "/") === 0; })) return true;
      return false;
    }
    d.querySelectorAll(".nav [data-page], .drawer [data-page], .ftr [data-page]").forEach(function (li) {
      if (show(li.getAttribute("data-page"))) li.removeAttribute("data-hidden-by-tenant"); else li.setAttribute("data-hidden-by-tenant", "");
    });
  }

  function applyMedia() {
    var md = CFG.media || {};
    var hv = md.heroVideo || {}, v = d.querySelector("[data-hero-video]");
    if (v) {
      var w = innerWidth, src = safeMedia(w < 600 ? (hv.m || hv.t || hv.d) : w < 1024 ? (hv.t || hv.d || hv.m) : (hv.d || hv.t || hv.m));
      if (src && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        v.src = src; v.hidden = false; v.autoplay = true; v.muted = true;
        v.play && v.play().catch(function () {});
      } else { v.hidden = true; v.removeAttribute("src"); }
    }
    var yt = /^[A-Za-z0-9_-]{11}$/;
    d.querySelectorAll("[data-reel-play]").forEach(function (b) { b.setAttribute("data-yt", yt.test(md.showreelYoutube || "") ? md.showreelYoutube : ""); });
    var vt = d.querySelector("[data-video-testimonial]");
    if (vt) { var ok = yt.test(md.testimonialYoutube || ""); vt.hidden = !ok; var bt = vt.querySelector("[data-yt]"); if (bt) bt.setAttribute("data-yt", ok ? md.testimonialYoutube : ""); }
  }

  // Keep the customer in the URL when moving between pages
  function rewriteLinks() {
    var fileMode = location.protocol === "file:";
    d.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (!h || h[0] === "#" || /^(https?:|mailto:|tel:|javascript:)/i.test(h)) return;
      if (!a.__orig) a.__orig = h;
      var u = new URL(a.__orig, location.href);
      if (fileMode && /\/$/.test(u.pathname)) u.pathname += "index.html";
      if (slug) u.searchParams.set("c", slug);
      if (EDIT) u.searchParams.set("edit", "1");
      a.setAttribute("href", fileMode ? u.href : u.pathname + u.search + u.hash);
    });
  }

  function applyAll() {
    applyTheme(); applyBusiness(); applyContent(); applySections(); applyMenu(); applyMedia(); rewriteLinks();
  }

  window.TENANT = {
    get slug() { return slug; }, get config() { return CFG; }, root: ROOT, base: BASE.href, edit: EDIT,
    draftKey: draftKey, setText: setText, getText: getText, safeMedia: safeMedia,
    reapply: function (data) {              // used by the admin editor
      CFG = merge(clone(window.SITE_CONFIG), data || {}); CFG.content = CFG.content || {}; CFG.images = CFG.images || {};
      return resolveIdb().then(function () { applyAll(); d.dispatchEvent(new CustomEvent("tenant:applied")); });
    }
  };

  load().then(applyDraft).then(function () {
    applyAll();
    html.classList.remove("tl");
    window.__TENANT_READY__ = true;
    d.dispatchEvent(new CustomEvent("tenant:ready"));
    if (EDIT) {
      var s = d.createElement("script"); s.src = ROOT + "admin/editor.js"; d.body.appendChild(s);
      var l = d.createElement("link"); l.rel = "stylesheet"; l.href = ROOT + "admin/editor.css"; d.head.appendChild(l);
    }
  });
})();
