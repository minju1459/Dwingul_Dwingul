# ⛄ 눈덩이 마을

눈 오는 섬에서 친구들이랑 같이 멍때리는 실시간 멀티플레이 웹 게임.
불멍, 코코아, 눈사람 쌓기, 눈싸움, 소원 트리, 매일 밤 9시 트리 점등식. 채팅 없이 이모트로만 소통해요.

## 바로 해 보기 (내 컴퓨터)

필요한 것: Node.js 20 이상, pnpm (`npm i -g pnpm`)

```bash
pnpm i
pnpm dev
```

- 브라우저에서 http://localhost:5173 열기
- **같이 놀기 테스트**: 탭을 2개 열고 같은 광장으로 들어가면 서로 보여요
- **폰으로 테스트**: `pnpm dev --host` 로 켜고, 같은 와이파이의 폰에서 터미널에 나온 `http://192.168.x.x:5173` 주소로 접속 (폰에서는 조이스틱이 나와요)

## 친구들이랑 진짜로 놀기 (배포)

Cloudflare 무료 계정으로 올려요. 서버(Durable Objects)까지 한 번에 올라가요.

```bash
npx wrangler login   # 처음 한 번, 브라우저에서 로그인
pnpm run deploy
```

끝나면 `https://snowball-village.<내계정>.workers.dev` 주소가 나와요. 이 링크를 친구한테 보내면 돼요.
게임 안의 **초대** 버튼은 지금 있는 마을 링크를 복사해 줘요.

## 조작

| | PC | 폰 |
|---|---|---|
| 이동 | WASD / 방향키 (Shift 달리기) | 왼쪽 조이스틱 (끝까지 밀면 달리기) |
| 행동 (앉기·코코아·소원·굴리기·놓기) | E / Space | 노란 버튼 |
| 눈 던지기 | F | 파란 눈송이 버튼 |
| 이모트 | 1~6 / Q | 웃는 얼굴 버튼 |
| 둘러보기 | 마우스 드래그, 휠 줌 | 화면 드래그, 두 손가락 줌 |

## 구조

```
src/
  shared/   서버·클라이언트가 같이 쓰는 규칙 (상수, 메시지 형식, 눈사람 쌓기 규칙)
  worker/   Cloudflare Worker + Durable Object (마을 하나 = 방 하나, 소원·눈사람 저장)
  client/
    scene/  3D 마을 (React Three Fiber)
    ui/     화면 위 UI (타이틀, 캐릭터 선택, HUD)
    lib/    네트워크, 입력, 행동
    audio/  효과음·오르골 (Web Audio로 직접 합성)
public/     캐릭터·로고·폰트
art/        원본 이미지와 배경 지우는 스크립트
```

## 기술 스택

React 19 · Vite · TypeScript · Three.js (React Three Fiber, drei) · Tailwind CSS v4 · zustand · PartyServer (Cloudflare Durable Objects) · Biome · Vitest

```bash
pnpm typecheck   # 타입 검사
pnpm lint        # 코드 스타일
pnpm test        # 규칙 테스트
```

## 디자인 규칙

- **스티커 UI**: 단색 + 진한 잉크 테두리(#1d1b33) + 번지지 않는 그림자. 그라데이션·블러·유리 효과는 안 써요.
- **색**: 잉크, 눈, 버터 #ffd23f, 딸기 #ff6f91, 민트 #7ee0c0, 하늘 #8ec5ff
- **폰트**: 제목·버튼은 카페24 써라운드, 본문은 Pretendard
- **문구**: 해요체, 짧게, 결과로 말하기 ("링크 복사 완료!", "다 마셨다! 속이 뜨끈해요"). 시스템 말투(접속, 입장, 확인되었습니다) 금지

## 폰트 라이선스

- 카페24 써라운드: 카페24(주), 상업적 사용·웹 임베딩 가능 (OFL)
- Pretendard: OFL-1.1
