// 달리는 동안 하늘·땅 색을 회색에서 봄 색으로 바꾸는 보간. t는 0~1로 잘린다.
function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));
}
export type RGB = [number, number, number];
export function lerpRGB(c1: RGB, c2: RGB, t: number) {
  return `rgb(${lerp(c1[0], c2[0], t)},${lerp(c1[1], c2[1], t)},${lerp(c1[2], c2[2], t)})`;
}
