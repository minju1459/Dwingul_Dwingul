import { NextResponse } from "next/server";
import { detect } from "@/features/detector/api/detect";
import type { DetectResponse } from "@/features/detector/model/types";

export const runtime = "nodejs";

const MAX_INPUT_LEN = 300;

export async function POST(request: Request): Promise<NextResponse<DetectResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "본문 파싱 실패" }, { status: 400 });
  }

  const situation =
    typeof (body as { situation?: unknown })?.situation === "string"
      ? ((body as { situation: string }).situation || "").trim()
      : "";

  if (!situation) {
    return NextResponse.json({ ok: false, error: "상황을 입력해줘." }, { status: 400 });
  }
  if (situation.length > MAX_INPUT_LEN) {
    return NextResponse.json({ ok: false, error: `너무 길어. ${MAX_INPUT_LEN}자 이내로.` }, { status: 400 });
  }

  return NextResponse.json(await detect(situation));
}
