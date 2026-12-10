import { describe, expect, it } from "vitest";
import { mockRepository, pickRandomLetter } from "./mock-letters";

describe("pickRandomLetter", () => {
  it("본문과 체인 번호가 있는 편지를 돌려준다", () => {
    const letter = pickRandomLetter();
    expect(letter.body.length).toBeGreaterThan(0);
    expect(letter.chainNumber).toBeGreaterThanOrEqual(800);
    expect(letter.chainNumber).toBeLessThan(2500);
  });
});

describe("mockRepository", () => {
  it("보낸 편지에 mock id를 붙인다", async () => {
    const { id } = await mockRepository.sendLetter("열 글자가 넘는 편지 본문");
    expect(id).toMatch(/^mock-\d+$/);
  });
});
