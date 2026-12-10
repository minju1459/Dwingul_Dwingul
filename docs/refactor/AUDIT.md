# 리팩토링 전 진단

2026-12-10에 main(`4d2f3ef`) 기준으로 직접 돌려 보고 적었다. 이전이 끝나면 이 문서는 고치지 않고 기록으로 둔다.

## 레포 전체

- 루트에 `package.json`, workspace가 없다. 앱마다 따로 설치한다.
- 01~08은 npm(`package-lock.json`), 09만 pnpm이다.
- 린트는 01~08이 ESLint 9(`eslint-config-next`), 09는 Biome 2.6. 포맷터는 09에만 있다.
- 테스트는 09에만 있다(Vitest, `src/shared/rules.test.ts` 9개).
- 루트 `.gitignore`는 이미 `.env*`, `.next/`, `dist/`, `node_modules/` 등을 무시한다. `CLAUDE.local.md`는 이번에 추가했다.
- 01, 02, 03, 05, 07에 create-next-app이 만든 `AGENTS.md`/`CLAUDE.md`가 있다. 내용은 "Next 문서를 먼저 읽어라" 한 단락으로 모두 같다. 05만 추가 메모가 있다.
- 01~03, 07의 `public/`에 create-next-app 기본 svg(file, globe, next, vercel, window)가 남아 있다. 코드에서 쓰지 않는다.

## 기준선 (이전 전 결과)

각 앱 폴더에서 `npm ci` 후 `npx tsc --noEmit`, `npm run lint`, `npm run build`를 돌렸다. 09는 `pnpm install --frozen-lockfile` 후 `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.

| 앱 | next | tsc | lint | build | 메모 |
|---|---|:-:|:-:|:-:|---|
| 01-starter | 16.2.6 | 통과 | 통과 | 통과 | `/sounds/notify.mp3` 사용 |
| 02-the-button | 16.2.6 | 통과 | 3 에러 | 통과 | effect 안 setState 2, `useCallback` 인자 1 |
| 03-rainy-songs | 16.2.6 | 통과 | 통과 | 통과 | `/sounds/rain.mp3`를 읽는데 파일이 없다 |
| 04-desktop-cat | - | - | - | - | Electron ^32.2.0, 순수 JS, 스크립트 `start`뿐. macOS 전용이라 여기선 실행 안 함 |
| 05-hogam-detector | 16.2.6 | 통과 | 1 에러 | 통과 | effect 안 setState |
| 06-birthday-cake | 16.2.6 | 통과 | 1 에러 | 통과 | 렌더 중 ref 접근 |
| 07-hanroro | 16.2.2 | 통과 | 2 에러 | 통과 | JSX 안 따옴표 이스케이프 |
| 08-wakppu | 16.2.6 | 통과 | 4 에러 | 통과 | 렌더 중 ref 접근 3, effect 안 setState 1 |
| 09-snowball-village | - | 통과 | 통과 | 통과 | 테스트 9개 통과 |

02, 05, 06, 08의 린트 에러는 `react-hooks` v7의 React Compiler 규칙이다. 이 패턴이 남아 있으면 Compiler가 그 컴포넌트를 최적화하지 않고 건너뛴다. Compiler를 켜기 전에 고쳐야 한다.

- 02 `src/components/button/BigButton.tsx`, `src/components/scene/NightScene.tsx`, `src/components/scene/Stars.tsx`
- 05 `src/components/ResultCard.tsx`
- 06 `src/components/BirthdayScene.tsx`
- 07 `src/components/IpchunDialog.tsx`
- 08 `src/components/WakppuCanvas.tsx`, `src/components/WakppuStage.tsx`

## 앱별 메모

- **05**: `openai` ^4.77.0 SDK를 쓰지만 `baseURL`이 Gemini의 OpenAI 호환 엔드포인트다. 키는 `GOOGLE_API_KEY`, 모델은 `GEMINI_MODEL`(기본 gemini-2.5-flash). 키가 없으면 mock 응답. 응답 톤은 `src/lib/prompts.ts`의 `SYSTEM_PROMPT` 한 곳에서 관리한다.
- **06**: 이미지 파일은 `public/cake_base.png`인데 README와 주석은 `cake-base.png`라고 쓴다. 코드(`CAKE_IMAGE_SRC`)는 밑줄 이름을 쓰니 동작은 맞다.
- **07, 08**: `framer-motion` ^12.38.0.
- **04**: README는 `cat-walk-blink.png`를 요구하지만 코드는 `cat-walk.png`, `cat-idle.png`, `cat-idle-blink.png`를 읽는다. 레포에 있는 것도 이 셋이다.
- **09**: vite 8.4.2, react 19.3.1, typescript 7.0.2, biome 2.6.10, vitest 5.1.2, three 0.187, R3F 9.8.2, zustand 5.1.0, wrangler 4.172.1. 스크립트 typecheck/lint/format/test/deploy가 다 있다. `pnpm deploy`는 pnpm 내장 명령이라 배포는 `pnpm run deploy`로 해야 한다.

## 겹치는 코드 (packages/로 뺄 후보)

| 하는 일 | 03 | 06 | 08 | 09 |
|---|---|---|---|---|
| AudioContext 지연 생성 + 사용자 제스처 후 resume | | `lib/useClapDetection.ts` | `lib/wakppu/sound.ts` | `client/audio/sound.ts` |
| 화이트 노이즈 버퍼 만들기 | | | `lib/wakppu/sound.ts` | `client/audio/sound.ts` |
| 마스터 게인 + 음소거 | `hooks/useRainSound.ts`(`<audio>`) | | `lib/wakppu/sound.ts` | `client/audio/sound.ts` |
| 캔버스 DPR 맞춤(최대 2) + 리사이즈 | `scene/RainCanvas.tsx` | `FlameCanvas.tsx`, `ConfettiLayer.tsx` | `WakppuCanvas.tsx` | |
| requestAnimationFrame 루프 + 정리 | `scene/RainCanvas.tsx` | `FlameCanvas.tsx`, `ConfettiLayer.tsx` | `WakppuCanvas.tsx` | |

→ `packages/audio`(컨텍스트, 노이즈, 마스터 게인), `packages/canvas`(DPR 캔버스, rAF 루프 훅)로 뺀다. 소리 합성이나 그리기 내용 자체는 앱마다 달라서 앱에 남긴다.

## 파일 크기

500줄 넘는 파일: `08-wakppu/src/lib/wakppu/sound.ts`(539줄), `09-snowball-village/src/client/ui/Hud.tsx`(516줄). 구조 검사 기준선(`scripts/arch-baseline.json`)에 넣어 두고, 이전하면서 나눈다.
