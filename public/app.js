// 오늘 뭐하지? — 화면과 동작
import { connect } from './store.js';
import { petImage, NAMES, DEF, origThumb, eyes as drawEyes, icon as drawIcon, setEyes, current as eyeCur, isCustom } from './eyes.js';
import { dailyWeather } from './weather.js';
import { planOutDay, costKRW, BIG, outAct } from './dayplan.js';
import { initI18n, setLang, setCountry, getLang, getCountry, money, tr, onChange, LANGS, COUNTRIES, LANG_COUNTRIES, aiLangNote } from './i18n.js';
import { CFOOD } from './foods.js';
import { Q_GENERAL, Q_BALANCE, PENALTY_DEFAULT } from './qcards.js';
import { SLOTS, MOODS, BUDGETS, PLACES, MEALS, MEALC, DIS, ACT, FOOD, CHEAP, SURVEY, ANJU, ANJU_CATS, ANJU_CHEAP, TRIPC, THEME_ICON, DAYN, FIXWHY, TFIXWHY } from './data.js';

/* ---------- 도우미 ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
function setTheme(v, save = true) {
  if (v !== 'dark' && v !== 'light') v = 'auto';
  if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v;
  if (save) lsSet('theme', v === 'auto' ? null : v);
  document.querySelectorAll('#themeSel button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  const [ml, md] = document.querySelectorAll('meta[name=theme-color]');
  if (ml && md) {
    if (v === 'auto') { ml.content = '#fefdfb'; ml.media = '(prefers-color-scheme: light)'; md.content = '#19181d'; md.media = '(prefers-color-scheme: dark)'; }
    else { ml.media = md.media = 'all'; ml.content = md.content = v === 'dark' ? '#19181d' : '#fefdfb'; }
  }
}
const FONTS = ['Stylish','Poor Story','Gaegu','Hi Melody','Nanum Pen Script','Single Day','Yeon Sung','Gamja Flower','Cute Font','Do Hyeon','Jua','Dongle','Gugi','Kirang Haerang','East Sea Dokdo','Gowun Dodum','Gowun Batang','Song Myung','Black Han Sans','Sunflower'];
const FONT_W = { Sunflower: ':wght@500' };
const fontUrl = (names, text) => 'https://fonts.googleapis.com/css2?' + names.map(n => 'family=' + n.replace(/ /g, '+') + (FONT_W[n] || '')).join('&') + (text ? '&text=' + encodeURIComponent(text) : '') + '&display=swap';
function addCss(href, id) { if (id && document.getElementById(id)) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; if (id) l.id = id; document.head.appendChild(l); }
function setFont(n, save = true) {
  if (!FONTS.includes(n)) n = 'Stylish';
  if (n !== 'Stylish') addCss(fontUrl([n]), 'fnt-' + n.replace(/ /g, '_'));
  document.documentElement.style.setProperty('--hd', `'${n}', 'IBM Plex Sans KR', system-ui, sans-serif`);
  if (save) lsSet('font', n === 'Stylish' ? null : n);
  document.querySelectorAll('#fontGrid button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === n)));
}
function renderFonts() {
  const g = $('#fontGrid'); if (!g || g.dataset.on) return; g.dataset.on = '1';
  addCss(fontUrl(FONTS, '오늘뭐하지우리데이트'), 'fnt-prev');
  const cur = FONTS.includes(lsGet('font')) ? lsGet('font') : 'Stylish';
  g.innerHTML = FONTS.map(n => `<button data-act="font" data-v="${n}" aria-pressed="${n === cur}" style="font-family:'${n}',sans-serif"><span>오늘 뭐하지?</span><small>${n}</small></button>`).join('');
}
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const nid = () => Date.now().toString(36) + rnd(1e8).toString(36);
const clone = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = () => (reduceMotion() ? 'auto' : 'smooth');
function setPath(o, path, v) { const ks = path.split('.'); let x = o; ks.slice(0, -1).forEach(k => { if (!x[k] || typeof x[k] !== 'object') x[k] = {}; x = x[k]; }); x[ks[ks.length - 1]] = v; }
function applyFields(obj, fields) { const o = clone(obj) || {}; for (const [k, v] of Object.entries(fields)) setPath(o, k, clone(v)); return o; }
function defMeal() { const h = new Date().getHours(); return h < 10 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner'; }
function dateLabel(s) { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); const dt = new Date(y, m - 1, d); return tr(`${m}월 ${d}일 ${'일월화수목금토'[dt.getDay()]}요일`); }
function season() { const m = new Date().getMonth() + 1; return m <= 2 || m === 12 ? '겨울' : m <= 5 ? '봄' : m <= 8 ? '여름' : '가을'; }
const man = w => { w = +w || 0; const n = Math.round(w / 10000); return n >= 1 ? '약 ' + n.toLocaleString('ko-KR') + '만원' : '약 ' + w.toLocaleString('ko-KR') + '원'; };
const P = p => ({ d: Math.floor(p / 6), i: p % 6 });
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const shortD = s => { const d = parseD(s); return `${d.getMonth() + 1}/${d.getDate()}(${'일월화수목금토'[d.getDay()]})`; };
const won = n => (Math.round(+n || 0)).toLocaleString('ko-KR') + '원';
const slotLabel = p => `${P(p).d + 1}일차 ${SLOTS[P(p).i].label}`;
const slotShort = p => tr(`${P(p).d + 1}일차 ${SLOTS[P(p).i].short}`);

/* ---------- 상태 ---------- */
const S = { st: null, uid: null, code: null, couple: null, plan: null, trips: [], briefs: [], wish: [], letters: [], qc: [], costs: [], wx: null, subs: [], planInit: false };
function freshSetup() { return { start: ymd(), days: 1, s: null, e: null, wake: {}, mode: 'range', wakeDay: null, place: null, pl: {}, editPl: false, resv: [], prefs: [{ mood: null, budget: null }], wx: true, occasion: null }; }
const ui = {
  tab: 'home', setup: freshSetup(), showSetup: false,
  food: { meal: defMeal(), kind: 'any', anju: 'all', taste: 'any', wallet: 'any', target: null, wishOnly: false }, wheel: [], foodPick: null,
  wish: { place: 'out' }, bv: 'brief', cost: { payer: 'me', split: 'half' }, led: { payer: 'me', split: 'half' }, rec: { stars: 0, photos: [], editId: null }, open: {},
  trip: { where: 'AI 추천', go: '상관없음', days: '1박 2일', budget: '30~70만원', theme: ['힐링'] },
  survey: {}, fix: { sel: [], why: [] }, tfix: { sel: [], why: [] }, tripId: null, claimFor: null
};
let spinning = false, wheelDeg = 0, aiCtl = null, toastT = null, installEvt = null;
const banners = {};
const CP = () => 'couples/' + S.code;
const PLAN = () => CP() + '/state/plan';

/* ---------- 공통 화면 ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2800); }
function setBanner(key, msg) { if (msg) banners[key] = msg; else delete banners[key]; const v = Object.values(banners); $('#banner').textContent = v.join(' · '); $('#banner').hidden = !v.length; }
function busy(btn, on, label) { if (!btn) return; if (on) { btn.dataset.l = btn.textContent; btn.textContent = label || '잠시만요…'; btn.disabled = true; } else { if (btn.dataset.l) btn.textContent = btn.dataset.l; btn.disabled = false; } }
function confirm2(btn, label, fn) {
  if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; fn(); return; }
  btn.dataset.orig = btn.textContent; btn.dataset.armed = '1'; btn.textContent = label;
  setTimeout(() => { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; } }, 3500);
}
function openModal(title, html) { $('#mT').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; $('#bModalClose').focus(); }
function closeModal() { $('#modal').hidden = true; }
async function copy(text) {
  if (getLang() !== 'ko') text = String(text).split('\n').map(tr).join('\n');
  try { await navigator.clipboard.writeText(text); toast('복사했어요'); }
  catch (e) { openModal('직접 복사해 주세요', `<p class="small">길게 눌러 전체 선택 후 복사하세요.</p><textarea id="copyArea" readonly>${esc(text)}</textarea>`); const a = $('#copyArea'); a.focus(); a.select(); }
}
function startMsg(m) { $('#startMsg').textContent = m || ''; }
function showStage(s) { $('#v-load').hidden = s !== 'load'; $('#v-start').hidden = s !== 'start'; $('#app').hidden = s !== 'app'; }
function setTab(t) {
  ui.tab = t; if (typeof cheekReset === 'function') cheekReset();
  $$('.tabv').forEach(v => { v.hidden = v.id !== 't-' + t; });
  $$('.tabs button').forEach(b => { if (b.dataset.tab === (t === 'date' ? 'home' : t === 'trip' || t === 'croul' || t === 'invite' || t === 'pet' || t === 'qcard' ? 'content' : t === 'wish' ? 'home' : t)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (t === 'brief') { $('#briefDot').hidden = true; setBv(ui.bv || 'brief'); }
  if (t === 'home') renderHome();
  if (t === 'food') { renderFoodTarget(); if (!ui.wheel.length) refreshWheel(false); }
  window.scrollTo(0, 0);
}
function syncPressed() {
  $$('[data-set]').forEach(b => {
    const [o, k] = b.dataset.set.split('.'), v = ui[o] && ui[o][k];
    b.setAttribute('aria-pressed', String(Array.isArray(v) ? v.includes(b.dataset.v) : v === b.dataset.v));
  });
  $$('[data-set="food.meal"]').forEach(b => { b.disabled = ui.food.target != null && b.dataset.v !== ui.food.meal; });
  const dk = $('#foodDrink'); if (dk) dk.hidden = getCountry() !== 'KR'; const ac = $('#anjuRow'); if (ac) { ac.hidden = !drinkOn(); }
}
function onSet(b) {
  const [o, k] = b.dataset.set.split('.'), v = b.dataset.v, tgt = ui[o];
  if (b.dataset.multi != null) {
    const max = +b.dataset.multi; let arr = Array.isArray(tgt[k]) ? [...tgt[k]] : [];
    if (arr.includes(v)) arr = arr.filter(x => x !== v); else { arr.push(v); if (max && arr.length > max) arr.shift(); }
    tgt[k] = arr;
  } else tgt[k] = v;
  if (o === 'setup') {
    const s = ui.setup;
    if (k === 'place') s.pl = {};
    renderSetup();
  }
  syncPressed();
  if (o === 'food') { ui.foodPick = null; refreshWheel(false); renderFoodResult(); }
  if (o === 'trip' && k === 'theme') renderThemeSummary();
}

/* ---------- 저장 ---------- */
async function w(fn) {
  try { await fn(); return true; }
  catch (e) {
    console.warn(e);
    toast(e && e.code === 'permission-denied' ? '저장 권한이 없어요. 초대코드로 다시 입장해 주세요.' : '저장하지 못했어요. 잠시 후 다시 해 주세요.');
    return false;
  }
}
function savePlan(plan) { S.plan = plan; renderPlanAll(); return w(() => S.st.set(PLAN(), plan)); }
function updPlan(fields, ev = 'plan') {
  const f = { ...fields, by: S.uid, at: Date.now() };
  notifyPartner(ev);
  if (S.plan) { S.plan = applyFields(S.plan, f); renderPlanAll(); }
  return w(() => S.st.update(PLAN(), f));
}
function delPlan() { S.plan = null; renderPlanAll(); return w(() => S.st.del(PLAN())); }
function updProfile(fields) {
  const f = {}; for (const [k, v] of Object.entries(fields)) f[`profiles.${S.uid}.${k}`] = v;
  S.couple = applyFields(S.couple, f); renderMembers();
  return w(() => S.st.update(CP(), f));
}
function upsert(list, id, data) { return [{ id, ...data }, ...S[list].filter(x => x.id !== id)].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)); }
function saveTrip(id, data) { S.trips = upsert('trips', id, data); renderTrips(); return w(() => S.st.set(CP() + '/trips/' + id, data)); }
function delTrip(id) { S.trips = S.trips.filter(t => t.id !== id); if (ui.tripId === id) ui.tripId = null; renderTrips(); return w(() => S.st.del(CP() + '/trips/' + id)); }
function saveBriefDoc(id, data) { S.briefs = upsert('briefs', id, data); renderHistory(); return w(() => S.st.set(CP() + '/briefs/' + id, data)); }
async function delBrief(id) {
  S.briefs = S.briefs.filter(b => b.id !== id); renderHistory(); renderBrief();
  const ok = await w(() => S.st.del(CP() + '/briefs/' + id));
  try { const ps = photoCache[id] || await S.st.listWhere(CP() + '/photos', 'recId', id); for (const ph of ps) await S.st.del(CP() + '/photos/' + ph.id); } catch (e) { console.warn(e); }
  delete photoCache[id];
  return ok;
}

function members() { const m = (S.couple && S.couple.members) || []; return [...m].sort((a, b) => (a === S.uid ? -1 : b === S.uid ? 1 : 0)); }
function partnerId() { return members().find(id => id !== S.uid) || null; }
function resolve(id) { const al = (S.couple && S.couple.aliases) || {}; let n = 0; while (al[id] && n++ < 5) id = al[id]; return id; }
function profile(id) { return (S.couple && S.couple.profiles && S.couple.profiles[resolve(id)]) || null; }
function nickOf(id) { const p = profile(id); return (p && p.nick) || (resolve(id) === S.uid ? '나' : '상대'); }
const byName = id => (id === 'ai' ? 'AI' : nickOf(id));
function myProfile() { return profile(S.uid) || { nick: '나', dis: [], custom: [] }; }
function genCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[rnd(A.length)]; return s; }

/* ---------- 공간 연결 ---------- */
function unsubAll() { S.subs.forEach(u => { try { u(); } catch (e) {} }); S.subs = []; }
function subscribe() {
  unsubAll(); S.planInit = false;
  const st = S.st; let fresh = false;
  const t = setTimeout(() => { if (!fresh) setBanner('net', '불러오는 데 시간이 걸리고 있어요. 최신 내용이 아닐 수 있어요.'); }, 10000);
  const err = e => { console.warn(e); if (e && e.code === 'permission-denied') leaveLocal('이 공간에 들어갈 수 없어요. 초대코드로 다시 입장해 주세요.'); };
  S.subs.push(st.watch(CP(), (d, m) => {
    if (!m.fromCache) { fresh = true; clearTimeout(t); setBanner('net', null); }
    if (!d) { if (!m.fromCache) leaveLocal('이 공간을 찾을 수 없어요. 초대코드를 다시 확인해 주세요.'); return; }
    if (!(d.members || []).includes(S.uid)) { if (!m.fromCache) leaveLocal('다른 기기에서 내 자리로 들어왔어요. 이 기기에서 쓰려면 초대코드로 다시 입장해 주세요.'); return; }
    S.couple = d; setEyes(d.eyes); if (d.eyes) lsSet('eyes', JSON.stringify(d.eyes)); renderMembers(); renderTripStatus();
    if (!m.fromCache || S.st.mode === 'demo') loadWeather();
    if (!S.pushChecked) { S.pushChecked = true; setTimeout(refreshPush, 3000); }
  }, err));
  S.subs.push(st.watch(PLAN(), (d, m) => {
    if (S.planInit && d && d.by && resolve(d.by) !== S.uid && !m.pending && !m.fromCache && (!S.plan || S.plan.at !== d.at)) {
      toast(`${nickOf(d.by)}님이 데이트 계획을 바꿨어요`);
      if (ui.tab !== 'brief') $('#briefDot').hidden = false;
    }
    if (!m.fromCache) S.planInit = true;
    S.plan = d; renderPlanAll();
  }, err));
  S.subs.push(st.watchList(CP() + '/trips', l => { S.trips = l; renderTrips(); }, err, 20));
  S.subs.push(st.watchList(CP() + '/briefs', l => { S.briefs = l; renderHistory(); renderLedger(); }, err, 60));
  S.subs.push(st.watchList(CP() + '/wish', l => { S.wish = l; renderWish(); }, err, 150));
  S.subs.push(st.watchList(CP() + '/letters', l => { S.letters = l; renderMail(); }, err, 20));
  S.subs.push(st.watchList(CP() + '/qcard', l => { S.qc = l; renderQ(); }, err, 300));
  S.subs.push(st.watchList(CP() + '/costs', l => { S.costs = l; renderCosts(); renderLedger(); }, err, 500));
}
function enterApp() { lsSet('tdd_code', S.code); showStage('app'); S.pushChecked = false; subscribe(); renderAll(); setTab(ui.tab || 'home'); }
function leaveLocal(msg) {
  unsubAll(); lsSet('tdd_code', null);
  S.code = null; S.couple = null; S.plan = null; S.trips = []; S.briefs = []; S.wish = []; S.letters = []; S.qc = []; S.costs = [];
  renderHeader(); showStage('start'); startMsg(msg);
}
function inviteText() { return `오늘 뭐하지? 우리 둘만의 공간에 들어와요!\n${location.origin + location.pathname}\n초대코드: ${S.code}`; }
function inviteHtml(code) {
  return `<div class="invite"><div class="code">${esc(code)}</div><div class="acts center"><button class="ghost" data-act="copyCode">코드 복사</button><button class="ghost" data-act="copyInvite">초대 메시지 복사</button></div><ol class="how"><li>사이트 링크와 초대코드를 카톡으로 보내요.</li><li>상대가 링크를 열고 ‘초대코드로 입장’에 코드를 넣으면 연결 끝!</li></ol></div>`;
}
async function createSpace(btn) {
  const nick = ($('#nick').value.trim() || '나').slice(0, 12);
  busy(btn, true, '만드는 중…'); startMsg('');
  try {
    let code = null;
    for (let i = 0; i < 5 && !code; i++) {
      const c = genCode();
      try { await S.st.create(c, { code: c, createdAt: Date.now(), members: [S.uid], profiles: { [S.uid]: { nick, dis: [], custom: [], joinedAt: Date.now() } }, aliases: {}, area: '' }); code = c; }
      catch (e) { if (!e || e.code !== 'exists') throw e; }
    }
    if (!code) throw { code: 'nocode' };
    S.code = code; enterApp(); openModal('우리 공간이 생겼어요!', inviteHtml(code));
  } catch (e) { console.warn(e); startMsg('공간을 만들지 못했어요. 잠시 후 다시 해 주세요.'); }
  finally { busy(btn, false); }
}
async function joinSpace(btn, claim) {
  const code = $('#joinCode').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) { startMsg('초대코드 6자리를 입력해 주세요.'); return; }
  const nick = ($('#nick').value.trim() || '나').slice(0, 12);
  busy(btn, true, '확인 중…'); startMsg('');
  try {
    const r = await S.st.join(code, nick, claim || null);
    $('#claimBox').hidden = true;
    S.code = code; enterApp(); toast(r === 'claimed' ? '이 기기로 다시 연결했어요' : '우리 공간에 들어왔어요');
  } catch (e) {
    if (e && e.code === 'notfound') startMsg('이 코드의 공간을 찾지 못했어요. 코드를 다시 확인해 주세요.');
    else if (e && e.code === 'full') showClaim(code, e);
    else { console.warn(e); startMsg('입장하지 못했어요. 잠시 후 다시 해 주세요.'); }
  } finally { busy(btn, false); }
}
function showClaim(code, info) {
  const box = $('#claimBox');
  box.innerHTML = `<p><b>이미 두 사람이 쓰는 공간이에요.</b><br>기기를 바꿨거나 앱을 새로 설치했다면, 나는 누구예요?</p><div class="chips">${(info.members || []).map(id => `<button data-act="claim" data-id="${esc(id)}">${esc((info.profiles[id] && info.profiles[id].nick) || '이름 없음')}</button>`).join('')}</div><p class="small">고른 사람의 기록을 이 기기로 가져와요. 예전 기기에서는 다시 입장해야 해요.</p>`;
  box.hidden = false;
}

