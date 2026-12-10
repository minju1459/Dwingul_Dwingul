# 구조

이전이 끝났을 때의 모습이다. 지금 어디까지 왔는지는 [refactor/PLAN.md](refactor/PLAN.md)를 본다.

## 큰 그림

```
뒹굴뒹굴/
├─ projects/NN-이름/   앱 9개. 서로 import 하지 않는다
├─ packages/           앱들이 같이 쓰는 코드와 설정
├─ scripts/            구조·문서 검사 (node만으로 돈다)
├─ docs/               이 문서들
└─ .claude/            Claude Code 하네스
```

- pnpm workspace 하나에 앱과 패키지가 다 들어 있다. 의존성 버전은 루트 `pnpm-workspace.yaml`의 catalog 한 곳에서만 정한다(`catalogMode: strict`). 앱 `package.json`에는 `catalog:`만 쓴다.
- Turborepo가 `build`, `typecheck`, `lint`, `test`를 앱/패키지 단위로 캐시하고, 의존하는 패키지부터 돌린다.
- 린트와 포맷은 Biome 하나. 규칙은 `packages/biome-config`, 루트 `biome.json`이 그걸 불러오고 앱은 루트 설정을 그대로 쓴다. 아직 안 옮긴 앱은 루트 `biome.json`의 `files.includes`에서 빠져 있다.

## 의존 방향

```
projects/*  ──→  packages/*
   (앱)            (공용)
```

- 앱은 패키지를 쓸 수 있다. 패키지는 앱을 모른다.
- 앱끼리는 import 하지 않는다. 같은 코드가 두 앱에 생기면 패키지로 뺀다.
- 패키지는 진입점(`@dwingul/<이름>`)으로만 쓴다. `src/` 안쪽을 직접 가리키지 않는다.

## 앱 안의 층 (축소 FSD)

Next 앱은 `src/` 아래를 세 층으로 나눈다.

| 층 | 들어가는 것 | import 할 수 있는 곳 |
|---|---|---|
| `app/` | 라우트, layout, 페이지 조립 | features, shared |
| `features/<기능>/` | 화면 한 덩어리(ui, model, lib) | 자기 기능 안, shared |
| `shared/` | 기능을 모르는 ui, lib, hooks, 상수 | shared |

FSD의 pages, widgets, entities 층은 쓰지 않는다. 앱이 한 화면짜리 장난감이라 세 층이면 충분하다.

09는 Vite 앱이라 기존 `client / shared / worker` 나눔을 그대로 둔다. `shared`는 클라이언트와 Cloudflare 워커가 같이 쓰는 순수 로직이다.
04는 Electron `main / renderer` 두 파일 구조를 유지한다.

## 공용 패키지

| 패키지 | 내용 |
|---|---|
| `packages/tsconfig` | strict 기본 설정(`base.json`), Next용(`nextjs.json`) |
| `packages/biome-config` | 루트 biome.json이 쓰는 공용 규칙 |
| `packages/audio` | AudioContext 지연 생성과 unlock, 마스터 게인, 노이즈 버퍼 |
| `packages/canvas` | DPR 맞춤 캔버스, rAF 루프 훅 |

브라우저 객체는 인자로 받는다. 모듈 최상단에서 `window`를 만지지 않는다(Next 서버 렌더에서 터진다).

## 이 구조를 지키는 장치

말로만 정하지 않고 검사로 막는다.

- `node scripts/check-architecture.mjs`: 위 import 방향, 패키지 깊은 import, 500줄 넘는 파일을 잡는다. 이미 있던 위반은 `scripts/arch-baseline.json`에 있고 줄어들기만 한다.
- `node scripts/check-docs.mjs`: 문서의 상대 링크가 실제 파일을 가리키는지 본다.
- Claude Code에서는 턴이 끝날 때 Stop 훅이 타입체크와 구조 검사를 돌린다. 자세한 건 [HARNESS.md](HARNESS.md).
