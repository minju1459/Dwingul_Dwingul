export type CanvasSize = { width: number; height: number; dpr: number };

export type SizeCanvasOptions = {
  /** 레티나에서 버퍼가 너무 커지지 않게 막는 상한. 앱마다 1, 2 등으로 정한다. */
  maxDpr?: number;
  /** 테스트용. 기본은 window.devicePixelRatio. */
  devicePixelRatio?: number;
};

type CanvasLike = Pick<HTMLCanvasElement, "width" | "height"> & {
  style: Pick<CSSStyleDeclaration, "width" | "height">;
};
type ContextLike = Pick<CanvasRenderingContext2D, "setTransform">;

/**
 * 캔버스를 CSS 크기 width×height로 보이게 하고, 실제 버퍼는 DPR배로 키운다.
 * 그리기 좌표는 CSS 픽셀 그대로 쓰면 된다.
 */
export function sizeCanvas(
  canvas: CanvasLike,
  ctx: ContextLike,
  width: number,
  height: number,
  { maxDpr = Number.POSITIVE_INFINITY, devicePixelRatio = globalThis.devicePixelRatio }: SizeCanvasOptions = {},
): CanvasSize {
  const dpr = Math.min(devicePixelRatio || 1, maxDpr);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width, height, dpr };
}
