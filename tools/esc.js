/* Effect Size Converter | Review Consulting | https://reviewconsulting.eu
   Formulas: Borenstein et al. (2009), chapter 7; Zhang & Yu (1998) for OR to RR. */
(function () {
  var T = window.ESC_T, root = document.getElementById('esc');
  if (!T || !root) return;
  var Z = 1.959964, PI = Math.PI, SQ3 = Math.sqrt(3);
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var FIELDS = {
    means: [['m1', T.f.m1], ['sd1', T.f.sd1], ['n1', T.f.n1], ['m2', T.f.m2], ['sd2', T.f.sd2], ['n2', T.f.n2]],
    t: [['t', T.f.t], ['n1', T.f.n1], ['n2', T.f.n2]],
    d: [['d', T.f.d], ['n1', T.f.n1], ['n2', T.f.n2]],
    odds: [['or', T.f.odds], ['lo', T.f.lo, 1], ['hi', T.f.hi, 1], ['n1', T.f.n1, 1], ['n2', T.f.n2, 1]],
    r: [['r', T.f.r], ['n', T.f.n]]
  };
  var EX = {
    means: { m1: 24.1, sd1: 5.2, n1: 40, m2: 21.3, sd2: 5.6, n2: 42 },
    t: { t: 2.31, n1: 35, n2: 37 },
    d: { d: 0.45, n1: 50, n2: 50 },
    odds: { or: 2.1, lo: 1.3, hi: 3.4 },
    r: { r: 0.3, n: 120 }
  };
  var mode = 'means';

  root.innerHTML =
    '<div class="esc-box">' +
    '<label for="esc-type">' + esc(T.have) + '</label>' +
    '<select id="esc-type">' + Object.keys(FIELDS).map(function (k) { return '<option value="' + k + '">' + esc(T.types[k]) + '</option>'; }).join('') + '</select>' +
    '<div id="esc-f" class="esc-grid"></div>' +
    '<details class="esc-more"><summary>' + esc(T.rrT) + '</summary><p class="esc-help">' + esc(T.rrD) + '</p>' +
    '<label for="esc-p0">' + esc(T.f.p0) + '</label><input id="esc-p0" type="text" inputmode="decimal" autocomplete="off" placeholder="0.20"></details>' +
    '<div class="esc-bar"><button class="btn" type="button" id="esc-go">' + esc(T.go) + '</button>' +
    '<button class="esc-link" type="button" id="esc-ex">' + esc(T.example) + '</button>' +
    '<button class="esc-link" type="button" id="esc-clr">' + esc(T.clear) + '</button></div>' +
    '<p class="esc-err" id="esc-err" role="alert"></p></div>' +
    '<div id="esc-out" aria-live="polite"></div>';

  function fields() {
    document.getElementById('esc-f').innerHTML = FIELDS[mode].map(function (f) {
      return '<div><label for="esc-' + f[0] + '">' + esc(f[1]) + (f[2] ? ' <span class="esc-opt">(' + esc(T.optional) + ')</span>' : '') + '</label>' +
        '<input id="esc-' + f[0] + '" type="text" inputmode="decimal" autocomplete="off"></div>';
    }).join('');
    document.getElementById('esc-out').innerHTML = '';
    document.getElementById('esc-err').textContent = '';
  }
  function num(id) {
    var el = document.getElementById('esc-' + id); if (!el) return NaN;
    var v = el.value.trim().replace(',', '.');
    return v === '' ? NaN : Number(v);
  }
  function fmt(x, k) { if (!isFinite(x)) return '–'; k = k === undefined ? 2 : k; var s = x.toFixed(k); return s === '-0.00' ? '0.00' : s; }
  function fail(msg) { document.getElementById('esc-err').textContent = msg; document.getElementById('esc-out').innerHTML = ''; return null; }

  /* Everything is converted to Cohen's d with its variance, then from d to the rest. */
  function toD() {
    var n1 = num('n1'), n2 = num('n2'), d, vd, note = '';
    var okN = function (a, b) { return isFinite(a) && isFinite(b) && a >= 2 && b >= 2; };
    if (mode === 'means') {
      var m1 = num('m1'), s1 = num('sd1'), m2 = num('m2'), s2 = num('sd2');
      if (![m1, s1, m2, s2].every(isFinite) || !okN(n1, n2)) return fail(T.e.fill);
      if (s1 <= 0 || s2 <= 0) return fail(T.e.sd);
      var sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2));
      d = (m1 - m2) / sp;
    } else if (mode === 't') {
      var t = num('t');
      if (!isFinite(t) || !okN(n1, n2)) return fail(T.e.fill);
      d = t * Math.sqrt(1 / n1 + 1 / n2);
    } else if (mode === 'd') {
      d = num('d');
      if (!isFinite(d) || !okN(n1, n2)) return fail(T.e.fill);
    } else if (mode === 'odds') {
      var or = num('or'), lo = num('lo'), hi = num('hi');
      if (!isFinite(or) || or <= 0) return fail(T.e.or);
      var lor = Math.log(or), vlor;
      if (isFinite(lo) && isFinite(hi)) {
        if (lo <= 0 || hi <= lo || or < lo || or > hi) return fail(T.e.ci);
        vlor = Math.pow((Math.log(hi) - Math.log(lo)) / (2 * Z), 2);
      } else if (okN(n1, n2)) {
        d = lor * SQ3 / PI;
        vlor = ((n1 + n2) / (n1 * n2) + d * d / (2 * (n1 + n2))) * PI * PI / 3;
        note = T.noteApprox;
      } else {
        vlor = NaN; note = T.noteNoSe;
      }
      d = lor * SQ3 / PI; vd = vlor * 3 / (PI * PI);
      return { d: d, vd: vd, n1: n1, n2: n2, note: note };
    } else if (mode === 'r') {
      var r = num('r'), n = num('n');
      if (!isFinite(r) || !isFinite(n) || n < 4) return fail(T.e.fill);
      if (Math.abs(r) >= 1) return fail(T.e.r);
      d = 2 * r / Math.sqrt(1 - r * r);
      var vr = Math.pow(1 - r * r, 2) / (n - 1);
      vd = 4 * vr / Math.pow(1 - r * r, 3);
      return { d: d, vd: vd, n1: n / 2, n2: n / 2, note: T.noteR };
    }
    vd = (n1 + n2) / (n1 * n2) + d * d / (2 * (n1 + n2));
    return { d: d, vd: vd, n1: n1, n2: n2, note: note };
  }

  function run() {
    document.getElementById('esc-err').textContent = '';
    var b = toD(); if (!b) return;
    var p0 = num('p0');
    if (isFinite(p0) && (p0 <= 0 || p0 >= 1)) return fail(T.e.p0);
    var se = Math.sqrt(b.vd), hasSe = isFinite(se);
    var dl = b.d - Z * se, dh = b.d + Z * se;
    var n1 = b.n1, n2 = b.n2, hasN = isFinite(n1) && isFinite(n2);
    var a = hasN ? Math.pow(n1 + n2, 2) / (n1 * n2) : 4;
    var J = hasN ? 1 - 3 / (4 * (n1 + n2 - 2) - 1) : NaN;
    var toR = function (x) { return x / Math.sqrt(x * x + a); };
    var toOR = function (x) { return Math.exp(x * PI / SQ3); };
    var toRR = function (o) { return o / (1 - p0 + p0 * o); };
    var rows = [
      ['d', "Cohen's d", b.d, dl, dh],
      ['g', "Hedges' g", J * b.d, J * dl, J * dh],
      ['r', T.rName, toR(b.d), toR(dl), toR(dh)],
      ['or', T.orName, toOR(b.d), toOR(dl), toOR(dh)],
      ['lnor', T.lnorName, b.d * PI / SQ3, dl * PI / SQ3, dh * PI / SQ3]
    ];
    if (isFinite(p0)) { var o = toOR(b.d); rows.push(['rr', T.rrName.replace('{p}', fmt(p0 * 100, 0) + '%'), toRR(o), toRR(toOR(dl)), toRR(toOR(dh))]); }
    var mag = Math.abs(b.d), lvl = mag < 0.2 ? 0 : mag < 0.5 ? 1 : mag < 0.8 ? 2 : 3;
    var ci = function (l, h) { return hasSe && isFinite(l) && isFinite(h) ? '[' + fmt(l) + ', ' + fmt(h) + ']' : '–'; };
    var apa = "Cohen's d = " + fmt(b.d) + (hasSe ? ', 95% CI ' + ci(dl, dh) : '') + '; OR = ' + fmt(toOR(b.d)) + (hasSe ? ', 95% CI ' + ci(toOR(dl), toOR(dh)) : '') + '; r = ' + fmt(toR(b.d)) + (hasSe ? ', 95% CI ' + ci(toR(dl), toR(dh)) : '');
    var rcode = '# install.packages("effectsize")\nlibrary(effectsize)\nd_to_oddsratio(' + fmt(b.d, 3) + ')   # OR\nd_to_r(' + fmt(b.d, 3) + ')           # r\noddsratio_to_d(' + fmt(toOR(b.d), 3) + ')  # back to d';
    var html = '<h2 class="esc-h">' + esc(T.resT) + '</h2>' +
      '<p class="esc-mag esc-m' + lvl + '">' + esc(T.mag[lvl]) + ' <small>' + esc(T.magNote) + '</small></p>' +
      '<div class="tw"><table class="tt esc-t"><thead><tr><th>' + esc(T.col[0]) + '</th><th>' + esc(T.col[1]) + '</th><th>' + esc(T.col[2]) + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var dec = r[0] === 'or' || r[0] === 'rr' ? 2 : 2;
        return '<tr><th>' + esc(r[1]) + '</th><td dir="ltr">' + fmt(r[2], dec) + '</td><td dir="ltr">' + ci(r[3], r[4]) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      (b.note ? '<p class="esc-note">' + esc(b.note) + '</p>' : '') +
      (!hasN ? '<p class="esc-note">' + esc(T.noteNoN) + '</p>' : '') +
      '<h3>' + esc(T.apaT) + '</h3><div class="esc-code" dir="ltr"><code id="esc-apa">' + esc(apa) + '</code><button type="button" class="esc-copy" data-c="esc-apa">' + esc(T.copy) + '</button></div>' +
      '<h3>' + esc(T.rT) + '</h3><div class="esc-code" dir="ltr"><pre id="esc-r">' + esc(rcode) + '</pre><button type="button" class="esc-copy" data-c="esc-r">' + esc(T.copy) + '</button></div>' +
      '<p class="esc-note">' + esc(T.caveat) + '</p>';
    document.getElementById('esc-out').innerHTML = html;
  }

  document.getElementById('esc-type').addEventListener('change', function (e) { mode = e.target.value; fields(); });
  document.getElementById('esc-go').addEventListener('click', run);
  document.getElementById('esc-ex').addEventListener('click', function () {
    var ex = EX[mode]; Object.keys(ex).forEach(function (k) { var el = document.getElementById('esc-' + k); if (el) el.value = ex[k]; }); run();
  });
  document.getElementById('esc-clr').addEventListener('click', function () { fields(); document.getElementById('esc-p0').value = ''; });
  root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') run(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('.esc-copy'); if (!b) return;
    var txt = document.getElementById(b.dataset.c).textContent;
    var done = function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
  });
  fields();
})();
