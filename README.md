# 모로우 호텔 · 조식 예약 변경

[공개 데모](https://morrow-breakfast.exp-ahn.workers.dev)에서 가상 호텔의 조식 포함 패키지를 선택하고 예약 불러오기 → 변경 검토 → 동의 → 확정 → 다시 조회 순서로 이용하세요. 변경 마감 예약과 객실 전용 상품도 선택할 수 있습니다. 실제 투숙 정보는 입력하지 마세요.

합성 예약마다 별도의 세션이 발급됩니다. 변경은 전날 20시(한국 시간) 전까지 한 번만 가능하며, 동시 요청에도 같은 영수증을 반환합니다. 실제 본인 인증과 재고 시스템은 연결하지 않았습니다.

공개 데모는 사이트에서 직접 업무 API를 호출합니다. 공식 채널톡 SDK의 선택적 로딩과 상담 도구용 API를 구현했습니다. 전용 채널에서 실제 ALF 지식·규칙을 설정하고 무료 미리보기로 답변을 확인했습니다. 데모의 이용 안내에서 등록 전후 기록을 볼 수 있습니다. 공식 메신저는 로컬에서 홈까지 확인했습니다. 공개 실시간 상담은 꺼져 있으며 ALF에서 업무 API를 호출하는 단계는 아직 검증하지 않았습니다.

## 로컬 실행

Node.js 24와 npm을 사용합니다.

```sh
npm ci
npx wrangler d1 migrations apply morrow-breakfast --local
npm run dev
```

Wrangler가 표시한 주소를 열고 /api/health 응답과 세 예약 유형을 확인하세요. 정적 화면 수정 후 개발 서버를 재시작하세요. 새 데모 시작은 독립된 합성 예약을 생성합니다.

- npm run format, npm run lint, npm run typecheck, npm test, npm run build 순으로 확인합니다. 테스트는 격리된 로컬 D1과 DOM 환경을 사용합니다.
- 화면은 [App.tsx](src/App.tsx), SDK 초기화는 [main.tsx](src/main.tsx)에서 시작합니다. 변경 요청은 [HTTP](worker/index.ts) → [서비스](worker/service.ts) → [조식 규칙](worker/breakfast.ts) → [D1](worker/store.ts) 순으로 읽으면 됩니다.
- 공식 메신저가 필요한 경우 전용 테스트 채널의 공개 플러그인 키만 .env.local의 VITE_CHANNEL_PLUGIN_KEY에 설정합니다. 상담 서버 인증용 ALF_SECRET은 Worker Secret으로만 관리하세요. 비용과 접근 통제를 확인하기 전에는 두 설정을 비워 둡니다.

## 별도 계정에 배포

Wrangler 로그인 후 요금제와 계정, workers.dev 주소 및 이름 충돌 여부를 확인하세요. 새 D1을 `npx wrangler d1 create morrow-breakfast`로 생성하고 wrangler.jsonc를 wrangler.remote.json으로 복사해 local-only를 발급된 DB ID로 교체하세요. 기존 리소스가 있다면 새 이름을 사용하고 설정과 명령에서 함께 바꾸세요.

```sh
npx wrangler d1 migrations apply morrow-breakfast --remote -c wrangler.remote.json
npm run deploy
```

원격 설정 파일과 비밀값은 커밋하지 않습니다. 공개 합성 예약 생성 요청은 무료 할당량을 사용합니다.
