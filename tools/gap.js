/* Review Gap Finder. Uses NCBI E-utilities (PubMed). (c) Review Consulting, https://reviewconsulting.eu */
(function () {
  'use strict';
  var T = window.GAP_T, root = document.getElementById('gap');
  if (!T || !root) return;
  var EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/', TAIL = '&tool=reviewconsulting&email=info%40reviewconsulting.eu';
  var EX = ['older adults, elderly, aged', 'exercise, physical activity, resistance training', '', 'falls, accidental falls'];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(id) { return document.getElementById(id); }
  function fmt(n) { try { return Number(n).toLocaleString(document.documentElement.lang); } catch (e) { return String(n); } }
  function fill(t, d) { return t.replace(/\{(\w+)\}/g, function (m, k) { return d[k] === undefined ? m : d[k]; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var last = 0;
  function get(path) {
    var gap = Math.max(0, last + 380 - Date.now());
    return wait(gap).then(function () { last = Date.now(); return fetch(EU + path + TAIL); })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function count(term, extra) {
    return get('esearch.fcgi?db=pubmed&retmode=json&term=' + encodeURIComponent(term) + (extra || '&retmax=0')).then(function (j) { return j.esearchresult; });
  }

  function concept(raw) {
    var terms = String(raw || '').split(/\n|,|;|\s+OR\s+/i).map(function (t) { return t.trim().replace(/[()]/g, ''); }).filter(Boolean);
    if (!terms.length) return null;
    terms = terms.map(function (t) { return /^".*"$/.test(t) ? t : t.replace(/"/g, ''); });
    return terms.length === 1 ? terms[0] : '(' + terms.join(' OR ') + ')';
  }
  function query() {
    var parts = [0, 1, 2, 3].map(function (i) { return concept(el('gap-c' + i).value); }).filter(Boolean);
    return parts.length ? parts.join(' AND ') : null;
  }

  var h = '<form id="gap-f" novalidate><div class="gap-grid">';
  T.concepts.forEach(function (c, i) {
    h += '<label><span>' + esc(c[0]) + (i === 2 ? ' <em>' + esc(T.optional) + '</em>' : '') + '</span><textarea id="gap-c' + i + '" rows="2" dir="ltr" placeholder="' + esc(c[1]) + '"></textarea></label>';
  });
  h += '</div><p class="gap-hint">' + esc(T.hint) + '</p><div class="gap-bar"><button class="btn" type="submit" id="gap-go">' + esc(T.go) + '</button>' +
    '<button class="btn ghost" type="button" id="gap-ex">' + esc(T.example) + '</button><button class="gap-link" type="button" id="gap-clr">' + esc(T.clear) + '</button></div></form>' +
    '<div id="gap-out" aria-live="polite"></div>';
  root.innerHTML = h;
  var out = el('gap-out'), btn = el('gap-go');

  function yearsBetween(d) { return Math.max(0, (Date.now() - d.getTime()) / (365.25 * 864e5)); }
  function parseDate(s) { var m = String(s || '').match(/(\d{4})\/(\d{2})\/(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }

  function run() {
    var q = query();
    if (!q) { out.innerHTML = '<p class="gap-warn">' + esc(T.needConcept) + '</p>'; return; }
    btn.disabled = true; btn.textContent = T.working; out.innerHTML = '<p class="gap-d">' + esc(T.working) + '</p>';
    var R = { q: q };
    count(q).then(function (r) { R.all = +r.count; R.tr = r.querytranslation || ''; R.err = r.errorlist || {};
      return count('(' + q + ') AND systematic[sb]', '&retmax=10&sort=pub_date'); })
    .then(function (r) { R.sr = +r.count; R.ids = r.idlist || []; return count('(' + q + ') AND meta-analysis[pt]'); })
    .then(function (r) { R.ma = +r.count; return count('(' + q + ') AND randomized controlled trial[pt]'); })
    .then(function (r) { R.rct = +r.count;
      return R.ids.length ? get('esummary.fcgi?db=pubmed&retmode=json&id=' + R.ids.join(',')) : null; })
    .then(function (j) {
      R.list = [];
      if (j && j.result) R.ids.forEach(function (id) { var x = j.result[id]; if (x) R.list.push({ id: id, title: x.title, journal: x.source, date: x.pubdate, sort: parseDate(x.sortpubdate) }); });
      var now = new Date(); var dates = R.list.map(function (x) { return x.sort && x.sort > now ? now : x.sort; }).filter(Boolean).sort(function (a, b) { return b - a; });
      R.latest = dates[0] || null;
      if (!R.latest) return null;
      var d = R.latest, ds = d.getFullYear() + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + ('0' + d.getDate()).slice(-2);
      R.since = ds;
      var range = ' AND ("' + ds + '"[dp] : "3000"[dp])';
      return count('(' + q + ') AND randomized controlled trial[pt]' + range).then(function (r) { R.newRct = +r.count;
        return count('(' + q + ') NOT (review[pt] OR systematic[sb] OR meta-analysis[pt] OR editorial[pt] OR comment[pt] OR letter[pt])' + range); })
        .then(function (r) { R.newAll = +r.count; });
    })
    .then(function () { render(R); })
    .catch(function () { out.innerHTML = '<p class="gap-warn">' + esc(T.pmError) + '</p>'; })
    .then(function () { btn.disabled = false; btn.textContent = T.go; });
  }

  function verdict(R) {
    if (!R.sr) return R.all < 20 ? 'few' : 'open';
    var yrs = R.latest ? yearsBetween(R.latest) : 99, useRct = R.rct > 0, n = useRct ? R.newRct : R.newAll, thr = useRct ? 3 : 20;
    R.yrs = yrs; R.newN = n; R.useRct = useRct;
    if (yrs >= 3 && n >= thr) return 'update';
    if (yrs < 2 && n < thr) return 'covered';
    return 'check';
  }

  function render(R) {
    var v = verdict(R), V = T.V[v], o = '';
    var nf = (R.err.phrasesnotfound || []).concat(R.err.fieldsnotfound || []);
    if (nf.length) o += '<p class="gap-warn">' + esc(T.notFound) + ' ' + nf.map(function (x) { return '<code>' + esc(x) + '</code>'; }).join(', ') + '</p>';
    if (R.sr > 50) o += '<p class="gap-warn">' + esc(fill(T.crowded, { sr: fmt(R.sr) })) + '</p>';
    o += '<div class="gap-v gap-' + v + '"><strong>' + esc(V[0]) + '</strong><p>' + esc(fill(V[1], { sr: fmt(R.sr), yrs: R.yrs !== undefined ? R.yrs.toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '', n: fmt(R.newN || 0), all: fmt(R.all),
      what: R.useRct ? T.rcts : T.studies })) + '</p></div>';
    o += '<div class="gap-stats">' +
      stat(R.all, T.S.all) + stat(R.sr, T.S.sr) + stat(R.ma, T.S.ma) + stat(R.rct, T.S.rct) +
      (R.latest ? stat(R.latest.getFullYear(), T.S.latest, true) + stat(R.newRct, fill(T.S.newRct, { d: R.since })) + stat(R.newAll, fill(T.S.newAll, { d: R.since })) : '') + '</div>';
    if (R.list.length) {
      o += '<h3>' + esc(fill(T.listT, { n: R.list.length, total: fmt(R.sr) })) + '</h3><ol class="gap-list">' + R.list.map(function (x) {
        return '<li><a href="https://pubmed.ncbi.nlm.nih.gov/' + esc(x.id) + '/" target="_blank" rel="noopener">' + esc(x.title) + '</a><span>' + esc(x.journal) + ', ' + esc(x.date) + '</span></li>';
      }).join('') + '</ol>';
    }
    var pm = 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent('(' + R.q + ') AND systematic[sb]');
    o += '<div class="gap-bar"><a class="btn ghost" href="' + esc(pm) + '" target="_blank" rel="noopener">' + esc(T.openPm) + '</a>' +
      '<a class="btn ghost" href="https://www.crd.york.ac.uk/prospero/" target="_blank" rel="noopener">' + esc(T.openPros) + '</a></div>';
    o += '<details><summary>' + esc(T.howRead) + '</summary><pre dir="ltr">' + esc(R.tr || R.q) + '</pre></details>';
    o += '<p class="gap-note">' + esc(T.note) + '</p>';
    out.innerHTML = o;
  }
  function stat(n, label, raw) { return '<div><b>' + (raw ? esc(n) : fmt(n)) + '</b><span>' + esc(label) + '</span></div>'; }

  el('gap-f').addEventListener('submit', function (e) { e.preventDefault(); run(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'gap-ex') { EX.forEach(function (v, i) { el('gap-c' + i).value = v; }); run(); }
    else if (b.id === 'gap-clr') { [0, 1, 2, 3].forEach(function (i) { el('gap-c' + i).value = ''; }); out.innerHTML = ''; }
  });
})();
