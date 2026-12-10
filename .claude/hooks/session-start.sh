#!/usr/bin/env bash
# SessionStart: 새 세션이 "지금 어디까지 왔는지"부터 알고 시작하게 한다.
# 출력은 그대로 Claude 컨텍스트에 들어간다. 짧게 유지한다.
set -uo pipefail
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$root" || exit 0

echo "브랜치: $(git branch --show-current 2>/dev/null)"
echo "최근 커밋:"
git log --oneline -5 2>/dev/null | sed 's/^/  /'
changes=$(git status --short 2>/dev/null | wc -l | tr -d ' ')
[ "$changes" != "0" ] && echo "커밋 안 된 변경: ${changes}개"

progress="docs/refactor/progress.json"
if [ -f "$progress" ]; then
  next=$(jq -r '[.apps[] | select([.checks[]] | all | not)][0] | "\(.id) (남은 항목: \([.checks | to_entries[] | select(.value | not) | .key] | join(", ")))"' "$progress" 2>/dev/null)
  [ -n "$next" ] && [ "$next" != "null" ] && echo "리팩토링 다음 차례: $next. 자세한 건 docs/refactor/PLAN.md"
fi
exit 0