/* ---------- 시간표 ---------- */
const su = () => ui.setup;
function isSkipped(p, s = su()) { const { d, i } = P(p); return d > 0 && s.wake[d] != null && i < s.wake[d]; }
function rangeEnd(s = su()) { return s.e != null ? s.e : s.s; }
function rangeList(s = su()) { if (s.s == null) return []; const out = []; for (let p = s.s; p <= rangeEnd(s); p++) if (!isSkipped(p, s)) out.push(p); return out; }
function rangeDays(s = su()) { return [...new Set(rangeList(s).map(p => P(p).d))]; }
const PL_NEXT = { out: 'home', home: 'hotel', hotel: 'unk', unk: 'out' }, PL_LAB = { out: '밖', home: '집', hotel: '호캉스', unk: '몰라' };
const mins = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
const ddiff = (a, b) => Math.round((Date.UTC(...a.split('-').map((x, i) => (i === 1 ? +x - 1 : +x))) - Date.UTC(...b.split('-').map((x, i) => (i === 1 ? +x - 1 : +x)))) / 864e5);
const slotIdxFor = (kind, t) => kind === 'meal' ? (t < 600 ? 0 : t < 930 ? 2 : 4) : (t < 720 ? 1 : t < 1050 ? 3 : 5);
const resvOk = r => r && r.name && /^\d{4}-\d\d-\d\d$/.test(r.date || '') && mins(r.time) != null;
function resvCells(s = su()) {
  const m = {}, stay = new Set();
  (s.resv || []).forEach((r, ri) => {
    if (!resvOk(r)) return;
    const di = ddiff(r.date, s.start); if (di < 0 || di >= s.days) return;
    const p = di * 6 + slotIdxFor(r.kind, mins(r.time)); if (!m[p]) m[p] = { r, ri };
    if (r.kind === 'hotel') {
      const od = /^\d{4}-\d\d-\d\d$/.test(r.outDate || '') ? ddiff(r.outDate, s.start) : di + 1, ot = mins(r.outTime);
      const end = od * 6 + (ot == null ? 1 : slotIdxFor('act', ot));
      for (let q = p + 1; q <= Math.min(end, s.days * 6 - 1); q++) stay.add(q);
    }
  });
  return { m, stay };
}
function placeAt(p, s = su()) {
  const rc = resvCells(s), hit = rc.m[p];
  if (hit) return hit.r.kind === 'hotel' ? 'hotel' : 'out';
  if (s.pl[p]) return s.pl[p];
  return rc.stay.has(p) ? 'hotel' : s.place;
}
function fitResv() {
  const s = su(), ok = (s.resv || []).filter(resvOk); if (!ok.length) return;
  const first = ok.map(r => r.date).sort()[0];
  if (first < s.start && first >= ymd()) s.start = first;
  let need = 1;
  ok.forEach(r => { const di = ddiff(r.date, s.start); if (di < 0) return; need = Math.max(need, di + 1); if (r.kind === 'hotel') { const od = /^\d{4}-\d\d-\d\d$/.test(r.outDate || '') ? ddiff(r.outDate, s.start) : di + 1; need = Math.max(need, od + 1); } });
  need = Math.min(need, 7);
  while (s.days < need) { s.days++; s.prefs.push({ ...(s.prefs[s.days - 2] || { mood: null, budget: null }) }); }
  const rc = resvCells(s), ps = [...Object.keys(rc.m).map(Number), ...rc.stay]; if (!ps.length) return;
  const lo = Math.min(...ps), hi = Math.max(...ps);
  if (s.s == null) { s.s = lo; s.e = hi; } else { s.s = Math.min(s.s, lo); s.e = Math.max(rangeEnd(s), hi); }
  if (!s.place) s.place = 'unk';
  ok.forEach(r => { const di = ddiff(r.date, s.start); const pr = s.prefs[di]; if (pr && !pr.mood && MOODS[r.mood]) pr.mood = r.mood; });
}
function tapCell(p) {
  const s = su(), { d, i } = P(p);
  if (s.editPl) {
    if (!rangeList().includes(p)) { toast('고른 시간 안의 칸을 눌러요'); return; }
    if (SLOTS[i].meal) { toast('식사 칸은 바꾸지 않아도 돼요'); return; }
    if (resvCells().m[p]) { toast('예약해둔 칸이에요'); return; }
    s.pl[p] = PL_NEXT[placeAt(p)]; renderSetup(); return;
  }
  if (s.mode === 'wake') {
    if (d !== s.wakeDay) { toast(`${s.wakeDay + 1}일차 칸에서 골라요`); return; }
    s.wake[d] = i; s.mode = 'range'; s.wakeDay = null;
  } else {
    if (s.s == null || s.e != null) { s.s = p; s.e = null; s.pl = {}; }
    else if (p < s.s) s.s = p;
    else s.e = p;
  }
  renderSetup();
}
function addDay() {
  const s = su(); s.days++; s.prefs.push({ ...(s.prefs[s.days - 2] || { mood: null, budget: null }) });
  renderSetup();
  const tr = $('#track'); tr.scrollTo({ left: tr.scrollWidth, behavior: smooth() });
}
function rmDay() {
  const s = su(); if (s.days < 2) return;
  s.days--; s.prefs.pop(); delete s.wake[s.days];
  const max = s.days * 6 - 1;
  if (s.s != null && s.s > max) { s.s = null; s.e = null; }
  if (s.e != null && s.e > max) s.e = max;
  if (s.mode === 'wake' && s.wakeDay >= s.days) { s.mode = 'range'; s.wakeDay = null; }
  renderSetup();
}
function sleepToggle(d) {
  const s = su();
  if (s.mode === 'wake' && s.wakeDay === d) { s.mode = 'range'; s.wakeDay = null; }
  else if (s.wake[d] != null) { delete s.wake[d]; s.mode = 'range'; }
  else { s.mode = 'wake'; s.wakeDay = d; s.editPl = false; }
  renderSetup();
}
function guideText() {
  const s = su();
  if (s.mode === 'wake') return `${s.wakeDay + 1}일차에 일어날 칸을 눌러요. 그 앞 칸은 건너뛰어요.`;
  if (s.editPl) return '칸을 누르면 밖 → 집 → 호캉스 → 아직 몰라 순서로 바뀌어요';
  if (s.s == null) return '같이 있을 시작 칸을 눌러요';
  if (s.e == null) return `${slotShort(s.s)}부터! 이제 끝 칸을 눌러요`;
  return `${slotShort(s.s)} → ${slotShort(s.e)} · 다시 고르려면 아무 칸이나 눌러요`;
}
function renderTrack() {
  const s = su(), r = new Set(rangeList()), rc = resvCells(s); let h = '';
  for (let d = 0; d < s.days; d++) {
    const picking = s.mode === 'wake' && s.wakeDay === d, wk = s.wake[d];
    h += `<div class="day"><div class="dh"><b>${d + 1}일차</b><span class="dd">${shortD(dateOf(d))}</span>`;
    if (d > 0) h += `<button class="zz" data-act="sleep" data-d="${d}" aria-pressed="${picking || wk != null}">${picking ? '일어날 칸 고르는 중' : wk != null ? `늦잠 · ${SLOTS[wk].short}에 기상` : '늦잠'}</button>`;
    if (d > 0 && d === s.days - 1) h += `<button class="x" data-act="rmDay" aria-label="${d + 1}일차 빼기">×</button>`;
    h += '</div><div class="cells">';
    SLOTS.forEach((S0, i) => {
      const p = d * 6 + i, skip = isSkipped(p), inR = r.has(p), rv = rc.m[p];
      const cls = ['cell', S0.meal ? 'meal' : 'act', inR ? 'in' : '', skip ? 'skip' : '', picking ? 'pick' : '', (inR && !S0.meal && s.place) ? 'pl-' + placeAt(p) : '', (s.editPl && inR && !S0.meal && !rv) ? 'editable' : '', rv ? 'resv' : ''].join(' ');
      let bd = '';
      if (skip) bd = 'zzz';
      else if (rv) bd = '예약';
      else if (p === s.s) bd = '시작';
      else if (s.e != null && p === s.e) bd = '끝';
      const sub = S0.meal ? '식사' : rv ? '예약' : (inR && s.place) ? PL_LAB[placeAt(p)] : '활동';
      h += `<button class="${cls}" data-p="${p}" aria-pressed="${inR}" aria-label="${d + 1}일차 ${S0.label}${bd ? ' ' + bd : ''}"><span class="t">${cellShort(S0.short)}</span><span class="sub">${sub}</span>${bd ? `<span class="bd">${bd}</span>` : ''}</button>`;
    });
    h += '</div></div>';
  }
  h += '<button class="plus" data-act="addDay" aria-label="하루 더하기"><b>+1</b>하루 더</button>';
  $('#track').innerHTML = h;
  $('#ttGuide').textContent = guideText();
}
function renderPrefs() {
  const s = su(), days = rangeDays();
  $('#prefs').innerHTML = days.map(d => `<div class="pref"><h4>${days.length > 1 ? `${d + 1}일차(${shortD(dateOf(d))})는` : `${shortD(dateOf(d))}은`} 어떤 하루?</h4>${wxLine(d)}
    <div class="chips">${Object.entries(MOODS).map(([k, v]) => `<button data-pref="${d}" data-k="mood" data-v="${k}" aria-pressed="${s.prefs[d] && s.prefs[d].mood === k}">${v}</button>`).join('')}</div>
    <p class="lab">지갑 사정은?</p>
    <div class="chips">${[['rich', '넉넉해요'], ['poor', '아껴야 해요']].map(([k, v]) => `<button data-pref="${d}" data-k="budget" data-v="${k}" aria-pressed="${s.prefs[d] && s.prefs[d].budget === k}">${v}</button>`).join('')}</div></div>`).join('');
}
function setupIssue() {
  const s = su(), r = rangeList();
  if (s.s == null) return '시간표에서 칸을 골라요.';
  if (!r.length) return '고른 칸이 모두 늦잠이에요.';
  if (!s.place) return '어디서 놀지 골라요.';
  for (const d of rangeDays()) if (!s.prefs[d] || !s.prefs[d].mood || !s.prefs[d].budget) return `${rangeDays().length > 1 ? d + 1 + '일차 ' : ''}무드와 예산을 골라요.`;
  return '';
}
function renderSetup() {
  const s = su();
  renderTrack();
  const pe = $('#bPlEdit'), pg = $('#plGuide');
  pe.setAttribute('aria-pressed', String(!!s.editPl)); pe.textContent = s.editPl ? '수정 끝내기' : '하나씩 눌러서 수정하기';
  pg.hidden = true;
  $('#plSel').value = s.place || '';
  renderResv();
  renderPrefs();
  const issue = setupIssue(), hasAct = rangeList().some(p => !SLOTS[P(p).i].meal);
  $('#setupMsg').textContent = issue;
  $('#bDecide').disabled = !!issue;
  $('#bDecideAI').disabled = !!issue || !hasAct;
  $('#bDecideWish').disabled = !!issue || !hasAct || !wishActs().length;
  if (document.activeElement !== $('#planDate')) $('#planDate').value = s.start;
  $('#bWx').hidden = getCountry() !== 'KR';
  $('#bWx').setAttribute('aria-pressed', String(!!s.wx)); $('#bWx').textContent = s.wx ? '날씨 반영 켜짐' : '날씨 반영 꺼짐';
  $('#occBox').hidden = !s.occasion; if (s.occasion) $('#occName').textContent = s.occasion;
  const dn = doneTitles().size; $('#doneNote').textContent = dn ? `최근 60일 기록장에 있는 활동 ${dn}개는 빼고 뽑아요.` : '';
  syncPressed();
}

/* ---------- 계획 만들기 ---------- */
function pickAct(place, pref, time, used, opt = {}) {
  const done = opt.done || new Set(), indoor = place === 'out' && opt.indoor;
  const base = a => a[3].includes(time) && !used.has(a[0]);
  const tries = [
    a => base(a) && !done.has(a[0]) && (!indoor || a[3].includes('i')),
    a => base(a) && (!indoor || a[3].includes('i')),
    a => base(a)
  ];
  const AP = place === 'out' ? outAct() : ACT[place];
  const all = Object.values(AP).flatMap(m => [...m.rich, ...m.poor]);
  const bud = Object.values(AP).flatMap(m => m[pref.budget]);
  let pool = [];
  for (const f of tries) {
    pool = AP[pref.mood][pref.budget].filter(f);
    if (!pool.length) pool = bud.filter(f);
    if (pool.length) break;
  }
  if (!pool.length) pool = all.filter(a => a[3].includes(time));
  const a = pick(pool); used.add(a[0]);
  return { t: a[0], d: a[1], c: a[2] };
}
const dateOf = (d, s = su()) => addDays(s.start || ymd(), d);
function wxOf(date) { return S.wx && S.wx.days && S.wx.days[date] || null; }
function badDay(d, s = su()) { const w = wxOf(dateOf(d, s)); return !!(s.wx && w && w.bad); }
const wxTr = s => String(s || '').split(' · ').map(x => tr(x)).join(' · ');
function wxLine(d) {
  const w = wxOf(dateOf(d));
  if (!S.wx) return '';
  if (!w || !w.label) return '<p class="wxl">날씨 정보는 2주 안쪽 날짜만 알 수 있어요.</p>';
  return `<p class="wxl ${w.bad ? 'bad' : ''}">${esc(S.wx.place)} · ${esc(wxTr(w.label))}${w.bad && su().wx ? ' → ' + tr('밖 활동은 실내 위주로 골라요') : ''}</p>`;
}
function doneTitles() {
  const from = addDays(ymd(), -60), set = new Set();
  for (const r of S.briefs) { if ((r.date || '') < from || !r.plan) continue; for (const it of Object.values(r.plan.items || {})) if (it && it.type === 'act' && it.t) set.add(it.t); }
  return set;
}
const wishActs = () => S.wish.filter(w => w.kind === 'act' && !w.done);
const wishFoods = () => S.wish.filter(w => w.kind === 'food' && !w.done);
function makePlan(wishOnly) {
  const s = su(), slots = rangeList(), used = new Set(), items = {}, done = doneTitles(), rc = resvCells(s), pend = {};
  let wishes = wishOnly ? shuffle(wishActs()) : [], fromWish = 0;
  for (const p of slots) {
    const { d, i } = P(p), S0 = SLOTS[i];
    const hit = rc.m[p];
    if (hit) {
      const r = hit.r, when = `예약 ${r.time}${r.area ? ' · ' + r.area : ''}`;
      if (r.kind === 'meal' && S0.meal) { items['s' + p] = { type: 'meal', meal: S0.meal, n: r.name, why: when, resv: true }; continue; }
      if (r.kind !== 'meal' && !S0.meal) { items['s' + p] = { type: 'act', place: r.kind === 'hotel' ? 'hotel' : 'out', t: r.kind === 'hotel' ? r.name + ' 체크인' : r.name, d: when, c: '', resv: true }; continue; }
    }
    if (S0.meal) { items['s' + p] = { type: 'meal', meal: S0.meal }; continue; }
    let place = placeAt(p); if (place === 'unk') place = badDay(d) ? 'home' : (Math.random() < .65 ? 'out' : 'home');
    const wi = wishes.findIndex(w => !w.place || w.place === place);
    if (wi >= 0) { const w = wishes.splice(wi, 1)[0]; used.add(w.t); items['s' + p] = { type: 'act', place, t: w.t, d: w.memo || '위시리스트에서 골랐어요.', c: '', wish: w.id }; fromWish++; continue; }
    if (place === 'out') { (pend[d] = pend[d] || []).push({ p, time: S0.time, indoor: badDay(d) }); continue; }
    items['s' + p] = { type: 'act', place, ...pickAct(place, s.prefs[d], S0.time, used, { done, indoor: badDay(d) }) };
  }
  // 밖 활동은 하루 단위로 묶어서 채워요 (큰 이벤트 수 제한, 긴 활동은 두 칸, 작은 활동은 반 칸)
  for (const [d, es] of Object.entries(pend)) {
    const res = planOutDay(es, s.prefs[d], used, { done });
    es.forEach(e => { items['s' + e.p] = { type: 'act', place: 'out', ...res[e.p] }; });
  }
  const wx = {};
  for (const d of [...new Set(slots.map(p => P(p).d))]) { const w = wxOf(dateOf(d)); if (w && w.label) wx[d] = (w.bad && s.wx ? '실내 위주 · ' : '') + w.label; }
  return { slots, items, prefs: s.prefs.map(x => ({ ...x })), days: s.days, place: s.place, resv: (s.resv || []).filter(resvOk).map(r => ({ ...r })), wake: { ...s.wake }, startDate: s.start, occasion: s.occasion || '', wx, fromWish, date: ymd(), createdAt: Date.now(), at: Date.now(), by: S.uid, note: '', prev: null };
}
function placeText(pl) {
  if (pl.place === 'mix') return pl.mix === 'homeFirst' ? '집 → 밖' : '밖 → 집'; // 예전 계획
  const seq = []; (pl.slots || []).forEach(p => { const it = pl.items && pl.items['s' + p]; if (it && it.type === 'act' && seq[seq.length - 1] !== it.place) seq.push(it.place); });
  return seq.length ? seq.map(x => tr(PLACES[x] || '')).join(' → ') : tr(PLACES[pl.place] || '');
}
function planRangeText(pl) { const a = pl.slots[0], b = pl.slots[pl.slots.length - 1]; return `${slotShort(a)}${a !== b ? ' → ' + slotShort(b) : ''} · ${placeText(pl)}`; }
function dislikeText() { const { tags, custom } = allDislikes(); return [...tags, ...custom].join(', ') || '없음'; }
function aiPlanPrompt(pl) {
  const acts = pl.slots.filter(p => pl.items['s' + p].type === 'act' && !pl.items['s' + p].resv);
  const rv = (pl.resv || []).map(r => `${r.date} ${r.time} ${r.name}(${{ meal: '식사', hotel: '호텔 체크인', other: '일정' }[r.kind] || '일정'}${r.area ? ', ' + r.area : ''}${r.kind === 'hotel' && r.outDate ? ', 체크아웃 ' + r.outDate + ' ' + (r.outTime || '') : ''})`);
  const rvArea = (pl.resv || []).map(r => r.area).filter(Boolean)[0];
  return `너는 결정장애 커플을 위한 데이트 플래너야. 아래 시간표의 '활동' 칸을 채워줘. 식사 칸은 채우지 마(나중에 룰렛으로 정해).

[조건]
- 주로 노는 동네: ${rvArea || (S.couple && S.couple.area) || '정하지 않음 (서울 기준으로 무난하게)'}${rvArea ? ' (예약한 곳 기준)' : ''}
- 예약해둔 곳(시간표에 이미 고정돼 있으니 바꾸지 말고, 그 주변·그 시간 흐름에 맞춰 나머지를 채워): ${rv.join(' / ') || '없음'}
- 날짜: ${pl.startDate || ymd()}부터 (계절: ${season()})
- 날씨: ${Object.entries(pl.wx || {}).map(([d, l]) => `${+d + 1}일차 ${l}`).join(' / ') || '정보 없음'} (비·미세먼지 날엔 밖 활동을 실내로)
- 특별한 날: ${pl.occasion || '없음'}${pl.occasion ? ' (기념일답게 특별하고 로맨틱하게)' : ''}
- 최근에 이미 한 활동(피해줘): ${[...doneTitles()].join(', ') || '없음'}
- 두 사람이 싫어하는 음식(활동에 음식이 들어가면 피해): ${dislikeText()}

[시간 흐름]
${pl.slots.map(p => slotLabel(p)).join(' → ')}

[채울 활동 칸]
${acts.map(p => { const it = pl.items['s' + p], pr = pl.prefs[P(p).d]; return `key=s${p} | ${slotLabel(p)} | ${PLACES[it.place]} | ${MOODS[pr.mood]} | ${BUDGETS[pr.budget]}`; }).join('\n')}

[규칙]
- 그 시간대에 실제로 할 수 있는 것만. 오전 활동은 오전에 여는 곳, 저녁 이후 활동은 늦게까지 여는 곳이거나 집에서 할 수 있는 것.
- '집에서' 칸은 집 안에서, '밖에서' 칸은 밖에서 하는 활동, '호캉스' 칸은 호텔 객실·수영장·스파·라운지·룸서비스처럼 호텔 안(또는 바로 앞)에서 즐기는 활동.
- 식사 예약이 있으면 식사 앞뒤 칸은 그 식당과 가까운 곳에서 어울리는 활동(식전 산책·전시, 식후 카페·산책·야경 등)으로 짜.
- 호텔 예약이 있으면 체크인 이후 호캉스 칸을 그 호텔에서 보내는 계획으로 짜고, 체크아웃 아침 칸은 여유 있게.
- 무드(여유롭게=잔잔하고 정적인 / 활동적으로=몸을 쓰는 / 색다르게=특별한 이벤트)와 예산(넉넉할 때 / 아낄 때)을 지켜.
- 시간·비용·체력이 많이 드는 큰 이벤트(골프·클라이밍·놀이공원·원데이 클래스 등)는 하루에 1개만(색다르게는 2개까지). 큰 활동을 한 날엔 나머지 칸을 산책·카페·휴식처럼 가벼운 것으로 채우고, 지갑이 넉넉해도 비싼 활동만 몰아넣지 말고 가벼운 것을 섞어. 밤(저녁 이후) 칸에는 낮에 하는 체험·클래스·골프·승마·놀이공원처럼 밤에 하기 힘든 것은 넣지 마.
- 활동끼리 겹치지 않게, 앞뒤 동선이 자연스럽게.
- 실존하는 지역·명소 이름은 써도 되지만, 확실하지 않은 가게 이름은 지어내지 마.
- t는 짧은 제목, d는 1~2문장 설명, c는 2인 예상 비용(예: "2인 3~5만원"). 한국어로.

JSON으로만 답해:
{"items":{"s${acts[0]}":{"t":"...","d":"...","c":"..."}}}`;
}
function applyAIItems(pl, res) {
  const src = res && res.items; if (!src || typeof src !== 'object') throw { code: 'bad_shape' };
  let n = 0;
  for (const p of pl.slots) {
    const k = 's' + p, it = pl.items[k], v = src[k];
    if (it.type !== 'act' || it.resv || !v || !v.t) continue;
    pl.items[k] = { type: 'act', place: it.place, t: String(v.t).slice(0, 60), d: String(v.d || '').slice(0, 220), c: String(v.c || '').slice(0, 40) };
    n++;
  }
  if (!n) throw { code: 'bad_shape' };
  return n;
}
async function decide(btn, useAI, wishOnly) {
  if (setupIssue() || aiCtl) return;
  const plan = makePlan(wishOnly), st = $('#planStatus');
  if (wishOnly && !plan.fromWish) { toast('지금 칸에 맞는 위시 항목이 없어요'); return; }
  if (useAI && plan.slots.some(p => plan.items['s' + p].type === 'act' && !plan.items['s' + p].resv)) {
    if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
    busy(btn, true, 'AI가 짜는 중…');
    try { applyAIItems(plan, await askAI(aiPlanPrompt(plan), st, $('#bPlanStop'))); st.textContent = ''; }
    catch (e) { st.textContent = aiErr(e); busy(btn, false); return; }
    busy(btn, false);
  }
  if (!(await savePlan(plan))) return;
  notifyPartner('new');
  if (wishOnly) { const slots = plan.slots.filter(p => plan.items['s' + p].type === 'act').length; if (plan.fromWish < slots) toast(`위시에서 ${plan.fromWish}칸 채우고, 나머지는 평소처럼 골랐어요`); }
  ui.setup.occasion = null;
  ui.showSetup = false; renderPlanView(); window.scrollTo(0, 0);
  if (!wishOnly) toast(plan.slots.some(p => plan.items['s' + p].type === 'meal') ? '계획이 나왔어요! 식사 칸은 룰렛으로 정해요' : '계획이 나왔어요!');
}
async function aiReplan(btn) {
  const pl = S.plan, st = $('#planStatus'); if (!pl || aiCtl) return;
  if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
  const next = clone(pl);
  busy(btn, true, 'AI가 짜는 중…');
  try {
    applyAIItems(next, await askAI(aiPlanPrompt(next), st, $('#bPlanStop')));
    st.textContent = '';
    await updPlan({ items: next.items, note: 'AI가 활동을 새로 짰어요.', prev: { items: pl.items } });
    toast('AI가 새로 짰어요');
  } catch (e) { st.textContent = aiErr(e); }
  finally { busy(btn, false); }
}
function rerollP(p) {
  const pl = S.plan; if (!pl) return;
  if ((pl.items['s' + p] || {}).resv) return;
  const it = pl.items['s' + p], used = new Set(Object.values(pl.items).filter(x => x.type === 'act').map(x => x.t));
  const wxl = (pl.wx || {})[P(p).d] || '';
  if (it.place === 'out') {
    const d = P(p).d, dayP = pl.slots.filter(q => P(q).d === d);
    let group = [p];
    if (it.span) group = [p, dayP.find(q => q > p && (pl.items['s' + q] || {}).cont)].filter(x => x != null);
    else if (it.cont) group = [dayP.slice().reverse().find(q => q < p && (pl.items['s' + q] || {}).span), p].filter(x => x != null);
    const others = dayP.filter(q => !group.includes(q)).map(q => pl.items['s' + q]).filter(x => x && x.type === 'act' && !x.cont && BIG.has(x.t)).length;
    const es = group.map(q => ({ p: q, time: SLOTS[P(q).i].time, indoor: wxl.startsWith('실내') }));
    const res = planOutDay(es, pl.prefs[d], used, { done: doneTitles(), bigs: others, noBigPick: group.length === 1 && !BIG.has(it.t) });
    const upd = {}; group.forEach(q => { upd[`items.s${q}`] = { type: 'act', place: 'out', ...res[q] }; });
    updPlan(upd); return;
  }
  const n = pickAct(it.place, pl.prefs[P(p).d], SLOTS[P(p).i].time, used, { done: doneTitles(), indoor: wxl.startsWith('실내') });
  updPlan({ [`items.s${p}`]: { type: 'act', place: it.place, ...n } });
}
function rowHtml(pl, p, mode) {
  const it = pl.items['s' + p] || {}, S0 = SLOTS[P(p).i];
  if (it.type === 'meal') {
    const done = !!it.n;
    return `<li class="k-meal"><span class="sl">${cellShort(S0.short)}</span><div>${done ? `<b class="tt">${esc(it.n)}</b>${it.why ? `<p>${esc(it.why)}</p>` : ''}${it.resv ? '<span class="cost">예약</span>' : `<span class="by">${esc(byName(it.by))} 결정</span>`}${mode !== 'view' ? mapLinks(it.n) : ''}` : `<b class="tt empty-meal">${S0.label} · 아직</b>`}${mode !== 'view' && !it.resv ? `<button class="rr" data-act="spinFor" data-p="${p}">${done ? '룰렛 다시 돌리기' : '룰렛 돌려서 정하기'}</button>` : ''}</div></li>`;
  }
  return `<li class="k-act"><span class="sl">${cellShort(S0.short)}</span><div><span class="pb ${it.place === 'home' ? 'home' : it.place === 'hotel' ? 'hotel' : ''}">${PLACES[it.place] || ''}</span><b class="tt">${esc(it.t)}</b>${it.d ? `<p>${esc(it.d)}</p>` : ''}${it.c ? `<span class="cost">${esc(it.c)}</span>` : ''}${it.wish ? '<span class="cost">위시</span>' : ''}${it.resv ? '<span class="cost">예약</span>' : ''}${mode !== 'view' && it.place === 'out' ? mapLinks(it.t.split(' + ')[0]) : ''}${mode === 'edit' && !it.resv ? `<button class="rr" data-act="rerollP" data-p="${p}">이것만 다시 뽑기</button>` : ''}</div></li>`;
}

