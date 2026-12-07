// 내리는 눈, 눈 위 발자국, 날아가는 눈뭉치와 맞았을 때 터지는 눈가루
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { sfx } from "../audio/sound";
import { send } from "../lib/net";
import { rt } from "../lib/runtime";
import { groundAt, heightAt } from "../lib/world";
import { useGame } from "../store";
import { flat, SNOW, softDot } from "./materials";

const FLAKES = 1400;

export function Snowfall() {
  const { camera } = useThree();
  const pts = useRef<THREE.Points>(null);
  const { geo, speed } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(FLAKES * 3);
    const s = new Float32Array(FLAKES);
    for (let i = 0; i < FLAKES; i++) {
      a[i * 3] = (Math.random() - 0.5) * 60;
      a[i * 3 + 1] = Math.random() * 26;
      a[i * 3 + 2] = (Math.random() - 0.5) * 60;
      s[i] = 0.6 + Math.random() * 0.9;
    }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return { geo: g, speed: s };
  }, []);
  useFrame(({ clock }, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    const cx = camera.position.x;
    const cz = camera.position.z;
    for (let i = 0; i < FLAKES; i++) {
      let x = p.getX(i);
      let y = p.getY(i) - dt * speed[i];
      let z = p.getZ(i);
      x += Math.sin(t * 0.7 + i) * dt * 0.25;
      if (y < -1) y = 24 + Math.random() * 2;
      // 카메라 주변 60m 상자 안에서 계속 돌게
      if (x - cx > 30) x -= 60;
      if (x - cx < -30) x += 60;
      if (z - cz > 30) z -= 60;
      if (z - cz < -30) z += 60;
      p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true;
  });
  return (
    <points ref={pts} geometry={geo} frustumCulled={false}>
      <pointsMaterial map={softDot()} color="#ffffff" size={0.16} transparent depthWrite={false} opacity={0.95} />
    </points>
  );
}

const PRINTS = 500;

/** 발자국: 눈 위에만 남고, 오래된 것부터 지워진다 */
export function Footprints() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const idx = useRef(0);
  const geo = useMemo(() => new THREE.CircleGeometry(0.11, 7).rotateX(-Math.PI / 2).scale(0.8, 1, 1.35), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const hidden = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  const ready = useRef(false);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    if (!ready.current) {
      for (let i = 0; i < PRINTS; i++) mesh.setMatrixAt(i, hidden);
      ready.current = true;
    }
    let changed = false;
    while (rt.stepQueue.length) {
      const s = rt.stepQueue.shift();
      if (!s || groundAt(s.x, s.z) !== "snow") continue;
      const ox = Math.cos(s.ry) * 0.13 * s.side;
      const oz = -Math.sin(s.ry) * 0.13 * s.side;
      const x = s.x + ox;
      const z = s.z + oz;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.ry);
      m.compose(new THREE.Vector3(x, heightAt(x, z) + 0.025, z), q, new THREE.Vector3(1, 1, 1));
      mesh.setMatrixAt(idx.current, m);
      idx.current = (idx.current + 1) % PRINTS;
      changed = true;
    }
    if (changed) mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, PRINTS]} frustumCulled={false}>
      <meshBasicMaterial color="#8d9bd0" transparent opacity={0.45} depthWrite={false} />
    </instancedMesh>
  );
}

const MAX_BALLS = 40;
const BURST_PARTS = 14;

/** 눈뭉치 날리기 + 맞았는지 확인 (맞은 사람이 직접 서버에 알린다) */
export function Projectiles() {
  const balls = useRef<THREE.InstancedMesh>(null);
  const dust = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const zero = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  const dirs = useMemo(
    () =>
      Array.from({ length: BURST_PARTS }, () =>
        new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.2, Math.random() - 0.5).normalize(),
      ),
    [],
  );

  useFrame((_, dt) => {
    const now = performance.now();
    const g = useGame.getState();
    const me = rt.me;
    rt.projectiles = rt.projectiles.filter((p) => {
      p.vy -= 9.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      // 내가 맞았나?
      if (
        g.myId &&
        p.owner !== g.myId &&
        Math.hypot(p.x - me.x, p.z - me.z) < 0.6 &&
        p.y - heightAt(me.x, me.z) < 1.7
      ) {
        send({ t: "hit", by: p.owner });
        const by = g.roster[p.owner]?.name ?? "누군가";
        g.set({ hitBy: { name: by, at: now } });
        sfx.thud();
        rt.bursts.push({ x: p.x, y: p.y, z: p.z, born: now });
        return false;
      }
      // 다른 사람에게 맞는 모습 (판정은 그 사람이 한다)
      for (const [id, s] of rt.shown) {
        if (id !== p.owner && Math.hypot(p.x - s.x, p.z - s.z) < 0.6 && p.y - heightAt(s.x, s.z) < 1.7) {
          rt.bursts.push({ x: p.x, y: p.y, z: p.z, born: now });
          return false;
        }
      }
      if (p.y < heightAt(p.x, p.z) + 0.1) {
        rt.bursts.push({ x: p.x, y: heightAt(p.x, p.z) + 0.1, z: p.z, born: now });
        return false;
      }
      return now - p.born < 3000;
    });
    rt.bursts = rt.bursts.filter((b) => now - b.born < 650).slice(-8);

    const bm = balls.current;
    if (bm) {
      for (let i = 0; i < MAX_BALLS; i++) {
        const p = rt.projectiles[i];
        if (p) {
          m.makeTranslation(p.x, p.y, p.z);
          bm.setMatrixAt(i, m);
        } else bm.setMatrixAt(i, zero);
      }
      bm.instanceMatrix.needsUpdate = true;
    }
    const dm = dust.current;
    if (dm) {
      for (let b = 0; b < 8; b++) {
        const burst = rt.bursts[b];
        for (let k = 0; k < BURST_PARTS; k++) {
          const i = b * BURST_PARTS + k;
          if (!burst) {
            dm.setMatrixAt(i, zero);
            continue;
          }
          const t = (now - burst.born) / 650;
          const d = dirs[k];
          const s = 0.09 * (1 - t);
          m.makeScale(s / 0.09, s / 0.09, s / 0.09).setPosition(
            burst.x + d.x * t * 1.2,
            burst.y + d.y * t * 1.1 - t * t * 0.8,
            burst.z + d.z * t * 1.2,
          );
          dm.setMatrixAt(i, m);
        }
      }
      dm.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={balls} args={[undefined, undefined, MAX_BALLS]} frustumCulled={false} castShadow>
        <icosahedronGeometry args={[0.16, 0]} />
        <primitive object={flat(SNOW)} attach="material" />
      </instancedMesh>
      <instancedMesh ref={dust} args={[undefined, undefined, 8 * BURST_PARTS]} frustumCulled={false}>
        <icosahedronGeometry args={[0.09, 0]} />
        <primitive object={flat("#ffffff")} attach="material" />
      </instancedMesh>
    </group>
  );
}
