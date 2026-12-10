import { type Song, shuffledDeck } from "./songs";

const sameSong = (a: Song, b: Song) => a.artist === b.artist && a.title === b.title;

/**
 * 덱에서 다음 곡을 하나 뽑는다. 덱이 비면 새로 섞고,
 * 새 덱 첫 곡이 직전 곡과 같으면 두 번째 곡과 자리를 바꾼다.
 */
export function drawNextSong(
  deck: Song[],
  last: Song | null,
  reshuffle: () => Song[] = shuffledDeck,
): { song: Song; deck: Song[] } {
  let next = deck;
  if (next.length === 0) {
    next = reshuffle();
    if (last && next.length > 1 && sameSong(next[0], last)) {
      next = [next[1], next[0], ...next.slice(2)];
    }
  }
  const [song, ...rest] = next;
  if (!song) throw new Error("songs.ts에 곡이 하나도 없다");
  return { song, deck: rest };
}
