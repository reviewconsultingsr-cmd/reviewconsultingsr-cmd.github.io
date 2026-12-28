/* Review Consulting: Google Analytics 4 with cookie consent (GDPR).
   Nothing is loaded and nothing is counted until the visitor clicks Accept. */
(function () {
  var GA_ID = 'G-33D8VBY7FN';
  var KEY = 'rc_consent';
  if (!/^G-[A-Z0-9]{6,}$/.test(GA_ID)) return;

  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function loadGA() {
    if (window.__rcGA) return; window.__rcGA = true;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }

  /* Count every download click (gift, templates, datasets), with the file name. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !window.gtag) return;
    var href = a.getAttribute('href');
    if (a.hasAttribute('download') || /\.(pdf|docx?|xlsx?|csv|sav|sps|zip|ics|r)(\?|$)/i.test(href)) {
      gtag('event', 'file_download', {
        file_name: href.split('/').pop().split('?')[0],
        link_url: a.href,
        page_path: location.pathname
      });
    }
  }, true);

  /* Count real use of a free tool: the first button press or input on a /tools/ page. */
  if (location.pathname.indexOf('/tools/') !== -1 || /\/(outils|ergaleia|adawat)\//.test(location.pathname)) {
    var used = false;
    var mark = function () {
      if (used || !window.gtag) return; used = true;
      gtag('event', 'tool_use', { tool: location.pathname.replace(/\/+$/, '').split('/').pop() });
    };
    document.addEventListener('input', mark, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button')) mark(); }, true);
  }

  var choice = read();
  if (choice === 'yes') { loadGA(); return; }
  if (choice === 'no') return;

  var lang = (document.documentElement.lang || 'en').slice(0, 2);
  var T = {
    en: ['We use cookies from Google Analytics only to count visits and downloads, so we can improve the free tools. Nothing is counted unless you accept.', 'Accept', 'Decline'],
    el: ['Χρησιμοποιούμε cookies του Google Analytics μόνο για να μετράμε επισκέψεις και λήψεις, ώστε να βελτιώνουμε τα δωρεάν εργαλεία. Δεν μετράμε τίποτα αν δεν το αποδεχτείτε.', 'Αποδοχή', 'Απόρριψη'],
    es: ['Usamos cookies de Google Analytics solo para contar visitas y descargas y así mejorar las herramientas gratuitas. No se cuenta nada sin tu consentimiento.', 'Aceptar', 'Rechazar'],
    fr: ['Nous utilisons des cookies Google Analytics uniquement pour compter les visites et les téléchargements, afin d’améliorer les outils gratuits. Rien n’est compté sans votre accord.', 'Accepter', 'Refuser'],
    ar: ['نستخدم ملفات تعريف الارتباط من Google Analytics فقط لعدّ الزيارات والتنزيلات لتحسين الأدوات المجانية. لا يتم عدّ أي شيء إلا بموافقتك.', 'موافق', 'رفض']
  }[lang] || null;
  T = T || ['We use cookies from Google Analytics only to count visits and downloads, so we can improve the free tools. Nothing is counted unless you accept.', 'Accept', 'Decline'];

  function banner() {
    var d = document.createElement('div');
    d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Cookies');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:720px;margin:0 auto;background:#0E2038;color:#fff;border-radius:10px;padding:14px 16px;box-shadow:0 8px 30px rgba(0,0,0,.3);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
    if (lang === 'ar') d.dir = 'rtl';
    var p = document.createElement('p'); p.style.cssText = 'margin:0;flex:1 1 320px'; p.textContent = T[0];
    var b1 = document.createElement('button'); b1.type = 'button'; b1.textContent = T[1];
    b1.style.cssText = 'background:#40C4B4;color:#0E2038;border:0;border-radius:6px;padding:9px 16px;font-weight:700;cursor:pointer';
    var b2 = document.createElement('button'); b2.type = 'button'; b2.textContent = T[2];
    b2.style.cssText = 'background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:6px;padding:9px 16px;cursor:pointer';
    b1.onclick = function () { store('yes'); d.remove(); loadGA(); };
    b2.onclick = function () { store('no'); d.remove(); };
    d.appendChild(p); d.appendChild(b1); d.appendChild(b2);
    document.body.appendChild(d);
  }
  if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
})();
