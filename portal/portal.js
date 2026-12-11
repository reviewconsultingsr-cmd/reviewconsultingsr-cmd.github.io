/* Review Consulting client portal (Firebase Auth + Cloud Firestore, no-cost Spark plan) */
const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
const ADMIN = 'reviewconsultingsr@gmail.com';
const NOTIFY = 'https://script.google.com/macros/s/AKfycbyS2VUB3LV9w6w1fUVrwNCHb0rOuppLYg5mIIjm5AsWTMSnztZBIRYUmbmHDxB67LPemw/exec'; /* Google Apps Script: short email notice to the other side */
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
  document.querySelectorAll('a[data-t="guideLink"]').forEach((el) => { el.href = '/portal/guide/?lang=' + L; });
  $('lang').innerHTML = LANGS.map((l) => `<button type="button" data-l="${l}" class="${l === L ? 'on' : ''}" lang="${l}">${LNAME[l]}</button>`).join('');
  $('out').textContent = T('logout');
  $('m-t').placeholder = T('msgPh');
  setPwBtn();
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

/* show / hide password */
function setPwBtn() { const v = $('a-p').type === 'text'; $('a-pt').textContent = T(v ? 'hide' : 'show'); $('a-pt').setAttribute('aria-pressed', String(v)); }
$('a-pt').addEventListener('click', () => { $('a-p').type = $('a-p').type === 'password' ? 'text' : 'password'; setPwBtn(); $('a-p').focus(); });
const fsize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');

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
const state = { user: null, admin: false, clients: [], cur: null, msgs: [], unsubList: null, unsubMsgs: null, flt: null, adCid: null, adDirty: false, mCid: null };
/* stages being worked on now: several can run in parallel (e.g. protocol and search) */
function activeOf(c, n) {
  const a = Array.isArray(c.active) ? [...new Set(c.active.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x < n))].sort((x, y) => x - y) : [];
  return a.length ? a : [Math.min(Math.max(c.stage || 0, 0), n - 1)];
}
const chk = (name, i, label, on) => `<label><input type="checkbox" name="${name}" value="${i}"${on ? ' checked' : ''}>${label}</label>`;
let authMode = 'signin';
function setAuthMode(m) {
  authMode = m;
  $('a-go').textContent = T(m === 'signin' ? 'signin' : 'signup');
  $('a-sw').textContent = T(m === 'signin' ? 'toSignup' : 'toSignin');
  $('a-c-w').classList.toggle('hide', m === 'signin');
  $('a-code-w').classList.toggle('hide', m === 'signin');
  $('a-p').autocomplete = m === 'signin' ? 'current-password' : 'new-password';
}

const normCode = (c) => { const s = String(c || '').toUpperCase(); const m = s.match(/[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}/); return m ? m[0] : s.replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(.{4})(.{4}).*$/, '$1-$2-$3'); };
const urlCode = new URLSearchParams(location.search).get('code');
if (urlCode) { authMode = 'signup'; $('a-code').value = normCode(urlCode); $('cl-code').value = normCode(urlCode); }
applyLang();

/* ---------- start ---------- */
const cfg = window.RC_FB;
if (!cfg || !cfg.apiKey) {
  show('config');
} else {
  start(cfg).catch((e) => { console.error(e); show('config'); $('cfg-t').textContent = T('err'); });
}

