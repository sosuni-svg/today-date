// 저장소 연결: Firebase(둘이 함께) 또는 체험 모드(이 기기에만)
import { firebaseConfig, RECAPTCHA_KEY, AI_MODEL, VAPID_KEY } from './config.js';

const CDN = 'https://www.gstatic.com/firebasejs/13.4.0/';
export const configured = !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
const timeout = (p, ms, code = 'timeout') => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code }), ms))]);

export function parseJSON(text) {
  const t = String(text || '').trim();
  try { return JSON.parse(t); } catch (e) {}
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) { try { return JSON.parse(fence[1]); } catch (e) {} }
  const a = t.search(/[[{]/), b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
  throw { code: 'invalid_json' };
}

export async function connect() {
  if (!configured) return demoStore(false);
  try {
    const [appM, authM, fs] = await timeout(Promise.all([
      import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')
    ]), 20000);
    const app = appM.initializeApp(firebaseConfig);
    if (RECAPTCHA_KEY) {
      try {
        const ac = await import(CDN + 'firebase-app-check.js');
        ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(RECAPTCHA_KEY), isTokenAutoRefreshEnabled: true });
      } catch (e) { console.warn('App Check 설정 실패', e); }
    }
    const auth = authM.getAuth(app);
    const current = await timeout(new Promise((res, rej) => { const un = authM.onAuthStateChanged(auth, u => { un(); res(u); }, rej); }), 15000);
    const uid = current ? current.uid : (await timeout(authM.signInAnonymously(auth), 15000)).user.uid;
    let db;
    try { db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) }); }
    catch (e) { db = fs.getFirestore(app); }
    let model = null;
    try {
      const ai = await import(CDN + 'firebase-ai.js');
      model = ai.getGenerativeModel(ai.getAI(app, { backend: new ai.GoogleAIBackend() }), {
        model: AI_MODEL, generationConfig: { responseMimeType: 'application/json', temperature: 0.9 }
      });
    } catch (e) { console.warn('AI 설정 실패', e); }
    return fireStore(fs, db, uid, model, { app, auth });
  } catch (e) {
    console.error('Firebase 연결 실패', e);
    return demoStore(true);
  }
}

function joinLogic(d, uid, nick, claim) {
  const members = [...(d.members || [])], profiles = { ...(d.profiles || {}) }, aliases = { ...(d.aliases || {}) };
  if (members.includes(uid)) return null;
  if (claim) {
    if (!members.includes(claim)) throw { code: 'conflict' };
    members[members.indexOf(claim)] = uid;
    profiles[uid] = { ...(profiles[claim] || {}) };
    delete profiles[claim];
    aliases[claim] = uid;
  } else {
    if (members.length >= 2) throw { code: 'full', profiles, members };
    members.push(uid);
    profiles[uid] = { nick, dis: [], custom: [], joinedAt: Date.now() };
  }
  return { members, profiles, aliases };
}

