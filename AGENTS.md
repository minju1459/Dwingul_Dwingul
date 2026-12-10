# 뒹굴뒹굴

작은 웹 장난감 9개를 모은 레포. 앱은 `projects/NN-이름/`에 하나씩 있다.
지금 pnpm 모노레포로 옮기는 중이라 앱마다 도구가 다르다. 어디까지 왔는지는 `docs/refactor/progress.json`을 본다.

## 명령어

루트 (pnpm 10, Node 22)

```bash
pnpm install
pnpm check      # 구조 검사 + 문서 링크 + Biome
pnpm verify     # check + 옮긴 앱 전부 typecheck·lint·test·build (Turborepo 캐시)
node scripts/check-architecture.mjs   # import 방향, 파일 500줄 상한만
```

옮긴 앱은 `pnpm-workspace.yaml`의 `packages`에 들어 있다. 앱 하나만 돌릴 때는 앱 폴더에서 `pnpm typecheck | lint | test | build`, 루트에서는 `pnpm --filter @dwingul/01-starter typecheck`.

옮긴 Next 앱의 `pnpm test`는 단위 테스트와 화면 스크린샷 비교를 같이 돈다. 스크린샷은 설치된 Chrome을 쓴다. 기준 이미지가 없으면 만들고 실패하니 이미지를 보고 다시 돌린다.

아직 옮기지 않은 Next 앱 (06~08, npm)

```bash
cd projects/06-birthday-cake
npm ci
npx tsc --noEmit
npm run lint
npm run build
```

09 눈덩이 마을 (pnpm)

```bash
cd projects/09-snowball-village
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm vitest run src/shared/rules.test.ts   # 테스트 파일 하나만
pnpm build
```

04 나고먐미인데 (pnpm, Electron)

```bash
cd projects/04-desktop-cat
pnpm typecheck
pnpm lint
pnpm build && timeout 8 xvfb-run -a pnpm exec electron . --no-sandbox   # 리눅스에서 창이 뜨는지만
```

진짜 실행 확인(투명 창, Dock 위치)은 macOS에서 `pnpm start`로 사람이 한다.

## 함정

- Next 16은 학습 데이터와 API가 다르다. 쓰기 전에 그 앱의 `node_modules/next/dist/docs/`를 본다.
- 06, 08에는 React Compiler 규칙 위반(렌더 중 ref 접근, effect 안 setState)이 있다. 목록은 `docs/refactor/AUDIT.md`. ESLint를 지우면 이 검사가 사라지니 이전할 때 먼저 고친다.
- 05는 `openai` SDK로 Gemini를 부른다. 키가 없으면 mock으로 답하는 게 정상이다. `.env.local`은 읽지 않는다.
- 03은 `public/sounds/rain.mp3`를 읽는데 파일이 레포에 없다. 고치기 전에 물어본다.
- 06 케이크 이미지는 `public/cake_base.png`(밑줄)다. 촛불 좌표 `src/features/cake/model/candleConfig.ts`가 이 이미지에 맞춰져 있다.
- 09 배포는 `pnpm run deploy`다. `pnpm deploy`는 pnpm 내장 명령이라 다른 일을 한다.
- 마이크(06)는 localhost나 HTTPS에서만 된다.

## 결정

- 패키지 매니저는 pnpm 하나. 앱을 옮기면서 `package-lock.json`을 지운다.
- 의존성 버전은 루트 `pnpm-workspace.yaml` catalog에서만 정한다. 앱에는 `catalog:`만 쓴다.
- 린트·포맷은 Biome. ESLint, Prettier 설정을 새로 만들지 않는다.
- 앱 `src/`는 app / features / shared 세 층. 방향은 `docs/ARCHITECTURE.md`, 검사는 `scripts/check-architecture.mjs`.
- 여러 앱에 겹치는 Web Audio·Canvas 코드는 `packages/audio`, `packages/canvas`로 뺀다.
- 04는 TS 전환까지만. 구조는 그대로 둔다.
- 앱의 동작, 디자인, 문구는 리팩토링하면서 바꾸지 않는다.

## 작업 방식

- 시작할 때 `git log --oneline -10`과 `docs/refactor/PLAN.md` 진행 기록을 본다.
- 탐색 → 계획 → 구현 → 검증. 끝났다고 하기 전에 위 명령어 출력을 보여준다.
- 한 번에 앱 하나. 한 커밋에 두 앱을 섞지 않는다.
- 커밋은 중간 크기로. 앱 하나 이전은 3개 안팎(도구·Compiler / 폴더 구조 / 테스트·문서), 레포 전체 작업은 주제 하나에 한 개.
- 커밋: `feat(NN-이름): 한 일`. 레포 전체에 걸친 변경은 `feat(root): ...`. 작성자 pmj1459.
- push, PR, 배포, 파일 삭제는 먼저 물어본다.
- README와 문서는 짧고 자연스러운 한국어로 쓴다.

## 더 읽을 것

- `docs/ARCHITECTURE.md`: 폴더 구조, import 방향, 공용 패키지
- `docs/refactor/PLAN.md`: 순서, 결정 기록, 진행 기록
- `docs/refactor/AUDIT.md`: 이전 전 상태와 기준선
- `docs/refactor/REFACTOR_PROMPT.md`: 앱 하나 옮길 때 쓰는 프롬프트
- `docs/HARNESS.md`: 훅·규칙·스킬이 왜 있는지
