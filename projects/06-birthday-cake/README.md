# 06 · 생일 축하해

<img src="../../docs/screens/06.webp" alt="생일 축하해" width="360" />

박수를 치면 케이크 촛불이 하나씩 꺼집니다. 다섯 개를 다 끄면 "Happy Birthday"와 함께 색종이가 터집니다.
마이크를 쓸 수 없는 환경에서는 화면 탭을 박수로 인식합니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
pnpm dev           # http://localhost:3000
pnpm test          # 단위 테스트 + 탭으로 끝까지 가는 흐름 + 안내 문구 스크린샷 (Chrome 필요)
pnpm build
```

마이크는 localhost나 HTTPS에서만 열립니다.

## 어떻게 동작하나

- 박수 감지: 마이크 소리의 세기(RMS)가 문턱을 넘고, 직전보다 확 커졌을 때 한 번으로 셉니다. 한 박수가 여러 번 세지지 않게 250ms 동안은 무시합니다.
- 촛불: 케이크 사진(`public/cake_base.png`) 위에 캔버스로 불꽃, 잔불, 연기를 그립니다. 심지 위치는 [candleConfig.ts](src/features/cake/model/candleConfig.ts)에 사진 비율로 적혀 있어서, 사진을 바꾸면 좌표도 다시 맞춰야 합니다.
- 화면 크기 맞춤과 프레임 루프는 레포 공용 `packages/canvas`를 씁니다.

```
intro → (시작하기) → listening → (다섯 번째 박수) → celebrating → (다시 불 켜기) → intro
```

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · Canvas 2D · Web Audio · Vitest
