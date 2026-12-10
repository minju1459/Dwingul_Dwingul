<div align="center">

# 뒹굴뒹굴

<img src="docs/screens/cover.webp" alt="뒹굴뒹굴 프로젝트 모음" width="100%" />

```
아이디어 하나를 하루 이틀 안에 기획부터 배포까지. AI 에이전트와 함께 만드는 웹 프로젝트 모음입니다
```

![Next.js](https://img.shields.io/badge/Next.js_16.5-000000?style=flat&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19_+_Compiler-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript_strict-3178C6?style=flat&logo=typescript&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm_workspace-F69220?style=flat&logo=pnpm&logoColor=white)
![Turborepo](https://img.shields.io/badge/Turborepo-EF4444?style=flat&logo=turborepo&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-60A5FA?style=flat&logo=biome&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest_Browser_Mode-6E9F18?style=flat&logo=vitest&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude_Code_Harness-D97757?style=flat&logo=claude&logoColor=white)

</div>

<br />

## 🤖 CLAUDE CODE HARNESS

기획·디자인·개발을 Claude Code와 함께 진행합니다. 에이전트가 실수해도 사람이 매번 지적하지 않도록, 레포 자체에 가이드와 검사 장치를 넣었습니다.
OpenAI, Anthropic, Martin Fowler의 하네스 엔지니어링 글을 근거로 구성했고, 요소별 근거는 [docs/HARNESS.md](docs/HARNESS.md)에 정리했습니다.

| 구분 | 내용 | 위치 |
|---|---|---|
| **가이드** | 100줄 안팎의 지도 문서와 폴더별 규칙. 해당 경로를 수정할 때만 규칙이 붙습니다 | `AGENTS.md` · `.claude/rules/` |
| **센서** | 저장 시 자동 포맷, 턴 종료 전 타입체크·구조 검사. 실패하면 작업을 끝낼 수 없습니다. lockfile·`.env` 수정을 차단합니다 | `.claude/hooks/` · `.claude/settings.json` |
| **역할 분리** | 기획·디자인·QA·리뷰 에이전트는 읽고 판정만 합니다. 코드는 메인 세션 하나만 작성합니다 | `.claude/agents/` · `/feature` |
| **래칫** | 기존 구조 위반은 기준선으로 관리하고 줄어들기만 하게 합니다. 같은 실수가 반복되면 규칙을 하나 추가합니다 | `scripts/arch-baseline.json` · `/harness-ratchet` |

<br />

## 🎞️ PROJECTS

<table>
<tr>
<td align="center" width="33%" valign="top">
<a href="projects/01-starter/"><img src="docs/screens/01.webp" width="200" alt="모르는 편지" /></a>
<h3>01 · 모르는 편지</h3>
모르는 사람의 편지를 읽고<br/>내 편지를 써서<br/>다음 사람에게 넘기는 릴레이
<br/><br/><code>Next.js</code>
</td>
<td align="center" width="33%" valign="top">
<a href="projects/02-the-button/"><img src="docs/screens/02.webp" width="200" alt="안자는 사람" /></a>
<h3>02 · 안자는 사람</h3>
지금 깨어 있는 사람만<br/>누를 수 있는<br/>하나뿐인 빨간 버튼
<br/><br/><code>Next.js</code>
</td>
<td align="center" width="33%" valign="top">
<a href="projects/03-rainy-songs/"><img src="docs/screens/03.webp" width="200" alt="비 오는 날의 메모" /></a>
<h3>03 · 비 오는 날의 메모</h3>
빗방울을 잡으면<br/>비 오는 날 어울리는<br/>노래를 추천
<br/><br/><code>Next.js</code> <code>Canvas</code>
</td>
</tr>
<tr>
<td align="center" valign="top">
<a href="projects/04-desktop-cat/"><img src="docs/screens/04.webp" width="200" alt="나고먐미인데" /></a>
<h3>04 · 나고먐미인데</h3>
맥 바탕화면 위를 걷는 고양이.<br/>클릭은 아래 창으로<br/>그대로 통과
<br/><br/><code>Electron</code> <code>macOS</code>
</td>
<td align="center" valign="top">
<a href="projects/05-hogam-detector/"><img src="docs/screens/05.webp" width="200" alt="호감판독기" /></a>
<h3>05 · 호감판독기</h3>
상대의 행동을 입력하면<br/>AI가 호감도를<br/>진지하게 분석
<br/><br/><code>Next.js</code> <code>Gemini</code>
</td>
<td align="center" valign="top">
<a href="projects/06-birthday-cake/"><img src="docs/screens/06.webp" width="200" alt="생일 축하해" /></a>
<h3>06 · 생일 축하해</h3>
마이크로 박수를 인식해<br/>촛불을 하나씩 끄는<br/>생일 케이크
<br/><br/><code>Next.js</code> <code>Web Audio</code>
</td>
</tr>
<tr>
<td align="center" valign="top">
<a href="projects/07-hanroro/"><img src="docs/screens/07.webp" width="200" alt="한로로 Universe" /></a>
<h3>07 · 한로로 Universe</h3>
한로로의 노래 한 곡을<br/>짧은 픽셀 에피소드로<br/>재구성
<br/><br/><code>Next.js</code> <code>framer-motion</code>
</td>
<td align="center" valign="top">
<a href="projects/08-wakppu/"><img src="docs/screens/08.webp" width="200" alt="왁뿌" /></a>
<h3>08 · WAKPPU</h3>
누르면 부서지는<br/>ASMR 왁스 부수기.<br/>색 조합 커스텀
<br/><br/><code>Next.js</code> <code>Canvas 2D</code>
</td>
<td align="center" valign="top">
<a href="projects/09-snowball-village/"><img src="docs/screens/09.webp" width="200" alt="눈덩이 마을" /></a>
<h3>09 · 눈덩이 마을</h3>
친구들과 실시간으로<br/>눈사람을 쌓는<br/>3D 멀티플레이 겨울 섬
<br/><a href="https://snowball-village.minju1459.workers.dev">▶ 플레이</a>
<br/><br/><code>Three.js</code> <code>Durable Objects</code>
</td>
</tr>
</table>

<br />

## 🛠️ TECH STACK

- **Web** : Next.js 16.5 · React 19.3 + React Compiler 1.0 · Tailwind CSS v4
- **3D · Realtime** : Vite 8 · React Three Fiber · PartyServer (Cloudflare Durable Objects)
- **Desktop** : Electron 32 · TypeScript
- **Monorepo** : pnpm workspace + catalog (의존성 버전은 루트 한 곳에서 관리) · Turborepo
- **Quality** : TypeScript 7 strict · Biome 2 · Vitest 5 단위 테스트 + Browser Mode 스크린샷 비교

<br />

## 🗂️ STRUCTURE

```
📦 dwingul_dwingul
├─📂 projects/NN-이름        앱 9개 (번호는 만든 순서)
│  └─📂 src
│     ├─📂 app              라우트, 화면 조립
│     ├─📂 features         기능 단위 (ui · model · lib)
│     └─📂 shared           앱 내부 공용 코드
├─📂 packages
│  ├─📂 audio              AudioContext 잠금 해제 · 마스터 볼륨 · 노이즈 버퍼 (08, 09)
│  ├─📂 canvas             DPR 대응 · rAF 루프 (03, 06, 08)
│  ├─📂 biome-config       린트·포맷 규칙
│  └─📂 tsconfig           strict TS 설정
├─📂 docs                  설계 문서, 리팩토링 계획·진행 기록
└─📂 .claude               훅, 규칙, 스킬, 역할 에이전트
```

import 방향은 `app → features → shared` 한 방향으로 제한하고, `scripts/check-architecture.mjs`가 검사합니다.

<br />

## ✅ VERIFY

```bash
pnpm install
pnpm verify   # 구조 검사 · 문서 링크 · Biome → 전체 앱 typecheck · lint · test · build
```

- 화면은 Vitest Browser Mode로 실제 Chrome에서 렌더링한 뒤 기준 이미지와 비교합니다. 리팩토링 전후로 디자인이 바뀌지 않았는지 확인하는 용도입니다.
- Turborepo 캐시로 변경된 앱만 다시 검사합니다.
- 개별 실행은 각 앱 폴더에서 `pnpm dev`로 실행합니다.

리팩토링 계획과 앱별 진행 상태는 [docs/refactor/](docs/refactor/PLAN.md)에 기록합니다.

<br />

<div align="center">
<sub>© 2026 minju1459</sub>
</div>
