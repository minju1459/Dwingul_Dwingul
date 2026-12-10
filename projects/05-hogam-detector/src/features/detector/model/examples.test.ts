import { expect, test } from "vitest";
import { pickMock } from "./examples";

test("같은 입력이면 같은 mock 결과", () => {
  expect(pickMock("맨날 내 스토리 봐")).toBe(pickMock("맨날 내 스토리 봐"));
});

test("빈 문자열도 결과를 준다", () => {
  expect(pickMock("").headline.length).toBeGreaterThan(0);
});
