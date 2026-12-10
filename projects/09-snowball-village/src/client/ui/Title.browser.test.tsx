import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "../styles.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { useGame } from "../store";
import { Title } from "./Title";

test("타이틀 화면, 놀러 가기를 누르면 캐릭터 선택으로", async () => {
  await render(<Title />);
  await expect.element(page.getByRole("img", { name: "눈덩이 마을" })).toBeVisible();
  await document.fonts.ready;
  // 등장 애니메이션(fade-up)이 끝난 뒤 찍는다.
  await new Promise((r) => setTimeout(r, 1200));
  await expect.element(page.getByRole("main")).toMatchScreenshot("title");

  await page.getByRole("button", { name: /놀러 가기/ }).click();
  expect(useGame.getState().screen).toBe("select");
});
