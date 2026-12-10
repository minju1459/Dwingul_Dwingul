# 하네스

이 레포에서 Claude Code(와 다른 코딩 에이전트)가 일하는 환경을 어떻게 짰는지 적는다.
하네스는 두 가지로 나뉜다. 에이전트가 움직이기 전에 방향을 잡아 주는 **가이드**와, 움직인 뒤 결과를 확인해서 되돌려 주는 **센서**다.

## 구성과 근거

| 요소 | 종류 | 파일 | 근거 |
|---|---|---|---|
| 짧은 지도 | 가이드 | [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md) | 큰 설명서 대신 100줄 안팎 목차, 자세한 건 docs로 (OpenAI ①). 코드로 알 수 없는 것만: 명령어, 함정, 레포에 없는 결정 (Anthropic ③). 줄마다 실제로 틀렸던 일이 있어야 한다 (Osmani ⑤) |
| 다른 도구 호환 | 가이드 | AGENTS.md를 CLAUDE.md가 `@AGENTS.md`로 불러옴 | Codex 등은 AGENTS.md를 읽는다 (OpenAI ①, Anthropic ④) |
| 개인 설정 분리 | 가이드 | `CLAUDE.local.md`, `.claude/settings.local.json` (gitignore) | Anthropic ③ |
| docs가 기록 시스템 | 가이드 | [docs/](README.md) | 레포 밖 지식은 에이전트에게 없는 것과 같다. 진입점은 작게, 필요할 때 따라 들어가게 (OpenAI ①) |
| 실행 계획을 레포에 | 가이드 | [refactor/PLAN.md](refactor/PLAN.md) 결정·진행 기록 | 계획, 결정 기록, 기술 부채를 코드와 같이 버전 관리 (OpenAI ①) |
| JSON 진행표 | 가이드 | [refactor/progress.json](refactor/progress.json) | 기능 목록을 JSON으로 두고 통과 여부만 바꾸게 하면 마크다운보다 덜 망가뜨린다. 한 번에 하나씩 (Anthropic ⑥) |
| 세션 시작 요약 | 가이드 | `.claude/hooks/session-start.sh` (SessionStart) | 새 세션은 git log와 진행 파일로 현재 위치부터 파악한다 (Anthropic ⑥) |
| 경로별 규칙 | 가이드 | `.claude/rules/*.md` (`paths:`) | 특정 폴더에만 필요한 규칙은 그 폴더를 만질 때만 로드 (Anthropic ③) |
| 반복 절차는 스킬 | 가이드 | `.claude/skills/*/SKILL.md` | 팀 절차는 스킬로. 평소엔 이름·설명만 보이고 필요할 때 본문을 읽는다. 부작용 있는 건 `disable-model-invocation: true` (Anthropic ③) |
| 완료 기준 먼저 합의 | 가이드 | [refactor/REFACTOR_PROMPT.md](refactor/REFACTOR_PROMPT.md) 1번 | 만드는 쪽과 평가하는 쪽이 "끝"을 먼저 정한다(sprint contract) (Anthropic ⑦, Osmani ⑤) |
| 탐색 → 계획 → 구현 → 검증 | 가이드 | AGENTS.md "작업 방식" | Anthropic ③ |
| 비밀 파일 차단 | 센서(결정론) | `.claude/settings.json` `permissions.deny` | 예외 없는 규칙은 CLAUDE.md가 아니라 deny/훅으로. deny는 모든 권한 모드에서 적용 (Anthropic ③) |
| push·배포는 묻기 | 센서(결정론) | `permissions.ask` | Anthropic ③, Osmani ⑤ |
| 보호 파일 수정 차단 | 센서(결정론) | `.claude/hooks/protect.sh` (PreToolUse) | lockfile, 기준선, 하네스 설정, .env. 보호 폴더는 PreToolUse 훅으로 (Anthropic ③) |
| 저장 즉시 포맷 | 센서(결정론) | `.claude/hooks/format.sh` (PostToolUse) | 포맷은 모델이 기억할 일이 아니다 (Anthropic ③). 성공은 조용히 (Osmani ⑤) |
| 끝내기 전 타입체크·구조 검사 | 센서(결정론) | `.claude/hooks/stop-check.sh` (Stop, exit 2) | 검사가 통과해야 끝낼 수 있다. 에러는 stderr로 되돌려 스스로 고치게 (Anthropic ③, Osmani ⑤ back-pressure). 연속 3번 막으면 풀어 준다. Claude Code 자체 상한은 8번 |
| 구조 검사 | 센서(결정론) | `scripts/check-architecture.mjs` | 층과 의존 방향을 문서가 아니라 검사로 강제. 에러 메시지에 고치는 법을 같이 (OpenAI ①). 구조 적합성 검사(fitness function) (Böckeler ②) |
| 줄어들기만 하는 기준선 | 센서(결정론) | `scripts/arch-baseline.json` | 기존 위반은 허용하되 새 위반은 막고, 고친 건 기준선에서 빠져야 통과. 래칫 (Osmani ⑤) |
| 파일 크기 상한 | 센서(결정론) | 구조 검사 `file-size` (500줄) | OpenAI ① |
| 문서 링크 검사 | 센서(결정론) | `scripts/check-docs.mjs` | 오래된 문서를 기계적으로 찾는다(doc gardening) (OpenAI ①) |
| 시각 회귀 테스트 | 센서(결정론) | 앱마다 Vitest Browser Mode `toMatchScreenshot` (이전하면서 추가) | 행동 검사는 하네스에서 가장 어려운 부분. 화면을 직접 보게 한다 (Böckeler ②, Anthropic ⑥ 브라우저 E2E) |
| 읽기 전용 리뷰어 | 센서(추론) | `.claude/agents/reviewer.md` (`tools: Read, Grep, Glob`) | 만든 쪽과 평가하는 쪽을 나눈다. 자기 평가는 후하다 (Anthropic ⑦, Osmani ⑤). 도구 제한은 설정으로 강제 (Anthropic ③) |
| 실수 → 규칙 | 운영 | 스킬 `harness-ratchet` | 같은 실수가 반복되면 가이드나 센서를 하나 조인다 (Böckeler ② steering loop, Osmani ⑤ "Ratchet; don't brainstorm") |
| 문서 정리 | 운영 | 스킬 `garden-docs` | 주기적으로 오래된 문서를 찾아 고친다 (OpenAI ①) |

