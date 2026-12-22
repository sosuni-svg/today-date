// 하루 활동 배치 규칙: 큰 이벤트는 하루 1개(색다르게 2개), 큰 활동 뒤엔 산책·휴식 위주,
// 오래 걸리는 활동은 두 칸, 작은 활동은 반 칸(한 칸에 두 개)
import { ACT } from './data.js';
import { CACT } from './cact.js';
import { getCountry } from './i18n.js';

const set = s => new Set(s.split('|'));
// 시간·비용·체력이 많이 드는 큰 이벤트
const KR_BIG = set('플라워 원데이 클래스|실내 클라이밍 원데이|패들보드·카약 체험|승마 체험|볼링 + 포켓볼 + 다트|근교 드라이브 + 케이블카|놀이공원 자유이용권|카트 레이싱|실내 골프 레슨|동네 뒷산 등산|한강 자전거 라이딩|커플 향수 만들기|반지·팔찌 공방|요트·유람선 투어|패러글라이딩|커플 스냅 촬영|쿠킹 클래스|호텔 데이유즈|방탈출 + 보드게임 풀코스|랜덤 버스 여행|도자기 페인팅');
// 오래 걸려서 활동 두 칸을 쓰는 것
const KR_LONG = set('놀이공원 자유이용권|패러글라이딩|근교 드라이브 + 케이블카|요트·유람선 투어|호텔 데이유즈|랜덤 버스 여행|동네 뒷산 등산');
// 큰 이벤트는 아니지만 몸을 많이 쓰는 것 (큰 이벤트가 있는 날엔 뺌)
const KR_MOVE = set('공원 배드민턴·캐치볼|탁구장 한 시간|러닝 데이트 5km');
// 짧게 끝나서 반 칸만 쓰는 것 (한 칸에 두 개까지)
const KR_SMALL = set('한강 돗자리 피크닉|고궁·공원 산책|주제 정해 사진 산책|노을 명소에서 일몰 보기|강변 야경 산책|포장마차 어묵 + 밤 산책|둘레길·성곽길 걷기|동전 던지기 산책|소품 쓰고 즉석 사진|만 원 선물 미션|오락실 대결|코인노래방 배틀|루프탑 바에서 야경|북카페에서 각자 책 읽기|무료 전시·갤러리 산책|재래시장 구경 + 길거리 간식');

// 밤(저녁 이후) 칸에는 넣지 않는 것: 낮에 문을 열거나 어두우면 하기 힘든 체험
const KR_NO_NIGHT = set('실내 골프 레슨|실내 클라이밍 원데이|플라워 원데이 클래스|쿠킹 클래스|커플 향수 만들기|반지·팔찌 공방|도자기 페인팅|커플 스냅 촬영|호텔 데이유즈|한강 자전거 라이딩|승마 체험|패들보드·카약 체험|놀이공원 자유이용권|카트 레이싱|패러글라이딩|요트·유람선 투어|동네 뒷산 등산|근교 드라이브 + 케이블카|랜덤 버스 여행|미술관 기획전 + 도슨트|무료 전시·갤러리 산책|재래시장 구경 + 길거리 간식|한옥 찻집 다도 체험');


// 나라별 활동 목록 (한국은 data.js, 일본·미국 등은 cact.js)
export const outAct = () => { const c = getCountry(); return c !== 'KR' && CACT[c] ? CACT[c].out : ACT.out; };
const FL = {};
const flagsOf = () => {
  const c = getCountry(); if (c === 'KR' || !CACT[c]) return null;
  if (!FL[c]) { const m = new Map(); Object.values(CACT[c].out).forEach(mo => Object.values(mo).forEach(l => l.forEach(a => m.set(a[0], a[4] || '')))); FL[c] = m; }
  return FL[c];
};
const mkSet = (kr, ch) => ({ has: n => { const f = flagsOf(); return f ? (f.get(n) || '').includes(ch) : kr.has(n); } });
export const BIG = mkSet(KR_BIG, 'B'), LONG = mkSet(KR_LONG, 'L'), MOVE = mkSet(KR_MOVE, 'M'), SMALL = mkSet(KR_SMALL, 'S'), NO_NIGHT = mkSet(KR_NO_NIGHT, 'N');

const BIGLIM = { calm: 99, active: 1, special: 2 };

// 글자 금액("2인 6~10만원")을 [최소, 최대] 만원으로 읽기
export function costRange(c) {
  const s = String(c || '');
  const m = /(\d+(?:\.\d+)?)(?:~(\d+(?:\.\d+)?))?만원/.exec(s);
  if (!m) return [0, 0];
  const lo = parseFloat(m[1]), hi = m[2] ? parseFloat(m[2]) : lo;
  return /^무료~/.test(s) ? [0, hi] : [lo, hi];
}
export function costKRW(c) { const [lo, hi] = costRange(c); return (lo + hi) / 2 * 10000; }
function sumCost(list) {
  let lo = 0, hi = 0; list.forEach(c => { const r = costRange(c); lo += r[0]; hi += r[1]; });
  const f = n => String(Math.round(n * 10) / 10);
  if (!hi) return '무료';
  return lo === hi ? `2인 ${f(lo)}만원` : `2인 ${f(lo)}~${f(hi)}만원`;
}

const rnd = { f: Math.random };
export function setRng(f) { rnd.f = f; }
const pick = a => a[Math.floor(rnd.f() * a.length)];
const shuf = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd.f() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

