/* gallery.js – category filters + accessible lightbox (no libraries) */
(function () {
  "use strict";
  if (window.__LOCKED__) return;
  var d = document, lb = d.getElementById("lightbox");

  // ---- filters
  d.querySelectorAll(".chips").forEach(function (group) {
    var grid = group.parentElement.querySelector("[data-gallery]");
    group.addEventListener("click", function (e) {
      var b = e.target.closest("[data-filter]"); if (!b) return;
      var f = b.getAttribute("data-filter");
      group.querySelectorAll("[data-filter]").forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
      grid.querySelectorAll(".tile").forEach(function (t) { t.hidden = !(f === "all" || t.getAttribute("data-cat") === f); });
    });
  });

  // ---- lightbox
  if (!lb || typeof lb.showModal !== "function") return;
  var img = lb.querySelector("img"), cap = lb.querySelector(".lb__cap"), list = [], idx = 0, opener;
  function show(i) {
    idx = (i + list.length) % list.length;
    var b = list[idx];
    img.src = b.getAttribute("data-full"); img.alt = b.getAttribute("data-caption") || "";
    cap.textContent = (b.getAttribute("data-caption") || "") + "  ·  " + (idx + 1) + " / " + list.length;
  }
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lb]"); if (!b || window.TENANT && window.TENANT.edit) return;
    var g = b.closest("[data-gallery]") || d;
    list = Array.prototype.slice.call(g.querySelectorAll("[data-lb]")).filter(function (x) { return !x.closest("[hidden]"); });
    opener = b; show(list.indexOf(b)); lb.showModal();
  });
  lb.querySelector(".lb__close").addEventListener("click", function () { lb.close(); });
  lb.querySelector(".lb__prev").addEventListener("click", function () { show(idx - 1); });
  lb.querySelector(".lb__next").addEventListener("click", function () { show(idx + 1); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb__stage")) lb.close(); });
  lb.addEventListener("close", function () { img.removeAttribute("src"); if (opener) opener.focus(); });
  // swipe
  var sx = 0;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });
})();
