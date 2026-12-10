# 08 · WAKPPU

<img src="../../docs/screens/08.webp" alt="WAKPPU" width="360" />

딱딱한 왁스 겉면을 꾹 누르면 오도독 부서지는 왁뿌 시뮬레이터입니다. 그래픽보다 손맛과 소리를 우선으로 설계했습니다.
무지개 도넛, 청사과, 초코민트 중에 고르거나 모양·색·소리 톤을 골라 직접 만들 수 있습니다. 100번째로 부수면 황금 왁뿌가 나옵니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 색·왁뿌 종류 단위 테스트, 부순 횟수 저장, 고르기 줄 스크린샷 (Chrome 필요)
pnpm build
```

## 어떻게 동작하나

```
멀쩡함 → 작은 균열 → 균열 확대 → 파편 → 슬라임 노출 → 완파 → (다시 만들기)
```

- 누르고 있는 동안 진행도가 차서 단계가 올라갑니다. 여러 손가락으로 눌러도 각각 따로 셉니다.
- 소리는 `public/sfx/sustained.mp3`를 누르는 동안 이어서 재생합니다. `public/sfx/crack/crack-01.mp3`처럼 짧은 균열음을 넣으면 함께 섞입니다. Web Audio 합성 코드도 남아 있지만 지금은 꺼 두었습니다.
- 캔버스 크기 맞춤·프레임 루프는 `packages/canvas`, AudioContext와 마스터 볼륨은 `packages/audio`를 씁니다.

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · framer-motion · Canvas 2D · Web Audio · Vitest
