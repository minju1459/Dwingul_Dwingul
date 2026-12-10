// 입춘 에피소드의 픽셀 배경 조각들(나무, 꽃, 구름, 바람, 반짝이)과 배치.

// ─── 픽셀 나무 ─────────────────────────────────────────────────────────────
const TREE_ROWS = [
  "  LLL  ",
  " LLLLL ",
  "LLLLLLL",
  " LLLLL ",
  "LLLLLLL",
  " LLLLL ",
  "  LLL  ",
  "   T   ",
  "   T   ",
  "   T   ",
  "   T   ",
];

export function PixelTree({
  p = 4,
  light = "#4ade80",
  dark = "#15803d",
}: {
  p?: number;
  light?: string;
  dark?: string;
}) {
  const W = 7 * p;
  const H = TREE_ROWS.length * p;
  return (
    <svg aria-hidden="true" width={W} height={H} style={{ imageRendering: "pixelated", display: "block" }}>
      {TREE_ROWS.map((row, y) =>
        row.split("").map((c, x) => {
          if (c === "L") {
            const fill = y <= 2 ? light : y <= 5 ? dark : light;
            return <rect key={`${x}-${y}`} x={x * p} y={y * p} width={p} height={p} fill={fill} />;
          }
          if (c === "T") return <rect key={`${x}-${y}`} x={x * p} y={y * p} width={p} height={p} fill="#78350f" />;
          return null;
        }),
      )}
    </svg>
  );
}

// ─── 풀꽃 (아스팔트 위 작은 꽃) ─────────────────────────────────────────────
export function SmallFlower({ p = 5 }: { p?: number }) {
  const rows = [" Y ", "YCY", " Y ", " G ", " G "];
  return (
    <svg aria-hidden="true" width={3 * p} height={5 * p} style={{ imageRendering: "pixelated", display: "block" }}>
      {rows.map((row, y) =>
        row.split("").map((c, x) => {
          const fill = c === "Y" ? "#fde68a" : c === "C" ? "#fbbf24" : c === "G" ? "#4ade80" : null;
          return fill ? <rect key={`${x}-${y}`} x={x * p} y={y * p} width={p} height={p} fill={fill} /> : null;
        }),
      )}
    </svg>
  );
}

// ─── 파란 최종 꽃 ─────────────────────────────────────────────────────────
const BLUE_ROWS = ["   B   ", "  BBB  ", " BBBBB ", "BBBBBBB", " BBBBB ", "  BCB  ", "   G   ", "   G   ", "  GGG  "];

export function BlueFinalFlower({
  glowRef,
  onReady,
}: {
  glowRef: React.RefObject<HTMLDivElement | null>;
  onReady?: () => void;
}) {
  const p = 6;
  const W = 7 * p,
    H = BLUE_ROWS.length * p;
  return (
    <div ref={glowRef} style={{ cursor: "pointer" }} onClick={onReady}>
      <svg aria-hidden="true" width={W} height={H} style={{ imageRendering: "pixelated", display: "block" }}>
        {BLUE_ROWS.map((row, y) =>
          row.split("").map((c, x) => {
            const fill =
              c === "B"
                ? y < 2
                  ? "#bfdbfe"
                  : y < 5
                    ? "#60a5fa"
                    : "#2563eb"
                : c === "C"
                  ? "#fde68a"
                  : c === "G"
                    ? "#4ade80"
                    : null;
            return fill ? <rect key={`${x}-${y}`} x={x * p} y={y * p} width={p} height={p} fill={fill} /> : null;
          }),
        )}
      </svg>
    </div>
  );
}

