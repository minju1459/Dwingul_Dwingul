import "@/shared/styles/globals.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { BootScreen } from "./BootScreen";

test("부팅 화면이 그대로다", async () => {
  await render(<BootScreen onStart={() => {}} />);
  await document.fonts.ready;
  await expect.element(page.getByRole("button", { name: "시작하기" })).toMatchScreenshot("boot-screen");
});
