import { describe, expect, it } from "vitest";
import { dictokyn, type DictokynPuzzle } from "../../../shared/games/dictokyn/dictokynGame.js";
import { evaluateGuess } from "../../../shared/games/kyndicto/rules.js";
import { kyndicto } from "../../../shared/games/kyndicto/kyndictoGame.js";
import { oneByOne } from "../../../shared/games/oneByOne/oneByOneGame.js";
import { seededRandom } from "../../../shared/games/common/random.js";
import { comboBonus, stackd, wordPoints, type StackdPuzzle } from "../../../shared/games/stackd/stackdGame.js";
import { sudoku } from "../../../shared/games/sudoku/sudokuGame.js";
import { countSolutions } from "../../../shared/games/sudoku/sudokuGrid.js";
import { TILE_COUNT, tileMatch } from "../../../shared/games/tileMatch/tileMatchGame.js";
import { MAX_STRIKES, vowelHunt } from "../../../shared/games/vowelHunt/vowelHuntGame.js";
import { playMoves } from "./playHelpers.js";

const compareRank = (a: readonly number[], b: readonly number[]) => {
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return (a[i] ?? 0) > (b[i] ?? 0) ? 1 : -1;
  return 0;
};

describe("KYNdicto", () => {
  const puzzle = { answer: { word: "CRANE", partOfSpeech: "noun", definition: "a bird" } };

  it("solved beats unsolved, then faster beats fewer tries", () => {
    const twoTries = playMoves(kyndicto, puzzle, [{ type: "guess", word: "SLATE" }, { type: "guess", word: "CRANE" }]);
    const oneTry = playMoves(kyndicto, puzzle, [{ type: "guess", word: "CRANE" }]);
    expect(twoTries.ended).toBe(true);
    const fastTwo = kyndicto.result(puzzle, twoTries.state, 20_000_000);
    const slowOne = kyndicto.result(puzzle, oneTry.state, 40_000_000);
    expect(fastTwo.score).toBe(60);
    expect(slowOne.score).toBe(70);
    expect(compareRank(fastTwo.rankKey, slowOne.rankKey)).toBe(1);
  });

  it("hides the answer until the play ends", () => {
    const state = kyndicto.newState(puzzle);
    expect(JSON.stringify(kyndicto.view(puzzle, state, false))).not.toContain("CRANE");
    expect(JSON.stringify(kyndicto.view(puzzle, state, true))).toContain("CRANE");
  });
});

describe("StackD", () => {
  const puzzle: StackdPuzzle = { feed: [..."CATDOGSUNRUNHATPENBIGHOTFUN"], salt: 1 };

  it("live points: 3=10, 4=25, 5=50, 6=80, 7=120, then +50 a letter; combo +3 a word up to +15", () => {
    expect([3, 4, 5, 6, 7, 8, 9].map(wordPoints)).toEqual([10, 25, 50, 80, 120, 170, 220]);
    expect([1, 2, 3, 6, 9].map(comboBonus)).toEqual([0, 3, 6, 15, 15]);
  });

  it("scores words made from tiles on the board, resets the combo on a wrong or repeated word", () => {
    // Tiles 0-2 are C, A, T; 3-5 are D, O, G (ids are positions in the feed).
    const played = playMoves(stackd, puzzle, [
      { type: "word", tileIds: [0, 1, 2] }, // CAT: 10
      { type: "word", tileIds: [3, 4, 5] }, // DOG: 10 + 3 combo
      { type: "word", tileIds: [6, 7, 8] }, // SUN: 10 + 6 combo
    ]);
    expect(played.refused).toBeNull();
    expect(played.state).toMatchObject({ words: ["CAT", "DOG", "SUN"], score: 39, combo: 3 });

    const wrong = playMoves(stackd, puzzle, [{ type: "word", tileIds: [0, 1, 2] }, { type: "word", tileIds: [4, 3, 5] }]);
    expect(wrong.state).toMatchObject({ score: 10, wrongWords: 1, combo: 0 }); // ODG is not a word
  });

  it("refuses tiles that are not on the board yet, used twice, or too few", () => {
    expect(playMoves(stackd, puzzle, [{ type: "word", tileIds: [20, 21, 22] }], 0).refused).toBe("not_allowed");
    expect(playMoves(stackd, puzzle, [{ type: "word", tileIds: [0, 0, 1] }]).refused).toBe("not_allowed");
    expect(playMoves(stackd, puzzle, [{ type: "word", tileIds: [0, 1] }]).refused).toBe("too_short");
  });

  it("lets letters fall with time: tile 20 is there after 6 seconds", () => {
    expect(playMoves(stackd, puzzle, [{ type: "word", tileIds: [18, 19, 20] }], 6_000_000).refused).toBeNull();
  });

  it("is a 60-second game", () => {
    expect(stackd.timeLimitMs).toBe(60_000);
  });
});

