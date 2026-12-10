# 02 · 안자는 사람

<img src="../../docs/screens/02.webp" alt="안자는 사람" width="360" />

밤하늘 아래 세상에 하나뿐인 빨간 버튼입니다. 지금 깨어 있는 사람만 누를 수 있습니다.
누르면 숫자가 올라가고, 가끔 다른 누군가가 누른 흔적도 보입니다.

다른 사람의 누름과 접속자 수는 `src/features/the-button/model/useFakeRealtime.ts`가 흉내 냅니다. 실시간 서버는 아직 없습니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 단위 테스트 + 버튼 화면 스크린샷 비교 (Chrome 필요)
pnpm build
```

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · Vitest
