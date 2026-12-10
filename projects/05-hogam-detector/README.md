# 05 · 호감판독기

<img src="../../docs/screens/05.webp" alt="호감판독기" width="360" />

그 사람이 오늘 한 행동을 적으면 AI가 진지한 척 차갑게 판독합니다. 결과는 대체로 "호감 아님."입니다.
희망회로와 현실 가능성 게이지가 함께 나오고, 결과를 복사하거나 공유할 수 있습니다.

## 실행

레포 루트에서 한 번 `pnpm install` 한 뒤, 이 폴더에서

```bash
cp .env.example .env.local   # GOOGLE_API_KEY를 넣으면 실제 AI가 답합니다
pnpm dev                     # http://localhost:3000
pnpm test                    # 응답 정리 단위 테스트 + 결과 카드 스크린샷 비교 (Chrome 필요)
pnpm build
```

키가 없어도 동작합니다. 이때는 [examples.ts](src/features/detector/model/examples.ts)의 준비된 답 중 하나를 입력에 따라 고릅니다. Gemini 호출이 실패하거나 응답 형식이 깨져도 같은 경로로 갑니다.

키는 [Google AI Studio](https://aistudio.google.com/app/apikey)에서 발급합니다. 모델은 `GEMINI_MODEL`로 바꿀 수 있고 기본값은 `gemini-2.5-flash`입니다.

## 어떻게 동작하나

- `POST /api/detect`에 `{ "situation": "..." }`를 보냅니다. 300자까지 받습니다.
- 서버가 `openai` SDK로 Gemini의 OpenAI 호환 엔드포인트를 호출합니다. 그래서 실제 응답이어도 `source`는 `"openai"`입니다.
- AI 말투(반말, "~임." 끝맺음, 너무 따뜻하지 않게)는 [prompts.ts](src/features/detector/api/prompts.ts) 한 곳에서 정합니다.

## 만든 재료

Next.js 16 (React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · Gemini (openai SDK) · Vitest