const mk = a => ({ t: a[0], d: a[1], c: a[2] });
const outPools = () => Object.entries(outAct()).flatMap(([mood, m]) => Object.entries(m).flatMap(([bud, l]) => l.map(a => ({ a, mood, bud }))));

/**
 * 밖 활동 칸들(같은 날)을 한꺼번에 채운다.
 * es: [{ p, time, indoor }] 시간 순서, pref: { mood, budget }, used: 이미 쓴 활동 이름 Set
 * opt: { done: Set, bigs: 이미 그 날에 있는 큰 이벤트 수, noBigPick: true면 큰 이벤트를 새로 뽑지 않음 }
 * 반환: { [p]: { t, d, c, span?, cont? } }
 */
export function planOutDay(es, pref, used, opt = {}) {
  const done = opt.done || new Set();
  const mood = pref.mood, bud = pref.budget;
  const lim = BIGLIM[mood] || 99;
  const out = {}, taken = new Set();
  const all = outPools();
  const okT = (x, e, strict) => x.a[3].includes(e.time) && !(e.time === 'n' && NO_NIGHT.has(x.a[0])) && (!e.indoor || x.a[3].includes('i')) && !used.has(x.a[0]) && (!strict || !done.has(x.a[0]));
  const flipBud = () => bud === 'rich' ? (rnd.f() < .5 ? 'rich' : 'poor') : 'poor';   // 지갑 넉넉해도 비싼 것만 나오지 않게

  // 1) 큰 이벤트 자리 정하기
  let bigs = opt.bigs || 0;
  let target = 0;
  if (!opt.noBigPick && mood !== 'calm') {
    const n = es.length;
    const base = mood === 'special' ? 2 : 1;
    target = Math.max(0, Math.min(base, lim - bigs, n));
  }
  if (mood === 'calm') target = 0;
  const order = shuf(es.map((_, i) => i));
  let longUsed = false;
  const bigSlots = [];
  for (const i of order) {
    if (bigSlots.length >= target) break;
    if (bigSlots.some(j => Math.abs(j - i) < 2 && es.length > 2)) continue;   // 큰 이벤트끼리는 떨어뜨려 놓기
    const e = es[i];
    const next = es[i + 1] && !taken.has(i + 1) ? es[i + 1] : null;
    for (const strict of [true, false]) {
      for (const pool of [all.filter(x => x.mood === mood && x.bud === bud), ...(bud === 'rich' ? [all.filter(x => x.mood === mood)] : [])]) {
        const c = pool.filter(x => BIG.has(x.a[0]) && okT(x, e, strict) && (!LONG.has(x.a[0]) || (next && !longUsed && !(next.time === 'n' && NO_NIGHT.has(x.a[0])))));
        if (!c.length) continue;
        const x = pick(c);
        out[e.p] = mk(x.a); used.add(x.a[0]); taken.add(i); bigSlots.push(i); bigs++;
        if (LONG.has(x.a[0])) {
          longUsed = true; out[e.p].span = 2; taken.add(i + 1);
          out[next.p] = { t: x.a[0] + ' (이어서)', d: '앞 칸에서 이어져요.', c: '', cont: true };
        }
        break;
      }
      if (taken.has(i)) break;
    }
  }

  // 2) 나머지 칸: 큰 이벤트가 있는 날엔 산책·휴식 위주, 지갑은 균형 있게
  const dayHasBig = bigs > 0;
  es.forEach((e, i) => {
    if (taken.has(i)) return;
    const allowed = x => (BIG.has(x.a[0]) ? (mood === 'calm' && x.mood === 'calm') : true) && (dayHasBig ? !MOVE.has(x.a[0]) : true);
    const calmOnBig = dayHasBig && mood !== 'calm';
    let chosen = null;
    for (const strict of [true, false]) {
      const wantBud = flipBud();
      const tiers = [
        all.filter(x => allowed(x) && x.mood === (calmOnBig ? 'calm' : mood) && x.bud === wantBud),
        all.filter(x => allowed(x) && x.mood === (calmOnBig ? 'calm' : mood)),
        all.filter(x => allowed(x) && (x.mood === 'calm' || x.mood === mood) && x.bud === 'poor'),
        all.filter(x => allowed(x))
      ];
      for (const t of tiers) { const c = t.filter(x => okT(x, e, strict)); if (c.length) { chosen = pick(c); break; } }
      if (chosen) break;
    }
    if (!chosen) { const c = all.filter(x => x.a[3].includes(e.time) && !(e.time === 'n' && NO_NIGHT.has(x.a[0]))); chosen = pick(c.length ? c : all); }
    used.add(chosen.a[0]);
    let item = mk(chosen.a);
    // 반 칸짜리 두 개를 한 칸에
    if (SMALL.has(chosen.a[0]) && rnd.f() < .6) {
      const mate = all.filter(x => x.a[0] !== chosen.a[0] && SMALL.has(x.a[0]) && allowed(x) && okT(x, e, false) && (!calmOnBig || x.mood === 'calm' || !MOVE.has(x.a[0])));
      if (mate.length) {
        const m2 = pick(mate); used.add(m2.a[0]);
        item = { t: `${chosen.a[0]} & ${m2.a[0]}`, d: `${chosen.a[1]} / ${m2.a[1]}`, c: sumCost([chosen.a[2], m2.a[2]]) };
      }
    }
    out[e.p] = item;
  });
  return out;
}

// 제목 목록 중 큰 이벤트 수 (이어서 칸은 제목이 달라 세지 않음)
export function bigCount(titles) { return titles.filter(t => BIG.has(String(t))).length; }
export const isCont = it => !!(it && it.cont);
