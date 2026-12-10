@AGENTS.md

## Claude Code

- 파일을 고치면 훅이 그 파일만 Biome로 포맷한다. 턴을 끝낼 때 훅이 바뀐 앱의 타입체크와 구조 검사를 돌리고, 실패하면 끝나지 않는다.
- lockfile, `scripts/arch-baseline.json`, `.claude/settings.json`, `.claude/hooks/`, `.env`는 훅이 수정을 막는다. 바꿔야 하면 사람에게 묻는다.
- 앱 종류별 규칙은 `.claude/rules/`에 있고, 그 경로를 만질 때만 붙는다.
- 스킬: `/refactor-app`(앱 하나 이전), `/new-project`(새 앱), `/harness-ratchet`(반복 실수 막기), `/garden-docs`(문서 정리), `/deploy-snowball`(09 배포, 직접 호출만).
- 앱 하나를 옮겼으면 커밋 전에 `reviewer` 서브에이전트로 버그·회귀를 확인한다.
- 작업 하나가 끝나면 `/clear`. 개인 메모는 `CLAUDE.local.md`(커밋 안 됨).