/* ---------- 활동 예상 비용(글자 금액을 숫자로 읽어 더함) ---------- */
const BASE_ACT = { rich: 120000, poor: 15000, none: 60000 };   // 활동 1칸(2인) 기준선: 넉넉해요/아껴야 해요/미정 (활동 데이터 평균보다 조금 넉넉하게)
function dayCost(pl, d) {
  let t = 0;
  pl.slots.forEach(p => { if (P(p).d === +d) { const it = pl.items['s' + p]; if (it && it.type === 'act') t += costKRW(it.c); } });
  return t;
}
function planBudgetHtml(pl) {
  const days = [...new Set(pl.slots.map(p => P(p).d))];
  const total = days.reduce((n, d) => n + dayCost(pl, d), 0);
  if (!total) return '';
  const base = pl.slots.reduce((n, p) => { const it = pl.items['s' + p]; return n + (it && it.type === 'act' ? (BASE_ACT[((pl.prefs || [])[P(p).d] || {}).budget] || BASE_ACT.none) : 0); }, 0);
  const pct = Math.min(100, total / base * 100), over = total > base;
  return `<div class="bbar${over ? ' over' : ''}"><div class="bh"><b>활동 예상 비용</b><span>${esc(money(total))}</span></div><div class="bt" role="img" aria-label="기준선 대비 ${Math.round(total / base * 100)}%"><i style="width:${pct.toFixed(1)}%"></i></div><p class="bs">기준 ${esc(money(base))} ${over ? '넘음' : '이내'} · 식사비는 빠져 있어요</p></div>`;
}
function planDaysHtml(pl, mode) {
  const byDay = {}; pl.slots.forEach(p => { (byDay[P(p).d] = byDay[P(p).d] || []).push(p); });
  return Object.entries(byDay).map(([d, ps]) => {
    const pr = (pl.prefs || [])[d] || {};
    const dt = pl.startDate ? shortD(addDays(pl.startDate, +d)) : '', wl = (pl.wx || {})[d];
    const dc = dayCost(pl, d);
    return `<h3 class="dayT">${+d + 1}일차${dt ? `<span class="chp">${dt}</span>` : ''}${wl && mode !== 'view' ? `<span class="chp wx ${wl.startsWith('실내') ? 'bad' : ''}">${esc(wxTr(wl))}</span>` : ''}${dc ? `<span class="chp">${esc(money(dc))}</span>` : ''}${pr.mood ? `<span class="tag">${MOODS[pr.mood]}</span>` : ''}${pr.budget ? `<span class="tag">${BUDGETS[pr.budget]}</span>` : ''}</h3><ol class="tl">${ps.map(p => rowHtml(pl, p, mode)).join('')}</ol>`;
  }).join('');
}
function renderPlanView() {
  const pl = S.plan, show = !pl || ui.showSetup;
  $('#setup').hidden = !show;
  $('#bBackPlan').hidden = !pl;
  $('#planView').innerHTML = show ? '' : `<p class="kick">${pl.occasion ? esc(pl.occasion) + ' 데이트 · ' : ''}${esc(planRangeText(pl))}</p><div class="hrow"><h2 class="h">이렇게 놀아요</h2><img class="mascot pair" src="img/pair.webp" width="844" height="547" alt=""></div>${planDaysHtml(pl, 'edit')}
    ${pl.note ? `<div class="note"><b>AI 메모</b>${esc(pl.note)}${pl.prev ? ' <button class="stop" data-act="undoFix">되돌리기</button>' : ''}</div>` : ''}
    <div class="acts"><button class="big" data-tab="brief">브리핑 보기</button><button class="ghost" data-act="aiReplan">AI한테 다시 짜달라기</button><button class="ghost" data-act="newPlan">새 계획 짜기</button></div>`;
  if (show) renderSetup();
}
function renderPlanAll() { renderPlanView(); renderBrief(); renderCosts(); renderFoodResult(); renderFoodTarget(); }

/* ---------- 메뉴 룰렛 ---------- */
function allDislikes() {
  const tags = new Set(), custom = [];
  for (const id of members()) { const p = profile(id); if (!p) continue; (p.dis || []).forEach(x => tags.add(x)); (p.custom || []).forEach(x => custom.push(String(x))); }
  return { tags, custom };
}
function foodSet() { const c = getCountry(); return c !== 'KR' && CFOOD[c] ? { list: CFOOD[c].food, cheap: new Set(CFOOD[c].cheap) } : { list: FOOD, cheap: CHEAP }; }
function drinkOn() { return ui.food.kind === 'drink' && getCountry() === 'KR'; }
function candidates() {
  if (ui.food.wishOnly) return [...new Set(wishFoods().map(w => w.t))];
  const { tags, custom } = allDislikes(), mc = MEALC[ui.food.meal], { kind, taste, wallet } = ui.food;
  if (drinkOn()) return ANJU.filter(([n, c, f, tg]) => {
    if (ui.food.anju !== 'all' && c !== ui.food.anju) return false;
    if (wallet === 'tight' && !ANJU_CHEAP.has(n)) return false;
    if (wallet === 'rich' && ANJU_CHEAP.has(n)) return false;
    if (taste === 'spicy' && f !== 's') return false;
    if (taste === 'gentle' && f !== 'g') return false;
    if (tags.has('매운 음식') && f === 's') return false;
    if (tg && tg.split(',').some(x => tags.has(x))) return false;
    if (custom.some(x => x && n.includes(x))) return false;
    return true;
  }).map(r => r[0]);
  const fs = foodSet();
  return fs.list.filter(([n, k, f, m, tg]) => {
    if (!m.includes(mc)) return false;
    if (kind === 'rice' && (k === 'n' || k === 'x')) return false;
    if (kind === 'noodle' && (k === 'r' || k === 'x')) return false;
    if (wallet === 'tight' && !fs.cheap.has(n)) return false;
    if (wallet === 'rich' && fs.cheap.has(n)) return false;
    if (taste === 'spicy' && f !== 's') return false;
    if (taste === 'gentle' && f !== 'g') return false;
    if (tags.has('매운 음식') && f === 's') return false;
    if (tg && tg.split(',').some(x => tags.has(x))) return false;
    if (custom.some(c => c && n.includes(c))) return false;
    return true;
  }).map(r => r[0]);
}
function refreshWheel(keep) {
  if (spinning) return;
  const cand = candidates();
  if (keep && ui.wheel.length && ui.wheel.every(n => cand.includes(n)) && ui.wheel.length >= Math.min(8, cand.length)) { drawWheel(cand.length); return; }
  ui.wheel = shuffle(cand).slice(0, 8);
  drawWheel(cand.length);
}
const wheelLab = n => { const t = tr(n); return t.length > 16 && !/[^\x00-\x7f]/.test(t) ? t.slice(0, 15) + '…' : t; };
const wheelFs = t => Math.max(7, Math.min(13, 64 / Math.max(t.length * (/[^\x00-\x7f]/.test(t) ? 1 : 0.55), 1))).toFixed(1);
function drawWheel(total) {
  const svg = $('#wheel'), n = ui.wheel.length, R = 104;
  $('#bSpin').disabled = n === 0 || spinning;
  $('#bShuffle').disabled = total <= n;
  $('#wheelNote').textContent = ui.food.wishOnly ? (n ? `위시리스트 ${total}개 중 ${n}개로 돌려요.` : '먹고 싶은 것 위시리스트가 비어 있어요. 아래에서 담아 주세요.') : n === 0 ? '조건에 맞는 메뉴가 없어요. 밥/면·속 상태·지갑 사정을 바꾸거나, 싫어하는 음식을 줄여 보세요.' : total > n ? `후보 ${total}개 중 ${n}개를 올렸어요.` : '';
  $('#bWishFood').textContent = ui.food.wishOnly ? '다시 전체 메뉴로' : '위시에서만 돌리기';
  if (!n) { svg.innerHTML = `<circle r="${R}" class="f1"/><circle r="${R}" fill="none" class="rim"/>`; return; }
  if (n === 1) { svg.innerHTML = `<circle r="${R}" class="f0"/><text class="wt f0t" y="-60" text-anchor="middle" dominant-baseline="central" font-size="14">${esc(wheelLab(ui.wheel[0]))}</text><circle r="${R}" fill="none" class="rim"/>`; return; }
  const seg = 360 / n, pt = (a, r) => [(r * Math.sin(a * Math.PI / 180)).toFixed(2), (-r * Math.cos(a * Math.PI / 180)).toFixed(2)];
  let out = '';
  ui.wheel.forEach((name, i) => {
    const [x0, y0] = pt((i - 0.5) * seg, R), [x1, y1] = pt((i + 0.5) * seg, R);
    const cls = 'f' + ((i === n - 1 && i % 4 === 0) ? 2 : i % 4);
    out += `<path d="M0 0L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" class="${cls}"/>`;
    const ang = i * seg, lab = wheelLab(name), fs = wheelFs(lab);
    out += `<text class="wt ${cls}t" font-size="${fs}" text-anchor="middle" dominant-baseline="central" transform="rotate(${ang.toFixed(2)}) translate(0,-64) rotate(${ang > 180 ? 90 : -90})">${esc(lab)}</text>`;
  });
  svg.innerHTML = out + `<circle r="${R}" fill="none" class="rim"/>`;
}
function spin() {
  if (spinning || !ui.wheel.length) return;
  const n = ui.wheel.length, k = rnd(n), seg = 360 / n, meal = ui.food.meal;
  const jitter = (rnd(1000) / 1000 - 0.5) * seg * 0.6;
  const cur = ((wheelDeg % 360) + 360) % 360, target = ((360 - k * seg - jitter) % 360 + 360) % 360;
  wheelDeg += 360 * 5 + ((target - cur + 360) % 360);
  spinning = true; ui.foodPick = null; renderFoodResult();
  const hub = $('#bSpin'); hub.disabled = true; hub.textContent = '두근두근';
  const el = $('#wheelSpin');
  const done = () => { if (!spinning) return; spinning = false; hub.disabled = false; hub.textContent = '돌리기'; ui.foodPick = { n: ui.wheel[k], meal }; renderFoodResult(); };
  el.style.transform = `rotate(${wheelDeg}deg)`;
  if (reduceMotion()) { done(); return; }
  el.addEventListener('transitionend', done, { once: true });
  setTimeout(done, 4700);
}
function firstEmptyMeal(meal) {
  const pl = S.plan; if (!pl) return null;
  const p = pl.slots.find(q => { const it = pl.items['s' + q]; return it && it.type === 'meal' && it.meal === meal && !it.n; });
  return p == null ? null : p;
}
function renderFoodTarget() {
  const el = $('#foodTarget'), t = ui.food.target;
  if (t != null && !(S.plan && S.plan.items['s' + t])) ui.food.target = null;
  if (ui.food.target == null) { el.hidden = true; syncPressed(); return; }
  el.innerHTML = `<span>${esc(slotLabel(ui.food.target))} 메뉴를 골라요</span><button class="ghost sm" data-act="clearTarget">취소</button>`;
  el.hidden = false; syncPressed();
}
function renderFoodResult() {
  const fp = ui.foodPick, el = $('#foodResult');
  if (!fp) { el.innerHTML = ''; return; }
  const t = ui.food.target, slot = t != null ? t : firstEmptyMeal(fp.meal);
  const main = t != null ? '<button class="big" data-act="confirmFood">이걸로 확정</button>' : slot != null ? `<button class="big" data-act="confirmFood" data-p="${slot}">${esc(slotShort(slot))} 칸에 넣기</button>` : '';
  el.innerHTML = `<div class="fres"><p class="kick">${t != null ? esc(slotLabel(t)) + '은' : `오늘 ${MEALS[fp.meal]}은`}</p><b class="fname">${esc(fp.n)}</b>${mapLinks(fp.n, '근처 찾기')}<div class="acts">${main}<button class="ghost" data-act="spinAgain">다시 돌리기</button></div></div>`;
}
async function confirmFood(b) {
  const fp = ui.foodPick; if (!fp) return;
  const p = b && b.dataset.p != null ? +b.dataset.p : ui.food.target;
  if (p == null || !S.plan) return;
  ui.food.target = null; ui.foodPick = null; renderFoodResult(); renderFoodTarget();
  await updPlan({ [`items.s${p}`]: { type: 'meal', meal: fp.meal, n: fp.n, by: S.uid, at: Date.now() } }, 'meal');
  toast(`${slotLabel(p)}은 ${fp.n}!`); setTab('date');
}
function spinFor(p) {
  ui.food.target = p; ui.food.meal = SLOTS[P(p).i].meal; ui.foodPick = null;
  setTab('food'); refreshWheel(false); renderFoodResult(); renderFoodTarget();
}
function renderExcl() {
  if (ui.food.wishOnly) { $('#exclLine').textContent = '위시리스트 메뉴로만 돌려요. 밥/면·속 상태·지갑 사정은 따지지 않아요.'; return; }
  const { tags, custom } = allDislikes(), list = [...tags, ...custom];
  $('#exclLine').innerHTML = list.length ? `빼고 돌려요: <b>${list.map(esc).join(', ')}</b> <button class="stop" data-tab="us">수정</button>` : '싫어하는 음식은 <button class="stop" data-tab="us">우리 탭</button>에서 미리 골라두면 빠져요.';
}

/* ---------- 브리핑 ---------- */
function renderBrief() {
  const el = $('#briefBody'), pl = S.plan;
  if (!pl) {
    el.innerHTML = `<div class="empty"><img class="mascot" src="img/pair.webp" width="844" height="547" alt="">
      <h2 class="h">브리핑이 아직 비어 있어요</h2><p>홈으로 들어가 ‘오늘 뭐하지?’ 탭을 눌러주세요. 여기에 계획이 모여요.</p>
      <div class="acts"><button class="big" data-tab="date">코스 정하러 가기</button></div></div>`;
    $('#fixPanel').hidden = true; return;
  }
  const missing = pl.slots.filter(p => { const it = pl.items['s' + p]; return it && it.type === 'meal' && !it.n; }).length;
  const lastDay = pl.startDate ? addDays(pl.startDate, P(pl.slots[pl.slots.length - 1]).d) : pl.date;
  el.innerHTML = `<p class="kick">${pl.occasion ? esc(pl.occasion) + ' · ' : ''}${pl.startDate ? dateLabel(pl.startDate) : dateLabel(pl.date) + '에 짠 계획'} · ${esc(planRangeText(pl))}</p><div class="hrow"><h2 class="h">${pl.days > 1 && new Set(pl.slots.map(p => P(p).d)).size > 1 ? '우리 데이트 브리핑' : '오늘의 데이트 브리핑'}</h2><img class="mascot tile" src="img/tile-blanket.webp" width="337" height="286" alt=""></div>
    ${lastDay < ymd() ? '<p class="warn">지난 계획이에요. 기록장에 남기고 새로 시작해 보세요.</p>' : ''}
    ${missing ? `<p class="warn">아직 안 정한 식사가 ${missing}끼 있어요. 아래에서 룰렛을 돌려요.</p>` : ''}
    <div class="briefWin" id="briefWin">
    ${planDaysHtml(pl, 'brief')}
    ${planBudgetHtml(pl)}
    ${pl.note ? `<div class="note"><b>AI 메모</b>${esc(pl.note)}${pl.prev ? ' <button class="stop" data-act="undoFix">되돌리기</button>' : ''}</div>` : ''}
    <div class="acts"><button class="big" data-act="openFix">마음에 안 들어요</button><button class="ghost" data-act="openRec">기록장에 남기기</button><button class="ghost" data-act="copyBrief">텍스트 복사</button><button class="ghost" data-act="saveBriefImg">이미지 저장</button><button class="ghost" data-act="resetPlan">새로 시작</button></div>
    </div>`;
  renderFixSlots();
}
function renderFixSlots() {
  const pl = S.plan; if (!pl) return;
  const opts = pl.slots.filter(p => { const it = pl.items['s' + p]; return it && (it.type === 'act' || it.n); })
    .map(p => { const it = pl.items['s' + p]; return ['s' + p, `${slotShort(p)} · ${it.type === 'act' ? it.t : it.n}`]; });
  opts.push(['all', '전체 분위기']);
  ui.fix.sel = ui.fix.sel.filter(x => opts.some(o => o[0] === x));
  $('#fixSlots').innerHTML = opts.map(([v, l]) => `<button data-set="fix.sel" data-multi="0" data-v="${esc(v)}">${esc(l)}</button>`).join('');
  syncPressed();
}
function briefText(pl) {
  return `[오늘 뭐하지?] ${planRangeText(pl)}\n` + pl.slots.map(p => { const it = pl.items['s' + p]; return `${slotShort(p)} · ${it.type === 'act' ? it.t + (it.c ? ' (' + it.c + ')' : '') : (it.n || '미정')}`; }).join('\n');
}
/* ---------- 기록장 ---------- */
const photoCache = {}, photoLoading = {};
const stars = n => (n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '');
const recOf = planId => S.briefs.find(b => b.planId != null && b.planId === planId) || null;
function rateOf(b, id) { const r = b.rates || {}; const k = Object.keys(r).find(x => resolve(x) === resolve(id)); return k ? r[k] : null; }
function freshRec() { return { editId: null, stars: 0, photos: [], have: 0 }; }
function setBv(v) {
  ui.bv = v;
  $$('[data-bv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bv === v)));
  ['brief', 'rec', 'led'].forEach(x => { $('#bv-' + x).hidden = x !== v; });
  if (v === 'rec') $$('#history details[open]').forEach(d => loadPhotos(d.dataset.id));
}
function openRec() {
  const pl = S.plan; if (!pl) return;
  const ex = recOf(pl.createdAt);
  if (ex) { editRec(ex.id); return; }
  ui.rec = freshRec();
  showRecForm('기록장에 남기기', `${dateLabel(pl.startDate || pl.date)} · ${planRangeText(pl)}`, '');
}
function editRec(id) {
  const r = S.briefs.find(b => b.id === id); if (!r) return;
  const mine = rateOf(r, S.uid) || {};
  ui.rec = { ...freshRec(), editId: id, stars: mine.stars || 0, have: r.photoN || 0 };
  showRecForm(mine.at ? '내 후기 고치기' : '내 후기 남기기', `${dateLabel(r.date)}${r.range ? ' · ' + r.range : ''}`, mine.text || '');
}
function showRecForm(title, sub, text) {
  setTab('brief'); setBv('rec');
  $('#recT').textContent = title; $('#recSub').textContent = sub; $('#recText').value = text; $('#recMsg').textContent = '';
  renderRecForm();
  $('#recForm').hidden = false;
  $('#recForm').scrollIntoView({ behavior: smooth(), block: 'start' });
}
function renderRecForm() {
  const r = ui.rec, left = 3 - r.have - r.photos.length;
  $('#recStars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button class="star" data-act="star" data-n="${n}" aria-pressed="${n <= r.stars}" aria-label="별 ${n}개">★</button>`).join('');
  $('#recThumbs').innerHTML = r.photos.map((ph, i) => `<span class="th"><img src="${ph.data}" alt="고른 사진 ${i + 1}"><button data-act="rmPhoto" data-i="${i}" aria-label="사진 ${i + 1} 빼기">×</button></span>`).join('');
  $('#recPhotoLab').textContent = left > 0 ? `사진 고르기 (${left}장 더)` : '사진은 3장까지예요';
  $('#recPhotos').disabled = left <= 0; $('#recPhotoLab').classList.toggle('off', left <= 0);
}
async function compress(file) {
  let src, url;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { url = URL.createObjectURL(file); src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = url; }); }
  try {
    const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
    for (const [m, q] of [[1080, 0.7], [900, 0.6], [720, 0.5]]) {
      const k = Math.min(1, m / Math.max(sw, sh)), cw = Math.max(1, Math.round(sw * k)), ch = Math.max(1, Math.round(sh * k));
      const c = document.createElement('canvas'); c.width = cw; c.height = ch;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.drawImage(src, 0, 0, cw, ch);
      const data = c.toDataURL('image/jpeg', q);
      if (data.length < 700000) return { data, w: cw, h: ch };
    }
    throw new Error('too big');
  } finally { if (src && src.close) src.close(); if (url) URL.revokeObjectURL(url); }
}
async function addPhotos(files) {
  const left = 3 - ui.rec.have - ui.rec.photos.length;
  if (files.length > left) toast(left > 0 ? `사진은 ${left}장만 더 넣을 수 있어요` : '사진은 3장까지예요');
  if (left <= 0) return;
  $('#recMsg').textContent = '사진 크기를 줄이는 중…';
  for (const f of files.slice(0, left)) { try { ui.rec.photos.push(await compress(f)); } catch (e) { console.warn(e); toast('이 사진은 넣을 수 없어요'); } }
  $('#recMsg').textContent = ''; renderRecForm();
}
function markWishDone(pl) {
  const ids = new Set(), names = new Set();
  for (const it of Object.values(pl.items || {})) { if (!it) continue; if (it.wish) ids.add(it.wish); if (it.type === 'meal' && it.n) names.add(it.n); if (it.type === 'act' && it.t) names.add(it.t); }
  for (const x of S.wish) if (!x.done && (ids.has(x.id) || names.has(x.t))) updWish(x.id, { done: true, doneAt: Date.now() });
}
async function saveRec(btn) {
  const r = ui.rec, text = $('#recText').value.trim().slice(0, 100);
  if (!r.stars && !text && !r.photos.length) { $('#recMsg').textContent = '별점이나 한마디, 사진 중 하나는 남겨 주세요.'; return; }
  const rate = { stars: r.stars, text, at: Date.now() };
  let id = r.editId, ok;
  busy(btn, true, '저장하는 중…');
  if (id) {
    const f = { [`rates.${S.uid}`]: rate };
    if (r.photos.length) f.photoN = r.have + r.photos.length;
    S.briefs = S.briefs.map(b => (b.id === id ? applyFields(b, f) : b)); renderHistory();
    ok = await w(() => S.st.update(CP() + '/briefs/' + id, f));
  } else {
    const pl = S.plan; if (!pl) { busy(btn, false); return; }
    id = nid();
    ok = await saveBriefDoc(id, { planId: pl.createdAt, date: pl.startDate || pl.date, range: planRangeText(pl), occasion: pl.occasion || '', plan: { slots: pl.slots, items: pl.items, prefs: pl.prefs, days: pl.days, startDate: pl.startDate || null }, note: pl.note || '', rates: { [S.uid]: rate }, photoN: r.photos.length, createdAt: Date.now(), by: S.uid });
    if (ok) markWishDone(pl);
  }
  if (ok && r.photos.length) {
    const added = [];
    for (const ph of r.photos) {
      const pid = nid(), doc = { recId: id, data: ph.data, w: ph.w, h: ph.h, createdAt: Date.now(), by: S.uid };
      if (await w(() => S.st.set(CP() + '/photos/' + pid, doc))) added.push({ id: pid, ...doc });
    }
    if (photoCache[id] || !r.editId) photoCache[id] = [...(photoCache[id] || []), ...added];
  }
  busy(btn, false);
  if (!ok) return;
  notifyPartner('record');
  $('#recForm').hidden = true; ui.rec = freshRec();
  toast('기록장에 남겼어요'); renderHistory(); renderBrief();
}
function photosHtml(id, n) {
  const l = photoCache[id];
  if (!l) return `<span class="phph">사진 ${n}장 불러오는 중…</span>`;
  if (!l.length) return '<span class="phph">사진을 불러오지 못했어요</span>';
  return l.map((ph, i) => `<button class="phb" data-act="viewPhoto" data-rec="${esc(id)}" data-i="${i}" aria-label="사진 ${i + 1} 크게 보기"><img src="${ph.data}" alt="" loading="lazy"></button>`).join('');
}
async function loadPhotos(id) {
  const b = S.briefs.find(x => x.id === id);
  if (!b || !b.photoN || photoCache[id] || photoLoading[id]) return;
  photoLoading[id] = true;
  try { photoCache[id] = (await S.st.listWhere(CP() + '/photos', 'recId', id)).sort((a, c) => (a.createdAt || 0) - (c.createdAt || 0)); }
  catch (e) { console.warn(e); }
  photoLoading[id] = false;
  const box = document.querySelector(`.ph[data-rec="${CSS.escape(id)}"]`); if (box) box.innerHTML = photosHtml(id, b.photoN);
}
function renderHistory() {
  const el = $('#history'); if (!el) return;
  if (!S.briefs.length) { el.innerHTML = '<p class="small">브리핑에서 ‘기록장에 남기기’를 누르면 별점·한마디·사진과 함께 여기에 쌓여요.</p>'; return; }
  const open = new Set($$('#history details[open]').map(d => d.dataset.id));
  el.innerHTML = S.briefs.map(b => {
    const pl = b.plan || { slots: [], items: {}, prefs: [] };
    const titles = pl.slots.map(p => { const it = pl.items['s' + p] || {}; return it.type === 'act' ? it.t : it.n; }).filter(Boolean);
    const rs = Object.entries(b.rates || {}), sc = rs.filter(([, r]) => r.stars), avg = sc.length ? Math.round(sc.reduce((a, [, r]) => a + r.stars, 0) / sc.length) : 0;
    const mine = rateOf(b, S.uid);
    const rates = rs.map(([u, r]) => `<div class="rate"><b>${esc(nickOf(u))}</b>${r.stars ? `<span class="st" aria-label="별 ${r.stars}개">${stars(r.stars)}</span>` : ''}${r.text ? `<p>${esc(r.text)}</p>` : ''}</div>`).join('');
    const waiting = partnerId() && !rateOf(b, partnerId()) ? `<p class="small">${esc(nickOf(partnerId()))}님 후기를 기다리는 중이에요.</p>` : '';
    return `<details class="hi" data-id="${esc(b.id)}"${open.has(b.id) ? ' open' : ''}><summary><b>${dateLabel(b.date)}${b.occasion ? ' · ' + esc(b.occasion) : ''}</b><span>${avg ? `<i class="st">${stars(avg)}</i> ` : ''}${titles.map(esc).join(' → ')}${b.photoN ? ` · 사진 ${b.photoN}` : ''}</span></summary>
      ${rates ? `<div class="rates">${rates}</div>` : ''}${waiting}
      ${b.photoN ? `<div class="ph" data-rec="${esc(b.id)}">${photosHtml(b.id, b.photoN)}</div>` : ''}
      ${planDaysHtml(pl, 'view')}
      <div class="acts" style="margin:12px 0 14px"><button class="ghost sm" data-act="editRec" data-id="${esc(b.id)}">${mine ? '내 후기 고치기 · 사진 추가' : '내 후기 남기기'}</button><button class="ghost sm" data-act="delBrief" data-id="${esc(b.id)}">삭제</button></div></details>`;
  }).join('');
  if (ui.bv === 'rec') $$('#history details[open]').forEach(d => loadPhotos(d.dataset.id));
}

