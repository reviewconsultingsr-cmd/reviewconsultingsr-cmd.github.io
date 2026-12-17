/* Review Consulting chat.
   1. Nothing from Brevo loads until a visitor clicks the button.
   2. Before the chat opens, the visitor gives email + mobile (required) and two optional consents.
   3. The details go to the Brevo list "Website chat leads", then the Brevo chat opens with them attached. */
(function () {
  if (window.__rcChat) return; window.__rcChat = 1;
  var FORM = 'https://0d967963.sibforms.com/serve/MUIFAB591yXOQ4coFfhjSQkulGxVq3YNSVPphow4BnUrh_YNGp3DtudgyBWk3VUMmjWaDTUiYqStuwRu3spf8eO43_zuyoL-E01klX6atKMXxWLBCj5HLxalNSl6-adMNCR1hbOMyFgSKaVuxLivxGYuPMsJUalxW2fBFieRVZDMGxtW9NBWPQgdmcZeQFUxQzroapOsmrCbpqsGPA==';
  var CHAT_ID = '6af8878aa483df622900cc9a';
  var KEY = 'rc_chat_lead';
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
  var defCode = { el: '+30', fr: '+33', ar: '+966' }[lang] || '';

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
    w.BrevoConversationsSetup = { language: lang === 'fr' ? 'fr' : 'en' };
    w[c] = w[c] || function () { (w[c].q = w[c].q || []).push(arguments); };
    if (lead) {
      w[c]('updateIntegrationData', {
        email: lead.email, firstName: lead.name || undefined, phone: lead.phone,
        notes: 'Newsletter consent: ' + (lead.nl ? 'yes' : 'no') + ' | SMS/WhatsApp consent: ' + (lead.sms ? 'yes' : 'no') + ' | Page: ' + location.pathname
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
      try { localStorage.setItem(KEY, JSON.stringify(lead)); } catch (e) {}
      box.remove(); b.style.display = '';
      openChat(lead);
    });
  }

  b.addEventListener('click', function () {
    var lead = saved();
    if (lead && lead.name && lead.email && lead.phone) openChat(lead); else showForm();
  });
  (document.body || html).appendChild(b);
})();
