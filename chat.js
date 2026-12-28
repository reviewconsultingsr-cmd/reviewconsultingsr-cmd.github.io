/* Review Consulting chat.
   1. Nothing from Brevo loads until a visitor clicks the button.
   2. Before the chat opens, the visitor gives email + mobile (required) and two optional consents.
   3. The details go to the Brevo list "Website chat leads", then the Brevo chat opens with them attached. */
(function () {
  if (window.__rcChat) return; window.__rcChat = 1;
  var FORM = 'https://0d967963.sibforms.com/serve/MUIFAB591yXOQ4coFfhjSQkulGxVq3YNSVPphow4BnUrh_YNGp3DtudgyBWk3VUMmjWaDTUiYqStuwRu3spf8eO43_zuyoL-E01klX6atKMXxWLBCj5HLxalNSl6-adMNCR1hbOMyFgSKaVuxLivxGYuPMsJUalxW2fBFieRVZDMGxtW9NBWPQgdmcZeQFUxQzroapOsmrCbpqsGPA==';
  var CHAT_ID = '6af8878aa483df622900cc9a';
  var KEY = 'rc_chat_lead';
  var NEWSLETTER = 'https://0d967963.sibforms.com/serve/MUIFAG-Lng7GbVeFFwYb02ZLHmMB1LYnRk-PgeRmJgF0BUIYavuMZVjGryLaYrCpLAQNWvA5P12eav_4q1r0rX4eo3P2rx0suCs290TZBaHO5o9kNJRit3EXoouHXWm0R2AQGrQvIrA6WQ__quB1tOYBxXSgQJvcjnKd9NBXcqbuGtOE0TYRURHSJFqJiNUFdVMeyqS0kMiRSl6pvA==';
  var NOTIFY = 'https://script.google.com/macros/s/AKfycbwTPPy3EmPT0bE3Cc7efUi2Nzh9yl2mxcg_EvCCsn5X8-7gh6nbkYyXF2KoEqkT9cbF/exec';
  var html = document.documentElement;
  var lang = (html.lang || 'en').slice(0, 2);
  var rtl = html.dir === 'rtl';
  var L = {
    en: { btn: 'Chat with us', title: 'Before we chat', intro: 'Leave your name, email and mobile so we can reply, even if you leave the page.',
      name: 'Full name', email: 'Email', phone: 'Mobile number', code: 'Code',
      c1: 'Send me the newsletter and news about free tools by email (optional).',
      c2: 'You may contact me by SMS or WhatsApp about my request and future services (optional).',
      note: 'We use your email and mobile to answer your chat. You can ask us to delete them at any time.',
      go: 'Start chat', err: 'Please enter your name, a valid email and a mobile number.', close: 'Close' },
    el: { btn: 'Συνομιλία', title: 'Πριν ξεκινήσουμε', intro: 'Αφήστε όνομα, email και κινητό για να σας απαντήσουμε, ακόμη κι αν κλείσετε τη σελίδα.',
      name: 'Ονοματεπώνυμο', email: 'Email', phone: 'Κινητό', code: 'Κωδ.',
      c1: 'Θέλω να λαμβάνω το newsletter και νέα για δωρεάν εργαλεία με email (προαιρετικό).',
      c2: 'Μπορείτε να επικοινωνήσετε μαζί μου με SMS ή WhatsApp για το αίτημά μου και για μελλοντικές υπηρεσίες (προαιρετικό).',
      note: 'Χρησιμοποιούμε το email και το κινητό σας για να απαντήσουμε στη συνομιλία. Μπορείτε να ζητήσετε τη διαγραφή τους οποτεδήποτε.',
      go: 'Έναρξη συνομιλίας', err: 'Συμπληρώστε όνομα, σωστό email και κινητό.', close: 'Κλείσιμο' },
    es: { btn: 'Chatea con nosotros', title: 'Antes de empezar', intro: 'Deja tu nombre, correo y móvil para que podamos responderte, aunque salgas de la página.',
      name: 'Nombre completo', email: 'Correo electrónico', phone: 'Móvil', code: 'Prefijo',
      c1: 'Quiero recibir por correo la newsletter y las novedades sobre herramientas gratuitas (opcional).',
      c2: 'Podéis contactarme por SMS o WhatsApp sobre mi solicitud y futuros servicios (opcional).',
      note: 'Usamos tu correo y tu móvil para responder a tu mensaje. Puedes pedir que los eliminemos en cualquier momento.',
      go: 'Iniciar chat', err: 'Introduce tu nombre, un correo válido y un número de móvil.', close: 'Cerrar' },
    fr: { btn: 'Discuter avec nous', title: 'Avant de commencer', intro: 'Laissez votre nom, votre e-mail et votre mobile pour que nous puissions vous répondre, même si vous quittez la page.',
      name: 'Nom et prénom', email: 'E-mail', phone: 'Mobile', code: 'Indicatif',
      c1: "Je souhaite recevoir la newsletter et les nouveaux outils gratuits par e-mail (facultatif).",
      c2: "Vous pouvez me contacter par SMS ou WhatsApp au sujet de ma demande et de vos services (facultatif).",
      note: 'Nous utilisons votre e-mail et votre mobile pour répondre à votre message. Vous pouvez demander leur suppression à tout moment.',
      go: 'Démarrer la discussion', err: 'Veuillez saisir votre nom, un e-mail et un numéro de mobile valides.', close: 'Fermer' },
    ar: { btn: 'تحدث معنا', title: 'قبل أن نبدأ', intro: 'اترك اسمك وبريدك الإلكتروني ورقم هاتفك المحمول حتى نتمكن من الرد عليك حتى لو غادرت الصفحة.',
      name: 'الاسم الكامل', email: 'البريد الإلكتروني', phone: 'رقم الجوال', code: 'الرمز',
      c1: 'أرسلوا لي النشرة البريدية وأخبار الأدوات المجانية عبر البريد الإلكتروني (اختياري).',
      c2: 'يمكنكم التواصل معي عبر الرسائل القصيرة أو واتساب بخصوص طلبي وخدماتكم المستقبلية (اختياري).',
      note: 'نستخدم بريدك الإلكتروني ورقم جوالك للرد على محادثتك. يمكنك طلب حذفها في أي وقت.',
      go: 'ابدأ المحادثة', err: 'يرجى إدخال الاسم وبريد إلكتروني ورقم جوال صحيحين.', close: 'إغلاق' }
  };
  var T = L[lang] || L.en;
  var defCode = { el: '+30', es: '+34', fr: '+33', ar: '+966' }[lang] || '';

  var css = '#rc-chat{position:fixed;bottom:20px;' + (rtl ? 'left' : 'right') + ':20px;z-index:2147483000;display:flex;align-items:center;gap:8px;' +
    'background:#1C7A70;color:#fff;border:0;border-radius:28px;padding:12px 18px;font:600 15px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;' +
    'box-shadow:0 4px 14px rgba(14,32,56,.25);cursor:pointer}#rc-chat:hover{background:#155f57}#rc-chat:focus-visible{outline:3px solid #0E2038;outline-offset:2px}' +
    '#rc-chat svg{width:20px;height:20px;flex:none}#rc-chat[aria-busy=true]{opacity:.7;cursor:wait}' +
    '#rc-pc{position:fixed;bottom:20px;' + (rtl ? 'left' : 'right') + ':20px;z-index:2147483001;width:min(360px,calc(100vw - 24px));max-height:calc(100vh - 40px);overflow:auto;' +
    'background:#fff;color:#0E2038;border-radius:14px;box-shadow:0 10px 40px rgba(14,32,56,.3);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '#rc-pc header{background:#1C7A70;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;border-radius:14px 14px 0 0}' +
    '#rc-pc header b{font-size:16px}#rc-pc header button{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:0 4px}' +
    '#rc-pc form{padding:14px 16px 16px;display:grid;gap:10px}#rc-pc p{margin:0}#rc-pc label{display:grid;gap:4px;font-size:13px;font-weight:600}' +
    '#rc-pc input[type=text],#rc-pc input[type=email],#rc-pc input[type=tel]{font:inherit;padding:9px 10px;border:1px solid #b9c3cf;border-radius:8px;width:100%;box-sizing:border-box}' +
    '#rc-pc .row{display:grid;grid-template-columns:80px 1fr;gap:8px}#rc-pc .ck{display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:13px}' +
    '#rc-pc *{box-sizing:border-box}#rc-pc .ck input{width:16px!important;height:16px;min-width:16px;margin:3px 0 0!important;padding:0;flex:none;appearance:auto;-webkit-appearance:checkbox}#rc-pc .ck span{flex:1;min-width:0}#rc-pc small{color:#4a5a6c;font-size:12px}#rc-pc .er{color:#b3261e;font-size:13px;min-height:1em}' +
    '#rc-pc button[type=submit]{background:#0E2038;color:#fff;border:0;border-radius:8px;padding:11px;font:600 15px system-ui,sans-serif;cursor:pointer}' +
'#rc-pc .bot{padding:14px 16px 16px;display:grid;gap:8px}#rc-pc .bot p{margin:0;padding:9px 12px;border-radius:12px;max-width:92%;font-size:14px}#rc-pc .bot .bt{background:#eef3f6;justify-self:start}#rc-pc .bot .me{background:#1C7A70;color:#fff;justify-self:end}' +
    '#rc-pc .ch{display:grid;gap:6px;margin-top:4px}#rc-pc .ch button{text-align:start;background:#fff;color:#0E2038;border:1px solid #1C7A70;border-radius:10px;padding:9px 12px;font:600 14px system-ui,sans-serif;cursor:pointer}#rc-pc .ch button:hover{background:#e8f4f2}' +
    '#rc-pc .lk{justify-self:start;color:#fff!important;background:#0E2038;border-radius:8px;padding:8px 12px;font-weight:600;font-size:14px;text-decoration:none}' +
    '#rc-pc input:focus-visible,#rc-pc button:focus-visible{outline:2px solid #1C7A70;outline-offset:2px}@media print{#rc-chat,#rc-pc{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var b = document.createElement('button');
  b.id = 'rc-chat'; b.type = 'button';
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span></span>';
  b.lastChild.textContent = T.btn;

  function saved() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }

  function openChat(lead) {
    b.setAttribute('aria-busy', 'true');
    var d = document, w = window, c = 'BrevoConversations';
    w.BrevoConversationsID = CHAT_ID;
    w.BrevoConversationsSetup = { language: lang === 'fr' || lang === 'es' ? lang : 'en' };
    w[c] = w[c] || function () { (w[c].q = w[c].q || []).push(arguments); };
    if (lead) {
      w[c]('updateIntegrationData', {
        email: lead.email, firstName: lead.name || undefined, phone: lead.phone,
        notes: 'Newsletter consent: ' + (lead.nl ? 'yes' : 'no') + ' | SMS/WhatsApp consent: ' + (lead.sms ? 'yes' : 'no') + ' | Topics: ' + ((lead.topics || []).join(', ') || '-') + ' | Page: ' + location.pathname
      });
    }
    w[c]('openChat', true);
    if (w.__rcBrevoLoaded) return;
    w.__rcBrevoLoaded = 1;
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://widget.brevo-conversations.com/brevo-conversations.js';
    s.onload = function () { b.remove(); };
    s.onerror = function () { b.removeAttribute('aria-busy'); w.__rcBrevoLoaded = 0; };
    d.head.appendChild(s);
  }

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }


  /* ---- Free FAQ bot shown before the live chat ---- */
  var CAL = 'https://cal.com/reviewconsulting-jp5vvj/free-consultation';
  var HOME = { el: '/el/', es: '/es/', fr: '/fr/', ar: '/ar/' }[lang] || '/';
  var BOT = {
    en: { hi: 'Hi {n}! How can we help? Choose a topic:', sr: 'Systematic review or meta-analysis', th: 'Bachelor, master or PhD thesis', what: 'What exactly do you offer?', call: 'Book a free 30-minute call', human: 'Talk to a person', back: 'Other topics', assess: 'Request a free assessment',
      a_sr: 'We guide you step by step through the methods of your systematic review, scoping review or meta-analysis: the question (PICO), the protocol and PROSPERO, the search strategy, screening, risk of bias, synthesis and meta-analysis in R or SPSS, and reporting to PRISMA 2020. You do the work; we teach, check and give feedback.',
      a_th: 'We support bachelor, master and PhD theses on methodology: the research question, study design, sample size, questionnaires and their validity, statistical analysis in SPSS or R, and feedback on your drafts.',
      a_what: 'Methodological support only: guidance, training and feedback on the methods of your work. We do not write theses, assignments, reviews or articles for anyone. The first assessment is free and confidential.',
      a_call: 'You can pick a time that suits you for a free 30-minute online call:',
      a_human: 'Opening the chat. Write your question and we will reply here, or by email if you leave the page.' },
    el: { hi: 'Γεια σας {n}! Πώς μπορούμε να βοηθήσουμε; Επιλέξτε θέμα:', sr: 'Συστηματική ανασκόπηση ή μετα-ανάλυση', th: 'Πτυχιακή, διπλωματική ή διδακτορική', what: 'Τι ακριβώς προσφέρετε;', call: 'Κλείστε δωρεάν κλήση 30 λεπτών', human: 'Θέλω να μιλήσω με άνθρωπο', back: 'Άλλα θέματα', assess: 'Ζητήστε δωρεάν αξιολόγηση',
      a_sr: 'Σας καθοδηγούμε βήμα βήμα στη μεθοδολογία της συστηματικής ανασκόπησης, της scoping review ή της μετα-ανάλυσης: ερώτημα (PICO), πρωτόκολλο και PROSPERO, στρατηγική αναζήτησης, screening, κίνδυνος μεροληψίας, σύνθεση και μετα-ανάλυση σε R ή SPSS, και αναφορά κατά PRISMA 2020. Τη δουλειά την κάνετε εσείς· εμείς εκπαιδεύουμε, ελέγχουμε και δίνουμε σχόλια.',
      a_th: 'Υποστηρίζουμε πτυχιακές, διπλωματικές και διδακτορικές στη μεθοδολογία: ερευνητικό ερώτημα, σχεδιασμός μελέτης, μέγεθος δείγματος, ερωτηματολόγια και εγκυρότητα, στατιστική ανάλυση σε SPSS ή R, και σχόλια στα κείμενά σας.',
      a_what: 'Μόνο μεθοδολογική υποστήριξη: καθοδήγηση, εκπαίδευση και σχόλια στη μεθοδολογία της εργασίας σας. Δεν γράφουμε εργασίες, διπλωματικές, ανασκοπήσεις ή άρθρα για λογαριασμό άλλων. Η πρώτη αξιολόγηση είναι δωρεάν και εμπιστευτική.',
      a_call: 'Μπορείτε να διαλέξετε την ώρα που σας βολεύει για μια δωρεάν διαδικτυακή κλήση 30 λεπτών:',
      a_human: 'Ανοίγει η συνομιλία. Γράψτε την ερώτησή σας και θα σας απαντήσουμε εδώ ή με email, αν κλείσετε τη σελίδα.' },
    es: { hi: '¡Hola {n}! ¿Cómo podemos ayudarte? Elige un tema:', sr: 'Revisión sistemática o metaanálisis', th: 'TFG, TFM o tesis doctoral', what: '¿Qué ofrecéis exactamente?', call: 'Reserva una llamada gratuita de 30 minutos', human: 'Hablar con una persona', back: 'Otros temas', assess: 'Solicita una evaluación gratuita',
      a_sr: 'Te guiamos paso a paso en la metodología de tu revisión sistemática, scoping review o metaanálisis: la pregunta (PICO), el protocolo y PROSPERO, la estrategia de búsqueda, el cribado, el riesgo de sesgo, la síntesis y el metaanálisis en R o SPSS, y el informe según PRISMA 2020. El trabajo lo haces tú; nosotros formamos, revisamos y comentamos.',
      a_th: 'Apoyamos TFG, TFM y tesis doctorales en la metodología: pregunta de investigación, diseño del estudio, tamaño de muestra, cuestionarios y su validez, análisis estadístico en SPSS o R, y comentarios sobre tus borradores.',
      a_what: 'Solo apoyo metodológico: orientación, formación y comentarios sobre los métodos de tu trabajo. No escribimos tesis, trabajos, revisiones ni artículos por nadie. La primera evaluación es gratuita y confidencial.',
      a_call: 'Elige la hora que mejor te venga para una llamada en línea gratuita de 30 minutos:',
      a_human: 'Abriendo el chat. Escribe tu pregunta y te responderemos aquí, o por correo si sales de la página.' },
    fr: { hi: 'Bonjour {n} ! Comment pouvons-nous vous aider ? Choisissez un sujet :', sr: 'Revue systématique ou méta-analyse', th: 'Mémoire de licence, de master ou thèse', what: 'Que proposez-vous exactement ?', call: 'Réserver un appel gratuit de 30 minutes', human: 'Parler à une personne', back: 'Autres sujets', assess: 'Demander une évaluation gratuite',
      a_sr: "Nous vous guidons pas à pas dans la méthodologie de votre revue systématique, scoping review ou méta-analyse : la question (PICO), le protocole et PROSPERO, la stratégie de recherche, la sélection, le risque de biais, la synthèse et la méta-analyse sous R ou SPSS, et le rapport selon PRISMA 2020. Vous faites le travail ; nous formons, vérifions et commentons.",
      a_th: "Nous accompagnons les mémoires de licence et de master et les thèses sur la méthodologie : question de recherche, plan d'étude, taille d'échantillon, questionnaires et validité, analyse statistique sous SPSS ou R, et commentaires sur vos brouillons.",
      a_what: "Uniquement du soutien méthodologique : conseils, formation et commentaires sur la méthode de votre travail. Nous ne rédigeons ni mémoires, ni devoirs, ni revues, ni articles à la place de qui que ce soit. La première évaluation est gratuite et confidentielle.",
      a_call: 'Choisissez le moment qui vous convient pour un appel en ligne gratuit de 30 minutes :',
      a_human: "Ouverture de la discussion. Écrivez votre question, nous vous répondrons ici, ou par e-mail si vous quittez la page." },
    ar: { hi: 'مرحبًا {n}! كيف يمكننا مساعدتك؟ اختر موضوعًا:', sr: 'مراجعة منهجية أو تحليل تلوي', th: 'بحث تخرج أو رسالة ماجستير أو دكتوراه', what: 'ماذا تقدمون بالضبط؟', call: 'احجز مكالمة مجانية لمدة 30 دقيقة', human: 'أريد التحدث مع شخص', back: 'مواضيع أخرى', assess: 'اطلب تقييمًا مجانيًا',
      a_sr: 'نرشدك خطوة بخطوة في منهجية المراجعة المنهجية أو مراجعة النطاق أو التحليل التلوي: سؤال البحث (PICO)، والبروتوكول وPROSPERO، واستراتيجية البحث، والفرز، وتقييم خطر التحيز، والتجميع والتحليل التلوي باستخدام R أو SPSS، والتقرير وفق PRISMA 2020. أنت من ينجز العمل، ونحن ندرّب ونراجع ونقدم الملاحظات.',
      a_th: 'ندعم أبحاث التخرج ورسائل الماجستير والدكتوراه في المنهجية: سؤال البحث، وتصميم الدراسة، وحجم العينة، والاستبيانات وصدقها، والتحليل الإحصائي باستخدام SPSS أو R، والملاحظات على مسوداتك.',
      a_what: 'دعم منهجي فقط: إرشاد وتدريب وملاحظات على منهجية عملك. لا نكتب الرسائل أو الواجبات أو المراجعات أو المقالات نيابةً عن أحد. التقييم الأول مجاني وسري.',
      a_call: 'اختر الوقت المناسب لك لمكالمة مجانية عبر الإنترنت لمدة 30 دقيقة:',
      a_human: 'جارٍ فتح المحادثة. اكتب سؤالك وسنرد عليك هنا، أو عبر البريد الإلكتروني إذا غادرت الصفحة.' }
  };

  function showBot(lead) {
    var Q = ({ en:1, el:1, es:1, fr:1, ar:1 })[lang] ? BOT[lang] : BOT.en;
    var old = document.getElementById('rc-pc'); if (old) old.remove();
    var box = el('div', { id: 'rc-pc', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'rc-pc-t' });
    var hd = el('header'); hd.appendChild(el('b', { id: 'rc-pc-t' }, 'Review Consulting'));
    var x = el('button', { type: 'button', 'aria-label': T.close }, '\u00d7'); hd.appendChild(x); box.appendChild(hd);
    var body = el('div', { class: 'bot', 'aria-live': 'polite' }); box.appendChild(body);
    document.body.appendChild(box); b.style.display = 'none';
    x.addEventListener('click', function () { box.remove(); b.style.display = ''; b.focus(); });
    lead.topics = lead.topics || [];
    function say(text, me) { var m = el('p', { class: me ? 'me' : 'bt' }, text); body.appendChild(m); m.scrollIntoView({ block: 'nearest' }); }
    function link(text, href) { var a = el('a', { class: 'lk', href: href, target: '_blank', rel: 'noopener' }, text); body.appendChild(a); }
    function menu(full) {
      var wrap = el('div', { class: 'ch' });
      var items = full ? ['sr', 'th', 'what', 'call', 'human'] : ['call', 'human', 'back'];
      items.forEach(function (k) {
        var btn = el('button', { type: 'button' }, Q[k]);
        btn.addEventListener('click', function () { wrap.remove(); pick(k); });
        wrap.appendChild(btn);
      });
      body.appendChild(wrap); wrap.scrollIntoView({ block: 'nearest' });
      var f = wrap.querySelector('button'); if (f) f.focus();
    }
    function pick(k) {
      if (k === 'back') { menu(true); return; }
      say(Q[k], true);
      if (lead.topics.indexOf(Q[k]) < 0 && k !== 'back') lead.topics.push(k);
      if (k === 'human') {
        say(Q.a_human);
        setTimeout(function () { box.remove(); b.style.display = ''; openChat(lead); }, 900);
        return;
      }
      if (k === 'call') { say(Q.a_call); link(Q.call, CAL); }
      else { say(Q['a_' + k]); link(Q.assess, HOME + '#contact'); }
      menu(false);
    }
    say(Q.hi.replace('{n}', (lead.name || '').split(' ')[0]));
    menu(true);
  }

  function showForm() {
    if (document.getElementById('rc-pc')) return;
    var box = el('div', { id: 'rc-pc', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'rc-pc-t' });
    var hd = el('header');
    hd.appendChild(el('b', { id: 'rc-pc-t' }, T.title));
    var x = el('button', { type: 'button', 'aria-label': T.close }, '\u00d7');
    hd.appendChild(x); box.appendChild(hd);
    var f = el('form', { novalidate: '' });
    f.appendChild(el('p', {}, T.intro));
    var ln = el('label', {}, T.name + ' *'); var iname = el('input', { type: 'text', name: 'name', required: '', autocomplete: 'name' }); ln.appendChild(iname); f.appendChild(ln);
    var le = el('label', {}, T.email + ' *'); var iem = el('input', { type: 'email', name: 'email', required: '', autocomplete: 'email', inputmode: 'email' }); le.appendChild(iem); f.appendChild(le);
    var row = el('div', { class: 'row' });
    var lc = el('label', {}, T.code + ' *'); var icode = el('input', { type: 'tel', name: 'code', required: '', placeholder: '+30', value: defCode, autocomplete: 'tel-country-code' }); lc.appendChild(icode);
    var lp = el('label', {}, T.phone + ' *'); var iph = el('input', { type: 'tel', name: 'phone', required: '', autocomplete: 'tel-national', inputmode: 'tel' }); lp.appendChild(iph);
    row.appendChild(lc); row.appendChild(lp); f.appendChild(row);
    var k1 = el('label', { class: 'ck' }); var c1 = el('input', { type: 'checkbox', name: 'nl' }); k1.appendChild(c1); k1.appendChild(el('span', {}, T.c1)); f.appendChild(k1);
    var k2 = el('label', { class: 'ck' }); var c2 = el('input', { type: 'checkbox', name: 'sms' }); k2.appendChild(c2); k2.appendChild(el('span', {}, T.c2)); f.appendChild(k2);
    f.appendChild(el('small', {}, T.note));
    var er = el('p', { class: 'er', role: 'alert' }); f.appendChild(er);
    f.appendChild(el('button', { type: 'submit' }, T.go));
    box.appendChild(f);
    document.body.appendChild(box);
    b.style.display = 'none';
    iem.focus();
    x.addEventListener('click', function () { box.remove(); b.style.display = ''; b.focus(); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = iem.value.trim();
      var code = icode.value.replace(/[^\d+]/g, '');
      if (code && code.charAt(0) !== '+') code = '+' + code;
      var num = iph.value.replace(/\D/g, '').replace(/^0+(?=\d{6})/, '');
      if (iname.value.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !/^\+\d{1,4}$/.test(code) || num.length < 6 || num.length > 14) { er.textContent = T.err; return; }
      var lead = { email: email, name: iname.value.trim(), phone: code + num, nl: c1.checked, sms: c2.checked };
      try {
        var p = new URLSearchParams();
        p.set('EMAIL', email);
        p.set('FIRSTNAME', lead.name);
        p.set('SMS__COUNTRY_CODE', code);
        p.set('SMS', num);
        if (lead.nl) p.set('NEWSLETTER_CONSENT', '1');
        if (lead.sms) p.set('SMS_WHATSAPP_CONSENT', '1');
        p.set('LEAD_SOURCE', 'website chat (' + lang + ') ' + location.pathname + (lead.name ? ' | ' + lead.name : ''));
        p.set('email_address_check', '');
        p.set('locale', 'en');
        p.set('html_type', 'simple');
        fetch(FORM, { method: 'POST', mode: 'no-cors', body: p });
      } catch (e) {}
      if (lead.nl) {
        try {
          var q = new URLSearchParams();
          q.set('EMAIL', email);
          q.set('email_address_check', '');
          q.set('locale', 'en');
          q.set('html_type', 'simple');
          fetch(NEWSLETTER, { method: 'POST', mode: 'no-cors', body: q });
        } catch (e) {}
      }
      try {
        var n = new URLSearchParams();
        n.set('_subject', 'New chat lead: ' + lead.name);
        n.set('_template', 'table');
        n.set('name', lead.name);
        n.set('email', email);
        n.set('phone', lead.phone);
        n.set('review_type', 'Website chat');
        n.set('stage', 'Lead: filled in the chat form');
        n.set('message', 'New visitor filled in the chat form on https://reviewconsulting.eu' + location.pathname + '\nLanguage: ' + lang + '\nNewsletter consent: ' + (lead.nl ? 'yes' : 'no') + '\nSMS/WhatsApp consent: ' + (lead.sms ? 'yes' : 'no') + '\n\nReply to them by email even if they did not write in the chat.');
        fetch(NOTIFY, { method: 'POST', mode: 'no-cors', body: n });
      } catch (e) {}
      try { localStorage.setItem(KEY, JSON.stringify(lead)); } catch (e) {}
      box.remove(); b.style.display = '';
      showBot(lead);
    });
  }

  b.addEventListener('click', function () {
    var lead = saved();
    if (lead && lead.name && lead.email && lead.phone) showBot(lead); else showForm();
  });
  (document.body || html).appendChild(b);
})();

/* Holiday look (lights, greeting, light snow) until the end of 10 January 2027, Athens time. */
(function () {
  if (Date.now() >= Date.parse('2027-01-10T22:00:00Z')) return;
  var s = document.createElement('script'); s.src = '/festive.js?v=1'; s.defer = true; document.head.appendChild(s);
})();

/* Google Analytics loader (consent banner first, see /ga.js) */
(function(){if(window.__rcGAload)return;window.__rcGAload=1;var s=document.createElement('script');s.src='/ga.js';s.defer=true;document.head.appendChild(s);})();
