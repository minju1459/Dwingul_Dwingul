import { createAudioEngine } from "@dwingul/audio";

// 왁뿌 소리가 모두 지나가는 AudioContext와 마스터 게인(0.85). 첫 누름 때 만들어진다.
export const engine = createAudioEngine({ volume: 0.85 });
