// 언어(영어·일본어·중국어) 지원: 화면에 나온 한국어 글자를 사전으로 바꿔 보여줘요.
// 원본은 한국어 그대로 저장되고, 글자만 보이는 순간에 바뀌어요.
export const LANGS = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文' };
export const COUNTRIES = {
  KR: { ko: '대한민국', en: 'South Korea', ja: '韓国', zh: '韩国' },
  US: { ko: '미국', en: 'United States', ja: 'アメリカ', zh: '美国' },
  GB: { ko: '영국', en: 'United Kingdom', ja: 'イギリス', zh: '英国' },
  AU: { ko: '호주', en: 'Australia', ja: 'オーストラリア', zh: '澳大利亚' },
  CA: { ko: '캐나다', en: 'Canada', ja: 'カナダ', zh: '加拿大' },
  JP: { ko: '일본', en: 'Japan', ja: '日本', zh: '日本' },
  CN: { ko: '중국', en: 'China', ja: '中国', zh: '中国' },
  TW: { ko: '대만', en: 'Taiwan', ja: '台湾', zh: '台湾' },
  HK: { ko: '홍콩', en: 'Hong Kong', ja: '香港', zh: '香港' }
};
// 언어마다 고를 수 있는 나라 (첫 번째가 기본값)
export const LANG_COUNTRIES = { ko: ['KR'], en: ['US', 'GB', 'AU', 'CA', 'KR'], ja: ['JP', 'KR'], zh: ['CN', 'TW', 'HK', 'KR'] };
const AI_LANG = { en: 'English', ja: 'Japanese (日本語)', zh: 'Simplified Chinese (简体中文)' };
const WEEK = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ja: ['日', '月', '火', '水', '木', '金', '土'], zh: ['日', '一', '二', '三', '四', '五', '六'] };
const WD = '일월화수목금토';
const DATE_KEY = '{}월 {}일 {}요일';

let lang = 'ko', country = 'KR', dict = null, exact = new Map(), pats = [], cache = new Map();
const srcText = new WeakMap(), srcAttr = new WeakMap();
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const HANGUL = /[가-힣]/;
const SKIP = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'TEXTAREA', 'NOSCRIPT']);
const listeners = [];

export const getLang = () => lang;
export const getCountry = () => country;
export const onChange = f => listeners.push(f);
export const aiLangNote = () => lang === 'ko' ? '' : `\n\n[Language] The people using this app read ${AI_LANG[lang]}. Write every user-facing text value in ${AI_LANG[lang]}. Keep JSON keys, ids and the JSON structure exactly as specified. Costs stay in KRW (won) as numbers.${country !== 'KR' ? ` They live in ${COUNTRIES[country].en}; choose familiar local food and habits where it fits. Suggest only places, venues and activities that really exist and are common in ${COUNTRIES[country].en}; never use Korea-specific places.` : ''}`;

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = s => s.replace(/\s+/g, ' ').trim();

function build(d) {
  exact = new Map(); pats = []; cache = new Map();
  for (const [k, v] of Object.entries(d)) {
    if (k.includes('{}')) {
      const parts = k.split('{}');
      const lit = parts.join('').length;
      pats.push({ re: new RegExp('^' + parts.map(esc).join('(.*?)') + '$'), out: v, n: parts.length - 1, lit, wd: k === DATE_KEY });
    } else exact.set(k, v);
  }
  pats.sort((a, b) => b.lit - a.lit);
}