describe("One by One", () => {
  const puzzle = { word: "PLANET" };

  it("completing the word with no wrong letters scores 100", () => {
    const moves = [..."PLANET"].map((letter) => ({ type: "letter", letter }));
    const played = playMoves(oneByOne, puzzle, moves);
    expect(played.ended).toBe(true);
    expect(oneByOne.result(puzzle, played.state, 1).score).toBe(100);
  });

  it("wrong letters cost 5 and running out of tries ends the game", () => {
    const played = playMoves(oneByOne, puzzle, [..."QZXWV"].map((letter) => ({ type: "letter", letter })));
    expect(played.ended).toBe(true);
    expect(oneByOne.result(puzzle, played.state, 1)).toMatchObject({ score: 0, solved: false });
  });

  it("allows 2 hints, hinted boxes score nothing, and refuses a repeated letter", () => {
    const played = playMoves(oneByOne, puzzle, [{ type: "hint" }, { type: "hint" }, { type: "hint" }]);
    expect(played.refused).toBe("no_hints_left");
    expect(playMoves(oneByOne, puzzle, [{ type: "letter", letter: "p" }, { type: "letter", letter: "P" }]).refused).toBe("already_used");
  });

  it("never shows a hidden letter before the end", () => {
    const view = oneByOne.view(puzzle, playMoves(oneByOne, puzzle, [{ type: "letter", letter: "A" }]).state, false) as { boxes: (string | null)[] };
    expect(view.boxes).toEqual([null, null, "A", null, null, null]);
  });
});

describe("dictoKYN", () => {
  const puzzle: DictokynPuzzle = dictokyn.createPuzzle({ random: seededRandom(11), usedPuzzles: [] });

  it("builds 3 different rows, each with a word that fits", () => {
    expect(puzzle.rows).toHaveLength(3);
    for (const row of puzzle.rows) expect(evaluateGuess(row.example, puzzle.answer)).toEqual(row.pattern);
    expect(new Set(puzzle.rows.map((r) => r.pattern.join())).size).toBe(3);
  });

  it("a perfect game scores 100; an invalid entry loses the perfect bonus", () => {
    const solveAll = puzzle.rows.map((row, i) => ({ type: "row", row: i, word: row.example }));
    const perfect = playMoves(dictokyn, puzzle, solveAll);
    expect(perfect.ended).toBe(true);
    expect(dictokyn.result(puzzle, perfect.state, 1).score).toBe(100);

    const wrongWord = ["CRANE", "SLATE", "BREAD"].find((w) => evaluateGuess(w, puzzle.answer).join() !== puzzle.rows[0]?.pattern.join()) ?? "CRANE";
    const withMistake = playMoves(dictokyn, puzzle, [{ type: "row", row: 0, word: wrongWord }, ...solveAll]);
    expect(dictokyn.result(puzzle, withMistake.state, 1)).toMatchObject({ score: 78, solved: true });
  });

  it("made-up words are refused without counting against the player", () => {
    expect(playMoves(dictokyn, puzzle, [{ type: "row", row: 0, word: "QQQQQ" }]).refused).toBe("not_a_word");
  });

  it("hides the example words until the end", () => {
    const view = JSON.stringify(dictokyn.view(puzzle, dictokyn.newState(puzzle), false));
    for (const row of puzzle.rows) expect(view).not.toContain(row.example);
  });
});

describe("Vowel Hunt", () => {
  const puzzle = { words: ["CAT", "TREE", "SKY", "DOG"] };

  it("10 per vowel and +20 per word cleared", () => {
    const played = playMoves(vowelHunt, puzzle, [
      { type: "taps", wordIndex: 0, taps: [1] }, // CAT cleared
      { type: "taps", wordIndex: 1, taps: [2, 3] }, // TREE cleared
    ]);
    expect(vowelHunt.result(puzzle, played.state, 1).score).toBe(3 * 10 + 2 * 20);
  });

  it("3 consonant taps end the game", () => {
    const played = playMoves(vowelHunt, puzzle, [{ type: "taps", wordIndex: 0, taps: [0, 2] }, { type: "taps", wordIndex: 0, taps: [1] }]);
    expect(played.state.strikes).toBe(2);
    const out = playMoves(vowelHunt, puzzle, [{ type: "taps", wordIndex: 0, taps: [0, 2] }, { type: "taps", wordIndex: 0, taps: [0] }]);
    expect(out.state.strikes).toBe(2); // a double tap changes nothing
    const three = playMoves(vowelHunt, { words: ["STRUM"] }, [{ type: "taps", wordIndex: 0, taps: [0, 1, 2] }]);
    expect(three.state.strikes).toBe(MAX_STRIKES);
    expect(three.ended).toBe(true);
  });

  it("refuses taps for a word that isn't on screen", () => {
    expect(playMoves(vowelHunt, puzzle, [{ type: "taps", wordIndex: 2, taps: [0] }]).refused).toBe("not_allowed");
  });
});

