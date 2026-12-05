// 로우폴리 느낌을 내는 공용 재질과 무늬 텍스처.
import * as THREE from "three";

const cache = new Map<string, THREE.Material>();

/** 각진 면이 보이는 기본 재질 (flatShading) */
export function flat(color: string, opts: { emissive?: string; emissiveIntensity?: number; roughness?: number } = {}) {
  const key = `${color}|${opts.emissive ?? ""}|${opts.emissiveIntensity ?? 0}|${opts.roughness ?? 0.9}`;
  let m = cache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: opts.roughness ?? 0.9,
      metalness: 0,
      emissive: new THREE.Color(opts.emissive ?? "#000000"),
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    });
    cache.set(key, m);
  }
  return m;
}

/** 빛나는 전구·창문 (블룸이 잡도록 밝게, 톤매핑 끔) */
export function glow(color: string, intensity = 3) {
  const key = `glow|${color}|${intensity}`;
  let m = cache.get(key) as THREE.MeshBasicMaterial | undefined;
  if (!m) {
    m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      toneMapped: false,
    });
    cache.set(key, m);
  }
  return m;
}

export const SNOW = "#eef2fb";
export const WOOD = "#7a4b2e";
export const WOOD_DARK = "#5a3420";
export const PINE = "#2f6b4a";
export const WARM = "#ffb457";

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  return t;
}

let stripeCache: THREE.Texture | null = null;
/** 지팡이 사탕 무늬 (빨강·흰 사선) */
export function candyStripe() {
  if (stripeCache) return stripeCache;
  stripeCache = canvasTex(64, 64, (g) => {
    g.fillStyle = "#f4efe6";
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = "#c8363a";
    for (let i = -64; i < 128; i += 22) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 11, 0);
      g.lineTo(i + 11 + 64, 64);
      g.lineTo(i + 64, 64);
      g.fill();
    }
  });
  return stripeCache;
}

let awningCache: THREE.Texture | null = null;
/** 노점 차양 (빨강·크림 세로 줄) */
export function awningStripe() {
  if (awningCache) return awningCache;
  awningCache = canvasTex(64, 8, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#efe3cf" : "#c8433d";
      g.fillRect(i * 8, 0, 8, 8);
    }
  });
  return awningCache;
}

let logCache: THREE.Texture | null = null;
/** 통나무집 벽 (가로 통나무 줄) */
export function logWall() {
  if (logCache) return logCache;
  logCache = canvasTex(8, 64, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#8a5634" : "#7a4a2c";
      g.fillRect(0, i * 8, 8, 7);
      g.fillStyle = "#4f2d19";
      g.fillRect(0, i * 8 + 7, 8, 1);
    }
  });
  return logCache;
}

let plaidCache: THREE.Texture | null = null;
export function plaid(color = "#b8382f") {
  if (plaidCache) return plaidCache;
  plaidCache = canvasTex(16, 16, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 16, 16);
    g.fillStyle = "rgba(0,0,0,.28)";
    g.fillRect(0, 6, 16, 3);
    g.fillRect(6, 0, 3, 16);
    g.fillStyle = "rgba(255,255,255,.25)";
    g.fillRect(0, 12, 16, 1);
    g.fillRect(12, 0, 1, 16);
  });
  return plaidCache;
}

let dotCache: THREE.Texture | null = null;
/** 동그란 점 (눈송이·불티 파티클용) */
export function softDot() {
  if (dotCache) return dotCache;
  dotCache = canvasTex(32, 32, (g) => {
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.45, "rgba(255,255,255,.85)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
  });
  dotCache.magFilter = THREE.LinearFilter;
  return dotCache;
}
