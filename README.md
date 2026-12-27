# 채널톡 ALF 구축 포트폴리오

가상 고객사의 반복 문의를 실제 채널톡 ALF로 처리하는 과정을 검증하는 개인 프로젝트입니다. 고객이 운영 정책을 확인하고 업무 처리를 요청하면, ALF가 외부 API를 통해 처리 가능 여부를 확인하고 예외 상황을 상담사에게 넘기는 흐름을 목표로 합니다.

현재는 프로젝트 초기 설정 단계입니다. 상담 시나리오와 데이터는 가상으로 구성하며 실제 고객 정보는 사용하지 않습니다.

## 개발 환경
Node 24에서 `npm ci` 후 `npm run dev`로 정적 빌드와 로컬 Worker를 실행합니다. 소스 변경 후 다시 실행하세요. `/api/health`에서 서비스 상태를 확인합니다.

`npm run format`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`로 검증합니다. `npm run deploy`는 연결된 Cloudflare 계정에 배포합니다.