function fireStore(fs, db, uid, model, ctx) {
  const ref = p => fs.doc(db, p);
  const data = s => (s.exists() ? s.data() : null);
  return {
    mode: 'firebase', uid, hasAI: !!model, canPush: !!VAPID_KEY,
    async get(p) { return data(await timeout(fs.getDoc(ref(p)), 12000)); },
    set: (p, d) => fs.setDoc(ref(p), d),
    update: (p, d) => fs.updateDoc(ref(p), d),
    del: p => fs.deleteDoc(ref(p)),
    watch(p, cb, err) {
      return fs.onSnapshot(ref(p), s => cb(data(s), { fromCache: s.metadata.fromCache, pending: s.metadata.hasPendingWrites }), err);
    },
    async listWhere(p, field, val) {
      const q = await timeout(fs.getDocs(fs.query(fs.collection(db, p), fs.where(field, '==', val))), 12000);
      return q.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    idToken: () => ctx.auth.currentUser ? ctx.auth.currentUser.getIdToken() : Promise.resolve(null),
    async pushToken(reg) {
      const m = await import(CDN + 'firebase-messaging.js');
      if (!(await m.isSupported())) throw { code: 'push_unsupported' };
      return m.getToken(m.getMessaging(ctx.app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    },
    async pushOff() {
      try { const m = await import(CDN + 'firebase-messaging.js'); await m.deleteToken(m.getMessaging(ctx.app)); } catch (e) {}
    },
    watchList(p, cb, err, n = 30) {
      return fs.onSnapshot(fs.query(fs.collection(db, p), fs.orderBy('createdAt', 'desc'), fs.limit(n)),
        q => cb(q.docs.map(d => ({ id: d.id, ...d.data() }))), err);
    },
    create(code, d) {
      return fs.runTransaction(db, async tx => {
        const r = ref('couples/' + code), s = await tx.get(r);
        if (s.exists()) throw { code: 'exists' };
        tx.set(r, d);
      });
    },
    join(code, nick, claim) {
      return fs.runTransaction(db, async tx => {
        const r = ref('couples/' + code), s = await tx.get(r);
        if (!s.exists()) throw { code: 'notfound' };
        const next = joinLogic(s.data(), uid, nick, claim);
        if (next) tx.update(r, next);
        return next ? (claim ? 'claimed' : 'joined') : 'already';
      });
    },
    async ai(prompt, onProgress, signal, images) {
      if (!model) throw { code: 'noai' };
      const req = images && images.length ? [{ text: prompt }, ...images.map(i => ({ inlineData: { mimeType: i.mimeType, data: i.data } }))] : prompt;
      const r = await model.generateContentStream(req, signal ? { signal } : undefined);
      let acc = '';
      for await (const ch of r.stream) {
        if (signal && signal.aborted) throw { code: 'cancelled' };
        try { acc += ch.text(); } catch (e) {}
        if (onProgress) onProgress(acc.length);
      }
      let text = acc;
      try { const fin = await r.response; text = fin.text() || acc; } catch (e) {}
      return parseJSON(text);
    }
  };
}

function demoStore(failed) {
  let db = {};
  try { db = JSON.parse(localStorage.getItem('tdd_demo') || '{}'); } catch (e) {}
  let uid = null;
  try { uid = localStorage.getItem('tdd_uid'); } catch (e) {}
  if (!uid) { uid = 'demo' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); try { localStorage.setItem('tdd_uid', uid); } catch (e) {} }
  const subs = new Set();
  const clone = v => (v == null ? null : JSON.parse(JSON.stringify(v)));
  const save = () => { try { localStorage.setItem('tdd_demo', JSON.stringify(db)); } catch (e) {} };
  const emit = () => setTimeout(() => subs.forEach(f => f()), 0);
  const setPath = (o, path, v) => { const ks = path.split('.'); let x = o; ks.slice(0, -1).forEach(k => { if (!x[k] || typeof x[k] !== 'object') x[k] = {}; x = x[k]; }); x[ks[ks.length - 1]] = v; };
  const api = {
    mode: 'demo', failed, uid, hasAI: false, canPush: false,
    async listWhere(p, field, val) {
      const depth = p.split('/').length + 1;
      return Object.keys(db).filter(k => k.startsWith(p + '/') && k.split('/').length === depth && db[k] && db[k][field] === val).map(k => ({ id: k.split('/').pop(), ...clone(db[k]) }));
    },
    idToken: async () => null, pushToken: async () => { throw { code: 'push_unsupported' }; }, pushOff: async () => {},
    async get(p) { return clone(db[p]); },
    async set(p, d) { db[p] = clone(d); save(); emit(); },
    async update(p, d) { if (!db[p]) throw { code: 'not-found' }; const o = clone(db[p]); for (const [k, v] of Object.entries(d)) setPath(o, k, clone(v)); db[p] = o; save(); emit(); },
    async del(p) { delete db[p]; save(); emit(); },
    watch(p, cb) { const f = () => cb(clone(db[p]), { fromCache: false, pending: false }); subs.add(f); setTimeout(f, 0); return () => subs.delete(f); },
    watchList(p, cb, err, n = 30) {
      const depth = p.split('/').length + 1;
      const f = () => cb(Object.keys(db).filter(k => k.startsWith(p + '/') && k.split('/').length === depth)
        .map(k => ({ id: k.split('/').pop(), ...clone(db[k]) })).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, n));
      subs.add(f); setTimeout(f, 0); return () => subs.delete(f);
    },
    async create(code, d) { if (db['couples/' + code]) throw { code: 'exists' }; await api.set('couples/' + code, d); },
    async join(code, nick, claim) {
      const d = db['couples/' + code]; if (!d) throw { code: 'notfound' };
      const next = joinLogic(d, uid, nick, claim);
      if (next) await api.update('couples/' + code, next);
      return next ? (claim ? 'claimed' : 'joined') : 'already';
    },
    async ai() { throw { code: 'noai' }; }
  };
  return api;
}
