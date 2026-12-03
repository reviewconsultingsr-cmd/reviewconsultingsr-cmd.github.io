/* Grey Literature Finder. (c) Review Consulting, https://reviewconsulting.eu */
(function () {
  'use strict';
  var T = window.GL_T, root = document.getElementById('gl');
  if (!T || !root) return;
  var E = encodeURIComponent;
  var EX = ['older adults, elderly', 'exercise, physical activity', 'falls'];
  var FIELDS = ['med', 'nurs', 'psy', 'edu', 'soc'];
  // automatic sources: id, fields, kind (reg = trial register, other = other grey literature)
  var AUTO = [
    { id: 'ctg', name: 'ClinicalTrials.gov', f: ['med', 'nurs', 'psy'], kind: 'reg' },
    { id: 'eric', name: 'ERIC (reports, theses)', f: ['edu', 'psy', 'soc', 'nurs'], kind: 'other' },
    { id: 'dc', name: 'DataCite (theses, reports, preprints, conference papers)', f: FIELDS, kind: 'other' },
    { id: 'crd', name: 'Crossref: dissertations', f: FIELDS, kind: 'other', noCount: true, type: 'dissertation' },
    { id: 'crr', name: 'Crossref: reports', f: FIELDS, kind: 'other', noCount: true, type: 'report' },
    { id: 'crc', name: 'Crossref: conference papers', f: FIELDS, kind: 'other', noCount: true, type: 'proceedings-article' },
    { id: 'crp', name: 'Crossref: preprints', f: FIELDS, kind: 'other', noCount: true, type: 'posted-content' }
  ];
  // one-click sources: name, url builder (q = boolean, w = plain words), fields, kind, note key
  var LINKS = [
    { name: 'WHO ICTRP', u: function () { return 'https://trialsearch.who.int/'; }, f: ['med', 'nurs', 'psy'], kind: 'reg', note: 'paste' },
    { name: 'ISRCTN', u: function (q, w) { return 'https://www.isrctn.com/search?q=' + E(w); }, f: ['med', 'nurs', 'psy'], kind: 'reg' },
    { name: 'medRxiv', u: function (q, w) { return 'https://www.medrxiv.org/search/' + E(w); }, f: ['med', 'nurs', 'psy'], kind: 'other' },
    { name: 'Europe PMC (preprints)', u: function (q) { return 'https://europepmc.org/search?query=' + E('(' + q + ') AND SRC:PPR'); }, f: ['med', 'nurs', 'psy'], kind: 'other' },
    { name: 'WHO IRIS', u: function (q, w) { return 'https://iris.who.int/discover?query=' + E(w); }, f: ['med', 'nurs'], kind: 'other' },
    { name: 'NICE', u: function (q, w) { return 'https://www.nice.org.uk/search?q=' + E(w); }, f: ['med', 'nurs'], kind: 'other' },
    { name: 'PsyArXiv', u: function (q, w) { return 'https://osf.io/preprints/psyarxiv/discover?q=' + E(w); }, f: ['psy'], kind: 'other' },
    { name: 'ERIC', u: function (q) { return 'https://eric.ed.gov/?q=' + E(q); }, f: ['edu', 'psy', 'soc', 'nurs'], kind: 'other' },
    { name: 'EdArXiv', u: function (q, w) { return 'https://osf.io/preprints/edarxiv/discover?q=' + E(w); }, f: ['edu'], kind: 'other' },
    { name: 'SSRN', u: function (q, w) { return 'https://papers.ssrn.com/sol3/results.cfm?txtKey_Words=' + E(w); }, f: ['soc', 'edu'], kind: 'other' },
    { name: 'SocArXiv', u: function (q, w) { return 'https://osf.io/preprints/socarxiv/discover?q=' + E(w); }, f: ['soc'], kind: 'other' },
    { name: 'OATD (theses)', u: function (q) { return 'https://oatd.org/oatd/search?q=' + E(q); }, f: FIELDS, kind: 'other' },
    { name: 'BASE', u: function (q) { return 'https://www.base-search.net/Search/Results?lookfor=' + E(q); }, f: FIELDS, kind: 'other' },
    { name: 'CORE', u: function (q) { return 'https://core.ac.uk/search?q=' + E(q); }, f: FIELDS, kind: 'other' },
    { name: 'Google Scholar', u: function (q) { return 'https://scholar.google.com/scholar?q=' + E(q); }, f: FIELDS, kind: 'other', note: 'scholar' },
    { name: 'ProQuest Dissertations & Theses', u: function () { return 'https://www.proquest.com/pqdtglobal/'; }, f: FIELDS, kind: 'other', note: 'sub' },
    { name: 'PROSPERO', u: function () { return 'https://www.crd.york.ac.uk/prospero/'; }, f: ['med', 'nurs', 'psy', 'soc'], kind: 'none', note: 'prospero' }
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(id) { return document.getElementById(id); }
  function fmt(n) { try { return Number(n).toLocaleString(document.documentElement.lang); } catch (e) { return String(n); } }
  function today() { return new Date().toISOString().slice(0, 10); }
  function getJSON(u) {
    var c = window.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, 20000);
    return fetch(u, c ? { signal: c.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { if (t) clearTimeout(t); return j; }, function (e) { if (t) clearTimeout(t); throw e; });
  }
  function terms(raw) { return String(raw || '').split(/\n|,|;|\s+OR\s+/i).map(function (t) { return t.trim().replace(/[()"]/g, ''); }).filter(Boolean); }
  function build() {
    var cs = [0, 1, 2].map(function (i) { return terms(el('gl-c' + i).value); }).filter(function (a) { return a.length; });
    if (!cs.length) return null;
    var q = cs.map(function (a) {
      var t = a.map(function (x) { return /\s/.test(x) ? '"' + x + '"' : x; });
      return t.length > 1 ? '(' + t.join(' OR ') + ')' : t[0];
    }).join(' AND ');
    var w = cs.map(function (a) { return a[0]; }).join(' ');
    var all = [].concat.apply([], cs).join(' ');
    return { q: q, w: w, all: all };
  }

  var h = '<form id="gl-f" novalidate><label class="gl-field"><span>' + esc(T.fieldL) + '</span><select id="gl-field">' +
    FIELDS.map(function (f) { return '<option value="' + f + '">' + esc(T.fields[f]) + '</option>'; }).join('') + '</select></label><div class="gl-grid">';
  T.concepts.forEach(function (c, i) { h += '<label><span>' + esc(c[0]) + '</span><textarea id="gl-c' + i + '" rows="2" dir="ltr" placeholder="' + esc(c[1]) + '"></textarea></label>'; });
  h += '</div><p class="gl-hint">' + esc(T.hint) + '</p><div class="gl-bar"><button class="btn" type="submit" id="gl-go">' + esc(T.go) + '</button>' +
    '<button class="btn ghost" type="button" id="gl-ex">' + esc(T.example) + '</button><button class="gl-link" type="button" id="gl-clr">' + esc(T.clear) + '</button></div></form><div id="gl-out" aria-live="polite"></div>';
  root.innerHTML = h;
  var out = el('gl-out'), btn = el('gl-go'), state = null;

  function autoUrl(s, B) {
    if (s.id === 'ctg') return 'https://clinicaltrials.gov/api/v2/studies?query.term=' + E(B.q) + '&countTotal=true&pageSize=5&fields=NCTId,BriefTitle,OverallStatus,StartDate';
    if (s.id === 'eric') return 'https://api.ies.ed.gov/eric/?search=' + E('(' + B.q + ') AND (publicationtype:"Dissertations/Theses" OR publicationtype:"Reports - Research" OR publicationtype:"Reports - Evaluative" OR publicationtype:"Reports - Descriptive" OR publicationtype:"Speeches/Meeting Papers")') + '&rows=5&format=json&fields=id,title,publicationdateyear,publicationtype';
    if (s.id === 'dc') return 'https://api.datacite.org/dois?query=' + E(B.q) + '&resource-type-id=dissertation,report,preprint,conference-paper&page%5Bsize%5D=5';
    return 'https://api.crossref.org/works?query.bibliographic=' + E(B.all) + '&filter=type:' + s.type + '&rows=5&select=DOI,title,issued';
  }
  function webUrl(s, B) {
    if (s.id === 'ctg') return 'https://clinicaltrials.gov/search?term=' + E(B.q);
    if (s.id === 'eric') return 'https://eric.ed.gov/?q=' + E(B.q);
    if (s.id === 'dc') return 'https://commons.datacite.org/?query=' + E(B.q);
    return 'https://search.crossref.org/search/works?q=' + E(B.all) + '&from_ui=yes';
  }
  function parse(s, j) {
    if (s.id === 'ctg') return { n: j.totalCount, items: (j.studies || []).map(function (x) { var m = x.protocolSection || {}, id = (m.identificationModule || {}).nctId;
      return { t: (m.identificationModule || {}).briefTitle, d: ((m.statusModule || {}).overallStatus || '') + (((m.statusModule || {}).startDateStruct || {}).date ? ', ' + m.statusModule.startDateStruct.date : ''), u: 'https://clinicaltrials.gov/study/' + id }; }) };
    if (s.id === 'eric') { var r = j.response || {}; return { n: r.numFound, items: (r.docs || []).map(function (x) { return { t: x.title, d: [x.publicationdateyear, (x.publicationtype || []).join(', ')].filter(Boolean).join(', '), u: 'https://eric.ed.gov/?id=' + x.id }; }) }; }
    if (s.id === 'dc') return { n: (j.meta || {}).total, items: (j.data || []).map(function (x) { var a = x.attributes || {}; return { t: ((a.titles || [])[0] || {}).title, d: [a.publicationYear, (a.types || {}).resourceTypeGeneral, a.publisher && (a.publisher.name || a.publisher)].filter(Boolean).join(', '), u: 'https://doi.org/' + a.doi }; }) };
    var m = j.message || {};
    return { n: null, items: (m.items || []).map(function (x) { var y = (((x.issued || {})['date-parts'] || [[]])[0] || [])[0]; return { t: (x.title || [])[0], d: y || '', u: 'https://doi.org/' + x.DOI }; }) };
  }

  function run() {
    var B = build(), field = el('gl-field').value;
    if (!B) { out.innerHTML = '<p class="gl-warn">' + esc(T.needConcept) + '</p>'; return; }
    var autos = AUTO.filter(function (s) { return s.f.indexOf(field) >= 0; }), links = LINKS.filter(function (s) { return s.f.indexOf(field) >= 0; });
    state = { B: B, field: field, date: today(), rows: {} };
    var o = '<p class="gl-d">' + esc(T.queryUsed) + ' <code dir="ltr">' + esc(B.q) + '</code></p><h3>' + esc(T.autoT) + '</h3><div class="gl-cards">';
    autos.forEach(function (s) { o += '<div class="gl-card" id="gl-a-' + s.id + '"><div class="gl-head"><strong>' + esc(s.name) + '</strong><span class="gl-n">' + esc(T.searching) + '</span></div><ol></ol></div>'; });
    o += '</div><h3>' + esc(T.linkT) + '</h3><p class="gl-d">' + esc(T.linkD) + '</p><table class="gl-t"><thead><tr><th>' + esc(T.cols[0]) + '</th><th></th><th>' + esc(T.cols[1]) + '</th></tr></thead><tbody>';
    links.forEach(function (s, i) {
      o += '<tr><td><strong>' + esc(s.name) + '</strong>' + (s.note ? '<small>' + esc(T.notes[s.note]) + '</small>' : '') + '</td><td><a class="btn ghost gl-open" target="_blank" rel="noopener" href="' + esc(s.u(B.q, B.w)) + '">' + esc(T.open) + '</a></td>' +
        '<td>' + (s.kind === 'none' ? '' : '<input class="gl-in" data-k="' + s.kind + '" data-name="' + esc(s.name) + '" inputmode="numeric" placeholder="' + esc(T.found) + '">') + '</td></tr>';
    });
    o += '</tbody></table><div id="gl-sum"></div><p class="gl-note">' + esc(T.note) + '</p>';
    out.innerHTML = o;
    btn.disabled = true; btn.textContent = T.searching;
    Promise.all(autos.map(function (s) {
      var card = el('gl-a-' + s.id);
      return getJSON(autoUrl(s, B)).then(function (j) {
        var r = parse(s, j), web = webUrl(s, B);
        card.querySelector('.gl-n').innerHTML = s.noCount ? esc(T.topOnly) : fmt(r.n) + ' ' + esc(T.results);
        card.querySelector('ol').innerHTML = r.items.length ? r.items.map(function (x) { return '<li><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t || x.u) + '</a><span>' + esc(x.d) + '</span></li>'; }).join('') : '<li class="gl-none">' + esc(T.none) + '</li>';
        card.insertAdjacentHTML('beforeend', '<a class="gl-more" href="' + esc(web) + '" target="_blank" rel="noopener">' + esc(T.seeAll) + '</a>');
        if (!s.noCount) state.rows[s.name] = { kind: s.kind, n: +r.n };
      }).catch(function () {
        card.querySelector('.gl-n').textContent = T.failed;
        card.insertAdjacentHTML('beforeend', '<a class="gl-more" href="' + esc(webUrl(s, B)) + '" target="_blank" rel="noopener">' + esc(T.openSite) + '</a>');
      });
    })).then(function () { btn.disabled = false; btn.textContent = T.go; summary(); });
  }

  function summary() {
    if (!state) return;
    var rows = [], reg = 0, oth = 0;
    Object.keys(state.rows).forEach(function (k) { rows.push([state.date, k, state.B.q, state.rows[k].n]); if (state.rows[k].kind === 'reg') reg += state.rows[k].n; else oth += state.rows[k].n; });
    Array.prototype.forEach.call(document.querySelectorAll('.gl-in'), function (i) {
      var v = parseInt(String(i.value).replace(/\D/g, ''), 10);
      if (!isNaN(v)) { rows.push([state.date, i.getAttribute('data-name'), state.B.q, v]); if (i.getAttribute('data-k') === 'reg') reg += v; else oth += v; }
    });
    state.log = rows;
    el('gl-sum').innerHTML = '<h3>' + esc(T.logT) + '</h3><p class="gl-d">' + esc(T.logD) + '</p><div class="gl-stats"><div><b>' + fmt(reg) + '</b><span>' + esc(T.prismaReg) + '</span></div><div><b>' + fmt(oth) + '</b><span>' + esc(T.prismaOther) + '</span></div></div>' +
      '<div class="gl-tw"><table class="gl-t"><thead><tr>' + T.logCols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td dir="ltr"><code>' + esc(r[2]) + '</code></td><td class="n">' + fmt(r[3]) + '</td></tr>'; }).join('') +
      '</tbody></table></div><div class="gl-bar"><button class="btn ghost" type="button" id="gl-xl">' + esc(T.copyXl) + '</button><button class="btn ghost" type="button" id="gl-csv">' + esc(T.dlCsv) + '</button></div>';
  }
  function copy(text, b) {
    function ok() { var o = b.textContent; b.textContent = T.copied; setTimeout(function () { b.textContent = o; }, 1500); }
    function fb() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { } document.body.removeChild(t); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fb); else fb();
  }

  el('gl-f').addEventListener('submit', function (e) { e.preventDefault(); run(); });
  root.addEventListener('input', function (e) { if (e.target.classList.contains('gl-in')) summary(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var all = function () { return [T.logCols].concat(state.log || []); };
    if (b.id === 'gl-ex') { EX.forEach(function (v, i) { el('gl-c' + i).value = v; }); el('gl-field').value = 'med'; run(); }
    else if (b.id === 'gl-clr') { [0, 1, 2].forEach(function (i) { el('gl-c' + i).value = ''; }); out.innerHTML = ''; state = null; }
    else if (b.id === 'gl-xl') copy(all().map(function (r) { return r.map(function (c) { return String(c).replace(/[\t\n]/g, ' '); }).join('\t'); }).join('\n'), b);
    else if (b.id === 'gl-csv') {
      var csv = '﻿' + all().map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'grey-literature-log.csv';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
  });
})();
