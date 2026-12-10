import "@/shared/styles/globals.css";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { MuteButton } from "./MuteButton";

test("꺼진 상태와 켜진 상태의 음소거 버튼", async () => {
  const onToggle = vi.fn();
  const screen = await render(<MuteButton muted onToggle={onToggle} />);
  const button = page.getByRole("button", { name: "빗소리 켜기" });
  await expect.element(button).toMatchScreenshot("mute-off");

  await button.click();
  expect(onToggle).toHaveBeenCalledTimes(1);

  await screen.rerender(<MuteButton muted={false} onToggle={onToggle} />);
  await expect.element(page.getByRole("button", { name: "빗소리 끄기" })).toMatchScreenshot("mute-on");
});
