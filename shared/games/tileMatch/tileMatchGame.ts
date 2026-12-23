import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { shuffled } from "../common/random.js";

/**
 * Tile Match (live rules, MatchTileGame "Match the Tile"): 24 face-down tiles, 12 letter pairs.
 * Flip two tiles; a pair stays open, otherwise both turn back. One move = two flips.
 * Score when every pair is found: 100 minus moves, never below 10. Faster wins ties.
 *
 * Each flip goes to the server, which alone knows the faces, so the phone can't peek.
 */
export const TILE_COUNT = 24;
const PAIR_COUNT = TILE_COUNT / 2;
const LETTERS = [..."AEQRTLNSOIDKMPZ"];

export interface TileMatchPuzzle {
  readonly faces: readonly string[];
}
export interface TileMatchState {
  readonly matched: readonly number[];
  /** First tile of a move, waiting for the second. */
  readonly faceUp: number | null;
  /** The last two tiles that did not match, shown briefly by the phone. */
  readonly lastMiss: readonly [number, number] | null;
  readonly moves: number;
  readonly misses: number;
  readonly bestStreak: number;
  readonly streak: number;
}
export type TileMatchMove = { readonly type: "flip"; readonly tile: number };

export const tileMatch: GameEngine<TileMatchPuzzle, TileMatchState, TileMatchMove> = {
  id: "tile_match",
  name: "Tile Match",
  timeLimitMs: null,

  createPuzzle({ random }) {
    const letters = shuffled(random, LETTERS).slice(0, PAIR_COUNT);
    return { faces: shuffled(random, [...letters, ...letters]) };
  },

  newState: () => ({ matched: [], faceUp: null, lastMiss: null, moves: 0, misses: 0, bestStreak: 0, streak: 0 }),

  moveSchema: z.strictObject({ type: z.literal("flip"), tile: z.number().int().min(0).max(TILE_COUNT - 1) }),

  applyMove(puzzle, state, move) {
    if (state.matched.includes(move.tile) || state.faceUp === move.tile) return refuse("not_allowed");
    if (state.faceUp === null) return accept({ ...state, faceUp: move.tile, lastMiss: null });

    const first = state.faceUp;
    const moves = state.moves + 1;
    if (puzzle.faces[first] === puzzle.faces[move.tile]) {
      const matched = [...state.matched, first, move.tile];
      const streak = state.streak + 1;
      const next = { ...state, matched, faceUp: null, lastMiss: null, moves, streak, bestStreak: Math.max(state.bestStreak, streak) };
      return accept(next, matched.length === TILE_COUNT);
    }
    return accept({ ...state, faceUp: null, lastMiss: [first, move.tile] as const, moves, misses: state.misses + 1, streak: 0 });
  },

  /** Order: found every pair, higher score (fewer moves), faster, then more pairs found. */
  result(_puzzle, state, durationUs) {
    const solved = state.matched.length === TILE_COUNT;
    const score = solved ? Math.max(10, 100 - state.moves) : 0;
    return { score, solved, rankKey: [solved ? 1 : 0, score, solved ? -durationUs : 0, state.matched.length / 2, state.bestStreak] };
  },

  view: (puzzle, state, ended) => ({
    tileCount: TILE_COUNT,
    tiles: puzzle.faces.map((face, i) =>
      ended || state.matched.includes(i) || state.faceUp === i || state.lastMiss?.includes(i) ? face : null,
    ),
    matched: state.matched,
    faceUp: state.faceUp,
    lastMiss: state.lastMiss,
    moves: state.moves,
    // Shown in the design's pill: "2 in a row · 1 miss".
    streak: state.streak,
    misses: state.misses,
  }),
};