/* ---------- 비용 · 가계부 ---------- */
function saveCost(id, d) { S.costs = upsert('costs', id, d); renderCosts(); renderLedger(); return w(() => S.st.set(CP() + '/costs/' + id, d)); }
function delCost(id) { S.costs = S.costs.filter(c => c.id !== id); renderCosts(); renderLedger(); return w(() => S.st.del(CP() + '/costs/' + id)); }
const planCosts = pl => S.costs.filter(c => c.type !== 'settle' && c.planId != null && c.planId === pl.createdAt);
function balanceOf(list) { // + 이면 상대가 나에게 줄 돈
  let net = 0;
  for (const c of list) {
    const a = +c.amount || 0, mine = resolve(c.payer) === S.uid;
    if (c.type === 'settle') net += mine ? a : -a;
    else if (c.split === 'half') net += mine ? a / 2 : -a / 2;
  }
  return Math.round(net);
}
function balanceText(net) {
  const p = partnerId(), pn = p ? nickOf(p) + '님' : '상대';
  if (!net) return '주고받을 돈 없이 딱 맞아요';
  return net > 0 ? `${pn}이 나에게 ${won(net)} 주면 딱 맞아요` : `내가 ${pn}에게 ${won(-net)} 주면 딱 맞아요`;
}
function costRow(c, withDate) {
  const settle = c.type === 'settle';
  const sub = settle ? `${esc(nickOf(c.payer))} → ${esc(nickOf(c.to))}` : `${esc(nickOf(c.payer))} 냄 · ${c.split === 'half' ? '반반' : '한 사람이 쏨'}`;
  return `<li class="${settle ? 'settle' : ''}"><div><b>${settle ? '정산했어요' : esc(c.t)}</b><span class="by">${withDate && c.date ? shortD(c.date) + ' · ' : ''}${sub}</span></div><span class="amt">${won(c.amount)}</span><button class="x" data-act="delCost" data-id="${esc(c.id)}" aria-label="${esc(settle ? '정산' : c.t)} 지우기">×</button></li>`;
}
function payerChips(k) {
  const el = $(k === 'cost' ? '#pcPayer' : '#ledPayer'); if (!el) return;
  const p = partnerId(); if (!p && ui[k].payer === 'partner') ui[k].payer = 'me';
  el.innerHTML = `<button data-set="${k}.payer" data-v="me">${esc(nickOf(S.uid))}</button>${p ? `<button data-set="${k}.payer" data-v="partner">${esc(nickOf(p))}</button>` : ''}`;
  syncPressed();
}
function renderCosts() {
  const box = $('#planCosts'); if (!box) return;
  const pl = S.plan; box.hidden = !pl; if (!pl) return;
  const list = planCosts(pl), total = list.reduce((a, c) => a + (+c.amount || 0), 0);
  $('#pcList').innerHTML = list.length ? `<ul class="cl">${list.map(c => costRow(c)).join('')}</ul><p class="sum">이번 데이트 총 <b>${won(total)}</b><br>${esc(balanceText(balanceOf(list)))}</p>` : '<p class="small">이번 데이트에 쓴 돈을 적으면 누가 얼마 보내면 되는지 계산해 줘요. 가계부에도 같이 모여요.</p>';
  payerChips('cost');
}
function addCost(k) {
  const pre = k === 'cost' ? '#pc' : '#led', tEl = $(pre + 'T'), aEl = $(pre + 'Amt');
  const t = tEl.value.trim().slice(0, 30), amount = Math.round(+String(aEl.value).replace(/[^\d]/g, ''));
  if (!t) { tEl.focus(); toast('어디에 썼는지 적어 주세요'); return; }
  if (!amount || amount > 100000000) { aEl.focus(); toast('금액을 숫자로 적어 주세요'); return; }
  const pl = S.plan, o = ui[k];
  const payer = o.payer === 'partner' && partnerId() ? partnerId() : S.uid;
  const date = k === 'cost' ? (pl && (pl.startDate || pl.date)) || ymd() : ($('#ledDate').value || ymd());
  tEl.value = ''; aEl.value = '';
  saveCost(nid(), { type: 'cost', t, amount, payer, split: o.split === 'treat' ? 'treat' : 'half', date, planId: k === 'cost' && pl ? pl.createdAt : null, createdAt: Date.now(), by: S.uid });
  toast('적었어요');
}
function settleUp(btn) {
  const net = balanceOf(S.costs), p = partnerId();
  if (!net) return;
  if (!p) { toast('상대가 들어온 뒤에 정산할 수 있어요'); return; }
  confirm2(btn, `${won(Math.abs(net))} 주고받았어요? 한 번 더`, () => {
    saveCost(nid(), { type: 'settle', t: '정산', amount: Math.abs(net), payer: net > 0 ? p : S.uid, to: net > 0 ? S.uid : p, split: 'none', date: ymd(), planId: null, createdAt: Date.now(), by: S.uid });
    toast('정산 완료! 다시 0원부터 세요');
  });
}
function renderLedger() {
  const el = $('#ledBody'); if (!el) return;
  const net = balanceOf(S.costs);
  $('#ledBal').innerHTML = `<p class="bal">${esc(balanceText(net))}</p>${net ? '<button class="big" data-act="settle">정산했어요</button>' : ''}`;
  const by = {};
  for (const c of S.costs) (by[(c.date || ymd()).slice(0, 7)] ||= []).push(c);
  const months = Object.keys(by).sort().reverse();
  const open = new Set($$('#ledBody details[open]').map(d => d.dataset.m)), first = !el.dataset.drawn;
  el.dataset.drawn = '1';
  el.innerHTML = months.length ? months.map((m, i) => {
    const l = by[m].sort((a, c) => (c.date || '').localeCompare(a.date || '') || (c.createdAt || 0) - (a.createdAt || 0));
    const spent = l.filter(c => c.type !== 'settle').reduce((a, c) => a + (+c.amount || 0), 0), [y, mm] = m.split('-');
    return `<details class="mon" data-m="${m}"${open.has(m) || (first && i === 0) || (!open.size && i === 0) ? ' open' : ''}><summary><b>${+y}년 ${+mm}월</b><span>${won(spent)} 썼어요</span></summary><ul class="cl">${l.map(c => costRow(c, true)).join('')}</ul></details>`;
  }).join('') : '<p class="small">아직 적은 돈이 없어요. 데이트 비용을 적으면 달마다 모아서 보여줘요.</p>';
  if (document.activeElement !== $('#ledDate') && !$('#ledDate').value) $('#ledDate').value = ymd();
  payerChips('led');
}

/* ---------- AI ---------- */
function aiErr(e) {
  const c = e && e.code, m = String((e && (e.message || e.code)) || '');
  if (c === 'noai') return S.st && S.st.mode === 'demo' ? 'AI는 Firebase를 연결한 뒤에 쓸 수 있어요.' : 'AI 설정이 아직 안 됐어요. 안내서의 AI 설정 단계를 확인해 주세요.';
  if (c === 'cancelled' || (e && e.name === 'AbortError')) return '멈췄어요.';
  if (c === 'invalid_json' || c === 'bad_shape') return '답을 정리하지 못했어요. 한 번 더 눌러 주세요.';
  if (/429|quota|RESOURCE_EXHAUSTED|rate/i.test(m)) return '오늘 무료 AI 사용 한도에 닿았어요. 잠시 뒤나 내일 다시 해 주세요.';
  if (/app.?check|appCheck|attest/i.test(m)) return 'AI 보안 설정(App Check)이 아직 안 됐어요. 안내서를 확인해 주세요.';
  if (/SAFETY|blocked/i.test(m)) return 'AI가 이 요청에는 답하지 않았어요. 내용을 바꿔서 다시 해 주세요.';
  return '연결에 문제가 있었어요. 다시 해 주세요.';
}
async function askAI(prompt, stat, stopBtn, images) {
  prompt += aiLangNote();
  if (!S.st.hasAI) throw { code: 'noai' };
  aiCtl = new AbortController(); stopBtn.hidden = false;
  stat.textContent = 'AI가 생각하는 중… 보통 10~40초 걸려요.';
  const ctl = aiCtl;
  try {
    const res = await S.st.ai(prompt, n => { if (!ctl.signal.aborted) stat.textContent = `AI가 작성하는 중… ${n.toLocaleString('ko-KR')}자`; }, ctl.signal, images);
    if (ctl.signal.aborted) throw { code: 'cancelled' };
    return res;
  } finally { aiCtl = null; stopBtn.hidden = true; }
}
async function runFix(btn) {
  const st = $('#fixStatus'), pl = S.plan;
  if (!pl || aiCtl) return;
  if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
  if (!ui.fix.sel.length) { st.textContent = '바꿀 칸을 하나 이상 골라 주세요.'; return; }
  const rows = pl.slots.map(p => { const it = pl.items['s' + p], pr = pl.prefs[P(p).d] || {}; return `- key=s${p} | ${slotLabel(p)} | ${it.type === 'act' ? `활동 | ${PLACES[it.place]} | ${MOODS[pr.mood]} | ${BUDGETS[pr.budget]} | ${it.t} | ${it.d || ''} | ${it.c || ''}` : `식사 | ${it.n || '미정'}`}${it.resv ? ' | 예약된 칸이라 바꾸지 마' : ''}`; }).join('\n');
  const sel = ui.fix.sel.map(k => (k === 'all' ? '전체 분위기(필요한 칸을 골라 바꿔도 됨)' : 'key=' + k)).join(', ');
  const prompt = `너는 결정장애 커플을 돕는 데이트 플래너야. 아래 데이트 계획에서 두 사람이 마음에 안 든다고 고른 칸만 새로 바꿔줘. 고르지 않은 칸은 바꾸지 마.

[조건]
- 주로 노는 동네: ${(S.couple && S.couple.area) || '정하지 않음'}
- 계절: ${season()} (${ymd()})
- 두 사람이 싫어하는 음식(메뉴에 절대 넣지 마): ${dislikeText()}

[현재 계획]
${rows}

[바꿀 칸] ${sel}
[마음에 안 드는 이유] ${ui.fix.why.join(', ') || '없음'} ${($('#fixText').value || '').trim().slice(0, 300)}

[규칙]
- 활동 칸은 그 칸의 장소(밖에서/집에서)·무드·예산과 시간대를 지켜. 큰 이벤트(골프·클라이밍·놀이공원·원데이 클래스 등)는 하루 1개(색다르게는 2개)를 넘기지 말고, 큰 활동이 있는 날엔 나머지를 산책·휴식 위주로. 밤(저녁 이후) 칸에는 낮에 하는 체험·클래스·골프·승마·놀이공원처럼 밤에 하기 힘든 것은 넣지 마. 저녁 이후 활동은 늦게까지 하는 곳이나 집에서 할 수 있는 것만.
- 활동: t는 짧은 제목, d는 1~2문장 설명, c는 2인 예상 비용(예: "2인 3~5만원").
- 식사 칸: t는 메뉴 이름만, d는 고른 이유 한 줄, c는 빈 문자열. 식사 칸이 '미정'이면 바꾸지 마.
- 실존하는 지역·명소 이름은 써도 되지만, 확실하지 않은 가게 이름은 지어내지 마. 한국어로.

JSON으로만 답해:
{"changes":[{"key":"s1","t":"...","d":"...","c":"..."}],"note":"무엇을 왜 바꿨는지 한두 문장"}`;
  busy(btn, true, 'AI가 고치는 중…');
  try {
    const res = await askAI(prompt, st, $('#bFixStop'));
    if (!res || !Array.isArray(res.changes)) throw { code: 'bad_shape' };
    const items = clone(pl.items); let n = 0;
    for (const ch of res.changes) {
      const k = String((ch && ch.key) || ''), it = items[k], t = String((ch && ch.t) || '').slice(0, 60);
      if (!it || !t || it.resv) continue;
      if (it.type === 'act') items[k] = { type: 'act', place: it.place, t, d: String(ch.d || '').slice(0, 220), c: String(ch.c || '').slice(0, 40) };
      else if (it.n) items[k] = { type: 'meal', meal: it.meal, n: t, why: String(ch.d || '').slice(0, 120), by: 'ai', at: Date.now() };
      else continue;
      n++;
    }
    if (!n) { st.textContent = '바뀐 칸이 없어요. 이유를 조금 더 적어서 다시 해 주세요.'; return; }
    await updPlan({ items, note: String(res.note || '고른 칸을 바꿨어요.').slice(0, 300), prev: { items: pl.items } });
    st.textContent = ''; ui.fix = { sel: [], why: [] }; $('#fixText').value = ''; $('#fixPanel').hidden = true; syncPressed();
    toast(`${n}칸 바꿨어요`); $('#briefBody').scrollIntoView({ behavior: smooth() });
  } catch (e) { st.textContent = aiErr(e); }
  finally { busy(btn, false); }
}
function undoFix() { const pl = S.plan; if (pl && pl.prev) updPlan({ items: pl.prev.items, note: '', prev: null }).then(ok => ok && toast('되돌렸어요')); }

