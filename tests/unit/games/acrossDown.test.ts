import { describe, expect, it } from "vitest";
import { acrossDown } from "../../../shared/games/acrossDown/acrossDownGame.js";
import { layOutCrossword } from "../../../shared/games/acrossDown/crosswordLayout.js";
import themes from "../../../shared/games/acrossDown/themes.json" with { type: "json" };
import { seededRandom } from "../../../shared/games/common/random.js";
import { playMoves } from "./playHelpers.js";

describe("crossword layout (port of the live engine)", () => {
  it("places every word of a theme, each crossing the grid, with unique ids", () => {
    const theme = themes[0];
    if (theme === undefined) throw new Error("no themes");
    const layout = layOutCrossword(theme.clues);
    expect(layout.clues).toHaveLength(theme.clues.length);
    expect(new Set(layout.clues.map((c) => c.id)).size).toBe(layout.clues.length);
    // Every placed letter agrees with any word crossing it.
    const cells = new Map<string, string>();
    for (const c of layout.clues) {
      for (let i = 0; i < c.length; i += 1) {
        const key = c.direction === "across" ? `${c.row},${c.col + i}` : `${c.row + i},${c.col}`;
        const letter = c.answer[i] ?? "";
        expect(cells.get(key) ?? letter).toBe(letter);
        cells.set(key, letter);
      }
    }
  });
});

describe("AcrossDown", () => {
  const puzzle = acrossDown.createPuzzle({ random: seededRandom(4), usedPuzzles: [] });

  it("never repeats a theme while unused ones remain", () => {
    const allButOne = themes.slice(1).map((t) => ({ title: t.title, layout: { rows: 0, cols: 0, clues: [] } }));
    expect(acrossDown.createPuzzle({ random: seededRandom(1), usedPuzzles: allButOne }).title).toBe(themes[0]?.title);
  });

  it("10 points a word; a wrong word counts a wrong check; all words found ends the game", () => {
    const [first] = puzzle.layout.clues;
    if (first === undefined) throw new Error("no clues");
    const wrong = playMoves(acrossDown, puzzle, [{ type: "word", clueId: first.id, letters: "Q".repeat(first.length) }]);
    expect(wrong.state.wrongChecks).toBe(1);

    const all = playMoves(acrossDown, puzzle, puzzle.layout.clues.map((c) => ({ type: "word", clueId: c.id, letters: c.answer.toLowerCase() })));
    expect(all.ended).toBe(true);
    expect(acrossDown.result(puzzle, all.state, 1)).toMatchObject({ score: 90, solved: true });
  });

  it("refuses unknown clues, wrong lengths and words already found", () => {
    const [first] = puzzle.layout.clues;
    if (first === undefined) throw new Error("no clues");
    expect(playMoves(acrossDown, puzzle, [{ type: "word", clueId: "across-99", letters: "ABC" }]).refused).toBe("not_allowed");
    expect(playMoves(acrossDown, puzzle, [{ type: "word", clueId: first.id, letters: "AB" }]).refused).toBe("not_allowed");
    const twice = [{ type: "word", clueId: first.id, letters: first.answer }, { type: "word", clueId: first.id, letters: first.answer }];
    expect(playMoves(acrossDown, puzzle, twice).refused).toBe("not_allowed");
  });

  it("shows only found answers while playing, all of them at the end", () => {
    const answersShown = (ended: boolean) =>
      (acrossDown.view(puzzle, acrossDown.newState(puzzle), ended) as { clues: { answer: string | null }[] }).clues.filter((c) => c.answer !== null).length;
    expect(answersShown(false)).toBe(0);
    expect(answersShown(true)).toBe(puzzle.layout.clues.length);
  });
});
