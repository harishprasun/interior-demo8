/* navigation.js – sticky header, desktop mega menu / dropdowns, mobile drawer */
(function () {
  "use strict";
  if (window.__LOCKED__) return;
  var d = document, hdr = d.getElementById("hdr"), drawer = d.getElementById("drawer");
  if (!hdr) return;
  var burger = hdr.querySelector(".burger");
  var desktop = matchMedia("(min-width:1200px)");

  // ---- sticky header state + reading progress
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = scrollY, h = d.documentElement.scrollHeight - innerHeight;
      hdr.classList.toggle("is-scrolled", y > 40);
      hdr.style.setProperty("--p", h > 0 ? Math.min(1, y / h).toFixed(3) : 0);
      setMegaTop(); ticking = false;
    });
  }
  function setMegaTop() { d.documentElement.style.setProperty("--mega-top", Math.round(hdr.getBoundingClientRect().bottom) + "px"); }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { setMegaTop(); if (!desktop.matches) closeAll(); });
  onScroll();

  // ---- desktop dropdowns + mega menus
  var items = Array.prototype.slice.call(hdr.querySelectorAll(".has-mega, .has-dd"));
  function open(li) {
    items.forEach(function (o) { if (o !== li) close(o); });
    li.classList.add("is-open"); hdr.classList.add("is-open");
    li.querySelector(".nav__btn").setAttribute("aria-expanded", "true");
    setMegaTop();
  }
  function close(li) {
    li.classList.remove("is-open");
    li.querySelector(".nav__btn").setAttribute("aria-expanded", "false");
    if (!hdr.querySelector(".is-open")) hdr.classList.remove("is-open");
  }
  function closeAll() { items.forEach(close); }
  items.forEach(function (li) {
    var btn = li.querySelector(".nav__btn"), timer;
    btn.addEventListener("click", function (e) { e.preventDefault(); li.classList.contains("is-open") ? close(li) : open(li); });
    li.addEventListener("mouseenter", function () { if (!desktop.matches || !matchMedia("(hover:hover)").matches) return; clearTimeout(timer); open(li); });
    li.addEventListener("mouseleave", function () { if (!desktop.matches || !matchMedia("(hover:hover)").matches) return; timer = setTimeout(function () { close(li); }, 180); });
    li.addEventListener("keydown", function (e) {
      var links = Array.prototype.slice.call(li.querySelectorAll(".mega a, .dd a")).filter(function (a) { return a.offsetParent; });
      var i = links.indexOf(d.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); if (!li.classList.contains("is-open")) open(li); (links[i + 1] || links[0]).focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); (links[i - 1] || links[links.length - 1] || btn).focus(); }
      else if (e.key === "Escape") { close(li); btn.focus(); }
    });
    li.addEventListener("focusout", function (e) { if (!li.contains(e.relatedTarget)) close(li); });
  });
  d.addEventListener("click", function (e) { if (!hdr.contains(e.target)) closeAll(); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeAll(); if (drawer && !drawer.hidden) closeDrawer(); } });

  // ---- mobile drawer
  var lastFocus, scrollPos = 0;
  function openDrawer() {
    lastFocus = d.activeElement; scrollPos = scrollY;
    drawer.hidden = false; burger.setAttribute("aria-expanded", "true");
    d.body.classList.add("no-scroll"); d.body.style.position = "fixed"; d.body.style.top = -scrollPos + "px"; d.body.style.width = "100%";
    requestAnimationFrame(function () { drawer.classList.add("is-open"); drawer.querySelector(".drawer__close").focus(); });
  }
  function closeDrawer() {
    drawer.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false");
    d.body.classList.remove("no-scroll"); d.body.style.position = ""; d.body.style.top = ""; d.body.style.width = "";
    window.scrollTo(0, scrollPos);
    setTimeout(function () { drawer.hidden = true; }, 380);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (burger && drawer) {
    burger.addEventListener("click", openDrawer);
    drawer.querySelector(".drawer__close").addEventListener("click", closeDrawer);
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer) closeDrawer();
      var a = e.target.closest("a"); if (a && a.getAttribute("href") && a.getAttribute("href")[0] !== "#") closeDrawer();
    });
    drawer.querySelectorAll(".dnav__toggle").forEach(function (t) {
      t.addEventListener("click", function () {
        var sub = t.nextElementSibling, ex = t.getAttribute("aria-expanded") === "true";
        drawer.querySelectorAll(".dnav__toggle[aria-expanded='true']").forEach(function (o) { if (o !== t) { o.setAttribute("aria-expanded", "false"); o.nextElementSibling.hidden = true; } });
        t.setAttribute("aria-expanded", String(!ex)); sub.hidden = ex;
      });
    });
    // focus trap
    drawer.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = Array.prototype.slice.call(drawer.querySelectorAll("a[href],button")).filter(function (x) { return x.offsetParent; });
      if (!f.length) return;
      if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    // expand the group containing the current page
    var cur = drawer.querySelector("a[aria-current]") || null;
    var path = location.pathname;
    drawer.querySelectorAll(".dnav__sub a").forEach(function (a) { if (!cur && new URL(a.href).pathname === path) cur = a; });
    if (cur) { var g = cur.closest(".dnav__grp"); if (g) { g.querySelector(".dnav__toggle").setAttribute("aria-expanded", "true"); g.querySelector(".dnav__sub").hidden = false; } }
  }
  // mark the parent top-level item of the current page
  var curA = hdr.querySelector(".nav [aria-current]");
  if (curA) { var top = curA.closest(".nav__list > li"); if (top) top.classList.add("is-current"); }
})();
