---
paths:
  - "projects/01-starter/**"
  - "projects/02-the-button/**"
  - "projects/03-rainy-songs/**"
  - "projects/05-hogam-detector/**"
  - "projects/06-birthday-cake/**"
  - "projects/07-hanroro/**"
  - "projects/08-wakppu/**"
---

# Next 앱 규칙

- Next 16은 학습 데이터와 다르다. 라우팅, 캐시, config 옵션을 쓰기 전에 그 앱의 `node_modules/next/dist/docs/`에서 확인한다.
- 이전을 마친 앱은 React Compiler가 켜져 있다. 새 코드에 `useMemo`, `useCallback`, `React.memo`를 넣지 않는다. 기존 것은 동작이 같다는 확인 없이 지우지 않는다.
- `"use client"`는 브라우저 API(canvas, Web Audio, getUserMedia, window)를 직접 만지는 파일에만 붙인다. `page.tsx`, `layout.tsx`는 서버 컴포넌트로 둔다.
- Tailwind v4는 CSS 안의 `@theme`로 설정한다. `tailwind.config.js`를 만들지 않는다.
- 폴더는 `src/app`(라우트) → `src/features/<기능>` → `src/shared`(ui, lib, hooks) 방향으로만 import 한다. `features`끼리, `shared`에서 위로 import 하지 않는다.
- 여러 앱에 같은 Web Audio·Canvas 코드가 생기면 앱 안에 복사하지 말고 `packages/audio`, `packages/canvas`에 둔다.
- 이전을 마친 앱의 검증: 앱 폴더에서 `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`가 모두 통과해야 한다.
