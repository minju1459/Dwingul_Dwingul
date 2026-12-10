type BufferMaker = Pick<BaseAudioContext, "createBuffer" | "sampleRate">;

/** 기본 흰 노이즈 샘플: -1 ~ 1 */
export const whiteNoise = () => Math.random() * 2 - 1;

/**
 * 모노 노이즈 버퍼. 효과음(눈 밟는 소리, 균열음)을 필터로 깎아 쓸 재료다.
 * sample을 바꾸면 결을 바꿀 수 있다(예: 가끔 튀는 값을 섞기).
 */
export function makeNoiseBuffer(ctx: BufferMaker, seconds: number, sample: () => number = whiteNoise): AudioBuffer {
  const length = Math.max(1, Math.floor(seconds * ctx.sampleRate));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = sample();
  return buffer;
}
