# 01 · 모르는 편지

<img src="../../docs/screens/01.webp" alt="모르는 편지" width="360" />

모르는 사람이 보낸 편지를 읽고, 내 편지를 써서 다음 사람에게 넘기는 편지 릴레이입니다.
윈도우 98 바탕화면 콘셉트로 부팅 화면부터 시작하고, 편지는 창 하나로 열립니다.

지금은 서버 없이 `src/features/letter/model/mock-letters.ts`의 샘플 편지 중 하나를 랜덤으로 보여 줍니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 단위 테스트 + 부팅 화면 스크린샷 비교 (Chrome 필요)
pnpm build
```

스크린샷 기준 이미지는 OS마다 따로 생깁니다. 처음 돌리면 기준 이미지를 만들고 실패하니, 이미지를 확인한 뒤 다시 돌리면 됩니다.

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · [98.css](https://github.com/jdan/98.css) · Vitest
