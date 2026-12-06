// 숲가 모닥불: 돌 둘레, 장작, 젤리 같은 불꽃, 불티, 통나무 의자, 테이블
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { LAYOUT } from "../../shared/constants";
import { heightAt } from "../lib/world";
import { flat, glow, plaid, SNOW, softDot, WOOD, WOOD_DARK } from "./materials";

const EMBERS = 40;

export function Campfire() {
  const { x, z } = LAYOUT.fire;
  const base = heightAt(x, z);
  const flames = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const embers = useRef<THREE.Points>(null);
  const emberState = useMemo(
    () =>
      Array.from({ length: EMBERS }, () => ({
        y: Math.random() * 3,
        x: 0,
        z: 0,
        s: 0.6 + Math.random(),
      })),
    [],
  );
  const emberGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(EMBERS * 3), 3));
    return g;
  }, []);
  const blanket = useMemo(() => new THREE.MeshStandardMaterial({ map: plaid(), flatShading: true }), []);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (flames.current) {
      flames.current.children.forEach((c, i) => {
        const k = 1 + Math.sin(t * (9 + i * 3) + i) * 0.12 + Math.sin(t * 23 + i) * 0.05;
        c.scale.set(1 + Math.sin(t * 7 + i) * 0.06, k, 1 + Math.cos(t * 6 + i) * 0.06);
        c.rotation.y = t * (0.6 + i * 0.3);
      });
    }
    if (light.current) light.current.intensity = 22 + Math.sin(t * 13) * 4 + Math.sin(t * 31) * 3;
    const p = emberGeo.attributes.position as THREE.BufferAttribute;
    emberState.forEach((e, i) => {
      e.y += dt * 1.2 * e.s;
      e.x += Math.sin(t * 2 + i) * dt * 0.3;
      e.z += Math.cos(t * 1.7 + i) * dt * 0.3;
      if (e.y > 3.2)
        Object.assign(e, {
          y: 0.4,
          x: (Math.random() - 0.5) * 0.5,
          z: (Math.random() - 0.5) * 0.5,
        });
      p.setXYZ(i, e.x, e.y, e.z);
    });
    p.needsUpdate = true;
  });

  const stones = useMemo(() => Array.from({ length: 11 }, (_, i) => (i / 11) * Math.PI * 2), []);

  return (
    <group>
      <group position={[x, base, z]}>
        {stones.map((a, i) => (
          <mesh
            key={i}
            material={flat(i % 2 ? "#8b8c95" : "#a3a3ab")}
            position={[Math.cos(a) * 1.05, 0.15, Math.sin(a) * 1.05]}
            rotation={[0, a, 0]}
            castShadow
          >
            <dodecahedronGeometry args={[0.26, 0]} />
          </mesh>
        ))}
        {[0, 1.2, 2.4].map((r) => (
          <mesh key={r} material={flat(WOOD_DARK)} position={[0, 0.2, 0]} rotation={[0.35, r, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 1.4, 6]} />
          </mesh>
        ))}
        <group ref={flames} position={[0, 0.25, 0]}>
          <mesh material={glow("#ff7a1a", 3.2)} position={[0, 0.55, 0]}>
            <coneGeometry args={[0.5, 1.3, 6]} />
          </mesh>
          <mesh material={glow("#ffb02e", 3.6)} position={[0.05, 0.5, 0.05]}>
            <coneGeometry args={[0.34, 1.0, 5]} />
          </mesh>
          <mesh material={glow("#ffe38a", 4)} position={[-0.03, 0.42, -0.02]}>
            <coneGeometry args={[0.2, 0.65, 5]} />
          </mesh>
        </group>
        <points ref={embers} geometry={emberGeo}>
          <pointsMaterial
            map={softDot()}
            color={new THREE.Color("#ffb347").multiplyScalar(3)}
            size={0.12}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </points>
        <pointLight
          ref={light}
          position={[0, 1.2, 0]}
          color="#ff9a3d"
          intensity={22}
          distance={16}
          decay={1.8}
          castShadow
          shadow-mapSize={[512, 512]}
        />
      </group>
      {/* 통나무 의자 (앉는 자리와 같은 위치) */}
      {LAYOUT.seats
        .filter((s) => s.area === "fire")
        .map((s, i) => (
          <group key={s.id} position={[s.x, heightAt(s.x, s.z), s.z]} rotation={[0, s.ry, 0]}>
            <mesh material={flat(WOOD)} position={[0, 0.27, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.42, 0.46, 0.55, 8]} />
            </mesh>
            <mesh material={flat("#c79a6b")} position={[0, 0.555, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.02, 8]} />
            </mesh>
            {i % 3 === 0 && (
              <mesh material={blanket} position={[0.1, 0.5, 0.05]} rotation={[0, 0.4, 0.15]}>
                <boxGeometry args={[0.7, 0.08, 0.95]} />
              </mesh>
            )}
            {i % 2 === 1 && (
              <mesh material={flat(SNOW)} position={[-0.12, 0.575, 0.1]}>
                <boxGeometry args={[0.35, 0.04, 0.3]} />
              </mesh>
            )}
          </group>
        ))}
      {/* 작은 테이블과 머그컵 */}
      <group position={[x + 4.4, heightAt(x + 4.4, z - 2.4), z - 2.4]} rotation={[0, 0.5, 0]}>
        <mesh material={flat(WOOD)} position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[1.3, 0.1, 0.7]} />
        </mesh>
        {[-0.5, 0.5].map((lx) => (
          <mesh key={lx} material={flat(WOOD_DARK)} position={[lx, 0.27, 0]}>
            <boxGeometry args={[0.1, 0.55, 0.55]} />
          </mesh>
        ))}
        {[-0.3, 0.15].map((mx) => (
          <mesh key={mx} material={flat("#e9e1d2")} position={[mx, 0.7, 0.05]}>
            <cylinderGeometry args={[0.1, 0.09, 0.2, 7]} />
          </mesh>
        ))}
        <mesh material={flat("#f4efe8")} position={[0.45, 0.66, -0.05]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.25, 0.12, 0.18]} />
        </mesh>
      </group>
      {/* 장작 더미 */}
      <group position={[x - 4.6, heightAt(x - 4.6, z + 1.5), z + 1.5]} rotation={[0, 1.2, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            material={flat(i % 2 ? WOOD : WOOD_DARK)}
            position={[(i % 3) * 0.28 - 0.28, 0.14 + Math.floor(i / 3) * 0.24, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.13, 0.13, 1, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
