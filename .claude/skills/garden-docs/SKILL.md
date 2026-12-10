---
name: garden-docs
description: 문서가 코드와 어긋났는지 찾아 고친다. 큰 리팩토링을 끝냈거나 "문서 정리해줘"라고 할 때 쓴다.
---

# 문서 정리

1. 링크 검사를 돌린다: `node scripts/check-docs.mjs`. 깨진 링크는 고치거나 문장째 지운다.
2. `AGENTS.md`의 명령어를 하나씩 실제로 돌려 본다. 안 되는 명령은 고치거나 지운다. 돌려 보지 않은 명령은 문서에 남기지 않는다.
3. `docs/refactor/progress.json`의 `true` 항목이 지금도 맞는지 앱 하나를 골라 확인한다.
4. `AGENTS.md`가 120줄을 넘으면 자세한 내용을 docs로 옮기고 링크만 남긴다.
5. `.claude/rules/`의 `paths:`가 실제 폴더와 맞는지 본다.
6. README와 문서는 짧고 자연스러운 한국어로. 과장, 이모지 나열, "~할 수 있습니다" 반복을 뺀다.
7. 커밋: `feat(root): 문서 정리`