// ─── 봄 구간 나무 배치 ─────────────────────────────────────────────────────
export const TREES = [
  { x: 820, p: 5, light: "#4ade80", dark: "#16a34a" },
  { x: 970, p: 4, light: "#86efac", dark: "#22c55e" },
  { x: 1130, p: 6, light: "#22c55e", dark: "#15803d" },
  { x: 1290, p: 4, light: "#4ade80", dark: "#16a34a" },
  { x: 1450, p: 5, light: "#86efac", dark: "#22c55e" },
  { x: 1600, p: 4, light: "#22c55e", dark: "#15803d" },
  { x: 1760, p: 6, light: "#4ade80", dark: "#16a34a" },
  { x: 1910, p: 4, light: "#86efac", dark: "#22c55e" },
  { x: 2060, p: 5, light: "#22c55e", dark: "#15803d" },
  { x: 2180, p: 4, light: "#4ade80", dark: "#16a34a" },
];

// ─── 봄 구간 작은 꽃 배치 ─────────────────────────────────────────────────
export const SFWRS = [
  { x: 840, c: "#f9a8d4" },
  { x: 980, c: "#fde68a" },
  { x: 1120, c: "#ddd6fe" },
  { x: 1270, c: "#f9a8d4" },
  { x: 1420, c: "#86efac" },
  { x: 1570, c: "#fde68a" },
  { x: 1720, c: "#fca5a5" },
  { x: 1870, c: "#ddd6fe" },
  { x: 2020, c: "#f9a8d4" },
  { x: 2140, c: "#fde68a" },
  { x: 2200, c: "#93c5fd" },
];

// ─── 바람 줄무늬 ──────────────────────────────────────────────────────────
export function WindLines() {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 6, pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: 10 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: `${6 + i * 9}%`,
            right: 0,
            width: 60 + (i % 3) * 45,
            height: 1.5,
            background: `rgba(255,255,255,${0.12 + (i % 4) * 0.05})`,
            animation: `windLine ${0.48 + (i % 4) * 0.13}s linear infinite`,
            animationDelay: `${i * 0.09}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── 반짝이 ───────────────────────────────────────────────────────────────
export function SparkleLayer() {
  const list = Array.from({ length: 20 }, (_, i) => ({
    left: `${(i * 47 + 3) % 100}%`,
    top: `${(i * 29 + 7) % 88}%`,
    size: 4 + (i % 3) * 2,
    color: ["#fde68a", "#f9a8d4", "#93c5fd", "#86efac", "#ddd6fe"][i % 5],
    dur: 0.7 + (i % 4) * 0.2,
    del: i * 0.11,
  }));
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 6, pointerEvents: "none" }}>
      {list.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            borderRadius: "50%",
            background: s.color,
            boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
            animation: `sparklePop ${s.dur}s ease-in-out infinite`,
            animationDelay: `${s.del}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── 픽셀 구름 ────────────────────────────────────────────────────────────
const CLOUDS = [
  { top: 5, spd: 24, w: 90, del: 0 },
  { top: 13, spd: 38, w: 65, del: 11 },
  { top: 8, spd: 28, w: 115, del: 19 },
  { top: 19, spd: 45, w: 55, del: 7 },
];

function PixelCloud({ w }: { w: number }) {
  const P = 5,
    cols = Math.floor(w / P),
    rows = 3;
  return (
    <svg aria-hidden="true" width={cols * P} height={rows * P} style={{ imageRendering: "pixelated" }}>
      {Array.from({ length: rows }, (_, y) =>
        Array.from({ length: cols }, (_, x) => {
          const show = y === 0 ? x > 1 && x < cols - 2 : true;
          return show ? (
            <rect key={`${x}-${y}`} x={x * P} y={y * P} width={P} height={P} fill="rgba(255,255,255,0.82)" />
          ) : null;
        }),
      )}
    </svg>
  );
}

export function PixelClouds() {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 4, pointerEvents: "none", overflow: "hidden" }}>
      {CLOUDS.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: `${c.top}%`,
            animation: `cloudDrift ${c.spd}s linear infinite`,
            animationDelay: `-${c.del}s`,
          }}
        >
          <PixelCloud w={c.w} />
        </div>
      ))}
    </div>
  );
}
