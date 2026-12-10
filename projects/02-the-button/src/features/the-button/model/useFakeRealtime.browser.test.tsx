import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { renderHook } from "vitest-browser-react";
import { REMOTE_MAX_MS } from "./simulation";
import { useFakeRealtime } from "./useFakeRealtime";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

test("다른 사람이 누르면 숫자, 횟수, 콜백이 같이 움직인다", async () => {
  const onRemotePress = vi.fn();
  const { result, act } = await renderHook(() => useFakeRealtime({ onRemotePress }));
  const before = result.current.state.totalPresses;

  await act(() => vi.advanceTimersByTime(REMOTE_MAX_MS));

  expect(onRemotePress).toHaveBeenCalledTimes(1);
  expect(result.current.remotePressCount).toBe(1);
  expect(result.current.state.totalPresses).toBe(before + 1);
  expect(result.current.lastPress?.origin).toBe("remote");
});

test("내가 누르면 숫자만 오르고 다른 사람 횟수는 그대로다", async () => {
  const { result, act } = await renderHook(() => useFakeRealtime());
  const before = result.current.state.totalPresses;

  await act(() => result.current.pressLocal());

  expect(result.current.state.totalPresses).toBe(before + 1);
  expect(result.current.remotePressCount).toBe(0);
  expect(result.current.lastPress?.origin).toBe("self");
});

test("화면을 떠나면 더 이상 다른 사람 누름이 오지 않는다", async () => {
  const onRemotePress = vi.fn();
  const { unmount } = await renderHook(() => useFakeRealtime({ onRemotePress }));

  await unmount();
  vi.advanceTimersByTime(REMOTE_MAX_MS * 3);

  expect(onRemotePress).not.toHaveBeenCalled();
});
