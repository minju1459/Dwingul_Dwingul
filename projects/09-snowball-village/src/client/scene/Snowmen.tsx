// 마을에 놓인 눈덩이와 눈사람. 2단 이상이면 얼굴·당근코·팔·목도리가 생긴다.
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Snowman } from "../../shared/protocol";
import { rt } from "../lib/runtime";
import { heightAt } from "../lib/world";
import { flat, SNOW } from "./materials";

const SCARF = ["#c8363a", "#3f8a4a", "#3f6fb8", "#e0912f", "#8a4fb8"];

function SnowmanMesh({ s }: { s: Snowman }) {
  const base = heightAt(s.x, s.z);
  let yy = 0;
  const parts = s.parts.map((r, i) => {
    const cy = yy + r * (i === 0 ? 0.88 : 0.82);
    yy = cy + r * 0.78;
    return { r, cy };
  });
  const done = parts.length >= 2;
  const head = parts[parts.length - 1];
  const body = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  const hue = SCARF[s.id.charCodeAt(0) % SCARF.length];
  const [near, setNear] = useState(false);
  const last = useRef(false);
  useFrame(() => {
    const n = Math.hypot(rt.me.x - s.x, rt.me.z - s.z) < 4;
    if (n !== last.current) {
      last.current = n;
      setNear(n);
    }
  });
  return (
    <group position={[s.x, base, s.z]} rotation={[0, (s.id.charCodeAt(1) % 7) * 0.9, 0]}>
      {parts.map((p, i) => (
        <mesh key={i} material={flat(SNOW)} position={[0, p.cy, 0]} scale={p.r} castShadow receiveShadow>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
      {done && (
        <group>
          {/* 얼굴: 숯 눈, 당근 코 */}
          {[-1, 1].map((sx) => (
            <mesh
              key={sx}
              material={flat("#22252e")}
              position={[sx * head.r * 0.32, head.cy + head.r * 0.2, head.r * 0.9]}
            >
              <icosahedronGeometry args={[head.r * 0.11, 0]} />
            </mesh>
          ))}
          <mesh material={flat("#e8732c")} position={[0, head.cy, head.r * 1.05]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[head.r * 0.12, head.r * 0.55, 5]} />
          </mesh>
          {/* 목도리 */}
          <mesh material={flat(hue)} position={[0, head.cy - head.r * 0.78, 0]}>
            <torusGeometry args={[head.r * 0.78, head.r * 0.14, 5, 10]} />
          </mesh>
          {/* 나뭇가지 팔 */}
          {[-1, 1].map((sx) => (
            <mesh
              key={sx}
              material={flat("#5a3420")}
              position={[sx * body.r * 1.2, body.cy + body.r * 0.25, 0]}
              rotation={[0, 0, sx * -0.9]}
            >
              <cylinderGeometry args={[0.03, 0.045, body.r * 1.2, 4]} />
            </mesh>
          ))}
          {/* 돌 단추 */}
          {[0.35, 0, -0.35].map((dy) => (
            <mesh key={dy} material={flat("#3a3d47")} position={[0, body.cy + body.r * dy, body.r * 0.97]}>
              <icosahedronGeometry args={[body.r * 0.07, 0]} />
            </mesh>
          ))}
        </group>
      )}
      {near && (
        <Html position={[0, yy + 0.5, 0]} center zIndexRange={[19, 0]} style={{ pointerEvents: "none" }}>
          <div className="nametag whitespace-nowrap">
            {done ? "눈사람" : "눈덩이"} · {s.by.join(", ")}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Snowmen({ list }: { list: Snowman[] }) {
  return (
    <group>
      {list.map((s) => (
        <SnowmanMesh key={s.id} s={s} />
      ))}
    </group>
  );
}
