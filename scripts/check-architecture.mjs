#!/usr/bin/env node
// 구조 검사. 의존성 없이 node만으로 돈다.
// 규칙을 어기면 고치는 방법까지 같이 출력한다(에이전트가 읽고 바로 고칠 수 있게).
// 이미 있던 위반은 scripts/arch-baseline.json에 적혀 있고, 새 위반만 실패로 친다.
// 기준선은 줄어들기만 한다. 고쳐진 항목이 남아 있으면 그것도 실패로 친다.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MAX_LINES = 500;
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "build", "out", ".turbo", ".wrangler", "coverage"]);
const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs)$/;

const FIX = {
  "shared-up":
    "shared는 위 층(features, app)을 모른다. 이 코드를 features/<기능>으로 옮기거나, 필요한 값을 인자나 props로 받게 바꿔라.",
  "feature-cross":
    "features끼리는 서로 import 하지 않는다. 같이 쓰는 부분은 shared로 내리고, 둘을 엮는 건 app 층에서 한다.",
  "feature-app": "features는 app 층을 import 하지 않는다. 라우트에서 필요한 값을 props로 내려받아라.",
  "package-escape": "packages/*는 자기 폴더 밖(앱 등)을 import 하지 않는다. 필요한 값은 함수 인자로 받아라.",
  "package-deep":
    "공용 패키지는 진입점으로만 쓴다. '@dwingul/<이름>/src/...' 대신 '@dwingul/<이름>'에서 import 하고, 필요하면 패키지 src/index.ts에 export를 추가해라.",
  "file-size": `파일이 ${MAX_LINES}줄을 넘었다. 역할별로 나눠라(예: 계산은 shared/lib, 그리기는 features/<기능>/ui).`,
};

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (CODE.test(name) && !name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

// 파일이 속한 단위(앱/패키지)와 층
function locate(abs) {
  const rel = relative(root, abs).split(sep);
  const [top, unit, ...rest] = rel;
  if (top !== "projects" && top !== "packages") return null;
  const unitRoot = join(root, top, unit);
  let layer = null;
  let feature = null;
  if (rest[0] === "src") {
    if (rest[1] === "app") layer = "app";
    else if (rest[1] === "features") {
      layer = "features";
      feature = rest[2];
    } else if (rest[1] === "shared") layer = "shared";
  }
  return { top, unit, unitRoot, layer, feature };
}

function resolveSpec(fromFile, spec, unitRoot) {
  if (spec.startsWith("@/")) return join(unitRoot, "src", spec.slice(2));
  if (spec.startsWith(".")) return resolve(dirname(fromFile), spec);
  return null;
}

const IMPORT_RE =
  /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;

const found = [];
const files = [...walk(join(root, "projects")), ...walk(join(root, "packages"))];

for (const file of files) {
  const src = readFileSync(file, "utf8");
  const relFile = relative(root, file).split(sep).join("/");
  const me = locate(file);
  if (!me) continue;

  const lines = src.split("\n").length;
  if (lines > MAX_LINES) found.push({ rule: "file-size", file: relFile, detail: `${lines}줄` });

  for (const m of src.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2] ?? m[3];
    if (/^@dwingul\/[^/]+\/src\//.test(spec)) {
      found.push({ rule: "package-deep", file: relFile, detail: spec });
      continue;
    }
    const target = resolveSpec(file, spec, me.unitRoot);
    if (!target) continue;

    if (me.top === "packages" && !target.startsWith(me.unitRoot + sep) && target !== me.unitRoot) {
      found.push({ rule: "package-escape", file: relFile, detail: spec });
      continue;
    }
    if (!me.layer) continue; // 아직 FSD로 옮기지 않은 폴더는 방향 검사를 하지 않는다
    const them = locate(target);
    if (!them || them.unitRoot !== me.unitRoot || !them.layer) continue;

    if (me.layer === "shared" && them.layer !== "shared") {
      found.push({ rule: "shared-up", file: relFile, detail: spec });
    } else if (me.layer === "features" && them.layer === "app") {
      found.push({ rule: "feature-app", file: relFile, detail: spec });
    } else if (me.layer === "features" && them.layer === "features" && them.feature !== me.feature) {
      found.push({ rule: "feature-cross", file: relFile, detail: spec });
    }
  }
}

const baselinePath = join(root, "scripts", "arch-baseline.json");
const baseline = new Set(existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, "utf8")).allowed : []);
const keyOf = (v) => `${v.rule} ${v.file}`;
const foundKeys = new Set(found.map(keyOf));

const fresh = found.filter((v) => !baseline.has(keyOf(v)));
const stale = [...baseline].filter((k) => !foundKeys.has(k));

if (fresh.length === 0 && stale.length === 0) process.exit(0); // 성공은 조용히

for (const v of fresh) {
  console.error(`✖ [${v.rule}] ${v.file} (${v.detail})\n  고치는 법: ${FIX[v.rule]}`);
}
for (const k of stale) {
  console.error(
    `✖ [baseline] '${k}'는 이미 고쳐졌다.\n  고치는 법: scripts/arch-baseline.json에서 이 줄을 지워라. 기준선은 줄어들기만 한다(사람이 지운다).`,
  );
}
console.error(`\n구조 검사 실패: 새 위반 ${fresh.length}건, 지울 기준선 ${stale.length}건`);
process.exit(1);
