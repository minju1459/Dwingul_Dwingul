# 04 · 나고먐미인데

<img src="../../docs/screens/04.webp" alt="나고먐미인데" width="360" />

맥 화면 아래, Dock 위를 산책하는 작은 고양이입니다. 모든 창 위에 떠 있지만 클릭은 아래 앱으로 그대로 통과해서 작업을 방해하지 않습니다.

웹사이트가 아니라 Electron으로 만든 macOS 데스크톱 앱입니다. 투명한 창, 항상 위, 클릭 통과가 필요해서 Electron을 골랐습니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm start         # TypeScript를 dist/로 빌드하고 Electron 실행
pnpm typecheck
pnpm lint
```

끌 때는 Dock 아이콘을 우클릭해서 종료하거나 터미널에서 `Ctrl+C`.

## 동작

- 화면 아래를 좌우로 걷고, 끝에 닿으면 돌아섭니다. 왼쪽으로 갈 때는 그림을 뒤집습니다.
- 가끔 방향을 바꾸거나 3초쯤 멈춰서 정면을 봅니다.
- 걸을 때는 2.5~5.5초, 멈춰 있을 때는 1.5~3.5초마다 눈을 깜빡입니다.

## 알려진 한계

- Dock이 왼쪽·오른쪽에 있거나 자동 숨김이면 위치가 어색할 수 있습니다.
- 모니터가 여러 대면 주 모니터에만 나옵니다.

## 구조

```
src/main.ts       창 만들기 (투명, 항상 위, 클릭 통과)
src/renderer.ts   걷기, 멈춤, 깜빡임
index.html        dist/renderer.js를 불러옴
styles.css        고양이 위치, 걷는 흔들림
assets/           고양이 그림 3장
```

## 만든 재료

Electron 32 · TypeScript
