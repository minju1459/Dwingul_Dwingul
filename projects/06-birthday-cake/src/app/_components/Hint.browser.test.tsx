import "@/shared/styles/globals.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import Hint from "./Hint";

test("시작 전 안내 화면", async () => {
  await render(
    <div data-testid="frame" className="relative" style={{ width: 420, height: 200, background: "#000" }}>
      <Hint phase="intro" litCount={5} totalCandles={5} micState="idle" onStartListening={() => {}} />
    </div>,
  );
  // 등장 애니메이션이 끝난 뒤 찍는다.
  await new Promise((r) => setTimeout(r, 1200));
  await expect.element(page.getByTestId("frame")).toMatchScreenshot("hint-intro");
});

test("듣는 중에는 꺼진 촛불 수만큼 점이 밝다", async () => {
  await render(
    <div data-testid="frame" className="relative" style={{ width: 420, height: 200, background: "#000" }}>
      <Hint phase="listening" litCount={3} totalCandles={5} micState="listening" onStartListening={() => {}} />
    </div>,
  );
  await expect.element(page.getByText("👏 박수를 쳐 보세요")).toBeVisible();
  await expect.element(page.getByTestId("frame")).toMatchScreenshot("hint-listening");
});
