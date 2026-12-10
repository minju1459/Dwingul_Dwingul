import { expect, test } from "vitest";
import { makeNoiseBuffer } from "./noise";

function fakeCtx(sampleRate: number) {
  return {
    sampleRate,
    createBuffer: (_channels: number, length: number, rate: number) => {
      const data = new Float32Array(length);
      return { length, sampleRate: rate, getChannelData: () => data } as unknown as AudioBuffer;
    },
  };
}

test("길이는 초 × 샘플레이트(내림), 최소 1", () => {
  expect(makeNoiseBuffer(fakeCtx(48000), 1).length).toBe(48000);
  expect(makeNoiseBuffer(fakeCtx(44100), 0.5).length).toBe(22050);
  expect(makeNoiseBuffer(fakeCtx(44100), 0).length).toBe(1);
});

test("기본 샘플은 -1 ~ 1", () => {
  const data = makeNoiseBuffer(fakeCtx(1000), 1).getChannelData(0);
  for (const v of data) {
    expect(v).toBeGreaterThanOrEqual(-1);
    expect(v).toBeLessThan(1);
  }
});

test("샘플 함수를 바꿀 수 있다", () => {
  const data = makeNoiseBuffer(fakeCtx(10), 1, () => 0.5).getChannelData(0);
  expect([...data]).toEqual(Array(10).fill(0.5));
});
