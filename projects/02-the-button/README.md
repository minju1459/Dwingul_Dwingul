# 02 · 안자는 사람

<img src="../../docs/screens/02.webp" alt="안자는 사람" width="360" />

밤하늘 아래 세상에 하나뿐인 빨간 버튼. 지금 깨어 있는 사람만 누를 수 있어요.
내가 누르면 숫자가 올라가고, 가끔 다른 누군가가 누른 흔적도 보여요.

다른 사람의 누름과 접속자 수는 `src/hooks/useFakeRealtime.ts`가 흉내 내요. 진짜 실시간 서버는 아직 없어요.

## 실행

```bash
npm ci
npm run dev        # http://localhost:3000
```

## 만든 재료

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4
