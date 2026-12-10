<div align="center">

# 뒹굴뒹굴

**심심할 때 하나씩 만드는 작은 웹 장난감들**

<img src="docs/screens/cover.webp" alt="뒹굴뒹굴 프로젝트 모음" width="100%" />

</div>

<br />

떠오른 아이디어를 하루 이틀 안에 기획하고, 그리고, 만들어서 띄워봐요.
쓸모보다는 **눌러보고 싶은 것**, 한 번 들어왔다가 괜히 오래 머무는 것을 만들어요.
기획·디자인·개발 모두 AI랑 같이 해요.

<br />

## 프로젝트

<table>
<tr>
<td align="center" width="33%" valign="top">
<a href="projects/01-starter/"><img src="docs/screens/01.webp" width="200" alt="모르는 편지" /></a>
<h3>01 · 모르는 편지</h3>
모르는 사람이 보낸 편지가 도착해요.<br/>읽고 나면 내 편지를 써서<br/>다음 사람에게 넘겨요.
<br/><br/><code>WEB</code> <code>Next.js</code>
</td>
<td align="center" width="33%" valign="top">
<a href="projects/02-the-button/"><img src="docs/screens/02.webp" width="200" alt="안자는 사람" /></a>
<h3>02 · 안자는 사람</h3>
세상에 하나뿐인 빨간 버튼.<br/>지금 깨어 있는 사람만<br/>누를 수 있어요.
<br/><br/><code>WEB</code> <code>Next.js</code>
</td>
<td align="center" width="33%" valign="top">
<a href="projects/03-rainy-songs/"><img src="docs/screens/03.webp" width="200" alt="비 오는 날의 메모" /></a>
<h3>03 · 비 오는 날의 메모</h3>
떨어지는 빗방울을 잡으면<br/>비 오는 날 듣기 좋은<br/>노래가 한 곡 나와요.
<br/><br/><code>WEB</code> <code>Next.js</code> <code>Canvas</code>
</td>
</tr>
<tr>
<td align="center" valign="top">
<a href="projects/04-desktop-cat/"><img src="docs/screens/04.webp" width="200" alt="나고먐미인데" /></a>
<h3>04 · 나고먐미인데</h3>
맥북 바탕화면 위를<br/>고양이가 산책해요.<br/>클릭은 그대로 통과돼요.
<br/><br/><code>macOS</code> <code>Electron</code>
</td>
<td align="center" valign="top">
<a href="projects/05-hogam-detector/"><img src="docs/screens/05.webp" width="200" alt="호감판독기" /></a>
<h3>05 · 호감판독기</h3>
걔가 한 행동을 적으면<br/>AI가 괜히 진지하게 분석해요.<br/>결과는 대체로 팩폭.
<br/><br/><code>WEB</code> <code>Next.js</code> <code>Gemini</code>
</td>
<td align="center" valign="top">
<a href="projects/06-birthday-cake/"><img src="docs/screens/06.webp" width="200" alt="생일 축하해" /></a>
<h3>06 · 생일 축하해</h3>
박수를 치면 촛불이<br/>하나씩 꺼져요.<br/>다 끄면 폭죽 펑.
<br/><br/><code>WEB</code> <code>Next.js</code> <code>Web Audio</code>
</td>
</tr>
<tr>
<td align="center" valign="top">
<a href="projects/07-hanroro/"><img src="docs/screens/07.webp" width="200" alt="한로로 Universe" /></a>
<h3>07 · 한로로 Universe</h3>
한로로 노래 한 곡을<br/>짧은 픽셀 에피소드로<br/>걸어 들어가 봐요.
<br/><br/><code>WEB</code> <code>Next.js</code> <code>framer-motion</code>
</td>
<td align="center" valign="top">
<a href="projects/08-wakppu/"><img src="docs/screens/08.webp" width="200" alt="왁뿌" /></a>
<h3>08 · WAKPPU</h3>
꾹 누르면 오도독 부서지는<br/>ASMR 왁뿌.<br/>색 조합도 직접 만들어요.
<br/><br/><code>WEB</code> <code>Next.js</code> <code>Canvas 2D</code>
</td>
<td align="center" valign="top">
<a href="projects/09-snowball-village/"><img src="docs/screens/09.webp" width="200" alt="눈덩이 마을" /></a>
<h3>09 · 눈덩이 마을</h3>
친구들이랑 실시간으로<br/>눈사람 쌓고 모닥불 앞에서<br/>불멍하는 겨울 섬.
<br/><a href="https://snowball-village.minju1459.workers.dev">▶ 놀러 가기</a>
<br/><br/><code>WEB</code> <code>Three.js</code> <code>멀티플레이</code>
</td>
</tr>
</table>

