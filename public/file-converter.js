/* File Converter & Generator — in-browser, no uploads */
(function () {
  'use strict';

  /* ── helpers ── */
  function dlBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
  }

  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }

  /* ── text builders (exact size) ── */
  function buildTXT(size) {
    var line = 'QA dummy test file generated for file size testing. This line is repeated to reach the target size.\n';
    var buf = '';
    while (buf.length < size) buf += line;
    return new Blob([buf.slice(0, size)], { type: 'text/plain' });
  }

  function buildCSV(size) {
    var hdr = 'id,first_name,last_name,email,company,amount,date,status\n';
    var buf = hdr;
    var i = 1;
    while (buf.length < size) {
      buf += i + ',John,Doe,john.doe@example.com,Acme Corp,' + (i * 7.42).toFixed(2) + ',2025-01-15,ACTIVE\n';
      i++;
    }
    return new Blob([buf.slice(0, size)], { type: 'text/csv' });
  }

  function buildJSON(size) {
    var open = '[\n', close = '\n]';
    var item = function (i) {
      return '  {"id":' + i + ',"name":"Record ' + i + '","email":"user' + i +
        '@example.com","active":true,"value":' + (i * 3.14).toFixed(2) +
        ',"createdAt":"2025-01-15T10:00:00Z","tags":["qa","test"]}';
    };
    var buf = open;
    var i = 1;
    while (buf.length + close.length < size) {
      if (i > 1) buf += ',\n';
      buf += item(i++);
    }
    buf += close;
    if (buf.length > size) buf = buf.slice(0, size - close.length) + close;
    return new Blob([buf], { type: 'application/json' });
  }

  function buildXML(size) {
    var open = '<?xml version="1.0" encoding="UTF-8"?>\n<records>\n';
    var close = '</records>\n';
    var row = function (i) {
      return '  <record id="' + i + '"><name>Test Record ' + i +
        '</name><email>user' + i + '@example.com</email><active>true</active></record>\n';
    };
    var buf = open;
    var i = 1;
    while (buf.length + close.length < size) buf += row(i++);
    buf += close;
    if (buf.length > size) buf = buf.slice(0, size - close.length) + close;
    return new Blob([buf], { type: 'application/xml' });
  }

  /* ── PDF builder (minimal valid PDF, exact size via comment padding) ── */
  function buildPDF(targetSize) {
    var hdr = '%PDF-1.4\n';
    var o1 = '1 0 obj\n<</Type /Catalog /Pages 2 0 R>>\nendobj\n';
    var o2 = '2 0 obj\n<</Type /Pages /Kids [3 0 R] /Count 1>>\nendobj\n';
    var o3 = '3 0 obj\n<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R' +
      ' /Resources <</Font <</F1 <</Type /Font /Subtype /Type1 /BaseFont /Helvetica>>>>>>>>\nendobj\n';

    var chunk = 'BT /F1 10 Tf 72 720 Td (QA Test File — dummy data for file size testing.) Tj 0 -15 Td ET\n';
    var stream = '';
    var bodyBudget = Math.max(20, targetSize - hdr.length - o1.length - o2.length - o3.length - 300);
    while (stream.length < bodyBudget) stream += chunk;

    var o4 = '4 0 obj\n<</Length ' + stream.length + '>>\nstream\n' + stream + '\nendstream\nendobj\n';

    var off1 = hdr.length;
    var off2 = off1 + o1.length;
    var off3 = off2 + o2.length;
    var off4 = off3 + o3.length;
    var xrefOff = off4 + o4.length;

    function pad10(n) { return String(n).padStart(10, '0'); }
    var xref = 'xref\n0 5\n' +
      '0000000000 65535 f \n' +
      pad10(off1) + ' 00000 n \n' +
      pad10(off2) + ' 00000 n \n' +
      pad10(off3) + ' 00000 n \n' +
      pad10(off4) + ' 00000 n \n' +
      'trailer\n<</Size 5 /Root 1 0 R>>\nstartxref\n' + xrefOff + '\n%%EOF\n';

    var pdf = hdr + o1 + o2 + o3 + o4 + xref;
    return new Blob([pdf], { type: 'application/pdf' });
  }

  /* ── binary blob (generic, any extension) ── */
  function buildBIN(size) {
    var buf = new Uint8Array(size);
    for (var i = 0; i < size; i++) buf[i] = (i * 7919 + 12345) & 0xFF;
    return new Blob([buf], { type: 'application/octet-stream' });
  }

  /* ── image (canvas, approximate size) ── */
  function buildImageBlob(fmt, targetSize) {
    return new Promise(function (resolve) {
      var canvas = document.createElement('canvas');
      /* Noise dimensions: PNG ~1.5B/px w/ noise; JPEG/WebP quality-tuned */
      var side = Math.ceil(Math.sqrt(targetSize / 1.5));
      side = Math.max(side, 64);
      canvas.width = side; canvas.height = side;
      var ctx = canvas.getContext('2d');
      var img = ctx.createImageData(side, side);
      for (var j = 0; j < img.data.length; j += 4) {
        var v = (j * 1301 + 7919) & 0xFF;
        img.data[j] = v; img.data[j + 1] = (v + 80) & 0xFF;
        img.data[j + 2] = (v + 160) & 0xFF; img.data[j + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText('QA File — ' + fmtBytes(targetSize), 10, side - 14);

      var mime = fmt === 'png' ? 'image/png' : (fmt === 'webp' ? 'image/webp' : 'image/jpeg');

      if (fmt === 'png') {
        canvas.toBlob(resolve, 'image/png');
        return;
      }

      /* Binary search quality for JPEG/WebP */
      var lo = 0.01, hi = 1.0, best = null, iters = 0;

      function step() {
        if (iters++ > 12) { resolve(best); return; }
        var q = (lo + hi) / 2;
        canvas.toBlob(function (b) {
          best = b;
          if (Math.abs(b.size - targetSize) / targetSize < 0.06) { resolve(b); return; }
          if (b.size < targetSize) lo = q; else hi = q;
          step();
        }, mime, q);
      }
      step();
    });
  }

  /* ── image converter ── */
  function convertImageFile(file, outFmt, quality, maxW, maxH) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function (e) {
        var image = new Image();
        image.onerror = reject;
        image.onload = function () {
          var w = image.width, h = image.height;
          if (maxW && w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
          if (maxH && h > maxH) { w = Math.round(w * maxH / h); h = maxH; }
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(image, 0, 0, w, h);
          var mime = outFmt === 'png' ? 'image/png' : (outFmt === 'webp' ? 'image/webp' : 'image/jpeg');
          c.toBlob(function (b) { resolve(b); }, mime, quality / 100);
        };
        image.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ── CSV ↔ JSON ── */
  function parseCSVLine(line) {
    var res = [], cur = '', inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === ',' && !inQ) { res.push(cur); cur = ''; }
      else cur += ch;
    }
    res.push(cur);
    return res;
  }

  function csvToJSON(csv) {
    var lines = csv.trim().split('\n');
    if (!lines.length) return '[]';
    var headers = parseCSVLine(lines[0]);
    var out = [];
    for (var i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      var vals = parseCSVLine(lines[i]);
      var obj = {};
      headers.forEach(function (h, j) { obj[h.trim()] = vals[j] !== undefined ? vals[j] : ''; });
      out.push(obj);
    }
    return JSON.stringify(out, null, 2);
  }

  function jsonToCSV(json) {
    var data = JSON.parse(json);
    if (!Array.isArray(data) || !data.length) throw new Error('Input must be a non-empty JSON array');
    var keys = Object.keys(data[0]);
    var rows = [keys.join(',')];
    data.forEach(function (obj) {
      rows.push(keys.map(function (k) {
        var v = String(obj[k] != null ? obj[k] : '');
        return (v.includes(',') || v.includes('"') || v.includes('\n'))
          ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(','));
    });
    return rows.join('\n');
  }

  /* ── state ── */
  var state = {
    dummyFmt: 'txt',
    dummySize: 1048576,
    dataDir: 'csv2json'
  };

  function setSizeDisplay() {
    var el = document.getElementById('fc-size-display');
    if (el) el.textContent = fmtBytes(state.dummySize);
  }

  /* ── public API (called from onclick) ── */
  window.FC = {

    tab: function (name, el) {
      document.querySelectorAll('.fc-tab').forEach(function (b) { b.classList.remove('active'); });
      document.querySelectorAll('.fc-panel').forEach(function (p) { p.classList.remove('active'); });
      el.classList.add('active');
      var panel = document.getElementById('fc-' + name);
      if (panel) panel.classList.add('active');
    },

    selectFmt: function (fmt, el) {
      state.dummyFmt = fmt;
      document.querySelectorAll('.fc-fmt-btn').forEach(function (b) { b.classList.remove('active'); });
      el.classList.add('active');
    },

    setPreset: function (bytes, el) {
      state.dummySize = bytes;
      document.querySelectorAll('.fc-preset-btn').forEach(function (b) { b.classList.remove('active'); });
      el.classList.add('active');
      var unit = bytes >= 1048576 ? 1048576 : 1024;
      var val = bytes / unit;
      var vEl = document.getElementById('fc-custom-val');
      var uEl = document.getElementById('fc-custom-unit');
      if (vEl) vEl.value = val;
      if (uEl) uEl.value = unit;
      setSizeDisplay();
    },

    updateCustom: function () {
      var val = parseFloat(document.getElementById('fc-custom-val').value) || 1;
      var unit = parseInt(document.getElementById('fc-custom-unit').value) || 1024;
      state.dummySize = Math.round(val * unit);
      document.querySelectorAll('.fc-preset-btn').forEach(function (b) { b.classList.remove('active'); });
      setSizeDisplay();
    },

    generateDummy: async function () {
      var statusEl = document.getElementById('fc-dummy-status');
      var btn = document.getElementById('fc-gen-btn');
      var fmt = state.dummyFmt;
      var size = state.dummySize;

      btn.disabled = true; btn.textContent = '⏳ Generating…';
      statusEl.textContent = '';

      try {
        var blob, ext;
        if (fmt === 'txt') { blob = buildTXT(size); ext = 'txt'; }
        else if (fmt === 'csv') { blob = buildCSV(size); ext = 'csv'; }
        else if (fmt === 'json') { blob = buildJSON(size); ext = 'json'; }
        else if (fmt === 'xml') { blob = buildXML(size); ext = 'xml'; }
        else if (fmt === 'pdf') { blob = buildPDF(size); ext = 'pdf'; }
        else if (fmt === 'bin') { blob = buildBIN(size); ext = 'bin'; }
        else {
          statusEl.textContent = '⏳ Generating image (this may take a moment…)';
          blob = await buildImageBlob(fmt, size);
          ext = fmt;
        }

        var label = fmtBytes(size).replace(' ', '');
        dlBlob(blob, 'dummy-' + label + '.' + ext);

        var isImg = ['png', 'jpg', 'webp'].includes(fmt);
        statusEl.innerHTML = '<span style="color:#4ade80">✅ Downloaded! Actual size: ' +
          fmtBytes(blob.size) + (isImg ? ' <em style="font-size:0.8em;opacity:0.7">(images are approximate)</em>' : '') + '</span>';
      } catch (err) {
        statusEl.innerHTML = '<span style="color:#f87171">❌ Error: ' + err.message + '</span>';
      } finally {
        btn.disabled = false; btn.textContent = '⬇ Generate & Download';
      }
    },

    updateQuality: function (val) {
      var el = document.getElementById('fc-quality-label');
      if (el) el.textContent = val + '%';
    },

    convertImage: async function () {
      var fileInput = document.getElementById('fc-img-input');
      var statusEl = document.getElementById('fc-img-status');
      var btn = document.getElementById('fc-img-btn');

      if (!fileInput || !fileInput.files[0]) {
        statusEl.textContent = 'Please select an image file first.';
        return;
      }

      var inFile = fileInput.files[0];
      var fmt = document.getElementById('fc-img-format').value;
      var qual = parseInt(document.getElementById('fc-img-quality').value) || 90;
      var maxW = parseInt(document.getElementById('fc-img-maxw').value) || 0;
      var maxH = parseInt(document.getElementById('fc-img-maxh').value) || 0;

      btn.disabled = true; btn.textContent = '⏳ Converting…';
      statusEl.textContent = 'Processing…';

      try {
        var blob = await convertImageFile(inFile, fmt, qual, maxW, maxH);
        var base = inFile.name.replace(/\.[^.]+$/, '');
        var ext = fmt === 'jpeg' ? 'jpg' : fmt;
        dlBlob(blob, base + '.' + ext);
        statusEl.innerHTML = '<span style="color:#4ade80">✅ Converted: ' +
          fmtBytes(inFile.size) + ' → ' + fmtBytes(blob.size) + '</span>';
      } catch (err) {
        statusEl.innerHTML = '<span style="color:#f87171">❌ Error: ' + err.message + '</span>';
      } finally {
        btn.disabled = false; btn.textContent = '🖼️ Convert & Download';
      }
    },

    setDataDir: function (dir, el) {
      state.dataDir = dir;
      document.querySelectorAll('.fc-dir-btn').forEach(function (b) { b.classList.remove('active'); });
      el.classList.add('active');
      var inLbl = document.getElementById('fc-data-in-label');
      var outLbl = document.getElementById('fc-data-out-label');
      if (inLbl) inLbl.textContent = dir === 'csv2json' ? 'CSV Input' : 'JSON Input';
      if (outLbl) outLbl.textContent = dir === 'csv2json' ? 'JSON Output' : 'CSV Output';
      var inEl = document.getElementById('fc-data-in');
      var outEl = document.getElementById('fc-data-out');
      if (inEl) inEl.value = ''; if (outEl) outEl.value = '';
      var inPh = document.getElementById('fc-data-in');
      if (inPh) inPh.placeholder = dir === 'csv2json'
        ? 'Paste CSV here…\n\nid,name,email\n1,Alice,alice@example.com'
        : 'Paste JSON array here…\n\n[{"id":1,"name":"Alice"}]';
      var statusEl = document.getElementById('fc-data-status');
      if (statusEl) statusEl.textContent = '';
    },

    convertData: function () {
      var input = (document.getElementById('fc-data-in').value || '').trim();
      var statusEl = document.getElementById('fc-data-status');
      var outEl = document.getElementById('fc-data-out');

      if (!input) { statusEl.textContent = 'Paste your data in the input area first.'; return; }

      try {
        var result = state.dataDir === 'csv2json' ? csvToJSON(input) : jsonToCSV(input);
        outEl.value = result;
        statusEl.innerHTML = '<span style="color:#4ade80">✅ Converted successfully!</span>';
      } catch (err) {
        statusEl.innerHTML = '<span style="color:#f87171">❌ Parse error: ' + err.message + '</span>';
      }
    },

    copyOutput: function () {
      var val = (document.getElementById('fc-data-out') || {}).value;
      if (!val) return;
      navigator.clipboard.writeText(val).then(function () {
        var btn = document.getElementById('fc-copy-btn');
        if (btn) { btn.textContent = '✅ Copied!'; setTimeout(function () { btn.textContent = '📋 Copy'; }, 2000); }
      });
    },

    downloadOutput: function () {
      var val = (document.getElementById('fc-data-out') || {}).value;
      if (!val) return;
      var ext = state.dataDir === 'csv2json' ? 'json' : 'csv';
      dlBlob(new Blob([val], { type: 'text/plain' }), 'converted.' + ext);
    },

    init: function () {
      /* Bind image file input info display */
      var fi = document.getElementById('fc-img-input');
      if (fi) {
        fi.addEventListener('change', function () {
          var el = document.getElementById('fc-img-info');
          if (el && this.files[0]) el.textContent = this.files[0].name + ' (' + fmtBytes(this.files[0].size) + ')';
        });
      }
      setSizeDisplay();
    }
  };

  /* Auto-init */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { window.FC && window.FC.init(); });
  } else {
    window.FC.init();
  }
})();
