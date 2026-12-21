// Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)에서 복사한 값을 넣어요.
// 값이 비어 있으면 사이트는 '체험 모드'로 열리고, 이 기기에만 저장돼요.
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

// App Check(reCAPTCHA Enterprise) 웹 키. AI 기능을 쓰려면 필요해요.
export const RECAPTCHA_KEY = '';

// Gemini 무료 등급에서 쓸 수 있는 모델 이름. 바꾸고 싶으면 여기만 고치면 돼요.
export const AI_MODEL = 'gemini-4-hydrogen';

// 휴대폰 푸시 알림용 웹 푸시 키(공개 키). Firebase 콘솔 > 프로젝트 설정 > 클라우드 메시징 > 웹 푸시 인증서에서 만들어요.
export const VAPID_KEY = '';
