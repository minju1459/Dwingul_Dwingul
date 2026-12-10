import "@/shared/styles/globals.css";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import IpchunDialog from "./IpchunDialog";

test("엔딩 질문과 두 버튼", async () => {
  const onQuit = vi.fn();
  const onNext = vi.fn();
  await render(<IpchunDialog onQuit={onQuit} onNext={onNext} />);

  await expect.element(page.getByText("게임을 그만 하시겠습니까?")).toBeVisible();
  // 등장 애니메이션이 끝난 뒤 버튼 줄만 찍는다(배경 반짝이는 계속 움직인다).
  await new Promise((r) => setTimeout(r, 1500));
  const quit = page.getByRole("button", { name: "그만하기" });
  await expect.element(quit).toMatchScreenshot("quit-button");

  await quit.click();
  expect(onQuit).toHaveBeenCalledTimes(1);
  await page.getByRole("button", { name: /다음 에피소드/ }).click();
  expect(onNext).toHaveBeenCalledTimes(1);
});