/* ---------- 여행 ---------- */
function surveyOf(id) { const p = profile(id); return p && p.survey && p.survey.a; }
function surveyText(id) { const a = surveyOf(id); if (!a) return `${nickOf(id)}: (아직 설문 안 함)`; return `${nickOf(id)}: ` + SURVEY.map(q => `${q.q} → ${[].concat(a[q.k] || '무응답').join(', ')}`).join(' / '); }
function renderTripStatus() {
  if (!S.code) return;
  const p = partnerId();
  const card = (id, mine) => { const done = !!surveyOf(id); return `<div class="pp"><b>${esc(nickOf(id))}${mine ? '<span class="me">나</span>' : ''}</b><span class="st ${done ? 'ok' : ''}">${done ? '설문 완료' : mine ? '아직 안 했어요' : '기다리는 중'}</span>${mine ? `<br><button data-act="openSurvey">${done ? '다시 하기' : '설문하기 (1분)'}</button>` : ''}</div>`; };
  $('#surveyStatus').innerHTML = `<div class="ppl">${card(S.uid, true)}${p ? card(p, false) : '<div class="pp"><b>상대방</b><span class="st">아직 입장 전이에요</span></div>'}</div>`;
}
function openSurvey() {
  ui.survey = { ...(surveyOf(S.uid) || {}) };
  $('#surveyQs').innerHTML = SURVEY.map(q => `<fieldset class="q"><legend>${esc(q.q)}</legend><div class="chips${!q.multi && q.o.length === 3 ? ' tri' : ''}">${q.o.map(o => `<button data-set="survey.${q.k}" data-v="${esc(o)}"${q.multi ? ` data-multi="${q.multi}"` : ''}>${esc(o)}</button>`).join('')}</div></fieldset>`).join('');
  $('#surveyForm').hidden = false; $('#surveyMsg').textContent = ''; syncPressed();
  $('#surveyForm').scrollIntoView({ behavior: smooth(), block: 'start' });
}
async function saveSurvey() {
  const miss = SURVEY.filter(q => { const v = ui.survey[q.k]; return q.multi ? !(Array.isArray(v) && v.length) : !v; });
  if (miss.length) { $('#surveyMsg').textContent = `‘${miss[0].q}’에 답해 주세요.`; return; }
  $('#surveyForm').hidden = true;
  if (await updProfile({ survey: { a: { ...ui.survey }, at: Date.now() } })) toast('설문을 저장했어요');
  renderTripStatus();
}
/* ---------- 여행 테마 팝업 ---------- */
const themeKey = s => String(s).toLowerCase().replace(/[\s·]/g, '');
function themeCnt() { return (ui.trip.theme || []).length; }
function renderThemeSummary() {
  const t = ui.trip.theme || [];
  $('#ttCount').textContent = t.length ? `${t.length}개 선택됨` : '선택 안 함';
  $('#ttCount').classList.toggle('none', !t.length);
  $('#tt').innerHTML = t.length ? t.map(x => `<button class="tchip" data-act="dropTheme" data-v="${esc(x)}" aria-label="${esc(x)} 빼기"><span aria-hidden="true">${THEME_ICON[x] || ''}</span>${esc(x)}<b aria-hidden="true">×</b></button>`).join('') : '<p class="small tnone">선택된 테마가 없어요. 비워두면 AI가 알아서 골라요.</p>';
  $('#bTheme').textContent = '테마 변경하기';
  const done = $('#bThemeDone'); if (done) done.textContent = `완료 · ${t.length}/2`;
}
function renderThemeGrid() {
  const q = themeKey($('#themeQ').value);
  const list = TRIPC.theme.filter(n => !q || themeKey(n).includes(q));
  $('#themeHead').textContent = q ? `검색 결과 ${list.length}개` : '추천 테마';
  $('#themeGrid').innerHTML = list.map(n => `<button data-set="trip.theme" data-multi="2" data-v="${esc(n)}" aria-pressed="false"><span class="ti" aria-hidden="true">${THEME_ICON[n] || ''}</span><span>${esc(n)}</span><i class="ck" aria-hidden="true"></i></button>`).join('');
  $('#themeNone').hidden = list.length > 0;
  syncPressed();
}
function openTheme() { $('#themeQ').value = ''; renderThemeGrid(); renderThemeSummary(); $('#themeModal').hidden = false; document.body.classList.add('noscroll'); $('#bThemeClose').focus(); }
function closeTheme() { if ($('#themeModal').hidden) return; $('#themeModal').hidden = true; document.body.classList.remove('noscroll'); renderThemeSummary(); $('#bTheme').focus(); }
function renderStaticChips() {
  const g = (id, key, multi) => { $('#' + id).innerHTML = TRIPC[key].map(o => `<button data-set="trip.${key}" data-v="${esc(o)}"${multi ? ` data-multi="${multi}"` : ''}>${esc(o)}</button>`).join(''); };
  g('tw', 'where'); g('tgo', 'go'); renderThemeSummary();
  [['tdSel', 'days'], ['tbSel', 'budget']].forEach(([id, key]) => {
    const el = $('#' + id);
    el.innerHTML = TRIPC[key].map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
    el.value = ui.trip[key];
    el.onchange = () => { ui.trip[key] = el.value; };
  });
  $('#fixWhy').innerHTML = FIXWHY.map(o => `<button data-set="fix.why" data-multi="0" data-v="${esc(o)}">${esc(o)}</button>`).join('');
  $('#tripFixWhy').innerHTML = TFIXWHY.map(o => `<button data-set="tfix.why" data-multi="0" data-v="${esc(o)}">${esc(o)}</button>`).join('');
}
function tripCond() { return { where: ui.trip.where, go: ui.trip.go || '상관없음', days: ui.trip.days, budget: ui.trip.budget, theme: [...(ui.trip.theme || [])], dest: $('#tDest').value.trim().slice(0, 40), when: $('#tWhen').value, from: $('#tFrom').value.trim().slice(0, 20) || '서울', extra: $('#tExtra').value.trim().slice(0, 300) }; }
function condText(c) { return `- 지역: ${c.where}${c.dest ? ` / 가고 싶은 곳: ${c.dest}` : ''}\n- 기간: ${c.days} (총 ${DAYN[c.days] || 2}일)\n- 2인 총예산: ${c.budget}\n- 테마: ${c.theme.join(', ') || '자유'}\n- 시기: ${c.when}\n- 이동 수단: ${c.go && c.go !== '상관없음' ? c.go : '상관없음 (AI가 알맞게 고르되, 자차가 없을 수 있으니 자차·렌터카는 넣지 말고 대중교통·비행기·기차로)'}\n- 출발지: ${c.from}\n- 추가 요청: ${c.extra || '없음'}`; }
const PLAN_SHAPE = '{"title":"여행 제목","destination":"목적지","summary":"한 줄 요약","analysis":{"type":"두 사람 여행 궁합 한 줄 (예: 계획러 × 즉흥러)","good":["잘 맞는 점"],"adjust":["다른 점과 일정에서 어떻게 맞췄는지"]},"budget":[{"item":"교통","won":180000}],"days":[{"day":1,"title":"그날의 주제","items":[{"time":"오전","title":"일정","desc":"1~2문장","tip":"짧은 팁"}]}],"stay":{"area":"숙소 위치","why":"이유"},"tips":["준비 팁"]}';
function normPlan(r) {
  const s = (v, max) => String(v ?? '').slice(0, max || 300), arr = v => (Array.isArray(v) ? v : []);
  if (!r || typeof r !== 'object' || !Array.isArray(r.days) || !r.days.length) return null;
  return {
    title: s(r.title, 80) || '우리 여행', destination: s(r.destination, 60), summary: s(r.summary, 300),
    analysis: { type: s(r.analysis && r.analysis.type, 80), good: arr(r.analysis && r.analysis.good).slice(0, 5).map(x => s(x)), adjust: arr(r.analysis && r.analysis.adjust).slice(0, 5).map(x => s(x)) },
    budget: arr(r.budget).slice(0, 8).map(b => ({ item: s(b && b.item, 20), won: Math.max(0, Math.round(Number(b && b.won) || 0)) })).filter(b => b.item),
    days: arr(r.days).slice(0, 10).map((d, i) => ({ day: i + 1, title: s(d && d.title, 60), items: arr(d && d.items).slice(0, 8).map(it => ({ time: s(it && it.time, 10), title: s(it && it.title, 60), desc: s(it && it.desc, 240), tip: s(it && it.tip, 160) })) })),
    stay: r.stay && typeof r.stay === 'object' && r.stay.area ? { area: s(r.stay.area, 80), why: s(r.stay.why, 200) } : null,
    tips: arr(r.tips).slice(0, 6).map(x => s(x, 160)), changeNote: s(r.changeNote, 300)
  };
}
async function runTrip(btn) {
  const st = $('#tripStatus');
  if (aiCtl) return;
  if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
  const ids = members();
  if (!ids.some(id => surveyOf(id))) { st.textContent = '먼저 위에서 성향 설문을 한 명 이상 해 주세요.'; return; }
  const c = tripCond(), n = DAYN[c.days] || 2;
  const prompt = `너는 커플 여행 플래너야. 두 사람의 여행 성향 설문과 여행 조건을 분석해서, 둘 다 만족할 여행 계획을 짜줘.

[여행 조건]
${condText(c)}

[두 사람의 성향 설문] ('밸런스 맞춰서'는 양쪽의 중간이라는 뜻)
${ids.map(surveyText).join('\n')}
- 두 사람이 싫어하는 음식: ${dislikeText()}

[규칙]
- days는 정확히 ${n}개(day 1~${n}). 하루 3~5개 일정, time은 "오전/점심/오후/저녁/밤" 중 하나.
- 성향이 다른 부분은 일정 안에서 어떻게 맞췄는지 analysis.adjust에 구체적으로 써. 한 사람만 설문했으면 그 사람 성향 위주로 하고 그렇다고 밝혀.
- budget은 교통·${n > 1 ? '숙박·' : ''}식비·체험/입장·기타 항목별 2인 원화 금액(won은 숫자). 합계가 예산 범위 안에 들어가게. 대략적인 추정치로.
- ${n > 1 ? 'stay에 숙소 지역과 이유를 써.' : '당일치기이므로 stay는 null.'}
- 실존 지역·명소 이름은 써도 되지만, 확실하지 않은 가게·숙소 이름은 지어내지 말고 "OO역 근처 감성 숙소"처럼 써.
- 지역이 'AI 추천'이고 가고 싶은 곳이 비어 있으면, 출발지·예산·기간·성향에 맞는 곳을 골라.
- 한국어로.

JSON으로만 답해. 형식:
${PLAN_SHAPE}`;
  busy(btn, true, 'AI가 계획 짜는 중…');
  try {
    const plan = normPlan(await askAI(prompt, st, $('#bTripStop')));
    if (!plan) throw { code: 'bad_shape' };
    const id = nid(); ui.tripId = id;
    await saveTrip(id, { cond: c, plan, prev: null, createdAt: Date.now(), by: S.uid });
    st.textContent = '';
    $('#tripView').scrollIntoView({ behavior: smooth(), block: 'start' });
  } catch (e) { st.textContent = aiErr(e); }
  finally { busy(btn, false); }
}
function curTrip() { return S.trips.find(t => t.id === ui.tripId) || null; }
function renderTrips() {
  const L = $('#tripList');
  if (!S.trips.length) { L.innerHTML = ''; $('#tripView').innerHTML = ''; $('#tripFix').hidden = true; return; }
  if (!curTrip()) ui.tripId = S.trips[0].id;
  L.innerHTML = S.trips.length > 1 ? `<p class="lab">저장된 여행 계획</p><div class="chips scrollx">${S.trips.map(t => `<button data-act="selTrip" data-id="${esc(t.id)}" aria-pressed="${t.id === ui.tripId}">${esc((t.plan && t.plan.title) || '여행')}</button>`).join('')}</div>` : '';
  renderTripView();
}
function renderTripView() {
  const tr = curTrip(), el = $('#tripView');
  if (!tr || !tr.plan) { el.innerHTML = ''; return; }
  const p = tr.plan, c = tr.cond || {}, tot = p.budget.reduce((a, b) => a + b.won, 0), mx = Math.max(1, ...p.budget.map(b => b.won));
  el.innerHTML = `<article class="plan">
    <p class="kick">${esc(p.destination)} · ${esc(c.days || '')} · 예산 ${esc(c.budget || '')}</p>
    <h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
    ${p.changeNote ? `<div class="note"><b>AI가 이렇게 바꿨어요</b>${esc(p.changeNote)}${tr.prev ? ' <button class="stop" data-act="undoTrip">되돌리기</button>' : ''}</div>` : ''}
    <div class="ana"><p class="kick">두 사람 여행 궁합</p><div class="ty">${esc(p.analysis.type || '우리 둘의 여행')}</div>
      <div class="cols"><div><h4>잘 맞는 점</h4><ul>${p.analysis.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>이렇게 맞췄어요</h4><ul>${p.analysis.adjust.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></div>
    ${p.budget.length ? `<h4>예상 경비 (2인)</h4><div class="bars">${p.budget.map(b => `<div class="bar"><span>${esc(b.item)}</span><i style="width:${(b.won / mx * 100).toFixed(1)}%"></i><em>${man(b.won)}</em></div>`).join('')}</div>
      <p class="total">합계 <b>${man(tot)}</b><br><span class="small">AI가 어림한 금액이에요. 예약 전에 실제 가격을 꼭 확인하세요.</span></p>` : ''}
    ${p.days.map(d => `<section class="dayp"><h4>Day ${d.day}${d.title ? ' · ' + esc(d.title) : ''}</h4><ol class="tl">${d.items.map(it => `<li><span class="sl">${esc(it.time || '·')}</span><div><b class="tt">${esc(it.title)}</b>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}${it.tip ? `<p class="tip">팁 · ${esc(it.tip)}</p>` : ''}</div></li>`).join('')}</ol></section>`).join('')}
    ${p.stay ? `<h4>숙소</h4><p><b>${esc(p.stay.area)}</b> — ${esc(p.stay.why)}</p>` : ''}
    ${p.tips.length ? `<h4>준비 팁</h4><ul>${p.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <div class="acts"><button class="big" data-act="openTripFix">마음에 안 들어요</button><button class="ghost" data-act="copyTrip">텍스트 복사</button><button class="ghost" data-act="delTrip">삭제</button></div>
  </article>`;
  const slots = [['dest', '목적지'], ['stay', '숙소'], ['budget', '예산'], ...p.days.map(d => ['day' + d.day, 'Day ' + d.day]), ['mood', '전체 분위기']];
  ui.tfix.sel = ui.tfix.sel.filter(x => slots.some(s => s[0] === x));
  $('#tripFixSlots').innerHTML = slots.map(([v, l]) => `<button data-set="tfix.sel" data-multi="0" data-v="${v}">${l}</button>`).join('');
  syncPressed();
}
async function runTripFix(btn) {
  const st = $('#tripFixStatus'), tr = curTrip();
  if (!tr || aiCtl) return;
  if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
  if (!ui.tfix.sel.length) { st.textContent = '바꿀 부분을 하나 이상 골라 주세요.'; return; }
  const L = { dest: '목적지(바꾸면 일정 전체를 새 목적지에 맞게 다시 짜)', stay: '숙소', budget: '예산(항목별 금액과 그에 맞게 일정 조정)', mood: '전체 분위기' };
  const sel = ui.tfix.sel.map(x => L[x] || x.replace('day', 'Day ')).join(', ');
  const { changeNote, ...cur } = tr.plan;
  const prompt = `너는 커플 여행 플래너야. 아래 여행 계획에서 두 사람이 고른 부분만 고쳐서, 고친 결과를 같은 형식의 전체 JSON으로 다시 줘. 고르지 않은 부분은 그대로 둬.

[여행 조건]
${condText(tr.cond || tripCond())}

[두 사람의 성향 설문] ('밸런스 맞춰서'는 양쪽의 중간이라는 뜻)
${members().map(surveyText).join('\n')}
- 두 사람이 싫어하는 음식: ${dislikeText()}

[현재 계획 JSON]
${JSON.stringify(cur)}

[바꿀 부분] ${sel}
[이유] ${ui.tfix.why.join(', ') || '없음'} ${($('#tripFixText').value || '').trim().slice(0, 300)}

[규칙]
- days 개수는 그대로 유지. budget의 won은 숫자. 확실하지 않은 가게·숙소 이름은 지어내지 마. 한국어로.
- "changeNote"에 무엇을 왜 바꿨는지 한두 문장을 추가해.

JSON으로만 답해. 형식:
${PLAN_SHAPE.slice(0, -1)},"changeNote":"..."}`;
  busy(btn, true, 'AI가 고치는 중…');
  try {
    const plan = normPlan(await askAI(prompt, st, $('#bTripFixStop')));
    if (!plan) throw { code: 'bad_shape' };
    if (!plan.changeNote) plan.changeNote = '요청한 부분을 고쳤어요.';
    await saveTrip(tr.id, { cond: tr.cond || null, plan, prev: tr.plan, createdAt: tr.createdAt, by: tr.by, updatedAt: Date.now() });
    st.textContent = ''; ui.tfix = { sel: [], why: [] }; $('#tripFixText').value = ''; $('#tripFix').hidden = true; syncPressed();
    toast('여행 계획을 고쳤어요'); $('#tripView').scrollIntoView({ behavior: smooth(), block: 'start' });
  } catch (e) { st.textContent = aiErr(e); }
  finally { busy(btn, false); }
}
function tripText(tr) {
  const p = tr.plan;
  return `[${p.title}] ${p.destination}\n` + p.days.map(d => `\nDay ${d.day} ${d.title}\n` + d.items.map(i => `- ${i.time} ${i.title}`).join('\n')).join('\n') + (p.budget.length ? `\n\n예상 경비 ${man(p.budget.reduce((a, b) => a + b.won, 0))} (AI 추정)` : '');
}

/* ---------- 우리 ---------- */
function renderHeader() {
  renderMail();
  const ids = members();
  $('#pair').textContent = !S.code ? '둘이 쓰는 결정 도우미' : ids.length >= 2 ? `${nickOf(ids[0])} ♥ ${nickOf(ids[1])}` : `${nickOf(S.uid)} · 상대를 기다리는 중`;
}
function renderMembers() { renderHeader(); renderUs(); renderExcl(); refreshWheel(true); renderHome(); renderCosts(); renderLedger(); renderWish(); renderHistory(); }
function renderUs() {
  if (!S.code) return;
  $('#codeBig').textContent = S.code;
  const ids = members();
  // 상대와 연결되면 초대코드 창은 작게 줄여 맨 아래로, 아직이면 맨 위에 크게
  const inv = $('.invite'), sec = $('#t-us'), matched = ids.length >= 2;
  inv.classList.toggle('mini', matched);
  if (matched) { if (sec.lastElementChild !== inv) sec.appendChild(inv); }
  else if (inv.previousElementSibling !== sec.querySelector('.hrow')) sec.querySelector('.hrow').after(inv);
  $('#memberList').innerHTML = ids.map(id => `<div class="mem"><span class="av">${esc(nickOf(id).slice(0, 1))}</span><b>${esc(nickOf(id))}${id === S.uid ? '<span class="me">나</span>' : ''}</b></div>`).join('') + (ids.length < 2 ? '<p class="wait">상대방을 기다리는 중이에요. 초대코드를 보내 주세요.</p>' : '');
  const me = myProfile();
  if (document.activeElement !== $('#myNick')) $('#myNick').value = me.nick || '';
  if (document.activeElement !== $('#area')) $('#area').value = (S.couple && S.couple.area) || '';
  $('#disChips').innerHTML = DIS.map(d => `<button data-dis="${esc(d)}" aria-pressed="${(me.dis || []).includes(d)}">${esc(d)}</button>`).join('');
  $('#disCustomList').innerHTML = (me.custom || []).map(c => `<button data-act="rmCustom" data-v="${esc(c)}" aria-label="${esc(c)} 빼기">${esc(c)} <span aria-hidden="true">×</span></button>`).join('');
  const p = partnerId(), pm = p && profile(p);
  $('#partnerDis').textContent = pm ? `${nickOf(p)}님이 싫어하는 음식: ${[...(pm.dis || []), ...(pm.custom || [])].join(', ') || '없음'}` : '';
  renderAnniv(); renderPush();
}
function toggleDis(d) { const me = myProfile(), cur = me.dis || []; updProfile({ dis: cur.includes(d) ? cur.filter(x => x !== d) : [...cur, d] }); }
function addCustom() {
  const v = $('#disCustom').value.trim().slice(0, 10); if (!v) return;
  const me = myProfile(); $('#disCustom').value = '';
  updProfile({ custom: [...new Set([...(me.custom || []), v])].slice(0, 20) });
}
function saveArea() {
  const area = $('#area').value.trim().slice(0, 30);
  S.couple = { ...S.couple, area };
  w(() => S.st.update(CP(), { area })).then(ok => ok && toast('저장했어요'));
  loadWeather();
}
function renderAll() { renderHeader(); renderUs(); renderExcl(); renderPlanAll(); renderHistory(); renderTripStatus(); renderTrips(); renderWish(); renderCosts(); renderLedger(); renderHome(); refreshWheel(true); syncPressed(); }

/* ---------- 날씨 ---------- */
let wxBusy = false;
async function loadWeather(force) {
  const area = ((S.couple && S.couple.area) || '').trim();
  if (wxBusy || (!force && S.wxArea === area)) return;
  if (getCountry() !== 'KR') { S.wx = null; S.wxArea = area; renderSetup(); return; }   // 날씨는 한국에서만
  wxBusy = true; S.wxArea = area;
  try { S.wx = await dailyWeather(area, getCountry(), getLang()); } catch (e) { console.warn('날씨를 못 불러왔어요', e); S.wx = null; }
  wxBusy = false;
  if (S.wxArea !== ((S.couple && S.couple.area) || '').trim()) return loadWeather();
  renderSetup();
}

/* ---------- 지도 ---------- */
function mapLinks(name, lead) {
  const q = encodeURIComponent([((S.couple && S.couple.area) || '').trim(), String(name || '').replace(/\(.*?\)/g, '').trim()].filter(Boolean).join(' '));
  const c = getCountry(), L = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const links = c === 'KR' ? L('https://map.naver.com/p/search/' + q, '네이버 지도') + L('https://map.kakao.com/link/search/' + q, '카카오맵')
    : c === 'CN' ? L('https://www.amap.com/search?query=' + q, '高德地图') + L('https://map.baidu.com/search/' + q, '百度地图')
    : L('https://www.google.com/maps/search/?api=1&query=' + q, 'Google Maps');
  return `<span class="maps">${lead ? `<i>${esc(lead)}</i>` : ''}${links}</span>`;
}

/* ---------- 위시리스트 ---------- */
function saveWish(id, d) { S.wish = upsert('wish', id, d); renderWish(); return w(() => S.st.set(CP() + '/wish/' + id, d)); }
function updWish(id, f) { S.wish = S.wish.map(x => (x.id === id ? { ...x, ...f } : x)); renderWish(); return w(() => S.st.update(CP() + '/wish/' + id, f)); }
function delWish(id) { S.wish = S.wish.filter(x => x.id !== id); renderWish(); return w(() => S.st.del(CP() + '/wish/' + id)); }
function addWish(kind, sfx = '') {
  const inp = $((kind === 'act' ? '#wishActIn' : '#wishFoodIn') + sfx), t = inp.value.trim().slice(0, 30);
  if (!t) { inp.focus(); return; }
  if (S.wish.some(x => x.kind === kind && !x.done && x.t === t)) { toast('이미 담겨 있어요'); return; }
  inp.value = '';
  saveWish(nid(), { kind, t, place: kind === 'act' ? (ui.wish.place === 'home' ? 'home' : 'out') : '', createdAt: Date.now(), by: S.uid, done: false });
  toast('위시리스트에 담았어요');
}
function wishListHtml(kind) {
  const all = S.wish.filter(x => x.kind === kind), todo = all.filter(x => !x.done), done = all.filter(x => x.done).slice(0, 5);
  if (!all.length) return `<p class="small">${kind === 'act' ? '가보고 싶은 곳, 해보고 싶은 걸 담아 두면 ‘위시에서만 뽑기’로 코스를 짜요.' : '먹어보고 싶은 메뉴를 담아 두면 ‘위시에서만 돌리기’로 룰렛을 돌려요.'}</p>`;
  const li = x => `<li class="${x.done ? 'done' : ''}"><div><b>${esc(x.t)}</b>${x.place ? `<span class="tag">${x.place === 'home' ? '집' : '밖'}</span>` : ''}<span class="by">${esc(nickOf(x.by))}${x.done ? ' · 했어요' : ''}</span></div><button class="ghost sm" data-act="wishDone" data-id="${esc(x.id)}">${x.done ? '되돌리기' : '했어요'}</button><button class="x" data-act="wishDel" data-id="${esc(x.id)}" aria-label="${esc(x.t)} 지우기">×</button></li>`;
  return `<ul class="wl">${todo.map(li).join('')}${done.map(li).join('')}</ul>`;
}
function renderWish() {
  if (!$('#wishActList')) return;
  $('#wishActList').innerHTML = $('#wishActList2').innerHTML = wishListHtml('act'); $('#wishFoodList').innerHTML = $('#wishFoodList2').innerHTML = wishListHtml('food');
  $('#wishActN').textContent = wishActs().length ? ` ${wishActs().length}` : '';
  $('#wishFoodN').textContent = wishFoods().length ? ` ${wishFoods().length}` : '';
  renderSetup();
  if (ui.food.wishOnly) refreshWheel(true);
}

/* ---------- 기념일 · D-day ---------- */
const MD = (m, d) => String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
function nextMD(md) {
  const today = ymd(), y = +today.slice(0, 4);
  const fix = yy => (md === '02-29' && !(yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0)) ? '02-28' : md);
  let d = `${y}-${fix(y)}`; if (d < today) d = `${y + 1}-${fix(y + 1)}`;
  return d;
}
function upcoming() {
  const c = S.couple || {}, today = ymd(), out = [];
  if (c.since && c.since <= today) {
    const n = diffDays(c.since, today) + 1;
    for (let k = Math.max(1, Math.ceil(n / 100)); k <= Math.ceil(n / 100) + 1; k++) { const d = addDays(c.since, k * 100 - 1); if (d >= today) out.push({ n: `${k * 100}일`, d }); }
    const d = nextMD(c.since.slice(5)), yrs = +d.slice(0, 4) - +c.since.slice(0, 4);
    if (yrs >= 1) out.push({ n: `${yrs}주년`, d });
  } else if (c.since) out.push({ n: '사귄 날', d: c.since });
  for (const id of members()) { const p = profile(id); if (p && p.bday) out.push({ n: `${nickOf(id)} 생일`, d: nextMD(p.bday) }); }
  for (const a of c.anniv || []) if (a && a.md) out.push({ n: a.n, d: nextMD(a.md) });
  return out.map(x => ({ ...x, left: diffDays(today, x.d) })).sort((a, b) => a.left - b.left);
}
/* 홈 캐릭터 쓰다듬기: 둘이 누른 횟수 합계 (사람별로 나눠 저장해서 동시에 눌러도 안 겹쳐요) */
function tapTotal() {
  const t = (S.couple && S.couple.taps) || {}, me = Math.max(t[S.uid] || 0, S.myTap || 0);
  return Object.entries(t).reduce((s, [k, v]) => s + (k === S.uid ? 0 : (+v || 0)), 0) + me;
}
function renderTaps() { const el = $('#tapN'); if (el) el.textContent = tapTotal().toLocaleString('ko-KR'); }
function flushTap() {
  S.tapT = null; if (!S.code || !S.uid) return;
  w(() => S.st.update(CP(), { ['taps.' + S.uid]: S.myTap }));
}
function onPairTap(e) {
  if (!S.code || !S.uid) return;
  const box = $('#pairTap'), r = box.getBoundingClientRect();
  const t = (S.couple && S.couple.taps) || {};
  S.myTap = Math.max(t[S.uid] || 0, S.myTap || 0) + 1;
  renderTaps();
  const x = (e.clientX || r.left + r.width / 2) - r.left, y = (e.clientY || r.top + r.height / 2) - r.top;
  const hh = document.createElement('i'); hh.className = 'tapFloat'; hh.style.left = x + 'px'; hh.style.top = y + 'px';
  hh.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.4C.9 8 3 4.5 6.6 4.5c2 0 3.6 1.1 5.4 3.2 1.8-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.5 4.2 7.1C19.500 16.400 12 21 12 21z"/></svg>';
  box.animate([{ transform: 'scale(1)' }, { transform: 'scale(.93, .9)', offset: .35 }, { transform: 'scale(1.02, 1.03)', offset: .7 }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' });
  box.append(hh); setTimeout(() => hh.remove(), 1000);
  clearTimeout(S.tapT); S.tapT = setTimeout(flushTap, 700);
}
function renderHome() {
  renderTaps();
  const el = $('#homeDday'); if (!el || !S.code) return;
  const c = S.couple || {}, mine = new Set((c.anniv || []).map(a => a && a.n)), list = upcoming().filter(x => x.left <= 14 || mine.has(x.n) || x.n === '사귄 날').slice(0, 3);
  if (!c.since && !list.length) { el.innerHTML = '<button class="ddEmpty" data-act="goAnniv">사귄 날을 넣으면 D-day를 세어 줄게요</button>'; return; }
  const n = c.since && c.since <= ymd() ? diffDays(c.since, ymd()) + 1 : null;
  const near = list.find(x => x.left <= 14);
  el.innerHTML = `${n ? `<p class="ddN">우리 <b>${n.toLocaleString('ko-KR')}</b>일째</p>` : ''}${list.length ? `<ul class="ddL">${list.map(x => `<li><span>${esc(x.n)}</span><span class="dd">${shortD(x.d)}</span><b>${x.left ? 'D-' + x.left : 'D-day'}</b></li>`).join('')}</ul>` : ''}${near ? `<button class="ghost sm" data-act="annivPlan" data-n="${esc(near.n)}" data-d="${near.d}">${esc(near.n)} 데이트 코스 짜기</button>` : ''}`;
}
function fillMD(mSel, dSel, md) {
  const [m, d] = (md || '').split('-');
  mSel.value = m ? String(+m) : ''; dSel.value = d ? String(+d) : '';
}
function initSelects() {
  const mo = '<option value="">월</option>' + Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}월</option>`).join('');
  const da = '<option value="">일</option>' + Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}일</option>`).join('');
  ['#bdM', '#anM'].forEach(s => { $(s).innerHTML = mo; }); ['#bdD', '#anD'].forEach(s => { $(s).innerHTML = da; });
  $('#planDate').min = ymd();
}
function readMD(mSel, dSel) {
  const m = +$(mSel).value, d = +$(dSel).value;
  if (!m || !d) return null;
  if (d > new Date(2024, m, 0).getDate()) return false;
  return MD(m, d);
}
function renderAnniv() {
  const c = S.couple || {};
  if (document.activeElement !== $('#since')) $('#since').value = c.since || '';
  if (![$('#bdM'), $('#bdD')].includes(document.activeElement)) fillMD($('#bdM'), $('#bdD'), myProfile().bday);
  $('#annList').innerHTML = (c.anniv || []).map((a, i) => `<button data-act="rmAnn" data-i="${i}" aria-label="${esc(a.n)} 지우기">${esc(a.n)} ${+a.md.slice(0, 2)}/${+a.md.slice(3)} <span aria-hidden="true">×</span></button>`).join('');
}
function saveSince() {
  const v = $('#since').value;
  if (v && v > ymd()) { toast('오늘이나 지난 날짜로 골라 주세요'); return; }
  S.couple = { ...S.couple, since: v || '' }; renderHome();
  w(() => S.st.update(CP(), { since: v || '' })).then(ok => ok && toast(v ? '사귄 날을 저장했어요' : '사귄 날을 지웠어요'));
}
function saveBday() {
  const md = readMD('#bdM', '#bdD');
  if (md === false) { toast('없는 날짜예요'); return; }
  updProfile({ bday: md || '' }).then(ok => ok && toast(md ? '생일을 저장했어요' : '생일을 지웠어요'));
}
function addAnniv() {
  const n = $('#annName').value.trim().slice(0, 12), md = readMD('#anM', '#anD');
  if (!n) { $('#annName').focus(); toast('기념일 이름을 적어 주세요'); return; }
  if (!md) { toast(md === false ? '없는 날짜예요' : '월과 일을 골라 주세요'); return; }
  const anniv = [...((S.couple && S.couple.anniv) || []), { n, md }].slice(0, 12);
  $('#annName').value = ''; S.couple = { ...S.couple, anniv }; renderAnniv(); renderHome();
  w(() => S.st.update(CP(), { anniv })).then(ok => ok && toast('기념일을 넣었어요'));
}
function rmAnniv(i) {
  const anniv = ((S.couple && S.couple.anniv) || []).filter((_, j) => j !== i);
  S.couple = { ...S.couple, anniv }; renderAnniv(); renderHome();
  w(() => S.st.update(CP(), { anniv }));
}
function annivPlan(b) {
  ui.setup = freshSetup();
  ui.setup.start = b.dataset.d < ymd() ? ymd() : b.dataset.d; ui.setup.occasion = b.dataset.n;
  ui.setup.prefs = [{ mood: 'special', budget: 'rich' }];
  ui.showSetup = true; setTab('date'); renderPlanView(); syncPressed();
  toast('날짜와 분위기를 맞춰 뒀어요. 시간표만 골라요');
}

/* ---------- 푸시 알림 ---------- */
let notifyT = null, notifyEv = null;
function pushState() {
  if (!S.st || !S.st.canPush) return { msg: S.st && S.st.mode === 'demo' ? '알림은 Firebase를 연결한 뒤에 쓸 수 있어요.' : '알림 설정(VAPID 키)이 아직 안 됐어요. 안내서의 알림 단계를 확인해 주세요.' };
  if (isIOS() && !isStandalone()) return { msg: '아이폰은 홈 화면에 추가한 앱에서만 알림을 받을 수 있어요. 먼저 홈 화면에 추가해 주세요.', a2hs: true };
  if (!('serviceWorker' in navigator) || !('Notification' in window) || !('PushManager' in window)) return { msg: '이 브라우저는 알림을 지원하지 않아요. 크롬이나 사파리(홈 화면 앱)로 열어 주세요.' };
  if (Notification.permission === 'denied') return { msg: '알림이 차단돼 있어요. 휴대폰 설정에서 이 앱의 알림을 허용한 뒤 다시 눌러 주세요.' };
  const me = myProfile();
  return { ok: true, on: !!(me.push && me.push.token) && Notification.permission === 'granted' };
}
function renderPush() {
  const s = pushState(), b = $('#bPush'), p = partnerId(), pp = p && profile(p);
  const partner = p ? (pp && pp.push && pp.push.token ? ` ${nickOf(p)}님도 알림을 켜 뒀어요.` : ` ${nickOf(p)}님은 아직 알림을 안 켰어요.`) : '';
  $('#pushMsg').textContent = s.ok ? (s.on ? '켜져 있어요. 상대가 계획을 바꾸거나 메뉴를 정하면 이 기기로 알려 줘요.' : '켜 두면 상대가 계획을 바꾸거나 메뉴를 정했을 때 휴대폰으로 알려 줘요.') + partner : s.msg;
  b.hidden = !s.ok && !s.a2hs;
  b.dataset.mode = s.a2hs ? 'a2hs' : s.on ? 'off' : 'on';
  if (!b.disabled) b.textContent = s.a2hs ? '홈 화면에 추가하는 법' : s.on ? '알림 끄기' : '알림 켜기';
}
async function swReg() { const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; return reg; }
async function togglePush(btn) {
  const mode = btn.dataset.mode;
  if (mode === 'a2hs') { openA2hs(); return; }
  busy(btn, true);
  try {
    if (mode === 'off') { await S.st.pushOff(); await updProfile({ push: null }); toast('알림을 껐어요'); }
    else {
      if ((await Notification.requestPermission()) !== 'granted') { toast('알림을 허용해야 받을 수 있어요'); return; }
      const token = await S.st.pushToken(await swReg());
      if (!token) throw new Error('no token');
      await updProfile({ push: { token, at: Date.now() } });
      toast('알림을 켰어요');
    }
  } catch (e) { console.warn(e); toast(e && e.code === 'push_unsupported' ? '이 브라우저는 알림을 지원하지 않아요' : '알림을 켜지 못했어요. 잠시 후 다시 해 주세요.'); }
  finally { busy(btn, false); renderPush(); }
}
async function refreshPush() {
  try {
    const s = pushState(); if (!s.ok || !s.on) return;
    const token = await S.st.pushToken(await swReg());
    if (token && token !== myProfile().push.token) updProfile({ push: { token, at: Date.now() } });
  } catch (e) { console.warn('알림 토큰 확인 실패', e); }
}
function notifyPartner(ev) {
  if (!S.st || S.st.mode === 'demo' || !S.st.canPush) return;
  const p = partnerId(), pp = p && profile(p);
  if (!pp || !pp.push || !pp.push.token) return;
  if (notifyEv !== 'new') notifyEv = ev;
  clearTimeout(notifyT);
  notifyT = setTimeout(async () => {
    const event = notifyEv; notifyEv = null;
    try {
      const token = await S.st.idToken(); if (!token) return;
      await fetch('/.netlify/functions/notify', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ code: S.code, event }), keepalive: true });
    } catch (e) { console.warn('알림 보내기 실패', e); }
  }, 4000);
}

/* ---------- 홈 화면에 추가 ---------- */
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function setOS(os) { $$('[data-os]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.os === os))); $('#os-android').hidden = os !== 'android'; $('#os-ios').hidden = os !== 'ios'; }
function openA2hs() {
  setOS(isIOS() ? 'ios' : 'android');
  const inapp = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
  $('#inapp').hidden = !inapp;
  if (inapp) $('#inapp').textContent = isIOS() ? '지금은 앱 안의 브라우저로 열려 있어요. 먼저 Safari로 열어 주세요.' : '지금은 앱 안의 브라우저로 열려 있어요. 먼저 크롬으로 열어 주세요.';
  $('#bInstall').hidden = !installEvt;
  $('#a2hs').hidden = false;
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#bInstall').hidden = false; });
addEventListener('appinstalled', () => { installEvt = null; $('#a2hs').hidden = true; toast('홈 화면에 추가됐어요!'); });

/* ---------- 홈 ---------- */
/* ---------- 커스텀 룰렛 (이 폰에만 저장, 하나) ---------- */
let cItems = [], cDeg = 0, cSpinning = false;
try { const v = JSON.parse(lsGet('croul') || '[]'); if (Array.isArray(v)) cItems = v.filter(x => typeof x === 'string').slice(0, 12); } catch (e) {}
const cSave = () => lsSet('croul', JSON.stringify(cItems));
function renderCroul() {
  if (!$('#cWheel')) return;
  const n = cItems.length, R = 104, svg = $('#cWheel');
  $('#bCSpin').disabled = n < 2 || cSpinning;
  $('#cCnt').textContent = n ? `${n}/12개` : '아직 항목이 없어요.';
  $('#bCClear').hidden = !n;
  $('#cList').innerHTML = n ? `<ul class="wl">${cItems.map((t, i) => `<li><div><b>${esc(t)}</b></div><button class="ghost sm" data-act="cDel" data-i="${i}" aria-label="지우기">×</button></li>`).join('')}</ul>` : '';
  if (!n) { svg.innerHTML = `<circle r="${R}" class="f1"/><circle r="${R}" fill="none" class="rim"/>`; return; }
  if (n === 1) { svg.innerHTML = `<circle r="${R}" class="f0"/><text class="wt f0t" y="-60" text-anchor="middle" dominant-baseline="central" font-size="14">${esc(cItems[0])}</text><circle r="${R}" fill="none" class="rim"/>`; return; }
  const seg = 360 / n, pt = (a, r) => [(r * Math.sin(a * Math.PI / 180)).toFixed(2), (-r * Math.cos(a * Math.PI / 180)).toFixed(2)];
  let out = '';
  cItems.forEach((name, i) => {
    const [x0, y0] = pt((i - 0.5) * seg, R), [x1, y1] = pt((i + 0.5) * seg, R);
    const cls = 'f' + ((i === n - 1 && i % 4 === 0) ? 2 : i % 4), ang = i * seg, fs = wheelFs(name);
    out += `<path d="M0 0L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" class="${cls}"/>`;
    out += `<text class="wt ${cls}t" font-size="${fs}" text-anchor="middle" dominant-baseline="central" transform="rotate(${ang.toFixed(2)}) translate(0,-64) rotate(${ang > 180 ? 90 : -90})">${esc(name)}</text>`;
  });
  svg.innerHTML = out + `<circle r="${R}" fill="none" class="rim"/>`;
}
function addCItem() {
  const inp = $('#cIn'), t = inp.value.trim().slice(0, 20);
  if (!t) { inp.focus(); return; }
  if (cItems.length >= 12) { toast('항목은 12개까지 넣을 수 있어요'); return; }
  if (cItems.includes(t)) { toast('이미 있는 항목이에요'); return; }
  cItems.push(t); cSave(); inp.value = ''; $('#cResult').innerHTML = ''; renderCroul();
}
function spinC() {
  if (cSpinning || cItems.length < 2) return;
  const n = cItems.length, k = rnd(n), seg = 360 / n;
  const jitter = (rnd(1000) / 1000 - 0.5) * seg * 0.6;
  const cur = ((cDeg % 360) + 360) % 360, target = ((360 - k * seg - jitter) % 360 + 360) % 360;
  cDeg += 360 * 5 + ((target - cur + 360) % 360);
  cSpinning = true; $('#cResult').innerHTML = '';
  const hub = $('#bCSpin'); hub.disabled = true; hub.textContent = '두근두근';
  const el = $('#cWheelSpin'), pick = cItems[k];
  const done = () => { if (!cSpinning) return; cSpinning = false; hub.disabled = cItems.length < 2; hub.textContent = '돌리기'; $('#cResult').innerHTML = `<div class="fres"><p class="kick">결과는</p><b class="fname">${esc(pick)}</b></div>`; };
  el.style.transform = `rotate(${cDeg}deg)`;
  if (reduceMotion()) { done(); return; }
  el.addEventListener('transitionend', done, { once: true });
  setTimeout(done, 4700);
}
function setWishTab(k) {
  $$('#wishSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === k)));
  $('#wishP-act').hidden = k !== 'act'; $('#wishP-food').hidden = k !== 'food';
}
function goFromHome(go) {
  if (go === 'qcard') { setTab('qcard'); qOpen(); return; }
  if (go === 'pet') { setTab('pet'); initPet(); return; }
  if (go === 'invite') { setTab('invite'); initInvite(); return; }
  if (go === 'croul') { setTab('croul'); renderCroul(); return; }
  if (go === 'wish') { setTab('wish'); setWishTab('act'); return; }
  if (go === 'plan') { ui.showSetup = true; setTab('date'); renderPlanView(); return; }
  if (go === 'brief') ui.bv = 'brief';
  setTab(go);
}


/* ---------- 질문 카드 ---------- */
const qUi = { cur: null, flip: false, pen: null, seen: null };
const qCard = id => id[0] === 'q' ? { id, kind: 'q', t: Q_GENERAL[+id.slice(1)] } : { id, kind: 'b', o: Q_BALANCE[+id.slice(1)] };
const qTotal = () => Q_GENERAL.length + Q_BALANCE.length;
const qDrawn = () => S.qc.filter(x => x.kind === 'c');
const qPens = () => S.qc.filter(x => x.kind === 'p');
const qHid = () => new Set(S.qc.filter(x => x.kind === 'h').map(x => x.id));
const qPenAll = () => { const h = qHid(); return [...PENALTY_DEFAULT.map((t, i) => ({ id: 'h' + i, t, def: true })).filter(x => !h.has(x.id)), ...qPens().map(p => ({ id: p.id, t: p.t }))]; };
function delQc(id) { S.qc = S.qc.filter(x => x.id !== id); renderQ(); return w(() => S.st.del(CP() + '/qcard/' + id)); }
function qOpen() {
  const l = qDrawn().slice().sort((p, q) => (q.createdAt || 0) - (p.createdAt || 0));
  qUi.seen = l.length ? l[0].createdAt || 0 : 0; qUi.pen = null;
  // 아직 둘 다 답하지 않은 카드가 있으면 이어서 보여줘요
  if (l.length && !qDone(l[0])) { qUi.cur = l[0].id; qUi.flip = true; } else { qUi.cur = null; qUi.flip = false; }
  renderQ();
}
function qDraw() {
  const used = new Set(qDrawn().map(x => x.id)), pool = [];
  Q_GENERAL.forEach((_, i) => { if (!used.has('q' + i)) pool.push('q' + i); });
  Q_BALANCE.forEach((_, i) => { if (!used.has('b' + i)) pool.push('b' + i); });
  if (!pool.length) { toast('카드를 다 뽑았어요! 처음부터 다시 할 수 있어요'); return; }
  const id = pool[Math.floor(Math.random() * pool.length)], d = { kind: 'c', by: S.uid, createdAt: Date.now(), ans: {} };
  qUi.cur = id; qUi.flip = true; qUi.pen = null; qUi.seen = d.createdAt;
  S.qc = upsert('qc', id, d); renderQ();
  w(() => S.st.set(CP() + '/qcard/' + id, d));
}
function qAnswer(v) {
  const x = qDrawn().find(c => c.id === qUi.cur); if (!x) return;
  x.ans = { ...(x.ans || {}), [S.uid]: v }; renderQ();
  w(() => S.st.update(CP() + '/qcard/' + x.id, { ['ans.' + S.uid]: v }));
}
function qSendText() { const t = $('#qText').value.trim().slice(0, 120); if (!t) { toast('답을 적어 주세요'); return; } qAnswer(t); }
const qDone = x => members().every(id => x && x.ans && x.ans[id]);
function qAnsText(c, v) { return v === '__pen' ? '벌칙을 골랐어요' : c.kind === 'b' ? `${v} · ${c.o[v === 'A' ? 0 : 1]}` : v; }
function qHistOpen() {
  const ids = members(), l = qDrawn().filter(x => x.ans && Object.keys(x.ans).length).sort((p, q) => (q.createdAt || 0) - (p.createdAt || 0));
  const dt = t => { const d = new Date(t || 0); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  const html = l.length ? l.map(x => {
    const c = qCard(x.id), done = qDone(x);
    return `<div class="qHist"><p class="qHq"><span class="qTag ${c.kind}">${c.kind === 'q' ? '질문' : '밸런스'}</span> <small>${dt(x.createdAt)}</small></p><p class="qHt">${esc(c.kind === 'q' ? c.t : c.o[0] + ' vs ' + c.o[1])}</p>`
      + ids.map(id => { const v = x.ans[id]; return `<p class="qHa"><b>${esc(id === S.uid ? '나' : nickOf(id))}</b> ${v ? (id === S.uid || done ? esc(qAnsText(c, v)) : '<i>답했어요 (비공개)</i>') : '<i>아직이에요</i>'}</p>`; }).join('') + '</div>';
  }).join('') : '<p class="qMute">아직 기록이 없어요</p>';
  openModal('질문 카드 기록', html);
}
function qNext() { const x = qDrawn().find(c => c.id === qUi.cur); if (!qDone(x)) { toast('둘 다 답해야 다음 카드로 넘어가요'); return; } qUi.cur = null; qUi.flip = false; qUi.pen = null; renderQ(); }
function qPenDraw() {
  const all = qPenAll().map(x => x.t); if (!all.length) { toast('벌칙이 없어요. 아래에서 추가해 주세요'); return; }
  let t = all[Math.floor(Math.random() * all.length)];
  if (all.length > 1) while (t === qUi.pen) t = all[Math.floor(Math.random() * all.length)];
  qUi.pen = t;
  const x = qDrawn().find(c => c.id === qUi.cur); if (x && !(x.ans && x.ans[S.uid])) { x.ans = { ...(x.ans || {}), [S.uid]: '__pen' }; w(() => S.st.update(CP() + '/qcard/' + x.id, { ['ans.' + S.uid]: '__pen' })); }
  renderQ();
}
function qPenDel(id) {
  if (id[0] === 'h') { const d = { kind: 'h', createdAt: Date.now() }; S.qc = upsert('qc', id, d); renderQ(); w(() => S.st.set(CP() + '/qcard/' + id, d)); }
  else delQc(id);
}
function qPenRestore() { const hs = [...qHid()]; S.qc = S.qc.filter(x => x.kind !== 'h'); renderQ(); w(() => Promise.all(hs.map(id => S.st.del(CP() + '/qcard/' + id)))); }
function qPenAdd() {
  const inp = $('#qPenIn'), t = inp.value.trim().slice(0, 40); if (!t) return;
  if (qPenAll().some(x => x.t === t)) { toast('이미 있는 벌칙이에요'); return; }
  inp.value = ''; const id = 'p' + Date.now().toString(36), d = { kind: 'p', t, createdAt: Date.now() };
  S.qc = upsert('qc', id, d); renderQ(); w(() => S.st.set(CP() + '/qcard/' + id, d));
}
function qReset() {
  const del = qDrawn(); S.qc = S.qc.filter(x => x.kind !== 'c'); qUi.cur = null; qUi.flip = false; qUi.pen = null; qUi.seen = 0; renderQ();
  w(() => Promise.all(del.map(x => S.st.del(CP() + '/qcard/' + x.id)))); toast('카드를 처음부터 다시 뽑을 수 있어요');
}
function renderQ() {
  if (!$('#t-qcard')) return;
  const drawn = qDrawn(), n = drawn.length, tot = qTotal();
  // 짝꿍이 새 카드를 뽑으면 내 화면에도 바로 보여줘요
  const latest = drawn.slice().sort((p, q) => (q.createdAt || 0) - (p.createdAt || 0))[0];
  if (latest && qUi.seen != null && (latest.createdAt || 0) > qUi.seen && latest.by !== S.uid) { qUi.cur = latest.id; qUi.flip = true; qUi.pen = null; qUi.seen = latest.createdAt; }
  if (qUi.cur && !drawn.some(x => x.id === qUi.cur)) { qUi.cur = null; qUi.flip = false; }
  $('#qCount').textContent = `뽑은 카드 ${n} / ${tot}`;
  $('#qBar').style.width = Math.round(n / tot * 100) + '%';
  const deck = $('#qDeck'), x = qUi.cur && drawn.find(c => c.id === qUi.cur), c = x && qCard(x.id);
  deck.classList.toggle('flip', !!c); deck.disabled = !!c;
  $('#qFront').innerHTML = c ? `<span class="qTag ${c.kind}">${c.kind === 'q' ? '질문' : '밸런스게임'}</span>` + (c.kind === 'q' ? `<p class="qTxt">${esc(c.t)}</p>` : `<p class="qTxt sm">둘 중 하나만 고른다면?</p><div class="qAB"><b>A</b><span>${esc(c.o[0])}</span><i>VS</i><b>B</b><span>${esc(c.o[1])}</span></div>`) : '';
  const bal = c && c.kind === 'b', ans = (x && x.ans) || {}, ids = members(), mine = ans[S.uid], done = qDone(x);
  const show = v => v === '__pen' ? '벌칙을 골랐어요' : bal ? `${v} · ${c.o[v === 'A' ? 0 : 1]}` : v;
  $('#qPick').hidden = !bal || !!mine;
  $('#qTextBox').hidden = !(c && c.kind === 'q') || !!mine;
  if (bal) $$('#qPick button').forEach(b => b.setAttribute('aria-pressed', String(mine === b.dataset.v)));
  $('#qPickInfo').hidden = !c;
  $('#qPickInfo').textContent = !c ? '' : done ? '' : !mine ? (bal ? '골라야 다음 카드로 넘어갈 수 있어요' : '답을 적어야 다음 카드로 넘어갈 수 있어요') : `${ids.filter(id => id !== S.uid && !ans[id]).map(nickOf).join(', ') || '상대'}님을 기다리는 중…`;
  $('#qRes').hidden = !(c && mine);
  $('#qRes').innerHTML = c && mine ? (done ? '<h4>서로의 답</h4>' : '') + ids.map(id => `<p><b>${esc(id === S.uid ? '나' : nickOf(id))}</b> ${ans[id] ? (id === S.uid || done ? esc(show(ans[id])) : '<i>답했어요 (비공개)</i>') : '<i>아직이에요</i>'}</p>`).join('') + (bal && done && ids.length > 1 ? `<p class="qSame">${ans[ids[0]] === ans[ids[1]] && ans[ids[0]] !== '__pen' ? '둘 다 같은 선택! 통했어요' : '서로 달랐어요'}</p>` : '') : '';
  $('[data-act=qNext]').disabled = !done;
  $('#qAct').hidden = !c;
  $('#qPenBox').hidden = !qUi.pen; if (qUi.pen) $('#qPenTxt').textContent = qUi.pen;
  $('#bQDraw').textContent = n >= tot ? '카드를 다 뽑았어요' : (c ? '' : '카드 뽑기');
  $('#bQDraw').hidden = !!c; $('#bQDraw').disabled = n >= tot;
  const pens = qPenAll(), hn = qHid().size;
  $('#qPenList').innerHTML = pens.map(p => `<span class="qPenChip">${esc(p.t)}<button data-act="qPenDel" data-id="${esc(p.id)}" aria-label="벌칙 지우기">×</button></span>`).join('') || '<span class="qMute">벌칙이 없어요</span>';
  $('#bQPenRestore').hidden = !hn;
}

/* ---------- 이벤트 ---------- */
const byId = {
  bCreate: createSpace, bJoin: b => joinSpace(b, null),
  bDecide: b => decide(b, false), bDecideAI: b => decide(b, true), bDecideWish: b => decide(b, false, true),
  bWx: () => { ui.setup.wx = !ui.setup.wx; renderSetup(); }, bOccOff: () => { ui.setup.occasion = null; renderSetup(); },
  bIvSend: sendInvite, bMail: openLetter, bLtrClose: closeLetter, bLtrSave: saveLetter, bCAdd: addCItem, bCSpin: spinC, bWishActAdd: () => addWish('act'), bWishFoodAdd: () => addWish('food'), bWishActAdd2: () => addWish('act', '2'), bWishFoodAdd2: () => addWish('food', '2'),
  bWishFood: () => { ui.food.wishOnly = !ui.food.wishOnly; ui.foodPick = null; refreshWheel(false); renderFoodResult(); renderExcl(); },
  bRecSave: saveRec, bRecCancel: () => { $('#recForm').hidden = true; ui.rec = freshRec(); },
  bPcAdd: () => addCost('cost'), bLedAdd: () => addCost('led'),
  bSince: saveSince, bBday: saveBday, bAnnAdd: addAnniv, bPush: togglePush, bPlanStop: () => aiCtl && aiCtl.abort(),
  bBackPlan: () => { ui.showSetup = false; renderPlanView(); window.scrollTo(0, 0); },
  bSpin: spin, bShuffle: () => { ui.foodPick = null; renderFoodResult(); refreshWheel(false); },
  bFix: runFix, bFixClose: () => { $('#fixPanel').hidden = true; }, bFixStop: () => aiCtl && aiCtl.abort(),
  bSurveySave: saveSurvey, bSurveyClose: () => { $('#surveyForm').hidden = true; },
  bTrip: runTrip, bTripStop: () => aiCtl && aiCtl.abort(), bTripFix: runTripFix, bTripFixClose: () => { $('#tripFix').hidden = true; }, bTripFixStop: () => aiCtl && aiCtl.abort(),
  bCopyCode: () => copy(S.code || ''), bCopyInvite: () => copy(inviteText()),
  bNick: () => { const nick = $('#myNick').value.trim().slice(0, 12); if (nick) updProfile({ nick }).then(ok => ok && toast('저장했어요')); },
  bDisAdd: addCustom, bArea: saveArea, bModalClose: closeModal, bHowA2hs: openA2hs,
  bA2Close: () => { lsSet('tdd_a2hs', '1'); $('#a2hs').hidden = true; },
  bInstall: async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; $('#bInstall').hidden = true; },
  bLeave: b => confirm2(b, '정말 나갈까요? 한 번 더 누르기', () => leaveLocal('공간에서 나왔어요. 같은 초대코드로 언제든 다시 들어올 수 있어요.'))
};
const ctyBtns = () => LANG_COUNTRIES[getLang()].map(c => `<button data-act="cty" data-v="${c}" aria-pressed="${c === getCountry()}">${COUNTRIES[c][getLang()]}</button>`).join('');
const SHORT = { en: { 아침: 'Bkfst', 오전: 'AM', 점심: 'Lunch', 오후: 'PM', 저녁: 'Dinner', 밤: 'Night' }, ja: { 아침: '朝', 오전: '午前', 점심: '昼', 오후: '午後', 저녁: '夕', 밤: '夜' }, zh: { 아침: '早', 오전: '上午', 점심: '午', 오후: '下午', 저녁: '晚', 밤: '夜' } };
const cellShort = s => (SHORT[getLang()] || {})[s] || s;
function renderLang() {
  document.querySelectorAll('#langSel button, #a2LangSel button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === getLang())));
  const many = LANG_COUNTRIES[getLang()].length > 1;
  $('#ctyBox').hidden = !many;
  if (many) $('#ctySel').innerHTML = ctyBtns();
  $('#a2Cty').hidden = !many; if (many) $('#a2Cty').innerHTML = ctyBtns();
}
async function changeLang(l) {
  if (l === getLang()) return;
  await setLang(l);
  renderLang();
  if (LANG_COUNTRIES[l].length > 1 && $('#a2hs').hidden) openModal('사는 나라를 골라요', `<p class="small">음식 룰렛이 이 나라에서 익숙한 메뉴로 바뀌어요.</p><div class="chips tri">${ctyBtns()}</div>`);
}
const acts = {
  qDraw: qDraw, qA: () => qAnswer('A'), qB: () => qAnswer('B'), qSend: qSendText, qHist: qHistOpen, qNext: qNext, qPen: qPenDraw, qPenClose: () => { qUi.pen = null; renderQ(); },
  qPenAdd: qPenAdd, qPenDel: b => qPenDel(b.dataset.id), qPenRestore: qPenRestore, qReset: b => confirm2(b, '정말 처음부터?', qReset),
  cDel: b => { if (cSpinning) return; cItems.splice(+b.dataset.i, 1); cSave(); $('#cResult').innerHTML = ''; renderCroul(); },
  cClear: b => confirm2(b, '전부 지울까요?', () => { if (cSpinning) return; cItems = []; cSave(); $('#cResult').innerHTML = ''; renderCroul(); }),
  wishTab: b => setWishTab(b.dataset.v),
  a2lang: b => { const p = $('#a2Lang'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); },
  lang: b => changeLang(b.dataset.v),
  cty: b => { setCountry(b.dataset.v); renderLang(); if (!$('#modal').hidden) closeModal(); toast(COUNTRIES[b.dataset.v][getLang()]); },
  font: b => setFont(b.dataset.v),
  theme: b => setTheme(b.dataset.v),
  sleep: b => sleepToggle(+b.dataset.d), rmDay, addDay, plEdit: () => { const s = ui.setup; if (!s.editPl) { if (!s.place) { toast('먼저 밖에서/집에서/아직 몰라 중에 골라요'); return; } if (!rangeList().some(p => !SLOTS[P(p).i].meal)) { toast('시간표에서 시간을 먼저 골라요'); return; } s.mode = 'range'; s.wakeDay = null; } s.editPl = !s.editPl; renderSetup(); },
  newPlan: () => { ui.showSetup = true; renderPlanView(); $('#setup').scrollIntoView({ behavior: smooth() }); },
  aiReplan, rerollP: b => rerollP(+b.dataset.p), spinFor: b => spinFor(+b.dataset.p),
  confirmFood, spinAgain: spin, clearTarget: () => { ui.food.target = null; renderFoodTarget(); renderFoodResult(); },
  openFix: () => { $('#fixPanel').hidden = false; $('#fixPanel').scrollIntoView({ behavior: smooth(), block: 'start' }); },
  openRec, editRec: b => editRec(b.dataset.id), star: b => { ui.rec.stars = +b.dataset.n === ui.rec.stars ? 0 : +b.dataset.n; renderRecForm(); },
  rmPhoto: b => { ui.rec.photos.splice(+b.dataset.i, 1); renderRecForm(); },
  viewPhoto: b => { const ph = (photoCache[b.dataset.rec] || [])[+b.dataset.i]; if (ph) openModal('우리 사진', `<img class="bigPhoto" src="${ph.data}" alt="">`); },
  delCost: b => confirm2(b, '지울까요?', () => delCost(b.dataset.id)), settle: settleUp,
  wishDone: b => { const x = S.wish.find(v => v.id === b.dataset.id); if (x) updWish(x.id, { done: !x.done, doneAt: x.done ? null : Date.now() }); },
  wishDel: b => confirm2(b, '지울까요?', () => delWish(b.dataset.id)),
  goAnniv: () => { setTab('us'); $('#annivBox').scrollIntoView({ behavior: smooth(), block: 'start' }); },
  annivPlan, rmAnn: b => rmAnniv(+b.dataset.i),
  saveBriefImg: () => S.plan && saveBriefImg(S.plan),
  copyBrief: () => S.plan && copy(briefText(S.plan)), undoFix,
  resetPlan: b => confirm2(b, '계획을 지울까요? 한 번 더', () => { ui.fix = { sel: [], why: [] }; $('#fixPanel').hidden = true; ui.showSetup = false; delPlan(); toast('새로 시작해요'); }),
  delBrief: b => confirm2(b, '정말 삭제할까요?', () => delBrief(b.dataset.id)),
  openSurvey, selTrip: b => { ui.tripId = b.dataset.id; renderTrips(); },
  openTripFix: () => { $('#tripFix').hidden = false; $('#tripFix').scrollIntoView({ behavior: smooth(), block: 'start' }); },
  copyTrip: () => { const t = curTrip(); if (t) copy(tripText(t)); },
  delTrip: b => confirm2(b, '정말 삭제할까요?', () => { const t = curTrip(); if (t) delTrip(t.id); }),
  undoTrip: () => { const t = curTrip(); if (t && t.prev) { const { id, ...rest } = t; saveTrip(t.id, { ...rest, plan: t.prev, prev: null }); } },
  copyCode: () => copy(S.code || ''), copyInvite: () => copy(inviteText()),
  claim: b => confirm2(b, '나 맞아요? 한 번 더 누르기', () => joinSpace($('#bJoin'), b.dataset.id)),
  resvAdd: () => { const s = su(); if (s.resv.length >= 8) { toast('예약은 8곳까지예요'); return; } s.resv.push({ kind: 'meal', name: '', area: '', date: s.start, time: '', outDate: '', outTime: '', mood: '' }); renderSetup(); },
  resvDel: b => { const s = su(); s.resv.splice(+b.dataset.i, 1); renderSetup(); },
  closeEye, eyeReset: () => { ui.eye = { d: -1, c: -1 }; saveEyes(null); eyeView(); toast('처음 그림으로 돌아갔어요'); },
  eyeMix: () => { ['d', 'c'].forEach(k => { ui.eye[k] = ui.eye[k] < 0 ? Math.floor(Math.random() * 8) : (ui.eye[k] + 1 + Math.floor(Math.random() * 7)) % 8; }); eyeView(); },
  eyeSave: () => { saveEyes(ui.eye.d < 0 && ui.eye.c < 0 ? null : { d: ui.eye.d, c: ui.eye.c }); closeEye(); toast('눈을 바꿨어요'); },
  openTheme, closeTheme, dropTheme: b => { ui.trip.theme = (ui.trip.theme || []).filter(x => x !== b.dataset.v); renderThemeSummary(); },
  rmCustom: b => { const me = myProfile(); updProfile({ custom: (me.custom || []).filter(x => x !== b.dataset.v) }); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.p != null && b.classList.contains('cell')) tapCell(+b.dataset.p);
  else if (b.dataset.set) onSet(b);
  else if (b.dataset.pref != null) { const pr = ui.setup.prefs[+b.dataset.pref]; if (pr) { pr[b.dataset.k] = b.dataset.v; renderSetup(); } }
  else if (b.dataset.os) setOS(b.dataset.os);
  else if (b.dataset.bv) setBv(b.dataset.bv);
  else if (b.dataset.go) goFromHome(b.dataset.go);
  else if (b.dataset.tab) { closeModal(); setTab(b.dataset.tab); }
  else if (b.dataset.dis) toggleDis(b.dataset.dis);
  else if (b.dataset.act && acts[b.dataset.act]) acts[b.dataset.act](b);
  else if (byId[b.id]) byId[b.id](b);
});
$('#joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') joinSpace($('#bJoin'), null); });
$('#disCustom').addEventListener('keydown', e => { if (e.key === 'Enter') addCustom(); });
$('#planDate').addEventListener('change', e => { const v = e.target.value; ui.setup.start = v && v >= ymd() ? v : ymd(); renderSetup(); });
$('#wishActIn').addEventListener('keydown', e => { if (e.key === 'Enter') addWish('act'); });
$('#wishFoodIn').addEventListener('keydown', e => { if (e.key === 'Enter') addWish('food'); });
$('#cIn').addEventListener('keydown', e => { if (e.key === 'Enter') addCItem(); });
$('#wishActIn2').addEventListener('keydown', e => { if (e.key === 'Enter') addWish('act', '2'); });
$('#wishFoodIn2').addEventListener('keydown', e => { if (e.key === 'Enter') addWish('food', '2'); });
$('#recPhotos').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; addPhotos(f); });
$('#history').addEventListener('toggle', e => { if (e.target.open && e.target.dataset.id) loadPhotos(e.target.dataset.id); }, true);
['#pcAmt', '#ledAmt'].forEach(s => $(s).addEventListener('keydown', e => { if (e.key === 'Enter') addCost(s === '#pcAmt' ? 'cost' : 'led'); }));
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
$('#themeModal').addEventListener('click', e => { if (e.target.id === 'themeModal') closeTheme(); });
$('#themeQ').addEventListener('input', renderThemeGrid);

/* ---------- 예약해둔 곳 ---------- */
const KINDS = { meal: '식사', hotel: '호텔', other: '그 밖' };
function renderResv() {
  const s = su(), box = $('#resvList'); if (!box) return;
  $('#resvCnt').textContent = s.resv.length ? `· ${s.resv.length}곳` : '';
  box.innerHTML = s.resv.map((r, i) => `<div class="rc" data-i="${i}">
    <div class="rc1"><select data-rf="kind" aria-label="종류">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${r.kind === k ? ' selected' : ''}>${v}</option>`).join('')}</select><input data-rf="name" value="${esc(r.name || '')}" placeholder="장소 이름" maxlength="40"><button class="x" data-act="resvDel" data-i="${i}" aria-label="예약 빼기">×</button></div>
    <div class="rc2"><input type="date" data-rf="date" value="${esc(r.date || '')}" aria-label="날짜"><input type="time" data-rf="time" value="${esc(r.time || '')}" aria-label="${r.kind === 'hotel' ? '체크인 시간' : '시간'}"><input data-rf="area" value="${esc(r.area || '')}" placeholder="지역(예: 성수)" maxlength="30"></div>
    ${r.kind === 'hotel' ? `<div class="rc2"><span class="small">체크아웃</span><input type="date" data-rf="outDate" value="${esc(r.outDate || '')}" aria-label="체크아웃 날짜"><input type="time" data-rf="outTime" value="${esc(r.outTime || '')}" aria-label="체크아웃 시간"></div>` : ''}
    ${!resvOk(r) ? '<p class="small rw">장소 이름·날짜·시간이 있어야 시간표에 들어가요</p>' : ''}</div>`).join('');
}
function resvPrompt(text, nImg) {
  return `너는 예약 정보를 읽어 정리하는 도우미야. ${nImg ? `첨부한 예약 캡처 ${nImg}장` : ''}${nImg && text ? '과 ' : ''}${text ? `아래 글` : ''}에서 데이트 예약 정보를 뽑아줘.
오늘은 ${ymd()}이야. 연도가 없으면 오늘 이후 가장 가까운 날짜로 해. 사람 이름·전화번호·예약번호·결제 정보는 절대 쓰지 마.

${text ? `[글]\n${text}\n` : ''}
[뽑을 것] 예약마다
- kind: 식당·카페·술집 식사 예약이면 "meal", 호텔·숙소면 "hotel", 그 밖(공연·전시·체험·클래스 등)이면 "other"
- name: 장소 이름(짧게)
- area: 지역(동네/구 이름, 예: 성수, 여의도). 모르면 ""
- date: YYYY-MM-DD, time: HH:MM (24시간). 호텔이면 체크인 날짜·시간
- outDate, outTime: 호텔 체크아웃(없으면 ""), 호텔이 아니면 ""
- mood: 분위기가 잔잔하면 "calm", 활동적이면 "active", 기념일·특별한 자리면 "special"

읽을 수 없는 값은 지어내지 말고 ""로 둬. JSON으로만 답해:
{"resv":[{"kind":"meal","name":"...","area":"...","date":"2026-12-25","time":"19:00","outDate":"","outTime":"","mood":"special"}]}`;
}
function cleanResv(v) {
  const tm = x => { const m = /^(\d{1,2}):(\d{2})/.exec(String(x || '')); return m ? String(m[1]).padStart(2, '0') + ':' + m[2] : ''; }, dt = x => (/^\d{4}-\d\d-\d\d$/.test(String(x || '')) ? String(x) : '');
  return { kind: KINDS[v.kind] ? v.kind : 'other', name: String(v.name || '').slice(0, 40), area: String(v.area || '').slice(0, 30), date: dt(v.date), time: tm(v.time), outDate: dt(v.outDate), outTime: tm(v.outTime), mood: MOODS[v.mood] ? v.mood : '' };
}
function imgToPart(file) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const sc = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok({ mimeType: 'image/jpeg', data: c.toDataURL('image/jpeg', .82).split(',')[1] }); };
    im.onerror = () => { URL.revokeObjectURL(u); no(); };
    im.src = u;
  });
}
ui.resvImgs = [];
$('#resvFile').addEventListener('change', async e => {
  const fs = [...e.target.files].slice(0, 3); e.target.value = '';
  try { ui.resvImgs = (await Promise.all(fs.map(imgToPart))).slice(0, 3); } catch (x) { ui.resvImgs = []; $('#resvImgNote').textContent = '사진을 불러오지 못했어요.'; return; }
  $('#resvImgNote').textContent = ui.resvImgs.length ? `캡처 ${ui.resvImgs.length}장을 올렸어요. “읽어서 반영하기”를 눌러요.` : '';
});
async function readResv(btn) {
  const st = $('#resvStatus'), text = $('#resvText').value.trim().slice(0, 600), imgs = ui.resvImgs || [], s = su();
  if (!text && !imgs.length) { st.textContent = '글을 적거나 캡처를 올려 주세요.'; return; }
  if (s.resv.length >= 8) { st.textContent = '예약은 8곳까지 넣을 수 있어요.'; return; }
  if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
  if (aiCtl) return;
  busy(btn, true, '읽는 중…');
  try {
    const res = await askAI(resvPrompt(text, imgs.length), st, $('#bPlanStop'), imgs);
    const list = res && Array.isArray(res.resv) ? res.resv.map(cleanResv).filter(r => r.name) : null;
    if (!list || !list.length) { st.textContent = '예약 정보를 찾지 못했어요. 글로 적어서 다시 해 보거나 직접 추가해 주세요.'; return; }
    s.resv.push(...list.slice(0, 8 - s.resv.length));
    $('#resvText').value = ''; ui.resvImgs = []; $('#resvImgNote').textContent = '';
    fitResv(); renderSetup(); st.textContent = '';
    toast(`${list.length}곳을 읽어 왔어요. 맞는지 확인해 주세요`);
  } catch (e) { st.textContent = aiErr(e); }
  finally { busy(btn, false); }
}
$('#bResvRead').addEventListener('click', e => readResv(e.currentTarget));
$('#resvList').addEventListener('change', e => {
  const f = e.target.dataset.rf, i = +e.target.closest('.rc').dataset.i, r = su().resv[i]; if (!f || !r) return;
  r[f] = f === 'name' || f === 'area' ? e.target.value.trim() : e.target.value;
  fitResv(); renderSetup();
});
$('#plSel').addEventListener('change', e => { const s = su(); s.place = e.target.value || null; s.pl = {}; renderSetup(); });

