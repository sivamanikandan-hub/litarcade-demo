import type { GameEngine } from "../../../shared/games/engine.js";

/**
 * Plays moves through a game's rules like the server does (schema check first),
 * and stops at the first refused move. For unit tests of a single game.
 */
export function playMoves<P, S, M>(game: GameEngine<P, S, M>, puzzle: P, moves: readonly unknown[], elapsedUs = 1_000_000) {
  let state = game.newState(puzzle);
  let ended = false;
  for (const raw of moves) {
    const move = game.moveSchema.parse(raw);
    const outcome = game.applyMove(puzzle, state, move, elapsedUs);
    if (!outcome.accepted) return { state, ended, refused: outcome.reason };
    state = outcome.state;
    ended = outcome.ended;
  }
  return { state, ended, refused: null };
}
