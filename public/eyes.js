// 눈 바꾸기 이스터에그 — 눈 뜬 그림(pair, peek)에만 설정한 눈을 그려 넣어요.
export const NAMES = ['날카롭게', '초롱초롱', '졸려요', '콩알눈', '속눈썹', '반짝반짝', '시큰둥', '째릿'];
export const DEF = { d: 0, c: 5 };

export function eyes(c, d, n) {
  const w = '#fff', b = '#111117', ink = d ? b : w;
  function path(s, f, l = 0, color = ink) { const p = new Path2D(s); if (f) { c.fillStyle = f; c.fill(p); } if (l) { c.lineWidth = l; c.strokeStyle = color; c.stroke(p); } }
  function dot(x, y, r, f, ry = r) { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fillStyle = f; c.fill(); }
  c.lineJoin = c.lineCap = 'round';
  for (const side of [-1, 1]) {
    c.save(); c.translate(side * [133, 126, 118, 107, 112, 129, 125, 125][n], 0); c.scale(-side, 1);
    if (n == 0) { const s = 'M-96 -58 Q-3 -29 86 54 Q-41 59 -96 -58Z'; path(s, w, 8, b); c.save(); c.clip(new Path2D(s)); dot(4, 3, 47, b, 68); c.restore(); }
    if (n == 1 || n == 5) { const r = n == 1 ? 46 : 55; if (n == 5) path('M-36 -30 Q-61 -28 -72 -47 M-42 -20 Q-67 -10 -85 -25', null, 12); if (!d) dot(0, 0, r + 7, w, r + 10); dot(0, 0, r, b, r + 3); dot(-side * 9, -19, r * .4, w); dot(side * 12, 17, 11, w); }
    if (n == 2) { path('M-62 4 C-60 -71 62 -65 62 5 C62 65 -61 67 -62 4Z', w, 6); path('M-60 4 Q0 10 60 6 C54 64 -52 66 -60 4Z', b); path('M-90 -23 Q-19 -69 63 -28 M-86 -33 Q-13 -78 60 -36', null, 8); path('M-87 -47 Q-32 -80 37 -58', null, 5); }
    if (n == 3) dot(0, 0, 22, ink);
    if (n == 4) { dot(0, 0, 31, ink); path('M-7 -23 Q-39 -21 -49 -47 M-16 -16 Q-53 -8 -74 -26', null, 13); }
    if (n == 6) { path('M-54 -19 C-50 53 48 54 54 -19Z', ink); path('M-93 -4 L-102 -20 L65 -20', null, 13); dot(-55, 38, 12, '#f4bfc5', 9); }
    if (n == 7) { const s = 'M-78 -54 L80 -9 C62 98 -88 85 -78 -54Z'; path(s, w, 9, b); c.save(); c.clip(new Path2D(s)); dot(side * 32, -19, 60, b, 65); c.restore(); path('M-89 -58 L80 -9', null, 19); }
    c.restore();
  }
}

// 그림별 눈 위치(x,y), 기울기(r, 라디안), 크기(s)
const ORIG = {
  pair: { src: 'img/pair.webp', dog: [[170,285,255,345],[285,312,318,342],[385,270,425,318],[250,332,275,342],[345,326,368,340]], cat: [[488,224,548,347],[596,305,742,372]], dogCrop: [165,265,430,350], catCrop: [485,222,745,372] },
  peek: { src: 'img/tile-peek.webp', dog: [[64,192,108,222],[106,208,122,223],[137,190,158,219],[163,178,180,203]], cat: [[188,178,226,228],[238,203,298,234]] },
};
const IMGS = {
  pair: { w: 844, h: 547, eyeless: 'img/pair-eyeless.webp?v=2', dogmask: 'img/pair-dogmask.png?v=2', nodog: 'img/pair-nodog.webp?v=3', nocat: 'img/pair-nocat.webp?v=3', dog: { x: 307, y: 302, r: -.1, s: .73 }, cat: { x: 591, y: 316, r: .28, s: .59 } },
  peek: { w: 340, h: 336, eyeless: 'img/peek-eyeless.webp?v=2', nodog: 'img/peek-nodog.webp?v=3', nocat: 'img/peek-nocat.webp?v=3', dog: { x: 124, y: 204, r: -.12, s: .26 }, cat: { x: 236, y: 210, r: .22, s: .25 } },
};
const loaded = {};
function load(src) { return loaded[src] || (loaded[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; })); }

