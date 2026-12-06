// 마을 소품들. 생성 이미지(오브젝트 시트, 섬 전경)를 보고 단순한 도형으로 다시 만들었다.
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LAYOUT } from "../../shared/constants";
import { heightAt, PINES, ROCKS } from "../lib/world";
import { awningStripe, candyStripe, flat, glow, logWall, PINE, SNOW, WARM, WOOD, WOOD_DARK } from "./materials";

const y = (x: number, z: number) => heightAt(x, z);

function colored(g: THREE.BufferGeometry, color: string) {
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return g.index ? g.toNonIndexed() : g;
}

/** 눈 쌓인 소나무 한 그루 모양 (층마다 초록 원뿔 + 눈 치마) */
export function pineGeometry(tiers = 4) {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.18, 0.24, 0.9, 6).translate(0, 0.45, 0);
  parts.push(colored(trunk, WOOD_DARK));
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const r = 1.35 * (1 - t * 0.62);
    const h = 1.25 - t * 0.2;
    const baseY = 0.7 + i * 0.78;
    const cone = new THREE.ConeGeometry(r, h, 7).translate(0, baseY + h / 2, 0);
    parts.push(colored(cone, PINE));
    const skirt = new THREE.CylinderGeometry(r * 0.78, r * 1.04, 0.22, 7).translate(0, baseY + 0.16, 0);
    parts.push(colored(skirt, SNOW));
    const cap = new THREE.ConeGeometry(r * 0.62, h * 0.48, 7).translate(0, baseY + h * 0.76, 0);
    parts.push(colored(cap, SNOW));
  }
  const g = mergeGeometries(parts);
  g.computeVertexNormals();
  return g;
}

export function Pines() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => pineGeometry(4), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    PINES.forEach((p, i) => {
      q.setFromEuler(new THREE.Euler(0, (i * 1.7) % 6.28, 0));
      m.compose(new THREE.Vector3(p.x, y(p.x, p.z) - 0.05, p.z), q, new THREE.Vector3(p.s, p.s * 1.08, p.s));
      ref.current?.setMatrixAt(i, m);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, PINES.length]} castShadow receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={0.9} />
    </instancedMesh>
  );
}

