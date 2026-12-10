import OpenAI from "openai";
import { pickMock } from "../model/examples";
import { extractJson, normalize } from "../model/normalize";
import type { DetectResponse } from "../model/types";
import { buildUserPrompt, SYSTEM_PROMPT } from "./prompts";

// 서버(라우트 핸들러)에서만 부른다. 키를 읽기 때문에 클라이언트 컴포넌트에서 import 하지 않는다.
export async function detect(situation: string): Promise<DetectResponse> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    // 키 없으면 mock으로 동작 — 로컬 개발용.
    return {
      ok: true,
      source: "mock",
      data: pickMock(situation),
    };
  }

  try {
    // Gemini의 OpenAI 호환 엔드포인트 사용.
    // https://ai.google.dev/gemini-api/docs/openai
    const client = new OpenAI({
      apiKey,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    });
    const completion = await client.chat.completions.create({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      temperature: 0.9,
      max_tokens: 400,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(situation) },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const parsed = extractJson(content);
    const result = normalize(parsed);

    if (!result) {
      console.warn("[detect] 응답 정규화 실패. raw content:", content);
      return {
        ok: true,
        source: "mock",
        data: pickMock(situation),
      };
    }

    return { ok: true, source: "openai", data: result };
  } catch (err) {
    console.error("[detect] Gemini 호출 실패:", err);
    // 외부 API 실패해도 사용자한테는 mock으로라도 응답.
    return {
      ok: true,
      source: "mock",
      data: pickMock(situation),
    };
  }
}
