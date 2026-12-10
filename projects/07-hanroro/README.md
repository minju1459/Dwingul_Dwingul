# 07 · 한로로 Universe

<img src="../../docs/screens/07.webp" alt="한로로 Universe" width="360" />

한로로의 곡 하나를 짧은 픽셀 에피소드로 걸어 보는 작품이에요. 곡을 듣는 대신 곡 안으로 잠깐 들어가는 느낌을 내고 싶었어요.

첫 에피소드는 「입춘」이에요. 회색 도시를 걷다가 아스팔트 틈의 풀꽃을 발견하고, 봄으로 달려가 파란 꽃 앞에 멈춰 서요. 끝에서 "게임을 그만 하시겠습니까?"가 나와요.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 색 보간 단위 테스트 + 엔딩 버튼·주인공 스크린샷 (Chrome 필요)
pnpm build
```

## 어떻게 동작하나

에피소드는 한 방향으로만 흐르는 다섯 단계예요.

```
walk → discover → run → arrive → dialog
```

- 화면은 React로 한 번만 그리고, 매 프레임 움직임은 rAF 루프가 DOM 스타일을 직접 바꿔요. 단계가 바뀔 때만 상태를 갱신해요.
- 달리는 동안 하늘과 땅 색을 회색에서 파랑·초록으로 보간해요([color.ts](src/features/ipchun/model/color.ts)).
- 「그만하기」는 유튜브로, 「다음 에피소드」는 아직 준비 중이에요. 다음 에피소드용 가로 스크롤 월드와 곡 카드는 `src/features/song-world`에 만들어 두었고 화면에는 아직 연결하지 않았어요.

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · framer-motion · Vitest
