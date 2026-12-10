import { describe, expect, it, vi } from "vitest";
import { sizeCanvas } from "./sizeCanvas";

function fakeCanvas() {
  return { width: 0, height: 0, style: { width: "", height: "" } };
}

describe("sizeCanvas", () => {
  it("버퍼는 DPR배, 보이는 크기는 CSS 픽셀", () => {
    const canvas = fakeCanvas();
    const ctx = { setTransform: vi.fn() };
    const size = sizeCanvas(canvas, ctx, 300.5, 200, { devicePixelRatio: 2 });

    expect(canvas).toEqual({ width: 601, height: 400, style: { width: "300.5px", height: "200px" } });
    expect(ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    expect(size).toEqual({ width: 300.5, height: 200, dpr: 2 });
  });

  it("maxDpr로 상한을 둔다", () => {
    const canvas = fakeCanvas();
    const { dpr } = sizeCanvas(canvas, { setTransform: vi.fn() }, 100, 100, { devicePixelRatio: 3, maxDpr: 2 });
    expect(dpr).toBe(2);
    expect(canvas.width).toBe(200);
  });

  it("DPR을 모르면 1로 본다", () => {
    const { dpr } = sizeCanvas(fakeCanvas(), { setTransform: vi.fn() }, 10, 10, { devicePixelRatio: 0 });
    expect(dpr).toBe(1);
  });
});