// ---- 눈 바꾸기 이스터에그 ----
ui.eye = { ...DEF };
const eyeNm = n => n < 0 ? '원래 눈' : NAMES[n];
function eyeThumbs() {
  [['#eyeDog', 1, 'd'], ['#eyeCat', 0, 'c']].forEach(([sel, isDog, k]) => {
    const box = $(sel);
    if (!box.children.length) [-1, 0, 1, 2, 3, 4, 5, 6, 7].forEach(j => {
      const a = document.createElement('button'); a.type = 'button'; a.dataset.k = k; a.dataset.j = j;
      a.innerHTML = '<canvas width="480" height="162"></canvas>' + eyeNm(j);
      const cv = a.firstChild;
      if (j < 0) origThumb(cv, isDog); else { const c = cv.getContext('2d'); c.translate(240, 84); drawEyes(c, isDog ? 0 : 1, j); }
      a.onclick = () => { ui.eye[k] = j; eyeView(); };
      box.append(a);
    });
    [...box.children].forEach(a => a.setAttribute('aria-pressed', ui.eye[k] === +a.dataset.j));
  });
  $('#eyeDN').textContent = eyeNm(ui.eye.d); $('#eyeCN').textContent = eyeNm(ui.eye.c);
}
let eyeSeq = 0;
async function eyeView() {
  eyeThumbs();
  const my = ++eyeSeq, { compose } = await import('./eyes.js');
  const u = await compose('pair', ui.eye);
  if (my === eyeSeq) $('#eyeScene').src = u;
}
function openEye() { ui.eye = { ...eyeCur() }; $('#eyeModal').hidden = false; document.body.classList.add('noscroll'); eyeView(); $('#bEyeClose').focus(); }
function closeEye() { if ($('#eyeModal').hidden) return; $('#eyeModal').hidden = true; document.body.classList.remove('noscroll'); $('#bEye').focus(); }
function saveEyes(eyesVal) {
  setEyes(eyesVal); lsSet('eyes', eyesVal ? JSON.stringify(eyesVal) : null);
  if (CP()) { S.couple = { ...S.couple, eyes: eyesVal }; w(() => S.st.update(CP(), { eyes: eyesVal })); }
}
function refreshEyeIcon() { drawIcon($('#eyeIcon'), eyeCur()); }
document.addEventListener('eyeschange', refreshEyeIcon);
onChange(() => { renderLang(); loadWeather(true); ui.foodPick = null; refreshWheel(false); renderFoodResult(); });
setTheme(lsGet('theme'), false);
setFont(lsGet('font'), false);
$('#fontBox').addEventListener('toggle', renderFonts);
try { const e = JSON.parse(lsGet('eyes') || 'null'); if (e) setEyes(e); } catch (e) {}
refreshEyeIcon();
$('#bEye').addEventListener('click', openEye);
$('#pairTap').addEventListener('click', onPairTap);
document.addEventListener('visibilitychange', () => { if (document.hidden && S.tapT) { clearTimeout(S.tapT); flushTap(); } });
$('#eyeModal').addEventListener('click', e => { if (e.target.id === 'eyeModal') closeEye(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeTheme(); closeEye(); closeModal(); if (!$('#a2hs').hidden) byId.bA2Close(); } });

