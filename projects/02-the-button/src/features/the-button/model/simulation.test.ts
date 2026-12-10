import { describe, expect, it } from "vitest";
import { driftAwake, MIN_AWAKE, nextRemoteDelay, REMOTE_MAX_MS, REMOTE_MIN_MS } from "./simulation";

describe("nextRemoteDelay", () => {
  it("간격은 1.8초에서 7초 사이다", () => {
    expect(nextRemoteDelay(() => 0)).toBe(REMOTE_MIN_MS);
    expect(nextRemoteDelay(() => 0.999)).toBeLessThan(REMOTE_MAX_MS);
    expect(nextRemoteDelay(() => 0.5)).toBe(4_400);
  });
});

describe("driftAwake", () => {
  it("접속자 수는 -3에서 +3만큼 움직인다", () => {
    expect(driftAwake(1_000, () => 0)).toBe(997);
    expect(driftAwake(1_000, () => 0.5)).toBe(1_000);
    expect(driftAwake(1_000, () => 0.999)).toBe(1_003);
  });

  it(`${MIN_AWAKE}명 아래로는 내려가지 않는다`, () => {
    expect(driftAwake(MIN_AWAKE, () => 0)).toBe(MIN_AWAKE);
  });
});
