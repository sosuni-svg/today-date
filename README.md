# 오늘 뭐하지?

결정장애 커플을 위한 둘만의 데이트 결정 도우미예요.

- **데이트**: 시간표(아침식사·활동·점심식사·활동·저녁식사·활동)에서 같이 있을 시간을 고르고, 밖에서/집에서/섞어서와 날마다 무드·예산을 고르면 코스를 대신 정해줘요. 하루 더(+1), 늦잠 기능 포함.
- **뭐 먹지**: 아침·점심·저녁, 밥/면, 매콤/속 편한 거로 돌리는 메뉴 룰렛. 둘이 싫어하는 음식은 빼고 돌려요.
- **브리핑**: 정한 코스와 메뉴를 모아 보여주고, 마음에 안 드는 칸만 골라 AI에게 고쳐 달라고 할 수 있어요.
- **여행**: 각자 성향 설문 → 조건 입력 → AI가 두 사람 성향을 분석해 여행 계획을 짜고, 고칠 수도 있어요.
- **우리**: 초대코드, 닉네임, 싫어하는 음식, 주로 노는 동네.

Firebase를 연결하기 전에는 **체험 모드**로 열려요(이 기기에만 저장, AI 없음).

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html`, `style.css` | 화면 |
| `app.js` | 화면 동작 |
| `data.js` | 데이트 활동 목록, 메뉴 목록, 설문 문항 |
| `store.js` | Firebase 연결(저장·로그인·AI) |
| `config.js` | **Firebase 설정값을 넣는 곳** |
| `firestore.rules` | 데이터 보안 규칙(Firebase 콘솔에 붙여넣기) |
| `manifest.webmanifest`, `icons/` | 홈 화면에 추가했을 때의 앱 이름·아이콘 |
| `netlify.toml` | Netlify 설정 |

## 처음 한 번만 하는 설정

### 1. Netlify에 연결하기
1. [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → **GitHub** → `today-date` 저장소 선택
2. Build command는 비워 두고, Publish directory는 `.` 그대로 → **Deploy**
3. 생긴 주소(예: `today-date.netlify.app`)를 메모해 두세요. **Site configuration → Change site name**에서 주소 이름을 바꿀 수 있어요.

이제부터 GitHub에 올라가는 수정은 1분 안에 사이트에 자동으로 반영돼요.

### 2. Firebase 프로젝트 만들기
1. [console.firebase.google.com](https://console.firebase.google.com) → **프로젝트 추가** (Google 애널리틱스는 꺼도 돼요)
2. 요금제는 **Spark(무료)** 그대로 두세요. **결제 계정을 연결하면 Gemini AI가 유료로 바뀌어요.**

### 3. 웹 앱 등록 → 설정값 복사
1. 프로젝트 개요 → **`</>`(웹)** → 앱 닉네임 입력 → 등록
2. 화면에 나오는 `firebaseConfig = { ... }` 내용을 복사해서 **Claude에게 붙여넣어 주세요.** `config.js`에 넣어 올려 드려요.
   (이 값은 비밀번호가 아니라 공개돼도 괜찮은 주소 정보예요. 데이터는 보안 규칙이 지켜요.)

### 4. 로그인(익명) 켜기
1. **Authentication** → 시작하기 → **로그인 방법** → **익명** → 사용 설정 → 저장
2. **Authentication → 설정 → 승인된 도메인** → **도메인 추가** → 1단계의 Netlify 주소(예: `today-date.netlify.app`)

### 5. 데이터베이스 만들기
1. **Firestore Database** → 데이터베이스 만들기 → 위치 **asia-northeast3 (서울)** → **프로덕션 모드**
2. **규칙** 탭 → 내용을 모두 지우고 `firestore.rules` 파일 내용을 붙여넣기 → **게시**

### 6. AI(Gemini) 켜기
1. **AI 서비스 → AI Logic** → 시작하기 → **Gemini Developer API** 선택 → 안내대로 완료

### 7. AI 보안(App Check) 설정
2026년 11월부터 AI를 쓰려면 App Check가 꼭 필요해요.
1. [Google Cloud 콘솔](https://console.cloud.google.com)에서 같은 프로젝트 선택 → 검색창에 **reCAPTCHA** → **키 만들기**
   - 플랫폼: **웹**, 도메인: Netlify 주소(예: `today-date.netlify.app`). `localhost`는 넣지 마세요.
   - **체크박스 챌린지 사용은 끄기**
2. 만든 **키 ID**를 복사
3. Firebase 콘솔 → **보안 → App Check** → 앱 탭 → 웹 앱에 **reCAPTCHA Enterprise** 등록 → 키 ID 붙여넣기 → 저장
4. 키 ID를 **Claude에게도 알려주세요.** `config.js`에 넣어 올려 드려요.

## 알아두면 좋은 점
- **무료 AI 한도**: Gemini 무료 등급은 하루 사용량에 한도가 있어요. 다 쓰면 다음 날 다시 쓸 수 있어요.
- **무료 등급의 데이터**: 무료 등급은 AI에 보낸 내용이 구글 서비스 개선에 쓰일 수 있어요. 민감한 내용은 적지 마세요.
- **초대코드는 열쇠예요**: 코드를 아는 사람은 공간에 들어올 수 있어요(최대 두 명). 둘만 알고 있어요.
- **기기를 바꿨다면**: 새 기기에서 초대코드로 입장 → "나는 누구예요?"에서 내 닉네임을 고르면 기록을 이어서 써요.
- **AI 모델 바꾸기**: `config.js`의 `AI_MODEL` 값만 바꾸면 돼요.