/* ---------- 시작 ---------- */
async function start() {
  await initI18n(); renderLang();
  initSelects(); renderStaticChips(); renderSetup(); syncPressed();
  showStage('load');
  if (!isStandalone() && !lsGet('tdd_a2hs')) openA2hs();
  const slow = setTimeout(() => { $('#loadMsg').textContent = '연결이 늦어지고 있어요. 조금만 기다려 주세요…'; }, 8000);
  S.st = await connect(); clearTimeout(slow);
  S.uid = S.st.uid;
  if (S.st.mode === 'demo') setBanner('demo', S.st.failed ? 'Firebase에 연결하지 못해 체험 모드로 열었어요. 설정을 확인해 주세요.' : '체험 모드: 아직 Firebase 연결 전이라 이 기기에만 저장돼요.');
  const code = lsGet('tdd_code');
  if (code && /^[A-Z0-9]{6}$/.test(code)) { S.code = code; enterApp(); }
  else showStage('start');
}
start().catch(e => { console.error(e); $('#loadMsg').textContent = '문제가 생겼어요. 페이지를 새로고침해 주세요.'; });

/* ---------- 데이트 신청서 ---------- */
const IV_IMGS = ['cat-spark', 'dog-spark', 'cat-heart', 'dog-heart', 'dog-side', 'cat-side'];
const ivUi = { idx: 0, gal: null, ready: false };
const GAL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.500 3.500 3 3-2.500L20 16.500"/></svg>';
function ivRenderSlides() {
  const box = $('#ivSlides');
  box.innerHTML = IV_IMGS.map(k => `<div class="ivSlide"><img src="img/letter-${k}.webp" alt=""></div>`).join('')
    + `<div class="ivSlide gal" id="ivGalSlide">${ivUi.gal ? `<img src="${ivUi.gal}" alt=""><span class="chg">바꾸기</span>` : `<div>${GAL_SVG}갤러리에서 선택</div>`}</div>`;
  $('#ivDots').innerHTML = [...IV_IMGS, 'g'].map((_, i) => `<i class="${i === ivUi.idx ? 'on' : ''}"></i>`).join('');
}
function ivSyncDots() { $$('#ivDots i').forEach((d, i) => d.classList.toggle('on', i === ivUi.idx)); }
function ivFromScroll() { const b = $('#ivSlides'); const i = Math.round(b.scrollLeft / Math.max(1, b.clientWidth)); if (i !== ivUi.idx) { ivUi.idx = i; ivSyncDots(); } }
function ivShrink(file, max = 720, q = 0.78) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
    im.src = url;
  });
}
function initInvite() {
  if (!ivUi.ready) {
    ivUi.ready = true;
    $('#ivSlides').addEventListener('scroll', () => { clearTimeout(ivUi.t); ivUi.t = setTimeout(ivFromScroll, 60); }, { passive: true });
    $('#ivSlides').addEventListener('click', e => { if (e.target.closest('#ivGalSlide')) $('#ivFile').click(); });
    $('#ivFile').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      try { ivUi.gal = await ivShrink(f); ivRenderSlides(); const b = $('#ivSlides'); b.scrollTo({ left: b.clientWidth * IV_IMGS.length, behavior: 'auto' }); ivUi.idx = IV_IMGS.length; ivSyncDots(); }
      catch (err) { toast('사진을 불러오지 못했어요'); }
    });
    $('#ivMsg').addEventListener('input', () => { $('#ivCnt').textContent = `${$('#ivMsg').value.length} / 50`; });
  }
  ivUi.idx = 0; ivRenderSlides(); $('#ivSlides').scrollLeft = 0;
  const p = partnerId(); if (!$('#ivTo').value) $('#ivTo').value = p ? nickOf(p) : '';
  if (!$('#ivDate').value) { const d = new Date(Date.now() + 864e5 * 3); $('#ivDate').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
}
function playFold() {
  return new Promise(done => {
    const fx = $('#sendFx'), st = fx.querySelector('.sfStage');
    st.classList.remove('go'); fx.hidden = false; void st.offsetWidth; st.classList.add('go');
    setTimeout(() => { fx.hidden = true; st.classList.remove('go'); done(); }, reduceMotion() ? 500 : 3950);
  });
}
async function sendInvite() {
  const p = partnerId();
  if (!p) { toast('상대가 입장하면 보낼 수 있어요'); return; }
  const to = $('#ivTo').value.trim(), date = $('#ivDate').value, place = $('#ivPlace').value.trim(), msg = $('#ivMsg').value.trim();
  if (!to) { toast('받는 사람 이름을 적어 주세요'); $('#ivTo').focus(); return; }
  if (!date) { toast('데이트 날짜를 골라 주세요'); return; }
  if (!place) { toast('만남 장소와 시간을 적어 주세요'); $('#ivPlace').focus(); return; }
  const photo = ivUi.idx >= IV_IMGS.length ? ivUi.gal : IV_IMGS[ivUi.idx];
  if (!photo) { toast('갤러리에서 사진을 골라 주세요'); return; }
  const id = nid(), d = { from: S.uid, fromNick: nickOf(S.uid), to, date, place, msg, photo, createdAt: Date.now() };
  const btn = $('#bIvSend'); btn.disabled = true;
  const [ok] = await Promise.all([w(() => S.st.set(CP() + '/letters/' + id, d)), playFold()]);
  btn.disabled = false;
  if (!ok) return;
  $('#ivPlace').value = ''; $('#ivMsg').value = ''; $('#ivCnt').textContent = '0 / 50';
  toast('데이트 신청서를 보냈어요');
  setTab('content');
}
const unreadLetters = () => (S.letters || []).filter(l => resolve(l.from) !== resolve(S.uid)).sort((a, b) => a.createdAt - b.createdAt);
function renderMail() {
  const b = $('#bMail'); if (!b) return;
  const n = S.code ? unreadLetters().length : 0;
  b.hidden = !n; b.classList.toggle('shake', !!n);
}
const ivDateText = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return s || ''; const d = new Date(+m[1], +m[2] - 1, +m[3]); return `${+m[2]}월 ${+m[3]}일 ${'일월화수목금토'[d.getDay()]}요일`; };
const ivPhotoSrc = l => (l.photo && l.photo.startsWith('data:') ? l.photo : `img/letter-${l.photo}.webp`);
function letterHtml(l) {
  const gal = l.photo && l.photo.startsWith('data:');
  return `<i class="lcTape"></i>
  <div class="lcPolaroid"><div class="lcPhoto"><img class="${gal ? 'gal' : ''}" src="${ivPhotoSrc(l)}" alt=""></div><div class="lcTo">${esc(l.to)}에게</div></div>
  <div class="lcLine">정중한 데이트를 신청합니다</div>
  <div class="lcMemo">
    <div class="lcRow"><b>데이트 날짜</b>${esc(ivDateText(l.date))}</div>
    <div class="lcRow"><b>만남 장소 및 시간</b>${esc(l.place)}</div>
    ${l.msg ? `<div class="lcRow"><b>기대의 한마디</b>${esc(l.msg)}</div>` : ''}
  </div>
  <div class="lcFrom">- ${esc(l.fromNick || '')} 드림</div>`;
}
function openLetter() {
  const l = unreadLetters()[0]; if (!l) return;
  ui.ltr = l;
  $('#ltrCard').innerHTML = letterHtml(l);
  const v = $('#ltrView'); v.classList.remove('open'); v.hidden = false; void v.offsetWidth; v.classList.add('open');
  S.letters = S.letters.filter(x => x.id !== l.id); renderMail();
  w(() => S.st.del(CP() + '/letters/' + l.id));
}
function closeLetter() { $('#ltrView').hidden = true; $('#ltrView').classList.remove('open'); ui.ltr = null; if (unreadLetters().length) toast('읽을 편지가 더 있어요'); }
function wrapText(c, text, x, y, maxW, lh) {
  let line = '';
  for (const ch of String(text)) { const t = line + ch; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); y += lh; line = ch; } else line = t; }
  c.fillText(line, x, y); return y + lh;
}
async function shareBlob(blob, name) {
  const file = new File([blob], name, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('이미지로 저장했어요');
}
async function saveBriefImg(pl) {
  const W = 1080, PAD = 70, IN = 60, F = "'Stylish','IBM Plex Sans KR',sans-serif", B = "'IBM Plex Sans KR',sans-serif";
  const byDay = {}; pl.slots.forEach(p => { (byDay[P(p).d] = byDay[P(p).d] || []).push(p); });
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W;
  const lines = (txt, font, maxW) => { c.font = font; const out = []; let l = ''; for (const ch of String(txt)) { const t = l + ch; if (c.measureText(t).width > maxW && l) { out.push(l); l = ch; } else l = t; } out.push(l); return out; };
  const tw = W - (PAD + IN) * 2;
  const draw = (H) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#f4f1fb'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fffdf9'; c.strokeStyle = '#1f1c24'; c.lineWidth = 3; c.beginPath(); c.roundRect(PAD, PAD, W - PAD * 2, H - PAD * 2, 40); c.fill(); c.stroke();
    let y = PAD + 100; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#6a6380'; c.font = `400 34px ${F}`; c.fillText('오늘 뭐하지?', PAD + IN, y); y += 56;
    c.fillStyle = '#1f1c24'; for (const l of lines(planRangeText(pl), `400 46px ${F}`, tw)) { c.font = `400 46px ${F}`; c.fillText(l, PAD + IN, y); y += 58; }
    y += 10;
    for (const [d, ps] of Object.entries(byDay)) {
      const dt = pl.startDate ? shortD(addDays(pl.startDate, +d)) : '', dc = dayCost(pl, d);
      c.strokeStyle = '#ddd7e8'; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(PAD + IN, y); c.lineTo(W - PAD - IN, y); c.stroke(); c.setLineDash([]); y += 62;
      c.fillStyle = '#1f1c24'; c.font = `400 44px ${F}`; c.fillText(`${+d + 1}일차`, PAD + IN, y);
      const meta = [dt, dc ? money(dc) : ''].filter(Boolean).join(' · '); if (meta) { c.font = `400 30px ${F}`; c.fillStyle = '#6a6380'; c.textAlign = 'right'; c.fillText(meta, W - PAD - IN, y); c.textAlign = 'left'; }
      y += 22;
      for (const p of ps) {
        const it = pl.items['s' + p]; if (!it) continue;
        const name = it.type === 'act' ? it.t + (it.c ? ` (${it.c})` : '') : (it.n || '미정');
        y += 48; c.fillStyle = '#6a6380'; c.font = `400 30px ${F}`; c.fillText(tr(SLOTS[P(p).i].short), PAD + IN, y);
        const nl = lines(name, `600 36px ${B}`, tw - 190); c.fillStyle = '#1f1c24'; c.font = `600 36px ${B}`;
        nl.forEach((l, i) => { c.fillText(l, PAD + IN + 190, y + i * 46); }); y += (nl.length - 1) * 46;
        if (it.type === 'act' && it.d) { const dl = lines(it.d, `400 30px ${B}`, tw - 190); c.fillStyle = '#6a6380'; c.font = `400 30px ${B}`; dl.forEach(l => { y += 42; c.fillText(l, PAD + IN + 190, y); }); }
        y += 22;
      }
      y += 14;
    }
    return y;
  };
  cv.height = 4000; const endY = draw(4000), H = endY + 70 + 60;
  cv.height = H; draw(H);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) { toast('저장하지 못했어요'); return; }
  await shareBlob(blob, 'date-briefing.png');
}
async function saveLetter() {
  const l = ui.ltr; if (!l) return;
  const W = 1080, F = "'Stylish','IBM Plex Sans KR',sans-serif", B = "'IBM Plex Sans KR',sans-serif";
  const img = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = ivPhotoSrc(l); });
  const gal = l.photo.startsWith('data:');
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W;
  const wrap = (txt, font, maxW) => { c.font = font; const out = []; let s = ''; for (const ch of String(txt)) { const t = s + ch; if (c.measureText(t).width > maxW && s) { out.push(s); s = ch; } else s = t; } out.push(s); return out; };
  const rows = [['데이트 날짜', ivDateText(l.date)], ['만남 장소 및 시간', l.place]]; if (l.msg) rows.push(['기대의 한마디', l.msg]);
  const MX = 150, MW = W - MX * 2, TW = MW - 80;
  const prep = rows.map(([t, v]) => ({ t, ls: wrap(v, `600 40px ${B}`, TW) }));
  const memoH = 50 + prep.reduce((n, r) => n + 50 + r.ls.length * 54 + 36, 0);
  const PY = 190, PH = 700, MY = PY + PH + 200, H = MY + memoH + 190;
  cv.height = H;
  c.fillStyle = '#f4f1fb'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#1f1c24'; c.lineWidth = 3; c.strokeRect(50, 50, W - 100, H - 100);
  c.textBaseline = 'alphabetic';
  // 마스킹테이프
  c.save(); c.translate(W / 2, 100); c.rotate(-0.04); c.fillStyle = 'rgba(190,176,230,.85)'; c.fillRect(-110, -26, 220, 64); c.restore();
  // 폴라로이드
  c.save(); c.translate(W / 2, PY + PH / 2); c.rotate(-0.035);
  c.fillStyle = '#fffdf9'; c.strokeStyle = '#1f1c24'; c.lineWidth = 3; c.fillRect(-300, -PH / 2, 600, PH); c.strokeRect(-300, -PH / 2, 600, PH);
  c.fillStyle = '#ebe6f8'; c.fillRect(-270, -PH / 2 + 30, 540, 520); c.strokeRect(-270, -PH / 2 + 30, 540, 520);
  if (img) { c.save(); c.beginPath(); c.rect(-270, -PH / 2 + 30, 540, 520); c.clip(); const k = gal ? Math.max(540 / img.width, 520 / img.height) : Math.min(540 / img.width, 520 / img.height) * 0.94; c.drawImage(img, -img.width * k / 2, -PH / 2 + 30 + 260 - img.height * k / 2, img.width * k, img.height * k); c.restore(); }
  c.fillStyle = '#1f1c24'; c.font = `400 64px ${F}`; c.textAlign = 'center'; c.fillText(`${l.to}에게`, 0, PH / 2 - 52);
  c.restore();
  c.textAlign = 'center'; c.fillStyle = '#6a6380'; c.font = `400 46px ${F}`; c.fillText('정중한 데이트를 신청합니다', W / 2, PY + PH + 90);
  // 메모지
  c.fillStyle = '#fffdf9'; c.strokeStyle = '#1f1c24'; c.lineWidth = 3; c.beginPath(); c.roundRect(MX, MY, MW, memoH, 18); c.fill(); c.stroke();
  let y = MY + 40; c.textAlign = 'left';
  prep.forEach((r, i) => {
    if (i) { c.strokeStyle = '#ddd7e8'; c.lineWidth = 2; c.beginPath(); c.moveTo(MX + 30, y - 4); c.lineTo(MX + MW - 30, y - 4); c.stroke(); y += 12; }
    y += 40; c.fillStyle = '#6a6380'; c.font = `400 32px ${F}`; c.fillText(r.t, MX + 40, y); y += 14;
    c.fillStyle = '#1f1c24'; c.font = `600 40px ${B}`; r.ls.forEach(s => { y += 54; c.fillText(s, MX + 40, y); }); y += 22;
  });
  c.textAlign = 'right'; c.fillStyle = '#1f1c24'; c.font = `400 48px ${F}`; c.fillText(`- ${l.fromNick || ''} 드림`, W - MX, MY + memoH + 90);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) { toast('저장하지 못했어요'); return; }
  const file = new File([blob], 'date-invitation.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'date-invitation.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('이미지로 저장했어요');
}

