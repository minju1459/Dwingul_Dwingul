#!/usr/bin/env bash
# PostToolUse(Edit|Write): 방금 고친 파일 하나만 Biome로 포맷한다.
# Biome가 아직 설치되지 않은 앱이면 조용히 넘어간다. 이 훅은 절대 작업을 막지 않는다.
set -uo pipefail

file=$(jq -r '.tool_input.file_path // empty' 2>/dev/null)
[ -n "$file" ] && [ -f "$file" ] || exit 0

case "$file" in
  *.ts | *.tsx | *.mts | *.cts | *.js | *.jsx | *.mjs | *.cjs | *.json | *.jsonc | *.css) ;;
  *) exit 0 ;;
esac

# 파일 위치에서 위로 올라가며 가장 가까운 biome 실행 파일을 찾는다.
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
dir=$(dirname "$file")
biome=""
while :; do
  if [ -x "$dir/node_modules/.bin/biome" ]; then
    biome="$dir/node_modules/.bin/biome"
    break
  fi
  [ "$dir" = "$root" ] || [ "$dir" = "/" ] && break
  dir=$(dirname "$dir")
done
[ -n "$biome" ] || exit 0

(cd "$dir" && "$biome" format --write --no-errors-on-unmatched "$file" >/dev/null 2>&1) || true
exit 0
