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
  var CRM = 'info@reviewconsulting.eu', crQ = Promise.resolve();
  function getJSON(u) {
    if (/api\.crossref\.org/.test(u) && u.indexOf('mailto=') < 0) {
      var cu = u + '&mailto=' + encodeURIComponent(CRM), wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      var p = crQ.then(function () { return fetchJSON(cu).catch(function () { return wait(2000).then(function () { return fetchJSON(cu); }); }); });
      var gap = function () { return wait(1100); };
      crQ = p.then(gap, gap); return p;
    }
    return fetchJSON(u);
  }
  function fetchJSON(u) {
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
    o += '</div><div class="gl-dl"><h3>' + esc(T.dl.t) + '</h3><p class="gl-d">' + esc(T.dl.d) + '</p><div class="gl-srcs">' +
      autos.map(function (s) { return '<label><input type="checkbox" class="gl-src" value="' + s.id + '" checked> ' + esc(s.name) + '</label>'; }).join('') + '</div>' +
      '<label class="gl-max">' + esc(T.dl.max) + ' <select id="gl-max"><option>100</option><option selected>250</option><option>500</option><option>1000</option></select></label>' +
      '<div class="gl-bar"><button class="btn" type="button" data-fmt="ris">RIS</button><button class="btn ghost" type="button" data-fmt="xml">EndNote XML</button>' +
      '<button class="btn ghost" type="button" data-fmt="html">' + esc(T.dl.html) + '</button><button class="btn ghost" type="button" data-fmt="csv">CSV</button></div>' +
      '<p class="gl-d" id="gl-dlmsg" aria-live="polite"></p><p class="gl-d">' + esc(T.dl.hint) + '</p>' +
      '<p class="gl-warn"><strong>' + esc(T.dl.manualT) + '</strong> ' + esc(T.dl.manual) + ' ' + links.filter(function (s) { return s.kind !== 'none'; }).map(function (s) { return esc(s.name); }).join(', ') + '.</p><p class="gl-d">' + esc(T.dl.disc) + '</p></div>';
    o += '<h3>' + esc(T.linkT) + '</h3><p class="gl-d">' + esc(T.linkD) + '</p><table class="gl-t"><thead><tr><th>' + esc(T.cols[0]) + '</th><th></th><th>' + esc(T.cols[1]) + '</th></tr></thead><tbody>';
    links.forEach(function (s, i) {
      o += '<tr><td><strong>' + esc(s.name) + '</strong>' + (s.note ? '<small>' + esc(T.notes[s.note]) + '</small>' : '') + (s.kind !== 'none' ? '<small class="gl-own">' + esc(T.dl.row) + '</small>' : '') + '</td><td><a class="btn ghost gl-open" target="_blank" rel="noopener" href="' + esc(s.u(B.q, B.w)) + '">' + esc(T.open) + '</a></td>' +
        '<td>' + (s.kind === 'none' ? '' : '<input class="gl-in" data-k="' + s.kind + '" data-name="' + esc(s.name) + '" inputmode="numeric" placeholder="' + esc(T.found) + '">') + '</td></tr>';
    });
    o += '</tbody></table><div id="gl-sum"></div><p class="gl-note">' + esc(T.note) + '</p><p class="gl-note">' + esc(T.dl.disc) + '</p>';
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


  // ---------- record export ----------
  var cache = {};
  function strip(x) { return String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function crType(t) { return t === 'dissertation' ? 'thesis' : t === 'report' ? 'report' : t === 'proceedings-article' ? 'conf' : t === 'posted-content' ? 'preprint' : 'other'; }
  function dcType(t) { t = String(t || '').toLowerCase(); return t === 'dissertation' ? 'thesis' : t === 'report' ? 'report' : t === 'conferencepaper' ? 'conf' : t === 'preprint' ? 'preprint' : 'other'; }
  function ericType(a) { a = (a || []).join(' '); return /Dissertation/.test(a) ? 'thesis' : /Meeting/.test(a) ? 'conf' : /Reports/.test(a) ? 'report' : 'other'; }
  function fetchSource(id, max) {
    var B = state.B, s = AUTO.filter(function (x) { return x.id === id; })[0];
    if (id === 'ctg') {
      var recs = [], token = null, ver = '';
      var page = function () {
        var u = 'https://clinicaltrials.gov/api/v2/studies?query.term=' + E(B.q) + '&pageSize=' + Math.min(max - recs.length, 1000) +
          '&fields=NCTId,BriefTitle,OfficialTitle,OverallStatus,StartDate,BriefSummary,LeadSponsorName,StudyType' + (token ? '&pageToken=' + E(token) : '');
        return getJSON(u).then(function (j) {
          (j.studies || []).forEach(function (x) {
            var m = x.protocolSection || {}, id = (m.identificationModule || {}).nctId, st = m.statusModule || {}, sp = ((m.sponsorCollaboratorsModule || {}).leadSponsor || {}).name;
            recs.push({ src: s.name, type: 'trial', title: (m.identificationModule || {}).briefTitle || (m.identificationModule || {}).officialTitle, authors: sp ? [sp] : [],
              year: ((st.startDateStruct || {}).date || '').slice(0, 4), abstract: (m.descriptionModule || {}).briefSummary, id: id, url: 'https://clinicaltrials.gov/study/' + id,
              note: [id, st.overallStatus, (m.designModule || {}).studyType, ver && 'Data processed by ClinicalTrials.gov: ' + ver].filter(Boolean).join('; ') });
          });
          token = j.nextPageToken;
          return token && recs.length < max ? page() : recs;
        });
      };
      return getJSON('https://clinicaltrials.gov/api/v2/version').then(function (v) { ver = String(v.dataTimestamp || '').slice(0, 10); }, function () {}).then(page);
    }
    if (id === 'eric') return getJSON('https://api.ies.ed.gov/eric/?search=' + E('(' + B.q + ') AND (publicationtype:"Dissertations/Theses" OR publicationtype:"Reports - Research" OR publicationtype:"Reports - Evaluative" OR publicationtype:"Reports - Descriptive" OR publicationtype:"Speeches/Meeting Papers")') +
      '&rows=' + Math.min(max, 2000) + '&format=json&fields=id,title,author,publicationdateyear,publicationtype,description,source,url').then(function (j) {
      return ((j.response || {}).docs || []).map(function (x) { return { src: s.name, type: ericType(x.publicationtype), title: x.title, authors: x.author || [], year: x.publicationdateyear, abstract: x.description,
        id: x.id, url: 'https://eric.ed.gov/?id=' + x.id, journal: x.source, note: [x.id].concat(x.publicationtype || []).join('; ') }; });
    });
    if (id === 'dc') return getJSON('https://api.datacite.org/dois?query=' + E(B.q) + '&resource-type-id=dissertation,report,preprint,conference-paper&page%5Bsize%5D=' + Math.min(max, 1000)).then(function (j) {
      return (j.data || []).map(function (x) { var a = x.attributes || {}, ab = (a.descriptions || []).filter(function (d) { return d.descriptionType === 'Abstract'; })[0];
        return { src: s.name, type: dcType((a.types || {}).resourceTypeGeneral), title: ((a.titles || [])[0] || {}).title, authors: (a.creators || []).map(function (c) { return c.name; }),
          year: a.publicationYear, abstract: ab && ab.description, doi: a.doi, url: 'https://doi.org/' + a.doi, journal: a.publisher && (a.publisher.name || a.publisher), note: (a.types || {}).resourceTypeGeneral }; });
    });
    return getJSON('https://api.crossref.org/works?query.bibliographic=' + E(B.all) + '&filter=type:' + s.type + '&rows=' + Math.min(max, 1000) + '&select=DOI,title,author,issued,abstract,type,container-title,publisher').then(function (j) {
      return ((j.message || {}).items || []).map(function (x) { return { src: s.name, type: crType(x.type), title: (x.title || [])[0], year: ((((x.issued || {})['date-parts'] || [[]])[0]) || [])[0],
        authors: (x.author || []).map(function (a) { return a.family ? a.family + (a.given ? ', ' + a.given : '') : a.name; }).filter(Boolean), abstract: strip(x.abstract), doi: x.DOI, url: 'https://doi.org/' + x.DOI,
        journal: (x['container-title'] || [])[0] || x.publisher, note: x.type }; });
    });
  }
  function collect() {
    var ids = Array.prototype.map.call(document.querySelectorAll('.gl-src:checked'), function (c) { return c.value; }), max = +el('gl-max').value;
    var key = state.B.q + '|' + ids.join(',') + '|' + max;
    if (cache[key]) return Promise.resolve(cache[key]);
    var all = [], fails = [], acc = today();
    return Promise.all(ids.map(function (id) { return fetchSource(id, max).then(function (r) { all = all.concat(r); }, function () { fails.push(AUTO.filter(function (x) { return x.id === id; })[0].name); }); }))
      .then(function () {
        var seen = {}, out = [], dup = 0;
        all.forEach(function (r) {
          r.title = strip(r.title); r.abstract = strip(r.abstract); r.acc = acc;
          var k = r.doi ? 'doi:' + String(r.doi).toLowerCase() : r.id ? 'id:' + r.id : 't:' + r.title.toLowerCase().replace(/[^a-z0-9]+/g, '');
          if (!r.title || seen[k]) { if (r.title) dup++; return; } seen[k] = 1; out.push(r);
        });
        return (cache[key] = { recs: out, dup: dup, fails: fails });
      });
  }
  var RIS = { trial: 'GEN', thesis: 'THES', report: 'RPRT', conf: 'CPAPER', preprint: 'UNPB', other: 'GEN' };
  var ENX = { trial: ['Generic', 13], thesis: ['Thesis', 32], report: ['Report', 27], conf: ['Conference Paper', 47], preprint: ['Unpublished Work', 34], other: ['Generic', 13] };
  function xe(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function toRIS(R) {
    return R.map(function (r) {
      var L = ['TY  - ' + RIS[r.type], 'TI  - ' + r.title];
      r.authors.forEach(function (a) { L.push('AU  - ' + a); });
      if (r.year) L.push('PY  - ' + r.year); if (r.abstract) L.push('AB  - ' + r.abstract); if (r.journal) L.push('T2  - ' + r.journal);
      if (r.doi) L.push('DO  - ' + r.doi); L.push('UR  - ' + r.url); L.push('DB  - ' + r.src); L.push('Y2  - ' + r.acc); if (r.note) L.push('N1  - ' + r.note);
      L.push('ER  - '); return L.join('\r\n');
    }).join('\r\n\r\n') + '\r\n';
  }
  function toXML(R) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<xml><records>\n' + R.map(function (r) {
      var t = ENX[r.type];
      return '<record><database name="' + xe(r.src) + '">' + xe(r.src) + '</database><ref-type name="' + t[0] + '">' + t[1] + '</ref-type>' +
        '<contributors><authors>' + r.authors.map(function (a) { return '<author>' + xe(a) + '</author>'; }).join('') + '</authors></contributors>' +
        '<titles><title>' + xe(r.title) + '</title>' + (r.journal ? '<secondary-title>' + xe(r.journal) + '</secondary-title>' : '') + '</titles>' +
        (r.year ? '<dates><year>' + xe(r.year) + '</year></dates>' : '') + (r.abstract ? '<abstract>' + xe(r.abstract) + '</abstract>' : '') +
        (r.doi ? '<electronic-resource-num>' + xe(r.doi) + '</electronic-resource-num>' : '') + '<urls><related-urls><url>' + xe(r.url) + '</url></related-urls></urls>' +
        (r.note ? '<notes>' + xe(r.note) + '</notes>' : '') + '<remote-database-name>' + xe(r.src) + '</remote-database-name><access-date>' + xe(r.acc) + '</access-date></record>';
    }).join('\n') + '\n</records></xml>\n';
  }
  function toCSV(R) {
    var rows = [['Title', 'Authors', 'Year', 'Type', 'Source', 'DOI', 'URL', 'Abstract', 'Notes', 'Retrieved']].concat(R.map(function (r) { return [r.title, r.authors.join('; '), r.year, r.type, r.src, r.doi || '', r.url, r.abstract || '', r.note || '', r.acc]; }));
    return '\uFEFF' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
  }
  function toHTML(R) {
    var S = T.sheet, lang = document.documentElement.lang || 'en', dir = document.documentElement.dir || 'ltr';
    var rows = R.map(function (r, i) {
      return '<tr data-i="' + i + '"><td class="n">' + (i + 1) + '</td><td><a href="' + xe(r.url) + '" target="_blank" rel="noopener">' + xe(r.title) + '</a><div class="m">' +
        xe([r.authors.slice(0, 6).join('; ') + (r.authors.length > 6 ? ' et al.' : ''), r.year, r.journal, r.src, r.doi ? 'doi:' + r.doi : '', /^NCT/.test(r.note || '') ? r.note : ''].filter(Boolean).join(' · ')) + '</div>' +
        (r.abstract ? '<details><summary>' + xe(S.abs) + '</summary><p>' + xe(r.abstract) + '</p></details>' : '') + '</td><td class="d">' +
        ['i', 'm', 'e'].map(function (v) { return '<label><input type="radio" name="d' + i + '" value="' + v + '"> ' + xe(S[v]) + '</label>'; }).join('') + '</td><td><input class="nt" placeholder="' + xe(S.note) + '"></td></tr>';
    }).join('\n');
    var data = JSON.stringify(R.map(function (r) { return [r.title, r.authors.join('; '), r.year, r.src, r.doi || '', r.url, r.acc]; })).replace(/</g, '\\u003c');
    return '<!DOCTYPE html><html lang="' + lang + '" dir="' + dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + xe(S.title) + '</title><style>' +
      'body{font:15px/1.5 system-ui,-apple-system,Segoe UI,Arial,sans-serif;color:#0E2038;margin:0;padding:24px;background:#F5F7FA}h1{font-size:22px;margin:0 0 6px}.top{position:sticky;top:0;background:#F5F7FA;padding:10px 0;z-index:2}' +
      'table{width:100%;border-collapse:collapse;background:#fff}td,th{border-bottom:1px solid #D6DDE6;padding:10px 8px;vertical-align:top;text-align:start}.n{color:#4E5D71;width:36px}.m{color:#4E5D71;font-size:13px;margin-top:3px}' +
      '.d label{display:block;white-space:nowrap}.nt{width:100%;min-width:140px;padding:6px;border:1px solid #B9C4D2;border-radius:4px}tr.i{background:#E3F3F1}tr.e{background:#FBE9E7;opacity:.75}tr.m{background:#FFF4DB}' +
      'button{background:#0E2038;color:#fff;border:0;border-radius:4px;padding:10px 16px;font:inherit;cursor:pointer}.c{margin:0 12px;font-weight:600}a{color:#14548F}details{margin-top:4px}summary{cursor:pointer;color:#1C7A70}.f{color:#4E5D71;font-size:13px;margin-top:18px}</style></head><body>' +
      '<h1>' + xe(S.title) + '</h1><div class="m">' + xe(S.search) + ': <code>' + xe(state.B.q) + '</code> · ' + xe(S.ret) + ': ' + xe(R.length ? R[0].acc : today()) + ' · ' + R.length + ' ' + xe(S.records) + '</div>' +
      '<div class="top"><span class="c" id="ci">0</span>' + xe(S.i) + '<span class="c" id="cm">0</span>' + xe(S.m) + '<span class="c" id="ce">0</span>' + xe(S.e) + ' <button id="dl">' + xe(S.dl) + '</button></div>' +
      '<table><thead><tr><th>#</th><th>' + xe(S.rec) + '</th><th>' + xe(S.dec) + '</th><th>' + xe(S.note) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="f">' + xe(S.foot) + ' https://reviewconsulting.eu</p><script>var D=' + data + ',K="rc_screen_' + Date.now() + '";' +
      'function cnt(){var c={i:0,m:0,e:0};document.querySelectorAll("tbody tr").forEach(function(t){var v=t.querySelector("input:checked");t.className=v?v.value:"";if(v)c[v.value]++;});["i","m","e"].forEach(function(k){document.getElementById("c"+k).textContent=c[k];});}' +
      'document.addEventListener("change",cnt);document.getElementById("dl").onclick=function(){var L=[["#","Title","Authors","Year","Source","DOI","URL","Retrieved","Decision","Note"]];' +
      'document.querySelectorAll("tbody tr").forEach(function(t){var i=+t.dataset.i,v=t.querySelector("input:checked"),d=D[i];L.push([i+1].concat(d).concat([v?{i:"include",m:"maybe",e:"exclude"}[v.value]:"",t.querySelector(".nt").value]));});' +
      'var csv="\\ufeff"+L.map(function(r){return r.map(function(c){return "\\""+String(c).replace(/"/g,"\\"\\"")+"\\"";}).join(",");}).join("\\r\\n");' +
      'var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="screening-decisions.csv";document.body.appendChild(a);a.click();};</' + 'script></body></html>';
  }
  function save(text, name, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function exportAs(fmt, b) {
    if (!state) return; var msg = el('gl-dlmsg'), old = b.textContent;
    if (!document.querySelector('.gl-src:checked')) { msg.textContent = T.dl.pick; return; }
    b.disabled = true; b.textContent = T.dl.working; msg.textContent = T.dl.working;
    collect().then(function (res) {
      var R = res.recs, stamp = state.date, base = 'grey-literature-' + stamp;
      if (fmt === 'ris') save(toRIS(R), base + '.ris', 'application/x-research-info-systems');
      else if (fmt === 'xml') save(toXML(R), base + '.xml', 'application/xml');
      else if (fmt === 'html') save(toHTML(R), base + '-screening.html', 'text/html');
      else save(toCSV(R), base + '.csv', 'text/csv;charset=utf-8');
      msg.textContent = T.dl.done.replace('{n}', fmt0(R.length)).replace('{d}', fmt0(res.dup)) + (res.fails.length ? ' ' + T.dl.failed + ' ' + res.fails.join(', ') : '');
    }).catch(function () { msg.textContent = T.failed; }).then(function () { b.disabled = false; b.textContent = old; });
  }
  function fmt0(n) { return fmt(n); }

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
    if (b.getAttribute('data-fmt')) { exportAs(b.getAttribute('data-fmt'), b); return; }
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
