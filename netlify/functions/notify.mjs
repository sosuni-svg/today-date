// 상대가 계획을 바꾸면 휴대폰으로 알림을 보내는 함수 (Netlify Functions)
// 필요한 환경 변수: FIREBASE_SERVICE_ACCOUNT = Firebase 서비스 계정 키(JSON) 전체 내용
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

const reply = (status, body = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
let app = null;
function admin() {
  if (app) return app;
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) return null;
  app = getApps()[0] || initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  return app;
}
const TEXT = {
  new: nick => `${nick}님이 새 데이트 계획을 짰어요`,
  plan: nick => `${nick}님이 데이트 계획을 바꿨어요`,
  meal: nick => `${nick}님이 메뉴를 정했어요`,
  record: nick => `${nick}님이 기록장에 추억을 남겼어요`
};

export default async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'POST only' });
  const a = admin();
  if (!a) return reply(503, { error: 'not configured' });
  try {
    const m = (req.headers.get('authorization') || '').match(/^Bearer (.+)$/);
    if (!m) return reply(401, { error: 'no token' });
    const { uid } = await getAuth(a).verifyIdToken(m[1]);
    const { code, event } = await req.json();
    if (!/^[A-Z0-9]{6}$/.test(String(code || ''))) return reply(400, { error: 'bad code' });
    const ref = getFirestore(a).doc('couples/' + code);
    const snap = await ref.get();
    if (!snap.exists) return reply(404, { error: 'no space' });
    const d = snap.data();
    if (!(d.members || []).includes(uid)) return reply(403, { error: 'not a member' });
    const now = Date.now();
    if (d.lastPush && now - d.lastPush < 60 * 1000) return reply(202, { skipped: 'too soon' });
    const partner = (d.members || []).find(x => x !== uid);
    const token = partner && d.profiles && d.profiles[partner] && d.profiles[partner].push && d.profiles[partner].push.token;
    if (!token) return reply(204);
    const nick = (d.profiles[uid] && d.profiles[uid].nick) || '상대';
    const body = (TEXT[event] || TEXT.plan)(nick);
    const origin = new URL(req.url).origin;
    try {
      await getMessaging(a).send({ token, webpush: { notification: { title: '오늘 뭐하지?', body, icon: origin + '/icons/icon-192.png' }, fcmOptions: { link: origin + '/' } } });
    } catch (e) {
      if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(e.code || '')) await ref.update({ [`profiles.${partner}.push`]: FieldValue.delete() });
      throw e;
    }
    await ref.update({ lastPush: now });
    return reply(200, { sent: true });
  } catch (e) {
    console.error(e);
    return reply(500, { error: 'failed' });
  }
};
