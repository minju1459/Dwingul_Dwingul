import { describe, expect, test, vi } from "vitest";
import { createAudioEngine } from "./engine";

function fakeCtor(initialState: AudioContextState = "running") {
  const made: FakeContext[] = [];
  class FakeContext {
    state: AudioContextState = initialState;
    currentTime = 3;
    destination = { name: "destination" };
    gain = { value: -1, setTargetAtTime: vi.fn() };
    connected: unknown = null;
    resume = vi.fn(async () => {
      this.state = "running";
    });
    createGain() {
      return { gain: this.gain, connect: (d: unknown) => (this.connected = d) };
    }
    constructor() {
      made.push(this);
    }
  }
  return { Ctor: FakeContext as unknown as new () => AudioContext, made };
}

describe("createAudioEngine", () => {
  test("Web Audio가 없으면 null", () => {
    const engine = createAudioEngine({ getContextCtor: () => undefined });
    expect(engine.ensure()).toBeNull();
    expect(engine.context()).toBeNull();
  });

  test("처음 한 번만 만들고 마스터 게인을 destination에 잇는다", () => {
    const { Ctor, made } = fakeCtor();
    const engine = createAudioEngine({ volume: 0.85, getContextCtor: () => Ctor });
    const a = engine.ensure();
    const b = engine.ensure();
    expect(a).toBe(b);
    expect(made).toHaveLength(1);
    expect(made[0].gain.value).toBe(0.85);
    expect(made[0].connected).toBe(made[0].destination);
    expect(engine.master()).not.toBeNull();
  });

  test("멈춘 컨텍스트는 resume을 걸고, ensureRunning은 끝날 때까지 기다린다", async () => {
    const { Ctor, made } = fakeCtor("suspended");
    const engine = createAudioEngine({ getContextCtor: () => Ctor });
    const c = await engine.ensureRunning();
    expect(made[0].resume).toHaveBeenCalled();
    expect(c?.state).toBe("running");
  });

  test("만들기 전 setVolume은 시작값이 되고, 만든 뒤에는 부드럽게 바뀐다", () => {
    const { Ctor, made } = fakeCtor();
    const engine = createAudioEngine({ volume: 0.9, getContextCtor: () => Ctor });
    engine.setVolume(0);
    engine.ensure();
    expect(made[0].gain.value).toBe(0);
    engine.setVolume(0.9);
    expect(made[0].gain.setTargetAtTime).toHaveBeenCalledWith(0.9, 3, 0.05);
  });

  test("생성자가 던지면 null", () => {
    const engine = createAudioEngine({
      getContextCtor: () =>
        class {
          constructor() {
            throw new Error("no audio");
          }
        } as unknown as new () => AudioContext,
    });
    expect(engine.ensure()).toBeNull();
  });
});
