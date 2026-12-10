# 07 · 한로로 Universe

<img src="../../docs/screens/07.webp" alt="한로로 Universe" width="360" />

한로로의 곡 하나를 짧은 픽셀 에피소드로 재구성한 작품입니다. 곡을 듣는 대신 곡 안으로 잠깐 들어가는 경험을 목표로 했습니다.

첫 에피소드는 「입춘」입니다. 회색 도시를 걷다가 아스팔트 틈의 풀꽃을 발견하고, 봄으로 달려가 파란 꽃 앞에 멈춰 섭니다. 마지막에 "게임을 그만 하시겠습니까?"가 나옵니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 색 보간 단위 테스트 + 엔딩 버튼·주인공 스크린샷 (Chrome 필요)
pnpm build
```

## 어떻게 동작하나

에피소드는 한 방향으로만 흐르는 다섯 단계로 진행됩니다.

```
walk → discover → run → arrive → dialog
```

- 화면은 React로 한 번만 그리고, 매 프레임 움직임은 rAF 루프가 DOM 스타일을 직접 바꿉니다. 상태는 단계가 바뀔 때만 갱신합니다.
- 달리는 동안 하늘과 땅 색을 회색에서 파랑·초록으로 보간한다([color.ts](src/features/ipchun/model/color.ts)).
- 「그만하기」는 유튜브로, 「다음 에피소드」는 아직 준비 중입니다. 다음 에피소드용 가로 스크롤 월드와 곡 카드는 `src/features/song-world`에 만들어 두었고, 화면에는 아직 연결하지 않았습니다.

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · framer-motion · Vitest
