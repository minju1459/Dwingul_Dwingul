import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { SongCard } from "./SongCard";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

test("곡 카드는 잠깐 보였다가 스스로 닫힌다", async () => {
  const onClose = vi.fn();
  const screen = await render(<SongCard song={{ artist: "에픽하이", title: "우산" }} onClose={onClose} />);

  await expect.element(screen.getByText("우산")).toBeInTheDocument();
  vi.advanceTimersByTime(849);
  expect(onClose).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});