export async function compose(key, st) {
  const I = IMGS[key], base = (st.d >= 0 && st.c >= 0) ? await load(I.eyeless) : st.d >= 0 ? await load(I.nodog) : st.c >= 0 ? await load(I.nocat) : await load(ORIG[key].src);
  const cv = document.createElement('canvas'); cv.width = I.w; cv.height = I.h;
  const c = cv.getContext('2d'); c.drawImage(base, 0, 0, I.w, I.h);
  for (const [k, n, isDog] of [['dog', st.d, 1], ['cat', st.c, 0]]) {
    if (n < 0) continue;
    const t = I[k]; let g = c, tmp = null;
    if (isDog && I.dogmask) { tmp = document.createElement('canvas'); tmp.width = I.w; tmp.height = I.h; g = tmp.getContext('2d'); }
    g.save(); g.translate(t.x, t.y); g.rotate(t.r); g.scale(t.s, t.s); eyes(g, isDog ? 0 : 1, n); g.restore();
    if (tmp) { g.globalCompositeOperation = 'destination-in'; g.drawImage(await load(I.dogmask), 0, 0, I.w, I.h); c.drawImage(tmp, 0, 0); }
  }
  return cv.toDataURL('image/png');
}

export async function origThumb(cv, isDog) {
  const O = ORIG.pair, o = await load(O.src), [x0, y0, x1, y1] = isDog ? O.dogCrop : O.catCrop;
  const c = cv.getContext('2d'), sc = Math.min(cv.width / (x1 - x0), cv.height / (y1 - y0)), w = (x1 - x0) * sc, h = (y1 - y0) * sc;
  c.drawImage(o, x0, y0, x1 - x0, y1 - y0, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
}

// 작은 얼굴 아이콘(우리 탭용)
export function icon(cv, st) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  const r = H * .44, cy = H * .56, dx = W * .27, cx = W * .73;
  c.lineJoin = 'round';
  // 강아지
  c.fillStyle = '#17171d'; c.beginPath(); c.ellipse(dx, cy, r, r * .95, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(dx - r * 1.05, cy - r * .1); c.quadraticCurveTo(dx - r * 1.35, cy + r * .9, dx - r * .75, cy + r * .95); c.lineTo(dx - r * .6, cy - r * .3); c.fill();
  // 고양이
  c.fillStyle = '#fff'; c.strokeStyle = '#17171d'; c.lineWidth = H * .045;
  c.beginPath(); c.moveTo(cx - r * .95, cy - r * .35); c.lineTo(cx - r * .7, cy - r * 1.2); c.lineTo(cx - r * .15, cy - r * .8);
  c.moveTo(cx + r * .95, cy - r * .35); c.lineTo(cx + r * .7, cy - r * 1.2); c.lineTo(cx + r * .15, cy - r * .8); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(cx, cy, r, r * .92, 0, 0, 7); c.fill(); c.stroke();
  const s = r / 190;
  c.save(); c.translate(dx, cy + r * .05); c.scale(s, s); eyes(c, 0, st.d < 0 ? DEF.d : st.d); c.restore();
  c.save(); c.translate(cx, cy + r * .05); c.scale(s, s); eyes(c, 1, st.c < 0 ? DEF.c : st.c); c.restore();
}

let cur = null; const URLS = {};
export function current() { return cur || { d: -1, c: -1 }; }
export function isCustom() { return !!cur; }

function applyImgs() {
  document.querySelectorAll('img.mascot').forEach(img => {
    let k = img.dataset.m;
    if (!k) { const s = img.getAttribute('src') || ''; k = /img\/pair\.webp$/.test(s) ? 'pair' : /img\/tile-peek\.webp$/.test(s) ? 'peek' : ''; if (!k) return; img.dataset.m = k; img.dataset.orig = s; }
    const want = (cur && URLS[k]) || img.dataset.orig;
    if (img.getAttribute('src') !== want) img.src = want;
  });
}
let obs = null;
export async function setEyes(st) {
  const ok = st && Number.isInteger(st.d) && Number.isInteger(st.c) && st.d >= -1 && st.d < 8 && st.c >= -1 && st.c < 8;
  const next = ok && !(st.d < 0 && st.c < 0) ? { d: st.d, c: st.c } : null;
  if ((next && cur && next.d === cur.d && next.c === cur.c) || (!next && !cur)) { applyImgs(); return; }
  cur = next;
  if (cur) { try { for (const k of Object.keys(IMGS)) URLS[k] = await compose(k, cur); } catch (e) { cur = null; } }
  applyImgs();
  document.dispatchEvent(new CustomEvent('eyeschange'));
  if (!obs) { obs = new MutationObserver(() => requestAnimationFrame(applyImgs)); obs.observe(document.body, { childList: true, subtree: true }); }
}

// 쓰다듬을 때 쓰는 "행복한 눈(^ ^)" 그림 — who: 'dog' | 'cat'. 다른 쪽 눈은 설정한 눈(없으면 원래 눈) 그대로.
export async function composeHappy(who, st) {
  const I = IMGS.pair, dogHappy = who === 'dog', other = dogHappy ? st.c : st.d, otherCustom = other >= 0;
  const base = await load(otherCustom ? I.eyeless : dogHappy ? I.nodog : I.nocat);
  const cv = document.createElement('canvas'); cv.width = I.w; cv.height = I.h;
  const c = cv.getContext('2d'); c.drawImage(base, 0, 0, I.w, I.h);
  const mask = await load(I.dogmask);
  const put = (isDog, fn) => {
    const t = I[isDog ? 'dog' : 'cat'];
    let g = c, tmp = null;
    if (isDog) { tmp = document.createElement('canvas'); tmp.width = I.w; tmp.height = I.h; g = tmp.getContext('2d'); }
    g.save(); g.translate(t.x, t.y); g.rotate(t.r); g.scale(t.s, t.s); fn(g); g.restore();
    if (tmp) { g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0, I.w, I.h); c.drawImage(tmp, 0, 0); }
  };
  if (otherCustom) put(!dogHappy, g => eyes(g, dogHappy ? 1 : 0, other));
  put(dogHappy, g => {
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = dogHappy ? '#fff' : '#111117'; g.lineWidth = 17;
    for (const side of [-1, 1]) { g.save(); g.translate(side * 122, 6); g.stroke(new Path2D('M-56 16 Q0 -44 56 16')); g.restore(); }
  });
  return cv.toDataURL('image/png');
}
export const PAIR_SRC = 'img/pair.webp';

