# 03 · 비 오는 날의 메모

<img src="../../docs/screens/03.webp" alt="비 오는 날의 메모" width="360" />

떨어지는 빗방울을 잡으면 비 오는 날 듣기 좋은 노래가 한 곡 나와요. 놓치면 작게 티가 나요.
곡은 한 바퀴 다 돌기 전까지 겹치지 않게 섞여 나와요.

빗소리는 `public/sounds/rain.mp3`를 틀도록 되어 있는데, 파일은 레포에 없어요. 직접 넣으면 오른쪽 위 버튼으로 켜고 끌 수 있어요.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 곡 섞기 단위 테스트 + 음소거 버튼 스크린샷 비교 (Chrome 필요)
pnpm build
```

빗방울 캔버스의 화면 크기 맞춤과 프레임 루프는 레포 공용 `packages/canvas`를 써요.

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · Canvas 2D · Vitest
