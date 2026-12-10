# @dwingul/audio

08 왁뿌와 09 눈덩이 마을에 똑같이 있던 Web Audio 준비 코드를 모았다. React 없이 쓴다.

- `createAudioEngine({ volume })`: AudioContext와 마스터 게인을 첫 사용자 입력 때 만든다. `ensure()`, `ensureRunning()`, `setVolume()`
- `makeNoiseBuffer(ctx, seconds, sample?)`: 효과음 재료로 쓰는 모노 노이즈 버퍼

소리를 어떻게 합성할지(균열음, 오르골)는 앱에 남긴다.
