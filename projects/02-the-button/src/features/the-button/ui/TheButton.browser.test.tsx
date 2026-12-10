import "@/shared/styles/globals.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { BigButton } from "./BigButton";
import { LiveStats } from "./LiveStats";

const state = { awakeCount: 1_284, totalPresses: 1_284_207, lastPressedAt: new Date(2026, 0, 1, 3, 7, 9) };

test("통계와 빨간 버튼이 그대로다", async () => {
  await render(
    <div data-testid="stage" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <LiveStats state={state} />
      <BigButton onPress={() => {}} remotePressCount={0} />
    </div>,
  );
  await document.fonts.ready;
  await expect.element(page.getByTestId("stage")).toMatchScreenshot("the-button");
});
