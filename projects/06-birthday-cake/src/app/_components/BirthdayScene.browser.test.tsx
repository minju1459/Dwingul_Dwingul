import "@/shared/styles/globals.css";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import BirthdayScene from "./BirthdayScene";

test("마이크가 없으면 화면 탭 다섯 번으로 촛불이 다 꺼지고 축하가 나온다", async () => {
  vi.spyOn(navigator.mediaDevices, "getUserMedia").mockRejectedValue(new DOMException("denied", "NotAllowedError"));
  await render(<BirthdayScene />);

  await expect.element(page.getByText("박수를 치면 촛불이 하나씩 꺼져요")).toBeVisible();
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect.element(page.getByText("마이크 권한이 없어요. 화면을 탭하면 박수로 인정돼요")).toBeVisible();

  const scene = page.getByRole("main");
  for (let i = 0; i < 5; i++) {
    await userEvent.click(scene, { position: { x: 40, y: 40 } });
  }

  await expect.element(page.getByRole("heading", { name: "Happy Birthday" }), { timeout: 5000 }).toBeVisible();
  await page.getByRole("button", { name: "다시 불 켜기" }).click();
  await expect.element(page.getByRole("button", { name: "시작하기" })).toBeVisible();
});