function unitFix(s) {
  const f = n => '₩' + Math.round(parseFloat(String(n).replace(/,/g, '')) * 10000).toLocaleString('en-US');
  return s
    .replace(/(\d[\d,.]*)\s*~\s*(\d[\d,.]*)\s*만\s*원/g, (m, a, b) => f(a) + '~' + f(b).slice(1))
    .replace(/(\d[\d,.]*)\s*만\s*원/g, (m, a) => f(a))
    .replace(/(\d[\d,]*)\s*원/g, (m, a) => '₩' + a);
}
// 나라별 통화 (대략적인 고정 환율, 1단위 = 원화 얼마)
const CUR = { US: ['$', 1350], GB: ['£', 1780], AU: ['A$', 880], CA: ['C$', 980], JP: ['¥', 9], CN: ['CN¥', 190], TW: ['NT$', 43], HK: ['HK$', 173] };
function niceNum(v) {
  const r = v >= 2000 ? Math.round(v / 100) * 100 : v >= 200 ? Math.round(v / 10) * 10 : v >= 20 ? Math.round(v) : Math.round(v * 2) / 2;
  return r.toLocaleString('en-US');
}
export function money(krw) {
  const c = CUR[country];
  if (!c) return lang === 'ko' ? '약 ' + (Math.round(krw / 1000) / 10) + '만원' : '₩' + (Math.round(krw / 1000) * 1000).toLocaleString('en-US');
  return '≈' + c[0] + niceNum(krw / c[1]);
}
function convWon(s) {
  const c = CUR[country];
  if (!c) return s;
  // 일본어·중국어 사전의 'N万ウォン', 'N万韩元'도 그 나라 통화로
  s = s.replace(/(\d+(?:\.\d+)?)(?:\s*[〜~～]\s*(\d+(?:\.\d+)?))?\s*万(?:ウォン|韩元)/g, (m, a, b) => {
    const f = n => niceNum(parseFloat(n) * 10000 / c[1]);
    return b ? '≈' + c[0] + f(a) + '–' + f(b) : '≈' + c[0] + f(a);
  });
  if (s.indexOf('₩') < 0) return s;
  const val = (n, k) => parseFloat(String(n).replace(/,/g, '')) * (k ? 1000 : 1) / c[1];
  return s.replace(/₩([\d,.]+)(k?)(?:\s*([–~-])\s*(?:₩)?([\d,.]+)(k?))?/g, (m, a, ak, sep, b, bk) =>
    b ? '≈' + c[0] + niceNum(val(a, ak)) + '–' + niceNum(val(b, bk || ak)) : '≈' + c[0] + niceNum(val(a, ak)));
}
function fill(out, caps) {
  let i = 0;
  return out.replace(/\{(\d*)\}/g, (m, n) => { const v = caps[n ? Number(n) - 1 : i++]; return v == null ? '' : v; });
}
export function tr(text) {
  if (lang === 'ko' || !text || !HANGUL.test(text) && !/\d\s*원/.test(text)) return text;
  const k = norm(text);
  let r = cache.get(k);
  if (r !== undefined) return r;
  r = exact.get(k);
  if (r === undefined) {
    for (const p of pats) {
      const m = p.re.exec(k);
      if (!m) continue;
      const caps = m.slice(1).map((c, i) => p.wd && i === 2 && WD.includes(c) && c.length === 1 ? WEEK[lang][WD.indexOf(c)] : tr(c));
      r = fill(p.out, caps);
      break;
    }
  }
  if (r === undefined) r = unitFix(k);
  // 번역 후에도 한글이 남은 '조각 → 조각 · 조각' 문장은 구분자로 나눠서 조각마다 번역
  if (HANGUL.test(r) && /( → | · )/.test(k)) r = k.split(/( → | · )/).map((x, j) => j % 2 ? x : tr(x)).join('');
  r = r.replace(/\(([일월화수목금토])\)/g, (m, w) => '(' + WEEK[lang][WD.indexOf(w)] + ')');
  if (r === k) r = text; else r = convWon(unitFix(r));
  if (cache.size > 4000) cache.clear();
  cache.set(k, r);
  return r;
}
// 노드 앞뒤 공백은 그대로 두고 가운데만 번역
function trKeepSpace(s) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  const t = tr(m[2]);
  return t === m[2] ? s : m[1] + t + m[3];
}

function doText(n) {
  const rec = srcText.get(n);
  let src;
  if (rec && n.nodeValue === rec.out) src = rec.src; else src = n.nodeValue;
  if (lang === 'ko' || !HANGUL.test(src) && !/\d\s*원/.test(src)) { if (rec && n.nodeValue === rec.out) n.nodeValue = src; srcText.delete(n); return; }
  const out = trKeepSpace(src);
  if (out === src) { srcText.delete(n); return; }
  srcText.set(n, { src, out });
  if (n.nodeValue !== out) n.nodeValue = out;
}
function doAttrs(el) {
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    let m = srcAttr.get(el); const rec = m && m[a];
    const cur = el.getAttribute(a);
    const src = rec && cur === rec.out ? rec.src : cur;
    if (lang === 'ko' || !HANGUL.test(src)) { if (rec && cur === rec.out) el.setAttribute(a, src); if (m) delete m[a]; continue; }
    const out = trKeepSpace(src);
    if (out === src) { if (m) delete m[a]; continue; }
    if (!m) srcAttr.set(el, m = {});
    m[a] = { src, out };
    if (cur !== out) el.setAttribute(a, out);
  }
}
export function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) { if (SKIP.has(root.tagName)) return; doAttrs(root); }
  const w = document.createTreeWalker(root, 5, { acceptNode: n => n.nodeType === 1 && SKIP.has(n.tagName) ? 2 : 1 });
  let n;
  while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
}
let mo = null;
function observe() {
  if (mo) return;
  mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(n => walk(n));
    }
    if (lang !== 'ko' && document.title && HANGUL.test(document.title)) document.title = tr(document.title);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

async function load(l) {
  if (l === 'ko') { dict = null; build({}); return; }
  dict = (await import(`./i18n/${l}.js`)).default;
  build(dict);
}
export async function setLang(l, save = true) {
  if (!LANGS[l]) l = 'ko';
  await load(l);
  lang = l; cache.clear();
  if (!LANG_COUNTRIES[l].includes(country)) country = LANG_COUNTRIES[l][0];
  document.documentElement.lang = l;
  if (save) { try { localStorage.setItem('lang', l === 'ko' ? '' : l); localStorage.setItem('country', country); } catch (e) {} }
  observe();
  walk(document.body);
  if (l === 'ko') document.title = '오늘 뭐하지?'; else document.title = tr('오늘 뭐하지?');
  listeners.forEach(f => f());
}
export function setCountry(c, save = true) {
  if (!COUNTRIES[c]) return;
  country = c;
  cache.clear();
  if (save) { try { localStorage.setItem('country', c); } catch (e) {} }
  walk(document.body);
  listeners.forEach(f => f());
}
// 처음 열 때: 저장된 언어·나라 복원
export async function initI18n() {
  let l = 'ko', c = null;
  try { l = localStorage.getItem('lang') || 'ko'; c = localStorage.getItem('country'); } catch (e) {}
  if (c && COUNTRIES[c]) country = c;
  await setLang(l, false);
  if (c && COUNTRIES[c] && LANG_COUNTRIES[lang].includes(c)) country = c;
}