// 쓰다듬기용: 강아지·고양이 한 마리씩 (800x800). 눈 위치(x,y), 기울기(r), 크기(s)는 원래 눈 기준
const PET = { dog: { x: 438, y: 408, r: -.18, s: .739, d: 0, orig: 0 }, cat: { x: 335, y: 419, r: .195, s: .778, d: 1, orig: 7 } };
export async function petImage(who, st, happy) {
  const P = PET[who], custom = who === 'dog' ? st.d : st.c;
  if (!happy && custom < 0) return `img/pet-${who}.webp`;
  const base = await load(`img/pet-${who}-eyeless.webp`);
  const cv = document.createElement('canvas'); cv.width = cv.height = 800;
  const c = cv.getContext('2d'); c.drawImage(base, 0, 0, 800, 800);
  const t = document.createElement('canvas'); t.width = t.height = 800;
  const g = t.getContext('2d');
  g.save(); g.translate(P.x, P.y); g.rotate(P.r); g.scale(P.s, P.s);
  if (happy) {
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = who === 'dog' ? '#fff' : '#111117'; g.lineWidth = 17;
    for (const side of [-1, 1]) { g.save(); g.translate(side * 122, 6); g.stroke(new Path2D('M-56 16 Q0 -44 56 16')); g.restore(); }
  } else eyes(g, P.d, custom);
  g.restore();
  g.globalCompositeOperation = 'destination-in'; g.drawImage(base, 0, 0, 800, 800);
  c.drawImage(t, 0, 0);
  return cv.toDataURL('image/png');
}
