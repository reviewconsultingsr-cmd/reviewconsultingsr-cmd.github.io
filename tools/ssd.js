/* Search String Doctor engine: PubMed query linter. No dependencies. (c) Review Consulting, https://reviewconsulting.eu */
(function (root) {
  'use strict';
  var KNOWN = ['ad','affiliation','all','all fields','au','author','1au','lastau','ti','title','tiab','title/abstract','tw','text word','text words',
    'ot','other term','dp','publication date','pdat','edat','entry date','crdt','create date','mhda','mesh date','mh','mesh','mesh terms','mh:noexp',
    'mesh:noexp','mesh terms:noexp','majr','mesh major topic','majr:noexp','sh','subheading','mesh subheading','pt','publication type','la','language',
    'sb','subset','filter','nm','supplementary concept','ta','journal','vi','volume','ip','issue','pg','pagination','pmid','uid','gr','grant number',
    'ps','personal name as subject','si','secondary source id','rn','ec/rn number','cois','conflict of interest statement','book','is','isbn','lid','aid',
    'jid','nlm unique id','tt','transliterated title','dcom','lr','mhda','ppdat','epdat','cn','corporate author','fau','full author name','ir','investigator',
    'fir','full investigator name','pl','place of publication','owner','sd','pubn','publisher'];
  var PROX = /^(ti|title|tiab|title\/abstract|ad|affiliation):~\d+$/;

  function tokenize(q) {
    var toks = [], i = 0, n = q.length;
    while (i < n) {
      var c = q[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '(' || c === ')') { toks.push({ t: c, pos: i }); i++; continue; }
      if (c === '"' || c === '“' || c === '”' || c === '„') {
        var smart = c !== '"', j = i + 1;
        while (j < n && q[j] !== '"' && q[j] !== '“' && q[j] !== '”') j++;
        if (j < n && q[j] !== '"') smart = true;
        var closed = j < n;
        toks.push({ t: 'term', text: q.slice(i + 1, j), quoted: true, closed: closed, smart: smart, pos: i });
        i = closed ? j + 1 : n;
        i = readTag(q, i, toks); continue;
      }
      if (c === '[') { // stray tag
        var k = q.indexOf(']', i); var tag = k < 0 ? q.slice(i + 1) : q.slice(i + 1, k);
        toks.push({ t: 'tag', tag: tag.trim(), pos: i, stray: true, closed: k >= 0 }); i = k < 0 ? n : k + 1; continue;
      }
      var s = i;
      while (i < n && !/[\s()"\[“”]/.test(q[i])) i++;
      var w = q.slice(s, i);
      if (w === 'AND' || w === 'OR' || w === 'NOT') toks.push({ t: 'op', op: w, pos: s });
      else toks.push({ t: 'term', text: w, quoted: false, pos: s, lowerOp: /^(and|or|not|And|Or|Not)$/.test(w) });
      i = readTag(q, i, toks);
    }
    // PubMed reads untagged words followed by a tagged word as one phrase: heart failure[tiab] = "heart failure"[tiab]
    var out = [];
    toks.forEach(function (tk) {
      if (tk.t === 'term' && !tk.quoted && tk.tag) {
        var run = [];
        while (out.length) { var p = out[out.length - 1]; if (p.t === 'term' && !p.quoted && !p.tag && !p.lowerOp) run.unshift(out.pop()); else break; }
        if (run.length) { tk = { t: 'term', text: run.map(function (r) { return r.text; }).concat([tk.text]).join(' '), quoted: false, tag: tk.tag, tagClosed: tk.tagClosed, pos: run[0].pos, phrase: true }; }
      }
      out.push(tk);
    });
    return out;
  }
  function readTag(q, i, toks) {
    if (q[i] === '[') {
      var k = q.indexOf(']', i), last = toks[toks.length - 1];
      last.tag = (k < 0 ? q.slice(i + 1) : q.slice(i + 1, k)).trim();
      last.tagClosed = k >= 0;
      return k < 0 ? q.length : k + 1;
    }
    return i;
  }

  // Parse into nested groups: {items:[node|{op}], start}
  function parse(toks) {
    var pos = 0;
    function group(depth) {
      var g = { type: 'group', items: [], depth: depth };
      while (pos < toks.length) {
        var tk = toks[pos];
        if (tk.t === '(') { pos++; var sub = group(depth + 1); sub.open = tk.pos; g.items.push(sub); continue; }
        if (tk.t === ')') { if (depth > 0) { pos++; g.close = tk.pos; return g; } pos++; continue; }
        if (tk.t === 'op') { g.items.push({ type: 'op', op: tk.op, pos: tk.pos }); pos++; continue; }
        if (tk.t === 'term') { var lo = tk.lowerOp && !tk.quoted && !tk.tag;
          g.items.push(lo ? { type: 'op', op: tk.text.toUpperCase(), pos: tk.pos, lower: true, raw: tk.text } : { type: 'term', tk: tk }); pos++; continue; }
        if (tk.t === 'tag') { g.items.push({ type: 'term', tk: { text: '', tag: tk.tag, pos: tk.pos, stray: true } }); pos++; continue; }
        pos++;
      }
      return g;
    }
    return group(0);
  }

  function norm(s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); }
  function termKey(tk) { return norm(tk.text) + '|' + norm(tk.tag || ''); }
  function termLabel(tk) { return (tk.quoted ? '"' + tk.text + '"' : tk.text) + (tk.tag ? '[' + tk.tag + ']' : ''); }

  function lint(q) {
    var issues = [], add = function (level, code, data) { issues.push({ level: level, code: code, data: data || {} }); };
    if (!q || !q.trim()) return { issues: [], blocks: [], fixed: '', pretty: '', stats: {} };
    var toks = tokenize(q);

    // Balance
    var depth = 0, minDepth = 0, unclosedAt = [];
    toks.forEach(function (t) { if (t.t === '(') { depth++; unclosedAt.push(t.pos); } else if (t.t === ')') { depth--; if (depth < 0) { add('error', 'extraClose', { pos: t.pos }); depth = 0; } else unclosedAt.pop(); } });
    if (depth > 0) add('error', 'unclosedParen', { count: depth, pos: unclosedAt[0] });
    toks.forEach(function (t) {
      if (t.t === 'term' && t.quoted && !t.closed) add('error', 'unclosedQuote', { pos: t.pos });
      if (t.t === 'term' && t.smart) add('warning', 'smartQuotes', { term: termLabel(t) });
      if (t.tagClosed === false || (t.t === 'tag' && !t.closed)) add('error', 'unclosedTag', { pos: t.pos });
    });

    // Other-database syntax
    var foreign = [];
    if (/\b(adj\d*|NEAR\/\d+|W\/\d+|PRE\/\d+|NEXT\/\d+)\b/i.test(q)) foreign.push('adj / NEAR / W/n');
    if (/\.(tw|ti|ab|mp|sh|kw|kf|pt|fs|hw|ti,ab(,kw)?)\.?(?=\s|\)|$)/i.test(q)) foreign.push('.tw. / .ti,ab. (Ovid)');
    if (/(^|[\s(])exp\s+[A-Za-z]/.test(q) || /[A-Za-z]\/(?=[\s)]|$)/.test(q)) foreign.push('exp ... / (Ovid MeSH)');
    if (/:(ti|ab|kw|de|ti,ab|ti,ab,kw)\b/i.test(q) || /\/exp\b|\/de\b/.test(q)) foreign.push(':ti,ab / Emtree (Embase.com)');
    if (/TITLE-ABS-KEY\s*\(|TITLE\s*\(|ABS\s*\(/.test(q)) foreign.push('TITLE-ABS-KEY (Scopus)');
    if (/\b(TS|TI|AB)\s*=/.test(q)) foreign.push('TS= (Web of Science)');
    if (/\bMH\s+"|\bMM\s+"|\bTI\s+\w|\bAB\s+\w/.test(q)) foreign.push('MH / TI / AB (EBSCO)');
    if (foreign.length) add('error', 'foreignSyntax', { list: foreign.join('; ') });
    if (/#\d+/.test(q)) add('info', 'historyRefs', {});

    var tree = parse(toks);
    var allTerms = [], untagged = 0, mesh = 0, tiab = 0, nots = 0;

    function walk(g) {
      var ops = {}, prevType = null, items = g.items;
      if (!items.length && g.depth > 0) add('error', 'emptyParens', {});
      var seen = {};
      items.forEach(function (it, idx) {
        var type = it.type === 'op' ? 'op' : 'operand';
        if (it.type === 'op') {
          ops[it.op] = true;
          if (it.lower) add('error', 'lowerOp', { op: it.raw });
          if (it.op === 'NOT') nots++;
          if (prevType === 'op') add('error', 'doubleOp', { op: it.op });
          if (idx === 0) add('error', 'leadingOp', { op: it.op });
          if (idx === items.length - 1) add('error', 'trailingOp', { op: it.op });
        } else {
          if (prevType === 'operand') add('info', 'implicitAnd', { term: it.type === 'term' ? termLabel(it.tk) : '( ... )' });
          if (it.type === 'group') walk(it);
          else checkTerm(it.tk, seen);
        }
        prevType = type;
      });
      var opList = Object.keys(ops);
      if (opList.length > 1 && opList.indexOf('OR') >= 0) add('warning', 'mixedOps', { ops: opList.join(' + ') });
    }
    function checkTerm(tk, seen) {
      if (tk.stray) { add('error', 'strayTag', { tag: tk.tag }); return; }
      allTerms.push(tk);
      var tag = norm(tk.tag || '');
      if (!tag) untagged++;
      if (/^(mh|mesh|mesh terms|majr|mesh major topic)(:noexp)?$/.test(tag)) mesh++;
      if (/^(tiab|title\/abstract|ti|title|tw|text word|ot)(:~\d+)?$/.test(tag)) tiab++;
      if (tag && KNOWN.indexOf(tag) < 0 && !PROX.test(tag)) {
        if (/^ab$|^abstract$/.test(tag)) add('info', 'abTag', { term: termLabel(tk) });
        else if (/:~\d+$/.test(tag)) add('error', 'proxField', { term: termLabel(tk) });
        else add('warning', 'unknownTag', { tag: tk.tag, term: termLabel(tk) });
      }
      if (PROX.test(tag)) {
        if (!tk.quoted || tk.text.trim().split(/\s+/).length < 2) add('error', 'proxNeedsPhrase', { term: termLabel(tk) });
        if (/\*/.test(tk.text)) add('warning', 'proxWildcard', { term: termLabel(tk) });
      }
      var t = tk.text;
      if (/[$?#]/.test(t) && !/^#\d+$/.test(t)) add('error', 'foreignWildcard', { term: termLabel(tk) });
      if (t.indexOf('*') >= 0) {
        var before = t.split('*')[0].replace(/^.*\s/, '');
        if (before.replace(/[^A-Za-z0-9À-ɏ]/g, '').length < 4) add('error', 'shortTrunc', { term: termLabel(tk) });
        if (/^(mh|mesh|mesh terms|majr)/.test(tag)) add('warning', 'truncMesh', { term: termLabel(tk) });
      }
      if (!tk.quoted && /\s/.test(t)) add('info', 'unquotedPhrase', { term: termLabel(tk) });
      var key = termKey(tk);
      if (seen[key]) add('warning', 'duplicate', { term: termLabel(tk) }); else seen[key] = true;
    }
    walk(tree);
    if (nots) add('warning', 'notUsed', { count: nots });
    if (untagged) add('info', 'atm', { count: untagged });

    // Concept blocks: top level split by AND (only if top level has no OR)
    var blocks = [], top = tree.items;
    function splitAN(items) {
      var ops = items.filter(function (i) { return i.type === 'op'; }).map(function (i) { return i.op; });
      if (!ops.length || ops.some(function (o) { return o === 'OR'; })) return null;
      var out = [], neg = false;
      items.forEach(function (it) { if (it.type === 'op') neg = it.op === 'NOT'; else { it.neg = neg; out.push(it); } });
      return out;
    }
    var sp = splitAN(top);
    if (!sp && top.length === 1 && top[0].type === 'group') sp = splitAN(top[0].items) || [top[0]];
    if (!sp && top.length) sp = [{ type: 'group', items: top, depth: 0 }];
    blocks = sp || [];
    var blockInfo = blocks.map(function (b) {
      var terms = [];
      (function collect(n) { if (n.type === 'term') terms.push(n.tk); else if (n.type === 'group') n.items.forEach(collect); })(b);
      var hasMesh = terms.some(function (t) { return /^(mh|mesh|mesh terms|majr)/.test(norm(t.tag || '')); });
      var hasText = terms.some(function (t) { return !/^(mh|mesh|mesh terms|majr|pt|publication type|la|language|sb|filter|dp)/.test(norm(t.tag || '')); });
      return { query: serialize(b, true), terms: terms.map(termLabel), hasMesh: hasMesh, hasText: hasText, not: !!b.neg };
    });
    if (blockInfo.length > 1) blockInfo.forEach(function (b, i) {
      if (b.not) return;
      if (!b.hasMesh) add('info', 'blockNoMesh', { n: i + 1 });
      if (!b.hasText) add('warning', 'blockNoText', { n: i + 1 });
    });

    var errs = issues.filter(function (x) { return x.level === 'error'; }).length;
    var canFix = !issues.some(function (x) { return /unclosed|extraClose/.test(x.code); });
    return { issues: issues, blocks: blockInfo, fixed: canFix ? serialize(tree, false) : null,
      pretty: canFix ? pretty(tree, 0) : null, stats: { terms: allTerms.length, mesh: mesh, text: tiab, untagged: untagged, errors: errs } };
  }

  function serialize(n, bare) {
    if (n.type === 'term') return termLabel(fixTk(n.tk));
    if (n.type === 'op') return n.op;
    var s = n.items.map(function (i) { return serialize(i, false); }).join(' ');
    return (n.depth > 0 && !bare) ? '(' + s + ')' : s;
  }
  function fixTk(tk) { return { text: tk.text, quoted: tk.quoted || !!(tk.tag && /\s/.test(tk.text.trim())), tag: tk.tag }; }
  function pretty(n, ind) {
    var pad = new Array(ind + 1).join('  ');
    if (n.type !== 'group') return pad + serialize(n, false);
    var simple = n.items.every(function (i) { return i.type !== 'group'; });
    var body = n.items.map(function (i) { return i.type === 'op' ? pad + (n.depth > 0 ? '  ' : '') + i.op : pretty(i, ind + (n.depth > 0 ? 1 : 0)); });
    if (n.depth === 0) return body.join('\n');
    if (simple && serialize(n, false).length < 90) return pad + serialize(n, false);
    return pad + '(\n' + body.join('\n') + '\n' + pad + ')';
  }

  var api = { lint: lint, tokenize: tokenize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SSD = api;
})(this);

/* Search String Doctor UI. (c) Review Consulting, https://reviewconsulting.eu */
(function () {
  'use strict';
  var T = window.SSD_T, root = document.getElementById('ssd');
  if (!T || !root || !window.SSD) return;
  var EX = '("Aged"[Mesh] or older adult*[tiab] OR elderly[tiab]) AND (exercise[tiab] OR “physical activity”[tiab] OR exercise[tiab]) AND (falls[tiab] OR "Accidental Falls"[Mesh]) NOT animals[mh]';
  var EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=0&tool=reviewconsulting&email=info%40reviewconsulting.eu&term=';
  var LK = 'rc_ssd_log', ORDER = { error: 0, warning: 1, info: 2 };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function el(id) { return document.getElementById(id); }
  function fill(tpl, d) {
    return esc(tpl).replace(/\{(\w+)\}/g, function (m, k) {
      if (d[k] === undefined) return m;
      return (k === 'term' || k === 'tag' || k === 'list' || k === 'op' || k === 'ops') ? '<code>' + esc(d[k]) + '</code>' : esc(d[k]);
    });
  }
  function loadLog() { try { return JSON.parse(localStorage.getItem(LK) || '[]'); } catch (e) { return []; } }
  function saveLog(l) { try { localStorage.setItem(LK, JSON.stringify(l)); } catch (e) { } }
  function copy(text, btn) {
    function ok() { var o = btn.textContent; btn.textContent = T.copied; setTimeout(function () { btn.textContent = o; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { } document.body.removeChild(t); }
  }

  root.innerHTML =
    '<label class="sr" for="ssd-q">PubMed</label>' +
    '<textarea id="ssd-q" spellcheck="false" rows="7" dir="ltr" placeholder="' + esc(T.ph) + '"></textarea>' +
    '<div class="ssd-bar"><button class="btn" type="button" id="ssd-go">' + esc(T.check) + '</button>' +
    '<button class="btn ghost" type="button" id="ssd-ex">' + esc(T.example) + '</button>' +
    '<button class="ssd-link" type="button" id="ssd-clr">' + esc(T.clear) + '</button></div>' +
    '<div id="ssd-out" aria-live="polite"></div>' +
    '<div id="ssd-logw"></div>';
  var q = el('ssd-q'), out = el('ssd-out'), last = null;

  function run() {
    var text = q.value;
    if (!text.trim()) { out.innerHTML = ''; return; }
    var r = window.SSD.lint(text); last = r;
    var iss = r.issues.slice().sort(function (a, b) { return ORDER[a.level] - ORDER[b.level]; });
    var cnt = { error: 0, warning: 0, info: 0 };
    iss.forEach(function (i) { cnt[i.level]++; });
    var h = '<div class="ssd-sum">' +
      '<span class="ssd-pill e">' + esc(cap(T.errors)) + ': ' + cnt.error + '</span>' +
      '<span class="ssd-pill w">' + esc(cap(T.warnings)) + ': ' + cnt.warning + '</span>' +
      '<span class="ssd-pill i">' + esc(cap(T.tips)) + ': ' + cnt.info + '</span></div>';
    if (!iss.length) h += '<p class="ssd-ok">' + esc(T.allGood) + '</p>';
    else h += '<ul class="ssd-iss">' + iss.map(function (i) {
      var m = T.M[i.code] || [i.code, ''];
      return '<li class="' + i.level.charAt(0) + '"><span class="ssd-lv">' + esc(T.L[i.level]) + '</span><strong>' + fill(m[0], i.data) + '</strong><p>' + fill(m[1], i.data) + '</p></li>';
    }).join('') + '</ul>';
    if (r.fixed && r.fixed !== text.trim()) h += '<h3>' + esc(T.fixedT) + '</h3><p class="ssd-d">' + esc(T.fixedD) + '</p>' +
      '<div class="ssd-code"><pre dir="ltr" id="ssd-fix">' + esc(r.fixed) + '</pre><button class="btn ghost ssd-cp" type="button" data-t="ssd-fix">' + esc(T.copy) + '</button></div>';
    if (r.pretty && /\n/.test(r.pretty)) h += '<h3>' + esc(T.prettyT) + '</h3><p class="ssd-d">' + esc(T.prettyD) + '</p>' +
      '<div class="ssd-code"><pre dir="ltr" id="ssd-pre">' + esc(r.pretty) + '</pre><button class="btn ghost ssd-cp" type="button" data-t="ssd-pre">' + esc(T.copy) + '</button></div>';
    if (r.fixed) {
      h += '<h3>' + esc(T.blocksT) + '</h3><p class="ssd-d">' + esc(T.blocksD) + '</p><table class="ssd-bl"><tbody>';
      r.blocks.forEach(function (b, k) {
        h += '<tr><th>' + (b.not ? 'NOT' : esc(T.block) + ' ' + (k + 1)) + '</th><td dir="ltr"><code>' + esc(b.query) + '</code></td><td class="n" id="ssd-n' + k + '">–</td></tr>';
      });
      h += '<tr class="tot"><th>' + esc(T.whole) + '</th><td></td><td class="n" id="ssd-nt">–</td></tr></tbody></table>' +
        '<button class="btn" type="button" id="ssd-count">' + esc(T.count) + '</button><div id="ssd-pm"></div>';
    }
    h += '<p class="ssd-note">' + esc(T.note) + '</p>';
    out.innerHTML = h;
  }

  function esearch(term) {
    return fetch(EU + encodeURIComponent(term)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { return j.esearchresult; });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function fmt(n) { try { return Number(n).toLocaleString(document.documentElement.lang); } catch (e) { return n; } }

  function count(btn) {
    if (!last || !last.fixed) return;
    var r = last, whole = r.fixed, pm = el('ssd-pm'), jobs = r.blocks.map(function (b, k) { return [b.query, 'ssd-n' + k]; });
    if (r.blocks.length > 1) jobs.push([whole, 'ssd-nt']); else { el('ssd-nt').parentNode.style.display = 'none'; jobs[0][0] = whole; }
    btn.disabled = true; btn.textContent = T.counting; pm.innerHTML = '';
    var notFound = {}, wholeRes = null, chain = Promise.resolve();
    jobs.forEach(function (j, i) {
      chain = chain.then(function () { return i ? wait(400) : null; }).then(function () { return esearch(j[0]); }).then(function (res) {
        var c = el(j[1]); if (c) c.textContent = res.count !== undefined ? fmt(res.count) : '?';
        var e = res.errorlist || {}; (e.phrasesnotfound || []).concat(e.fieldsnotfound || []).forEach(function (p) { notFound[p] = 1; });
        if (j[0] === whole) wholeRes = res;
      });
    });
    chain.then(function () {
      var h = '', nf = Object.keys(notFound);
      if (nf.length) h += '<p class="ssd-warn">' + esc(T.notFound) + ' ' + nf.map(function (x) { return '<code>' + esc(x) + '</code>'; }).join(', ') + '</p>';
      if (wholeRes && wholeRes.querytranslation) h += '<details><summary>' + esc(T.translation) + '</summary><pre dir="ltr">' + esc(wholeRes.querytranslation) + '</pre></details>';
      pm.innerHTML = h;
      if (wholeRes && wholeRes.count !== undefined) {
        var l = loadLog(); l.push({ d: new Date().toISOString().slice(0, 10), db: 'PubMed', q: whole, n: wholeRes.count }); saveLog(l.slice(-200)); renderLog();
      }
    }).catch(function () { pm.innerHTML = '<p class="ssd-warn">' + esc(T.pmError) + '</p>'; })
      .then(function () { btn.disabled = false; btn.textContent = T.count; });
  }

  function rows() { return [T.logCols].concat(loadLog().map(function (r) { return [r.d, r.db, r.q, r.n]; })); }
  function renderLog() {
    var l = loadLog(), w = el('ssd-logw');
    if (!l.length) { w.innerHTML = ''; return; }
    w.innerHTML = '<h3>' + esc(T.logT) + '</h3><p class="ssd-d">' + esc(T.logD) + '</p><div class="ssd-tw"><table class="ssd-log"><thead><tr>' +
      T.logCols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      l.map(function (r) { return '<tr><td>' + esc(r.d) + '</td><td>' + esc(r.db) + '</td><td dir="ltr"><code>' + esc(r.q) + '</code></td><td class="n">' + esc(fmt(r.n)) + '</td></tr>'; }).join('') +
      '</tbody></table></div><div class="ssd-bar"><button class="btn ghost" type="button" id="ssd-xl">' + esc(T.copyXl) + '</button>' +
      '<button class="btn ghost" type="button" id="ssd-csv">' + esc(T.dlCsv) + '</button><button class="ssd-link" type="button" id="ssd-lclr">' + esc(T.clear) + '</button></div>';
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'ssd-go') run();
    else if (b.id === 'ssd-ex') { q.value = EX; run(); }
    else if (b.id === 'ssd-clr') { q.value = ''; out.innerHTML = ''; q.focus(); }
    else if (b.id === 'ssd-count') count(b);
    else if (b.classList.contains('ssd-cp')) copy(el(b.getAttribute('data-t')).textContent, b);
    else if (b.id === 'ssd-xl') copy(rows().map(function (r) { return r.map(function (c) { return String(c).replace(/[\t\n]/g, ' '); }).join('\t'); }).join('\n'), b);
    else if (b.id === 'ssd-csv') {
      var csv = '﻿' + rows().map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'search-log.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    else if (b.id === 'ssd-lclr') { saveLog([]); renderLog(); }
  });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run(); });
  renderLog();
})();
