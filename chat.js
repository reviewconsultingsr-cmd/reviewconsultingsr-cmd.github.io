/* Review Consulting chat: loads the Brevo chat only when a visitor clicks the button (no third-party code or cookies before that). */
(function () {
  if (window.__rcChat) return; window.__rcChat = 1;
  var lang = (document.documentElement.lang || 'en').slice(0, 2);
  var t = {
    en: 'Chat with us',
    el: 'Συνομιλία',
    fr: 'Discuter avec nous',
    ar: 'تحدث معنا'
  }[lang] || 'Chat with us';
  var rtl = document.documentElement.dir === 'rtl';
  var css = '#rc-chat{position:fixed;bottom:20px;' + (rtl ? 'left' : 'right') + ':20px;z-index:2147483000;display:flex;align-items:center;gap:8px;' +
    'background:#1C7A70;color:#fff;border:0;border-radius:28px;padding:12px 18px;font:600 15px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;' +
    'box-shadow:0 4px 14px rgba(14,32,56,.25);cursor:pointer}#rc-chat:hover{background:#155f57}#rc-chat:focus-visible{outline:3px solid #0E2038;outline-offset:2px}' +
    '#rc-chat svg{width:20px;height:20px;flex:none}#rc-chat[aria-busy=true]{opacity:.7;cursor:wait}@media print{#rc-chat{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var b = document.createElement('button');
  b.id = 'rc-chat'; b.type = 'button';
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span></span>';
  b.lastChild.textContent = t;
  b.addEventListener('click', function () {
    b.setAttribute('aria-busy', 'true');
    var d = document, w = window, c = 'BrevoConversations';
    w.BrevoConversationsID = '6af8878aa483df622900cc9a';
    w.BrevoConversationsSetup = { language: lang === 'fr' ? 'fr' : 'en' };
    w[c] = w[c] || function () { (w[c].q = w[c].q || []).push(arguments); };
    w[c]('openChat', true);
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://widget.brevo-conversations.com/brevo-conversations.js';
    s.onload = function () { b.remove(); };
    s.onerror = function () { b.removeAttribute('aria-busy'); };
    d.head.appendChild(s);
  });
  (document.body || document.documentElement).appendChild(b);
})();
