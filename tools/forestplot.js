/* Review Consulting: free forest plot maker (inverse variance, fixed or DerSimonian-Laird random effects) */
(function () {
  var root = document.getElementById('fp-gen');
  if (!root) return;
  var lang = (root.getAttribute('data-lang') || document.documentElement.lang || 'en').slice(0, 2);
  var TX = {
    en: {
      title: 'Make your forest plot (free)', intro: 'Paste one study per line: name, effect estimate, lower and upper limit of the 95% confidence interval. The plot, the pooled estimate and heterogeneity (I²) are calculated as you type. Download the plot as PNG or SVG.',
      ex1: 'Example data. Replace them with your own studies.', data: 'Your studies (name, estimate, lower 95% CI, upper 95% CI)',
      meas: 'Type of effect', ratio: 'Ratio (OR, RR, HR)', diff: 'Difference (MD, SMD)', model: 'Model', re: 'Random effects (DerSimonian-Laird)', fe: 'Fixed effect (inverse variance)',
      left: 'Label on the left of the line', right: 'Label on the right of the line', lDef: 'Favours intervention', rDef: 'Favours control', mlab: 'Effect name (e.g. OR, RR, MD)',
      study: 'Study', est: 'Estimate [95% CI]', w: 'Weight', pooled: 'Pooled', het: 'Heterogeneity',
      png: 'Download PNG', svg: 'Download SVG', reset: 'Example data',
      errN: 'Add at least 2 studies.', errL: 'Check line {n}: it needs a name and 3 numbers, with lower ≤ estimate ≤ upper.', errR: 'Check line {n}: ratios must be above 0.',
      sentT: 'Ready-made sentence for your results', codeT: 'Check it in R (metafor)', copy: 'Copy', copied: 'Copied',
      sent: function (v) { return 'A ' + v.model + ' meta-analysis of ' + v.k + ' studies gave a pooled ' + v.m + ' of ' + v.est + ' (95% CI ' + v.lo + ' to ' + v.hi + '; p ' + v.p + '). Heterogeneity was ' + v.hl + ' (I² = ' + v.i2 + '%; τ² = ' + v.t2 + '; Q = ' + v.q + ', df = ' + v.df + ', p ' + v.qp + ') (Figure 1).'; },
      reM: 'random-effects', feM: 'fixed-effect', hl: ['low', 'moderate', 'substantial', 'considerable'],
      note: 'Pooling uses the inverse variance method on the log scale for ratios. I² is interpreted with the Cochrane rough guide: 0 to 40% might not be important, 30 to 60% moderate, 50 to 90% substantial, 75 to 100% considerable.'
    },
    el: {
      title: 'Φτιάξτε το forest plot σας (δωρεάν)', intro: 'Επικολλήστε μία μελέτη ανά γραμμή: όνομα, εκτίμηση της επίδρασης, κάτω και άνω όριο του 95% διαστήματος εμπιστοσύνης. Το γράφημα, η συγκεντρωτική εκτίμηση και η ετερογένεια (I²) υπολογίζονται καθώς γράφετε. Κατεβάστε το σε PNG ή SVG.',
      ex1: 'Δεδομένα παραδείγματος. Αντικαταστήστε τα με τις δικές σας μελέτες.', data: 'Οι μελέτες σας (όνομα, εκτίμηση, κάτω όριο 95% ΔΕ, άνω όριο 95% ΔΕ)',
      meas: 'Είδος επίδρασης', ratio: 'Λόγος (OR, RR, HR)', diff: 'Διαφορά (MD, SMD)', model: 'Μοντέλο', re: 'Τυχαίων επιδράσεων (DerSimonian-Laird)', fe: 'Σταθερής επίδρασης (αντίστροφη διακύμανση)',
      left: 'Ετικέτα αριστερά της γραμμής', right: 'Ετικέτα δεξιά της γραμμής', lDef: 'Υπέρ της παρέμβασης', rDef: 'Υπέρ του ελέγχου', mlab: 'Όνομα μέτρου (π.χ. OR, RR, MD)',
      study: 'Μελέτη', est: 'Εκτίμηση [95% ΔΕ]', w: 'Βάρος', pooled: 'Συνολικά', het: 'Ετερογένεια',
      png: 'Λήψη PNG', svg: 'Λήψη SVG', reset: 'Δεδομένα παραδείγματος',
      errN: 'Προσθέστε τουλάχιστον 2 μελέτες.', errL: 'Ελέγξτε τη γραμμή {n}: χρειάζεται όνομα και 3 αριθμούς, με κάτω όριο ≤ εκτίμηση ≤ άνω όριο.', errR: 'Ελέγξτε τη γραμμή {n}: οι λόγοι πρέπει να είναι πάνω από 0.',
      sentT: 'Έτοιμη πρόταση για τα αποτελέσματα', codeT: 'Ελέγξτε το στην R (metafor)', copy: 'Αντιγραφή', copied: 'Αντιγράφηκε',
      sent: function (v) { return 'Η μετα-ανάλυση ' + v.model + ' ' + v.k + ' μελετών έδωσε συγκεντρωτικό ' + v.m + ' ' + v.est + ' (95% ΔΕ ' + v.lo + ' έως ' + v.hi + '· p ' + v.p + '). Η ετερογένεια ήταν ' + v.hl + ' (I² = ' + v.i2 + '%· τ² = ' + v.t2 + '· Q = ' + v.q + ', df = ' + v.df + ', p ' + v.qp + ') (Σχήμα 1).'; },
      reM: 'τυχαίων επιδράσεων', feM: 'σταθερής επίδρασης', hl: ['χαμηλή', 'μέτρια', 'σημαντική', 'πολύ μεγάλη'],
      note: 'Η σύνθεση γίνεται με τη μέθοδο της αντίστροφης διακύμανσης, σε λογαριθμική κλίμακα για τους λόγους. Το I² ερμηνεύεται με τον οδηγό του Cochrane: 0 έως 40% μάλλον όχι σημαντική, 30 έως 60% μέτρια, 50 έως 90% σημαντική, 75 έως 100% πολύ μεγάλη.'
    },
    fr: {
      title: 'Créez votre forest plot (gratuit)', intro: 'Collez une étude par ligne : nom, estimation de l\'effet, borne inférieure et borne supérieure de l\'intervalle de confiance à 95 %. Le graphique, l\'estimation combinée et l\'hétérogénéité (I²) sont calculés pendant la saisie. Téléchargez le graphique en PNG ou SVG.',
      ex1: 'Données d\'exemple. Remplacez-les par vos propres études.', data: 'Vos études (nom, estimation, borne inf. IC 95 %, borne sup. IC 95 %)',
      meas: 'Type d\'effet', ratio: 'Rapport (OR, RR, HR)', diff: 'Différence (DM, DMS)', model: 'Modèle', re: 'Effets aléatoires (DerSimonian-Laird)', fe: 'Effet fixe (inverse de la variance)',
      left: 'Étiquette à gauche de la ligne', right: 'Étiquette à droite de la ligne', lDef: 'En faveur de l\'intervention', rDef: 'En faveur du contrôle', mlab: 'Nom de la mesure (ex. OR, RR, DM)',
      study: 'Étude', est: 'Estimation [IC 95 %]', w: 'Poids', pooled: 'Combiné', het: 'Hétérogénéité',
      png: 'Télécharger PNG', svg: 'Télécharger SVG', reset: 'Données d\'exemple',
      errN: 'Ajoutez au moins 2 études.', errL: 'Vérifiez la ligne {n} : il faut un nom et 3 nombres, avec borne inf. ≤ estimation ≤ borne sup.', errR: 'Vérifiez la ligne {n} : les rapports doivent être supérieurs à 0.',
      sentT: 'Phrase prête pour vos résultats', codeT: 'Vérifiez dans R (metafor)', copy: 'Copier', copied: 'Copié',
      sent: function (v) { return 'Une méta-analyse à ' + v.model + ' de ' + v.k + ' études a donné un ' + v.m + ' combiné de ' + v.est + ' (IC à 95 % ' + v.lo + ' à ' + v.hi + ' ; p ' + v.p + '). L\'hétérogénéité était ' + v.hl + ' (I² = ' + v.i2 + ' % ; τ² = ' + v.t2 + ' ; Q = ' + v.q + ', ddl = ' + v.df + ', p ' + v.qp + ') (Figure 1).'; },
      reM: 'effets aléatoires', feM: 'effet fixe', hl: ['faible', 'modérée', 'importante', 'considérable'],
      note: 'La combinaison utilise la méthode de l\'inverse de la variance, sur l\'échelle logarithmique pour les rapports. I² s\'interprète avec le guide Cochrane : 0 à 40 % peut-être peu importante, 30 à 60 % modérée, 50 à 90 % importante, 75 à 100 % considérable.'
    },
    ar: {
      title: 'أنشئ مخطط Forest plot الخاص بك (مجانًا)', intro: 'الصق دراسة واحدة في كل سطر: الاسم، وتقدير الأثر، والحد الأدنى والحد الأعلى لفترة الثقة 95%. يُحسب المخطط والتقدير المجمّع وعدم التجانس (I²) أثناء الكتابة. نزّل المخطط بصيغة PNG أو SVG.',
      ex1: 'بيانات مثال. استبدلها بدراساتك.', data: 'دراساتك (الاسم، التقدير، الحد الأدنى 95%، الحد الأعلى 95%)',
      meas: 'نوع الأثر', ratio: 'نسبة (OR, RR, HR)', diff: 'فرق (MD, SMD)', model: 'النموذج', re: 'الآثار العشوائية (DerSimonian-Laird)', fe: 'الأثر الثابت (معكوس التباين)',
      left: 'التسمية على يسار الخط', right: 'التسمية على يمين الخط', lDef: 'لصالح التدخل', rDef: 'لصالح المجموعة الضابطة', mlab: 'اسم المقياس (مثل OR, RR, MD)',
      study: 'الدراسة', est: 'التقدير [فترة ثقة 95%]', w: 'الوزن', pooled: 'المجمّع', het: 'عدم التجانس',
      png: 'تنزيل PNG', svg: 'تنزيل SVG', reset: 'بيانات المثال',
      errN: 'أضف دراستين على الأقل.', errL: 'راجع السطر {n}: يحتاج إلى اسم و3 أرقام، بحيث الحد الأدنى ≤ التقدير ≤ الحد الأعلى.', errR: 'راجع السطر {n}: يجب أن تكون النسب أكبر من 0.',
      sentT: 'جملة جاهزة لقسم النتائج', codeT: 'تحقق في R ‏(metafor)', copy: 'نسخ', copied: 'تم النسخ',
      sent: function (v) { return 'أظهر تحليل تلوي بنموذج ' + v.model + ' لـ ' + v.k + ' دراسات قيمة ' + v.m + ' مجمّعة قدرها ' + v.est + ' (فترة ثقة 95% من ' + v.lo + ' إلى ' + v.hi + '؛ p ' + v.p + '). وكان عدم التجانس ' + v.hl + ' (I² = ' + v.i2 + '%؛ τ² = ' + v.t2 + '؛ Q = ' + v.q + '، df = ' + v.df + '، p ' + v.qp + ') (الشكل 1).'; },
      reM: 'الآثار العشوائية', feM: 'الأثر الثابت', hl: ['منخفضًا', 'متوسطًا', 'كبيرًا', 'كبيرًا جدًا'],
      note: 'يُجرى التجميع بطريقة معكوس التباين، وعلى المقياس اللوغاريتمي للنسب. ويُفسَّر I² وفق دليل Cochrane: من 0 إلى 40% قد لا يكون مهمًا، ومن 30 إلى 60% متوسط، ومن 50 إلى 90% كبير، ومن 75 إلى 100% كبير جدًا.'
    }
  };
  var t = TX[lang] || TX.en, rtl = lang === 'ar';
  var EX = 'Study A 2018, 0.72, 0.51, 1.02\nStudy B 2019, 0.85, 0.66, 1.10\nStudy C 2020, 0.60, 0.40, 0.90\nStudy D 2021, 1.05, 0.78, 1.41\nStudy E 2022, 0.78, 0.62, 0.98';
  var css = '.fp-wrap{background:#fff;border:1px solid #D6DDE6;border-radius:12px;padding:22px;margin:8px 0 26px}' +
    '.fp-wrap label{display:block;font-weight:600;color:#0E2038;font-size:15px;margin:12px 0 4px}' +
    '.fp-wrap textarea,.fp-wrap input,.fp-wrap select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 11px;border:1px solid #B9C4D2;border-radius:8px;color:#0E2038;background:#fff}' +
    '.fp-wrap textarea{min-height:150px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px}' +
    '.fp-wrap textarea:focus,.fp-wrap input:focus,.fp-wrap select:focus,.fp-wrap button:focus-visible{outline:3px solid #40C4B4;outline-offset:1px}' +
    '.fp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0 16px}' +
    '.fp-out{margin-top:18px;border:1px solid #D6DDE6;border-radius:10px;padding:10px;background:#fff;overflow-x:auto}.fp-out svg{width:100%;height:auto;min-width:620px;display:block}' +
    '.fp-bar{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.fp-bar button,.fp-btn{font:inherit;font-weight:600;border-radius:8px;padding:9px 16px;cursor:pointer;border:2px solid #0E2038;background:#0E2038;color:#fff}' +
    '.fp-bar button.g,.fp-btn{background:#fff;color:#0E2038}.fp-err{color:#9B2C1F;font-weight:600;margin:10px 0 0}' +
    '.fp-q{background:#F5F7FA;border-inline-start:4px solid #40C4B4;padding:12px 16px;border-radius:6px;margin:6px 0}.fp-note{font-size:13px;color:#4E5D71;font-style:italic}' +
    '.fp-code{background:#0E2038;color:#E8EEF5;border-radius:8px;padding:12px 14px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;direction:ltr;text-align:left}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  root.innerHTML = '<div class="fp-wrap"><h2 style="margin-top:0">' + t.title + '</h2><p>' + t.intro + '</p><p class="fp-note">' + t.ex1 + '</p>' +
    '<label for="fp-data">' + t.data + '</label><textarea id="fp-data" dir="ltr" spellcheck="false">' + EX + '</textarea>' +
    '<div class="fp-grid"><div><label for="fp-meas">' + t.meas + '</label><select id="fp-meas"><option value="r">' + t.ratio + '</option><option value="d">' + t.diff + '</option></select></div>' +
    '<div><label for="fp-model">' + t.model + '</label><select id="fp-model"><option value="re">' + t.re + '</option><option value="fe">' + t.fe + '</option></select></div>' +
    '<div><label for="fp-mlab">' + t.mlab + '</label><input id="fp-mlab" value="OR"></div>' +
    '<div><label for="fp-l">' + t.left + '</label><input id="fp-l" value="' + t.lDef + '"></div><div><label for="fp-r">' + t.right + '</label><input id="fp-r" value="' + t.rDef + '"></div></div>' +
    '<p class="fp-err" id="fp-err" role="alert" hidden></p><div class="fp-out" id="fp-out" aria-live="polite"></div>' +
    '<div class="fp-bar"><button type="button" id="fp-png">' + t.png + '</button><button type="button" class="g" id="fp-svg">' + t.svg + '</button><button type="button" class="g" id="fp-reset">' + t.reset + '</button></div>' +
    '<h3>' + t.sentT + '</h3><p class="fp-q" id="fp-sent"></p><button type="button" class="fp-btn" id="fp-copy">' + t.copy + '</button>' +
    '<h3>' + t.codeT + '</h3><pre class="fp-code" id="fp-code"></pre><p class="fp-note">' + t.note + '</p></div>';
  var $ = function (id) { return document.getElementById('fp-' + id); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function dec(x, d) { var s = x.toFixed(d); return lang === 'el' || lang === 'fr' ? s.replace('.', ',') : s; }
  function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911; var tt = 1 / (1 + p * x); return s * (1 - (((((a5 * tt + a4) * tt) + a3) * tt + a2) * tt + a1) * tt * Math.exp(-x * x)); }
  function pnorm2(z) { return 1 - erf(Math.abs(z) / Math.SQRT2); }
  function gln(x) { var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; var y = x, tm = x + 5.5; tm -= (x + 0.5) * Math.log(tm); var ser = 1.000000000190015; for (var j = 0; j < 6; j++) ser += c[j] / ++y; return -tm + Math.log(2.5066282746310005 * ser / x); }
  function gammq(a, x) {
    if (x <= 0) return 1;
    if (x < a + 1) { var ap = a, sum = 1 / a, del = sum; for (var n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-12) break; } return 1 - sum * Math.exp(-x + a * Math.log(x) - gln(a)); }
    var b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (var i = 1; i < 500; i++) { var an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; var dl = d * c; h *= dl; if (Math.abs(dl - 1) < 1e-12) break; }
    return Math.exp(-x + a * Math.log(x) - gln(a)) * h;
  }
  function pfmt(p) { return p < 0.001 ? '< ' + dec(0.001, 3).replace(/^0/, '') : '= ' + dec(p, 3).replace(/^0/, ''); }
  function parse() {
    var lines = $('data').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean), out = [], ratio = $('meas').value === 'r';
    for (var i = 0; i < lines.length; i++) {
      var parts = lines[i].split(/\t|;|,(?=\s*-?[\d.])/).map(function (s) { return s.trim(); });
      if (parts.length < 4) return { err: t.errL.replace('{n}', i + 1) };
      var nums = parts.slice(-3).map(function (s) { return parseFloat(s.replace(',', '.')); }), name = parts.slice(0, parts.length - 3).join(', ');
      if (nums.some(isNaN) || !(nums[1] <= nums[0] && nums[0] <= nums[2]) || nums[1] === nums[2]) return { err: t.errL.replace('{n}', i + 1) };
      if (ratio && nums[1] <= 0) return { err: t.errR.replace('{n}', i + 1) };
      var tr = ratio ? nums.map(Math.log) : nums;
      out.push({ n: name, e: nums[0], l: nums[1], u: nums[2], y: tr[0], se: (tr[2] - tr[1]) / (2 * 1.959964) });
    }
    if (out.length < 2) return { err: t.errN };
    return { s: out, ratio: ratio };
  }
  var lastSvg = '';
  function draw() {
    var P = parse(), e = $('err');
    if (P.err) { e.textContent = P.err; e.hidden = false; return; } e.hidden = true;
    var S = P.s, ratio = P.ratio, k = S.length, re = $('model').value === 're';
    var w = S.map(function (s) { return 1 / (s.se * s.se); }), sw = w.reduce(function (a, b) { return a + b; }, 0);
    var mf = S.reduce(function (a, s, i) { return a + w[i] * s.y; }, 0) / sw;
    var Q = S.reduce(function (a, s, i) { return a + w[i] * Math.pow(s.y - mf, 2); }, 0), df = k - 1;
    var C = sw - w.reduce(function (a, b) { return a + b * b; }, 0) / sw, t2 = Math.max(0, (Q - df) / C), I2 = Q > 0 ? Math.max(0, (Q - df) / Q) * 100 : 0;
    var ww = S.map(function (s) { return 1 / (s.se * s.se + (re ? t2 : 0)); }), sww = ww.reduce(function (a, b) { return a + b; }, 0);
    var mu = S.reduce(function (a, s, i) { return a + ww[i] * s.y; }, 0) / sww, se = Math.sqrt(1 / sww), lo = mu - 1.959964 * se, hi = mu + 1.959964 * se;
    var z = mu / se, p = pnorm2(z), qp = gammq(df / 2, Q / 2);
    var bt = function (v) { return ratio ? Math.exp(v) : v; };
    // layout
    var W = 900, top = 54, rowH = 30, colName = 20, plotL = 300, plotR = 640, colEst = 660, colW = 860, H = top + (k + 2) * rowH + 70;
    var xs = S.map(function (s) { return [s.y - 1.959964 * s.se, s.y + 1.959964 * s.se]; }), mn = Math.min(0, lo, Math.min.apply(null, xs.map(function (a) { return a[0]; }))), mx = Math.max(0, hi, Math.max.apply(null, xs.map(function (a) { return a[1]; })));
    var pad = (mx - mn) * 0.06 || 0.5; mn -= pad; mx += pad;
    var X = function (v) { return plotL + (v - mn) / (mx - mn) * (plotR - plotL); };
    var ticks = [];
    if (ratio) { [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.33, 1.5, 2, 3, 4, 5, 10, 20, 50, 100].forEach(function (v) { var lv = Math.log(v); if (lv >= mn && lv <= mx) ticks.push([lv, v]); }); if (ticks.length > 7) ticks = ticks.filter(function (x) { return [0.01, 0.1, 0.2, 0.5, 1, 2, 5, 10, 100].indexOf(x[1]) >= 0; }); }
    else { var span = mx - mn, step = Math.pow(10, Math.floor(Math.log10(span / 5))); [1, 2, 5, 10].some(function (m) { if (span / (step * m) <= 6) { step *= m; return true; } }); for (var v = Math.ceil(mn / step) * step; v <= mx + 1e-9; v += step) ticks.push([v, +v.toFixed(6)]); }
    (function () { var kept = [], last = -1e9; var one = ticks.filter(function (q) { return Math.abs(q[0]) < 1e-9; }); ticks.forEach(function (q) { var px = X(q[0]); var tooNearOne = one.length && Math.abs(px - X(0)) < 45 && Math.abs(q[0]) > 1e-9; if (px - last >= 45 && !tooNearOne) { kept.push(q); last = px; } else if (Math.abs(q[0]) < 1e-9) { if (kept.length && px - X(kept[kept.length - 1][0]) < 45) kept.pop(); kept.push(q); last = px; } }); ticks = kept; })();
    var o = [], maxw = Math.max.apply(null, ww);
    var A = function (x) { return x; }, anc = function (a) { return a; };
    var T = function (x, y, s, a, b) { return '<text x="' + A(x) + '" y="' + y + '" text-anchor="' + anc(a || 'start') + '"' + (b ? ' font-weight="700"' : '') + '>' + esc(s) + '</text>'; };
    var ltr = function (s) { return rtl ? '⁦' + s + '⁩' : s; };
    o.push(T(colName, top - 18, t.study, 'start', 1), T(colEst, top - 18, t.est, 'start', 1), T(colW, top - 18, t.w, 'end', 1));
    o.push('<line x1="' + A(10) + '" x2="' + A(W - 10) + '" y1="' + (top - 10) + '" y2="' + (top - 10) + '" stroke="#B9C4D2"/>');
    var f2 = function (v) { return dec(v, 2); };
    S.forEach(function (s, i) {
      var y = top + i * rowH + 18, a = X(s.y - 1.959964 * s.se), b = X(s.y + 1.959964 * s.se), cx = X(s.y), sz = 5 + 9 * Math.sqrt(ww[i] / maxw);
      o.push(T(colName, y + 5, s.n.length > 34 ? s.n.slice(0, 33) + '…' : s.n));
      o.push('<line x1="' + A(Math.max(plotL, a)) + '" x2="' + A(Math.min(plotR, b)) + '" y1="' + y + '" y2="' + y + '" stroke="#0E2038" stroke-width="1.6"/>');
      o.push('<rect x="' + (A(cx) - sz / 2) + '" y="' + (y - sz / 2) + '" width="' + sz + '" height="' + sz + '" fill="#1C7A70"/>');
      o.push(T(colEst, y + 5, ltr(f2(s.e) + ' [' + f2(s.l) + ', ' + f2(s.u) + ']')), T(colW, y + 5, ltr(dec(100 * ww[i] / sww, 1) + '%'), 'end'));
    });
    var py = top + k * rowH + 26;
    o.push('<line x1="' + A(10) + '" x2="' + A(W - 10) + '" y1="' + (py - 18) + '" y2="' + (py - 18) + '" stroke="#B9C4D2"/>');
    o.push('<polygon points="' + [[X(lo), py], [X(mu), py - 9], [X(hi), py], [X(mu), py + 9]].map(function (q) { return A(q[0]) + ',' + q[1]; }).join(' ') + '" fill="#0E2038"/>');
    o.push(T(colName, py + 5, t.pooled + ' (' + (re ? 'RE' : 'FE') + ')', 'start', 1), T(colEst, py + 5, ltr(f2(bt(mu)) + ' [' + f2(bt(lo)) + ', ' + f2(bt(hi)) + ']'), 'start', 1), T(colW, py + 5, ltr('100%'), 'end', 1));
    o.push(T(colName, py + 30, ltr(t.het + ': I² = ' + dec(I2, 0) + '%, τ² = ' + dec(t2, 3) + ', p ' + pfmt(qp)), 'start'));
    var ay = py + 44;
    o.push('<line x1="' + A(X(0)) + '" x2="' + A(X(0)) + '" y1="' + (top - 6) + '" y2="' + ay + '" stroke="#0E2038" stroke-width="1.2"/>');
    o.push('<line x1="' + A(X(mu)) + '" x2="' + A(X(mu)) + '" y1="' + (top - 6) + '" y2="' + (py - 10) + '" stroke="#1C7A70" stroke-dasharray="4 4"/>');
    o.push('<line x1="' + A(plotL) + '" x2="' + A(plotR) + '" y1="' + ay + '" y2="' + ay + '" stroke="#0E2038"/>');
    ticks.forEach(function (tk) { o.push('<line x1="' + A(X(tk[0])) + '" x2="' + A(X(tk[0])) + '" y1="' + ay + '" y2="' + (ay + 5) + '" stroke="#0E2038"/>' + T(X(tk[0]), ay + 20, ltr(String(tk[1]).replace('.', (lang === 'el' || lang === 'fr') ? ',' : '.')), 'middle')); });
    var lab = ($('mlab').value || '').trim();
    o.push(T((plotL + plotR) / 2, ay + 38, ltr(lab + (ratio ? ' (' + ({en:'log scale',el:'λογαριθμική κλίμακα',fr:'échelle log',ar:'log'}[lang]||'log scale') + ')' : '')), 'middle', 1));
    o.push(T(X(0) - 8, ay + 56, $('l').value, 'end'), T(X(0) + 8, ay + 56, $('r').value, 'start'));
    H = ay + 70;
    lastSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#0E2038" direction="ltr" role="img" aria-label="Forest plot"><rect width="100%" height="100%" fill="#fff"/>' + o.join('') + '</svg>';
    $('out').innerHTML = lastSvg;
    var hl = t.hl[I2 < 30 ? 0 : I2 < 50 ? 1 : I2 < 75 ? 2 : 3];
    $('sent').textContent = t.sent({ model: re ? t.reM : t.feM, k: k, m: lab || (ratio ? 'OR' : 'MD'), est: f2(bt(mu)), lo: f2(bt(lo)), hi: f2(bt(hi)), p: pfmt(p), hl: hl, i2: dec(I2, 0), t2: dec(t2, 3), q: dec(Q, 2), df: df, qp: pfmt(qp) });
    var rq = function (a) { return 'c(' + a.join(', ') + ')'; };
    $('code').textContent = 'library(metafor)\nstudy <- ' + rq(S.map(function (s) { return '"' + s.n.replace(/"/g, '') + '"'; })) + '\nest <- ' + rq(S.map(function (s) { return s.e; })) + '\nlo <- ' + rq(S.map(function (s) { return s.l; })) + '\nhi <- ' + rq(S.map(function (s) { return s.u; })) +
      (ratio ? '\nyi <- log(est)\nsei <- (log(hi) - log(lo)) / (2 * qnorm(0.975))' : '\nyi <- est\nsei <- (hi - lo) / (2 * qnorm(0.975))') +
      '\nres <- rma(yi = yi, sei = sei, method = "' + (re ? 'DL' : 'FE') + '", slab = study)\nsummary(res)\nforest(res' + (ratio ? ', atransf = exp' : '') + ')';
  }
  function dl(name, href) { var a = document.createElement('a'); a.download = name; a.href = href; document.body.appendChild(a); a.click(); a.remove(); }
  $('svg').addEventListener('click', function () { dl('forest-plot.svg', URL.createObjectURL(new Blob([lastSvg], { type: 'image/svg+xml' }))); });
  $('png').addEventListener('click', function () {
    var img = new Image(), m = lastSvg.match(/viewBox="0 0 (\d+) ([\d.]+)"/), w = +m[1], h = +m[2], s = 2;
    img.onload = function () { var c = document.createElement('canvas'); c.width = w * s; c.height = h * s; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); dl('forest-plot.png', c.toDataURL('image/png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(lastSvg);
  });
  $('reset').addEventListener('click', function () { $('data').value = EX; $('meas').value = 'r'; $('model').value = 're'; $('mlab').value = 'OR'; $('l').value = t.lDef; $('r').value = t.rDef; draw(); });
  $('meas').addEventListener('change', function () { var m = $('mlab'); if (this.value === 'd' && /^(OR|RR|HR)$/.test(m.value)) m.value = 'MD'; if (this.value === 'r' && /^(MD|SMD|DM|DMS)$/.test(m.value)) m.value = 'OR'; });
  $('copy').addEventListener('click', function () { var b = this; try { navigator.clipboard.writeText($('sent').textContent).then(function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1500); }); } catch (e) {} });
  root.addEventListener('input', draw); root.addEventListener('change', draw);
  draw();
})();
