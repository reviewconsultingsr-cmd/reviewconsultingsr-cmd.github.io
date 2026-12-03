/* PRISMA Consistency Check engine. No dependencies. (c) Review Consulting, https://reviewconsulting.eu */
(function (root) {
  'use strict';
  var FIELDS = ['db', 'reg', 'dup', 'auto', 'oth', 'scr', 'exs', 'sou', 'nr', 'ass', 'exf', 'inc', 'rep', 'o_id', 'o_sou', 'o_nr', 'o_ass', 'o_exf'];
  var WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
    fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 };

  function num(v) {
    if (v === undefined || v === null) return null;
    var s = String(v).trim().replace(/[\s,.  ']/g, '');
    if (s === '') return null;
    if (!/^-?\d+$/.test(s)) return NaN;
    return parseInt(s, 10);
  }
  // "Reason: 12", "12 wrong population", "wrong design (n = 4)"
  function parseReasons(text) {
    var out = [];
    String(text || '').split(/\n|;/).forEach(function (line) {
      var l = line.trim(); if (!l) return;
      var m = l.match(/\(?\s*n\s*=\s*(\d[\d,.]*)\s*\)?\s*$/i) || l.match(/[:=\-]\s*(\d[\d,.]*)\s*$/) || l.match(/^(\d[\d,.]*)\b/) || l.match(/(\d[\d,.]*)\s*$/);
      if (!m) { out.push({ label: l, n: null }); return; }
      var n = num(m[1]);
      out.push({ label: l.replace(m[0], '').replace(/[\s:=\-–(]+$/, '').replace(/^[\s:=\-–)]+/, '') || l, n: isNaN(n) ? null : n });
    });
    return out;
  }
  // numbers in free text: thousands separators only when followed by exactly 3 digits
  function textNumbers(text) {
    var t = String(text || ''), found = [];
    var re = /(^|[^\d.,])(\d{1,3}(?:[,.   ]\d{3})+|\d+)(?![\d]|[.,]\d)/g, m;
    while ((m = re.exec(t))) found.push({ n: parseInt(m[2].replace(/[^\d]/g, ''), 10), at: m.index + m[1].length, raw: m[2] });
    var w = /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/gi;
    while ((m = w.exec(t))) found.push({ n: WORDS[m[1].toLowerCase()], at: m.index, raw: m[1] });
    return found;
  }
  // "12 studies", "twelve randomised controlled trials", "k = 12"
  function studyMentions(text) {
    var t = String(text || ''), out = [], m;
    var re = /\b(\d{1,3}(?:,\d{3})*|\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s+(?:[A-Za-z-]+\s+){0,3}?(studies|study|trials|trial|RCTs|RCT|articles|papers|reports|publications|cohorts)\b/gi;
    while ((m = re.exec(t))) {
      var raw = m[1], n = WORDS[raw.toLowerCase()] || parseInt(raw.replace(/,/g, ''), 10);
      out.push({ n: n, text: m[0], unit: m[2].toLowerCase() });
    }
    var k = /\bk\s*=\s*(\d+)/gi;
    while ((m = k.exec(t))) out.push({ n: parseInt(m[1], 10), text: m[0], unit: 'k' });
    return out;
  }

  function check(input, text) {
    var v = {}, issues = [], rows = [];
    FIELDS.forEach(function (f) { v[f] = num(input[f]); });
    function add(level, code, data) { issues.push({ level: level, code: code, data: data || {} }); }
    function has() { for (var i = 0; i < arguments.length; i++) if (v[arguments[i]] === null || isNaN(v[arguments[i]])) return false; return true; }
    function z(f) { return v[f] === null || isNaN(v[f]) ? 0 : v[f]; }
    function row(stage, field, expected) {
      var ok = expected === null || v[field] === null ? null : v[field] === expected;
      rows.push({ stage: stage, field: field, value: v[field], expected: expected, ok: ok });
      return ok;
    }

    FIELDS.forEach(function (f) {
      if (isNaN(v[f])) add('error', 'notNumber', { field: f });
      else if (v[f] !== null && v[f] < 0) add('error', 'negative', { field: f });
    });
    var filled = FIELDS.filter(function (f) { return v[f] !== null && !isNaN(v[f]); }).length;
    if (!filled) return { issues: [], rows: [], empty: true };

    // 1. identification -> screening
    var ident = (v.db !== null || v.reg !== null) ? z('db') + z('reg') : null;
    var expScr = ident === null ? null : ident - z('dup') - z('auto') - z('oth');
    if (ident !== null) rows.push({ stage: 'ident', field: 'ident', value: ident, expected: null, ok: null });
    if (row('scr', 'scr', expScr) === false) add('error', 'scr', { expected: expScr, value: v.scr, ident: ident, removed: z('dup') + z('auto') + z('oth') });
    if (ident !== null && v.scr !== null && v.scr > ident) add('error', 'grow', { a: 'scr', b: 'ident', va: v.scr, vb: ident });
    // 2. screening -> sought
    var expSou = has('scr', 'exs') ? v.scr - v.exs : null;
    if (row('sou', 'sou', expSou) === false) add('error', 'sou', { expected: expSou, value: v.sou, scr: v.scr, exs: v.exs });
    // 3. sought -> assessed
    var expAss = has('sou') ? v.sou - z('nr') : null;
    if (row('ass', 'ass', expAss) === false) add('error', 'ass', { expected: expAss, value: v.ass, sou: v.sou, nr: z('nr') });
    // 4. full-text exclusions vs reasons
    var reasons = parseReasons(input.reasons), rsum = 0, rok = reasons.length > 0;
    reasons.forEach(function (r) { if (r.n === null) rok = false; else rsum += r.n; });
    if (reasons.length && !rok) add('warning', 'reasonNoNumber', {});
    if (rok && v.exf !== null && rsum !== v.exf) add('error', 'reasonsSum', { sum: rsum, value: v.exf });
    if (v.exf > 0 && !reasons.length) add('warning', 'noReasons', {});
    // 5. other methods
    var other = v.o_id !== null || v.o_sou !== null || v.o_ass !== null;
    var expOass = has('o_sou') ? v.o_sou - z('o_nr') : null;
    if (other) {
      if (row('o_ass', 'o_ass', expOass) === false) add('error', 'oAss', { expected: expOass, value: v.o_ass });
      if (has('o_id', 'o_sou') && v.o_sou > v.o_id) add('error', 'grow', { a: 'o_sou', b: 'o_id', va: v.o_sou, vb: v.o_id });
    }
    // 6. included reports
    var dbRep = has('ass', 'exf') ? v.ass - v.exf : null;
    var oRep = other ? (has('o_ass', 'o_exf') ? v.o_ass - v.o_exf : (v.o_ass !== null ? null : 0)) : 0;
    var expRep = dbRep === null || oRep === null ? null : dbRep + oRep;
    if (v.rep !== null) {
      if (row('rep', 'rep', expRep) === false) add('error', 'rep', { expected: expRep, value: v.rep, db: dbRep, other: oRep });
    } else if (expRep !== null && v.inc !== null && v.inc > expRep) add('error', 'incGtRep', { inc: v.inc, rep: expRep });
    var repN = v.rep !== null ? v.rep : expRep;
    rows.push({ stage: 'inc', field: 'inc', value: v.inc, expected: null, ok: v.inc === null || repN === null ? null : v.inc <= repN });
    if (v.inc !== null && repN !== null) {
      if (v.inc > repN) { if (v.rep !== null) add('error', 'incGtRep', { inc: v.inc, rep: repN }); }
      else if (v.inc < repN) add('info', 'incLtRep', { inc: v.inc, rep: repN });
    }
    if (v.inc === 0) add('info', 'emptyReview', {});
    // 7. monotone stages
    [['sou', 'scr'], ['ass', 'sou'], ['exf', 'ass'], ['exs', 'scr']].forEach(function (p) {
      if (has(p[0], p[1]) && v[p[0]] > v[p[1]]) add('error', 'grow', { a: p[0], b: p[1], va: v[p[0]], vb: v[p[1]] });
    });
    // 8. plausibility
    if (ident && v.dup !== null && v.dup / ident > 0.6) add('info', 'dupHigh', { pct: Math.round(100 * v.dup / ident) });
    if (v.auto > 0) add('info', 'autoUsed', {});
    if (v.db !== null && v.db > 0 && v.dup === null) add('warning', 'noDup', {});

    // 9. text cross-check
    var textOut = null;
    if (text && String(text).trim()) {
      var nums = textNumbers(text), set = {};
      nums.forEach(function (x) { set[x.n] = 1; });
      var keys = [['ident', ident], ['scr', v.scr], ['ass', v.ass], ['inc', v.inc]];
      if (v.rep !== null && v.rep !== v.inc) keys.push(['rep', v.rep]);
      var found = [], missing = [];
      keys.forEach(function (k) { if (k[1] === null || k[1] === undefined) return; (set[k[1]] ? found : missing).push({ field: k[0], n: k[1] }); });
      missing.forEach(function (m) { add(m.field === 'inc' ? 'warning' : 'info', 'textMissing', { field: m.field, n: m.n }); });
      var diagram = {}; FIELDS.forEach(function (f) { if (v[f] !== null) diagram[v[f]] = 1; }); if (ident !== null) diagram[ident] = 1; if (expRep !== null) diagram[expRep] = 1;
      var seen = {};
      studyMentions(text).forEach(function (s) {
        if (v.inc === null || seen[s.n + s.unit]) return; seen[s.n + s.unit] = 1;
        if (s.n !== v.inc && s.n !== repN && !diagram[s.n] && s.n < (v.ass || Infinity)) add('warning', 'textStudies', { quote: s.text, n: s.n, inc: v.inc });
      });
      textOut = { found: found, missing: missing };
    }
    return { issues: issues, rows: rows, text: textOut, values: v, expRep: expRep, ident: ident };
  }

  var api = { check: check, parseReasons: parseReasons, textNumbers: textNumbers, studyMentions: studyMentions, FIELDS: FIELDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PCC = api;
})(this);

/* PRISMA Consistency Check UI. (c) Review Consulting, https://reviewconsulting.eu */
(function () {
  'use strict';
  var T = window.PCC_T, root = document.getElementById('pcc');
  if (!T || !root || !window.PCC) return;
  var ORDER = { error: 0, warning: 1, info: 2 };
  var GROUPS = [['ident', ['db', 'reg', 'dup', 'auto', 'oth']], ['screen', ['scr', 'exs', 'sou', 'nr', 'ass', 'exf', 'reasons']],
    ['incl', ['inc', 'rep']], ['other', ['o_id', 'o_sou', 'o_nr', 'o_ass', 'o_exf']]];
  var EX = { db: '1482', reg: '40', dup: '512', auto: '0', oth: '0', scr: '1012', exs: '942', sou: '68', nr: '3', ass: '66', exf: '51',
    reasons: 'Wrong population: 20\nWrong outcome: 18\nNo control group: 12', inc: '15', rep: '15',
    text: 'The searches identified 1,522 records. After removing duplicates, 1,010 records were screened and 65 full texts were assessed. Fifteen studies were included; the meta-analysis pooled 13 RCTs.' };

  var OK = { db: '1482', reg: '40', dup: '512', auto: '0', oth: '10', scr: '1000', exs: '930', sou: '70', nr: '4', ass: '66', exf: '52',
    reasons: (T.exReasons || []).join('\n'), inc: '13', rep: '16', o_id: '25', o_sou: '6', o_nr: '1', o_ass: '5', o_exf: '3', text: T.exText || '' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function el(id) { return document.getElementById(id); }
  function fmt(n) { if (n === null || n === undefined || isNaN(n)) return '–'; try { return Number(n).toLocaleString(document.documentElement.lang); } catch (e) { return String(n); } }
  function label(f) { return T.F[f] || f; }
  function fill(tpl, d, html) {
    return (html ? esc(tpl) : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      if (d[k] === undefined || d[k] === null) return m;
      var v = (k === 'field' || k === 'a' || k === 'b') ? label(d[k]) : (typeof d[k] === 'number' ? fmt(d[k]) : d[k]);
      return html ? (k === 'quote' ? '<q>' + esc(v) + '</q>' : '<b>' + esc(v) + '</b>') : v;
    });
  }
  function copy(text, btn) {
    function ok() { var o = btn.textContent; btn.textContent = T.copied; setTimeout(function () { btn.textContent = o; }, 1500); }
    function fb() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { } document.body.removeChild(t); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fb); else fb();
  }

  var h = '<form id="pcc-f" novalidate>';
  GROUPS.forEach(function (g) {
    h += '<fieldset class="pcc-g' + (g[0] === 'other' ? ' pcc-opt' : '') + '"><legend>' + esc(T.S[g[0]]) + '</legend><div class="pcc-grid">';
    g[1].forEach(function (f) {
      if (f === 'reasons') h += '<label class="pcc-wide"><span>' + esc(label(f)) + '</span><textarea id="pcc-reasons" name="reasons" rows="3" dir="auto"></textarea></label>';
      else h += '<label><span>' + esc(label(f)) + '</span><input id="pcc-' + f + '" name="' + f + '" inputmode="numeric" autocomplete="off"' + (T.eg ? ' placeholder="' + esc(T.eg + ' ' + OK[f]) + '"' : '') + '></label>';
    });
    h += '</div></fieldset>';
  });
  h += '<fieldset class="pcc-g pcc-opt"><legend>' + esc(T.S.text) + '</legend><textarea id="pcc-text" name="text" rows="4" dir="auto" placeholder="' + esc(T.textPh) + '"></textarea></fieldset>';
  h += '<div class="pcc-bar"><button class="btn" type="submit">' + esc(T.check) + '</button><button class="btn ghost" type="button" id="pcc-ex">' + esc(T.example) +
    '</button><button class="pcc-link" type="button" id="pcc-clr">' + esc(T.clear) + '</button></div></form><div id="pcc-out" aria-live="polite"></div>';
  root.innerHTML = h;
  var form = el('pcc-f'), out = el('pcc-out'), lastReport = '';

  function data() { var d = {}; Array.prototype.forEach.call(form.elements, function (e) { if (e.name) d[e.name] = e.value; }); return d; }
  function setData(d) { Array.prototype.forEach.call(form.elements, function (e) { if (e.name) e.value = d[e.name] || ''; }); }

  function run() {
    var d = data(), r = window.PCC.check(d, d.text);
    if (r.empty) { out.innerHTML = ''; return; }
    var iss = r.issues.slice().sort(function (a, b) { return ORDER[a.level] - ORDER[b.level]; }), cnt = { error: 0, warning: 0, info: 0 };
    iss.forEach(function (i) { cnt[i.level]++; });
    var o = '<div class="pcc-sum"><span class="pcc-pill e">' + esc(cap(T.errors)) + ': ' + cnt.error + '</span><span class="pcc-pill w">' + esc(cap(T.warnings)) + ': ' + cnt.warning +
      '</span><span class="pcc-pill i">' + esc(cap(T.tips)) + ': ' + cnt.info + '</span></div>';
    if (!cnt.error) o += '<p class="pcc-ok">' + esc(T.allGood) + '</p>';
    if (iss.length) o += '<ul class="pcc-iss">' + iss.map(function (i) {
      var m = T.M[i.code] || [i.code, ''];
      return '<li class="' + i.level.charAt(0) + '"><span class="pcc-lv">' + esc(T.L[i.level]) + '</span><strong>' + esc(fill(m[0], i.data)) + '</strong><p>' + fill(m[1], i.data, true) + '</p></li>';
    }).join('') + '</ul>';
    if (r.rows.length) {
      o += '<h3>' + esc(T.tableT) + '</h3><div class="pcc-tw"><table class="pcc-t"><thead><tr>' + T.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        r.rows.map(function (w) {
          var mark = w.ok === true ? '<span class="pcc-y" aria-label="OK">✓</span>' : w.ok === false ? '<span class="pcc-n" aria-label="X">✗</span>' : '';
          return '<tr' + (w.ok === false ? ' class="bad"' : '') + '><td>' + esc(label(w.field)) + '</td><td class="n">' + fmt(w.value) + '</td><td class="n">' + (w.expected === null ? '' : fmt(w.expected)) + '</td><td class="c">' + mark + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (r.text) o += '<h3>' + esc(T.textT) + '</h3><p>' + esc(T.textFound) + ' ' + (r.text.found.length ? r.text.found.map(function (x) { return esc(label(x.field)) + ' <b>' + fmt(x.n) + '</b>'; }).join('; ') : esc(T.none)) + '</p>';
    o += '<div class="pcc-bar"><button class="btn ghost" type="button" id="pcc-rep">' + esc(T.copyRep) + '</button><button class="btn ghost" type="button" id="pcc-share">' + esc(T.share) + '</button></div>';
    o += '<p class="pcc-note">' + esc(T.note) + '</p>';
    out.innerHTML = o;
    lastReport = 'PRISMA Consistency Check (https://reviewconsulting.eu)\n\n' + r.rows.map(function (w) {
      return label(w.field) + ': ' + fmt(w.value) + (w.expected !== null ? ' / ' + fmt(w.expected) : '') + (w.ok === false ? '  ✗' : w.ok ? '  ✓' : '');
    }).join('\n') + '\n\n' + iss.map(function (i) { var m = T.M[i.code] || [i.code, '']; return '[' + T.L[i.level] + '] ' + fill(m[0], i.data) + ': ' + fill(m[1], i.data); }).join('\n');
  }
  function shareLink() {
    var d = data(), p = [];
    window.PCC.FIELDS.concat(['reasons']).forEach(function (f) { if (d[f]) p.push(f + '=' + encodeURIComponent(d[f])); });
    return location.origin + location.pathname + '#' + p.join('&');
  }
  function fromHash() {
    if (!location.hash || location.hash.length < 3) return false;
    var d = {};
    location.hash.slice(1).split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { try { d[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) { } } });
    if (!Object.keys(d).length) return false;
    setData(d); return true;
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'pcc-ex') { setData(EX); run(); }
    else if (b.id === 'pcc-clr') { setData({}); out.innerHTML = ''; if (history.replaceState) history.replaceState(null, '', location.pathname); }
    else if (b.id === 'pcc-rep') copy(lastReport, b);
    else if (b.id === 'pcc-share') copy(shareLink(), b);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pcc-example]'); if (!b) return;
    setData(OK); run(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if (fromHash()) run();
})();
