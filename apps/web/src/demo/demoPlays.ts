import type { AnyGameEngine } from "../../../../shared/games/engine";
import { unpredictableRandom } from "../../../../shared/games/common/random";
import { dayBefore } from "../../../../shared/lib/istDate";
import { payForGame } from "./demoAccount";
import type { DemoPlay, DemoPuzzle, DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. The daily play flow of the real server (open, move, give up), run in
 * the browser against the same game rules (shared/games/). Same answers as the server:
 * the same play view, the same refusals, the same timing rules.
 */

/** Moves this soon after a timed game's limit still count (same as the server). */
const LATE_MOVE_GRACE_US = 500_000;

export interface PlayView {
  readonly gameId: string;
  readonly puzzleId: string;
  readonly date: string;
  readonly status: "in_progress" | "ended";
  readonly endReason: "completed" | "gave_up" | null;
  readonly timeLimitMs: number | null;
  readonly elapsedMs: number;
  readonly board: unknown;
  readonly result: null | { readonly score: number; readonly solved: boolean; readonly durationMs: number };
}

export type PlayAnswer =
  | { readonly ok: true; readonly view: PlayView }
  | { readonly ok: false; readonly status: 400 | 404 | 409 | 422; readonly error: string; readonly view?: PlayView };

interface Context {
  readonly game: AnyGameEngine;
  readonly today: string;
  readonly nowUs: number;
  /** Only the player's own daily games pay Lit Coins; Face-Off, season and guest plays don't. */
  readonly paysCoins: boolean;
}

/** Opens today's game: creates the puzzle and the play on first open. `firstOpen` tells the caller to count it for the streak. */
export function openTodaysGame(state: DemoState, context: Context): { state: DemoState; view: PlayView; firstOpen: boolean } {
  const { game, today, nowUs } = context;
  let puzzle = state.puzzles.find((p) => p.gameId === game.id && p.date === today);
  if (puzzle === undefined) {
    const usedPuzzles = state.puzzles.filter((p) => p.gameId === game.id).map((p) => p.answer);
    puzzle = { id: `${game.id}-${today}`, gameId: game.id, date: today, answer: game.createPuzzle({ random: unpredictableRandom(), usedPuzzles }) };
    state = { ...state, puzzles: [...state.puzzles, puzzle] };
  }
  let play = state.plays.find((p) => p.puzzleId === puzzle.id);
  const firstOpen = play === undefined;
  if (play === undefined) {
    play = { puzzleId: puzzle.id, startedAtUs: nowUs, status: "in_progress", endReason: null, state: game.newState(puzzle.answer), score: null, solved: null, durationUs: null };
    state = savePlay(state, play, context.paysCoins);
  }
  if (play.status === "in_progress" && isPastTimeLimit(game, nowUs - play.startedAtUs)) {
    play = endPlay(game, puzzle, play, nowUs, "completed");
    state = savePlay(state, play, context.paysCoins);
  }
  return { state, view: toView(game, puzzle, play, nowUs), firstOpen };
}

export function makeMove(state: DemoState, context: Context, puzzleId: string, rawMove: unknown): { state: DemoState; answer: PlayAnswer } {
  const { game, nowUs } = context;
  const move = game.moveSchema.safeParse(rawMove);
  if (!move.success) return { state, answer: { ok: false, status: 400, error: "bad_request" } };
  const found = findRecentPlay(state, context, puzzleId);
  if (found === null) return { state, answer: { ok: false, status: 404, error: "not_found" } };
  const { puzzle, play } = found;
  if (play.status === "ended") return { state, answer: { ok: false, status: 409, error: "already_ended", view: toView(game, puzzle, play, nowUs) } };

  const elapsedUs = nowUs - play.startedAtUs;
  if (isPastTimeLimit(game, elapsedUs)) {
    const ended = endPlay(game, puzzle, play, nowUs, "completed");
    return { state: savePlay(state, ended, context.paysCoins), answer: { ok: false, status: 409, error: "time_up", view: toView(game, puzzle, ended, nowUs) } };
  }
  const outcome = game.applyMove(puzzle.answer, play.state, move.data, elapsedUs);
  if (!outcome.accepted) return { state, answer: { ok: false, status: 422, error: outcome.reason, view: toView(game, puzzle, play, nowUs) } };

  let saved: DemoPlay = { ...play, state: outcome.state };
  const timeIsUp = game.timeLimitMs !== null && elapsedUs >= game.timeLimitMs * 1000;
  if (outcome.ended || timeIsUp) saved = endPlay(game, puzzle, saved, nowUs, "completed");
  return { state: savePlay(state, saved, context.paysCoins), answer: { ok: true, view: toView(game, puzzle, saved, nowUs) } };
}

export function giveUp(state: DemoState, context: Context, puzzleId: string): { state: DemoState; answer: PlayAnswer } {
  const { game, nowUs } = context;
  const found = findRecentPlay(state, context, puzzleId);
  if (found === null) return { state, answer: { ok: false, status: 404, error: "not_found" } };
  const { puzzle, play } = found;
  if (play.status === "ended") return { state, answer: { ok: false, status: 409, error: "already_ended", view: toView(game, puzzle, play, nowUs) } };
  const reason = isPastTimeLimit(game, nowUs - play.startedAtUs) ? "completed" : "gave_up";
  const ended = endPlay(game, puzzle, play, nowUs, reason);
  return { state: savePlay(state, ended, context.paysCoins), answer: { ok: true, view: toView(game, puzzle, ended, nowUs) } };
}


/** Puzzles from today or yesterday only: a game in play at midnight counts for the day it started. */
function findRecentPlay(state: DemoState, { game, today }: Context, puzzleId: string): { puzzle: DemoPuzzle; play: DemoPlay } | null {
  const puzzle = state.puzzles.find((p) => p.id === puzzleId && p.gameId === game.id);
  if (puzzle === undefined || (puzzle.date !== today && puzzle.date !== dayBefore(today))) return null;
  const play = state.plays.find((p) => p.puzzleId === puzzleId);
  return play === undefined ? null : { puzzle, play };
}

function isPastTimeLimit(game: AnyGameEngine, elapsedUs: number): boolean {
  return game.timeLimitMs !== null && elapsedUs > game.timeLimitMs * 1000 + LATE_MOVE_GRACE_US;
}

/** A timed game that ran out is timed at exactly its limit, as on the server. */
function endPlay(game: AnyGameEngine, puzzle: DemoPuzzle, play: DemoPlay, nowUs: number, reason: "completed" | "gave_up"): DemoPlay {
  const elapsedUs = nowUs - play.startedAtUs;
  const durationUs = game.timeLimitMs === null ? elapsedUs : Math.min(elapsedUs, game.timeLimitMs * 1000);
  const result = game.result(puzzle.answer, play.state, durationUs);
  return { ...play, status: "ended", endReason: reason, score: result.score, solved: result.solved, durationUs };
}

/** Saves a play. The moment a play first ends, its game coins are paid (once, by puzzle id). */
function savePlay(state: DemoState, play: DemoPlay, paysCoins: boolean): DemoState {
  const saved = { ...state, plays: [...state.plays.filter((p) => p.puzzleId !== play.puzzleId), play] };
  if (!paysCoins || play.status !== "ended" || play.endReason === null) return saved;
  return payForGame(saved, play.puzzleId, { endReason: play.endReason, solved: play.solved === true });
}

function toView(game: AnyGameEngine, puzzle: DemoPuzzle, play: DemoPlay, nowUs: number): PlayView {
  const ended = play.status === "ended";
  return {
    gameId: game.id,
    puzzleId: puzzle.id,
    date: puzzle.date,
    status: play.status,
    endReason: play.endReason,
    timeLimitMs: game.timeLimitMs,
    elapsedMs: ended ? (play.durationUs ?? 0) / 1000 : (nowUs - play.startedAtUs) / 1000,
    board: game.view(puzzle.answer, play.state, ended),
    result: ended ? { score: play.score ?? 0, solved: play.solved ?? false, durationMs: (play.durationUs ?? 0) / 1000 } : null,
  };
}
