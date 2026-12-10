import { describe, expect, it } from "vitest";
import { drawNextSong } from "./deck";
import { SONGS, type Song } from "./songs";

const a: Song = { artist: "A", title: "1" };
const b: Song = { artist: "B", title: "2" };
const c: Song = { artist: "C", title: "3" };

describe("drawNextSong", () => {
  it("덱 맨 앞 곡을 꺼내고 나머지를 돌려준다", () => {
    expect(drawNextSong([a, b, c], null)).toEqual({ song: a, deck: [b, c] });
  });

  it("덱이 비면 새로 섞는다", () => {
    expect(drawNextSong([], null, () => [b, c])).toEqual({ song: b, deck: [c] });
  });

  it("새 덱 첫 곡이 직전 곡과 같으면 두 번째 곡을 먼저 낸다", () => {
    expect(drawNextSong([], a, () => [a, b, c])).toEqual({ song: b, deck: [a, c] });
  });

  it("한 바퀴 도는 동안 같은 곡이 두 번 나오지 않는다", () => {
    let deck: Song[] = [];
    let last: Song | null = null;
    const seen = new Set<string>();
    for (let i = 0; i < SONGS.length; i++) {
      ({ song: last, deck } = drawNextSong(deck, last));
      seen.add(`${last.artist}/${last.title}`);
    }
    expect(seen.size).toBe(SONGS.length);
  });

  it("곡이 하나도 없으면 바로 알려준다", () => {
    expect(() => drawNextSong([], null, () => [])).toThrow();
  });
});
