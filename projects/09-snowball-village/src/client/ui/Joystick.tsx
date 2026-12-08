// 화면 왼쪽 아래 조이스틱. 살짝 밀면 걷고, 끝까지 밀면 뛴다.
import { useRef, useState } from "react";
import { rt } from "../lib/runtime";

const R = 52;

export function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, run: false });
  const active = useRef<number | null>(null);

  const update = (cx: number, cy: number) => {
    const b = base.current?.getBoundingClientRect();
    if (!b) return;
    let dx = cx - (b.left + b.width / 2);
    let dy = cy - (b.top + b.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    const run = d > R * 0.95;
    setKnob({ x: dx, y: dy, run });
    rt.input.x = dx / R;
    rt.input.y = -dy / R;
    rt.input.run = run;
  };
  const end = () => {
    active.current = null;
    setKnob({ x: 0, y: 0, run: false });
    rt.input.x = 0;
    rt.input.y = 0;
    rt.input.run = false;
  };

  return (
    <div
      ref={base}
      role="application"
      aria-label="이동 조이스틱"
      className="pointer-events-auto relative grid h-[136px] w-[136px] touch-none place-items-center rounded-full border-[2.5px] border-ink/70 bg-snow/25"
      onPointerDown={(e) => {
        e.stopPropagation();
        active.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        e.stopPropagation();
        if (active.current === e.pointerId) update(e.clientX, e.clientY);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="grid h-[60px] w-[60px] place-items-center rounded-full border-[2.5px] border-ink transition-colors"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
          background: knob.run ? "var(--color-butter)" : "var(--color-snow)",
          boxShadow: "0 4px 0 var(--color-ink)",
        }}
      >
        {knob.run && <span className="font-display text-[11px]">달려</span>}
      </div>
    </div>
  );
}