export function Rocks() {
  return (
    <group>
      {ROCKS.map((r, i) => (
        <group key={i} position={[r.x, y(r.x, r.z) - 0.1, r.z]} scale={r.s} rotation={[0, i, 0]}>
          <mesh material={flat("#8d8f9a")} castShadow receiveShadow scale={[1, 0.75, 0.9]}>
            <dodecahedronGeometry args={[0.9, 0]} />
          </mesh>
          <mesh material={flat(SNOW)} position={[0, 0.42, 0]} scale={[0.85, 0.35, 0.78]}>
            <dodecahedronGeometry args={[0.9, 0]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Window({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh material={flat(WOOD_DARK)}>
        <boxGeometry args={[0.95, 0.95, 0.08]} />
      </mesh>
      <mesh material={glow(WARM, 2.6)} position={[0, 0, 0.05]}>
        <planeGeometry args={[0.75, 0.75]} />
      </mesh>
      <mesh material={flat(WOOD_DARK)} position={[0, 0, 0.07]}>
        <boxGeometry args={[0.06, 0.75, 0.02]} />
      </mesh>
    </group>
  );
}

const GABLE = (() => {
  // 앞뒤 박공: 바닥 3.8(깊이 방향) 높이 1.35 삼각형을 가로로 4.6 밀어낸 모양
  const s = new THREE.Shape();
  s.moveTo(-1.9, 0);
  s.lineTo(1.9, 0);
  s.lineTo(0, 1.35);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: false });
  g.translate(0, 0, -2.3);
  g.rotateY(Math.PI / 2);
  return g;
})();

function Cabin({ x, z, ry }: { x: number; z: number; ry: number }) {
  const wall = useMemo(() => {
    const t = logWall().clone();
    t.repeat.set(1, 2.2);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, flatShading: true, roughness: 0.95 });
  }, []);
  return (
    <group position={[x, y(x, z), z]} rotation={[0, ry, 0]}>
      <mesh material={wall} position={[0, 1.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 2.6, 3.8]} />
      </mesh>
      {/* 지붕 두 쪽 + 두꺼운 눈판 */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 3.05, (s * 1.05) as number]} rotation={[s * 0.62, 0, 0]}>
          <mesh material={flat(WOOD_DARK)} castShadow>
            <boxGeometry args={[5.2, 0.22, 2.6]} />
          </mesh>
          <mesh material={flat(SNOW)} position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[5.35, 0.32, 2.7]} />
          </mesh>
        </group>
      ))}
      {/* 박공 (삼각 벽) */}
      <mesh material={flat(WOOD)} geometry={GABLE} position={[0, 2.6, 0]} castShadow />

      {/* 굴뚝 */}
      <mesh material={flat("#7c6b63")} position={[1.4, 4.1, -0.6]} castShadow>
        <boxGeometry args={[0.6, 1.4, 0.6]} />
      </mesh>
      <mesh material={flat(SNOW)} position={[1.4, 4.85, -0.6]}>
        <boxGeometry args={[0.72, 0.16, 0.72]} />
      </mesh>
      {/* 문, 리스, 창문 */}
      <mesh material={flat("#4a2a18")} position={[0, 0.95, 1.92]}>
        <boxGeometry args={[0.95, 1.8, 0.1]} />
      </mesh>
      <mesh material={flat("#2f6b3c")} position={[0, 1.55, 1.99]}>
        <torusGeometry args={[0.26, 0.09, 5, 10]} />
      </mesh>
      <mesh material={glow("#ff4b4b", 1.6)} position={[0, 1.33, 2.02]}>
        <sphereGeometry args={[0.06, 6, 4]} />
      </mesh>
      <Window position={[-1.4, 1.45, 1.92]} />
      <Window position={[1.4, 1.45, 1.92]} />
      <Window position={[2.32, 1.45, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Window position={[-2.32, 1.45, 0]} rotation={[0, -Math.PI / 2, 0]} />
      {/* 계단 */}
      <mesh material={flat(WOOD)} position={[0, 0.12, 2.25]}>
        <boxGeometry args={[1.4, 0.24, 0.6]} />
      </mesh>
      <pointLight position={[0, 1.4, 2.8]} color={WARM} intensity={6} distance={6} decay={2} />
    </group>
  );
}

export function Cabins() {
  return (
    <group>
      {LAYOUT.cabins.map((c, i) => (
        <Cabin key={i} {...c} />
      ))}
    </group>
  );
}

export function Lamp({ x, z }: { x: number; z: number }) {
  const mat = useMemo(() => {
    const t = candyStripe().clone();
    t.repeat.set(1, 4);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
  }, []);
  return (
    <group position={[x, y(x, z), z]}>
      <mesh material={mat} position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 2.4, 8]} />
      </mesh>
      <mesh material={flat("#2c2f3a")} position={[0, 2.45, 0]}>
        <cylinderGeometry args={[0.24, 0.18, 0.12, 6]} />
      </mesh>
      <mesh material={glow(WARM, 3.2)} position={[0, 2.68, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.36, 6]} />
      </mesh>
      <mesh material={flat("#2c2f3a")} position={[0, 2.92, 0]}>
        <coneGeometry args={[0.3, 0.2, 6]} />
      </mesh>
      <mesh material={flat(SNOW)} position={[0, 3.0, 0]}>
        <coneGeometry args={[0.24, 0.12, 6]} />
      </mesh>
    </group>
  );
}

export function Lamps() {
  return (
    <group>
      {LAYOUT.lamps.map((l, i) => (
        <Lamp key={i} {...l} />
      ))}
    </group>
  );
}

