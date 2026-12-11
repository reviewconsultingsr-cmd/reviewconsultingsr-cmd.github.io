/* Cronbach's Alpha Calculator | Review Consulting | https://reviewconsulting.eu
   alpha = k/(k-1) * (1 - sum(item variances) / variance of total score)  (Cronbach, 1951).
   Everything is computed in the browser; no data leaves the page. */
(function () {
  var T = window.ALPHA_T, root = document.getElementById('alpha');
  if (!T || !root) return;
  var h = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var EX = 'Q1\tQ2\tQ3\tQ4\tQ5\n4\t3\t5\t4\t2\n3\t3\t4\t2\t3\n5\t4\t4\t5\t2\n2\t3\t3\t2\t4\n4\t5\t3\t4\t3\n3\t2\t3\t4\t3\n5\t4\t4\t4\t1\n2\t3\t2\t3\t4\n4\t3\t4\t3\t2\n3\t2\t3\t3\t3\n4\t4\t5\t3\t3\n2\t2\t2\t1\t4';
  root.innerHTML = '<div class="rc-box">' +
    '<label class="rc-q" for="al-data">' + h(T.q1) + '</label><p class="rc-help">' + h(T.h1) + '</p>' +
    '<textarea id="al-data" rows="9" spellcheck="false" dir="ltr" placeholder="' + h(T.ph) + '"></textarea>' +
    '<div class="rc-bar"><button type="button" class="btn" id="al-go">' + h(T.go) + '</button>' +
    '<button type="button" class="rc-link" id="al-ex">' + h(T.example) + '</button>' +
    '<button type="button" class="rc-link" id="al-clr">' + h(T.clear) + '</button></div>' +
    '<details class="rc-adv"><summary>' + h(T.revT) + '</summary><p class="rc-help">' + h(T.revH) + '</p>' +
    '<input id="al-rev" type="text" autocomplete="off" dir="ltr" placeholder="5"></details>' +
    '<p class="rc-err" id="al-err" role="alert"></p></div><div id="al-out" aria-live="polite"></div>';
  var ta = document.getElementById('al-data');
  document.getElementById('al-ex').onclick = function () { ta.value = EX; document.getElementById('al-rev').value = '5'; run(); };
  document.getElementById('al-clr').onclick = function () { ta.value = ''; document.getElementById('al-rev').value = ''; document.getElementById('al-out').innerHTML = ''; document.getElementById('al-err').textContent = ''; };
  document.getElementById('al-go').onclick = run;

  function f2(x) { if (!isFinite(x)) return '–'; var s = x.toFixed(2); return s.replace(/^(-?)0\./, '$1.').replace('.', T.dc || '.'); }
  function f2n(x) { return isFinite(x) ? x.toFixed(2).replace('.', T.dc || '.') : '–'; }
  function split(line) {
    if (line.indexOf('\t') > -1) return line.split('\t');
    if (line.indexOf(';') > -1) return line.split(';');
    if (line.indexOf(',') > -1) return line.split(',');
    return line.trim().split(/\s+/);
  }
  function toNum(s) { s = String(s).trim().replace(',', '.'); return s === '' || isNaN(+s) ? NaN : +s; }
  function variance(a) { var n = a.length, m = 0, v = 0, i; for (i = 0; i < n; i++) m += a[i]; m /= n; for (i = 0; i < n; i++) v += (a[i] - m) * (a[i] - m); return v / (n - 1); }
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  function corr(x, y) { var mx = mean(x), my = mean(y), sx = 0, sy = 0, sxy = 0; for (var i = 0; i < x.length; i++) { sx += (x[i] - mx) * (x[i] - mx); sy += (y[i] - my) * (y[i] - my); sxy += (x[i] - mx) * (y[i] - my); } return sxy / Math.sqrt(sx * sy); }
  function alpha(cols) {
    var k = cols.length, n = cols[0].length, sv = 0, tot = [], i, j;
    for (i = 0; i < n; i++) { var s = 0; for (j = 0; j < k; j++) s += cols[j][i]; tot.push(s); }
    for (j = 0; j < k; j++) sv += variance(cols[j]);
    return { a: k / (k - 1) * (1 - sv / variance(tot)), tot: tot };
  }
  function fail(m) { document.getElementById('al-err').textContent = m; document.getElementById('al-out').innerHTML = ''; }

  function run() {
    document.getElementById('al-err').textContent = '';
    var lines = ta.value.split(/\r?\n/).filter(function (l) { return l.trim() !== ''; });
    if (lines.length < 2) return fail(T.e.empty);
    var rows = lines.map(split), names = null;
    if (rows[0].some(function (c) { return isNaN(toNum(c)); })) names = rows.shift().map(function (c) { return c.trim(); });
    var k = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    if (names && names.length > k) k = names.length;
    if (k < 2) return fail(T.e.items);
    var good = [], dropped = 0;
    rows.forEach(function (r) {
      var v = []; for (var j = 0; j < k; j++) v.push(toNum(r[j] === undefined ? '' : r[j]));
      if (v.some(isNaN)) dropped++; else good.push(v);
    });
    if (good.length < 3) return fail(T.e.rows);
    if (!names) { names = []; for (var j = 0; j < k; j++) names.push(T.item + ' ' + (j + 1)); }
    var mn = Infinity, mx = -Infinity;
    good.forEach(function (r) { r.forEach(function (x) { if (x < mn) mn = x; if (x > mx) mx = x; }); });
    var rev = document.getElementById('al-rev').value.split(/[\s,;]+/).filter(Boolean).map(function (x) { return parseInt(x, 10); });
    if (rev.some(function (x) { return !(x >= 1 && x <= k); })) return fail(T.e.rev.replace('{k}', k));
    var cols = [];
    for (j = 0; j < k; j++) cols.push(good.map(function (r) { return rev.indexOf(j + 1) > -1 ? mn + mx - r[j] : r[j]; }));
    if (cols.some(function (c) { return variance(c) === 0; })) return fail(T.e.constant);
    var A = alpha(cols), a = A.a, items = [];
    for (j = 0; j < k; j++) {
      var rest = A.tot.map(function (t, i) { return t - cols[j][i]; });
      var sub = cols.filter(function (_, q) { return q !== j; });
      items.push({ name: names[j] || (T.item + ' ' + (j + 1)), m: mean(cols[j]), sd: Math.sqrt(variance(cols[j])), r: corr(cols[j], rest), ad: k > 2 ? alpha(sub).a : NaN, rev: rev.indexOf(j + 1) > -1 });
    }
    var lv = a >= 0.9 ? 4 : a >= 0.8 ? 3 : a >= 0.7 ? 2 : a >= 0.6 ? 1 : 0;
    var html = '<div class="rc-res rc-l' + lv + '"><p class="rc-lab">Cronbach\'s alpha</p><p class="rc-big" dir="ltr">α = ' + f2(a) + '</p>' +
      '<p class="rc-verdict">' + h(T.lv[lv][0]) + '</p><p class="rc-sub">' + h(T.lv[lv][1]) + '</p>' +
      '<p class="rc-help">' + h(T.base.replace('{k}', k).replace('{n}', good.length)) + (dropped ? ' ' + h(T.dropped.replace('{d}', dropped)) : '') + '</p></div>';
    var low = items.filter(function (it) { return it.r < 0.3 || (isFinite(it.ad) && it.ad > a + 0.005); });
    html += '<h3>' + h(T.itemsT) + '</h3><p class="rc-help">' + h(T.itemsH) + '</p><div class="tw"><table class="tt rc-t"><thead><tr>' +
      T.cols.map(function (c) { return '<th>' + h(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      items.map(function (it) {
        var bad = it.r < 0.3 || (isFinite(it.ad) && it.ad > a + 0.005);
        return '<tr' + (bad ? ' class="rc-warn"' : '') + '><td>' + h(it.name) + (it.rev ? ' <small>(' + h(T.revd) + ')</small>' : '') + '</td><td dir="ltr">' + f2n(it.m) + '</td><td dir="ltr">' + f2n(it.sd) + '</td><td dir="ltr">' + f2(it.r) + '</td><td dir="ltr">' + f2(it.ad) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    if (low.length) html += '<p class="rc-tip">' + h(T.tipLow.replace('{items}', low.map(function (i) { return i.name; }).join(', '))) + '</p>';
    if (items.some(function (it) { return it.r < 0; })) html += '<p class="rc-tip">' + h(T.tipNeg) + '</p>';
    var sent = T.sent.replace('{k}', k).replace('{a}', f2(a)).replace('{n}', good.length);
    var ids = names.map(function (nm, i) { var c = String(nm).replace(/[^A-Za-z0-9_]/g, ''); return /^[A-Za-z]/.test(c) ? c : 'item' + (i + 1); });
    var spss = 'RELIABILITY\n  /VARIABLES=' + ids.join(' ') + '\n  /SCALE(\'Scale\') ALL\n  /MODEL=ALPHA\n  /STATISTICS=DESCRIPTIVE\n  /SUMMARY=TOTAL.';
    var rc = '# install.packages("psych")\nlibrary(psych)\nitems <- mydata[, c(' + ids.map(function (x) { return '"' + x + '"'; }).join(', ') + ')]\n' +
      (rev.length ? '# reverse-scored: ' + rev.map(function (x) { return ids[x - 1]; }).join(', ') + '\nalpha(items, keys = c(' + rev.map(function (x) { return '"' + ids[x - 1] + '"'; }).join(', ') + '))' : 'alpha(items)');
    html += '<h3>' + h(T.sentT) + '</h3><div class="rc-quote" id="al-sent">' + h(sent) + '</div><button type="button" class="rc-copy" data-c="al-sent">' + h(T.copy) + '</button>' +
      '<details class="rc-adv"><summary>' + h(T.checkT) + '</summary><p><strong>SPSS:</strong> ' + h(T.spssH) + '</p><pre class="rc-code" dir="ltr" id="al-spss">' + h(spss) + '</pre>' +
      '<button type="button" class="rc-copy" data-c="al-spss">' + h(T.copy) + '</button><p><strong>R:</strong></p><pre class="rc-code" dir="ltr" id="al-r">' + h(rc) + '</pre>' +
      '<button type="button" class="rc-copy" data-c="al-r">' + h(T.copy) + '</button></details>';
    var out = document.getElementById('al-out'); out.innerHTML = html;
    out.querySelectorAll('.rc-copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = document.getElementById(b.dataset.c).textContent;
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }, function () {});
      });
    });
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