<br />

## 레포 구조

pnpm workspace + Turborepo 모노레포예요. 앱은 서로 모르고, 겹치는 코드만 `packages/`로 모아요.

```
projects/NN-이름/     앱 9개. 번호는 만든 순서
  └─ src/
     ├─ app/          화면 조립 (라우트)
     ├─ features/     기능 하나씩 (ui · model · lib)
     └─ shared/       앱 안에서 같이 쓰는 것
packages/
  ├─ audio/           AudioContext 잠금 해제 · 마스터 볼륨 · 노이즈 버퍼 (08, 09)
  ├─ canvas/          DPR 맞춤 · rAF 루프 (03, 06, 08)
  ├─ biome-config/    린트·포맷 규칙 한 벌
  └─ tsconfig/        strict TS 설정 한 벌
```

import는 `app → features → shared` 한 방향만 돼요. 문서로만 정하지 않고 `scripts/check-architecture.mjs`가 검사해요.

<br />

## 기술 스택

| | |
|---|---|
| 웹 앱 | Next.js 16.5 · React 19.3 + React Compiler 1.0 · Tailwind CSS v4 |
| 3D · 실시간 (09) | Vite 8 · React Three Fiber · PartyServer (Cloudflare Durable Objects) |
| 데스크톱 (04) | Electron 32 · TypeScript |
| 도구 | pnpm 10 catalog(버전은 루트 한 곳에서만) · Turborepo · Biome 2 · TypeScript 7 strict |
| 테스트 | Vitest 5 단위 테스트 + Browser Mode 스크린샷 비교 |

<br />

## 검증

```bash
pnpm install
pnpm verify   # 구조 검사 · 문서 링크 · Biome → 앱 전부 typecheck · lint · test · build
```

- 화면은 Vitest Browser Mode로 실제 Chrome에 그려 기준 이미지와 비교해요. 리팩토링하면서 디자인이 안 바뀌었다는 증거예요.
- Turborepo가 결과를 캐시해서, 바뀐 앱만 다시 돌아요.
- 앱 하나만 볼 때는 그 폴더에서 `pnpm dev`.

<br />

## Claude Code 하네스

AI와 같이 만들다 보니, AI가 실수해도 레포가 먼저 잡아 주게 만들었어요.
OpenAI, Anthropic, Martin Fowler 블로그의 하네스 엔지니어링 글을 근거로 짰고, 요소마다 근거는 [docs/HARNESS.md](docs/HARNESS.md)에 있어요.

| | 하는 일 | 어디에 |
|---|---|---|
| **가이드** | 짧은 지도(100줄 안팎)와 경로별 규칙. 필요한 폴더를 만질 때만 규칙이 붙어요 | `AGENTS.md` · `CLAUDE.md` · `.claude/rules/` |
| **센서** | 저장하면 포맷, 턴을 끝내기 전 타입체크·구조 검사. 실패하면 못 끝내요. lockfile·`.env`는 수정 차단 | `.claude/hooks/` · `.claude/settings.json` |
| **역할** | 기획 · 디자인 · QA · 리뷰 에이전트는 읽고 판정만 하고, 코드는 메인 세션 하나만 써요 | `.claude/agents/` · `/feature` |
| **래칫** | 기존 구조 위반은 기준선에 두고 줄어들기만 하게. 같은 실수가 반복되면 규칙을 하나 조여요 | `scripts/arch-baseline.json` · `/harness-ratchet` |

리팩토링 계획과 앱별 진행 상태는 [docs/refactor/](docs/refactor/PLAN.md)에 남겨요.

<br />

<div align="center">
<sub>다음엔 뭐 만들지 고민 중 · 2026</sub>
</div>
