/* Review Consulting: free PICO / PEO / PCC research question and search string builder */
(function () {
  var root = document.getElementById('pico-gen');
  if (!root) return;
  var lang = (root.getAttribute('data-lang') || document.documentElement.lang || 'en').slice(0, 2);
  var TX = {
    en: {
      title: 'Build your review question (free PICO, PEO and PCC tool)', intro: 'Fill in each element in a few words. You get a clear review question, a working title, eligibility criteria and a first search string to paste into PubMed.',
      ex1: 'The example is illustrative. Replace it with your own topic.', fw: 'Framework',
      fws: { pico: 'PICO (effect of an intervention)', peo: 'PEO (exposure, risk factor, association)', pcc: 'PCC (scoping review)' },
      lab: { P: 'Population', I: 'Intervention', C: 'Comparison', O: 'Outcome', E: 'Exposure', Pc: 'Population', Co: 'Concept', Cx: 'Context' },
      syn: 'Synonyms and related terms (comma separated, optional)',
      outQ: 'Your review question', outT: 'Working title', outE: 'Eligibility criteria', outS: 'First search string (title and abstract, PubMed)',
      inc: 'Include', crit: 'Element', copy: 'Copy', copied: 'Copied',
      tip: 'Next steps: add MeSH terms for each concept, test the string in PubMed and adapt it for each database. The comparison is usually not searched, so it is left out of the string.',
      q: { pico: function (v) { return 'In ' + v.P + ', what is the effect of ' + v.I + (v.C ? ' compared with ' + v.C : '') + ' on ' + v.O + '?'; },
           peo: function (v) { return 'In ' + v.P + ', is ' + v.E + ' associated with ' + v.O + '?'; },
           pcc: function (v) { return 'What is known about ' + v.Co + ' in ' + v.Pc + (v.Cx ? ' in ' + v.Cx : '') + '?'; } },
      tt: { pico: function (v) { return v.I + (v.C ? ' versus ' + v.C : '') + ' for ' + v.O + ' in ' + v.P + ': a systematic review and meta-analysis'; },
            peo: function (v) { return v.E + ' and ' + v.O + ' in ' + v.P + ': a systematic review and meta-analysis'; },
            pcc: function (v) { return v.Co + ' in ' + v.Pc + (v.Cx ? ' in ' + v.Cx : '') + ': a scoping review'; } },
      ex: { pico: { P: 'adults with type 2 diabetes', I: 'mobile app self-management', C: 'usual care', O: 'HbA1c', sP: 'type 2 diabetes, T2DM', sI: 'mobile application, smartphone app, mHealth', sO: 'HbA1c, glycated haemoglobin, glycemic control' },
            peo: { P: 'university students', E: 'smartphone use at night', O: 'sleep quality', sP: 'university students, college students', sE: 'smartphone, mobile phone, screen time', sO: 'sleep quality, insomnia' },
            pcc: { Pc: 'nursing students', Co: 'simulation-based learning', Cx: 'low and middle-income countries', sPc: 'nursing students, student nurses', sCo: 'simulation, simulation-based learning, simulated patient', sCx: 'developing countries, low-income countries, middle-income countries' } }
    },
    el: {
      title: 'Φτιάξτε το ερώτημα της ανασκόπησης (δωρεάν εργαλείο PICO, PEO, PCC)', intro: 'Συμπληρώστε κάθε στοιχείο με λίγες λέξεις. Παίρνετε σαφές ερευνητικό ερώτημα, προσωρινό τίτλο, κριτήρια επιλεξιμότητας και μια πρώτη συμβολοσειρά αναζήτησης για το PubMed.',
      ex1: 'Το παράδειγμα είναι ενδεικτικό. Αντικαταστήστε το με το δικό σας θέμα. Οι όροι αναζήτησης γράφονται στα αγγλικά.', fw: 'Πλαίσιο',
      fws: { pico: 'PICO (επίδραση παρέμβασης)', peo: 'PEO (έκθεση, παράγοντας κινδύνου, συσχέτιση)', pcc: 'PCC (scoping review)' },
      lab: { P: 'Πληθυσμός (Population)', I: 'Παρέμβαση (Intervention)', C: 'Σύγκριση (Comparison)', O: 'Έκβαση (Outcome)', E: 'Έκθεση (Exposure)', Pc: 'Πληθυσμός (Population)', Co: 'Έννοια (Concept)', Cx: 'Πλαίσιο (Context)' },
      syn: 'Συνώνυμα και σχετικοί όροι στα αγγλικά (με κόμμα, προαιρετικά)',
      outQ: 'Το ερώτημα της ανασκόπησης', outT: 'Προσωρινός τίτλος', outE: 'Κριτήρια επιλεξιμότητας', outS: 'Πρώτη συμβολοσειρά αναζήτησης (τίτλος και περίληψη, PubMed)',
      inc: 'Συμπερίληψη', crit: 'Στοιχείο', copy: 'Αντιγραφή', copied: 'Αντιγράφηκε',
      tip: 'Επόμενα βήματα: προσθέστε όρους MeSH για κάθε έννοια, δοκιμάστε τη συμβολοσειρά στο PubMed και προσαρμόστε τη σε κάθε βάση. Η σύγκριση συνήθως δεν αναζητείται, γι\' αυτό δεν μπαίνει στη συμβολοσειρά.',
      q: { pico: function (v) { return 'Σε ' + v.P + ', ποια είναι η επίδραση της παρέμβασης «' + v.I + '»' + (v.C ? ' σε σύγκριση με «' + v.C + '»' : '') + ' στην έκβαση «' + v.O + '»;'; },
           peo: function (v) { return 'Σε ' + v.P + ', σχετίζεται η έκθεση «' + v.E + '» με την έκβαση «' + v.O + '»;'; },
           pcc: function (v) { return 'Τι είναι γνωστό για την έννοια «' + v.Co + '» σε ' + v.Pc + (v.Cx ? ', στο πλαίσιο «' + v.Cx + '»' : '') + ';'; } },
      tt: { pico: function (v) { return '«' + v.I + '»' + (v.C ? ' έναντι «' + v.C + '»' : '') + ' για την έκβαση «' + v.O + '» σε ' + v.P + ': συστηματική ανασκόπηση και μετα-ανάλυση'; },
            peo: function (v) { return '«' + v.E + '» και «' + v.O + '» σε ' + v.P + ': συστηματική ανασκόπηση και μετα-ανάλυση'; },
            pcc: function (v) { return v.Co + ' σε ' + v.Pc + (v.Cx ? ' (' + v.Cx + ')' : '') + ': scoping review'; } },
      ex: { pico: { P: 'ενήλικες με διαβήτη τύπου 2', I: 'αυτοδιαχείριση με εφαρμογή κινητού', C: 'συνήθη φροντίδα', O: 'HbA1c', sP: 'type 2 diabetes, T2DM', sI: 'mobile application, smartphone app, mHealth', sO: 'HbA1c, glycated haemoglobin, glycemic control' },
            peo: { P: 'φοιτητές πανεπιστημίου', E: 'χρήση κινητού τη νύχτα', O: 'ποιότητα ύπνου', sP: 'university students, college students', sE: 'smartphone, mobile phone, screen time', sO: 'sleep quality, insomnia' },
            pcc: { Pc: 'φοιτητές νοσηλευτικής', Co: 'εκπαίδευση με προσομοίωση', Cx: 'χώρες χαμηλού και μεσαίου εισοδήματος', sPc: 'nursing students, student nurses', sCo: 'simulation, simulation-based learning, simulated patient', sCx: 'developing countries, low-income countries, middle-income countries' } }
    },
    fr: {
      title: 'Construisez votre question de revue (outil gratuit PICO, PEO, PCC)', intro: 'Remplissez chaque élément en quelques mots. Vous obtenez une question de revue claire, un titre provisoire, les critères d\'éligibilité et une première équation de recherche pour PubMed.',
      ex1: 'L\'exemple est illustratif. Remplacez-le par votre sujet. Les termes de recherche s\'écrivent en anglais.', fw: 'Modèle',
      fws: { pico: 'PICO (effet d\'une intervention)', peo: 'PEO (exposition, facteur de risque, association)', pcc: 'PCC (scoping review)' },
      lab: { P: 'Population', I: 'Intervention', C: 'Comparaison', O: 'Critère de jugement (Outcome)', E: 'Exposition', Pc: 'Population', Co: 'Concept', Cx: 'Contexte' },
      syn: 'Synonymes et termes liés en anglais (séparés par des virgules, facultatif)',
      outQ: 'Votre question de revue', outT: 'Titre provisoire', outE: 'Critères d\'éligibilité', outS: 'Première équation de recherche (titre et résumé, PubMed)',
      inc: 'Inclure', crit: 'Élément', copy: 'Copier', copied: 'Copié',
      tip: 'Étapes suivantes : ajoutez les termes MeSH pour chaque concept, testez l\'équation dans PubMed et adaptez-la à chaque base. La comparaison n\'est généralement pas recherchée, elle ne figure donc pas dans l\'équation.',
      q: { pico: function (v) { return 'Chez ' + v.P + ', quel est l\'effet de ' + v.I + (v.C ? ' par rapport à ' + v.C : '') + ' sur ' + v.O + ' ?'; },
           peo: function (v) { return 'Chez ' + v.P + ', ' + v.E + ' est-il associé à ' + v.O + ' ?'; },
           pcc: function (v) { return 'Que sait-on de ' + v.Co + ' chez ' + v.Pc + (v.Cx ? ' dans ' + v.Cx : '') + ' ?'; } },
      tt: { pico: function (v) { return v.I + (v.C ? ' versus ' + v.C : '') + ' sur ' + v.O + ' chez ' + v.P + ' : revue systématique et méta-analyse'; },
            peo: function (v) { return v.E + ' et ' + v.O + ' chez ' + v.P + ' : revue systématique et méta-analyse'; },
            pcc: function (v) { return v.Co + ' chez ' + v.Pc + (v.Cx ? ' dans ' + v.Cx : '') + ' : scoping review'; } },
      ex: { pico: { P: 'les adultes atteints de diabète de type 2', I: 'l\'autogestion par application mobile', C: 'les soins habituels', O: 'l\'HbA1c', sP: 'type 2 diabetes, T2DM', sI: 'mobile application, smartphone app, mHealth', sO: 'HbA1c, glycated haemoglobin, glycemic control' },
            peo: { P: 'les étudiants universitaires', E: 'l\'usage nocturne du smartphone', O: 'la qualité du sommeil', sP: 'university students, college students', sE: 'smartphone, mobile phone, screen time', sO: 'sleep quality, insomnia' },
            pcc: { Pc: 'les étudiants en soins infirmiers', Co: 'l\'apprentissage par simulation', Cx: 'les pays à revenu faible et intermédiaire', sPc: 'nursing students, student nurses', sCo: 'simulation, simulation-based learning, simulated patient', sCx: 'developing countries, low-income countries, middle-income countries' } }
    },
    ar: {
      title: 'صِغ سؤال المراجعة (أداة مجانية PICO وPEO وPCC)', intro: 'املأ كل عنصر ببضع كلمات. تحصل على سؤال مراجعة واضح، وعنوان مبدئي، ومعايير الأهلية، وأول سلسلة بحث تلصقها في PubMed.',
      ex1: 'المثال توضيحي. استبدله بموضوعك. تُكتب مصطلحات البحث بالإنجليزية.', fw: 'الإطار',
      fws: { pico: 'PICO (أثر تدخل)', peo: 'PEO (تعرّض، عامل خطر، ارتباط)', pcc: 'PCC (مراجعة استكشافية)' },
      lab: { P: 'المجتمع (Population)', I: 'التدخل (Intervention)', C: 'المقارنة (Comparison)', O: 'النتيجة (Outcome)', E: 'التعرّض (Exposure)', Pc: 'المجتمع (Population)', Co: 'المفهوم (Concept)', Cx: 'السياق (Context)' },
      syn: 'المرادفات والمصطلحات ذات الصلة بالإنجليزية (مفصولة بفواصل، اختياري)',
      outQ: 'سؤال المراجعة', outT: 'العنوان المبدئي', outE: 'معايير الأهلية', outS: 'أول سلسلة بحث (العنوان والملخص، PubMed)',
      inc: 'التضمين', crit: 'العنصر', copy: 'نسخ', copied: 'تم النسخ',
      tip: 'الخطوات التالية: أضف مصطلحات MeSH لكل مفهوم، واختبر السلسلة في PubMed، ثم كيّفها لكل قاعدة بيانات. لا يُبحث عادةً عن المقارنة، لذلك لا تدخل في السلسلة.',
      q: { pico: function (v) { return 'لدى ' + v.P + '، ما أثر ' + v.I + (v.C ? ' مقارنةً ب' + v.C : '') + ' على ' + v.O + '؟'; },
           peo: function (v) { return 'لدى ' + v.P + '، هل يرتبط ' + v.E + ' ب' + v.O + '؟'; },
           pcc: function (v) { return 'ما المعروف عن ' + v.Co + ' لدى ' + v.Pc + (v.Cx ? ' في ' + v.Cx : '') + '؟'; } },
      tt: { pico: function (v) { return v.I + (v.C ? ' مقابل ' + v.C : '') + ' وأثره على ' + v.O + ' لدى ' + v.P + ': مراجعة منهجية وتحليل تلوي'; },
            peo: function (v) { return v.E + ' و' + v.O + ' لدى ' + v.P + ': مراجعة منهجية وتحليل تلوي'; },
            pcc: function (v) { return v.Co + ' لدى ' + v.Pc + (v.Cx ? ' في ' + v.Cx : '') + ': مراجعة استكشافية'; } },
      ex: { pico: { P: 'البالغين المصابين بالسكري من النوع الثاني', I: 'الإدارة الذاتية عبر تطبيق للهاتف', C: 'الرعاية المعتادة', O: 'الهيموغلوبين السكري HbA1c', sP: 'type 2 diabetes, T2DM', sI: 'mobile application, smartphone app, mHealth', sO: 'HbA1c, glycated haemoglobin, glycemic control' },
            peo: { P: 'طلاب الجامعات', E: 'استخدام الهاتف الذكي ليلًا', O: 'جودة النوم', sP: 'university students, college students', sE: 'smartphone, mobile phone, screen time', sO: 'sleep quality, insomnia' },
            pcc: { Pc: 'طلاب التمريض', Co: 'التعلم بالمحاكاة', Cx: 'الدول منخفضة ومتوسطة الدخل', sPc: 'nursing students, student nurses', sCo: 'simulation, simulation-based learning, simulated patient', sCx: 'developing countries, low-income countries, middle-income countries' } }
    }
  };
  var t = TX[lang] || TX.en;
  var KEYS = { pico: ['P', 'I', 'C', 'O'], peo: ['P', 'E', 'O'], pcc: ['Pc', 'Co', 'Cx'] };
  var SEARCH = { pico: ['P', 'I', 'O'], peo: ['P', 'E', 'O'], pcc: ['Pc', 'Co', 'Cx'] };
  var css = '.pc-wrap{background:#fff;border:1px solid #D6DDE6;border-radius:12px;padding:22px;margin:8px 0 26px}' +
    '.pc-wrap label{display:block;font-weight:600;color:#0E2038;font-size:15px;margin:12px 0 4px}.pc-wrap .pc-s{font-weight:400;font-size:13px;color:#4E5D71;margin-top:6px}' +
    '.pc-wrap input,.pc-wrap select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 11px;border:1px solid #B9C4D2;border-radius:8px;color:#0E2038;background:#fff}' +
    '.pc-wrap input:focus,.pc-wrap select:focus,.pc-wrap button:focus-visible{outline:3px solid #40C4B4;outline-offset:1px}' +
    '.pc-el{border-top:1px solid #E6EBF1;padding-top:6px;margin-top:10px}.pc-q{background:#F5F7FA;border-inline-start:4px solid #40C4B4;padding:12px 16px;border-radius:6px;margin:6px 0}' +
    '.pc-code{background:#0E2038;color:#E8EEF5;border-radius:8px;padding:12px 14px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;direction:ltr;text-align:left}' +
    '.pc-btn{font:inherit;font-weight:600;border-radius:8px;padding:6px 14px;cursor:pointer;border:2px solid #0E2038;background:#fff;color:#0E2038;margin:4px 0 10px}.pc-note{font-size:13px;color:#4E5D71;font-style:italic}.pc-tab{width:100%;border-collapse:collapse;margin:6px 0}.pc-tab th,.pc-tab td{text-align:start;padding:9px 12px;border-bottom:1px solid #E6EBF1;vertical-align:top}.pc-tab thead th{background:#F5F7FA;color:#0E2038}.pc-tab tbody th{width:32%;color:#0E2038}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  root.innerHTML = '<div class="pc-wrap"><h2 style="margin-top:0">' + t.title + '</h2><p>' + t.intro + '</p><p class="pc-note">' + t.ex1 + '</p>' +
    '<label for="pc-fw">' + t.fw + '</label><select id="pc-fw"><option value="pico">' + t.fws.pico + '</option><option value="peo">' + t.fws.peo + '</option><option value="pcc">' + t.fws.pcc + '</option></select>' +
    '<div id="pc-fields"></div><h3>' + t.outQ + '</h3><p class="pc-q" id="pc-q"></p><button type="button" class="pc-btn" data-c="pc-q">' + t.copy + '</button>' +
    '<h3>' + t.outT + '</h3><p class="pc-q" id="pc-t"></p>' +
    '<h3>' + t.outE + '</h3><div style="overflow-x:auto"><table class="pc-tab"><thead><tr><th>' + t.crit + '</th><th>' + t.inc + '</th></tr></thead><tbody id="pc-e"></tbody></table></div>' +
    '<h3>' + t.outS + '</h3><pre class="pc-code" id="pc-s"></pre><button type="button" class="pc-btn" data-c="pc-s">' + t.copy + '</button><p class="pc-note">' + t.tip + '</p></div>';
  var $ = function (id) { return document.getElementById('pc-' + id); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fields(fw) {
    var ex = t.ex[fw];
    $('fields').innerHTML = KEYS[fw].map(function (k) {
      return '<div class="pc-el"><label for="pc-v' + k + '">' + t.lab[k] + '</label><input id="pc-v' + k + '" value="' + esc(ex[k] || '') + '">' +
        (SEARCH[fw].indexOf(k) >= 0 ? '<label class="pc-s" for="pc-s' + k + '">' + t.syn + '</label><input id="pc-s' + k + '" dir="ltr" value="' + esc(ex['s' + k] || '') + '">' : '') + '</div>';
    }).join('');
  }
  function term(x) { x = x.trim().replace(/"/g, ''); if (!x) return ''; return (/\s/.test(x) ? '"' + x + '"' : x) + '[tiab]'; }
  function draw() {
    var fw = $('fw').value, v = {};
    KEYS[fw].forEach(function (k) { v[k] = ($('v' + k).value || '').trim() || '…'; });
    if (fw === 'pico' && v.C === '…') v.C = '';
    if (fw === 'pcc' && v.Cx === '…') v.Cx = '';
    var fx = function (x) { return lang === 'fr' ? x.replace(/ à les /g, ' aux ').replace(/ à le /g, ' au ').replace(/ de les /g, ' des ').replace(/ de le /g, ' du ') : x; };
    $('q').textContent = fx(t.q[fw](v));
    var title = fx(t.tt[fw](v)); $('t').textContent = title.charAt(0) === '«' ? '«' + title.charAt(1).toUpperCase() + title.slice(2) : title.charAt(0).toUpperCase() + title.slice(1);
    $('e').innerHTML = KEYS[fw].map(function (k) { return '<tr><th>' + t.lab[k] + '</th><td>' + esc(v[k] || '…') + '</td></tr>'; }).join('');
    var blocks = SEARCH[fw].map(function (k) {
      var el = $('s' + k), list = (el && el.value ? el.value : '').split(',').map(term).filter(Boolean);
      if (!list.length && v[k] && v[k] !== '…' && /^[\x00-\x7F]*$/.test(v[k])) list = [term(v[k])];
      return list.length ? '(' + list.join(' OR ') + ')' : '';
    }).filter(Boolean);
    $('s').textContent = blocks.join('\nAND ');
  }
  $('fw').addEventListener('change', function () { fields(this.value); draw(); });
  root.addEventListener('input', draw);
  root.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; try { navigator.clipboard.writeText($(b.getAttribute('data-c').slice(3)).textContent).then(function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1500); }); } catch (x) {} });
  fields('pico'); draw();
})();