## 일부러 안 한 것

- **IMPORTANT, 대문자 강조**: 요즘 모델은 평범한 문장을 따른다. 강조를 쌓으면 규칙을 과하게 적용한다. 꼭 지켜야 하면 훅으로 옮긴다 (Anthropic ③).
- **CLAUDE.md에 폴더 트리, 일반론**: Claude가 레포를 직접 읽는다 (Anthropic ③).
- **"끝까지 해", "대충 하지 마" 같은 문장**: 과한 작업을 부른다. 대신 통과해야 할 검사를 준다 (Anthropic ③).
- **샌드박스, 관리형 설정**: 혼자 쓰는 개인 레포라 deny 규칙과 훅으로 충분하다. 필요하면 세션에서 `/sandbox`.
- **훅 남발**: 강제 장치는 적게 둔다. 취향 문제(이름 짓기, export 방식)는 모델이 판단하게 둔다 (Anthropic ③).

## 조이고 푸는 법

각 장치는 "모델이 혼자서는 이걸 못 한다"는 가정을 담고 있다 (Osmani ⑤). 그래서

- 같은 실수를 두 번 보면 가이드(문서·규칙)를 먼저 고치고, 그래도 반복되면 센서(훅·검사)로 올린다.
- 반대로 한동안 한 번도 안 걸리는 장치는 지워 본다. 하나씩 빼 보고 결과가 그대로면 필요 없던 것이다 (Anthropic ⑦).

## 출처

1. OpenAI, [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/)
2. Birgitta Böckeler, [Harness engineering for coding agent users](https://martinfowler.com/articles/harness-engineering.html) (martinfowler.com)
3. Anthropic, [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices)
4. Anthropic, [How Claude remembers your project](https://code.claude.com/docs/en/memory) (AGENTS.md, rules)
5. Addy Osmani, [Agent harness engineering](https://www.oreilly.com/radar/agent-harness-engineering/) (O'Reilly Radar)
6. Anthropic, [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
7. Anthropic, [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)
