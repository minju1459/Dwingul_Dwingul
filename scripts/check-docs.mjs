#!/usr/bin/env node
// 문서 검사. 마크다운의 상대 링크와 CLAUDE.md의 @import가 실제 파일을 가리키는지 본다.
// 문서가 코드와 어긋나는 걸(doc rot) 기계적으로 잡기 위한 센서다.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", ".git", ".next", "dist", ".turbo", ".wrangler"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith(".md")) out.push(p);
  }
  return out;
}

const problems = [];
for (const file of walk(root)) {
  const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, ""); // 코드 블록 안은 무시
  const rel = relative(root, file);
  const targets = [];
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) targets.push(m[1]);
  for (const m of text.matchAll(/(?:src|href)="([^"]+)"/g)) targets.push(m[1]);
  if (/CLAUDE(\.local)?\.md$/.test(file)) {
    for (const m of text.matchAll(/^@(\S+)/gm)) targets.push(m[1]);
  }
  for (const raw of targets) {
    if (/^(https?:|mailto:|#)/.test(raw)) continue;
    const clean = decodeURI(raw.split("#")[0]);
    if (!clean) continue;
    const abs = clean.startsWith("/") ? join(root, clean) : resolve(dirname(file), clean);
    if (!existsSync(abs)) problems.push(`✖ ${rel}: '${raw}' 가 없다`);
  }
}

if (problems.length === 0) process.exit(0);
console.error(problems.join("\n"));
console.error(`\n문서 링크 ${problems.length}건이 깨졌다. 파일을 옮겼다면 링크를 고치고, 지웠다면 문장도 같이 지워라.`);
process.exit(1);
