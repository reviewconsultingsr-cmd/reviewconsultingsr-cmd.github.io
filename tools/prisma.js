/* Review Consulting: free PRISMA 2020 flow diagram generator (new reviews, databases and registers) */
(function () {
  var root = document.getElementById('prisma-gen');
  if (!root) return;
  var lang = (root.getAttribute('data-lang') || document.documentElement.lang || 'en').slice(0, 2);
  var TX = {
    en: {
      title: 'Make your PRISMA 2020 flow diagram (free)',
      intro: 'Type your numbers. The diagram updates as you type, and the totals in the middle are calculated for you. Download it as PNG or SVG for your thesis or manuscript.',
      fDb: 'Records from databases', fReg: 'Records from registers', fDup: 'Duplicate records removed', fAuto: 'Marked ineligible by automation tools', fOther: 'Removed for other reasons',
      fExcl: 'Records excluded at title and abstract screening', fNR: 'Reports not retrieved', fReasons: 'Reports excluded at full text, one reason per line (reason: number)',
      fStud: 'Studies included in review', fStudHelp: 'Usually the same as reports. Lower it if several reports belong to the same study.',
      ex: 'Wrong population: 12\nWrong outcome: 8\nWrong study design: 5',
      phases: ['Identification', 'Screening', 'Included'],
      bId: 'Records identified from:', bDb: 'Databases', bReg: 'Registers',
      bRm: 'Records removed before screening:', bDup: 'Duplicate records removed', bAuto: 'Records marked as ineligible by automation tools', bOther: 'Records removed for other reasons',
      bScr: 'Records screened', bExc: 'Records excluded', bSought: 'Reports sought for retrieval', bNR: 'Reports not retrieved',
      bAss: 'Reports assessed for eligibility', bRex: 'Reports excluded:', bInc: 'Studies included in review', bRep: 'Reports of included studies',
      png: 'Download PNG', svg: 'Download SVG', reset: 'Example numbers',
      err: 'Check your numbers: a box below zero means something was removed twice.',
      errR: 'The excluded reasons add up to more than the reports assessed.',
      sentT: 'Ready-made sentence for your results section',
      sent: function (v) { return 'The searches identified ' + v.id + ' records (' + v.db + ' from databases and ' + v.reg + ' from registers). After removing ' + v.rm + ' records before screening, ' + v.scr + ' titles and abstracts were screened and ' + v.ass + ' full-text reports were assessed for eligibility. ' + v.stud + ' studies (' + v.inc + ' reports) were included in the review (Figure 1), following the PRISMA 2020 guideline (Page et al., 2021).'; },
      copy: 'Copy', copied: 'Copied', ex1: 'Example numbers. Replace them with yours.'
    },
    el: {
      title: 'Φτιάξτε το διάγραμμα ροής PRISMA 2020 (δωρεάν)',
      intro: 'Γράψτε τους αριθμούς σας. Το διάγραμμα αλλάζει καθώς γράφετε και τα ενδιάμεσα σύνολα υπολογίζονται αυτόματα. Κατεβάστε το σε PNG ή SVG για τη διπλωματική ή το άρθρο σας.',
      fDb: 'Εγγραφές από βάσεις δεδομένων', fReg: 'Εγγραφές από μητρώα', fDup: 'Διπλότυπα που αφαιρέθηκαν', fAuto: 'Αποκλείστηκαν από εργαλεία αυτοματοποίησης', fOther: 'Αφαιρέθηκαν για άλλους λόγους',
      fExcl: 'Εγγραφές που αποκλείστηκαν στο screening τίτλων και περιλήψεων', fNR: 'Πλήρη κείμενα που δεν βρέθηκαν', fReasons: 'Πλήρη κείμενα που αποκλείστηκαν, ένας λόγος ανά γραμμή (λόγος: αριθμός)',
      fStud: 'Μελέτες που συμπεριλήφθηκαν', fStudHelp: 'Συνήθως ίδιο με τα reports. Μειώστε το αν πολλά reports αφορούν την ίδια μελέτη.',
      ex: 'Λάθος πληθυσμός: 12\nΛάθος έκβαση: 8\nΛάθος σχεδιασμός μελέτης: 5',
      phases: ['Εντοπισμός', 'Screening', 'Συμπερίληψη'],
      bId: 'Εγγραφές που εντοπίστηκαν από:', bDb: 'Βάσεις δεδομένων', bReg: 'Μητρώα',
      bRm: 'Εγγραφές που αφαιρέθηκαν πριν το screening:', bDup: 'Διπλότυπες εγγραφές', bAuto: 'Αποκλεισμός από εργαλεία αυτοματοποίησης', bOther: 'Αφαίρεση για άλλους λόγους',
      bScr: 'Εγγραφές που ελέγχθηκαν', bExc: 'Εγγραφές που αποκλείστηκαν', bSought: 'Πλήρη κείμενα που αναζητήθηκαν', bNR: 'Πλήρη κείμενα που δεν βρέθηκαν',
      bAss: 'Πλήρη κείμενα που αξιολογήθηκαν', bRex: 'Πλήρη κείμενα που αποκλείστηκαν:', bInc: 'Μελέτες που συμπεριλήφθηκαν', bRep: 'Reports των μελετών',
      png: 'Λήψη PNG', svg: 'Λήψη SVG', reset: 'Αριθμοί παραδείγματος',
      err: 'Ελέγξτε τους αριθμούς: ένα κουτί κάτω από το μηδέν σημαίνει ότι κάτι αφαιρέθηκε δύο φορές.',
      errR: 'Οι λόγοι αποκλεισμού ξεπερνούν τα πλήρη κείμενα που αξιολογήθηκαν.',
      sentT: 'Έτοιμη πρόταση για την ενότητα των αποτελεσμάτων',
      sent: function (v) { return 'Η αναζήτηση εντόπισε ' + v.id + ' εγγραφές (' + v.db + ' από βάσεις δεδομένων και ' + v.reg + ' από μητρώα). Μετά την αφαίρεση ' + v.rm + ' εγγραφών πριν το screening, ελέγχθηκαν ' + v.scr + ' τίτλοι και περιλήψεις και αξιολογήθηκαν ' + v.ass + ' πλήρη κείμενα. Στην ανασκόπηση συμπεριλήφθηκαν ' + v.stud + ' μελέτες (' + v.inc + ' reports) (Σχήμα 1), σύμφωνα με την οδηγία PRISMA 2020 (Page et al., 2021).'; },
      copy: 'Αντιγραφή', copied: 'Αντιγράφηκε', ex1: 'Αριθμοί παραδείγματος. Αντικαταστήστε τους με τους δικούς σας.'
    },
    fr: {
      title: 'Créez votre diagramme de flux PRISMA 2020 (gratuit)',
      intro: 'Saisissez vos chiffres. Le diagramme se met à jour pendant la saisie et les totaux intermédiaires sont calculés pour vous. Téléchargez-le en PNG ou SVG pour votre mémoire ou votre article.',
      fDb: 'Enregistrements issus des bases de données', fReg: 'Enregistrements issus des registres', fDup: 'Doublons supprimés', fAuto: 'Exclus par des outils d’automatisation', fOther: 'Supprimés pour d’autres raisons',
      fExcl: 'Enregistrements exclus sur titre et résumé', fNR: 'Rapports non récupérés', fReasons: 'Rapports exclus au texte intégral, une raison par ligne (raison : nombre)',
      fStud: 'Études incluses', fStudHelp: 'En général identique au nombre de rapports. Diminuez-le si plusieurs rapports portent sur la même étude.',
      ex: 'Mauvaise population : 12\nMauvais critère de jugement : 8\nMauvais type d’étude : 5',
      phases: ['Identification', 'Sélection', 'Inclusion'],
      bId: 'Enregistrements identifiés dans :', bDb: 'Bases de données', bReg: 'Registres',
      bRm: 'Enregistrements supprimés avant la sélection :', bDup: 'Doublons', bAuto: 'Exclus par des outils d’automatisation', bOther: 'Supprimés pour d’autres raisons',
      bScr: 'Enregistrements sélectionnés', bExc: 'Enregistrements exclus', bSought: 'Rapports recherchés', bNR: 'Rapports non récupérés',
      bAss: 'Rapports évalués pour l’éligibilité', bRex: 'Rapports exclus :', bInc: 'Études incluses dans la revue', bRep: 'Rapports des études incluses',
      png: 'Télécharger PNG', svg: 'Télécharger SVG', reset: 'Chiffres d’exemple',
      err: 'Vérifiez vos chiffres : une case sous zéro signifie qu’un élément a été retiré deux fois.',
      errR: 'Les raisons d’exclusion dépassent le nombre de rapports évalués.',
      sentT: 'Phrase prête pour la section résultats',
      sent: function (v) { return 'Les recherches ont identifié ' + v.id + ' enregistrements (' + v.db + ' dans les bases de données et ' + v.reg + ' dans les registres). Après suppression de ' + v.rm + ' enregistrements avant la sélection, ' + v.scr + ' titres et résumés ont été examinés et ' + v.ass + ' rapports en texte intégral ont été évalués. ' + v.stud + ' études (' + v.inc + ' rapports) ont été incluses dans la revue (Figure 1), selon la recommandation PRISMA 2020 (Page et al., 2021).'; },
      copy: 'Copier', copied: 'Copié', ex1: 'Chiffres d’exemple. Remplacez-les par les vôtres.'
    },
    ar: {
      title: 'أنشئ مخطط PRISMA 2020 الخاص بك (مجانًا)',
      intro: 'اكتب أرقامك. يتحدّث المخطط أثناء الكتابة وتُحسب المجاميع الوسيطة تلقائيًا. نزّله بصيغة PNG أو SVG لرسالتك أو مقالك.',
      fDb: 'سجلات من قواعد البيانات', fReg: 'سجلات من السجلات (Registers)', fDup: 'السجلات المكررة المحذوفة', fAuto: 'استُبعدت بأدوات الأتمتة', fOther: 'حُذفت لأسباب أخرى',
      fExcl: 'سجلات استُبعدت عند فرز العناوين والملخصات', fNR: 'تقارير لم يُعثر عليها', fReasons: 'تقارير استُبعدت بعد قراءة النص الكامل، سبب واحد في كل سطر (السبب: العدد)',
      fStud: 'الدراسات المشمولة', fStudHelp: 'عادةً يساوي عدد التقارير. قلّله إذا كانت عدة تقارير تخص الدراسة نفسها.',
      ex: 'مجتمع غير مناسب: 12\nنتيجة غير مناسبة: 8\nتصميم غير مناسب: 5',
      phases: ['التحديد', 'الفرز', 'الشمول'],
      bId: 'سجلات حُدّدت من:', bDb: 'قواعد البيانات', bReg: 'السجلات (Registers)',
      bRm: 'سجلات حُذفت قبل الفرز:', bDup: 'سجلات مكررة', bAuto: 'استُبعدت بأدوات الأتمتة', bOther: 'حُذفت لأسباب أخرى',
      bScr: 'السجلات التي فُرزت', bExc: 'السجلات المستبعدة', bSought: 'تقارير طُلب الحصول عليها', bNR: 'تقارير لم يُعثر عليها',
      bAss: 'تقارير قُيّمت للأهلية', bRex: 'تقارير مستبعدة:', bInc: 'الدراسات المشمولة في المراجعة', bRep: 'تقارير الدراسات المشمولة',
      png: 'تنزيل PNG', svg: 'تنزيل SVG', reset: 'أرقام المثال',
      err: 'راجع أرقامك: مربع أقل من صفر يعني أن شيئًا حُذف مرتين.',
      errR: 'مجموع أسباب الاستبعاد أكبر من عدد التقارير التي قُيّمت.',
      sentT: 'جملة جاهزة لقسم النتائج',
      sent: function (v) { return 'حدّد البحث ' + v.id + ' سجلًا (' + v.db + ' من قواعد البيانات و' + v.reg + ' من السجلات). بعد حذف ' + v.rm + ' سجلًا قبل الفرز، فُرز ' + v.scr + ' عنوانًا وملخصًا، وقُيّم ' + v.ass + ' تقريرًا بالنص الكامل. شملت المراجعة ' + v.stud + ' دراسة (' + v.inc + ' تقريرًا) (الشكل 1)، وفق إرشادات PRISMA 2020 (Page et al., 2021).'; },
      copy: 'نسخ', copied: 'تم النسخ', ex1: 'أرقام مثال. استبدلها بأرقامك.'
    }
  };
  var t = TX[lang] || TX.en;
  var rtl = lang === 'ar';
  var DEF = { db: 1250, reg: 40, dup: 310, auto: 0, oth: 0, exc: 870, nr: 6, stud: '' };

  var css = '.pg-wrap{background:#fff;border:1px solid #D6DDE6;border-radius:12px;padding:22px;margin:8px 0 26px}' +
    '.pg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px 16px}' +
    '.pg-grid label{display:block;font-weight:600;color:#0E2038;font-size:15px;margin-bottom:4px}' +
    '.pg-wrap input,.pg-wrap textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 11px;border:1px solid #B9C4D2;border-radius:8px;color:#0E2038;background:#fff}' +
    '.pg-wrap textarea{min-height:92px}.pg-wrap input:focus,.pg-wrap textarea:focus,.pg-wrap button:focus-visible{outline:3px solid #40C4B4;outline-offset:1px}' +
    '.pg-help{font-size:13px;color:#4E5D71;margin:4px 0 0}.pg-full{grid-column:1/-1}' +
    '.pg-out{margin-top:18px;border:1px solid #D6DDE6;border-radius:10px;padding:10px;background:#fff;overflow-x:auto}.pg-out svg{width:100%;height:auto;min-width:560px;display:block}' +
    '.pg-bar{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.pg-bar button{font:inherit;font-weight:600;border-radius:8px;padding:9px 16px;cursor:pointer;border:2px solid #0E2038;background:#0E2038;color:#fff}' +
    '.pg-bar button.g{background:#fff;color:#0E2038}.pg-err{color:#9B2C1F;font-weight:600;margin:10px 0 0}' +
    '.pg-q{background:#F5F7FA;border-inline-start:4px solid #40C4B4;padding:12px 16px;border-radius:6px;margin:6px 0}.pg-note{font-size:13px;color:#4E5D71;font-style:italic}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function fld(id, lab, val, help, full) {
    return '<div' + (full ? ' class="pg-full"' : '') + '><label for="pg-' + id + '">' + lab + '</label>' +
      (id === 'rs' ? '<textarea id="pg-rs" dir="auto">' + val + '</textarea>' : '<input id="pg-' + id + '" type="number" min="0" step="1" inputmode="numeric" value="' + val + '">') +
      (help ? '<p class="pg-help">' + help + '</p>' : '') + '</div>';
  }
  root.innerHTML = '<div class="pg-wrap"><h2 style="margin-top:0">' + t.title + '</h2><p>' + t.intro + '</p><p class="pg-note">' + t.ex1 + '</p>' +
    '<div class="pg-grid">' + fld('db', t.fDb, DEF.db) + fld('reg', t.fReg, DEF.reg) + fld('dup', t.fDup, DEF.dup) + fld('auto', t.fAuto, DEF.auto) + fld('oth', t.fOther, DEF.oth) +
    fld('exc', t.fExcl, DEF.exc) + fld('nr', t.fNR, DEF.nr) + fld('rs', t.fReasons, t.ex, '', true) + fld('stud', t.fStud, '', t.fStudHelp) + '</div>' +
    '<p class="pg-err" id="pg-err" role="alert" hidden></p><div class="pg-out" id="pg-out" aria-live="polite"></div>' +
    '<div class="pg-bar"><button type="button" id="pg-png">' + t.png + '</button><button type="button" class="g" id="pg-svg">' + t.svg + '</button><button type="button" class="g" id="pg-reset">' + t.reset + '</button></div>' +
    '<h3>' + t.sentT + '</h3><p class="pg-q" id="pg-sent"></p><button type="button" class="g" id="pg-copy" style="font:inherit;font-weight:600;border-radius:8px;padding:6px 14px;border:2px solid #0E2038;background:#fff;color:#0E2038;cursor:pointer">' + t.copy + '</button></div>';

  var $ = function (id) { return document.getElementById('pg-' + id); };
  function num(id) { var v = parseInt($(id).value, 10); return isNaN(v) || v < 0 ? 0 : v; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function wrap(s, max) {
    var w = String(s).split(/ +/), lines = [], cur = '';
    w.forEach(function (x) { if ((cur + ' ' + x).trim().length > max && cur) { lines.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); });
    if (cur) lines.push(cur); return lines;
  }
  function nb(s) { s = String(s).replace(/ \(n = ([\d.,\s\u00a0\u202f-]+)\)/g, rtl ? '\u00a0\u2066(n\u00a0=\u00a0$1)\u2069' : '\u00a0(n\u00a0=\u00a0$1)'); return s; }
  function f(n) { return Number(n).toLocaleString(lang === 'ar' ? 'en-GB' : (lang === 'el' ? 'el-GR' : lang === 'fr' ? 'fr-FR' : 'en-GB')); }

  var lastSvg = '';
  function draw() {
    var db = num('db'), reg = num('reg'), dup = num('dup'), au = num('auto'), oth = num('oth'), exc = num('exc'), nr = num('nr');
    var reasons = $('rs').value.split('\n').map(function (l) { var m = l.match(/^(.*?)[:=\-–]\s*(\d+)\s*$/); return m ? [m[1].trim(), parseInt(m[2], 10)] : null; }).filter(Boolean);
    var rex = reasons.reduce(function (a, r) { return a + r[1]; }, 0);
    var id = db + reg, rm = dup + au + oth, scr = id - rm, sought = scr - exc, ass = sought - nr, inc = ass - rex;
    var sv = parseInt($('stud').value, 10), stud = isNaN(sv) || sv < 0 ? inc : sv;
    var bad = scr < 0 || sought < 0 || ass < 0;
    var e = $('err');
    if (bad) { e.textContent = t.err; e.hidden = false; } else if (inc < 0) { e.textContent = t.errR; e.hidden = false; } else e.hidden = true;

    var W = 900, LX = 60, MX = 90, MW = 380, RX = 530, RW = 330, CH = 15, LH = 19, P = 14;
    var out = [], y = 20, arrows = [];
    function box(x, yy, w, lines, bold) {
      var h = lines.length * LH + P * 2 - 4;
      var s = '<rect x="' + x + '" y="' + yy + '" width="' + w + '" height="' + h + '" rx="6" fill="#fff" stroke="#0E2038" stroke-width="1.6"/>';
      lines.forEach(function (l, i) {
        var tx = rtl ? x + w - 12 : x + 12;
        s += '<text x="' + tx + '" y="' + (yy + P + 11 + i * LH) + '"' + (rtl ? ' text-anchor="start" direction="rtl"' : '') + (l.b ? ' font-weight="700"' : '') + '>' + esc(l.t) + '</text>';
      });
      out.push(s); return h;
    }
    function L(arr, chars) { var r = []; arr.forEach(function (a) { wrap(nb(a.t), chars).forEach(function (x) { r.push({ t: x, b: a.b }); }); }); return r; }
    var rows = [];
    // row 1
    var l1 = L([{ t: t.bId, b: 1 }, { t: t.bDb + ' (n = ' + f(db) + ')' }, { t: t.bReg + ' (n = ' + f(reg) + ')' }], 44);
    var r1 = L([{ t: t.bRm, b: 1 }, { t: t.bDup + ' (n = ' + f(dup) + ')' }, { t: t.bAuto + ' (n = ' + f(au) + ')' }, { t: t.bOther + ' (n = ' + f(oth) + ')' }], 40);
    rows.push([l1, r1]);
    rows.push([L([{ t: t.bScr + ' (n = ' + f(scr) + ')' }], 44), L([{ t: t.bExc + ' (n = ' + f(exc) + ')' }], 38)]);
    rows.push([L([{ t: t.bSought + ' (n = ' + f(sought) + ')' }], 44), L([{ t: t.bNR + ' (n = ' + f(nr) + ')' }], 38)]);
    var rr = [{ t: t.bRex, b: 1 }].concat(reasons.map(function (r) { return { t: r[0] + ' (n = ' + f(r[1]) + ')' }; }));
    rows.push([L([{ t: t.bAss + ' (n = ' + f(ass) + ')' }], 44), L(rr, 38)]);
    rows.push([L([{ t: t.bInc + ' (n = ' + f(stud) + ')', b: 1 }, { t: t.bRep + ' (n = ' + f(Math.max(inc, 0)) + ')' }], 44), null]);
    var mainX = rtl ? W - MX - MW : MX, sideX = rtl ? W - RX - RW : RX;
    var ys = [], gap = 34;
    rows.forEach(function (r, i) {
      var hl = r[0].length * LH + P * 2 - 4, hr = r[1] ? r[1].length * LH + P * 2 - 4 : 0, h = Math.max(hl, hr);
      var yl = y + (h - hl) / 2;
      box(mainX, yl, MW, r[0]);
      if (r[1]) {
        var yr = y + (h - hr) / 2; box(sideX, yr, RW, r[1]);
        var ay = y + h / 2, x1 = rtl ? mainX : mainX + MW, x2 = rtl ? sideX + RW : sideX;
        arrows.push('<line x1="' + x1 + '" y1="' + ay + '" x2="' + x2 + '" y2="' + ay + '"/>');
      }
      ys.push([yl, yl + hl]); y += h + gap;
    });
    for (var i = 0; i < ys.length - 1; i++) {
      var cx = mainX + MW / 2; arrows.push('<line x1="' + cx + '" y1="' + ys[i][1] + '" x2="' + cx + '" y2="' + ys[i + 1][0] + '"/>');
    }
    var H = y - gap + 20;
    // phase bands
    var bx = rtl ? W - 50 : 14, bands = [[ys[0][0], ys[0][1]], [ys[1][0], ys[3][1]], [ys[4][0], ys[4][1]]];
    var ph = bands.map(function (b, i) {
      var cy = (b[0] + b[1]) / 2, bh = Math.max(b[1] - b[0], t.phases[i].length * 9 + 22), b0 = Math.max(4, cy - bh / 2);
      return '<rect x="' + bx + '" y="' + b0 + '" width="36" height="' + bh + '" rx="5" fill="#40C4B4"/>' +
        '<text x="' + (bx + 18) + '" y="' + cy + '" transform="rotate(-90 ' + (bx + 18) + ' ' + cy + ')" text-anchor="middle" dominant-baseline="central" font-weight="700" fill="#0E2038">' + esc(t.phases[i]) + '</text>';
    }).join('');
    lastSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" direction="ltr" font-family="Arial, Helvetica, sans-serif" font-size="' + CH + '" fill="#0E2038" role="img" aria-label="PRISMA 2020 flow diagram">' +
      '<defs><marker id="pga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0E2038"/></marker></defs>' +
      '<rect width="100%" height="100%" fill="#fff"/>' + ph + '<g stroke="#0E2038" stroke-width="1.6" marker-end="url(#pga)">' + arrows.join('') + '</g>' + out.join('') + '</svg>';
    $('out').innerHTML = lastSvg;
    $('sent').textContent = t.sent({ id: f(id), db: f(db), reg: f(reg), rm: f(rm), scr: f(scr), ass: f(ass), stud: f(stud), inc: f(Math.max(inc, 0)) });
  }
  function dl(name, href) { var a = document.createElement('a'); a.download = name; a.href = href; document.body.appendChild(a); a.click(); a.remove(); }
  $('svg').addEventListener('click', function () { dl('prisma-2020-flow-diagram.svg', URL.createObjectURL(new Blob([lastSvg], { type: 'image/svg+xml' }))); });
  $('png').addEventListener('click', function () {
    var img = new Image(), m = lastSvg.match(/viewBox="0 0 (\d+) ([\d.]+)"/), w = +m[1], h = +m[2], s = 2;
    img.onload = function () { var c = document.createElement('canvas'); c.width = w * s; c.height = h * s; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); dl('prisma-2020-flow-diagram.png', c.toDataURL('image/png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(lastSvg);
  });
  $('reset').addEventListener('click', function () { $('db').value = DEF.db; $('reg').value = DEF.reg; $('dup').value = DEF.dup; $('auto').value = DEF.auto; $('oth').value = DEF.oth; $('exc').value = DEF.exc; $('nr').value = DEF.nr; $('rs').value = t.ex; $('stud').value = ''; draw(); });
  $('copy').addEventListener('click', function () { var b = this; try { navigator.clipboard.writeText($('sent').textContent).then(function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1500); }); } catch (e) {} });
  root.addEventListener('input', draw);
  draw();
})();
