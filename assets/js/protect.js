/* =========================================================
   protect.js – loaded in <head>. Deterrents only:
   no website shown in a browser can be made 100% copy-proof.
   1. Domain lock: the site renders only on allowed hosts, so a mirrored
      copy (HTTrack, "Save page as", AI cloning tools) opens blank.
   2. Clickjacking guard: refuses to render inside foreign iframes.
   3. Blocks right-click, drag, save/view-source/devtools shortcuts.
   ========================================================= */
(function () {
  "use strict";
  var d = document, html = d.documentElement, cfg = (window.SITE_CONFIG || {}).protection || {};
  html.classList.remove("nojs");
  html.classList.add("js", "tl");

  var inAdmin = false;
  try { inAdmin = window.self !== window.top && window.top.location.origin === location.origin && /\/admin\//.test(window.top.location.pathname); } catch (e) { inAdmin = false; }

  // ---- clickjacking: only our own admin may frame the site
  if (window.self !== window.top && !inAdmin) {
    html.classList.add("locked");
    try { window.top.location = window.self.location.href; } catch (e) {}
  }

  // ---- domain lock
  function hostAllowed() {
    if (cfg.enabled === false) return true;
    if (location.protocol === "file:") return !!cfg.allowFileOpen;
    var h = location.hostname.toLowerCase();
    return (cfg.allowedHosts || []).some(function (p) {
      p = String(p).toLowerCase();
      if (p.indexOf("*.") === 0) { var s = p.slice(1); return h.length > s.length && h.slice(-s.length) === s; }
      return h === p;
    });
  }
  if (!hostAllowed()) {
    html.classList.add("locked");
    d.addEventListener("DOMContentLoaded", function () {
      // remove real content so the copy is useless, then explain
      var site = d.querySelector(".site"); if (site) site.textContent = "";
      d.querySelectorAll("img,source,video,iframe").forEach(function (n) { n.removeAttribute("src"); n.removeAttribute("srcset"); });
      var m = d.createElement("div"); m.className = "lockmsg";
      m.textContent = "This copy of the website is not authorised. Please visit the official website.";
      d.body.appendChild(m);
    });
    window.__LOCKED__ = true;
    return;
  }

  if (inAdmin || cfg.enabled === false) return;

  // ---- interaction deterrents
  function isField(t) { return t && (t.closest && t.closest("input,textarea,select,[contenteditable='true']")); }
  if (cfg.blockContextMenu !== false) {
    d.addEventListener("contextmenu", function (e) { if (!isField(e.target)) e.preventDefault(); });
  }
  d.addEventListener("dragstart", function (e) { if (e.target && /^(IMG|PICTURE|VIDEO|A)$/.test(e.target.tagName)) e.preventDefault(); });
  d.addEventListener("selectstart", function (e) { if (e.target && e.target.closest && e.target.closest("picture,video,.tile,.lb")) e.preventDefault(); });
  if (cfg.blockShortcuts !== false) {
    d.addEventListener("keydown", function (e) {
      var k = (e.key || "").toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (k === "f12" ||
          (mod && (k === "s" || k === "u" || k === "p")) ||
          (mod && e.shiftKey && (k === "i" || k === "j" || k === "c")) ||
          (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "u"))) {
        e.preventDefault(); e.stopPropagation();
      }
    }, true);
  }
  // Long-press save on iOS/Android is blocked via CSS (-webkit-touch-callout) and the transparent shield over every <picture>.
})();
