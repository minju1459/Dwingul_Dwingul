#!/usr/bin/env bash
# PreToolUse(Edit|Write): 사람이 정하거나 도구가 만드는 파일은 에이전트가 직접 고치지 못하게 막는다.
# exit 2면 수정이 취소되고 stderr가 Claude에게 간다.
set -uo pipefail

file=$(jq -r '.tool_input.file_path // empty' 2>/dev/null)
[ -n "$file" ] || exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
rel="${file#"$root"/}"

block() {
  echo "$rel 은(는) 직접 고치지 않는다. $1" >&2
  exit 2
}

case "$rel" in
  pnpm-lock.yaml | */pnpm-lock.yaml | */package-lock.json)
    block "lockfile은 pnpm install이 만든다. package.json이나 pnpm-workspace.yaml catalog를 바꾸고 pnpm install을 돌려라." ;;
  scripts/arch-baseline.json)
    block "구조 위반 기준선은 사람만 줄인다. 위반을 기준선에 넣지 말고 코드를 고쳐라." ;;
  .claude/settings.json | .claude/hooks/*)
    block "하네스 설정은 사람에게 바꿔도 되는지 먼저 묻는다." ;;
  .env | */.env | .env.* | */.env.* | */.dev.vars)
    case "$rel" in *.env.example) exit 0 ;; esac
    block "비밀 값 파일이다. 필요한 키는 .env.example에 이름만 적어라." ;;
esac
exit 0
