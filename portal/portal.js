/* Review Consulting client portal (Firebase Auth + Cloud Firestore, no-cost Spark plan) */
const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
const ADMIN = 'reviewconsultingsr@gmail.com';
const LANGS = ['en', 'el', 'es', 'fr', 'tr', 'ar'];
const LNAME = { en: 'EN', el: 'ΕΛ', es: 'ES', fr: 'FR', tr: 'TR', ar: 'عربي' };
const $ = (id) => document.getElementById(id);
const ALL = window.RCP_T;

/* ---------- language ---------- */
function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('rcLang'); if (LANGS.includes(s)) return s; } catch (e) {}
  const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return LANGS.includes(n) ? n : 'en';
}
let L = pickLang();
const T = (k) => (ALL[L] && ALL[L][k] !== undefined ? ALL[L][k] : ALL.en[k]);

function applyLang() {
  document.documentElement.lang = L;
  document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';
  document.title = T('title') + ' | Review Consulting';
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T(el.dataset.t); });
  $('lang').innerHTML = LANGS.map((l) => `<button type="button" data-l="${l}" class="${l === L ? 'on' : ''}" lang="${l}">${LNAME[l]}</button>`).join('');
  $('out').textContent = T('logout');
  $('m-t').placeholder = T('msgPh');
  $('m-l').placeholder = T('linkPh');
  $('cfg-t').textContent = T('notConfigured');
  setAuthMode(authMode);
  renderPrivacy();
  if (state.user) { renderSide(); renderChannel(); }
  if (curView === 'verify' && state.user) $('v-txt').textContent = T('verify').replace('{e}', state.user.email || '');
}
$('lang').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-l]'); if (!b) return;
  L = b.dataset.l; try { localStorage.setItem('rcLang', L); } catch (er) {}
  applyLang();
});

/* ---------- helpers ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch (e) { return null; } };
const tms = (ts) => (ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0);
const fmt = (ts) => { const ms = tms(ts); if (!ms) return ''; return new Date(ms).toLocaleString(L === 'ar' ? 'ar' : L, { dateStyle: 'medium', timeStyle: 'short' }); };
const say = (id, text, ok) => { const el = $(id); el.textContent = text || ''; el.className = 'msg ' + (text ? (ok ? 'ok' : 'err') : ''); };
const parseEmails = (s) => [...new Set(String(s || '').split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)))];

let curView = 'loading', prevView = 'auth';
function show(v) {
  ['loading', 'config', 'auth', 'verify', 'app', 'priv'].forEach((x) => $('v-' + x).classList.toggle('hide', x !== v));
  if (v !== 'priv') prevView = v;
  curView = v;
}

/* ---------- privacy ---------- */
function renderPrivacy() {
  $('p-body').innerHTML = T('privacy').map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('');
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-priv]')) { e.preventDefault(); show('priv'); window.scrollTo(0, 0); }
});
$('p-back').addEventListener('click', () => show(prevView));

/* ---------- state ---------- */
const state = { user: null, admin: false, clients: [], cur: null, msgs: [], unsubList: null, unsubMsgs: null };
let authMode = 'signin';
function setAuthMode(m) {
  authMode = m;
  $('a-go').textContent = T(m === 'signin' ? 'signin' : 'signup');
  $('a-sw').textContent = T(m === 'signin' ? 'toSignup' : 'toSignin');
  $('a-c-w').classList.toggle('hide', m === 'signin');
  $('a-p').autocomplete = m === 'signin' ? 'current-password' : 'new-password';
}

applyLang();

/* ---------- start ---------- */
const cfg = window.RC_FB;
if (!cfg || !cfg.apiKey) {
  show('config');
} else {
  start(cfg).catch((e) => { console.error(e); show('config'); $('cfg-t').textContent = T('err'); });
}

