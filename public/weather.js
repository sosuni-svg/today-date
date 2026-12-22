// 날씨·미세먼지 (Open-Meteo, 키 없이 쓰는 무료 API — 비상업적 용도)
const GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const FC = 'https://api.open-meteo.com/v1/forecast';
const AQ = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const SEOUL = { lat: 37.5665, lon: 126.978, name: '서울' };
// 나라별 기본 도시 (동네를 안 적었을 때): 좌표와 언어별 이름
const CITY = {
  KR: [37.5665, 126.978, { ko: '서울', en: 'Seoul', ja: 'ソウル', zh: '首尔' }],
  US: [40.7128, -74.006, { ko: '뉴욕', en: 'New York', ja: 'ニューヨーク', zh: '纽约' }],
  GB: [51.5072, -0.1276, { ko: '런던', en: 'London', ja: 'ロンドン', zh: '伦敦' }],
  AU: [-33.8688, 151.2093, { ko: '시드니', en: 'Sydney', ja: 'シドニー', zh: '悉尼' }],
  CA: [43.6532, -79.3832, { ko: '토론토', en: 'Toronto', ja: 'トロント', zh: '多伦多' }],
  JP: [35.6762, 139.6503, { ko: '도쿄', en: 'Tokyo', ja: '東京', zh: '东京' }],
  CN: [39.9042, 116.4074, { ko: '베이징', en: 'Beijing', ja: '北京', zh: '北京' }],
  TW: [25.033, 121.5654, { ko: '타이베이', en: 'Taipei', ja: '台北', zh: '台北' }],
  HK: [22.3193, 114.1694, { ko: '홍콩', en: 'Hong Kong', ja: '香港', zh: '香港' }]
};
const dflt = (c, l) => { const x = CITY[c] || CITY.KR; return { lat: x[0], lon: x[1], name: x[2][l] || x[2].en }; };
const mem = {};

async function getJSON(url, ms = 8000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
function cached(key, ms, fn) {
  const now = Date.now();
  if (mem[key] && now - mem[key].at < ms) return mem[key].p;
  try { const s = JSON.parse(sessionStorage.getItem('tdd_w_' + key) || 'null'); if (s && now - s.at < ms) { mem[key] = { at: s.at, p: Promise.resolve(s.v) }; return mem[key].p; } } catch (e) {}
  const p = fn().then(v => { try { sessionStorage.setItem('tdd_w_' + key, JSON.stringify({ at: now, v })); } catch (e) {} return v; });
  mem[key] = { at: now, p: p.catch(e => { delete mem[key]; throw e; }) };
  return mem[key].p;
}

// '종로', '성수동' 같은 동네 이름 → 좌표. 못 찾으면 서울.
export function locate(area, cty = 'KR', lang = 'ko') {
  const q = String(area || '').trim();
  if (!q) return Promise.resolve(dflt(cty, lang));
  return cached('geo:' + cty + ':' + lang + ':' + q, 7 * 864e5, async () => {
    const tries = [...new Set([q, q.replace(/\s+/g, ''), q + '구', q + '동', q.split(/[\s,]/)[0]])].filter(Boolean);
    for (const name of tries) {
      try {
        const j = await getJSON(`${GEO}?name=${encodeURIComponent(name)}&count=1&language=${lang === 'zh' ? 'zh' : lang === 'ja' ? 'ja' : lang === 'en' ? 'en' : 'ko'}&countryCode=${cty}&format=json`);
        const r = j && j.results && j.results[0];
        if (r) return { lat: r.latitude, lon: r.longitude, name: r.name };
      } catch (e) {}
    }
    return dflt(cty, lang);
  });
}

const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99]);

// 날짜별 요약: { 'YYYY-MM-DD': { rainProb, rain, dust, bad, tmax, tmin, pm10, pm25, label } }
export async function dailyWeather(area, cty = 'KR', lang = 'ko') {
  const loc = await locate(area, cty, lang);
  const key = `wx:${loc.lat.toFixed(2)},${loc.lon.toFixed(2)}`;
  const res = await cached(key, 60 * 60 * 1000, async () => {
    const tz = 'auto';
    const [fc, aq] = await Promise.allSettled([
      getJSON(`${FC}?latitude=${loc.lat}&longitude=${loc.lon}&daily=weather_code,precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=${tz}&forecast_days=16`),
      getJSON(`${AQ}?latitude=${loc.lat}&longitude=${loc.lon}&hourly=pm10,pm2_5&timezone=${tz}&forecast_days=5`)
    ]);
    const out = {};
    if (fc.status === 'fulfilled' && fc.value.daily) {
      const d = fc.value.daily;
      d.time.forEach((day, i) => {
        const prob = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null;
        const code = d.weather_code ? d.weather_code[i] : null;
        out[day] = { rainProb: prob, code, rain: (prob != null && prob >= 60) || RAIN_CODES.has(code), snow: [71, 73, 75, 77, 85, 86].includes(code), tmax: d.temperature_2m_max[i], tmin: d.temperature_2m_min[i] };
      });
    }
    if (aq.status === 'fulfilled' && aq.value.hourly) {
      const h = aq.value.hourly, by = {};
      h.time.forEach((t, i) => {
        const day = t.slice(0, 10), hr = +t.slice(11, 13);
        if (hr < 9 || hr > 22) return; // 노는 시간대만
        const b = by[day] || (by[day] = { pm10: 0, pm25: 0 });
        if (h.pm10[i] != null) b.pm10 = Math.max(b.pm10, h.pm10[i]);
        if (h.pm2_5[i] != null) b.pm25 = Math.max(b.pm25, h.pm2_5[i]);
      });
      for (const [day, b] of Object.entries(by)) {
        const o = out[day] || (out[day] = {});
        o.pm10 = Math.round(b.pm10); o.pm25 = Math.round(b.pm25);
        o.dust = b.pm10 > 80 || b.pm25 > 35; // 한국 기준 '나쁨' 이상
      }
    }
    for (const o of Object.values(out)) {
      o.bad = !!(o.rain || o.dust);
      const parts = [];
      if (o.rainProb != null) parts.push(o.snow ? `눈 ${o.rainProb}%` : `비 ${o.rainProb}%`);
      if (o.tmax != null) parts.push(`${Math.round(o.tmin)}~${Math.round(o.tmax)}°`);
      if (o.pm10 != null) parts.push(o.dust ? '미세먼지 나쁨' : '미세먼지 괜찮음');
      o.label = parts.join(' · ');
    }
    return { days: out };
  });
  return { place: loc.name, days: res.days }; // 같은 좌표라도 이름은 지금 동네로
}
