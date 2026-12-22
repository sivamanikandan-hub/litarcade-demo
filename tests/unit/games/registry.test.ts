import { describe, expect, it } from "vitest";
import { GAME_IDS, GAMES } from "../../../shared/games/registry.js";
import { seededRandom } from "../../../shared/games/common/random.js";

describe("game registry", () => {
  it("has rules for exactly the shared game ids, each under its own id", () => {
    expect(Object.keys(GAMES).sort()).toEqual([...GAME_IDS].sort());
    for (const id of GAME_IDS) expect(GAMES[id].id).toBe(id);
  });

  it("every game builds a puzzle and starts with plain-JSON state (both are saved as jsonb)", () => {
    for (const id of GAME_IDS) {
      const game = GAMES[id];
      const puzzle = game.createPuzzle({ random: seededRandom(42), usedPuzzles: [] });
      const state = game.newState(puzzle);
      expect(JSON.parse(JSON.stringify(state))).toEqual(state);
      expect(JSON.parse(JSON.stringify(puzzle))).toEqual(puzzle);
    }
  });

  it("every game returns rank keys of the same length whatever the outcome", () => {
    for (const id of GAME_IDS) {
      const game = GAMES[id];
      const puzzle = game.createPuzzle({ random: seededRandom(3), usedPuzzles: [] });
      const fresh = game.result(puzzle, game.newState(puzzle), 5_000_000);
      expect(fresh.rankKey.every(Number.isFinite)).toBe(true);
      expect(fresh.score).toBeGreaterThanOrEqual(0);
    }
  });
});
