// 섬 지형, 바다, 하늘, 별. 각진 면이 보이도록 삼각형마다 색을 따로 준다.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { groundAt, heightAt, islandEdge, rng, SEA_Y } from "../lib/world";

const COLORS = {
  snow: new THREE.Color("#eef2fb"),
  snowShade: new THREE.Color("#dfe6f6"),
  sand: new THREE.Color("#cdb48b"),
  grass: new THREE.Color("#5f8d4e"),
  sea: new THREE.Color("#2a4a6e"),
};

function buildIsland() {
  const rings = 44;
  const segs = 110;
  const r = rng(9);
  const pts: THREE.Vector3[][] = [];
  for (let i = 0; i <= rings; i++) {
    const row: THREE.Vector3[] = [];
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2 + (i % 2) * (Math.PI / segs);
      const edge = islandEdge(a);
      const d = (i / rings) * (edge + 6);
      // 안쪽 고리는 점 간격이 좁아서, 흔들림이 간격보다 크면 삼각형이 뒤집혀 줄무늬가 생긴다
      const jitter = Math.min(0.35, ((Math.PI * 2 * d) / segs) * 0.3);
      const x = Math.cos(a) * d + (r() - 0.5) * jitter;
      const z = Math.sin(a) * d + (r() - 0.5) * jitter;
      row.push(new THREE.Vector3(x, heightAt(x, z), z));
    }
    pts.push(row);
  }
  const pos: number[] = [];
  const col: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    const cx = (a.x + b.x + c.x) / 3;
    const cz = (a.z + b.z + c.z) / 3;
    const gnd = groundAt(cx, cz);
    const base =
      gnd === "grass" ? COLORS.grass : gnd === "sand" ? COLORS.sand : gnd === "sea" ? COLORS.sand : COLORS.snow;
    const c2 = base.clone();
    if (gnd === "snow") c2.lerp(COLORS.snowShade, r() * 0.55);
    else c2.offsetHSL(0, 0, (r() - 0.5) * 0.05);
    for (let k = 0; k < 3; k++) col.push(c2.r, c2.g, c2.b);
  };
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = pts[i][j];
      const b = pts[i][(j + 1) % segs];
      const c = pts[i + 1][j];
      const d = pts[i + 1][(j + 1) % segs];
      // 가운데 고리는 한 점이라 (a, c, b) 삼각형이 넓이 0 → 법선이 깨져 흰 줄이 생긴다
      if (i > 0) tri(a, c, b);
      tri(b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function Island() {
  const geo = useMemo(buildIsland, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={0.95} metalness={0} />
    </mesh>
  );
}

export function Sea() {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    // 물결이 각지게 보이도록 촘촘한 판을 쓴다
    const plane = new THREE.PlaneGeometry(200, 200, 70, 70);
    plane.rotateX(-Math.PI / 2);
    return plane.toNonIndexed();
  }, []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  const frame = useRef(0);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    frame.current++;
    if (frame.current % 2) return;
    const t = clock.elapsedTime;
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      p.setY(i, Math.sin(x * 0.18 + t * 0.7) * 0.12 + Math.cos(z * 0.21 + t * 0.55) * 0.12);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh ref={ref} geometry={geo} position={[0, SEA_Y, 0]} receiveShadow>
      <meshStandardMaterial color={COLORS.sea} flatShading roughness={0.55} metalness={0.1} />
    </mesh>
  );
}

const skyVert = /* glsl */ `
varying vec3 vPos;
void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = /* glsl */ `
varying vec3 vPos;
uniform vec3 top; uniform vec3 mid; uniform vec3 horizon;
void main(){
  float h = clamp(vPos.y, -0.2, 1.0);
  vec3 c = mix(horizon, mid, smoothstep(-0.02, 0.18, h));
  c = mix(c, top, smoothstep(0.18, 0.75, h));
  gl_FragColor = vec4(c, 1.0);
}`;

export function Sky() {
  const uniforms = useMemo(
    () => ({
      top: { value: new THREE.Color("#132a6b") },
      mid: { value: new THREE.Color("#3b4f9c") },
      horizon: { value: new THREE.Color("#8d7fbf") },
    }),
    [],
  );
  const stars = useMemo(() => {
    const r = rng(5);
    const arr: number[] = [];
    for (let i = 0; i < 500; i++) {
      const th = r() * Math.PI * 2;
      const y = 0.15 + r() * 0.85;
      const rr = Math.sqrt(1 - y * y);
      arr.push(Math.cos(th) * rr * 280, y * 280, Math.sin(th) * rr * 280);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <group>
      <mesh scale={300}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={skyVert}
          fragmentShader={skyFrag}
          fog={false}
        />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial color="#ffffff" size={1.3} sizeAttenuation={false} fog={false} transparent opacity={0.85} />
      </points>
    </group>
  );
}
