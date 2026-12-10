---
name: refactor-app
description: projects/NN-* 앱 하나를 pnpm 모노레포 스택(catalog, Biome, Vitest, 축소 FSD, React Compiler)으로 옮긴다. "01 옮겨줘", "다음 앱 리팩토링" 같은 요청에 쓴다.
argument-hint: "[NN-이름]"
---

# 앱 하나 이전하기

대상: `projects/$ARGUMENTS` (비어 있으면 `docs/refactor/progress.json`에서 아직 다 안 끝난 첫 앱)

1. `docs/refactor/REFACTOR_PROMPT.md`를 읽고 그 순서를 따른다.
2. 코드를 고치기 전에 프롬프트의 "완료 기준"을 이 앱에 맞게 정리해서 사람에게 보여준다.
3. 한 번에 이 앱 하나만 고친다.
4. 검증 명령 결과를 그대로 보여준다. 실패를 "거의 통과"로 요약하지 않는다.
5. `reviewer` 서브에이전트에 diff와 완료 기준을 넘긴다. 찾은 버그가 있으면 고치고 다시 검증한다.
6. `progress.json`, `PLAN.md`를 갱신하고 커밋한다. push는 하지 않는다.
