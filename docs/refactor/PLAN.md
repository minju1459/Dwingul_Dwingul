# 리팩토링 계획

목표: 앱 9개를 pnpm 모노레포 하나로 모으고, 같은 도구(Biome, Vitest, TypeScript strict)로 검사되게 만든다. 앱의 동작과 디자인은 바꾸지 않는다.

앱별 통과 여부는 [progress.json](progress.json)이 기준이다. 항목은 명령을 실제로 돌려 통과한 뒤에만 `true`로 바꾼다.

## 순서

1. 하네스 (CLAUDE.md, AGENTS.md, docs/, .claude/, scripts/)
2. 루트 workspace: `pnpm-workspace.yaml`(catalog strict), `turbo.json`, 루트 `biome.json`, `packages/tsconfig`, `packages/biome-config`
3. 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09, 앱 하나씩
   - 03, 06, 08을 옮길 때 `packages/canvas`, `packages/audio`를 만들고 채운다
   - 09는 마지막. 배포 중이라 배포는 사람에게 묻는다
4. 루트 README와 앱 README 정리

## 앱 하나의 완료 기준

[REFACTOR_PROMPT.md](REFACTOR_PROMPT.md)의 "완료 기준"과 같다. 요약하면 앱 폴더에서 `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`가 통과하고, `node scripts/check-architecture.mjs`가 통과하고, reviewer가 버그를 못 찾은 상태.

## 체크리스트

- [x] 1. 하네스
- [x] 2. 루트 workspace
- [x] 3-01 모르는 편지
- [x] 3-02 안자는 사람
- [x] 3-03 비 오는 날의 메모 (+ packages/canvas)
- [x] 3-04 나고먐미인데 (TS 전환만)
- [x] 3-05 호감판독기
- [x] 3-06 생일 축하해 (packages/canvas 사용)
- [x] 3-07 한로로 Universe
- [x] 3-08 WAKPPU (+ packages/audio, canvas 사용)
- [x] 3-09 눈덩이 마을 (packages/audio 사용, catalog 편입)
- [ ] 4. README 정리

## 결정 기록

| 날짜 | 결정 | 이유 |
|---|---|---|
| 2026-12-10 | Vitest는 4가 아니라 5.1.2 | 09가 이미 5를 쓰고, 지금 최신이 5다 |
| 2026-12-10 | Next는 16.5.1 | 16.5.x 중 최신 |
| 2026-12-10 | ESLint를 지우면 React Compiler 규칙 검사도 사라진다. Compiler를 켜기 전에 기준선의 위반을 먼저 고친다 | Biome에는 react-hooks v7 Compiler 규칙이 없다 |
| 2026-12-10 | 앱은 옮길 때마다 workspace `packages`에 넣고, 루트 biome.json 제외 목록에서 뺀다 | 안 옮긴 npm 앱이 같이 설치·검사되지 않게 |
| 2026-12-10 | 전역 CSS는 `src/shared/styles/globals.css`. 브라우저 테스트가 app 층을 import 하지 않게 | 구조 검사가 잡았다 |
| 2026-12-10 | Biome는 마크다운을 포맷하지 않는다(`!**/*.md`) | 한글 표 정렬이 깨진다 |
| 2026-12-10 | FSD는 app / features / shared 세 층만 | 한 화면짜리 앱이라 층이 더 있으면 빈 폴더만 늘어난다 |
| 2026-12-10 | 04는 TS 전환과 타입체크까지만 | macOS 전용이라 여기서 실행 확인을 못 한다 |
| 2026-12-10 | `packages/audio`는 06이 아니라 08에서 만든다 | 06은 마이크 분석용 AudioContext만 쓴다. unlock·마스터 게인·노이즈 버퍼가 실제로 겹치는 건 08과 09다 |

## 진행 기록

새 세션은 이 표와 `git log --oneline -10`부터 본다. 한 줄씩 위에 추가한다.

| 날짜 | 한 일 | 다음 |
|---|---|---|
| 2026-12-12 | README 말투를 습니다체로 통일. main에 커밋을 하나씩 push하다 Vercel Hobby 하루 배포 한도(100)에 걸림. 앞으로 push는 모아서 한 번에 | Vercel 배포 확인 |
| 2026-12-10 | 루트 README를 구조·스택·검증·하네스 중심으로 다시 씀. 앱별 실행 표는 빼고 `pnpm verify` 한 줄로. 02 스크린샷이 Google Fonts 로딩에 따라 흔들려 테스트에서 글꼴 고정 | 남은 기준선(09 Hud.tsx) 정리 여부 |
| 2026-12-10 | 09 이전. 앱 lockfile·biome.json을 없애고 의존성을 catalog로. 효과음 엔진은 `@dwingul/audio`. 타이틀 화면 스크린샷 테스트 추가. `wrangler deploy --dry-run`까지만 확인, 실제 배포는 안 함 | 루트 README |
| 2026-12-10 | 08 이전. `packages/audio`를 만들고 sound.ts를 네 파일로 나눠 기준선 항목을 지움(사용자 승인). 렌더 중 ref 쓰기는 effect로, 부순 횟수는 `useSyncExternalStore`로. 브라우저로 누르기→완파→카운트 증가 확인 | 09 이전 |
| 2026-12-10 | 07 이전. framer-motion 15로 올리고 브라우저로 엔딩까지 재생 확인. Biome 포맷 후 500줄을 넘어 배경 조각을 분리. 안 쓰는 다음 에피소드 코드는 `features/song-world`에 남김 | 08 이전 |
| 2026-12-10 | 06 이전. 렌더 중 ref 쓰기(phaseRef)를 없앰. 촛불·색종이 캔버스는 `packages/canvas`. 브라우저 테스트에서 next/image가 `process.env`를 읽어서 browser 프로젝트에만 `define` | 07 이전 |
| 2026-12-10 | 05 이전. effect 안 setState를 `useSyncExternalStore`로. openai SDK 7로 올림(키 없는 mock 경로만 확인, 실제 Gemini 호출은 못 돌림). Compiler 규칙은 임시 ESLint(react-hooks)로 0건 확인 | 06 이전 |
| 2026-12-10 | 04 TS 전환. renderer는 일반 스크립트로 나오게 `moduleDetection: auto`(TS 7 기본값이면 `exports`가 붙어 멈춘다). 리눅스 xvfb에서 고양이가 걷는 것까지 확인 | 05 이전 |
| 2026-12-10 | 03 이전. 빗방울 캔버스의 DPR 맞춤·rAF 루프를 `packages/canvas`로 뺌. 곡 섞기는 `drawNextSong`으로 떼어 단위 테스트 | 04 이전 |
| 2026-12-10 | 02 이전. effect 안 setState는 훅 콜백(useEffectEvent)과 카운터로 바꿈. 안 쓰던 Stars.tsx 삭제(사용자 승인) | 03 이전 |
| 2026-12-10 | 01 이전. 스크린샷 테스트는 설치된 Chrome(`channel: "chrome"`)으로 돈다. 컨테이너에서 Playwright 브라우저 다운로드가 막혀 있었다 | 02 이전 |
| 2026-12-10 | 루트 workspace(catalog strict, Turborepo, Biome 공유 설정, tsconfig 패키지) | 01 이전 |
| 2026-12-10 | 하네스 작성, 기준선 측정([AUDIT.md](AUDIT.md)) | 루트 workspace |
