#!/usr/bin/env bash
# Stop: 이번에 바뀐 앱/패키지만 타입체크하고, 구조 검사(scripts/check-architecture.mjs)를 돌린다.
# 실패하면 exit 2로 Claude가 턴을 끝내지 못하게 하고 에러를 넘긴다.
# 같은 세션에서 연속 3번 막혔으면 무한 루프를 피하려고 그냥 통과시킨다.
set -uo pipefail

input=$(cat)
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
session=$(jq -r '.session_id // "local"' <<<"$input" 2>/dev/null || echo local)
counter="${TMPDIR:-/tmp}/dwingul-stop-${session}"
max_blocks=3

cd "$root" || exit 0

# 바뀐 TS 파일이 속한 projects/NN-* 또는 packages/* 디렉터리
targets=$(git status --porcelain --untracked-files=all 2>/dev/null |
  awk '{print $NF}' |
  grep -E '\.(ts|tsx|mts|cts)$' |
  grep -oE '^(projects|packages)/[^/]+' |
  sort -u)

if [ -z "$targets" ]; then
  rm -f "$counter"
  exit 0
fi

report=""
for dir in $targets; do
  [ -f "$dir/package.json" ] || continue
  [ -d "$dir/node_modules" ] || continue # 아직 설치 전이면 검사할 수 없다
  if jq -e '.scripts.typecheck' "$dir/package.json" >/dev/null 2>&1; then
    out=$(cd "$dir" && npm run -s typecheck 2>&1)
  else
    out=$(cd "$dir" && npx --no-install tsc --noEmit 2>&1)
  fi
  if [ $? -ne 0 ]; then
    report+=$'\n'"[$dir] 타입체크 실패"$'\n'"$(tail -n 40 <<<"$out")"$'\n'
  fi
done

if ! arch=$(node scripts/check-architecture.mjs 2>&1); then
  report+=$'\n'"[구조 검사]"$'\n'"$(tail -n 40 <<<"$arch")"$'\n'
fi

if [ -z "$report" ]; then
  rm -f "$counter"
  exit 0
fi

count=$(($(cat "$counter" 2>/dev/null || echo 0) + 1))
if [ "$count" -gt "$max_blocks" ]; then
  rm -f "$counter"
  echo "검사가 ${max_blocks}번 연속 실패해서 더 막지 않는다. 사람에게 상황을 알려라.${report}" >&2
  exit 0
fi
echo "$count" >"$counter"
echo "아래 에러를 고친 뒤에 끝내라 (${count}/${max_blocks}).${report}" >&2
exit 2
