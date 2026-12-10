// public/sfx 아래 mp3가 있으면 합성음 대신 그걸 튼다.
import { engine } from "./context";

// ─── 외부 오디오 파일 우선 사용 (유튜브에서 받은 mp3 등) ──────────────
// public/sfx/crack/crack-01.mp3 ~ crack-NN.mp3 가 있으면 그걸 micro-pop 으로 재생.
// public/sfx/sustained.mp3 가 있으면 그걸 sustained crackle 로 loop 재생.
// 둘 다 없으면 아래의 합성 사운드(playMicroPop/startCrackle) 그대로 사용.

const SAMPLE_PATHS = Array.from({ length: 12 }, (_, i) => `/sfx/crack/crack-${String(i + 1).padStart(2, "0")}.mp3`);
const SUSTAINED_PATH = "/sfx/sustained.mp3";

let availableSamples: string[] = [];
let sustainedPath: string | null = null;
let assetsChecked = false;

// sustained 는 첫 1초만 잘라서 loop. AudioBuffer 디코드 한 번만.
const SUSTAINED_LOOP_SECONDS = 1.0;
let sustainedBuffer: AudioBuffer | null = null;
let sustainedLoading: Promise<AudioBuffer | null> | null = null;
let sustainedNode: AudioBufferSourceNode | null = null;
let sustainedGain: GainNode | null = null;

export async function checkAssets() {
  if (assetsChecked) return;
  assetsChecked = true;
  if (typeof window === "undefined") return;
  const checks = await Promise.all(
    SAMPLE_PATHS.map((p) =>
      fetch(p, { method: "HEAD" })
        .then((r) => (r.ok ? p : null))
        .catch(() => null),
    ),
  );
  availableSamples = checks.filter((p): p is string => p !== null);
  try {
    const r = await fetch(SUSTAINED_PATH, { method: "HEAD" });
    if (r.ok) {
      sustainedPath = SUSTAINED_PATH;
      // 미리 디코드해 두면 첫 startCrackle 호출에서 바로 사용 가능
      const c = engine.context();
      if (c) void loadSustainedBuffer(c);
    }
  } catch {}
}

export function playSample(volume = 1): boolean {
  if (availableSamples.length === 0) return false;
  const path = availableSamples[Math.floor(Math.random() * availableSamples.length)];
  const a = new Audio(path);
  a.volume = Math.max(0, Math.min(1, volume));
  // 자연스러운 다양성 위한 미세 pitch jitter
  a.playbackRate = 0.92 + Math.random() * 0.16;
  void a.play().catch(() => {});
  return true;
}

export async function loadSustainedBuffer(c: AudioContext): Promise<AudioBuffer | null> {
  if (sustainedBuffer) return sustainedBuffer;
  if (sustainedLoading) return sustainedLoading;
  const path = sustainedPath;
  if (!path) return null;
  sustainedLoading = (async () => {
    try {
      const r = await fetch(path);
      if (!r.ok) return null;
      const arr = await r.arrayBuffer();
      const buf = await c.decodeAudioData(arr);
      sustainedBuffer = buf;
      return buf;
    } catch {
      return null;
    }
  })();
  return sustainedLoading;
}

export function startSustainedAudio(volume = 1): boolean {
  const c = engine.context();
  const mg = engine.master();
  if (!c || !mg) return false;
  if (!sustainedPath && !sustainedBuffer) return false;

  // 이미 재생 중이면 볼륨만 따라가기
  if (sustainedNode && sustainedGain) {
    sustainedGain.gain.cancelScheduledValues(c.currentTime);
    sustainedGain.gain.linearRampToValueAtTime(volume, c.currentTime + 0.05);
    return true;
  }

  // 아직 decode 안 됐으면 비동기로 시작 — 이번 호출은 false 반환해서 합성으로 잠깐 fallback
  if (!sustainedBuffer) {
    void loadSustainedBuffer(c).then((buf) => {
      if (buf && !sustainedNode) {
        // 디코드 완료 직후 자동 시작 (사용자가 아직 누르고 있으면)
        // -- 정책상 여기서는 시작하지 않음. 다음 startCrackle 호출 때 잡힘.
      }
    });
    return false;
  }

  const src = c.createBufferSource();
  src.buffer = sustainedBuffer;
  src.loop = true;
  src.loopStart = 0;
  // 파일이 1초보다 짧으면 전체를 loop, 길면 첫 1초만
  src.loopEnd = Math.min(SUSTAINED_LOOP_SECONDS, sustainedBuffer.duration);

  const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(volume, c.currentTime + 0.04);

  src.connect(g);
  g.connect(mg);
  src.start(0);

  sustainedNode = src;
  sustainedGain = g;
  return true;
}

export function stopSustainedAudio() {
  const c = engine.context();
  if (!c || !sustainedNode || !sustainedGain) return;
  const node = sustainedNode;
  const g = sustainedGain;
  const now = c.currentTime;
  g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(g.gain.value, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  try {
    node.stop(now + 0.22);
  } catch {}
  sustainedNode = null;
  sustainedGain = null;
}

export function needsSustainedDecode() {
  return sustainedPath !== null && sustainedBuffer === null;
}
