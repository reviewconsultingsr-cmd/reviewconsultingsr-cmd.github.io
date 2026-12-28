/* Review Consulting holiday look. Loaded by /chat.js.
   Switches itself off at the end of 10 January 2027 (Athens time). Safe to delete after that. */
(function () {
  if (window.__rcFestive) return; window.__rcFestive = 1;
  var now = Date.now();
  if (now >= Date.parse('2027-01-10T22:00:00Z')) return;
  var d = document, html = d.documentElement;
  var lang = (html.lang || 'en').slice(0, 2);
  var newYear = now >= Date.parse('2026-12-31T22:00:00Z');
  var T = {
    en: ['Merry Christmas and happy holidays!', 'Happy New Year 2027!', 'Stop the snow', 'Start the snow'],
    el: ['Καλά Χριστούγεννα και καλές γιορτές!', 'Καλή χρονιά! Ευτυχισμένο το 2027!', 'Σταμάτημα χιονιού', 'Έναρξη χιονιού'],
    es: ['¡Feliz Navidad y felices fiestas!', '¡Feliz Año Nuevo 2027!', 'Detener la nieve', 'Activar la nieve'],
    fr: ['Joyeux Noël et bonnes fêtes !', 'Bonne année 2027 !', 'Arrêter la neige', 'Relancer la neige'],
    ar: ['أطيب التمنيات بموسم أعياد سعيد', 'عام جديد سعيد 2027', 'إيقاف الثلج', 'تشغيل الثلج']
  };
  var t = T[lang] || T.en;
  var text = (newYear ? '✨ ' + t[1] : '🎄 ' + t[0]);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var home = /^\/((el|fr|ar)\/)?(index\.html)?$/.test(location.pathname);

  var css = d.createElement('style');
  css.textContent =
    '.rcx-g{position:absolute;left:0;right:0;top:100%;height:34px;overflow:hidden;pointer-events:none;direction:ltr}' +
    '.rcx-g svg{display:block;position:absolute;left:0;top:0}' +
    '.rcx-b{animation:rcx-tw 3.2s ease-in-out infinite}' +
    '.rcx-b:nth-of-type(3n+1){animation-delay:.8s}.rcx-b:nth-of-type(3n+2){animation-delay:1.7s}' +
    '@keyframes rcx-tw{0%,100%{opacity:1}50%{opacity:.45}}' +
    '.logo{position:relative}.rcx-hat{position:absolute!important;width:27px!important;height:22px!important;top:50%;margin-top:-31px;inset-inline-start:11px;transform:rotate(14deg);pointer-events:none}' +
    '[dir=rtl] .rcx-hat{transform:scaleX(-1) rotate(14deg)}' +
    '.rcx-t{color:#fff;font-weight:600;font-size:16px;margin-inline-end:auto;display:inline-flex;align-items:center;gap:10px}' +
    '.rcx-t button,.rcx-m button{font:inherit;font-size:14px;line-height:1;border:1px solid currentColor;background:none;color:inherit;border-radius:999px;width:30px;height:30px;padding:0;cursor:pointer;opacity:.85}' +
    '.rcx-m{display:none}' +
    '.rcx-s{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}' +
    '@media(max-width:760px){.rcx-t{display:none}.rcx-m{display:flex;align-items:center;gap:10px;color:#1C7A70;font-weight:600;font-size:15px;line-height:1.4;margin:0 0 14px}}' +
    '@media(prefers-reduced-motion:reduce){.rcx-b{animation:none}}' +
    '@media print{.rcx-g,.rcx-hat,.rcx-t,.rcx-m,.rcx-s{display:none!important}}';
  d.head.appendChild(css);

  /* string of lights under the header */
  var hd = d.querySelector('header.hd');
  if (hd) {
    var g = d.createElement('div'); g.className = 'rcx-g'; g.setAttribute('aria-hidden', 'true');
    hd.appendChild(g);
    var last = 0;
    var draw = function () {
      var w = hd.clientWidth; if (w === last) return; last = w;
      var C = ['#E5484D', '#FFD166', '#40C4B4', '#4C8DF6'], n = Math.max(3, Math.round(w / 170)), s = w / n;
      var p = 'M0 0', b = '';
      for (var i = 0; i < n; i++) {
        p += 'Q' + (i * s + s / 2) + ' 24 ' + ((i + 1) * s) + ' 0';
        for (var k = 0; k < 4; k++) {
          var u = (k + .5) / 4, x = i * s + u * s, y = 48 * u * (1 - u);
          b += '<g class="rcx-b"><rect x="' + (x - 2) + '" y="' + y + '" width="4" height="4" fill="#0E2038"/><ellipse cx="' + x + '" cy="' + (y + 9) + '" rx="4.2" ry="6" fill="' + C[(i * 4 + k) % 4] + '"/></g>';
        }
      }
      g.innerHTML = '<svg width="' + w + '" height="34"><path d="' + p + '" fill="none" stroke="#0E2038" stroke-width="1.6"/>' + b + '</svg>';
    };
    draw(); addEventListener('resize', draw);
    var logo = hd.querySelector('.logo');
    if (logo) logo.insertAdjacentHTML('beforeend', '<svg class="rcx-hat" viewBox="0 0 54 44" aria-hidden="true"><path d="M7 34C10 14 24 4 38 9c6 2 9 8 10 15-5-4-8-5-10-4l6 14z" fill="#E5484D"/><rect x="3" y="31" width="44" height="10" rx="5" fill="#fff" stroke="#C9D3DF" stroke-width="1.5"/><circle cx="48" cy="26" r="5.5" fill="#fff" stroke="#C9D3DF" stroke-width="1.5"/></svg>');
  }

  /* greeting: top bar on wide screens, above the headline on phones (home pages) */
  var spots = [], bar = d.querySelector('.pbar-in'), hero = home && d.querySelector('.hero-t');
  function greet(tag, cls, parent) {
    var e = d.createElement(tag), s = d.createElement('span');
    e.className = cls; s.textContent = text; e.appendChild(s);
    parent.insertBefore(e, parent.firstChild); spots.push(e);
  }
  if (bar) greet('span', 'rcx-t', bar);
  if (hero) greet('div', 'rcx-m', hero);

  /* light snow, home pages only, with an off switch */
  if (!home || still) return;
  var cv = d.createElement('canvas'), c = cv.getContext('2d'); if (!c) return;
  cv.className = 'rcx-s'; cv.setAttribute('aria-hidden', 'true'); d.body.appendChild(cv);
  var W, H, F = [], on = true, raf = 0, prev = 0;
  try { on = localStorage.getItem('rc_snow') !== 'off'; } catch (e) {}
  function size() {
    var r = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
    var n = W < 760 ? 16 : 38;
    while (F.length < n) F.push({ x: Math.random(), y: Math.random() * H, r: 1.6 + Math.random() * 2.6, v: 16 + Math.random() * 24, p: Math.random() * 6 });
    F.length = n;
  }
  function step(ts) {
    var dt = Math.min(.05, (ts - prev) / 1000 || 0); prev = ts;
    c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(150,182,214,.6)';
    for (var i = 0; i < F.length; i++) {
      var f = F[i]; f.y += f.v * dt; f.p += dt * .7; if (f.y > H + 6) { f.y = -6; f.x = Math.random(); }
      c.beginPath(); c.arc(f.x * W + Math.sin(f.p) * 14, f.y, f.r, 0, 7); c.fill();
    }
    raf = requestAnimationFrame(step);
  }
  function run() { cancelAnimationFrame(raf); raf = 0; if (on && !d.hidden) { prev = performance.now(); raf = requestAnimationFrame(step); } else if (!on) c.clearRect(0, 0, W, H); }
  var B = spots.map(function (e) {
    var b = d.createElement('button'); b.type = 'button';
    b.addEventListener('click', function () { on = !on; try { localStorage.setItem('rc_snow', on ? 'on' : 'off'); } catch (x) {} label(); run(); });
    e.appendChild(b); return b;
  });
  function label() { B.forEach(function (b) { b.textContent = on ? '❄' : '▶'; b.title = on ? t[2] : t[3]; b.setAttribute('aria-label', b.title); }); }
  size(); label(); run();
  addEventListener('resize', size); d.addEventListener('visibilitychange', run);
})();
