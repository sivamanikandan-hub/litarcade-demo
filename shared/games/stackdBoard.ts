/**
 * StackD falling-letter board, shared by the server (which decides) and the phone (which draws).
 * Pure functions only: the same inputs always give the same board on both sides.
 *
 * 6 columns x 8 rows. The game starts with 15 letters and one more falls every second into
 * the shortest column. Used tiles disappear and the column above slides down. When the board
 * is full, letters that are due wait and fall as soon as a word frees space, so none is lost.
 * Mechanic from the live game (LetterFallGame) and the Face-Off repo (lib/games/stackd.js).
 */
export const STACKD_COLUMNS = 6;
export const STACKD_ROWS = 8;
export const STACKD_START_LETTERS = 15;
export const STACKD_DROP_MS = 1_000;

/** One tile. `id` is its position in the day's letter feed, so it never changes. */
export interface StackdTile {
  readonly id: number;
  readonly letter: string;
}

export interface StackdBoard {
  /** Bottom tile first in each column. */
  readonly columns: readonly (readonly StackdTile[])[];
  /** How many letters of the feed have fallen so far. */
  readonly dropped: number;
}

export function emptyStackdBoard(): StackdBoard {
  return { columns: Array.from({ length: STACKD_COLUMNS }, () => []), dropped: 0 };
}

/** Letters that should have fallen by `elapsedMs` after the game started. */
export function lettersDue(elapsedMs: number): number {
  return STACKD_START_LETTERS + Math.floor(Math.max(0, elapsedMs) / STACKD_DROP_MS);
}

/** Drops every letter that is due by `elapsedMs` while there is room. Returns a new board. */
export function dropDueLetters(board: StackdBoard, feed: readonly string[], salt: number, elapsedMs: number): StackdBoard {
  const columns = board.columns.map((column) => column.slice());
  let dropped = board.dropped;
  const due = Math.min(lettersDue(elapsedMs), feed.length);
  while (dropped < due && tileCount(columns) < STACKD_COLUMNS * STACKD_ROWS) {
    const target = landingColumn(columns, salt, dropped);
    columns[target]?.push({ id: dropped, letter: feed[dropped] ?? "" });
    dropped += 1;
  }
  return { columns, dropped };
}

/** Removes the tiles a word used. Columns close up. */
export function removeTiles(board: StackdBoard, ids: ReadonlySet<number>): StackdBoard {
  return { columns: board.columns.map((column) => column.filter((tile) => !ids.has(tile.id))), dropped: board.dropped };
}

/** Finds tiles by id. Returns null if any id is not on the board. */
export function lettersFor(board: StackdBoard, ids: readonly number[]): string | null {
  const byId = new Map<number, string>();
  for (const column of board.columns) for (const tile of column) byId.set(tile.id, tile.letter);
  let word = "";
  for (const id of ids) {
    const letter = byId.get(id);
    if (letter === undefined) return null;
    word += letter;
  }
  return word;
}

function tileCount(columns: readonly (readonly StackdTile[])[]): number {
  return columns.reduce((total, column) => total + column.length, 0);
}

/** Shortest column; ties are split by a fixed hash of (salt, letter number), so both sides agree. */
function landingColumn(columns: readonly (readonly StackdTile[])[], salt: number, letterNumber: number): number {
  const lowest = Math.min(...columns.map((column) => column.length));
  const shortest = columns.flatMap((column, index) => (column.length === lowest ? [index] : []));
  return shortest[mix(salt, letterNumber) % shortest.length] ?? 0;
}

function mix(a: number, b: number): number {
  let h = Math.imul((a ^ 0x9e3779b9) + b, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
