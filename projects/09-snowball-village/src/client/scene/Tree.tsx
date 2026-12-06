// 광장의 큰 소원 트리: 층층 원뿔 + 눈 + 반짝이는 전구 + 사람들이 건 소원 오너먼트
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LAYOUT, ORNAMENT_COLORS } from "../../shared/constants";
import type { Wish } from "../../shared/protocol";
import { lightingState } from "../lib/time";
import { heightAt, rng } from "../lib/world";
import { flat, glow, PINE, SNOW, WOOD_DARK } from "./materials";

const TIERS = [
  { r: 3.0, h: 2.0, y: 0.9 },
  { r: 2.55, h: 1.9, y: 2.2 },
  { r: 2.1, h: 1.8, y: 3.4 },
  { r: 1.65, h: 1.6, y: 4.5 },
  { r: 1.2, h: 1.4, y: 5.5 },
  { r: 0.75, h: 1.2, y: 6.35 },
];

/** 원뿔 겉면 위의 한 점 (층 i, 높이 비율 t, 각도 a) */
function onTier(i: number, t: number, a: number) {
  const tier = TIERS[i];
  const r = tier.r * (1 - t) * 0.98;
  return new THREE.Vector3(Math.cos(a) * r, tier.y + t * tier.h, Math.sin(a) * r);
}

const LIGHT_COLORS = ["#ffcc66", "#ff6b6b", "#7fd3ff", "#8ef08a", "#ffd9f2"];

const starGeo = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.26 : 0.6;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) s.moveTo(px, py);
    else s.lineTo(px, py);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.05,
    bevelSegments: 1,
  });
  g.center();
  return g;
})();

export function WishTree({ wishes }: { wishes: Wish[] }) {
  const { x, z } = LAYOUT.tree;
  const base = heightAt(x, z);
  const lights = useRef<THREE.InstancedMesh>(null);
  const orns = useRef<THREE.InstancedMesh>(null);
  const star = useRef<THREE.Mesh>(null);
  const lamp = useRef<THREE.PointLight>(null);

  const lightPts = useMemo(() => {
    const out: { p: THREE.Vector3; c: THREE.Color; phase: number }[] = [];
    const r = rng(31);
    TIERS.forEach((_, i) => {
      const n = 16 - i * 2;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + i * 0.5;
        const t = 0.08 + 0.12 * Math.sin(k * 1.7);
        out.push({
          p: onTier(i, t, a),
          c: new THREE.Color(LIGHT_COLORS[(k + i) % LIGHT_COLORS.length]),
          phase: r() * 6.28,
        });
      }
    });
    return out;
  }, []);

  // 소원 오너먼트 자리: 소원 순서대로 트리 둘레에 고르게 놓인다
  const ornSpots = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 140 }, (_, k) => {
      const i = k % 5;
      const a = r() * Math.PI * 2;
      const t = 0.25 + r() * 0.35;
      return onTier(i, t, a);
    });
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    lightPts.forEach((l, i) => {
      m.makeTranslation(l.p.x, l.p.y, l.p.z);
      lights.current?.setMatrixAt(i, m);
      lights.current?.setColorAt(i, l.c);
    });
    if (lights.current) {
      lights.current.instanceMatrix.needsUpdate = true;
      if (lights.current.instanceColor) lights.current.instanceColor.needsUpdate = true;
    }
  }, [lightPts]);

  useLayoutEffect(() => {
    const mesh = orns.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    const list = wishes.slice(-ornSpots.length);
    list.forEach((w, i) => {
      const p = ornSpots[i];
      m.makeTranslation(p.x, p.y - 0.15, p.z);
      mesh.setMatrixAt(i, m);
      c.set(ORNAMENT_COLORS[w.color] ?? ORNAMENT_COLORS[0]).multiplyScalar(1.6);
      mesh.setColorAt(i, c);
    });
    mesh.count = list.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [wishes, ornSpots]);

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const { live } = lightingState();
    const boost = live ? 2.2 + Math.sin(t * 8) * 0.8 : 1;
    const mesh = lights.current;
    if (mesh) {
      lightPts.forEach((l, i) => {
        const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + l.phase);
        tmp.copy(l.c).multiplyScalar((1.4 + tw * 1.6) * boost);
        mesh.setColorAt(i, tmp);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    if (star.current) {
      star.current.rotation.y = t * 0.6;
      const s = 1 + Math.sin(t * 3) * 0.05 + (live ? 0.25 : 0);
      star.current.scale.setScalar(s);
    }
    if (lamp.current) lamp.current.intensity = (14 + Math.sin(t * 2) * 2) * (live ? 2 : 1);
  });

  return (
    <group position={[x, base, z]}>
      <mesh material={flat(WOOD_DARK)} position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.45, 1, 7]} />
      </mesh>
      {TIERS.map((tier, i) => (
        <group key={i}>
          <mesh material={flat(PINE)} position={[0, tier.y + tier.h / 2, 0]} castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 9]} />
          </mesh>
          <mesh material={flat(SNOW)} position={[0, tier.y + 0.14, 0]} castShadow>
            <cylinderGeometry args={[tier.r * 0.8, tier.r * 1.05, 0.26, 9]} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={lights} args={[undefined, undefined, lightPts.length]}>
        <sphereGeometry args={[0.09, 6, 4]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={orns} args={[undefined, undefined, ornSpots.length]} castShadow>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial flatShading roughness={0.35} emissive="#331a00" emissiveIntensity={0.4} />
      </instancedMesh>
      <mesh ref={star} geometry={starGeo} material={glow("#ffd866", 4)} position={[0, 7.95, 0]} />
      <pointLight ref={lamp} position={[0, 4, 2]} color="#ffc277" intensity={14} distance={14} decay={2} />
    </group>
  );
}