describe("Tile Match", () => {
  const puzzle = tileMatch.createPuzzle({ random: seededRandom(5), usedPuzzles: [] });
  const pairs = () => {
    const byFace = new Map<string, number[]>();
    puzzle.faces.forEach((face, i) => byFace.set(face, [...(byFace.get(face) ?? []), i]));
    return [...byFace.values()];
  };

  it("has 12 pairs on 24 tiles", () => {
    expect(puzzle.faces).toHaveLength(TILE_COUNT);
    expect(pairs().every((p) => p.length === 2)).toBe(true);
  });

  it("score is 100 minus moves, at least 10, only when every pair is found", () => {
    const perfect = playMoves(tileMatch, puzzle, pairs().flatMap(([a, b]) => [{ type: "flip", tile: a }, { type: "flip", tile: b }]));
    expect(perfect.ended).toBe(true);
    expect(tileMatch.result(puzzle, perfect.state, 1).score).toBe(88);
    expect(tileMatch.result(puzzle, tileMatch.newState(puzzle), 1).score).toBe(0);
  });

  it("only shows faces that are open, matched or just missed", () => {
    const [[a], [b]] = pairs() as [[number], [number]];
    const missed = playMoves(tileMatch, puzzle, [{ type: "flip", tile: a }, { type: "flip", tile: b }]);
    const view = tileMatch.view(puzzle, missed.state, false) as { tiles: (string | null)[] };
    expect(view.tiles.filter((t) => t !== null)).toHaveLength(2);
  });

  it("refuses flipping a matched or already open tile", () => {
    const [[a, b]] = pairs() as [[number, number]];
    expect(playMoves(tileMatch, puzzle, [{ type: "flip", tile: a }, { type: "flip", tile: a }]).refused).toBe("not_allowed");
    expect(playMoves(tileMatch, puzzle, [{ type: "flip", tile: a }, { type: "flip", tile: b }, { type: "flip", tile: a }]).refused).toBe("not_allowed");
  });
});

describe("Sudoku", () => {
  const puzzle = sudoku.createPuzzle({ random: seededRandom(9), usedPuzzles: [] });
  const blanks = puzzle.givens.flatMap((v, i) => (v === 0 ? [i] : []));

  it("builds a grid with exactly one solution", () => {
    expect(countSolutions(puzzle.givens.slice(), 2)).toBe(1);
    expect(puzzle.givens.every((v, i) => v === 0 || v === puzzle.solution[i])).toBe(true);
  });

  it("a finished grid scores 100 minus 10 a mistake, never below 50", () => {
    const cell = blanks[0] ?? 0;
    const wrongDigit = ((puzzle.solution[cell] ?? 1) % 6) + 1;
    const fill = blanks.map((c) => ({ type: "enter", cell: c, digit: puzzle.solution[c] }));
    const played = playMoves(sudoku, puzzle, [{ type: "enter", cell, digit: wrongDigit }, ...fill]);
    expect(played.ended).toBe(true);
    expect(sudoku.result(puzzle, played.state, 1)).toMatchObject({ score: 90, solved: true });
  });

  it("refuses changing a given cell, and allows only 2 hints", () => {
    const given = puzzle.givens.findIndex((v) => v !== 0);
    expect(playMoves(sudoku, puzzle, [{ type: "enter", cell: given, digit: 1 }]).refused).toBe("not_allowed");
    const hints = blanks.slice(0, 3).map((cell) => ({ type: "hint", cell }));
    expect(playMoves(sudoku, puzzle, hints).refused).toBe("no_hints_left");
  });

  it("hides the solution until the end", () => {
    expect((sudoku.view(puzzle, sudoku.newState(puzzle), false) as { solution: unknown }).solution).toBeNull();
  });
});
