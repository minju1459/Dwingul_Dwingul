---
paths:
  - "projects/05-hogam-detector/**"
---

# 05 호감판독기 규칙

- 톤은 "진지한 척하는 웃긴 서비스"다. 너무 따뜻하면 재미가 없다.
- AI 답변 스타일은 `src/features/detector/api/prompts.ts`의 `SYSTEM_PROMPT` 한 곳에서만 바꾼다.
- `openai` SDK를 쓰지만 `baseURL`은 Gemini의 OpenAI 호환 엔드포인트다. 키는 `GOOGLE_API_KEY`, 모델은 `GEMINI_MODEL`.
- 키가 없으면 mock으로 답한다. 데모와 스크린샷이 이 경로를 쓰니 지우지 않는다. mock 데이터는 `src/features/detector/model/examples.ts`.
- 응답은 항상 JSON 스키마다. 형식이 깨지면 `model/normalize.ts`의 `normalize()`가 null을 주고 mock으로 돌린다.
- API 키는 서버에서만 읽는다(`features/detector/api/detect.ts`, 라우트 `src/app/api/detect/`에서만 부른다). 클라이언트 컴포넌트에 `process.env`를 쓰지 않는다.
