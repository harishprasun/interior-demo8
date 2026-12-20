/* owner.js – reads tenants.xlsx in the browser (no libraries) and builds data/tenants/<slug>.json */
(function () {
  "use strict";
  var d = document, $ = function (s) { return d.querySelector(s); };
  var SLUG = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/, ITER = 100000, OUT = [];
  var BASE = new URL("../", location.href);
  $("#repo").value = (window.SITE_CONFIG.publish || {}).repo || "";

  // ---------- tiny XLSX reader ----------
  function u16(v, o) { return v.getUint16(o, true); } function u32(v, o) { return v.getUint32(o, true); }
  function unzip(buf) {
    var v = new DataView(buf), eocd = -1;
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (u32(v, i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("Not an .xlsx file");
    var n = u16(v, eocd + 10), off = u32(v, eocd + 16), files = {};
    for (var k = 0; k < n; k++) {
      var method = u16(v, off + 10), csize = u32(v, off + 20), nlen = u16(v, off + 28), elen = u16(v, off + 30), clen = u16(v, off + 32), lho = u32(v, off + 42);
      var name = new TextDecoder().decode(new Uint8Array(buf, off + 46, nlen));
      var dataStart = lho + 30 + u16(v, lho + 26) + u16(v, lho + 28);
      files[name] = { method: method, data: new Uint8Array(buf, dataStart, csize) };
      off += 46 + nlen + elen + clen;
    }
    return files;
  }
  function text(files, name) {
    var f = files[name]; if (!f) return Promise.resolve("");
    if (f.method === 0) return Promise.resolve(new TextDecoder().decode(f.data));
    return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  }
  function xml(s) { return new DOMParser().parseFromString(s, "application/xml"); }
  function colIdx(ref) { var m = ref.match(/^[A-Z]+/)[0], n = 0; for (var i = 0; i < m.length; i++) n = n * 26 + m.charCodeAt(i) - 64; return n - 1; }
  function readSheet(buf, wanted) {
    var files = unzip(buf);
    return Promise.all([text(files, "xl/workbook.xml"), text(files, "xl/_rels/workbook.xml.rels"), text(files, "xl/sharedStrings.xml")]).then(function (r) {
      var wb = xml(r[0]), rels = xml(r[1]), ss = r[2] ? Array.prototype.map.call(xml(r[2]).getElementsByTagName("si"), function (si) { return Array.prototype.map.call(si.getElementsByTagName("t"), function (t) { return t.textContent; }).join(""); }) : [];
      var sheet = Array.prototype.filter.call(wb.getElementsByTagName("sheet"), function (s) { return s.getAttribute("name") === wanted; })[0];
      if (!sheet) throw new Error('The workbook needs a sheet named "' + wanted + '"');
      var rid = sheet.getAttribute("r:id") || sheet.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
      var target = Array.prototype.filter.call(rels.getElementsByTagName("Relationship"), function (x) { return x.getAttribute("Id") === rid; })[0].getAttribute("Target");
      var path = target.indexOf("/") === 0 ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
      return text(files, path).then(function (s) {
        var rows = [];
        Array.prototype.forEach.call(xml(s).getElementsByTagName("row"), function (row) {
          var out = [];
          Array.prototype.forEach.call(row.getElementsByTagName("c"), function (c) {
            var t = c.getAttribute("t"), vEl = c.getElementsByTagName("v")[0], val = "";
            if (t === "s") val = ss[+vEl.textContent] || "";
            else if (t === "inlineStr") val = Array.prototype.map.call(c.getElementsByTagName("t"), function (x) { return x.textContent; }).join("");
            else val = vEl ? vEl.textContent : "";
            out[colIdx(c.getAttribute("r"))] = val;
          });
          rows.push(out);
        });
        return rows;
      });
    });
  }

  // ---------- conversion (mirrors tools/excel_to_json.py) ----------
  function lst(v) { return String(v || "").split(/[,\n]/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function num(v, dflt) { var n = parseInt(v, 10); return isNaN(n) ? dflt : n; }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function hash(pw) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"])
      .then(function (k) { return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: ITER }, k, 256); })
      .then(function (bits) { return { salt: hex(salt.buffer), iter: ITER, hash: hex(bits) }; });
  }
  function build(r) {
    var slug = String(r.slug || "").trim().toLowerCase();
    if (!SLUG.test(slug)) return Promise.reject(new Error("invalid slug “" + slug + "”"));
    var pw = String(r.admin_password || ""); if (pw.length < 8) return Promise.reject(new Error("admin_password must be 8+ characters"));
    if (r.accent_color && !/^#[0-9a-fA-F]{6}$/.test(r.accent_color)) return Promise.reject(new Error("accent_color must look like #C9A46A"));
    var t = { slug: slug,
      business: { businessName: r.business_name || "", tagline: r.tagline || "", shortTag: r.short_tag || "", phone: r.phone || "", whatsapp: String(r.whatsapp || "").replace(/\D/g, ""), email: r.email || "",
        address: r.address || "", city: r.city || "", state: r.state || "Tamil Nadu", hours: r.hours || "", areasServed: lst(r.areas_served), mapQuery: r.map_query || r.address || "", mapsUrl: r.maps_url || "",
        social: { facebook: r.facebook || "", instagram: r.instagram || "", youtube: r.youtube || "", pinterest: r.pinterest || "" } },
      theme: { preset: r.theme_preset || "brass-ink", fonts: { display: r.font_display || "Marcellus", body: r.font_body || "Jost" } },
      menu: { visible: lst(r.visible_menu) }, sections: { hidden: lst(r.hidden_sections) }, media: { showreelYoutube: r.showreel_youtube || "" },
      quota: { images: num(r.images_quota, 200), videos: num(r.videos_quota, 30), storageMB: num(r.storage_mb, 1024) },
      form: { endpoint: r.form_endpoint || "" }, publish: {} };
    ["mode", "repo", "branch"].forEach(function (k) { if (r["publish_" + k]) t.publish[k] = r["publish_" + k]; });
    if (r.worker_url) t.publish.workerUrl = r.worker_url;
    if (r.accent_color) t.theme.colors = { accent: r.accent_color };
    return hash(pw).then(function (h) { t.admin = h; return t; });
  }

  function handle(file) {
    $("#err").hidden = true;
    file.arrayBuffer().then(function (b) { return readSheet(b, "Tenants"); }).then(function (rows) {
      var head = rows[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
      var jobs = rows.slice(1).filter(function (r) { return r && r.some(Boolean); }).map(function (r, i) {
        var o = {}; head.forEach(function (h, j) { o[h] = r[j] == null ? "" : String(r[j]).trim(); });
        return build(o).then(function (t) { return { row: i + 2, t: t }; }, function (e) { return { row: i + 2, err: e.message, slug: o.slug }; });
      });
      return Promise.all(jobs);
    }).then(function (res) {
      OUT = res.filter(function (x) { return x.t; }).map(function (x) { return x.t; });
      var tb = $("#tbl"); tb.textContent = "";
      var hr = tb.insertRow(); ["Row", "Website ID", "Business", "Theme", "Menu items shown", "Hidden sections", "Status"].forEach(function (h) { var th = d.createElement("th"); th.textContent = h; hr.appendChild(th); });
      res.forEach(function (x) {
        var tr = tb.insertRow(), t = x.t || {};
        [x.row, t.slug || x.slug || "", (t.business || {}).businessName || "", (t.theme || {}).preset || "", t.menu ? (t.menu.visible.length ? t.menu.visible.join(", ") : "All pages") : "", t.sections ? t.sections.hidden.join(", ") : "", x.err ? "Skipped: " + x.err : "Ready"]
          .forEach(function (v, i) { var td = tr.insertCell(); td.textContent = v; if (i === 6) td.className = x.err ? "bad" : "ok"; });
      });
      var ul = $("#links"); ul.textContent = "";
      OUT.forEach(function (t) { var li = d.createElement("li"), a = d.createElement("a"); a.href = BASE.href + "?c=" + t.slug; a.textContent = a.href; a.target = "_blank"; li.appendChild(a); ul.appendChild(li); });
      $("#result").hidden = false;
    }).catch(function (e) { $("#err").hidden = false; $("#err").textContent = "Could not read the file: " + e.message; });
  }
  $("#file").addEventListener("change", function (e) { if (e.target.files[0]) handle(e.target.files[0]); });
  var drop = $("#drop");
  ["dragover", "dragenter"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("is-over"); }); });
  drop.addEventListener("dragleave", function () { drop.classList.remove("is-over"); });
  drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("is-over"); if (e.dataTransfer.files[0]) handle(e.dataTransfer.files[0]); });

  // ---------- zip writer (store, no compression) ----------
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xffffffff; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    var parts = [], central = [], off = 0, enc = new TextEncoder();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(h.buffer, name, data);
      var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(c.buffer, name);
      off += 30 + name.length + data.length;
    });
    var csize = central.reduce(function (s, p) { return s + (p.byteLength || p.length); }, 0);
    var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [e.buffer]), { type: "application/zip" });
  }
  $("#dl").addEventListener("click", function () {
    if (!OUT.length) return;
    var a = d.createElement("a"); a.href = URL.createObjectURL(zip(OUT.map(function (t) { return { name: "data/tenants/" + t.slug + ".json", text: JSON.stringify(t, null, 1) }; }))); a.download = "tenant-files.zip"; a.click();
  });
  $("#pub").addEventListener("click", function () {
    var repo = $("#repo").value.trim(), br = $("#branch").value.trim() || "main", tok = $("#tok").value.trim(), msg = $("#pubMsg");
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo) || !tok) { msg.textContent = "Enter the repository and your token."; return; }
    var H = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" }, chain = Promise.resolve(), n = 0;
    OUT.forEach(function (t) {
      var path = "data/tenants/" + t.slug + ".json";
      chain = chain.then(function () { return fetch("https://api.github.com/repos/" + repo + "/contents/" + path + "?ref=" + encodeURIComponent(br), { headers: H }); })
        .then(function (r) { return r.status === 404 ? null : r.ok ? r.json() : Promise.reject(new Error("GitHub error " + r.status)); })
        .then(function (cur) { return fetch("https://api.github.com/repos/" + repo + "/contents/" + path, { method: "PUT", headers: H, body: JSON.stringify({ message: "Update customer " + t.slug, branch: br, sha: cur ? cur.sha : undefined, content: btoa(unescape(encodeURIComponent(JSON.stringify(t, null, 1)))) }) }); })
        .then(function (r) { if (!r.ok) throw new Error("GitHub error " + r.status); })
        .then(function () { // create an empty overrides file only if the customer has none yet (never overwrite their edits)
          var op = "data/overrides/" + t.slug + ".json";
          return fetch("https://api.github.com/repos/" + repo + "/contents/" + op + "?ref=" + encodeURIComponent(br), { headers: H }).then(function (r) {
            if (r.status !== 404) return;
            return fetch("https://api.github.com/repos/" + repo + "/contents/" + op, { method: "PUT", headers: H, body: JSON.stringify({ message: "Create overrides for " + t.slug, branch: br, content: btoa("{}\n") }) });
          });
        })
        .then(function () { msg.textContent = "Published " + (++n) + " of " + OUT.length + "…"; });
    });
    chain.then(function () { msg.textContent = "Done. " + n + " customer file(s) published. The site updates in about a minute."; }).catch(function (e) { msg.textContent = "Stopped: " + e.message; });
  });
})();
