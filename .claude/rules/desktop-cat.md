---
paths:
  - "projects/04-desktop-cat/**"
---

# 04 나고먐미인데 규칙

- macOS 전용 Electron 앱이다. 투명 창, 클릭 통과(`setIgnoreMouseEvents`), 항상 위 설정은 기능 그 자체라 건드리지 않는다.
- 바꾸는 범위는 TS 전환과 타입체크까지다. 번들러나 프레임워크를 새로 넣지 않는다.
- 렌더러에서 Node API를 직접 쓰지 않는다. 필요하면 preload로 좁게 연다.
- 코드는 `src/*.ts`, 빌드 결과는 `dist/`. `renderer.ts`는 import 없는 일반 스크립트로 둔다. import를 넣으면 `exports`가 붙어 창에서 멈춘다.
- 리눅스에서는 `xvfb-run`으로 창이 뜨고 렌더러 에러가 없는지만 본다. 투명 창과 Dock 위치는 macOS에서 사람에게 확인을 부탁한다.