/** 핫초코 노점 (코코아 이미지 참고) */
export function CocoaStand() {
  const { x, z, ry } = LAYOUT.cocoa;
  const awning = useMemo(() => {
    const t = awningStripe().clone();
    t.repeat.set(2, 1);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, flatShading: true, side: THREE.DoubleSide });
  }, []);
  const bulbs = useMemo(() => Array.from({ length: 9 }, (_, i) => -1.6 + i * 0.4), []);
  return (
    <group position={[x, y(x, z), z]} rotation={[0, ry, 0]}>
      <mesh material={flat(WOOD)} position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 1.1, 1.1]} />
      </mesh>
      <mesh material={flat("#a06a42")} position={[0, 1.15, 0.1]}>
        <boxGeometry args={[3.8, 0.1, 1.4]} />
      </mesh>
      <mesh material={flat(WOOD)} position={[0, 1.6, -0.75]} castShadow>
        <boxGeometry args={[3.6, 3.2, 0.15]} />
      </mesh>
      {[-1.75, 1.75].map((px) => (
        <mesh key={px} material={flat(WOOD_DARK)} position={[px, 1.6, 0.55]}>
          <boxGeometry args={[0.16, 3.2, 0.16]} />
        </mesh>
      ))}
      <mesh material={flat(WOOD_DARK)} position={[0, 3.3, 0]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[4.2, 0.18, 2.1]} />
      </mesh>
      <mesh material={flat(SNOW)} position={[0, 3.5, -0.05]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[4.4, 0.34, 2.2]} />
      </mesh>
      <mesh material={awning} position={[0, 2.45, 0.85]} rotation={[0.9, 0, 0]}>
        <planeGeometry args={[3.7, 0.8]} />
      </mesh>
      {bulbs.map((bx, i) => (
        <mesh key={i} material={glow(WARM, 3)} position={[bx, 2.85 - Math.abs(Math.sin(i)) * 0.1, 0.62]}>
          <sphereGeometry args={[0.07, 6, 4]} />
        </mesh>
      ))}
      {/* 주전자, 머그컵 */}
      <mesh material={flat("#8d9099", { roughness: 0.4 })} position={[-1.1, 1.38, 0.15]}>
        <sphereGeometry args={[0.26, 7, 5]} />
      </mesh>
      {[-0.3, 0.15, 0.6, 1.1].map((mx) => (
        <group key={mx} position={[mx, 1.3, 0.25]}>
          <mesh material={flat("#e9e1d2")}>
            <cylinderGeometry args={[0.12, 0.11, 0.22, 7]} />
          </mesh>
          <mesh material={flat("#5b3523")} position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 7]} />
          </mesh>
        </group>
      ))}
      {/* 앞 벤치 */}
      <mesh material={flat(WOOD)} position={[0, 0.42, 2.35]} castShadow>
        <boxGeometry args={[3, 0.12, 0.5]} />
      </mesh>
      {[-1.2, 1.2].map((lx) => (
        <mesh key={lx} material={flat(WOOD_DARK)} position={[lx, 0.2, 2.35]}>
          <boxGeometry args={[0.12, 0.4, 0.4]} />
        </mesh>
      ))}
      <pointLight position={[0, 2.2, 1.2]} color={WARM} intensity={8} distance={7} decay={2} />
    </group>
  );
}