async function start(cfg) {
  /* auth first: the sign-in form can show before the (large) Firestore module has loaded */
  const fsMod = import(SDK + 'firebase-firestore.js');
  const [{ initializeApp }, A] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  auth.languageCode = L;
  let F = null, db = null;
  const fsReady = fsMod.then((m) => { F = m; db = F.getFirestore(app); });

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
  /* invite codes: one use, created by the admin for one client channel */
  let busy = false, unsubInv = null;
  state.invites = [];
  async function readInvite(code) {
    const c = normCode(code); if (c.length !== 14) return null;
    await fsReady;
    try {
      const snap = await F.getDoc(F.doc(db, 'invites', c));
      if (!snap.exists()) return null;
      const d = snap.data();
      if (d.used || tms(d.exp) < Date.now()) return null;
      return { code: c, cid: d.cid };
    } catch (e) { console.warn(e); return null; }
  }
  async function claim(inv, user) {
    await fsReady;
    const email = (user.email || '').toLowerCase();
    const b = F.writeBatch(db);
    b.update(F.doc(db, 'invites', inv.code), { used: true, usedBy: email, usedAt: F.serverTimestamp() });
    b.update(F.doc(db, 'clients', inv.cid), { emails: F.arrayUnion(email), joinCode: inv.code });
    await b.commit();
  }
  async function finish() { busy = false; handleUser(auth.currentUser); }

  $('g').addEventListener('click', async () => {
    say('a-msg', '');
    let inv = null;
    if (authMode === 'signup') {
      inv = await readInvite($('a-code').value);
      if (!inv) return say('a-msg', $('a-code').value.trim() ? T('badCode') : T('needCode'));
      if (!$('a-c').checked) return say('a-msg', T('needConsent'));
    }
    busy = true;
    try {
      auth.languageCode = L;
      const res = await A.signInWithPopup(auth, new A.GoogleAuthProvider());
      const isNew = !!(A.getAdditionalUserInfo(res) || {}).isNewUser;
      if (inv) {
        try { await claim(inv, res.user); }
        catch (e) { console.error(e); if (isNew) await A.deleteUser(res.user).catch(() => {}); await A.signOut(auth); say('a-msg', T('badCode') + ' [' + (e.code || 'claim') + ']'); }
      } else if (isNew && (res.user.email || '').toLowerCase() !== ADMIN) {
        /* no invite code: do not keep a new account */
        await A.deleteUser(res.user).catch(() => A.signOut(auth));
        say('a-msg', T('needCode'));
      }
    } catch (e) { say('a-msg', errText(e)); }
    finish();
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
        const inv = await readInvite($('a-code').value);
        if (!inv) { $('a-go').disabled = false; return say('a-msg', $('a-code').value.trim() ? T('badCode') : T('needCode')); }
        if (!$('a-c').checked) { $('a-go').disabled = false; return say('a-msg', T('needConsent')); }
        busy = true;
        const cr = await A.createUserWithEmailAndPassword(auth, em.toLowerCase(), pw);
        try { await claim(inv, cr.user); }
        catch (e) { console.error(e); await A.deleteUser(cr.user).catch(() => A.signOut(auth)); busy = false; $('a-go').disabled = false; return say('a-msg', T('badCode') + ' [' + (e.code || 'claim') + ']'); }
        try { await A.sendEmailVerification(cr.user); } catch (e) { console.warn(e); }
      }
    } catch (e) { say('a-msg', errText(e)); }
    $('a-go').disabled = false;
    if (busy) finish();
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

  A.onAuthStateChanged(auth, () => { if (!busy) handleUser(auth.currentUser); });
  function handleUser(u) {
    stopListeners();
    state.user = u; state.clients = []; state.cur = null; state.msgs = [];
    $('who').classList.toggle('hide', !u);
    $('who-e').textContent = u ? (u.email || '') : '';
    if (!u) { show('auth'); return; }
    if (!u.emailVerified) { $('v-txt').textContent = T('verify').replace('{e}', u.email || ''); say('v-msg', ''); show('verify'); return; }
    fsReady.then(() => enter(u)).catch((e) => { console.error(e); show('config'); $('cfg-t').textContent = T('err'); });
  }

  function stopListeners() {
    watchInvites(null);
    if (state.unsubList) { state.unsubList(); state.unsubList = null; }
    if (state.unsubMsgs) { state.unsubMsgs(); state.unsubMsgs = null; }
  }

  /* ---------- app ---------- */
  function enter(u) {
    state.user = u;
    state.admin = (u.email || '').toLowerCase() === ADMIN && u.emailVerified;
    $('newc').classList.toggle('hide', !state.admin);
    $('n-e').required = false;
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
      ? state.clients.map((c) => `<li><button type="button" data-c="${esc(c.id)}" class="${c.id === state.cur ? 'on' : ''}">${esc(c.name || c.title || '')}${unread(c) && c.id !== state.cur ? `<span class="badge">${esc(T('newMark'))}</span>` : ''}<small>${esc(state.admin ? (c.emails || []).join(', ') : (T('stages')[c.stage || 0] || ''))}</small></button>${state.admin ? `<button type="button" class="cx" data-x="${esc(c.id)}" title="${esc(T('delClient'))}" aria-label="${esc(T('delClient') + ': ' + (c.name || c.title || ''))}">&times;</button>` : ''}</li>`).join('')
      : `<li style="padding:10px 18px" class="muted">${esc(state.admin ? T('noClients') : '')}</li>`;
  };
  $('clist').addEventListener('click', (e) => {
    const x = e.target.closest('button[data-x]'); if (x) { delClient(x.dataset.x, x); return; }
    const b = e.target.closest('button[data-c]'); if (b) openClient(b.dataset.c);
  });

  function openClient(id) {
    state.cur = id; state.msgs = []; state.flt = null; state.adDirty = false;
    watchInvites(id);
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
    $('f-claim').classList.toggle('hide', !!c || state.admin);
    if (!c) { $('ch-empty').textContent = state.admin ? (state.clients.length ? T('allClients') : T('noClients')) : T('noAccess'); renderInvites(); return; }
    $('ch-title').textContent = c.title || c.name || '';
    $('ch-sub').textContent = c.title ? (c.name || '') : '';
    const st = T('stages'), act = activeOf(c, st.length), lo = act[0];
    $('steps').innerHTML = st.map((s, i) => `<li class="${act.includes(i) ? 'cur' : i < lo ? 'done' : ''}">${esc(s)}</li>`).join('');
    if (state.admin) {
      if (state.adCid !== c.id || !state.adDirty) {
        $('ad-s').innerHTML = st.map((s, i) => chk('ads', i, `${i + 1}. ${esc(s)}`, act.includes(i))).join('');
        state.adCid = c.id; state.adDirty = false;
      }
      if (document.activeElement !== $('ad-e')) $('ad-e').value = (c.emails || []).join(', ');
      if (state.mCid !== c.id) {
        $('m-stgl').innerHTML = st.map((s, i) => chk('mst', i, `${i + 1}. ${esc(s)}`, act.includes(i))).join('');
        state.mCid = c.id;
      }
    }
    $('m-stg').classList.toggle('hide', !state.admin);
    const used = [...new Set(state.msgs.flatMap((m) => (Array.isArray(m.stages) ? m.stages : [])))].filter((i) => i >= 0 && i < st.length).sort((x, y) => x - y);
    if (state.flt != null && !used.includes(state.flt)) state.flt = null;
    $('stf').classList.toggle('hide', !used.length);
    $('stf').innerHTML = used.length ? `<button type="button" data-flt="" class="${state.flt == null ? 'on' : ''}">${esc(T('all'))}</button>` + used.map((i) => `<button type="button" data-flt="${i}" class="${state.flt === i ? 'on' : ''}">${i + 1}. ${esc(st[i])}</button>`).join('') : '';
    const shown = state.flt == null ? state.msgs : state.msgs.filter((m) => Array.isArray(m.stages) && m.stages.includes(state.flt));
    const me = state.admin ? 'admin' : 'client';
    $('feed').innerHTML = shown.length ? shown.map((m) => {
      const mine = m.by === me;
      const who = mine ? T('you') : m.by === 'admin' ? T('rc') : (c.name || T('client'));
      const url = m.link ? safeUrl(m.link) : null;
      const tags = Array.isArray(m.stages) ? m.stages.filter((i) => i >= 0 && i < st.length) : [];
      return `<li class="${mine ? 'mine' : ''}"><div class="m">${esc(who)}${state.admin && m.by === 'client' && m.email ? ' · ' + esc(m.email) : ''} · ${esc(fmt(m.at))}</div>`
        + (tags.length ? `<div class="tags">${tags.map((i) => `<span class="tag">${i + 1}. ${esc(st[i])}</span>`).join('')}</div>` : '')
        + (m.text ? `<div class="t">${esc(m.text)}</div>` : '')
        + (url ? `<div class="l"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow">${esc(m.linkLabel || T('openLink'))}</a></div>` : '')
        + (m.file && m.file.id ? `<div class="f"><button type="button" data-f="${esc(m.id)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg><span>${esc(m.file.name || 'file')}</span><small>${esc(fsize(m.file.size || 0))}</small></button></div>` : '')
        + '</li>';
    }).join('') : `<li class="muted" style="border:0;background:none">${esc(T('empty'))}</li>`;
  };

  $('stf').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-flt]'); if (!b) return;
    state.flt = b.dataset.flt === '' ? null : Number(b.dataset.flt); renderChannel();
  });
  $('ad-s').addEventListener('change', () => { state.adDirty = true; });

  /* signed-in client activates an invite code */
  $('f-claim').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('cl-msg', '');
    const inv = await readInvite($('cl-code').value);
    if (!inv) return say('cl-msg', T('badCode'));
    try { await claim(inv, state.user); $('cl-code').value = ''; state.cur = null; enter(state.user); }
    catch (e) { console.error(e); say('cl-msg', T('badCode') + ' [' + (e.code || 'claim') + ']'); }
  });

  /* admin: invite codes */
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function genCode() {
    const r = new Uint32Array(12); crypto.getRandomValues(r);
    return normCode(Array.from(r, (x) => ABC[x % ABC.length]).join(''));
  }
  async function newInvite(cid) {
    const code = genCode();
    await F.setDoc(F.doc(db, 'invites', code), {
      cid, used: false, usedBy: '', exp: F.Timestamp.fromMillis(Date.now() + 30 * 864e5), createdAt: F.serverTimestamp()
    });
    return code;
  }
  function watchInvites(cid) {
    if (unsubInv) { unsubInv(); unsubInv = null; }
    state.invites = [];
    if (!state.admin || !cid) return;
    unsubInv = F.onSnapshot(F.query(F.collection(db, 'invites'), F.where('cid', '==', cid)), (snap) => {
      state.invites = snap.docs.map((d) => ({ code: d.id, ...d.data() })).sort((a, b) => tms(b.createdAt) - tms(a.createdAt));
      renderInvites();
    }, (e) => console.error(e));
  }
  function inviteText(inv) {
    const d = new Date(tms(inv.exp)).toLocaleDateString(L === 'ar' ? 'ar' : L, { dateStyle: 'long' });
    return T('inviteMsg').replace('{l}', 'https://reviewconsulting.eu/portal/?code=' + inv.code + '&lang=' + L).replace('{c}', inv.code).replace('{d}', d).replace('{g}', 'https://reviewconsulting.eu/portal/guide/?lang=' + L);
  }
  function renderInvites() {
    $('inv').classList.toggle('hide', !state.admin || !state.cur);
    $('inv-list').innerHTML = state.invites.map((v) => {
      const st = v.used ? T('codeUsed') + ' ' + (v.usedBy || '') : tms(v.exp) < Date.now() ? T('codeExpired') : T('codeOpen');
      const live = !v.used && tms(v.exp) >= Date.now();
      return `<li><code>${esc(v.code)}</code><span class="muted">${esc(st)}</span>${live ? `<button class="lnk" type="button" data-copy="${esc(v.code)}">${esc(T('copy'))}</button>` : ''}${!v.used ? `<button class="lnk del" type="button" data-del="${esc(v.code)}">${esc(T('delCode'))}</button>` : ''}</li>`;
    }).join('');
  }
  $('inv-new').addEventListener('click', async () => {
    if (!state.admin || !state.cur) return;
    try { await newInvite(state.cur); } catch (e) { console.error(e); say('ad-msg', T('err')); }
  });
  $('inv-list').addEventListener('click', async (e) => {
    const d = e.target.closest('[data-del]');
    if (d) {
      if (!state.admin || !window.confirm(T('delCodeQ').replace('{c}', d.dataset.del))) return;
      try { await F.deleteDoc(F.doc(db, 'invites', d.dataset.del)); } catch (er) { console.error(er); say('ad-msg', T('err')); }
      return;
    }
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const inv = state.invites.find((v) => v.code === b.dataset.copy); if (!inv) return;
    try { await navigator.clipboard.writeText(inviteText(inv)); b.textContent = T('copied'); }
    catch (er) { window.prompt(T('copy'), inviteText(inv)); }
  });
  window.__rcRenderInvites = renderInvites;

  /* files: stored in Firestore in chunks of 700 KB (no-cost plan, no Cloud Storage) */
  const CH = 700 * 1024, MAXF = 15 * 1024 * 1024;
  let picks = [];
  function setPick(fs) {
    picks = fs ? Array.from(fs) : [];
    $('m-fn').textContent = picks.length === 1 ? picks[0].name + ' (' + fsize(picks[0].size) + ')'
      : picks.length ? T('nFiles').replace('{n}', picks.length) + ': ' + picks.map((f) => f.name).join(', ') : '';
    $('m-fx').classList.toggle('hide', !picks.length);
    if (!picks.length) $('m-f').value = '';
  }
  $('m-f').addEventListener('change', () => {
    const fs = Array.from($('m-f').files || []); say('m-msg', '');
    if (fs.some((f) => f.size > MAXF)) { setPick(null); return say('m-msg', T('fileTooBig')); }
    setPick(fs);
  });
  $('m-fx').addEventListener('click', () => setPick(null));
  function bar(p) { $('m-bar').classList.toggle('hide', p == null); $('m-bari').style.width = Math.round((p || 0) * 100) + '%'; }

  async function uploadFile(cid, file, by) {
    const fref = F.doc(F.collection(db, 'clients', cid, 'files'));
    const n = Math.max(1, Math.ceil(file.size / CH));
    const meta = { name: file.name.slice(0, 200), size: file.size, type: (file.type || 'application/octet-stream').slice(0, 100) };
    await F.setDoc(fref, { ...meta, n, by, uid: state.user.uid, email: (state.user.email || '').toLowerCase(), at: F.serverTimestamp() });
    for (let i = 0; i < n; i++) {
      const buf = new Uint8Array(await file.slice(i * CH, (i + 1) * CH).arrayBuffer());
      await F.setDoc(F.doc(db, 'clients', cid, 'files', fref.id, 'parts', String(i).padStart(3, '0')), { i, d: F.Bytes.fromUint8Array(buf) });
      bar((i + 1) / n); say('m-msg', T('uploading').replace('{p}', Math.round(((i + 1) / n) * 100)), true);
    }
    return { id: fref.id, ...meta };
  }

  $('feed').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-f]'); if (!b || b.disabled) return;
    const m = state.msgs.find((x) => x.id === b.dataset.f); if (!m || !m.file) return;
    const lab = b.querySelector('small'), old = lab.textContent;
    b.disabled = true; lab.textContent = T('preparing');
    try {
      const snap = await F.getDocs(F.query(F.collection(db, 'clients', state.cur, 'files', m.file.id, 'parts'), F.orderBy('i', 'asc')));
      const blob = new Blob(snap.docs.map((d) => d.data().d.toUint8Array()), { type: m.file.type || 'application/octet-stream' });
      if (!snap.size || blob.size !== m.file.size) throw new Error('incomplete');
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = m.file.name || 'file';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch (er) { console.error(er); say('m-msg', T('fileErr')); }
    lab.textContent = old; b.disabled = false;
  });

  /* send message */
  $('f-msg').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('m-msg', '');
    const c = state.clients.find((x) => x.id === state.cur); if (!c) return;
    const text = $('m-t').value.trim();
    if (!text && !picks.length) return;
    if (text.length > 5000) return say('m-msg', T('tooLong'));
    if (picks.some((f) => f.size > MAXF)) return say('m-msg', T('fileTooBig'));
    const by = state.admin ? 'admin' : 'client';
    const stages = state.admin ? Array.from(document.querySelectorAll('#m-stgl input:checked')).map((x) => Number(x.value)) : [];
    $('m-go').disabled = true; $('m-f').disabled = true;
    try {
      const base = { link: '', linkLabel: '', by, uid: state.user.uid, email: (state.user.email || '').toLowerCase() };
      const jobs = picks.length ? picks : [null];
      for (let k = 0; k < jobs.length; k++) {
        const msg = { ...base, text: k === 0 ? text : '', at: F.serverTimestamp() };
        if (jobs[k]) { bar(0); msg.file = await uploadFile(c.id, jobs[k], by); }
        const ref = await F.addDoc(F.collection(db, 'clients', c.id, 'msgs'), msg);
        if (stages.length) await F.updateDoc(ref, { stages });
      }
      await F.updateDoc(F.doc(db, 'clients', c.id), by === 'admin'
        ? { lastAdminAt: F.serverTimestamp(), adminSeenAt: F.serverTimestamp() }
        : { lastClientAt: F.serverTimestamp(), clientSeenAt: F.serverTimestamp() });
      $('m-t').value = ''; setPick(null); say('m-msg', '');
      notify(c.id);
    } catch (e) { console.error(e); say('m-msg', T('err')); }
    bar(null); $('m-go').disabled = false; $('m-f').disabled = false;
  });

  async function notify(cid) {
    try {
      if (!/^https:\/\/script\.google\.com\//.test(NOTIFY)) return;
      const t = await state.user.getIdToken();
      await fetch(NOTIFY, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t, cid, lang: L }) });
    } catch (e) { console.warn(e); }
  }

  /* admin: delete client with messages, files and invite codes */
  async function delAll(docs) {
    for (let i = 0; i < docs.length; i += 400) {
      const b = F.writeBatch(db); docs.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit();
    }
  }
  async function delClient(id, btn) {
    const c = state.clients.find((x) => x.id === id); if (!c || !state.admin) return;
    if (!window.confirm(T('delClientQ').replace('{n}', c.name || c.title || ''))) return;
    if (btn) btn.disabled = true;
    $('ad-del').disabled = true; if (state.cur === id) say('ad-msg', T('deleting'), true);
    try {
      const files = await F.getDocs(F.collection(db, 'clients', c.id, 'files'));
      for (const f of files.docs) await delAll((await F.getDocs(F.collection(db, 'clients', c.id, 'files', f.id, 'parts'))).docs);
      await delAll(files.docs);
      await delAll((await F.getDocs(F.collection(db, 'clients', c.id, 'msgs'))).docs);
      await delAll((await F.getDocs(F.query(F.collection(db, 'invites'), F.where('cid', '==', c.id)))).docs);
      if (state.cur === id) {
        if (state.unsubMsgs) { state.unsubMsgs(); state.unsubMsgs = null; }
        watchInvites(null);
      }
      await F.deleteDoc(F.doc(db, 'clients', c.id));
      if (state.cur === id) { state.cur = null; state.msgs = []; }
      say('ad-msg', '');
      renderSide(); renderChannel();
    } catch (e) { console.error(e); say(state.cur ? 'ad-msg' : 'm-msg', T('err')); window.alert(T('err')); }
    if (btn) btn.disabled = false;
    $('ad-del').disabled = false;
  }
  $('ad-del').addEventListener('click', () => { if (state.cur) delClient(state.cur, null); });

  /* admin: create client */
  $('f-new').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('n-msg', '');
    if (!state.admin) return;
    const name = $('n-n').value.trim(), title = $('n-t').value.trim(), emails = parseEmails($('n-e').value);
    if (!name) return;
    try {
      const ref = await F.addDoc(F.collection(db, 'clients'), {
        name, title, emails, stage: 0, createdAt: F.serverTimestamp(), adminSeenAt: F.serverTimestamp()
      });
      await newInvite(ref.id);
      $('f-new').reset(); $('newc').open = false; say('n-msg', '');
      openClient(ref.id);
    } catch (e) { console.error(e); say('n-msg', T('err')); }
  });

  /* admin: stage + emails */
  $('f-adm').addEventListener('submit', async (ev) => {
    ev.preventDefault(); say('ad-msg', '');
    const c = state.clients.find((x) => x.id === state.cur); if (!c || !state.admin) return;
    const emails = parseEmails($('ad-e').value);
    try {
      let active = Array.from(document.querySelectorAll('#ad-s input:checked')).map((x) => Number(x.value)).sort((x, y) => x - y);
      if (!active.length) active = [0];
      await F.updateDoc(F.doc(db, 'clients', c.id), { stage: active[active.length - 1], active, emails });
      state.adDirty = false; state.mCid = null; renderChannel();
      say('ad-msg', T('saved'), true);
    } catch (e) { console.error(e); say('ad-msg', T('err')); }
  });
}

function renderSide() { if (window.__rcRenderSide) window.__rcRenderSide(); }
function renderChannel() { if (window.__rcRenderChannel) window.__rcRenderChannel(); }
