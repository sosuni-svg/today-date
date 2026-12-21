// 오늘 뭐하지? — 화면과 동작
import { connect } from './store.js';
import { SLOTS, MOODS, BUDGETS, PLACES, MEALS, MEALC, DIS, ACT, FOOD, SURVEY, TRIPC, DAYN, FIXWHY, TFIXWHY } from './data.js';

/* ---------- 도우미 ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const nid = () => Date.now().toString(36) + rnd(1e8).toString(36);
const clone = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = () => (reduceMotion() ? 'auto' : 'smooth');
function setPath(o, path, v) { const ks = path.split('.'); let x = o; ks.slice(0, -1).forEach(k => { if (!x[k] || typeof x[k] !== 'object') x[k] = {}; x = x[k]; }); x[ks[ks.length - 1]] = v; }
function applyFields(obj, fields) { const o = clone(obj) || {}; for (const [k, v] of Object.entries(fields)) setPath(o, k, clone(v)); return o; }
function defMeal() { const h = new Date().getHours(); return h < 10 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner'; }
function dateLabel(s) { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${m}월 ${d}일 ${'일월화수목금토'[dt.getDay()]}요일`; }
function season() { const m = new Date().getMonth() + 1; return m <= 2 || m === 12 ? '겨울' : m <= 5 ? '봄' : m <= 8 ? '여름' : '가을'; }
const man = w => { w = +w || 0; const n = Math.round(w / 10000); return n >= 1 ? '약 ' + n.toLocaleString('ko-KR') + '만원' : '약 ' + w.toLocaleString('ko-KR') + '원'; };
const P = p => ({ d: Math.floor(p / 6), i: p % 6 });
const slotLabel = p => `${P(p).d + 1}일차 ${SLOTS[P(p).i].label}`;
const slotShort = p => `${P(p).d + 1}일차 ${SLOTS[P(p).i].short}`;

/* ---------- 상태 ---------- */
const S = { st: null, uid: null, code: null, couple: null, plan: null, trips: [], briefs: [], subs: [], planInit: false };
function freshSetup() { return { days: 1, s: null, e: null, wake: {}, mode: 'range', wakeDay: null, place: null, mix: null, sw: null, prefs: [{ mood: null, budget: null }] }; }
const ui = {
  tab: 'home', setup: freshSetup(), showSetup: false,
  food: { meal: defMeal(), kind: 'any', taste: 'any', target: null }, wheel: [], foodPick: null,
  trip: { where: 'AI 추천', days: '1박 2일', budget: '30~70만원', theme: ['힐링'] },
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
  try { await navigator.clipboard.writeText(text); toast('복사했어요'); }
  catch (e) { openModal('직접 복사해 주세요', `<p class="small">길게 눌러 전체 선택 후 복사하세요.</p><textarea id="copyArea" readonly>${esc(text)}</textarea>`); const a = $('#copyArea'); a.focus(); a.select(); }
}
function startMsg(m) { $('#startMsg').textContent = m || ''; }
function showStage(s) { $('#v-load').hidden = s !== 'load'; $('#v-start').hidden = s !== 'start'; $('#app').hidden = s !== 'app'; $('#bHome').hidden = s !== 'app'; }
function setTab(t) {
  ui.tab = t;
  $$('.tabv').forEach(v => { v.hidden = v.id !== 't-' + t; });
  $$('.tabs button').forEach(b => { if (b.dataset.tab === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (t === 'home') $('#bHome').setAttribute('aria-current', 'page'); else $('#bHome').removeAttribute('aria-current');
  if (t === 'brief') $('#briefDot').hidden = true;
  if (t === 'food') { renderFoodTarget(); if (!ui.wheel.length) refreshWheel(false); }
  window.scrollTo(0, 0);
}
function syncPressed() {
  $$('[data-set]').forEach(b => {
    const [o, k] = b.dataset.set.split('.'), v = ui[o] && ui[o][k];
    b.setAttribute('aria-pressed', String(Array.isArray(v) ? v.includes(b.dataset.v) : v === b.dataset.v));
  });
  $$('[data-set="food.meal"]').forEach(b => { b.disabled = ui.food.target != null && b.dataset.v !== ui.food.meal; });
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
    if (k === 'place' && v !== 'mix') { s.mix = null; s.sw = null; if (s.mode === 'switch') s.mode = 'range'; }
    if (k === 'mix') { s.sw = null; s.mode = s.e != null ? 'switch' : 'range'; }
    renderSetup();
  }
  syncPressed();
  if (o === 'food') { ui.foodPick = null; refreshWheel(false); renderFoodResult(); }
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
function updPlan(fields) {
  const f = { ...fields, by: S.uid, at: Date.now() };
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
function delBrief(id) { S.briefs = S.briefs.filter(b => b.id !== id); renderHistory(); return w(() => S.st.del(CP() + '/briefs/' + id)); }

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
    S.couple = d; renderMembers(); renderTripStatus();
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
  S.subs.push(st.watchList(CP() + '/briefs', l => { S.briefs = l; renderHistory(); }, err, 30));
}
function enterApp() { lsSet('tdd_code', S.code); showStage('app'); subscribe(); renderAll(); setTab(ui.tab || 'home'); }
function leaveLocal(msg) {
  unsubAll(); lsSet('tdd_code', null);
  S.code = null; S.couple = null; S.plan = null; S.trips = []; S.briefs = [];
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
function placeAt(p, s = su()) {
  if (s.place !== 'mix') return s.place;
  const first = s.mix === 'homeFirst' ? 'home' : 'out', second = first === 'home' ? 'out' : 'home';
  return s.sw != null && p >= s.sw ? second : first;
}
function tapCell(p) {
  const s = su(), { d, i } = P(p);
  if (s.mode === 'wake') {
    if (d !== s.wakeDay) { toast(`${s.wakeDay + 1}일차 칸에서 골라요`); return; }
    s.wake[d] = i; s.mode = 'range'; s.wakeDay = null;
    if (s.sw != null && !rangeList().includes(s.sw)) s.sw = null;
  } else if (s.mode === 'switch') {
    const r = rangeList();
    if (!r.includes(p)) { toast('고른 시간 안의 칸을 눌러요'); return; }
    if (p === r[0]) { toast('첫 칸 다음 칸부터 골라요'); return; }
    s.sw = p; s.mode = 'range';
  } else {
    if (s.s == null || s.e != null) { s.s = p; s.e = null; s.sw = null; }
    else if (p < s.s) s.s = p;
    else s.e = p;
    if (s.sw != null && !rangeList().includes(s.sw)) s.sw = null;
    if (s.place === 'mix' && s.mix && s.sw == null && s.e != null) s.mode = 'switch';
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
  if (s.sw != null && (s.sw > max || !rangeList().includes(s.sw))) s.sw = null;
  if (s.mode === 'wake' && s.wakeDay >= s.days) { s.mode = 'range'; s.wakeDay = null; }
  renderSetup();
}
function sleepToggle(d) {
  const s = su();
  if (s.mode === 'wake' && s.wakeDay === d) { s.mode = 'range'; s.wakeDay = null; }
  else if (s.wake[d] != null) { delete s.wake[d]; s.mode = 'range'; }
  else { s.mode = 'wake'; s.wakeDay = d; }
  renderSetup();
}
function guideText() {
  const s = su();
  if (s.mode === 'wake') return `${s.wakeDay + 1}일차에 일어날 칸을 눌러요. 그 앞 칸은 건너뛰어요.`;
  if (s.mode === 'switch') return s.mix === 'homeFirst' ? '밖으로 나갈 칸을 눌러요' : '집으로 들어올 칸을 눌러요';
  if (s.s == null) return '같이 있을 시작 칸을 눌러요';
  if (s.e == null) return `${slotShort(s.s)}부터! 이제 끝 칸을 눌러요`;
  return `${slotShort(s.s)} → ${slotShort(s.e)} · 다시 고르려면 아무 칸이나 눌러요`;
}
function renderTrack() {
  const s = su(), r = new Set(rangeList()); let h = '';
  for (let d = 0; d < s.days; d++) {
    const picking = s.mode === 'wake' && s.wakeDay === d, wk = s.wake[d];
    h += `<div class="day"><div class="dh"><b>${d + 1}일차</b>`;
    if (d > 0) h += `<button class="zz" data-act="sleep" data-d="${d}" aria-pressed="${picking || wk != null}">${picking ? '일어날 칸 고르는 중' : wk != null ? `늦잠 · ${SLOTS[wk].short}에 기상` : '늦잠'}</button>`;
    if (d > 0 && d === s.days - 1) h += `<button class="x" data-act="rmDay" aria-label="${d + 1}일차 빼기">×</button>`;
    h += '</div><div class="cells">';
    SLOTS.forEach((S0, i) => {
      const p = d * 6 + i, skip = isSkipped(p), inR = r.has(p);
      const cls = ['cell', S0.meal ? 'meal' : 'act', inR ? 'in' : '', skip ? 'skip' : '', (picking || (s.mode === 'switch' && inR)) ? 'pick' : ''].join(' ');
      let bd = '';
      if (skip) bd = 'zzz';
      else if (p === s.sw) bd = s.mix === 'homeFirst' ? '밖으로' : '집으로';
      else if (p === s.s) bd = '시작';
      else if (s.e != null && p === s.e) bd = '끝';
      const sub = S0.meal ? '식사' : (inR && s.place && (s.place !== 'mix' || s.mix)) ? (placeAt(p) === 'home' ? '집' : '밖') : '활동';
      h += `<button class="${cls}" data-p="${p}" aria-pressed="${inR}" aria-label="${d + 1}일차 ${S0.label}${bd ? ' ' + bd : ''}"><span class="t">${S0.short}</span><span class="sub">${sub}</span>${bd ? `<span class="bd">${bd}</span>` : ''}</button>`;
    });
    h += '</div></div>';
  }
  h += '<button class="plus" data-act="addDay" aria-label="하루 더하기"><b>+1</b>하루 더</button>';
  $('#track').innerHTML = h;
  $('#ttGuide').textContent = guideText();
}
function renderPrefs() {
  const s = su(), days = rangeDays();
  $('#prefs').innerHTML = days.map(d => `<div class="pref"><h4>${days.length > 1 ? `${d + 1}일차는` : '오늘은'} 어떤 하루?</h4>
    <div class="chips">${Object.entries(MOODS).map(([k, v]) => `<button data-pref="${d}" data-k="mood" data-v="${k}" aria-pressed="${s.prefs[d] && s.prefs[d].mood === k}">${v}</button>`).join('')}</div>
    <div class="chips">${[['rich', '넉넉해요'], ['poor', '아껴야 해요']].map(([k, v]) => `<button data-pref="${d}" data-k="budget" data-v="${k}" aria-pressed="${s.prefs[d] && s.prefs[d].budget === k}">${v}</button>`).join('')}</div></div>`).join('');
}
function setupIssue() {
  const s = su(), r = rangeList();
  if (s.s == null) return '시간표에서 칸을 골라요.';
  if (!r.length) return '고른 칸이 모두 늦잠이에요.';
  if (!s.place) return '어디서 놀지 골라요.';
  if (s.place === 'mix') {
    if (r.length < 2) return '섞으려면 두 칸 이상 골라요.';
    if (!s.mix) return '어떻게 섞을지 골라요.';
    if (s.sw == null) return s.e == null ? '끝 칸까지 골라요.' : '시간표에서 바뀌는 칸을 눌러요.';
  }
  for (const d of rangeDays()) if (!s.prefs[d] || !s.prefs[d].mood || !s.prefs[d].budget) return `${rangeDays().length > 1 ? d + 1 + '일차 ' : ''}무드와 예산을 골라요.`;
  return '';
}
function renderSetup() {
  const s = su();
  renderTrack();
  $('#mixBox').hidden = s.place !== 'mix';
  const mg = $('#mixGuide');
  if (s.place === 'mix') {
    const second = s.mix === 'homeFirst' ? '밖에서' : '집에서';
    mg.innerHTML = !s.mix ? '어떻게 섞을지 골라요.' : s.sw != null ? `${esc(slotShort(s.sw))}부터 ${second} <button class="stop" data-act="reSwitch">다시 고르기</button>` : s.e == null ? '먼저 시간표에서 끝 칸까지 골라요.' : esc(guideText());
  }
  renderPrefs();
  const issue = setupIssue(), hasAct = rangeList().some(p => !SLOTS[P(p).i].meal);
  $('#setupMsg').textContent = issue;
  $('#bDecide').disabled = !!issue;
  $('#bDecideAI').disabled = !!issue || !hasAct;
  syncPressed();
}

/* ---------- 계획 만들기 ---------- */
function pickAct(place, pref, time, used) {
  const ok = a => a[3].includes(time) && !used.has(a[0]);
  let pool = ACT[place][pref.mood][pref.budget].filter(ok);
  if (!pool.length) pool = Object.values(ACT[place]).flatMap(m => m[pref.budget]).filter(ok);
  if (!pool.length) pool = Object.values(ACT[place]).flatMap(m => [...m.rich, ...m.poor]).filter(a => a[3].includes(time));
  const a = pick(pool); used.add(a[0]);
  return { t: a[0], d: a[1], c: a[2] };
}
function makePlan() {
  const s = su(), slots = rangeList(), used = new Set(), items = {};
  for (const p of slots) {
    const S0 = SLOTS[P(p).i];
    if (S0.meal) items['s' + p] = { type: 'meal', meal: S0.meal };
    else { const place = placeAt(p); items['s' + p] = { type: 'act', place, ...pickAct(place, s.prefs[P(p).d], S0.time, used) }; }
  }
  return { slots, items, prefs: s.prefs.map(x => ({ ...x })), days: s.days, place: s.place, mix: s.mix, sw: s.sw, wake: { ...s.wake }, date: ymd(), createdAt: Date.now(), at: Date.now(), by: S.uid, note: '', prev: null };
}
function placeText(pl) { return pl.place === 'mix' ? (pl.mix === 'homeFirst' ? '집 → 밖' : '밖 → 집') : PLACES[pl.place] || ''; }
function planRangeText(pl) { const a = pl.slots[0], b = pl.slots[pl.slots.length - 1]; return `${slotShort(a)}${a !== b ? ' → ' + slotShort(b) : ''} · ${placeText(pl)}`; }
function dislikeText() { const { tags, custom } = allDislikes(); return [...tags, ...custom].join(', ') || '없음'; }
function aiPlanPrompt(pl) {
  const acts = pl.slots.filter(p => pl.items['s' + p].type === 'act');
  return `너는 결정장애 커플을 위한 데이트 플래너야. 아래 시간표의 '활동' 칸을 채워줘. 식사 칸은 채우지 마(나중에 룰렛으로 정해).

[조건]
- 주로 노는 동네: ${(S.couple && S.couple.area) || '정하지 않음 (서울 기준으로 무난하게)'}
- 계절: ${season()} (${ymd()})
- 두 사람이 싫어하는 음식(활동에 음식이 들어가면 피해): ${dislikeText()}

[시간 흐름]
${pl.slots.map(p => slotLabel(p)).join(' → ')}

[채울 활동 칸]
${acts.map(p => { const it = pl.items['s' + p], pr = pl.prefs[P(p).d]; return `key=s${p} | ${slotLabel(p)} | ${PLACES[it.place]} | ${MOODS[pr.mood]} | ${BUDGETS[pr.budget]}`; }).join('\n')}

[규칙]
- 그 시간대에 실제로 할 수 있는 것만. 오전 활동은 오전에 여는 곳, 저녁 이후 활동은 늦게까지 여는 곳이거나 집에서 할 수 있는 것.
- '집에서' 칸은 집 안에서, '밖에서' 칸은 밖에서 하는 활동.
- 무드(여유롭게=잔잔하고 정적인 / 활동적으로=몸을 쓰는 / 색다르게=특별한 이벤트)와 예산(넉넉할 때 / 아낄 때)을 지켜.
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
    if (it.type !== 'act' || !v || !v.t) continue;
    pl.items[k] = { type: 'act', place: it.place, t: String(v.t).slice(0, 60), d: String(v.d || '').slice(0, 220), c: String(v.c || '').slice(0, 40) };
    n++;
  }
  if (!n) throw { code: 'bad_shape' };
  return n;
}
async function decide(btn, useAI) {
  if (setupIssue() || aiCtl) return;
  const plan = makePlan(), st = $('#planStatus');
  if (useAI) {
    if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
    busy(btn, true, 'AI가 짜는 중…');
    try { applyAIItems(plan, await askAI(aiPlanPrompt(plan), st, $('#bPlanStop'))); st.textContent = ''; }
    catch (e) { st.textContent = aiErr(e); busy(btn, false); return; }
    busy(btn, false);
  }
  if (!(await savePlan(plan))) return;
  ui.showSetup = false; renderPlanView(); window.scrollTo(0, 0);
  toast(plan.slots.some(p => plan.items['s' + p].type === 'meal') ? '계획이 나왔어요! 식사 칸은 룰렛으로 정해요' : '계획이 나왔어요!');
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
  const it = pl.items['s' + p], used = new Set(Object.values(pl.items).filter(x => x.type === 'act').map(x => x.t));
  const n = pickAct(it.place, pl.prefs[P(p).d], SLOTS[P(p).i].time, used);
  updPlan({ [`items.s${p}`]: { type: 'act', place: it.place, ...n } });
}
function rowHtml(pl, p, mode) {
  const it = pl.items['s' + p] || {}, S0 = SLOTS[P(p).i];
  if (it.type === 'meal') {
    const done = !!it.n;
    return `<li class="k-meal"><span class="sl">${S0.short}</span><div>${done ? `<b class="tt">${esc(it.n)}</b>${it.why ? `<p>${esc(it.why)}</p>` : ''}<span class="by">${esc(byName(it.by))} 결정</span>` : `<b class="tt empty-meal">${S0.label} · 아직</b>`}${mode !== 'view' ? `<button class="rr" data-act="spinFor" data-p="${p}">${done ? '룰렛 다시 돌리기' : '룰렛 돌려서 정하기'}</button>` : ''}</div></li>`;
  }
  return `<li class="k-act"><span class="sl">${S0.short}</span><div><span class="pb ${it.place === 'home' ? 'home' : ''}">${PLACES[it.place] || ''}</span><b class="tt">${esc(it.t)}</b>${it.d ? `<p>${esc(it.d)}</p>` : ''}${it.c ? `<span class="cost">${esc(it.c)}</span>` : ''}${mode === 'edit' ? `<button class="rr" data-act="rerollP" data-p="${p}">이것만 다시 뽑기</button>` : ''}</div></li>`;
}
function planDaysHtml(pl, mode) {
  const byDay = {}; pl.slots.forEach(p => { (byDay[P(p).d] = byDay[P(p).d] || []).push(p); });
  return Object.entries(byDay).map(([d, ps]) => {
    const pr = (pl.prefs || [])[d] || {};
    return `<h3 class="dayT">${+d + 1}일차${pr.mood ? `<span class="tag">${MOODS[pr.mood]}</span>` : ''}${pr.budget ? `<span class="tag">${BUDGETS[pr.budget]}</span>` : ''}</h3><ol class="tl">${ps.map(p => rowHtml(pl, p, mode)).join('')}</ol>`;
  }).join('');
}
function renderPlanView() {
  const pl = S.plan, show = !pl || ui.showSetup;
  $('#setup').hidden = !show;
  $('#bBackPlan').hidden = !pl;
  $('#planView').innerHTML = show ? '' : `<p class="kick">${esc(planRangeText(pl))}</p><div class="hrow"><h2 class="h">이렇게 놀아요</h2><img class="mascot pair" src="img/pair.webp" width="844" height="547" alt=""></div>${planDaysHtml(pl, 'edit')}
    ${pl.note ? `<div class="note"><b>AI 메모</b>${esc(pl.note)}${pl.prev ? ' <button class="stop" data-act="undoFix">되돌리기</button>' : ''}</div>` : ''}
    <div class="acts"><button class="big" data-tab="brief">브리핑 보기</button><button class="ghost" data-act="aiReplan">AI한테 다시 짜달라기</button><button class="ghost" data-act="newPlan">새 계획 짜기</button></div>`;
  if (show) renderSetup();
}
function renderPlanAll() { renderPlanView(); renderBrief(); renderFoodResult(); renderFoodTarget(); }

/* ---------- 메뉴 룰렛 ---------- */
function allDislikes() {
  const tags = new Set(), custom = [];
  for (const id of members()) { const p = profile(id); if (!p) continue; (p.dis || []).forEach(x => tags.add(x)); (p.custom || []).forEach(x => custom.push(String(x))); }
  return { tags, custom };
}
function candidates() {
  const { tags, custom } = allDislikes(), mc = MEALC[ui.food.meal], { kind, taste } = ui.food;
  return FOOD.filter(([n, k, f, m, tg]) => {
    if (!m.includes(mc)) return false;
    if (kind === 'rice' && k === 'n') return false;
    if (kind === 'noodle' && k === 'r') return false;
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
function drawWheel(total) {
  const svg = $('#wheel'), n = ui.wheel.length, R = 104;
  $('#bSpin').disabled = n === 0 || spinning;
  $('#bShuffle').disabled = total <= n;
  $('#wheelNote').textContent = n === 0 ? '조건에 맞는 메뉴가 없어요. 밥/면이나 속 상태를 바꾸거나, 싫어하는 음식을 줄여 보세요.' : total > n ? `후보 ${total}개 중 ${n}개를 올렸어요.` : '';
  if (!n) { svg.innerHTML = `<circle r="${R}" class="f1"/><circle r="${R}" fill="none" class="rim"/>`; return; }
  if (n === 1) { svg.innerHTML = `<circle r="${R}" class="f0"/><text class="wt f0t" y="-60" text-anchor="middle" dominant-baseline="central" font-size="14">${esc(ui.wheel[0])}</text><circle r="${R}" fill="none" class="rim"/>`; return; }
  const seg = 360 / n, pt = (a, r) => [(r * Math.sin(a * Math.PI / 180)).toFixed(2), (-r * Math.cos(a * Math.PI / 180)).toFixed(2)];
  let out = '';
  ui.wheel.forEach((name, i) => {
    const [x0, y0] = pt((i - 0.5) * seg, R), [x1, y1] = pt((i + 0.5) * seg, R);
    const cls = 'f' + ((i === n - 1 && i % 4 === 0) ? 2 : i % 4);
    out += `<path d="M0 0L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" class="${cls}"/>`;
    const ang = i * seg, fs = Math.min(13, 64 / Math.max(name.length, 1)).toFixed(1);
    out += `<text class="wt ${cls}t" font-size="${fs}" text-anchor="middle" dominant-baseline="central" transform="rotate(${ang.toFixed(2)}) translate(0,-64) rotate(${ang > 180 ? 90 : -90})">${esc(name)}</text>`;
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
  el.innerHTML = `<div class="fres"><p class="kick">${t != null ? esc(slotLabel(t)) + '은' : `오늘 ${MEALS[fp.meal]}은`}</p><b class="fname">${esc(fp.n)}</b><div class="acts">${main}<button class="ghost" data-act="spinAgain">다시 돌리기</button></div></div>`;
}
async function confirmFood(b) {
  const fp = ui.foodPick; if (!fp) return;
  const p = b && b.dataset.p != null ? +b.dataset.p : ui.food.target;
  if (p == null || !S.plan) return;
  ui.food.target = null; ui.foodPick = null; renderFoodResult(); renderFoodTarget();
  await updPlan({ [`items.s${p}`]: { type: 'meal', meal: fp.meal, n: fp.n, by: S.uid, at: Date.now() } });
  toast(`${slotLabel(p)}은 ${fp.n}!`); setTab('date');
}
function spinFor(p) {
  ui.food.target = p; ui.food.meal = SLOTS[P(p).i].meal; ui.foodPick = null;
  setTab('food'); refreshWheel(false); renderFoodResult(); renderFoodTarget();
}
function renderExcl() {
  const { tags, custom } = allDislikes(), list = [...tags, ...custom];
  $('#exclLine').innerHTML = list.length ? `빼고 돌려요: <b>${list.map(esc).join(', ')}</b> <button class="stop" data-tab="us">수정</button>` : '싫어하는 음식은 <button class="stop" data-tab="us">우리 탭</button>에서 미리 골라두면 빠져요.';
}

/* ---------- 브리핑 ---------- */
function renderBrief() {
  const el = $('#briefBody'), pl = S.plan;
  if (!pl) {
    el.innerHTML = `<div class="empty"><img class="mascot" src="img/pair.webp" width="844" height="547" alt="">
      <h2 class="h">브리핑이 아직 비어 있어요</h2><p>데이트 탭에서 시간표를 고르고 ‘정해줘!’를 누르면 여기에 계획이 모여요.</p>
      <div class="acts"><button class="big" data-tab="date">코스 정하러 가기</button></div></div>`;
    $('#fixPanel').hidden = true; return;
  }
  const missing = pl.slots.filter(p => { const it = pl.items['s' + p]; return it && it.type === 'meal' && !it.n; }).length;
  el.innerHTML = `<p class="kick">${dateLabel(pl.date)}에 짠 계획 · ${esc(planRangeText(pl))}</p><div class="hrow"><h2 class="h">${pl.days > 1 && new Set(pl.slots.map(p => P(p).d)).size > 1 ? '우리 데이트 브리핑' : '오늘의 데이트 브리핑'}</h2><img class="mascot tile" src="img/tile-blanket.webp" width="337" height="286" alt=""></div>
    ${pl.date !== ymd() ? '<p class="warn">예전에 짠 계획이에요. 새로 하려면 아래 ‘새로 시작’을 눌러요.</p>' : ''}
    ${missing ? `<p class="warn">아직 안 정한 식사가 ${missing}끼 있어요. 아래에서 룰렛을 돌려요.</p>` : ''}
    ${planDaysHtml(pl, 'brief')}
    ${pl.note ? `<div class="note"><b>AI 메모</b>${esc(pl.note)}${pl.prev ? ' <button class="stop" data-act="undoFix">되돌리기</button>' : ''}</div>` : ''}
    <div class="acts"><button class="big" data-act="openFix">마음에 안 들어요</button><button class="ghost" data-act="saveBrief">브리핑 저장</button><button class="ghost" data-act="copyBrief">텍스트 복사</button><button class="ghost" data-act="resetPlan">새로 시작</button></div>`;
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
function saveBrief() {
  const pl = S.plan; if (!pl) return;
  saveBriefDoc(nid(), { date: pl.date, range: planRangeText(pl), plan: { slots: pl.slots, items: pl.items, prefs: pl.prefs, days: pl.days }, note: pl.note || '', createdAt: Date.now(), by: S.uid });
  toast('지난 데이트에 저장했어요');
}
function renderHistory() {
  const el = $('#history');
  if (!S.briefs.length) { el.innerHTML = '<p class="small">‘브리핑 저장’을 누르면 여기에 쌓여요.</p>'; return; }
  el.innerHTML = S.briefs.map(b => {
    const pl = b.plan || { slots: [], items: {}, prefs: [] };
    const titles = pl.slots.map(p => { const it = pl.items['s' + p] || {}; return it.type === 'act' ? it.t : it.n; }).filter(Boolean);
    return `<details class="hi"><summary><b>${dateLabel(b.date)}</b><span>${titles.map(esc).join(' → ')}</span></summary>${planDaysHtml(pl, 'view')}<div class="acts" style="margin:12px 0 14px"><button class="ghost sm" data-act="delBrief" data-id="${esc(b.id)}">삭제</button></div></details>`;
  }).join('');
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
async function askAI(prompt, stat, stopBtn) {
  if (!S.st.hasAI) throw { code: 'noai' };
  aiCtl = new AbortController(); stopBtn.hidden = false;
  stat.textContent = 'AI가 생각하는 중… 보통 10~40초 걸려요.';
  const ctl = aiCtl;
  try {
    const res = await S.st.ai(prompt, n => { if (!ctl.signal.aborted) stat.textContent = `AI가 작성하는 중… ${n.toLocaleString('ko-KR')}자`; }, ctl.signal);
    if (ctl.signal.aborted) throw { code: 'cancelled' };
    return res;
  } finally { aiCtl = null; stopBtn.hidden = true; }
}
async function runFix(btn) {
  const st = $('#fixStatus'), pl = S.plan;
  if (!pl || aiCtl) return;
  if (!S.st.hasAI) { st.textContent = aiErr({ code: 'noai' }); return; }
  if (!ui.fix.sel.length) { st.textContent = '바꿀 칸을 하나 이상 골라 주세요.'; return; }
  const rows = pl.slots.map(p => { const it = pl.items['s' + p], pr = pl.prefs[P(p).d] || {}; return `- key=s${p} | ${slotLabel(p)} | ${it.type === 'act' ? `활동 | ${PLACES[it.place]} | ${MOODS[pr.mood]} | ${BUDGETS[pr.budget]} | ${it.t} | ${it.d || ''} | ${it.c || ''}` : `식사 | ${it.n || '미정'}`}`; }).join('\n');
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
- 활동 칸은 그 칸의 장소(밖에서/집에서)·무드·예산과 시간대를 지켜. 저녁 이후 활동은 늦게까지 하는 곳이나 집에서 할 수 있는 것만.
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
      if (!it || !t) continue;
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
function renderStaticChips() {
  const g = (id, key, multi) => { $('#' + id).innerHTML = TRIPC[key].map(o => `<button data-set="trip.${key}" data-v="${esc(o)}"${multi ? ` data-multi="${multi}"` : ''}>${esc(o)}</button>`).join(''); };
  g('tw', 'where'); g('td', 'days'); g('tb', 'budget'); g('tt', 'theme', 2);
  $('#fixWhy').innerHTML = FIXWHY.map(o => `<button data-set="fix.why" data-multi="0" data-v="${esc(o)}">${esc(o)}</button>`).join('');
  $('#tripFixWhy').innerHTML = TFIXWHY.map(o => `<button data-set="tfix.why" data-multi="0" data-v="${esc(o)}">${esc(o)}</button>`).join('');
}
function tripCond() { return { where: ui.trip.where, days: ui.trip.days, budget: ui.trip.budget, theme: [...(ui.trip.theme || [])], dest: $('#tDest').value.trim().slice(0, 40), when: $('#tWhen').value, from: $('#tFrom').value.trim().slice(0, 20) || '서울', extra: $('#tExtra').value.trim().slice(0, 300) }; }
function condText(c) { return `- 지역: ${c.where}${c.dest ? ` / 가고 싶은 곳: ${c.dest}` : ''}\n- 기간: ${c.days} (총 ${DAYN[c.days] || 2}일)\n- 2인 총예산: ${c.budget}\n- 테마: ${c.theme.join(', ') || '자유'}\n- 시기: ${c.when}\n- 출발지: ${c.from}\n- 추가 요청: ${c.extra || '없음'}`; }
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
  const ids = members();
  $('#pair').textContent = !S.code ? '둘이 쓰는 결정 도우미' : ids.length >= 2 ? `${nickOf(ids[0])} ♥ ${nickOf(ids[1])}` : `${nickOf(S.uid)} · 상대를 기다리는 중`;
}
function renderMembers() { renderHeader(); renderUs(); renderExcl(); refreshWheel(true); }
function renderUs() {
  if (!S.code) return;
  $('#codeBig').textContent = S.code;
  const ids = members();
  $('#memberList').innerHTML = ids.map(id => `<div class="mem"><span class="av">${esc(nickOf(id).slice(0, 1))}</span><b>${esc(nickOf(id))}${id === S.uid ? '<span class="me">나</span>' : ''}</b></div>`).join('') + (ids.length < 2 ? '<p class="wait">상대방을 기다리는 중이에요. 초대코드를 보내 주세요.</p>' : '');
  const me = myProfile();
  if (document.activeElement !== $('#myNick')) $('#myNick').value = me.nick || '';
  if (document.activeElement !== $('#area')) $('#area').value = (S.couple && S.couple.area) || '';
  $('#disChips').innerHTML = DIS.map(d => `<button data-dis="${esc(d)}" aria-pressed="${(me.dis || []).includes(d)}">${esc(d)}</button>`).join('');
  $('#disCustomList').innerHTML = (me.custom || []).map(c => `<button data-act="rmCustom" data-v="${esc(c)}" aria-label="${esc(c)} 빼기">${esc(c)} <span aria-hidden="true">×</span></button>`).join('');
  const p = partnerId(), pm = p && profile(p);
  $('#partnerDis').textContent = pm ? `${nickOf(p)}님이 싫어하는 음식: ${[...(pm.dis || []), ...(pm.custom || [])].join(', ') || '없음'}` : '';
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
}
function renderAll() { renderHeader(); renderUs(); renderExcl(); renderPlanAll(); renderHistory(); renderTripStatus(); renderTrips(); refreshWheel(true); syncPressed(); }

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
function goFromHome(go) {
  if (go === 'plan') { ui.showSetup = true; setTab('date'); renderPlanView(); return; }
  setTab(go);
}

/* ---------- 이벤트 ---------- */
const byId = {
  bCreate: createSpace, bJoin: b => joinSpace(b, null),
  bDecide: b => decide(b, false), bDecideAI: b => decide(b, true), bPlanStop: () => aiCtl && aiCtl.abort(),
  bBackPlan: () => { ui.showSetup = false; renderPlanView(); window.scrollTo(0, 0); },
  bHome: () => setTab('home'), bSpin: spin, bShuffle: () => { ui.foodPick = null; renderFoodResult(); refreshWheel(false); },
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
const acts = {
  sleep: b => sleepToggle(+b.dataset.d), rmDay, addDay, reSwitch: () => { ui.setup.sw = null; ui.setup.mode = 'switch'; renderSetup(); },
  newPlan: () => { ui.showSetup = true; renderPlanView(); $('#setup').scrollIntoView({ behavior: smooth() }); },
  aiReplan, rerollP: b => rerollP(+b.dataset.p), spinFor: b => spinFor(+b.dataset.p),
  confirmFood, spinAgain: spin, clearTarget: () => { ui.food.target = null; renderFoodTarget(); renderFoodResult(); },
  openFix: () => { $('#fixPanel').hidden = false; $('#fixPanel').scrollIntoView({ behavior: smooth(), block: 'start' }); },
  saveBrief, copyBrief: () => S.plan && copy(briefText(S.plan)), undoFix,
  resetPlan: b => confirm2(b, '계획을 지울까요? 한 번 더', () => { ui.fix = { sel: [], why: [] }; $('#fixPanel').hidden = true; ui.showSetup = false; delPlan(); toast('새로 시작해요'); }),
  delBrief: b => confirm2(b, '정말 삭제할까요?', () => delBrief(b.dataset.id)),
  openSurvey, selTrip: b => { ui.tripId = b.dataset.id; renderTrips(); },
  openTripFix: () => { $('#tripFix').hidden = false; $('#tripFix').scrollIntoView({ behavior: smooth(), block: 'start' }); },
  copyTrip: () => { const t = curTrip(); if (t) copy(tripText(t)); },
  delTrip: b => confirm2(b, '정말 삭제할까요?', () => { const t = curTrip(); if (t) delTrip(t.id); }),
  undoTrip: () => { const t = curTrip(); if (t && t.prev) { const { id, ...rest } = t; saveTrip(t.id, { ...rest, plan: t.prev, prev: null }); } },
  copyCode: () => copy(S.code || ''), copyInvite: () => copy(inviteText()),
  claim: b => confirm2(b, '나 맞아요? 한 번 더 누르기', () => joinSpace($('#bJoin'), b.dataset.id)),
  rmCustom: b => { const me = myProfile(); updProfile({ custom: (me.custom || []).filter(x => x !== b.dataset.v) }); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.p != null && b.classList.contains('cell')) tapCell(+b.dataset.p);
  else if (b.dataset.set) onSet(b);
  else if (b.dataset.pref != null) { const pr = ui.setup.prefs[+b.dataset.pref]; if (pr) { pr[b.dataset.k] = b.dataset.v; renderSetup(); } }
  else if (b.dataset.os) setOS(b.dataset.os);
  else if (b.dataset.go) goFromHome(b.dataset.go);
  else if (b.dataset.tab) { closeModal(); setTab(b.dataset.tab); }
  else if (b.dataset.dis) toggleDis(b.dataset.dis);
  else if (b.dataset.act && acts[b.dataset.act]) acts[b.dataset.act](b);
  else if (byId[b.id]) byId[b.id](b);
});
$('#joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') joinSpace($('#bJoin'), null); });
$('#disCustom').addEventListener('keydown', e => { if (e.key === 'Enter') addCustom(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); if (!$('#a2hs').hidden) byId.bA2Close(); } });

/* ---------- 시작 ---------- */
async function start() {
  renderStaticChips(); renderSetup(); syncPressed();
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
