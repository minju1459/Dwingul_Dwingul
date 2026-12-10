import "@/shared/styles/globals.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import PixelCharacter from "./PixelCharacter";

test("멈춰 있는 픽셀 주인공", async () => {
  await render(
    <div data-testid="frame" style={{ display: "inline-block", padding: 8, background: "#3c3c46" }}>
      <PixelCharacter isMoving={false} />
    </div>,
  );
  await expect.element(page.getByTestId("frame")).toMatchScreenshot("character-idle");
});
