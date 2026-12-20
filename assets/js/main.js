/* main.js – text animations, reveals, counters, showreel, enquiry form → WhatsApp */
(function () {
  "use strict";
  if (window.__LOCKED__) return;
  var d = document;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function start() {
    var editing = window.TENANT && window.TENANT.edit;

    // ---- split headings into animated words (skipped while editing so text stays editable)
    if (!editing && !reduce) {
      d.querySelectorAll(".split").forEach(function (el) {
        if (el.__split) return; el.__split = true;
        var n = 0;
        (function walk(node) {
          Array.prototype.slice.call(node.childNodes).forEach(function (c) {
            if (c.nodeType === 3) {
              var frag = d.createDocumentFragment();
              c.nodeValue.split(/(\s+)/).forEach(function (part) {
                if (!part) return;
                if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(" ")); return; }
                var w = d.createElement("span"); w.className = "w";
                var i = d.createElement("span"); i.textContent = part; i.style.setProperty("--d", n++);
                w.appendChild(i); frag.appendChild(w);
              });
              node.replaceChild(frag, c);
            } else if (c.nodeType === 1 && !c.classList.contains("w") && c.tagName !== "svg") walk(c);
          });
        })(el);
        el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      });
    } else d.querySelectorAll(".split").forEach(function (el) { el.classList.add("in"); });

    // ---- reveal on scroll (animation only – all images already load eagerly)
    var targets = d.querySelectorAll(".split, .shead, .tile, .scard, .step, .why__i, .tcard, .price, .faq, .svc, .pcard, .prow, .mcard, .ccard, .why__media, .ctabox, .sgroup, .insta li");
    targets.forEach(function (t) { if (!t.classList.contains("split")) t.classList.add("reveal"); });
    if (editing || reduce || !("IntersectionObserver" in window)) { targets.forEach(function (t) { t.classList.add("in"); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      targets.forEach(function (t) { io.observe(t); });
      // stagger siblings
      d.querySelectorAll(".grid-gal, .scards, .steps, .prices, .svcs, .pcards, .insta, .tcards").forEach(function (g) {
        Array.prototype.forEach.call(g.children, function (c, i) { c.style.transitionDelay = Math.min(i, 8) * 70 + "ms"; });
      });
      // hero heading animates immediately
      d.querySelectorAll(".hero .split, .pbanner .split, .nf .split").forEach(function (h) { setTimeout(function () { h.classList.add("in"); }, 150); });
    }

    // ---- counters
    d.querySelectorAll("[data-count]").forEach(function (el) {
      var end = parseInt(el.textContent, 10); if (isNaN(end) || reduce || editing) return;
      var done = false;
      function run() {
        if (done) return; done = true;
        var t0 = performance.now();
        (function step(t) { var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
      }
      if ("IntersectionObserver" in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); o.disconnect(); } }); o.observe(el); } else run();
    });

    // ---- showreel / video testimonial: YouTube loads only after a click (privacy-enhanced mode)
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-reel-play], .tcard__vbtn"); if (!b || editing) return;
      var id = b.getAttribute("data-yt") || "";
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) {
        // no video configured yet: open the gallery lightbox with the reel frames
        var first = d.querySelector("#work [data-lb]"); if (first) first.click();
        return;
      }
      var host = b.closest(".reel, .tcard");
      var f = d.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      f.title = "Video"; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true;
      host.appendChild(f);
    });

    // ---- enquiry form → WhatsApp
    d.querySelectorAll("form[data-enquiry]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var err = form.querySelector(".form__err"), bad = [];
        var get = function (n) { var x = form.elements[n]; return x ? String(x.value || "").trim().slice(0, 600) : ""; };
        ["name", "phone", "service"].forEach(function (n) { var x = form.elements[n]; var ok = !!get(n) && (n !== "phone" || /^[0-9+ ]{10,16}$/.test(get(n))); x.setAttribute("aria-invalid", String(!ok)); if (!ok) bad.push(x); });
        if (bad.length) { err.hidden = false; err.textContent = "Please fill in your name, a valid phone number and the service you need."; bad[0].focus(); return; }
        err.hidden = true;
        var cfg = (window.TENANT && window.TENANT.config) || window.SITE_CONFIG, b = cfg.business || {};
        var msg = "Hello " + (b.businessName || "") + ",\n\nName: " + get("name") + "\nPhone: " + get("phone") + "\nService: " + get("service") +
          (get("date") ? "\nPreferred visit date: " + get("date") : "") + (get("location") ? "\nLocation: " + get("location") : "") + (get("message") ? "\n\n" + get("message") : "");
        // optional free form service (configure in site-config.js → form.endpoint)
        var ep = (cfg.form || {}).endpoint || "";
        if (/^https:\/\/(formspree\.io|api\.web3forms\.com)\//.test(ep)) {
          var fd = new FormData(form); if (cfg.form.accessKey) fd.append("access_key", cfg.form.accessKey);
          fetch(ep, { method: "POST", body: fd, headers: { Accept: "application/json" } }).catch(function () {});
        }
        var wa = String(b.whatsapp || "").replace(/\D/g, "");
        if (wa) window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
        form.reset();
      });
    });
  }
  if (window.__TENANT_READY__) start(); else d.addEventListener("tenant:ready", start, { once: true });
})();
