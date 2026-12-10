import "@/shared/styles/globals.css";
import type { CSSProperties } from "react";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { BigButton } from "./BigButton";
import { LiveStats } from "./LiveStats";

const state = { awakeCount: 1_284, totalPresses: 1_284_207, lastPressedAt: new Date(2026, 0, 1, 3, 7, 9) };

// Noto Sans KR은 Google Fonts에서 받아서, 네트워크에 따라 글꼴이 바뀌어 비교가 흔들린다.
// 테스트에서는 기본 글꼴로 고정한다.
const localFont = { "--font-display": "-apple-system, BlinkMacSystemFont, sans-serif" } as CSSProperties;

test("통계와 빨간 버튼이 그대로다", async () => {
  await render(
    <div
      data-testid="stage"
      style={{ ...localFont, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}
    >
      <LiveStats state={state} />
      <BigButton onPress={() => {}} remotePressCount={0} />
    </div>,
  );
  await document.fonts.ready;
  await expect.element(page.getByTestId("stage")).toMatchScreenshot("the-button");
});
