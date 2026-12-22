import type { z } from "zod";
import type { Random } from "./common/random.js";

/**
 * The contract every daily game follows. A game is a set of PURE functions: no database,
 * no clock, no network. The play flow (apps/web/src/demo/demoPlays.ts in this demo) does
 * the saving, locking and timing, so each game file only holds that game's rules.
 *
 * To add a game: write a new folder under shared/games/ that exports one GameEngine,
 * then add it to shared/games/registry.ts.
 */
export interface GameEngine<Puzzle, State, Move> {
  readonly id: string;
  /** The name players see. */
  readonly name: string;
  /**
   * Timed games (StackD, Vowel Hunt) end when this many milliseconds have passed since the
   * player opened the game. null = no time limit (the clock still runs for the leaderboard).
   */
  readonly timeLimitMs: number | null;
  /** Builds a new daily puzzle. `usedPuzzles` lets a game avoid repeating an answer. */
  createPuzzle(input: { readonly random: Random; readonly usedPuzzles: readonly Puzzle[] }): Puzzle;
  /** The player's state before their first move. Must be plain JSON (it is saved as jsonb). */
  newState(puzzle: Puzzle): State;
  /** Shape of one move from the phone. Anything else is refused before the game sees it. */
  readonly moveSchema: z.ZodType<Move>;
  /**
   * Applies one move. Must not change `state`: return a new one.
   * `elapsedUs` is server time since the player opened the game, in microseconds.
   */
  applyMove(puzzle: Puzzle, state: State, move: Move, elapsedUs: number): MoveOutcome<State>;
  /** Score and leaderboard order once the play has ended (finished, gave up or time ran out). */
  result(puzzle: Puzzle, state: State, durationUs: number): PlayResult;
  /**
   * What the phone may see. While `ended` is false this must never include anything that
   * gives the answer away (standards 3.3). After the play ends it may show the answer.
   */
  view(puzzle: Puzzle, state: State, ended: boolean): unknown;
}

export type MoveOutcome<State> =
  /** Move accepted. `ended` = the game is over (solved, out of tries, out of strikes...). */
  | { readonly accepted: true; readonly state: State; readonly ended: boolean }
  /** Move refused. Nothing is saved and nothing counts against the player. */
  | { readonly accepted: false; readonly reason: RefusalReason };

/** Why a move was refused. The phone turns these into friendly words. */
export type RefusalReason =
  | "not_a_word"
  | "too_short"
  | "already_used"
  | "not_allowed"
  | "no_hints_left";

export interface PlayResult {
  /** Points shown to the player (live rules). Never turned into Lit Coins (Jan, 11 Dec 2026). */
  readonly score: number;
  /** Whether the player reached the game's goal (solved the word, found every pair...). */
  readonly solved: boolean;
  /**
   * Leaderboard order: compared item by item, higher first; the first item that differs
   * decides. Use negative numbers for "less is better" (time, mistakes). Times are in
   * microseconds, so two players share a place only when everything is identical
   * (Jan, 14 Dec 2026). Every play of one game must return the same number of items.
   */
  readonly rankKey: readonly number[];
}

/** Any engine, for code that handles every game the same way. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGameEngine = GameEngine<any, any, any>;

export function refuse(reason: RefusalReason) {
  return { accepted: false, reason } as const;
}

export function accept<State>(state: State, ended = false) {
  return { accepted: true, state, ended } as const;
}
