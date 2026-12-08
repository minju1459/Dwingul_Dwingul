// 소리 파일 없이 Web Audio로 직접 만드는 효과음과 오르골 배경음.
// 브라우저 정책상 첫 클릭 뒤에 unlock()을 불러야 소리가 난다.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let fireGain: GainNode | null = null;
let musicTimer: ReturnType<typeof setTimeout> | null = null;
let muted = false;

function makeNoise(c: AudioContext) {
  const b = c.createBuffer(1, c.sampleRate * 1, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

export function unlock() {
  if (ctx) {
    if (ctx.state === "suspended") void ctx.resume();
    return;
  }
  try {
    ctx = new AudioContext();
  } catch {
    return;
  }
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  noise = makeNoise(ctx);
  startFire();
  startMusic();
}

export function setMuted(m: boolean) {
  muted = m;
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05);
}

function burst(opts: { freq: number; q: number; dur: number; vol: number; type?: BiquadFilterType; delay?: number }) {
  if (!ctx || !master || !noise) return;
  const t = ctx.currentTime + (opts.delay ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = opts.type ?? "bandpass";
  f.frequency.value = opts.freq;
  f.Q.value = opts.q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(opts.vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 0.5);
  src.stop(t + opts.dur + 0.05);
}

function tone(freq: number, dur: number, vol: number, delay = 0, type: OscillatorType = "sine", dest?: AudioNode) {
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest ?? master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** 모닥불: 낮은 바람 소리 + 타닥타닥. 거리에 따라 setFireVolume으로 크기 조절 */
function startFire() {
  if (!ctx || !master || !noise) return;
  fireGain = ctx.createGain();
  fireGain.gain.value = 0;
  fireGain.connect(master);
  const bed = ctx.createBufferSource();
  bed.buffer = noise;
  bed.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  const bg = ctx.createGain();
  bg.gain.value = 0.18;
  bed.connect(lp).connect(bg).connect(fireGain);
  bed.start();
  const crackle = () => {
    if (!ctx || !noise || !fireGain) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800 + Math.random() * 2500;
    const g = ctx.createGain();
    const v = 0.15 + Math.random() * 0.35;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.02 + Math.random() * 0.05);
    src.connect(hp).connect(g).connect(fireGain);
    src.start(t, Math.random());
    src.stop(t + 0.1);
    setTimeout(crackle, 40 + Math.random() * 260);
  };
  crackle();
}

export function setFireVolume(v: number) {
  if (fireGain && ctx) fireGain.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), ctx.currentTime, 0.2);
}

/** 오르골 배경음: 펜타토닉으로 만든 잔잔한 반복 멜로디 (직접 작곡) */
const MELODY = [
  [76, 1],
  [79, 1],
  [81, 2],
  [79, 1],
  [76, 1],
  [74, 2],
  [72, 1],
  [74, 1],
  [76, 2],
  [79, 2],
  [74, 4],
  [76, 1],
  [79, 1],
  [81, 2],
  [84, 1],
  [81, 1],
  [79, 2],
  [76, 1],
  [74, 1],
  [72, 2],
  [74, 2],
  [72, 4],
] as const;
const BASS = [48, 55, 52, 55, 45, 52, 50, 55];

function startMusic() {
  const beat = 60 / 84;
  const play = () => {
    if (!ctx) return;
    let t = 0;
    const bus = ctx.createGain();
    bus.gain.value = 0.07;
    bus.connect(master as GainNode);
    for (const [n, len] of MELODY) {
      const f = 440 * 2 ** ((n - 69) / 12);
      tone(f, 1.6, 0.9, t, "sine", bus);
      tone(f * 2, 0.6, 0.25, t, "triangle", bus);
      t += len * beat * 0.5;
    }
    BASS.forEach((n, i) => {
      tone(440 * 2 ** ((n - 69) / 12), 2.2, 0.5, i * beat * 2, "sine", bus);
    });
    musicTimer = setTimeout(play, t * 1000 + 2500);
  };
  musicTimer = setTimeout(play, 1200);
}

export function stopAll() {
  if (musicTimer) clearTimeout(musicTimer);
}

export const sfx = {
  step: () => burst({ freq: 1300 + Math.random() * 900, q: 0.9, dur: 0.09, vol: 0.12 }),
  pop: () => tone(880 + Math.random() * 120, 0.18, 0.12, 0, "triangle"),
  bell: () => {
    for (let i = 0; i < 3; i++) {
      tone(1046, 1.6, 0.18, i * 0.32);
      tone(1568, 1.2, 0.08, i * 0.32);
      tone(2637, 0.6, 0.04, i * 0.32);
    }
  },
  chime: () => {
    tone(1318, 0.9, 0.1);
    tone(1760, 0.9, 0.08, 0.12);
  },
  sip: () => burst({ freq: 700, q: 2, dur: 0.25, vol: 0.12, type: "bandpass" }),
  whoosh: () => burst({ freq: 900, q: 0.6, dur: 0.22, vol: 0.12, type: "bandpass" }),
  thud: (v = 0.35) => burst({ freq: 380, q: 0.7, dur: 0.18, vol: v, type: "lowpass" }),
  pack: () => burst({ freq: 2200, q: 1.2, dur: 0.14, vol: 0.16 }),
  toast: () => {
    tone(523, 0.3, 0.12);
    tone(659, 0.3, 0.12, 0.1);
    tone(784, 0.5, 0.12, 0.2);
  },
};
