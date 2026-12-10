type AudioContextCtor = new () => AudioContext;

export type AudioEngineOptions = {
  /** 마스터 게인 시작값. 음소거로 시작하면 0. */
  volume?: number;
  /** 테스트용 주입. 기본은 window.AudioContext, 없으면 webkitAudioContext. */
  getContextCtor?: () => AudioContextCtor | undefined;
};

export type AudioEngine = {
  /** 처음 부르면 AudioContext와 마스터 게인을 만든다. 멈춰 있으면 resume을 건다. Web Audio가 없으면 null. */
  ensure: () => AudioContext | null;
  /** ensure 후 resume이 끝날 때까지 기다린다. 모바일 사파리처럼 첫 터치 안에서만 풀리는 환경용. */
  ensureRunning: () => Promise<AudioContext | null>;
  /** 만들어진 컨텍스트. 아직이면 null. */
  context: () => AudioContext | null;
  /** 모든 소리가 지나가는 마스터 게인. 아직이면 null. */
  master: () => GainNode | null;
  /** 마스터 볼륨. 만들어지기 전에 불러도 값이 남는다. 이미 있으면 50ms 걸쳐 부드럽게 바꾼다. */
  setVolume: (volume: number) => void;
};

function defaultCtor(): AudioContextCtor | undefined {
  if (typeof window === "undefined") return undefined;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
}

/**
 * 브라우저는 사용자 입력 전에는 소리를 막는다. 그래서 AudioContext는 모듈을 불러올 때가 아니라
 * 첫 클릭·터치 처리 안에서 ensure()로 만든다.
 */
export function createAudioEngine({ volume = 1, getContextCtor = defaultCtor }: AudioEngineOptions = {}): AudioEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let currentVolume = volume;

  const ensure = () => {
    if (!ctx) {
      const Ctor = getContextCtor();
      if (!Ctor) return null;
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
      master = ctx.createGain();
      master.gain.value = currentVolume;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  };

  return {
    ensure,
    ensureRunning: async () => {
      const c = ensure();
      if (!c) return null;
      if (c.state === "suspended") {
        try {
          await c.resume();
        } catch {}
      }
      return c;
    },
    context: () => ctx,
    master: () => master,
    setVolume: (v) => {
      currentVolume = v;
      if (ctx && master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
    },
  };
}