/* ---------- 짝꿍 쓰다듬기 ---------- */
const pet = { mode: 'pair', who: 'dog', frame: 'dog', photo: lsGet('petPhoto') || null, adj: (() => { try { const v = JSON.parse(lsGet('petAdj') || ''); return { x: +v.x || 0, y: +v.y || 0, z: Math.max(1, +v.z || 1), ar: +v.ar || 1 }; } catch (e) { return { x: 0, y: 0, z: 1, ar: 1 }; } })(), adjusting: false, feat: 'pet', ptrs: new Map(), n: +(lsGet('petN') || 0) || 0, ready: false, urls: {}, key: '', down: false, last: null, dist: 0, hd: 0, cnt: 0, t: 0 };
const PET_PATHS = {
  cat: ['M40 120 L55 30 L120 75 Q150 68 180 75 L245 30 L260 120 Q275 160 262 200 Q240 270 150 275 Q60 270 38 200 Q25 160 40 120Z'],
  dog: ['M75 60 Q150 25 225 60 Q250 85 252 140 Q255 215 215 255 Q150 285 85 255 Q45 215 48 140 Q50 85 75 60Z', 'M72 70 Q14 80 16 170 Q20 220 56 204 Q62 140 76 100Z', 'M228 70 Q286 80 284 170 Q280 220 244 204 Q238 140 224 100Z']
};
function petGeo() {
  const { ar, z, x, y } = pet.adj, W0 = ar >= 1 ? 300 * ar : 300, H0 = ar >= 1 ? 300 : 300 / ar, W = W0 * z, H = H0 * z;
  const mx = Math.max(0, (W - 300) / 2) + 90, my = Math.max(0, (H - 300) / 2) + 90, cx = Math.max(-mx, Math.min(mx, x)), cy = Math.max(-my, Math.min(my, y));
  return { W, H, x: 150 - W / 2 + cx, y: 150 - H / 2 + cy, cx, cy };
}
function petImageTag() { const g = petGeo(); return `<image id="petPh" href="${pet.photo}" x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.W.toFixed(1)}" height="${g.H.toFixed(1)}" preserveAspectRatio="none" clip-path="url(#petClip)"/>`; }
function petApplyAdj() { const el = $('#petPh'); if (!el) return; const g = petGeo(); pet.adj.x = g.cx; pet.adj.y = g.cy; el.setAttribute('x', g.x.toFixed(1)); el.setAttribute('y', g.y.toFixed(1)); el.setAttribute('width', g.W.toFixed(1)); el.setAttribute('height', g.H.toFixed(1)); $('#petZoom').value = pet.adj.z; }
const petSaveAdj = () => lsSet('petAdj', JSON.stringify(pet.adj));
function petRenderSvg() {
  const ps = PET_PATHS[pet.frame], clip = ps.map(d => `<path d="${d}"/>`).join('');
  $('#petSvg').innerHTML = `<defs><clipPath id="petClip">${clip}</clipPath></defs>
    <g fill="#1f1c24" stroke="#1f1c24" stroke-width="10" stroke-linejoin="round">${clip}</g>
    <rect x="0" y="0" width="300" height="300" fill="#ebe6f8" clip-path="url(#petClip)"/>
    ${pet.photo ? petImageTag() : ''}`;
  $('#petStage').querySelectorAll('.ph').forEach(x => x.remove());
  if (!pet.photo) $('#petStage').insertAdjacentHTML('beforeend', '<div class="ph">여기를 눌러서<br>사진을 골라 주세요</div>');
}
async function petBuildImgs() {
  const st = eyeCur(), key = `${st.d}/${st.c}`;
  if (pet.key === key && pet.urls.dog) return;
  pet.key = key;
  pet.urls = { dogN: await petImage('dog', st, false), catN: await petImage('cat', st, false), dogH: await petImage('dog', st, true), catH: await petImage('cat', st, true) };
}
function petSyncUi() {
  cheekReset();
  $$('[data-pet-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.petMode === pet.mode)));
  $$('[data-pet-who]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.petWho === pet.who)));
  $$('[data-pet-frame]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.petFrame === pet.frame)));
  $('#petPairOpt').hidden = pet.mode !== 'pair'; $('#petPhotoOpt').hidden = pet.mode !== 'photo';
  $('#petAdjRow').hidden = !(pet.mode === 'photo' && pet.photo); $('#petZoomL').hidden = $('#bPetReset').hidden = !pet.adjusting; $('#bPetAdj').textContent = pet.adjusting ? '맞추기 끝' : '얼굴 맞추기'; $('#petStage').classList.toggle('adj', pet.adjusting && pet.mode === 'photo'); $('#petHint').textContent = pet.adjusting && pet.mode === 'photo' ? '사진을 끌어서 옮기고, 두 손가락이나 크기 막대로 키워요' : '손가락으로 쓱쓱 문질러 보세요';
  $('#petImg').hidden = pet.mode !== 'pair'; $('#petSvg').toggleAttribute('hidden', pet.mode !== 'photo');
  const ck = pet.feat === 'cheek';
  $$('[data-pet-feat]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.petFeat === pet.feat)));
  $('#petTitle').textContent = ck ? '볼따구 늘리기' : '짝꿍 쓰다듬기'; $('#petCntBox').hidden = ck; $('#petStage').classList.toggle('cheek', ck);
  if (ck) { const adj = pet.mode === 'photo' && pet.adjusting; $('#petImg').hidden = true; $('#petSvg').toggleAttribute('hidden', !adj); $('#petCv').hidden = adj; if (!adj) $('#petHint').textContent = '머리를 잡고 쭉 늘려 보세요'; } else $('#petCv').hidden = true;
  $('#petN').textContent = pet.n;
  if (pet.mode === 'photo') petRenderSvg(); else $('#petStage').querySelectorAll('.ph').forEach(x => x.remove());
  if (ck) cheekPrep();
}
async function petShowNormal() { await petBuildImgs(); if (pet.mode === 'pair') { $('#petImg').src = pet.urls[pet.who === 'dog' ? 'dogN' : 'catN']; $('#petImg').dataset.h = ''; } }
function petHeart(x, y) {
  const st = $('#petStage'), r = st.getBoundingClientRect(), h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  h.setAttribute('viewBox', '0 0 24 24'); h.setAttribute('class', 'petHeart'); h.style.left = (x - r.left + (Math.random() * 24 - 12)) + 'px'; h.style.top = (y - r.top - 10) + 'px';
  h.innerHTML = '<path d="M12 20.5s-7.5-4.6-9.6-9.4C.9 7.5 3 4 6.6 4c2 0 3.6 1.1 5.4 3.2C13.8 5.1 15.4 4 17.4 4 21 4 23.1 7.5 21.6 11.1 19.5 15.9 12 20.5 12 20.5z"/>';
  st.appendChild(h); setTimeout(() => h.remove(), 1100);
}
function petMove(e) {
  const tgt = pet.mode === 'pair' ? $('#petImg') : $('#petSvg');
  if (pet.last) {
    const dx = e.clientX - pet.last.x, dy = e.clientY - pet.last.y, d = Math.hypot(dx, dy);
    pet.dist += d; pet.hd += d; pet.cnt += d;
    if (d > 0) { const r = $('#petStage').getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; tgt.style.transform = reduceMotion() ? '' : `translate(${(nx * 14).toFixed(1)}px,${(ny * 8).toFixed(1)}px) rotate(${(nx * 4).toFixed(2)}deg) scale(1.02,.98)`; }
    if (pet.hd > 70) { pet.hd = 0; petHeart(e.clientX, e.clientY); }
    if (pet.cnt > 180) { pet.cnt = 0; pet.n++; $('#petN').textContent = pet.n; lsSet('petN', String(pet.n)); }
  }
  pet.last = { x: e.clientX, y: e.clientY };
  if (pet.mode === 'pair' && pet.urls.dogH && $('#petImg').dataset.h !== '1') { $('#petImg').src = pet.urls[pet.who === 'dog' ? 'dogH' : 'catH']; $('#petImg').dataset.h = '1'; }
  clearTimeout(pet.t); pet.t = setTimeout(petRest, 900);
}
function petRest() { const tgt = pet.mode === 'pair' ? $('#petImg') : $('#petSvg'); tgt.style.transform = ''; if (pet.mode === 'pair' && pet.urls.dogN) { $('#petImg').src = pet.urls[pet.who === 'dog' ? 'dogN' : 'catN']; $('#petImg').dataset.h = ''; } }
async function initPet() {
  if (!pet.ready) {
    pet.ready = true;
    const st = $('#petStage');
    st.addEventListener('pointerdown', e => {
      if (pet.feat === 'cheek' && !chAdj()) { cheekDown(e); return; }
      if (pet.mode === 'photo' && !pet.photo) { $('#petFile').click(); return; }
      if (pet.mode === 'photo' && pet.adjusting) { pet.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { st.setPointerCapture(e.pointerId); } catch (x) {} pet.pd = null; return; }
      pet.down = true; pet.last = { x: e.clientX, y: e.clientY }; try { st.setPointerCapture(e.pointerId); } catch (x) {} petMove(e);
    });
    st.addEventListener('pointermove', e => {
      if (pet.feat === 'cheek' && !chAdj()) { cheekMove(e); return; }
      if (pet.mode === 'photo' && pet.adjusting && pet.ptrs.has(e.pointerId)) {
        const prev = pet.ptrs.get(e.pointerId), k = 300 / ($('#petSvg').getBoundingClientRect().width || 300);
        if (pet.ptrs.size >= 2) {
          const pts0 = [...pet.ptrs.values()], d0 = Math.hypot(pts0[0].x - pts0[1].x, pts0[0].y - pts0[1].y);
          pet.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const pts1 = [...pet.ptrs.values()], d1 = Math.hypot(pts1[0].x - pts1[1].x, pts1[0].y - pts1[1].y);
          if (d0 > 10) pet.adj.z = Math.max(1, Math.min(3.5, pet.adj.z * d1 / d0));
        } else { pet.adj.x += (e.clientX - prev.x) * k; pet.adj.y += (e.clientY - prev.y) * k; pet.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); }
        petApplyAdj(); return;
      }
      if (pet.down) petMove(e);
    });
    const up = e => { if (pet.feat === 'cheek' && !chAdj()) { cheekUp(e); return; } if (e && pet.ptrs.has(e.pointerId)) { pet.ptrs.delete(e.pointerId); petSaveAdj(); } pet.down = false; pet.last = null; clearTimeout(pet.t); pet.t = setTimeout(petRest, 500); };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('lostpointercapture', e => { if (pet.feat === 'cheek' && !chAdj()) cheekUp(e); });
    $('#t-pet').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.petFeat) { pet.feat = b.dataset.petFeat; petSyncUi(); if (pet.feat === 'pet') petShowNormal(); }
      else if (b.dataset.petMode) { pet.mode = b.dataset.petMode; petSyncUi(); petShowNormal(); }
      else if (b.dataset.petWho) { pet.who = b.dataset.petWho; petSyncUi(); petShowNormal(); }
      else if (b.dataset.petFrame) { pet.frame = b.dataset.petFrame; petSyncUi(); }
      else if (b.id === 'bPetPick') $('#petFile').click();
      else if (b.id === 'bPetAdj') { pet.adjusting = !pet.adjusting; petSyncUi(); }
      else if (b.id === 'bPetReset') { pet.adj = { x: 0, y: 0, z: 1, ar: pet.adj.ar }; petApplyAdj(); petSaveAdj(); }
    });
    $('#petFile').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      try { pet.photo = await ivShrink(f, 600, 0.82); lsSet('petPhoto', pet.photo); const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = pet.photo; }); pet.adj = { x: 0, y: 0, z: 1, ar: im.width / im.height }; petSaveAdj(); pet.adjusting = true; petSyncUi(); } catch (x) { toast('사진을 불러오지 못했어요'); }
    });
    $('#petZoom').addEventListener('input', e => { pet.adj.z = +e.target.value; petApplyAdj(); petSaveAdj(); });
    document.addEventListener('eyeschange', () => { pet.key = ''; if (ui.tab === 'pet') petShowNormal(); });
  }
  petSyncUi(); await petShowNormal();
}

/* ---------- 볼따구 늘리기 ---------- */
const ch = { src: null, key: '', grabs: new Map(), springs: [], raf: 0, N: 18, ctx: null };
const CH_S = 640, CH_MAX = 0.2, CH_SIG = 0.17;
const CH_ZONE = { dog: { yb: .56 }, cat: { yb: .57 }, photo: { yb: .62 } };
const chZone = () => CH_ZONE[pet.mode === 'photo' ? 'photo' : pet.who];
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* 머리(눈 포함)만 움직이고 몸통은 고정: 목 아래로 갈수록 영향이 0 */
const chAdj = () => pet.mode === 'photo' && pet.adjusting;
function chMask(u, v) { if (pet.mode === 'photo') return 1; return 1 - sstep(chZone().yb - .07, chZone().yb + .05, v); }
const chHit = p => pet.mode === 'photo' || p.y < chZone().yb;
async function cheekPrep() {
  const key = [pet.mode, pet.who, pet.frame, pet.photo && pet.photo.length, JSON.stringify(pet.adj), pet.key].join('|');
  if (ch.key === key && ch.src) { cheekDraw(); return; }
  await petBuildImgs();
  const s = document.createElement('canvas'); s.width = s.height = CH_S; const c = s.getContext('2d');
  if (pet.mode === 'pair') {
    const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = pet.urls[pet.who === 'dog' ? 'dogN' : 'catN']; });
    if (im) c.drawImage(im, 0, 0, CH_S, CH_S);
  } else {
    const k = CH_S / 300, ps = PET_PATHS[pet.frame].map(d => new Path2D(d));
    c.scale(k, k); c.fillStyle = '#1f1c24'; c.strokeStyle = '#1f1c24'; c.lineWidth = 10; c.lineJoin = 'round';
    ps.forEach(p => { c.fill(p); c.stroke(p); });
    const ph = pet.photo ? await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = pet.photo; }) : null;
    ps.forEach(p => { c.save(); c.clip(p); c.fillStyle = '#ebe6f8'; c.fillRect(0, 0, 300, 300); if (ph) { const g = petGeo(); c.drawImage(ph, g.x, g.y, g.W, g.H); } c.restore(); });
  }
  ch.src = s; ch.key = key; ch.ctx = $('#petCv').getContext('2d'); cheekDraw();
}
function cheekField(u, v) {
  let dx = 0, dy = 0;
  const mk = chMask(u, v);
  if (mk <= 0) return [0, 0];
  const add = (cx, cy, ddx, ddy) => { const w = Math.exp(-((u - cx) ** 2 + (v - cy) ** 2) / (2 * CH_SIG * CH_SIG)) * mk; dx += ddx * w; dy += ddy * w; };
  ch.grabs.forEach(g => { const d = cheekDisp(g); add(g.p0.x, g.p0.y, d.x, d.y); });
  const now = performance.now();
  ch.springs.forEach(sp => { const t = (now - sp.t0) / 1000, f = Math.exp(-5.2 * t) * Math.cos(15 * t); add(sp.c.x, sp.c.y, sp.d.x * f, sp.d.y * f); });
  return [dx, dy];
}
function cheekDisp(g) {
  const dx = g.cur.x - g.p0.x, dy = g.cur.y - g.p0.y, len = Math.hypot(dx, dy); if (!len) return { x: 0, y: 0 };
  const m = CH_MAX * Math.tanh(len / CH_MAX); return { x: dx / len * m, y: dy / len * m };
}
function cheekDraw() {
  if (!ch.src || !ch.ctx) return;
  const c = ch.ctx, N = ch.N, S = CH_S, V = [];
  c.clearRect(0, 0, S, S);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, [dx, dy] = cheekField(u, v); V.push([(u + dx) * S, (v + dy) * S]); }
  const tri = (a, b, d, sa, sb, sd) => {
    const [x0, y0] = sa, [x1, y1] = sb, [x2, y2] = sd, [u0, v0] = a, [u1, v1] = b, [u2, v2] = d;
    const den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1); if (!den) return;
    const m11 = (u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / den, m12 = (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / den;
    const m21 = (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / den, m22 = (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / den;
    const m31 = (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / den, m32 = (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / den;
    const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3, e = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * .7, p[1] + dy / l * .7]; };
    const A = e(a), B = e(b), C = e(d);
    c.save(); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.closePath(); c.clip();
    c.setTransform(m11, m12, m21, m22, m31, m32); c.drawImage(ch.src, 0, 0); c.restore();
  };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * (N + 1) + i, s = p => [p % (N + 1) / N * S, Math.floor(p / (N + 1)) / N * S];
    const p00 = k, p10 = k + 1, p01 = k + N + 1, p11 = k + N + 2;
    tri(V[p00], V[p10], V[p01], s(p00), s(p10), s(p01)); tri(V[p10], V[p11], V[p01], s(p10), s(p11), s(p01));
  }
}
/* 손가락이 떼어졌는데 이벤트를 못 받은 경우(아이폰 제스처 등)를 대비해 늘 깨끗하게 되돌려요 */
function cheekReset() {
  if (ch.raf) { cancelAnimationFrame(ch.raf); ch.raf = 0; }
  ch.grabs.clear(); ch.springs = [];
  try { cheekDraw(); } catch (e) {}
}
function cheekLoop() {
  ch.raf = 0;
  try {
    const now = performance.now(); ch.springs = ch.springs.filter(sp => now - sp.t0 < 1300);
    ch.grabs.forEach((g, id) => { if (now - (g.t || now) > 5000) { ch.grabs.delete(id); const d = cheekDisp(g); if (d.x || d.y) ch.springs.push({ c: g.p0, d, t0: now }); } });
    cheekDraw();
    if (ch.grabs.size || ch.springs.length) ch.raf = requestAnimationFrame(cheekLoop);
  } catch (e) { ch.grabs.clear(); ch.springs = []; }
}
const cheekKick = () => { if (!ch.raf) ch.raf = requestAnimationFrame(cheekLoop); };
function cheekPt(e) { const r = $('#petCv').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }
function cheekDown(e) {
  if (!ch.src) return; const p = cheekPt(e);
  if (p.x < 0 || p.y < 0 || p.x > 1 || p.y > 1) return;
  const a = ch.src.getContext('2d').getImageData(Math.min(CH_S - 1, Math.floor(p.x * CH_S)), Math.min(CH_S - 1, Math.floor(p.y * CH_S)), 1, 1).data[3];
  if (a < 40 || !chHit(p)) return;
  try { $('#petStage').setPointerCapture(e.pointerId); } catch (x) {}
  if (e.isPrimary) { ch.grabs.clear(); ch.springs = []; }
  ch.grabs.set(e.pointerId, { p0: p, cur: p, t: performance.now() }); cheekKick();
}
function cheekMove(e) { const g = ch.grabs.get(e.pointerId); if (!g) return; g.cur = cheekPt(e); g.t = performance.now(); cheekKick(); }
function cheekUp(e) {
  const g = e && ch.grabs.get(e.pointerId); if (!g) return;
  ch.grabs.delete(e.pointerId); const d = cheekDisp(g);
  if (d.x || d.y) ch.springs.push({ c: g.p0, d, t0: performance.now() }); cheekKick();
}