export function Sleigh() {
  const { x, z, ry } = LAYOUT.sleigh;
  return (
    <group position={[x, y(x, z), z]} rotation={[0, ry, 0]}>
      <mesh material={flat("#b8302f")} position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[1.3, 0.7, 2.2]} />
      </mesh>
      <mesh material={flat("#b8302f")} position={[0, 1.05, -0.85]} castShadow>
        <boxGeometry args={[1.3, 0.8, 0.4]} />
      </mesh>
      <mesh material={flat("#e6c25c")} position={[0, 1.0, 0]}>
        <boxGeometry args={[1.34, 0.08, 2.24]} />
      </mesh>
      {[-0.55, 0.55].map((sx) => (
        <group key={sx}>
          <mesh material={flat("#3a2a20")} position={[sx, 0.12, 0]}>
            <boxGeometry args={[0.08, 0.08, 2.6]} />
          </mesh>
          <mesh material={flat("#3a2a20")} position={[sx, 0.4, 1.3]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.28, 0.04, 4, 8, Math.PI]} />
          </mesh>
        </group>
      ))}
      <mesh material={flat("#8a6a45")} position={[0, 1.2, 0.25]} castShadow>
        <dodecahedronGeometry args={[0.55, 0]} />
      </mesh>
      <mesh material={flat("#3f8a4a")} position={[0.25, 1.55, 0.4]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.35, 0.35, 0.35]} />
      </mesh>
      <mesh material={flat("#d7423b")} position={[-0.2, 1.5, 0.1]} rotation={[0, -0.3, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
      </mesh>
    </group>
  );
}

export function Mailbox() {
  const { x, z } = LAYOUT.mailbox;
  return (
    <group position={[x, y(x, z), z]} rotation={[0, -0.6, 0]}>
      <mesh material={flat(WOOD_DARK)} position={[0, 0.5, 0]}>
        <boxGeometry args={[0.12, 1, 0.12]} />
      </mesh>
      <mesh material={flat("#c8363a")} position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.45, 0.4, 0.65]} />
      </mesh>
      <mesh material={flat(SNOW)} position={[0, 1.38, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.7]} />
      </mesh>
      <mesh material={flat("#e6c25c")} position={[0.24, 1.25, 0.1]}>
        <boxGeometry args={[0.03, 0.25, 0.06]} />
      </mesh>
    </group>
  );
}

export function MusicBox({ playing }: { playing: boolean }) {
  const { x, z } = LAYOUT.musicBox;
  const key = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (key.current && playing) key.current.rotation.x += dt * 2.5;
  });
  return (
    <group position={[x, y(x, z), z]} rotation={[0, 0.5, 0]}>
      <mesh material={flat("#7a4a2c")} position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.8, 0.55, 0.55]} />
      </mesh>
      <mesh material={flat("#9b6a40")} position={[0, 0.6, 0]}>
        <boxGeometry args={[0.86, 0.08, 0.6]} />
      </mesh>
      <mesh ref={key} material={flat("#d9b24c", { roughness: 0.4 })} position={[0.46, 0.32, 0]}>
        <torusGeometry args={[0.1, 0.03, 4, 8]} />
      </mesh>
    </group>
  );
}

export function Bench() {
  const { x, z, ry } = LAYOUT.bench;
  return (
    <group position={[x, y(x, z), z]} rotation={[0, ry, 0]}>
      {[0, 0.22].map((dz) => (
        <mesh key={dz} material={flat(WOOD)} position={[0, 0.48, dz - 0.1]} castShadow>
          <boxGeometry args={[2.4, 0.08, 0.18]} />
        </mesh>
      ))}
      <mesh material={flat(WOOD)} position={[0, 0.85, -0.28]} rotation={[-0.15, 0, 0]}>
        <boxGeometry args={[2.4, 0.4, 0.08]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} material={flat(WOOD_DARK)} position={[sx, 0.24, 0]}>
          <boxGeometry args={[0.1, 0.48, 0.5]} />
        </mesh>
      ))}
      <mesh material={flat(SNOW)} position={[0.4, 0.54, 0]}>
        <boxGeometry args={[0.8, 0.04, 0.3]} />
      </mesh>
    </group>
  );
}

