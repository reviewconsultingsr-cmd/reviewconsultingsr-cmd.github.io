/* Cohen's Kappa Calculator for screening | Review Consulting | https://reviewconsulting.eu
   kappa = (po - pe) / (1 - pe) (Cohen, 1960); approximate SE = sqrt(po(1-po) / (n(1-pe)^2)).
   PABAK = 2po - 1 for two categories (Byrt et al., 1993). Runs only in the browser. */
(function () {
  var T = window.KAPPA_T, root = document.getElementById('kappa');
  if (!T || !root) return;
  var h = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var mode = 'counts';
  var f2 = function (x) { var s = (Math.round(x * 100) / 100).toFixed(2); return s.replace(/^(-?)0\./, '$1.'); };
  var pc = function (x) { return (Math.round(x * 1000) / 10).toFixed(1); };

  root.innerHTML = '<div class="rc-box">' +
    '<span class="rc-q">' + h(T.q1) + '</span>' +
    '<div class="rc-seg" role="radiogroup" id="kp-mode">' +
    '<button type="button" role="radio" data-k="counts" aria-checked="true">' + h(T.m1[0]) + '<small>' + h(T.m1[1]) + '</small></button>' +
    '<button type="button" role="radio" data-k="lists" aria-checked="false">' + h(T.m2[0]) + '<small>' + h(T.m2[1]) + '</small></button></div>' +
    '<div id="kp-c"><p class="rc-help" style="margin-top:14px">' + h(T.hc) + '</p>' +
    '<div class="kp-grid" role="group" aria-label="' + h(T.tabA) + '">' +
    '<span></span><span class="kp-hd">' + h(T.r2) + ': ' + h(T.inc) + '</span><span class="kp-hd">' + h(T.r2) + ': ' + h(T.exc) + '</span>' +
    '<span class="kp-hd kp-rh">' + h(T.r1) + ': ' + h(T.inc) + '</span>' +
    '<label><span class="sr">' + h(T.cell.a) + '</span><input id="kp-a" type="number" min="0" step="1" inputmode="numeric" placeholder="0"><small>' + h(T.cell.a) + '</small></label>' +
    '<label><span class="sr">' + h(T.cell.b) + '</span><input id="kp-b" type="number" min="0" step="1" inputmode="numeric" placeholder="0"><small>' + h(T.cell.b) + '</small></label>' +
    '<span class="kp-hd kp-rh">' + h(T.r1) + ': ' + h(T.exc) + '</span>' +
    '<label><span class="sr">' + h(T.cell.c) + '</span><input id="kp-cc" type="number" min="0" step="1" inputmode="numeric" placeholder="0"><small>' + h(T.cell.c) + '</small></label>' +
    '<label><span class="sr">' + h(T.cell.d) + '</span><input id="kp-d" type="number" min="0" step="1" inputmode="numeric" placeholder="0"><small>' + h(T.cell.d) + '</small></label>' +
    '</div></div>' +
    '<div id="kp-l" hidden><label class="rc-q" for="kp-txt">' + h(T.ql) + '</label><p class="rc-help">' + h(T.hl) + '</p>' +
    '<textarea id="kp-txt" rows="8" spellcheck="false" dir="ltr" placeholder="Reviewer 1\tReviewer 2\nInclude\tInclude\nExclude\tExclude\nExclude\tInclude"></textarea></div>' +
    '<div class="rc-bar"><button type="button" class="btn" id="kp-go">' + h(T.go) + '</button>' +
    '<button type="button" class="rc-link" id="kp-ex">' + h(T.example) + '</button>' +
    '<button type="button" class="rc-link" id="kp-clr">' + h(T.clear) + '</button></div>' +
    '<p class="rc-err" id="kp-err" role="alert"></p></div><div id="kp-out" aria-live="polite"></div>';

  var $ = function (id) { return root.querySelector('#' + id); };
  var out = $('kp-out'), err = $('kp-err');

  function setMode(k) {
    mode = k;
    [].forEach.call(root.querySelectorAll('#kp-mode button'), function (b) { b.setAttribute('aria-checked', b.getAttribute('data-k') === k); });
    $('kp-c').hidden = k !== 'counts'; $('kp-l').hidden = k !== 'lists';
    err.textContent = ''; out.innerHTML = '';
  }

  /* returns {cats:[...], m:[[...]]} */
  function readCounts() {
    var v = ['kp-a', 'kp-b', 'kp-cc', 'kp-d'].map(function (id) { var s = $(id).value.trim(); return s === '' ? 0 : Number(s); });
    if (v.some(function (x) { return !(x >= 0) || Math.floor(x) !== x; })) throw T.e.int;
    if (v[0] + v[1] + v[2] + v[3] < 2) throw T.e.few;
    return { cats: [T.inc, T.exc], m: [[v[0], v[1]], [v[2], v[3]]] };
  }
  function readLists() {
    var lines = $('kp-txt').value.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    var pairs = [], skipped = 0;
    lines.forEach(function (l, i) {
      var c = l.indexOf('\t') >= 0 ? l.split('\t') : l.split(/[;,]/);
      if (c.length < 2) { skipped++; return; }
      var a = c[0].trim(), b = c[1].trim();
      if (!a || !b) { skipped++; return; }
      if (i === 0 && /review|rater|judge|κριτ|évalu|مراجع/i.test(a + b)) return;
      pairs.push([canon(a), canon(b)]);
    });
    if (pairs.length < 2) throw T.e.few;
    var cats = []; pairs.forEach(function (p) { p.forEach(function (x) { if (cats.indexOf(x) < 0) cats.push(x); }); });
    if (cats.length < 2) cats.push(cats[0] === T.inc ? T.exc : T.inc);
    if (cats.length > 10) throw T.e.cats;
    var m = cats.map(function () { return cats.map(function () { return 0; }); });
    pairs.forEach(function (p) { m[cats.indexOf(p[0])][cats.indexOf(p[1])]++; });
    return { cats: cats, m: m, skipped: skipped };
  }
  function canon(s) {
    var t = s.toLowerCase();
    if (/^(1|y|yes|i|inc|include|included|ναι|σ|συμπερ|oui|incl|نعم)/.test(t) && !/^(in ?doubt|maybe)/.test(t)) return T.inc;
    if (/^(0|n|no|e|exc|exclude|excluded|όχι|οχι|α|απορ|non|excl|لا)/.test(t)) return T.exc;
    if (/^(\?|maybe|unsure|unclear|doubt|ίσως|ισως|peut)/.test(t)) return T.maybe;
    return s.trim();
  }

  function stats(d) {
    var k = d.cats.length, n = 0, agree = 0, r = [], c = [];
    for (var i = 0; i < k; i++) { r[i] = 0; c[i] = 0; }
    for (i = 0; i < k; i++) for (var j = 0; j < k; j++) { var x = d.m[i][j]; n += x; r[i] += x; c[j] += x; if (i === j) agree += x; }
    var po = agree / n, pe = 0;
    for (i = 0; i < k; i++) pe += (r[i] / n) * (c[i] / n);
    if (pe >= 1) throw T.e.same;
    var kap = (po - pe) / (1 - pe), se = Math.sqrt(po * (1 - po) / (n * (1 - pe) * (1 - pe)));
    return { n: n, k: k, po: po, pe: pe, kap: kap, lo: Math.max(-1, kap - 1.96 * se), hi: Math.min(1, kap + 1.96 * se), pabak: k === 2 ? 2 * po - 1 : null, r: r, c: c };
  }
  function band(x, B) { for (var i = 0; i < B.length; i++) if (x <= B[i][0] + 1e-9) return B[i][1]; return B[B.length - 1][1]; }

  function run() {
    err.textContent = ''; out.innerHTML = '';
    var d, s;
    try { d = mode === 'counts' ? readCounts() : readLists(); s = stats(d); } catch (e) { err.textContent = typeof e === 'string' ? e : T.e.few; return; }
    var lk = band(s.kap, T.landis), mh = band(s.kap, T.mchugh);
    var lvl = s.kap < 0.41 ? 0 : (s.kap < 0.61 ? 1 : 2);
    var sent = T.sent.replace('{n}', s.n).replace('{p}', pc(s.po)).replace('{k}', f2(s.kap)).replace('{lo}', f2(s.lo)).replace('{hi}', f2(s.hi)).replace('{lk}', lk.toLowerCase());
    var tab = '<div class="tw"><table class="tt kp-t"><thead><tr><th></th>' + d.cats.map(function (x) { return '<th>' + h(T.r2) + ': ' + h(x) + '</th>'; }).join('') + '<th>' + h(T.total) + '</th></tr></thead><tbody>' +
      d.cats.map(function (x, i) { return '<tr><th>' + h(T.r1) + ': ' + h(x) + '</th>' + d.m[i].map(function (v, j) { return '<td' + (i === j ? ' class="kp-ag"' : '') + '>' + v + '</td>'; }).join('') + '<td>' + s.r[i] + '</td></tr>'; }).join('') +
      '<tr><th>' + h(T.total) + '</th>' + s.c.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '<td><b>' + s.n + '</b></td></tr></tbody></table></div>';
    var paradox = s.k === 2 && s.po >= 0.85 && s.kap < 0.6;
    var r = 'library(irr)\n# one row per record, one column per reviewer\nratings <- data.frame(r1 = c(' + rep(d, 0) + '), r2 = c(' + rep(d, 1) + '))\nkappa2(ratings)';
    out.innerHTML =
      '<div class="rc-res rc-l' + lvl + '"><p class="rc-lab">' + h(T.resL) + '</p><p class="rc-big" dir="ltr">\u03BA = ' + f2(s.kap) + '</p>' +
      '<p class="rc-verdict">' + h(lk) + ' ' + h(T.agreement) + '</p>' +
      '<p class="rc-sub" dir="ltr">95% CI ' + f2(s.lo) + ' ' + h(T.to) + ' ' + f2(s.hi) + ' \u00B7 ' + h(T.pctL) + ' ' + pc(s.po) + '% \u00B7 n = ' + s.n + '</p>' +
      '<p class="rc-inv">' + h(T.mchughL) + ': <b>' + h(mh) + '</b>' + (s.pabak !== null ? ' \u00B7 PABAK = ' + f2(s.pabak) : '') + '</p></div>' +
      (d.skipped ? '<p class="rc-help">' + h(T.skipped.replace('{s}', d.skipped)) + '</p>' : '') +
      (paradox ? '<p class="rc-tip" style="margin-top:16px">' + h(T.paradox.replace('{p}', pc(s.po)).replace('{b}', f2(s.pabak))) + '</p>' : '') +
      '<h3 class="rb-h">' + h(T.tabT) + '</h3>' + tab +
      '<p class="rc-help">' + h(T.peH.replace('{pe}', pc(s.pe))) + '</p>' +
      '<h3 class="rb-h">' + h(T.sentT) + '</h3><p class="rc-quote" id="kp-sent">' + h(sent) + '</p><button type="button" class="rc-copy" data-cp="kp-sent">' + h(T.copy) + '</button>' +
      (paradox ? '<p class="rc-help">' + h(T.sentPab.replace('{b}', f2(s.pabak))) + '</p>' : '') +
      '<h3 class="rb-h">' + h(T.checkT) + '</h3><pre class="rc-code" id="kp-r">' + h(r) + '</pre><button type="button" class="rc-copy" data-cp="kp-r">' + h(T.copy) + '</button>';
  }
  function rep(d, who) {
    var a = [];
    for (var i = 0; i < d.cats.length; i++) for (var j = 0; j < d.cats.length; j++) {
      var v = d.m[i][j]; if (!v) continue;
      var lab = JSON.stringify(who ? d.cats[j] : d.cats[i]);
      a.push('rep(' + lab + ', ' + v + ')');
    }
    return a.join(', ');
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.parentNode.id === 'kp-mode') return setMode(b.getAttribute('data-k'));
    if (b.id === 'kp-go') return run();
    if (b.id === 'kp-ex') {
      if (mode === 'counts') { $('kp-a').value = 42; $('kp-b').value = 9; $('kp-cc').value = 6; $('kp-d').value = 343; }
      else { var L = ['Reviewer 1\tReviewer 2']; for (var i = 0; i < 40; i++) L.push(i < 7 ? 'Include\tInclude' : i < 9 ? 'Include\tExclude' : i < 10 ? 'Exclude\tInclude' : 'Exclude\tExclude'); $('kp-txt').value = L.join('\n'); }
      return run();
    }
    if (b.id === 'kp-clr') { ['kp-a', 'kp-b', 'kp-cc', 'kp-d', 'kp-txt'].forEach(function (id) { $(id).value = ''; }); err.textContent = ''; out.innerHTML = ''; return; }
    if (b.hasAttribute('data-cp')) { var t = $(b.getAttribute('data-cp')).textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1600); }, function () {}); }
  });
  root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') run(); });
})();
