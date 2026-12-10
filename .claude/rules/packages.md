---
paths:
  - "packages/**"
---

# 공용 패키지 규칙

- `packages/*`는 앱을 import 하지 않는다. React가 필요 없는 코드는 React 없이 쓴다.
- 공개 API는 패키지의 `src/index.ts`에서만 내보낸다. 앱은 깊은 경로로 import 하지 않는다.
- AudioContext, canvas 같은 브라우저 객체는 함수 인자로 받는다. 모듈 최상단에서 `window`를 만지지 않는다(Next 서버 렌더에서 터진다).
- 새 함수에는 Vitest 테스트를 같이 둔다.
- 패키지를 바꾸면 그 패키지를 쓰는 앱을 전부 다시 빌드해서 확인한다.
