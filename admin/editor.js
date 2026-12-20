/* editor.js – runs INSIDE the site iframe while editing from /admin/.
   Talks directly to window.parent.ADMIN (same origin only). */
(function () {
  "use strict";
  var d = document, T = window.TENANT, A;
  try { A = window.parent && window.parent !== window && window.parent.ADMIN; } catch (e) { A = null; }
  if (!A || !T) return;

  function secOf(el) { var s = el.closest("[data-section]"); return s ? s.getAttribute("data-section") : "global"; }

  // ---------- section toolbars ----------
  function bars() {
    d.querySelectorAll(".ed-bar").forEach(function (b) { b.remove(); });
    var list = [];
    d.querySelectorAll("[data-section]").forEach(function (s) {
      var key = s.getAttribute("data-section"), label = s.getAttribute("data-label") || key;
      var hidden = s.classList.contains("ed-hidden");
      list.push({ key: key, label: label, hidden: hidden });
      var bar = d.createElement("div"); bar.className = "ed-bar"; bar.setAttribute("data-ed", "");
      var nm = d.createElement("span"); nm.textContent = label; bar.appendChild(nm);
      function btn(txt, title, fn, dis) { var b = d.createElement("button"); b.type = "button"; b.textContent = txt; b.title = title; b.disabled = !!dis; b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); fn(); }); bar.appendChild(b); }
      var h = A.historyInfo(key);
      btn(hidden ? "Show" : "Hide", hidden ? "Show this section to visitors" : "Hide this section from visitors", function () { A.toggleSection(key); });
      btn("↶ Undo", "Undo last change in this section (" + h.undo + " left)", function () { A.undo(key); }, !h.undo);
      btn("↷ Redo", "Redo (" + h.redo + " available)", function () { A.redo(key); }, !h.redo);
      s.insertBefore(bar, s.firstChild);
    });
    A.reportSections(list, (d.body.getAttribute("data-page-key") || ""));
  }

  // ---------- inline text editing ----------
  var editing = null;
  function startEdit(el) {
    if (editing === el) return;
    if (editing) finishEdit();
    editing = el; el.__before = T.getText(el); el.__clone = el.cloneNode(true);
    try { el.contentEditable = "plaintext-only"; } catch (e) { el.contentEditable = "true"; }
    if (el.contentEditable !== "plaintext-only") el.contentEditable = "true";
    el.focus();
    var tn = null; for (var i = 0; i < el.childNodes.length; i++) { if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim()) { tn = el.childNodes[i]; break; } }
    var r = d.createRange(); r.selectNodeContents(tn || el); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  function finishEdit(cancel) {
    var el = editing; if (!el) return; editing = null;
    el.removeAttribute("contenteditable");
    var v = el.textContent.replace(/\s+/g, " ").trim().slice(0, 2000);
    // rebuild element from the saved copy so icons and child markup stay intact
    function restore(txt) { el.textContent = ""; Array.prototype.slice.call(el.__clone.childNodes).forEach(function (n) { el.appendChild(n.cloneNode(true)); }); T.setText(el, txt); }
    if (cancel || v === el.__before) { restore(el.__before); return; }
    if (!v) { restore(el.__before); A.toast("Text cannot be empty. Hide the section instead."); return; }
    restore(v);
    var patch = { content: {} }; patch.content[el.getAttribute("data-edit")] = v;
    A.commit(secOf(el), patch);
  }
  d.addEventListener("click", function (e) {
    if (e.target.closest("[data-ed]")) return;
    var ed = e.target.closest("[data-edit]");
    var pic = e.target.closest("picture[data-img]");
    var a = e.target.closest("a, button, summary");
    if (ed) { e.preventDefault(); e.stopPropagation(); startEdit(ed); return; }
    if (pic) { e.preventDefault(); e.stopPropagation(); A.pickImage(pic.getAttribute("data-img"), secOf(pic), pic.querySelector("img").alt); return; }
    if (a) {
      // allow moving between pages of the site while editing, block everything else
      var href = a.getAttribute && a.getAttribute("href");
      if (a.tagName === "A" && href && href[0] !== "#" && !/^(https?:|tel:|mailto:)/.test(href) && !a.closest(".drawer")) { e.preventDefault(); A.navigate(a.href); return; }
      if (!a.closest(".nav,.burger,.drawer,.chips,.faq,.dnav")) e.preventDefault();
    }
  }, true);
  d.addEventListener("keydown", function (e) {
    if (!editing) return;
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finishEdit(); }
    if (e.key === "Escape") { e.preventDefault(); finishEdit(true); }
  });
  d.addEventListener("focusout", function (e) { if (editing && e.target === editing) finishEdit(); });
  d.addEventListener("paste", function (e) {
    if (!editing) return; e.preventDefault();
    var t = (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\s+/g, " ").slice(0, 2000);
    d.execCommand("insertText", false, t);
  });
  d.addEventListener("submit", function (e) { e.preventDefault(); }, true);

  d.addEventListener("tenant:applied", bars);
  bars();
  A.frameReady(window);
})();
