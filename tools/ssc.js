/* Sample Size Calculator | Review Consulting | https://reviewconsulting.eu
   Survey: Cochran (1977) with finite population correction.
   Two groups: normal approximation with Guenther (1981) t-correction (matches G*Power to within 1).
   Correlation: Fisher z approximation (Cohen, 1988). */
(function () {
  var T = window.SSC_T, root = document.getElementById('ssc');
  if (!T || !root) return;
  var h = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function qnorm(p) { // Acklam's inverse normal
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  var S = { mode: 'survey', moe: 5, size: 'medium', power: 80 };
  var D = { small: 0.2, medium: 0.5, large: 0.8 }, R = { small: 0.1, medium: 0.3, large: 0.5 };
  function seg(name, opts, cur) {
    return '<div class="rc-seg" role="radiogroup">' + opts.map(function (o) {
      return '<button type="button" role="radio" aria-checked="' + (String(o[0]) === String(cur)) + '" data-k="' + name + '" data-v="' + o[0] + '">' + o[1] + (o[2] ? '<small>' + h(o[2]) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function num(id) { var el = document.getElementById(id); if (!el) return NaN; var v = el.value.trim().replace(/\s/g, '').replace(',', '.'); return v === '' ? NaN : Number(v); }
  function fmt(x) { return T.num ? T.num(x) : String(x); }
  function dec(x) { return String(x).replace('.', T.dc || '.'); }

  function draw() {
    var m = S.mode, html = '<div class="rc-box"><p class="rc-q">' + h(T.q1) + '</p>' +
      seg('mode', [['survey', h(T.modes.survey[0]), T.modes.survey[1]], ['groups', h(T.modes.groups[0]), T.modes.groups[1]], ['relation', h(T.modes.relation[0]), T.modes.relation[1]]], m);
    if (m === 'survey') {
      html += '<p class="rc-q">' + h(T.moeQ) + '</p>' + seg('moe', [[3, '± 3%', T.moeL[0]], [5, '± 5%', T.moeL[1]], [10, '± 10%', T.moeL[2]]], S.moe) +
        '<label class="rc-q" for="ssc-N">' + h(T.popQ) + '</label><p class="rc-help">' + h(T.popH) + '</p>' +
        '<input id="ssc-N" type="text" inputmode="numeric" autocomplete="off" placeholder="' + h(T.popP) + '" value="' + (S.N || '') + '">';
    } else {
      var L = m === 'groups' ? T.diff : T.rel;
      html += '<p class="rc-q">' + h(L.q) + '</p><p class="rc-help">' + h(L.help) + '</p>' +
        seg('size', [['small', h(L.s[0]), L.s[1]], ['medium', h(L.m[0]), L.m[1]], ['large', h(L.l[0]), L.l[1]]], S.size);
    }
    html += '<label class="rc-q" for="ssc-nr">' + h(T.nrQ) + '</label><p class="rc-help">' + h(T.nrH) + '</p>' +
      '<div class="rc-suffix"><input id="ssc-nr" type="text" inputmode="numeric" autocomplete="off" value="' + (S.nr === undefined ? 20 : S.nr) + '"><span>%</span></div>' +
      '<details class="rc-adv"' + (S.adv ? ' open' : '') + '><summary>' + h(T.adv) + '</summary>';
    if (m === 'survey') {
      html += '<label for="ssc-p">' + h(T.pQ) + '</label><p class="rc-help">' + h(T.pH) + '</p><div class="rc-suffix"><input id="ssc-p" type="text" inputmode="numeric" autocomplete="off" value="' + (S.p === undefined ? 50 : S.p) + '"><span>%</span></div>';
    } else {
      html += '<label for="ssc-es">' + h(m === 'groups' ? T.esD : T.esR) + '</label><input id="ssc-es" type="text" inputmode="decimal" autocomplete="off" placeholder="' + (m === 'groups' ? D[S.size] : R[S.size]) + '" value="' + (S.es || '') + '">' +
        '<p class="rc-q" style="margin-top:14px">' + h(T.powQ) + '</p>' + seg('power', [[80, '80%', T.powL[0]], [90, '90%', T.powL[1]]], S.power);
    }
    html += '<p class="rc-help">' + h(T.fixed) + '</p></details></div><div id="ssc-out" aria-live="polite"></div>';
    root.innerHTML = html;
    root.querySelectorAll('.rc-seg button').forEach(function (b) {
      b.addEventListener('click', function () { save(); S[b.dataset.k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; if (b.dataset.k === 'mode' || b.dataset.k === 'size') S.es = ''; draw(); });
    });
    root.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', function () { save(); calc(); }); });
    root.querySelector('.rc-adv').addEventListener('toggle', function (e) { S.adv = e.target.open; });
    calc();
  }
  function save() {
    ['N', 'nr', 'p', 'es'].forEach(function (k) { var el = document.getElementById('ssc-' + k); if (el) S[k] = el.value; });
  }
  function calc() {
    var out = document.getElementById('ssc-out'), err = [];
    var za = qnorm(0.975), nr = num('ssc-nr'); if (isNaN(nr)) nr = 0;
    if (nr < 0 || nr >= 90) err.push(T.e.nr);
    var n, per = null, sent, rcode, gp = null, val;
    if (S.mode === 'survey') {
      var p = num('ssc-p'); if (isNaN(p)) p = 50;
      var N = num('ssc-N'), e = S.moe / 100;
      if (p <= 0 || p >= 100) err.push(T.e.p);
      if (!isNaN(N) && (N < 2 || Math.floor(N) !== N)) err.push(T.e.N);
      if (err.length) { out.innerHTML = '<p class="rc-err" role="alert">' + h(err.join(' ')) + '</p>'; return; }
      var pp = p / 100, n0 = za * za * pp * (1 - pp) / (e * e);
      n = Math.ceil(isNaN(N) ? n0 : n0 / (1 + (n0 - 1) / N));
      if (!isNaN(N) && n > N) n = N;
      sent = (isNaN(N) ? T.sent.survey : T.sent.surveyN).replace('{moe}', S.moe).replace('{p}', p).replace('{N}', fmt(N));
      rcode = 'p <- ' + pp + '   # expected proportion\ne <- ' + e + '  # margin of error\nn0 <- qnorm(0.975)^2 * p * (1 - p) / e^2\n' +
        (isNaN(N) ? 'ceiling(n0)' : 'N <- ' + N + '  # population size\nceiling(n0 / (1 + (n0 - 1) / N))');
    } else {
      var zb = qnorm(S.power / 100), es = num('ssc-es'), groups = S.mode === 'groups';
      if (isNaN(es)) es = groups ? D[S.size] : R[S.size];
      if (groups && (es <= 0 || es > 3)) err.push(T.e.d);
      if (!groups && (es <= 0 || es >= 1)) err.push(T.e.r);
      if (err.length) { out.innerHTML = '<p class="rc-err" role="alert">' + h(err.join(' ')) + '</p>'; return; }
      if (groups) {
        per = Math.ceil(2 * Math.pow(za + zb, 2) / (es * es) + za * za / 4); n = 2 * per;
        sent = T.sent.groups.replace('{d}', dec(es)).replace('{pow}', S.power).replace('{per}', fmt(per));
        rcode = 'library(pwr)\npwr.t.test(d = ' + es + ', power = ' + (S.power / 100).toFixed(2) + ', sig.level = 0.05)';
        gp = T.gpG.replace('{d}', es).replace('{pow}', (S.power / 100).toFixed(2));
      } else {
        var C = 0.5 * Math.log((1 + es) / (1 - es));
        n = Math.ceil(Math.pow((za + zb) / C, 2) + 3);
        sent = T.sent.relation.replace('{r}', dec(es)).replace('{pow}', S.power);
        rcode = 'library(pwr)\npwr.r.test(r = ' + es + ', power = ' + (S.power / 100).toFixed(2) + ', sig.level = 0.05)';
        gp = T.gpR.replace('{r}', es).replace('{pow}', (S.power / 100).toFixed(2));
      }
    }
    var inv = Math.ceil(n / (1 - nr / 100)), invPer = per ? Math.ceil(per / (1 - nr / 100)) : null;
    var big = '<div class="rc-res"><p class="rc-lab">' + h(T.need) + '</p><p class="rc-big">' + fmt(n) + ' <span>' + h(T.people) + '</span></p>' +
      (per ? '<p class="rc-sub">' + h(T.perGroup.replace('{n}', fmt(per))) + '</p>' : '') +
      (nr > 0 ? '<p class="rc-inv">' + h(T.invite.replace('{n}', fmt(inv)).replace('{nr}', nr)) + (invPer ? ' ' + h(T.invPer.replace('{n}', fmt(invPer))) : '') + '</p>' : '') + '</div>';
    var full = sent.replace('{n}', fmt(n)) + (nr > 0 ? ' ' + T.sent.nr.replace('{nr}', nr).replace('{inv}', fmt(inv)) : '');
    big += '<h3>' + h(T.sentT) + '</h3><div class="rc-quote" id="ssc-sent">' + h(full) + '</div><button type="button" class="rc-copy" data-c="ssc-sent">' + h(T.copy) + '</button>' +
      '<details class="rc-adv"><summary>' + h(T.checkT) + '</summary>' +
      (gp ? '<p><strong>G*Power:</strong> ' + h(gp) + '</p>' : '') +
      '<p><strong>R:</strong></p><pre class="rc-code" dir="ltr" id="ssc-r">' + h(rcode) + '</pre><button type="button" class="rc-copy" data-c="ssc-r">' + h(T.copy) + '</button>' +
      '<p class="rc-help">' + h(T.diffNote) + '</p></details>';
    out.innerHTML = big;
    out.querySelectorAll('.rc-copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = document.getElementById(b.dataset.c).textContent;
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }, function () {});
      });
    });
  }
  draw();
})();
