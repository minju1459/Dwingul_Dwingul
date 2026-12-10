---
paths:
  - "projects/09-snowball-village/**"
---

# 09 눈덩이 마을 규칙

- 배포 중인 서비스다. 배포는 `pnpm run deploy`이고 사람에게 먼저 묻는다. `pnpm deploy`는 pnpm 내장 명령이라 스크립트가 아니다.
- `src/shared`는 클라이언트와 워커가 같이 쓴다. DOM, three, Cloudflare 타입을 import 하지 않는다. 규칙을 바꾸면 `src/shared/*.test.ts`도 같이 바꾼다.
- `src/shared/protocol.ts`를 바꾸면 `src/worker/village.ts`와 `src/client/lib/net.ts`를 둘 다 맞춘다. 이미 접속한 옛 클라이언트가 새 메시지를 받아도 터지지 않아야 한다.
- `useFrame` 안에서 React state를 바꾸지 않는다. 매 프레임 값은 ref나 zustand `getState()`로 다룬다.
- 타입체크는 `tsc -b`로 앱(tsconfig.app.json)과 워커(tsconfig.worker.json)를 둘 다 본다. TypeScript 7이다.
- 단일 테스트: `pnpm vitest run src/shared/rules.test.ts`
