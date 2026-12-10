import "@/shared/styles/globals.css";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { DetectResult } from "../model/types";
import { ResultCard } from "./ResultCard";

const result: DetectResult = {
  verdict: "호감_아님",
  headline: "호감 아님.",
  lines: ["그냥 위생 관리해준 거임.", "친구한테도 똑같이 함.", "착각 ㄴㄴ."],
  hopeMeter: 14,
  realityMeter: 8,
  coldness: "AI 냉정도: 연애 세포 소멸 상태",
};

test("결과 카드 화면", async () => {
  await render(
    <div data-testid="frame" style={{ width: 420 }}>
      <ResultCard situation="얘가 오늘 입에 뭐 묻은 거 떼줬어" result={result} onReset={() => {}} />
    </div>,
  );
  // 등장 애니메이션이 끝난 뒤 찍는다.
  await new Promise((r) => setTimeout(r, 600));
  await expect.element(page.getByRole("heading", { name: "호감 아님." })).toBeVisible();
  await expect.element(page.getByText("호감 아님", { exact: true })).toBeVisible();
  await expect.element(page.getByTestId("frame")).toMatchScreenshot("result-card");
});

test("결과 복사는 지금 주소를 붙여 클립보드에 쓴다", async () => {
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  const onReset = vi.fn();
  await render(<ResultCard situation="맨날 내 스토리 봐" result={result} onReset={onReset} />);

  await page.getByRole("button", { name: "결과 복사" }).click();
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining(`👉 ${window.location.origin}`));
  await expect.element(page.getByRole("button", { name: "복사됨!" })).toBeVisible();

  await page.getByRole("button", { name: "다른 상황도 적어봐" }).click();
  expect(onReset).toHaveBeenCalledTimes(1);
});
