/**
 * Lays out crossword words in an interlocking grid. A faithful port of the live game's
 * layout engine (Lovable src/lib/generateCrosswordLayout.ts), so puzzles look the same.
 *
 * The longest word goes across in the middle; every other word must cross a placed word.
 * 50 shuffled orderings are tried and the one that places the most words wins.
 */
export type Direction = "across" | "down";

export interface WordClue {
  readonly word: string;
  readonly clue: string;
}

/** One word in the finished grid. `id` is how the phone names it, e.g. "across-3". */
export interface PlacedClue {
  readonly id: string;
  readonly number: number;
  readonly direction: Direction;
  readonly row: number;
  readonly col: number;
  readonly length: number;
  readonly clue: string;
  /** Server only. */
  readonly answer: string;
}

export interface CrosswordLayout {
  readonly rows: number;
  readonly cols: number;
  readonly clues: readonly PlacedClue[];
}

type Grid = (string | null)[][];
interface Placement {
  word: string;
  row: number;
  col: number;
  direction: Direction;
}

const step = (direction: Direction) => (direction === "down" ? { dr: 1, dc: 0 } : { dr: 0, dc: 1 });
const at = (grid: Grid, r: number, c: number): string | null => grid[r]?.[c] ?? null;

function canPlace(grid: Grid, word: string, row: number, col: number, direction: Direction, size: number): boolean {
  const { dr, dc } = step(direction);
  if (row + dr * (word.length - 1) >= size || col + dc * (word.length - 1) >= size) return false;

  for (let i = 0; i < word.length; i += 1) {
    const r = row + dr * i;
    const c = col + dc * i;
    const existing = at(grid, r, c);
    if (existing !== null) {
      if (existing !== word[i]) return false;
      continue;
    }
    // An empty cell must not touch a parallel word on either side (unless it's next to a crossing).
    const sideA = direction === "across" ? at(grid, r - 1, c) : at(grid, r, c - 1);
    const sideB = direction === "across" ? at(grid, r + 1, c) : at(grid, r, c + 1);
    const neighbourInLine = at(grid, r - dr, c - dc) !== null || at(grid, r + dr, c + dc) !== null;
    if ((sideA !== null || sideB !== null) && !neighbourInLine) return false;
  }
  // The cells just before and after the word must be empty.
  if (at(grid, row - dr, col - dc) !== null) return false;
  if (at(grid, row + dr * word.length, col + dc * word.length) !== null) return false;
  return true;
}

function placeWord(grid: Grid, placement: Placement): void {
  const { dr, dc } = step(placement.direction);
  for (let i = 0; i < placement.word.length; i += 1) {
    const row = grid[placement.row + dr * i];
    if (row) row[placement.col + dc * i] = placement.word[i] ?? null;
  }
}

/** Positions where the word crosses at least one placed letter, most crossings first. */
function crossingSpots(grid: Grid, word: string, direction: Direction, size: number) {
  const { dr, dc } = step(direction);
  const spots: { row: number; col: number; score: number }[] = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!canPlace(grid, word, r, c, direction, size)) continue;
      let score = 0;
      for (let i = 0; i < word.length; i += 1) if (at(grid, r + dr * i, c + dc * i) === word[i]) score += 10;
      if (score > 0) spots.push({ row: r, col: c, score });
    }
  }
  return spots.sort((a, b) => b.score - a.score);
}

/** Two words on the same line in the same direction must not overlap (they would merge). */
function overlapsSameLine(placed: readonly Placement[], word: string, row: number, col: number, direction: Direction) {
  const overlaps = (aStart: number, aLen: number, bStart: number, bLen: number) => aStart < bStart + bLen && bStart < aStart + aLen;
  return placed.some((p) =>
    p.direction === direction &&
    (direction === "across" ? p.row === row && overlaps(col, word.length, p.col, p.word.length) : p.col === col && overlaps(row, word.length, p.row, p.word.length)),
  );
}

/** The live game's fixed shuffle (a small LCG), so each attempt is repeatable. */
function seededShuffle(items: readonly string[], seed: number): string[] {
  const result = items.slice();
  let s = seed + 1;
  for (let i = result.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    const a = result[i] as string;
    result[i] = result[j] as string;
    result[j] = a;
  }
  return result;
}

export function layOutCrossword(wordClues: readonly WordClue[]): CrosswordLayout {
  const words = [...wordClues].sort((a, b) => b.word.length - a.word.length).map((w) => w.word.toUpperCase());
  const longest = words[0];
  if (longest === undefined) throw new Error("crossword needs words");
  const size = Math.max(25, longest.length + 10 + words.length);

  let best: Placement[] = [];
  for (let attempt = 0; attempt < 50 && best.length < words.length; attempt += 1) {
    const grid: Grid = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
    const first: Placement = { word: longest, row: Math.floor(size / 2), col: Math.floor((size - longest.length) / 2), direction: "across" };
    placeWord(grid, first);
    const placed = [first];
    for (const word of seededShuffle(words.slice(1), attempt)) {
      const directions: Direction[] = placed.length % 2 === 0 ? ["across", "down"] : ["down", "across"];
      for (const direction of directions) {
        const spot = crossingSpots(grid, word, direction, size).find((s) => !overlapsSameLine(placed, word, s.row, s.col, direction));
        if (spot !== undefined) {
          const placement = { word, row: spot.row, col: spot.col, direction };
          placeWord(grid, placement);
          placed.push(placement);
          break;
        }
      }
    }
    if (placed.length > best.length) best = placed;
  }
  return numbered(best, wordClues);
}

/** Trims the grid to the used area and numbers clues top-to-bottom, left-to-right. */
function numbered(placed: readonly Placement[], wordClues: readonly WordClue[]): CrosswordLayout {
  const cells = placed.flatMap((p) => {
    const { dr, dc } = step(p.direction);
    return Array.from({ length: p.word.length }, (_, i) => ({ r: p.row + dr * i, c: p.col + dc * i }));
  });
  const minRow = Math.min(...cells.map((x) => x.r));
  const minCol = Math.min(...cells.map((x) => x.c));
  const rows = Math.max(...cells.map((x) => x.r)) - minRow + 1;
  const cols = Math.max(...cells.map((x) => x.c)) - minCol + 1;

  const starts = [...new Set(placed.map((p) => `${p.row - minRow}-${p.col - minCol}`))].sort((a, b) => {
    const [ar = 0, ac = 0] = a.split("-").map(Number);
    const [br = 0, bc = 0] = b.split("-").map(Number);
    return ar !== br ? ar - br : ac - bc;
  });
  const clueFor = new Map(wordClues.map((w) => [w.word.toUpperCase(), w.clue]));

  const clues = placed
    .map((p) => {
      const row = p.row - minRow;
      const col = p.col - minCol;
      const number = starts.indexOf(`${row}-${col}`) + 1;
      return { id: `${p.direction}-${number}`, number, direction: p.direction, row, col, length: p.word.length, clue: clueFor.get(p.word) ?? "", answer: p.word };
    })
    .sort((a, b) => (a.direction === b.direction ? a.number - b.number : a.direction === "across" ? -1 : 1));
  return { rows, cols, clues };
}
