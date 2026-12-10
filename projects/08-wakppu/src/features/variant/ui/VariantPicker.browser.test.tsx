import "@/shared/styles/globals.css";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { VARIANTS } from "@/shared/model/variants";
import VariantPicker from "./VariantPicker";

test("왁뿌 고르기 줄", async () => {
  const onSelect = vi.fn();
  const onOpenCustom = vi.fn();
  await render(
    <div data-testid="frame" style={{ display: "inline-block", padding: "12px 12px 28px", background: "#000" }}>
      <VariantPicker current={VARIANTS[0]} onSelect={onSelect} onOpenCustom={onOpenCustom} />
    </div>,
  );
  await expect.element(page.getByTestId("frame")).toMatchScreenshot("picker");

  await page.getByRole("button", { name: "초코민트" }).click();
  expect(onSelect).toHaveBeenCalledWith(VARIANTS[2]);
});