async function start(cfg) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')
  ]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  auth.languageCode = L;
  const db = F.getFirestore(app);

  const errText = (e) => {
    const c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return T('errPass');
    if (/email-already-in-use/.test(c)) return T('errExists');
    if (/weak-password/.test(c)) return T('errWeak');
    if (/invalid-email|missing-email/.test(c)) return T('errEmail');
    if (/popup-closed|cancelled-popup/.test(c)) return '';
    return T('err');
  };

  /* auth UI */
  $('a-sw').addEventListener('click', () => { setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); say('a-msg', ''); });
  $('g').addEventListener('click', async () => {
    say('a-msg', '');
    try { auth.languageCode = L; await A.signInWithPopup(auth, new A.GoogleAuthProvider()); } catch (e) { say('a-msg', errText(e)); }
  });
  $('f-auth').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('a-msg', '');
    const em = $('a-e').value.trim(), pw = $('a-p').value;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say('a-msg', T('errEmail'));
    if (pw.length < 8) return say('a-msg', T('errWeak'));
    $('a-go').disabled = true;
    try {
      auth.languageCode = L;
      if (authMode === 'signin') await A.signInWithEmailAndPassword(auth, em, pw);
      else {
        if (!$('a-c').checked) { $('a-go').disabled = false; return say('a-msg', T('needConsent')); }
        const cr = await A.createUserWithEmailAndPassword(auth, em, pw);
        try { await A.sendEmailVerification(cr.user); } catch (e) { console.warn(e); }
      }
    } catch (e) { say('a-msg', errText(e)); }
    $('a-go').disabled = false;
  });
  $('a-fg').addEventListener('click', async () => {
    const em = $('a-e').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say('a-msg', T('errEmail'));
    try { auth.languageCode = L; await A.sendPasswordResetEmail(auth, em); say('a-msg', T('resetSent'), true); }
    catch (e) { say('a-msg', /user-not-found/.test(e.code || '') ? T('resetSent') : errText(e), /user-not-found/.test(e.code || '')); }
  });
  $('v-ok').addEventListener('click', async () => {
    try { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); } catch (e) {}
    if (auth.currentUser && auth.currentUser.emailVerified) enter(auth.currentUser); else say('v-msg', T('notVerified'));
  });
  $('v-re').addEventListener('click', async () => {
    try { auth.languageCode = L; await A.sendEmailVerification(auth.currentUser); say('v-msg', T('resent'), true); } catch (e) { say('v-msg', T('err')); }
  });
  $('out').addEventListener('click', () => A.signOut(auth));

  A.onAuthStateChanged(auth, (u) => {
    stopListeners();
    state.user = u; state.clients = []; state.cur = null; state.msgs = [];
    $('who').classList.toggle('hide', !u);
    $('who-e').textContent = u ? (u.email || '') : '';
    if (!u) { show('auth'); return; }
    if (!u.emailVerified) { $('v-txt').textContent = T('verify').replace('{e}', u.email || ''); say('v-msg', ''); show('verify'); return; }
    enter(u);
  });

  function stopListeners() {
    if (state.unsubList) { state.unsubList(); state.unsubList = null; }
    if (state.unsubMsgs) { state.unsubMsgs(); state.unsubMsgs = null; }
  }

  /* ---------- app ---------- */
  function enter(u) {
    state.user = u;
    state.admin = (u.email || '').toLowerCase() === ADMIN && u.emailVerified;
    $('newc').classList.toggle('hide', !state.admin);
    $('f-adm').classList.toggle('hide', !state.admin);
    show('app');
    const col = F.collection(db, 'clients');
    const q = state.admin ? F.query(col, F.orderBy('createdAt', 'desc'))
      : F.query(col, F.where('emails', 'array-contains', (u.email || '').toLowerCase()));
    if (state.unsubList) state.unsubList();
    state.unsubList = F.onSnapshot(q, (snap) => {
      state.clients = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      state.clients.sort((a, b) => Math.max(tms(b.lastClientAt), tms(b.lastAdminAt), tms(b.createdAt)) - Math.max(tms(a.lastClientAt), tms(a.lastAdminAt), tms(a.createdAt)));
      if (!state.cur && state.clients.length && (!state.admin || state.clients.length === 1)) openClient(state.clients[0].id);
      else if (state.cur && !state.clients.find((c) => c.id === state.cur)) { state.cur = null; }
      renderSide(); renderChannel();
    }, (e) => { console.error(e); say('m-msg', T('err')); renderSide(); renderChannel(); });
  }

  function unread(c) {
    return state.admin ? tms(c.lastClientAt) > tms(c.adminSeenAt) : tms(c.lastAdminAt) > tms(c.clientSeenAt);
  }

  window.__rcRenderSide = function () {
    $('side-h').textContent = T(state.admin ? 'clients' : 'projects');
    const hideSide = !state.admin && state.clients.length <= 1;
    $('side').classList.toggle('hide', hideSide);
    $('main').querySelector('.grid').style.gridTemplateColumns = hideSide ? '1fr' : '';
    $('clist').innerHTML = state.clients.length
      ? state.clients.map((c) => `<li><button type="button" data-c="${esc(c.id)}" class="${c.id === state.cur ? 'on' : ''}">${esc(c.name || c.title || '')}${unread(c) && c.id !== state.cur ? `<span class="badge">${esc(T('newMark'))}</span>` : ''}<small>${esc(state.admin ? (c.emails || []).join(', ') : (T('stages')[c.stage || 0] || ''))}</small></button></li>`).join('')
      : `<li style="padding:10px 18px" class="muted">${esc(state.admin ? T('noClients') : '')}</li>`;
  };
  $('clist').addEventListener('click', (e) => { const b = e.target.closest('button[data-c]'); if (b) openClient(b.dataset.c); });

  function openClient(id) {
    state.cur = id; state.msgs = [];
    if (state.unsubMsgs) state.unsubMsgs();
    const q = F.query(F.collection(db, 'clients', id, 'msgs'), F.orderBy('at', 'asc'), F.limitToLast(300));
    state.unsubMsgs = F.onSnapshot(q, (snap) => {
      state.msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderChannel(); markSeen();
    }, (e) => { console.error(e); say('m-msg', T('err')); });
    renderSide(); renderChannel(); markSeen();
  }

  let seenTimer = null;
  function markSeen() {
    clearTimeout(seenTimer);
    seenTimer = setTimeout(() => {
      const c = state.clients.find((x) => x.id === state.cur); if (!c || !unread(c) || document.hidden) return;
      F.updateDoc(F.doc(db, 'clients', c.id), state.admin ? { adminSeenAt: F.serverTimestamp() } : { clientSeenAt: F.serverTimestamp() }).catch((e) => console.warn(e));
    }, 800);
  }
  document.addEventListener('visibilitychange', markSeen);

  window.__rcRenderChannel = function () {
    const c = state.clients.find((x) => x.id === state.cur);
    $('ch').classList.toggle('hide', !c);
    $('ch-empty').classList.toggle('hide', !!c);
    if (!c) { $('ch-empty').textContent = state.admin ? (state.clients.length ? T('allClients') : T('noClients')) : T('noAccess'); return; }
    $('ch-title').textContent = c.title || c.name || '';
    $('ch-sub').textContent = c.title ? (c.name || '') : '';
    const st = T('stages'), cur = Math.min(Math.max(c.stage || 0, 0), st.length - 1);
    $('steps').innerHTML = st.map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'cur' : ''}">${esc(s)}</li>`).join('');
    if (state.admin) {
      const sel = $('ad-s');
      sel.innerHTML = st.map((s, i) => `<option value="${i}">${i + 1}. ${esc(s)}</option>`).join('');
      sel.value = String(cur);
      if (document.activeElement !== $('ad-e')) $('ad-e').value = (c.emails || []).join(', ');
    }
    const me = state.admin ? 'admin' : 'client';
    $('feed').innerHTML = state.msgs.length ? state.msgs.map((m) => {
      const mine = m.by === me;
      const who = mine ? T('you') : m.by === 'admin' ? T('rc') : (c.name || T('client'));
      const url = m.link ? safeUrl(m.link) : null;
      return `<li class="${mine ? 'mine' : ''}"><div class="m">${esc(who)}${state.admin && m.by === 'client' && m.email ? ' · ' + esc(m.email) : ''} · ${esc(fmt(m.at))}</div>`
        + (m.text ? `<div class="t">${esc(m.text)}</div>` : '')
        + (url ? `<div class="l"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow">${esc(m.linkLabel || T('openLink'))}</a></div>` : '')
        + '</li>';
    }).join('') : `<li class="muted" style="border:0;background:none">${esc(T('empty'))}</li>`;
  };

  /* send message */
  $('f-msg').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('m-msg', '');
    const c = state.clients.find((x) => x.id === state.cur); if (!c) return;
    const text = $('m-t').value.trim(), raw = $('m-l').value.trim(), label = $('m-ll').value.trim();
    if (!text && !raw) return;
    if (text.length > 5000) return say('m-msg', T('tooLong'));
    let link = '';
    if (raw) { link = safeUrl(raw); if (!link) return say('m-msg', T('badLink')); }
    const by = state.admin ? 'admin' : 'client';
    $('m-go').disabled = true;
    try {
      await F.addDoc(F.collection(db, 'clients', c.id, 'msgs'), {
        text, link, linkLabel: link ? label.slice(0, 200) : '', by,
        uid: state.user.uid, email: (state.user.email || '').toLowerCase(), at: F.serverTimestamp()
      });
      await F.updateDoc(F.doc(db, 'clients', c.id), by === 'admin'
        ? { lastAdminAt: F.serverTimestamp(), adminSeenAt: F.serverTimestamp() }
        : { lastClientAt: F.serverTimestamp(), clientSeenAt: F.serverTimestamp() });
      $('m-t').value = ''; $('m-l').value = ''; $('m-ll').value = '';
    } catch (e) { console.error(e); say('m-msg', T('err')); }
    $('m-go').disabled = false;
  });

  /* admin: create client */
  $('f-new').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('n-msg', '');
    if (!state.admin) return;
    const name = $('n-n').value.trim(), title = $('n-t').value.trim(), emails = parseEmails($('n-e').value);
    if (!name || !emails.length) return say('n-msg', T('errEmail'));
    try {
      const ref = await F.addDoc(F.collection(db, 'clients'), {
        name, title, emails, stage: 0, createdAt: F.serverTimestamp(), adminSeenAt: F.serverTimestamp()
      });
      $('f-new').reset(); $('newc').open = false; say('n-msg', '');
      openClient(ref.id);
    } catch (e) { console.error(e); say('n-msg', T('err')); }
  });

  /* admin: stage + emails */
  $('f-adm').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('ad-msg', '');
    const c = state.clients.find((x) => x.id === state.cur); if (!c || !state.admin) return;
    const emails = parseEmails($('ad-e').value);
    if (!emails.length) return say('ad-msg', T('errEmail'));
    try {
      await F.updateDoc(F.doc(db, 'clients', c.id), { stage: Number($('ad-s').value) || 0, emails });
      say('ad-msg', T('saved'), true);
    } catch (e) { console.error(e); say('ad-msg', T('err')); }
  });
}

function renderSide() { if (window.__rcRenderSide) window.__rcRenderSide(); }
function renderChannel() { if (window.__rcRenderChannel) window.__rcRenderChannel(); }
