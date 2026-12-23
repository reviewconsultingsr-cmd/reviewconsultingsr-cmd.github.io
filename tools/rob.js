/* Risk of Bias Plot Maker | Review Consulting | https://reviewconsulting.eu
   Traffic-light and summary plots for RoB 2, ROBINS-I and QUADAS-2, in the layout of
   McGuinness & Higgins (2021). Everything runs in the browser; no data leaves the page. */
(function () {
  var T = window.ROB_T, root = document.getElementById('rob');
  if (!T || !root) return;
  var h = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LV = {
    low: { c: '#2E9E44', s: '+' }, some: { c: '#E3C318', s: '!' }, moderate: { c: '#E3C318', s: '!' },
    high: { c: '#C0392B', s: '\u2212' }, serious: { c: '#C0392B', s: '\u2212' }, critical: { c: '#7B1A12', s: '\u00D7' },
    unclear: { c: '#4E8FD6', s: '?' }, ni: { c: '#4E8FD6', s: '?' }
  };
  var TOOLS = {
    rob2: { n: 5, lv: ['low', 'some', 'high'] },
    robins: { n: 7, lv: ['low', 'moderate', 'serious', 'critical', 'ni'] },
    quadas: { n: 4, lv: ['low', 'high', 'unclear'] }
  };
  var EX = {
    rob2: [['Adams 2018', 'low', 'low', 'low', 'some', 'low', 'some'], ['Brown 2019', 'low', 'some', 'low', 'low', 'low', 'some'], ['Chen 2020', 'high', 'some', 'low', 'low', 'some', 'high'], ['Diaz 2021', 'low', 'low', 'low', 'low', 'low', 'low'], ['Evans 2022', 'some', 'low', 'high', 'some', 'low', 'high'], ['Fischer 2023', 'low', 'low', 'some', 'low', 'low', 'some']],
    robins: [['Garcia 2017', 'serious', 'low', 'low', 'moderate', 'moderate', 'low', 'moderate', 'serious'], ['Hansen 2019', 'moderate', 'low', 'low', 'low', 'ni', 'moderate', 'low', 'moderate'], ['Ito 2020', 'critical', 'moderate', 'low', 'moderate', 'serious', 'moderate', 'moderate', 'critical'], ['Jones 2022', 'moderate', 'low', 'low', 'low', 'low', 'low', 'moderate', 'moderate']],
    quadas: [['Kim 2016', 'high', 'low', 'low', 'unclear', 'high'], ['Lopez 2018', 'low', 'unclear', 'low', 'low', 'unclear'], ['Martin 2020', 'low', 'low', 'high', 'low', 'high'], ['Novak 2021', 'unclear', 'low', 'low', 'low', 'unclear'], ['Ortiz 2023', 'low', 'low', 'low', 'low', 'low']]
  };
  var tool = 'rob2', rows = [], showOverall = true;

  function blank() { var r = ['']; for (var i = 0; i <= TOOLS[tool].n; i++) r.push(''); return r; }

  root.innerHTML = '<div class="rc-box">' +
    '<span class="rc-q">' + h(T.q1) + '</span>' +
    '<div class="rc-seg" role="radiogroup" id="rb-tool">' + ['rob2', 'robins', 'quadas'].map(function (k) {
      return '<button type="button" role="radio" data-k="' + k + '" aria-checked="' + (k === tool) + '">' + h(T.tools[k][0]) + '<small>' + h(T.tools[k][1]) + '</small></button>';
    }).join('') + '</div>' +
    '<span class="rc-q">' + h(T.q2) + '</span><p class="rc-help">' + h(T.h2) + '</p>' +
    '<div class="rb-tw"><table class="rb-in" id="rb-tab"></table></div>' +
    '<div class="rc-bar"><button type="button" class="btn ghost" id="rb-add">' + h(T.add) + '</button>' +
    '<button type="button" class="rc-link" id="rb-ex">' + h(T.example) + '</button>' +
    '<button type="button" class="rc-link" id="rb-clr">' + h(T.clear) + '</button>' +
    '<label class="rb-chk"><input type="checkbox" id="rb-ov" checked> ' + h(T.overall) + '</label></div>' +
    '<details class="rc-adv"><summary>' + h(T.pasteT) + '</summary><p class="rc-help">' + h(T.pasteH) + '</p>' +
    '<textarea id="rb-paste" rows="6" spellcheck="false" dir="ltr" placeholder="Smith 2020\tLow\tSome concerns\tLow\tHigh\tLow\tHigh"></textarea>' +
    '<div class="rc-bar"><button type="button" class="btn" id="rb-pgo">' + h(T.pasteGo) + '</button></div></details>' +
    '<p class="rc-err" id="rb-err" role="alert"></p></div>' +
    '<div id="rb-out" aria-live="polite"></div>';

  var tab = root.querySelector('#rb-tab'), out = root.querySelector('#rb-out'), err = root.querySelector('#rb-err');

  function domLabels() { return T.dom[tool]; }
  function lvName(k) { return T.lv[k]; }

  function drawInputs() {
    var D = domLabels(), n = TOOLS[tool].n, L = TOOLS[tool].lv;
    var opts = function (v) { return '<option value="">' + h(T.pick) + '</option>' + L.map(function (k) { return '<option value="' + k + '"' + (v === k ? ' selected' : '') + '>' + h(lvName(k)) + '</option>'; }).join(''); };
    var head = '<thead><tr><th>' + h(T.study) + '</th>';
    for (var i = 0; i < n; i++) head += '<th title="' + h(D[i]) + '">D' + (i + 1) + '</th>';
    if (showOverall) head += '<th>' + h(T.overallS) + '</th>';
    head += '<th><span class="sr">' + h(T.remove) + '</span></th></tr></thead>';
    var body = rows.map(function (r, ri) {
      var tr = '<tr><td><input type="text" data-r="' + ri + '" data-c="0" value="' + h(r[0]) + '" aria-label="' + h(T.study) + ' ' + (ri + 1) + '" placeholder="' + h(T.studyPh) + '"></td>';
      for (var c = 1; c <= n + (showOverall ? 1 : 0); c++) {
        var lab = c <= n ? 'D' + c + ' ' + D[c - 1] : T.overallS;
        tr += '<td><select data-r="' + ri + '" data-c="' + c + '" aria-label="' + h((r[0] || T.study + ' ' + (ri + 1)) + ', ' + lab) + '" class="rb-s ' + (r[c] || '') + '">' + opts(r[c]) + '</select></td>';
      }
      return tr + '<td><button type="button" class="rb-x" data-del="' + ri + '" aria-label="' + h(T.remove) + ' ' + (ri + 1) + '">\u00D7</button></td></tr>';
    }).join('');
    tab.innerHTML = head + '<tbody>' + body + '</tbody>';
    var key = '<p class="rc-help rb-key">' + D.map(function (d, i) { return '<b>D' + (i + 1) + '</b> ' + h(d); }).join(' \u00B7 ') + '</p>';
    var old = root.querySelector('.rb-key'); if (old) old.remove();
    tab.parentNode.insertAdjacentHTML('afterend', key);
  }

  function setTool(k) {
    if (k === tool) return;
    var had = rows.some(function (r) { return r.slice(1).some(Boolean); });
    var names = rows.map(function (r) { return r[0]; });
    tool = k; rows = names.length ? names.map(function (nm) { var r = blank(); r[0] = nm; return r; }) : [blank(), blank(), blank()];
    [].forEach.call(root.querySelectorAll('#rb-tool button'), function (b) { b.setAttribute('aria-checked', b.getAttribute('data-k') === k); });
    if (had) err.textContent = T.e.switched; else err.textContent = '';
    drawInputs(); render();
  }

  /* map pasted text to a level of the current tool */
  function norm(s) {
    var t = String(s || '').trim().toLowerCase().replace(/[\u2212\u2013\u2014]/g, '-');
    if (!t) return '';
    var L = TOOLS[tool].lv;
    var map = {
      low: ['low', 'l', '+', 'low risk', 'yes', 'green'],
      some: ['some', 'some concerns', 's', '!', 'sc', 'moderate', 'm', 'unclear', '?', 'yellow'],
      moderate: ['moderate', 'm', '!', 'mod', 'some concerns', 'some'],
      high: ['high', 'h', '-', 'high risk', 'no', 'red', 'serious'],
      serious: ['serious', 's', '-', 'high'],
      critical: ['critical', 'c', 'x', '\u00D7', 'xx'],
      ni: ['no information', 'ni', 'n/i', '?', 'unclear', 'nr', 'no info'],
      unclear: ['unclear', 'u', '?', 'some concerns', 'some', 'ni', 'no information']
    };
    for (var i = 0; i < L.length; i++) if (map[L[i]].indexOf(t) >= 0) return L[i];
    for (i = 0; i < L.length; i++) if (t.indexOf(lvName(L[i]).toLowerCase()) === 0) return L[i];
    return null;
  }

  function fromPaste() {
    var txt = root.querySelector('#rb-paste').value.replace(/\r/g, '');
    var lines = txt.split('\n').filter(function (l) { return l.trim(); });
    var n = TOOLS[tool].n, res = [], bad = [];
    lines.forEach(function (l, li) {
      var c = l.indexOf('\t') >= 0 ? l.split('\t') : l.split(/[;,]/);
      c = c.map(function (x) { return x.trim(); });
      var lv = c.slice(1).map(norm);
      if (li === 0 && lv.every(function (x) { return x === null || x === ''; })) return; /* header row */
      if (c.length - 1 < n) { bad.push(li + 1); return; }
      if (lv.some(function (x) { return x === null; })) { bad.push(li + 1); return; }
      var r = [c[0]].concat(lv.slice(0, n));
      r.push(c.length - 1 > n ? lv[n] : '');
      res.push(r);
    });
    if (!res.length) { err.textContent = T.e.paste.replace('{n}', n); return; }
    rows = res;
    showOverall = res.some(function (r) { return r[n + 1]; }) || showOverall;
    root.querySelector('#rb-ov').checked = showOverall;
    err.textContent = bad.length ? T.e.skipped.replace('{l}', bad.join(', ')) : '';
    drawInputs(); render();
  }

  /* ---------- plots ---------- */
  var FONT = 'Arial, Helvetica, sans-serif';
  function tw(s, px) { var c = tw.c || (tw.c = document.createElement('canvas').getContext('2d')); c.font = px + 'px ' + FONT; return c.measureText(s).width; }
  function esc(s) { return h(s); }

  function traffic(data) {
    var n = TOOLS[tool].n, cols = n + (showOverall ? 1 : 0), D = domLabels();
    var nameW = Math.max(120, Math.min(260, Math.max.apply(null, data.map(function (r) { return tw(r[0], 14); })) + 24));
    var cw = 54, rh = 38, top = 70, left = nameW + 20, W = left + cols * cw + 30;
    var Hgrid = data.length * rh;
    var L = TOOLS[tool].lv;
    var legendDom = D.map(function (d, i) { return 'D' + (i + 1) + ': ' + d; });
    var legH = 22 + legendDom.length * 18 + 30 + 20;
    W = Math.max(W, 560);
    var H = top + Hgrid + 24 + legH;
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="' + FONT + '" role="img" aria-label="' + esc(T.figA) + '">';
    o += '<rect width="100%" height="100%" fill="#fff"/>';
    o += '<text x="' + (left + cols * cw / 2) + '" y="22" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1a1a">' + esc(T.rob) + '</text>';
    o += '<rect x="' + left + '" y="' + (top - 30) + '" width="' + cols * cw + '" height="' + (Hgrid + 30) + '" fill="#F4F6F8" stroke="#C9D1DB"/>';
    for (var c = 0; c < cols; c++) {
      var x = left + c * cw + cw / 2, lab = c < n ? 'D' + (c + 1) : T.overallS;
      o += '<text x="' + x + '" y="' + (top - 10) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1a1a1a">' + esc(lab) + '</text>';
      if (c) o += '<line x1="' + (left + c * cw) + '" y1="' + (top - 30) + '" x2="' + (left + c * cw) + '" y2="' + (top + Hgrid) + '" stroke="#C9D1DB"/>';
    }
    o += '<text x="' + (left - 12) + '" y="' + (top - 10) + '" text-anchor="end" font-size="13" font-weight="700" fill="#1a1a1a">' + esc(T.study) + '</text>';
    data.forEach(function (r, i) {
      var y = top + i * rh + rh / 2;
      if (i) o += '<line x1="' + left + '" y1="' + (top + i * rh) + '" x2="' + (left + cols * cw) + '" y2="' + (top + i * rh) + '" stroke="#C9D1DB"/>';
      o += '<text x="' + (left - 12) + '" y="' + (y + 5) + '" text-anchor="end" font-size="14" fill="#1a1a1a">' + esc(r[0]) + '</text>';
      for (var c = 0; c < cols; c++) {
        var v = r[c + 1], cx = left + c * cw + cw / 2;
        if (!v) { o += '<circle cx="' + cx + '" cy="' + y + '" r="14" fill="#fff" stroke="#B9C4D2" stroke-dasharray="3 3"/>'; continue; }
        o += '<circle cx="' + cx + '" cy="' + y + '" r="14" fill="' + LV[v].c + '"/><text x="' + cx + '" y="' + (y + 6) + '" text-anchor="middle" font-size="18" font-weight="700" fill="' + (v === 'some' || v === 'moderate' ? '#1a1a1a' : '#fff') + '">' + LV[v].s + '</text>';
      }
    });
    var ly = top + Hgrid + 34;
    o += '<text x="20" y="' + ly + '" font-size="13" font-weight="700" fill="#1a1a1a">' + esc(T.domains) + '</text>';
    legendDom.forEach(function (d, i) { o += '<text x="20" y="' + (ly + 20 + i * 18) + '" font-size="12.5" fill="#333">' + esc(d) + '</text>'; });
    var jy = ly + 20 + legendDom.length * 18 + 16, jx = 20;
    o += '<text x="' + jx + '" y="' + jy + '" font-size="13" font-weight="700" fill="#1a1a1a">' + esc(T.judg) + '</text>';
    jx += tw(T.judg, 13) + 16;
    L.forEach(function (k) {
      o += '<circle cx="' + (jx + 9) + '" cy="' + (jy - 5) + '" r="9" fill="' + LV[k].c + '"/><text x="' + (jx + 9) + '" y="' + (jy - 0.5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + (k === 'some' || k === 'moderate' ? '#1a1a1a' : '#fff') + '">' + LV[k].s + '</text>';
      o += '<text x="' + (jx + 24) + '" y="' + jy + '" font-size="12.5" fill="#333">' + esc(lvName(k)) + '</text>';
      jx += 24 + tw(lvName(k), 12.5) + 18;
    });
    W = Math.max(W, jx + 10);
    o = o.replace(/^<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.ceil(W) + '" height="' + H + '" viewBox="0 0 ' + Math.ceil(W) + ' ' + H + '" font-family="' + FONT + '" role="img" aria-label="' + esc(T.figA) + '">');
    return o + '</svg>';
  }

  function summary(data) {
    var n = TOOLS[tool].n, D = domLabels(), L = TOOLS[tool].lv;
    var labs = D.map(function (d, i) { return 'D' + (i + 1) + ' ' + d; });
    if (showOverall) labs.push(T.overallL);
    var lw = Math.min(330, Math.max.apply(null, labs.map(function (s) { return tw(s, 13); })) + 20);
    var bw = 520, bh = 26, gap = 12, top = 46, left = lw + 10;
    var H = top + labs.length * (bh + gap) + 70, W = left + bw + 30;
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="' + FONT + '" role="img" aria-label="' + esc(T.figB) + '">';
    o += '<rect width="100%" height="100%" fill="#fff"/>';
    o += '<text x="' + (left + bw / 2) + '" y="22" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1a1a">' + esc(T.sumT) + '</text>';
    labs.forEach(function (lab, i) {
      var y = top + i * (bh + gap), col = i + 1, x = left;
      var vals = data.map(function (r) { return r[col]; }).filter(Boolean), tot = vals.length;
      o += '<text x="' + (left - 10) + '" y="' + (y + bh / 2 + 5) + '" text-anchor="end" font-size="13" fill="#1a1a1a"' + (i === n ? ' font-weight="700"' : '') + '>' + esc(lab) + '</text>';
      if (!tot) { o += '<rect x="' + left + '" y="' + y + '" width="' + bw + '" height="' + bh + '" fill="#F4F6F8" stroke="#C9D1DB"/>'; return; }
      L.forEach(function (k) {
        var c = vals.filter(function (v) { return v === k; }).length; if (!c) return;
        var w = bw * c / tot;
        o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + bh + '" fill="' + LV[k].c + '" stroke="#fff" stroke-width="1"/>';
        if (w > 34) o += '<text x="' + (x + w / 2) + '" y="' + (y + bh / 2 + 5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + (k === 'some' || k === 'moderate' ? '#1a1a1a' : '#fff') + '">' + Math.round(100 * c / tot) + '%</text>';
        x += w;
      });
    });
    var ay = top + labs.length * (bh + gap) - gap + 6;
    for (var p = 0; p <= 100; p += 25) {
      var ax = left + bw * p / 100;
      o += '<line x1="' + ax + '" y1="' + ay + '" x2="' + ax + '" y2="' + (ay + 5) + '" stroke="#555"/><text x="' + ax + '" y="' + (ay + 19) + '" text-anchor="middle" font-size="12" fill="#333">' + p + '%</text>';
    }
    var jy = ay + 46, jx = left;
    L.forEach(function (k) {
      o += '<rect x="' + jx + '" y="' + (jy - 11) + '" width="14" height="14" fill="' + LV[k].c + '"/><text x="' + (jx + 20) + '" y="' + jy + '" font-size="12.5" fill="#333">' + esc(lvName(k)) + '</text>';
      jx += 20 + tw(lvName(k), 12.5) + 18;
    });
    return o + '</svg>';
  }

  function sentence(data) {
    var n = TOOLS[tool].n, L = TOOLS[tool].lv, k = data.length;
    var s = T.sent[tool].replace('{k}', k);
    if (showOverall) {
      var ov = data.map(function (r) { return r[n + 1]; });
      if (ov.every(Boolean)) {
        var parts = L.map(function (l) { var c = ov.filter(function (v) { return v === l; }).length; return c ? T.cnt[l].replace('{c}', c) : ''; }).filter(Boolean);
        s += ' ' + T.sentOv.replace('{list}', join(parts));
      }
    }
    var bad = { high: 1, serious: 1, critical: 1 };
    var best = -1, bi = -1;
    for (var d = 1; d <= n; d++) {
      var c = data.filter(function (r) { return bad[r[d]]; }).length;
      if (c > best) { best = c; bi = d; }
    }
    if (best > 0) s += ' ' + T.sentDom.replace('{lvl}', T.badL[tool]).replace('{d}', domLabels()[bi - 1].toLowerCase()).replace('{c}', best).replace('{k}', k);
    s += ' ' + T.sentFig;
    return s;
  }
  function join(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + T.and + a[a.length - 1]; }

  function dl(svg, name, png) {
    var blob;
    if (!png) { blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + svg], { type: 'image/svg+xml' }); return save(blob, name + '.svg'); }
    var m = svg.match(/width="(\d+(\.\d+)?)" height="(\d+(\.\d+)?)"/), w = +m[1], hh = +m[3], sc = 3;
    var img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = function () {
      var cv = document.createElement('canvas'); cv.width = w * sc; cv.height = hh * sc;
      var cx = cv.getContext('2d'); cx.scale(sc, sc); cx.drawImage(img, 0, 0); URL.revokeObjectURL(url);
      cv.toBlob(function (b) { save(b, name + '.png'); }, 'image/png');
    };
    img.src = url;
  }
  function save(b, fn) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

  var last = {};
  function render() {
    var n = TOOLS[tool].n;
    var data = rows.filter(function (r) { return r[0].trim() || r.slice(1).some(Boolean); }).map(function (r, i) { var x = r.slice(); x[0] = x[0].trim() || T.study + ' ' + (i + 1); return x; });
    if (!data.length) { out.innerHTML = '<p class="rc-help rb-empty">' + h(T.empty) + '</p>'; return; }
    var missing = data.some(function (r) { for (var c = 1; c <= n + (showOverall ? 1 : 0); c++) if (!r[c]) return true; return false; });
    last.a = traffic(data); last.b = summary(data);
    var sent = sentence(data);
    out.innerHTML =
      (missing ? '<p class="rc-tip">' + h(T.missing) + '</p>' : '') +
      '<h3 class="rb-h">' + h(T.figAT) + '</h3><div class="rb-fig">' + last.a + '</div>' +
      '<div class="rc-bar"><button type="button" class="btn" data-dl="a" data-f="png">' + h(T.png) + '</button><button type="button" class="btn ghost" data-dl="a" data-f="svg">' + h(T.svg) + '</button></div>' +
      '<h3 class="rb-h">' + h(T.figBT) + '</h3><div class="rb-fig">' + last.b + '</div>' +
      '<div class="rc-bar"><button type="button" class="btn" data-dl="b" data-f="png">' + h(T.png) + '</button><button type="button" class="btn ghost" data-dl="b" data-f="svg">' + h(T.svg) + '</button></div>' +
      '<h3 class="rb-h">' + h(T.sentT) + '</h3><p class="rc-quote" id="rb-sent">' + h(sent) + '</p><button type="button" class="rc-copy" id="rb-cp">' + h(T.copy) + '</button>' +
      '<p class="rc-help">' + h(T.sentH) + '</p>';
  }

  /* events */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.parentNode.id === 'rb-tool') return setTool(b.getAttribute('data-k'));
    if (b.id === 'rb-add') { rows.push(blank()); drawInputs(); var ins = tab.querySelectorAll('input[data-c="0"]'); ins[ins.length - 1].focus(); return; }
    if (b.id === 'rb-ex') { rows = EX[tool].map(function (r) { return r.slice(); }); showOverall = true; root.querySelector('#rb-ov').checked = true; err.textContent = ''; drawInputs(); return render(); }
    if (b.id === 'rb-clr') { rows = [blank(), blank(), blank()]; err.textContent = ''; drawInputs(); return render(); }
    if (b.id === 'rb-pgo') return fromPaste();
    if (b.hasAttribute('data-del')) { rows.splice(+b.getAttribute('data-del'), 1); if (!rows.length) rows.push(blank()); drawInputs(); return render(); }
    if (b.hasAttribute('data-dl')) return dl(last[b.getAttribute('data-dl')], b.getAttribute('data-dl') === 'a' ? 'risk-of-bias-traffic-light' : 'risk-of-bias-summary', b.getAttribute('data-f') === 'png');
    if (b.id === 'rb-cp') { var t = root.querySelector('#rb-sent').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1600); }, function () {}); }
  });
  root.addEventListener('input', function (e) {
    var t = e.target; if (!t.hasAttribute('data-r')) return;
    rows[+t.getAttribute('data-r')][+t.getAttribute('data-c')] = t.value;
    if (t.tagName === 'SELECT') t.className = 'rb-s ' + t.value;
    render();
  });
  root.querySelector('#rb-ov').addEventListener('change', function (e) { showOverall = e.target.checked; drawInputs(); render(); });

  rows = [blank(), blank(), blank()];
  drawInputs(); render();
})();