/** 하트 모양 얼음 연못 */
export function Pond() {
  const { x, z } = LAYOUT.pond;
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const k = 0.42;
    s.moveTo(0, -3.2 * k);
    s.bezierCurveTo(-1 * k, -2.2 * k, -5 * k, -0.4 * k, -4 * k, 2.2 * k);
    s.bezierCurveTo(-3 * k, 4.2 * k, -0.6 * k, 4 * k, 0, 2.2 * k);
    s.bezierCurveTo(0.6 * k, 4 * k, 3 * k, 4.2 * k, 4 * k, 2.2 * k);
    s.bezierCurveTo(5 * k, -0.4 * k, 1 * k, -2.2 * k, 0, -3.2 * k);
    const g = new THREE.ShapeGeometry(s, 6);
    g.rotateX(-Math.PI / 2);
    g.rotateY(Math.PI);
    return g;
  }, []);
  const rim = useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 22; i++) {
      const t = (i / 22) * Math.PI * 2;
      // 하트 곡선 위의 점
      const hx = 16 * Math.sin(t) ** 3;
      const hz = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      pts.push([hx * 0.125, -hz * 0.125 - 0.2]);
    }
    return pts;
  }, []);
  return (
    <group position={[x, y(x, z) + 0.04, z]}>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial color="#9fc7e6" roughness={0.15} metalness={0.2} flatShading />
      </mesh>
      {rim.map(([px, pz], i) => (
        <mesh key={i} material={flat(i % 3 ? SNOW : "#b9c0cf")} position={[px, 0.05, pz]} rotation={[0, i, 0]}>
          <dodecahedronGeometry args={[0.28, 0]} />
        </mesh>
      ))}
    </group>
  );
}

function Fence({ from, to }: { from: [number, number]; to: [number, number] }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const n = Math.max(2, Math.round(len / 1.6) + 1);
  const mx = (from[0] + to[0]) / 2;
  const mz = (from[1] + to[1]) / 2;
  return (
    <group position={[mx, y(mx, mz), mz]} rotation={[0, -ang, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const px = -len / 2 + (i / (n - 1)) * len;
        return (
          <group key={i} position={[px, 0, 0]}>
            <mesh material={flat(WOOD)} position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[0.14, 1, 0.14]} />
            </mesh>
            <mesh material={flat(SNOW)} position={[0, 1.03, 0]}>
              <boxGeometry args={[0.2, 0.08, 0.2]} />
            </mesh>
          </group>
        );
      })}
      {[0.4, 0.75].map((ry) => (
        <mesh key={ry} material={flat(WOOD)} position={[0, ry, 0]}>
          <boxGeometry args={[len, 0.1, 0.07]} />
        </mesh>
      ))}
    </group>
  );
}

export function Fences() {
  return (
    <group>
      <Fence from={[-1, 21]} to={[9, 21.5]} />
      <Fence from={[14, -9]} to={[22, -5]} />
      <Fence from={[-22, -16]} to={[-18, -20]} />
      <Fence from={[-10, 14]} to={[-5, 16]} />
    </group>
  );
}

/** 트리 밑 선물 상자 */
export function Presents() {
  const boxes = useMemo(() => {
    const colors = ["#c8363a", "#3f8a4a", "#e0b13f", "#3f6fb8", "#c8363a", "#3f8a4a", "#e0b13f"];
    return colors.map((c, i) => {
      const a = (i / colors.length) * Math.PI * 2 + 0.4;
      const d = 2.6 + (i % 2) * 0.4;
      const s = 0.38 + (i % 3) * 0.1;
      return { c, x: Math.cos(a) * d, z: Math.sin(a) * d, s, r: a };
    });
  }, []);
  return (
    <group>
      {boxes.map((b, i) => (
        <group key={i} position={[b.x, y(b.x, b.z) + b.s / 2, b.z]} rotation={[0, b.r, 0]}>
          <mesh material={flat(b.c)} castShadow>
            <boxGeometry args={[b.s, b.s, b.s]} />
          </mesh>
          <mesh material={flat("#f1d27a")}>
            <boxGeometry args={[b.s + 0.02, b.s + 0.02, 0.07]} />
          </mesh>
          <mesh material={flat("#f1d27a")}>
            <boxGeometry args={[0.07, b.s + 0.02, b.s + 0.02]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
