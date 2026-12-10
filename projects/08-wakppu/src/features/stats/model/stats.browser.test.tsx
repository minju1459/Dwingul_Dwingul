import { beforeEach, expect, test, vi } from "vitest";
import { addBreak, getTotal, subscribeTotal } from "./stats";

beforeEach(() => {
  localStorage.clear();
});

test("저장된 값이 없으면 0, 깨진 값이어도 0", () => {
  expect(getTotal()).toBe(0);
  localStorage.setItem("wakppu:stats:v1", "{깨짐");
  expect(getTotal()).toBe(0);
});

test("부술 때마다 1씩 늘어 저장되고 구독자에게 알린다", () => {
  localStorage.setItem("wakppu:stats:v1", JSON.stringify({ total: 99 }));
  const listener = vi.fn();
  const unsubscribe = subscribeTotal(listener);

  addBreak();
  expect(getTotal()).toBe(100);
  expect(localStorage.getItem("wakppu:stats:v1")).toBe('{"total":100}');
  expect(listener).toHaveBeenCalledTimes(1);

  unsubscribe();
  addBreak();
  expect(listener).toHaveBeenCalledTimes(1);
});

test("저장이 막혀도 이 탭 안에서는 계속 센다", () => {
  const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("quota", "QuotaExceededError");
  });
  addBreak();
  addBreak();
  expect(getTotal()).toBe(2);
  setItem.mockRestore();
});
