import { restoreFetchHandler, startFreshDemoServer } from "../demo/testing";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { appRoutes } from "../app/routes";
import { endedPlay, fakeGameServer, freshPlay, testProfile } from "./shared/testing";

function openAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />);
}

afterEach(() => vi.unstubAllGlobals());

describe("Home", () => {
  it("lists all 8 daily games, each linking to its game", async () => {
    startFreshDemoServer();
    openAt("/");
    for (const name of ["KYNdicto", "StackD", "One by One", "dictoKYN", "Vowel Hunt", "Tile Match", "Sudoku", "AcrossDown"]) {
      expect(await screen.findByRole("link", { name })).toBeInTheDocument();
    }
    expect(screen.getByText("0 down, 8 to go")).toBeInTheDocument();
    restoreFetchHandler();
  });
});

describe("Tile Match", () => {
  const board = { tileCount: 4, tiles: [null, null, null, null], matched: [], faceUp: null, lastMiss: null, moves: 0, streak: 0, misses: 0 };
  it("sends each flip and shows the result with the podium", async () => {
    const opened = freshPlay("tile_match", board);
    const sent = fakeGameServer("tile_match", opened, () =>
      endedPlay(opened, { ...board, tiles: ["A", "A", "B", "B"], matched: [0, 1, 2, 3], moves: 2 }, 98),
    );
    openAt("/play/tile_match");
    await userEvent.click(await screen.findByRole("gridcell", { name: "Tile 1, face down" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "flip", tile: 0 } }]);
    expect(await screen.findByText("98")).toBeInTheDocument();
    expect(screen.getByText("Solved · 1:01.234")).toBeInTheDocument();
    expect(await screen.findByText("You: 1st")).toBeInTheDocument();
  });
});

describe("Sudoku", () => {
  it("enters a digit in the chosen cell, and says when hints run out", async () => {
    const givens = Array.from({ length: 36 }, (_, i) => (i === 0 ? 0 : 1));
    const board = { givens, values: givens, hinted: [], wrongCells: [], mistakes: 0, hintsLeft: 2, solution: null };
    const opened = freshPlay("sudoku", board);
    const sent = fakeGameServer("sudoku", opened, (body) =>
      (body as { move: { type: string } }).move.type === "hint"
        ? Response.json({ error: "no_hints_left", view: opened }, { status: 422 })
        : opened,
    );
    openAt("/play/sudoku");
    await userEvent.click(await screen.findByRole("gridcell", { name: "Row 1 column 1, empty" }));
    await userEvent.click(within(screen.getByLabelText("Numbers")).getByRole("button", { name: "4" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "enter", cell: 0, digit: 4 } }]);
    await userEvent.click(screen.getByRole("button", { name: "Use a hint (2)" }));
    expect(await screen.findByText("No hints left")).toBeInTheDocument();
  });

  it("keeps notes on the phone only, and Undo sends a move that puts the cell back", async () => {
    const givens = Array.from({ length: 36 }, (_, i) => (i === 0 ? 0 : 1));
    const board = { givens, values: givens, hinted: [], wrongCells: [], mistakes: 0, hintsLeft: 2, solution: null };
    const opened = freshPlay("sudoku", board);
    const filled = freshPlay("sudoku", { ...board, values: [4, ...givens.slice(1)] });
    const sent = fakeGameServer("sudoku", opened, (body) => ((body as { move: { type: string } }).move.type === "enter" ? filled : opened));
    openAt("/play/sudoku");
    await userEvent.click(await screen.findByRole("gridcell", { name: "Row 1 column 1, empty" }));
    await userEvent.click(screen.getByRole("button", { name: "Notes off" }));
    await userEvent.click(within(screen.getByLabelText("Numbers")).getByRole("button", { name: "2" }));
    expect(sent).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Notes on" }));
    await userEvent.click(within(screen.getByLabelText("Numbers")).getByRole("button", { name: "4" }));
    await screen.findByRole("gridcell", { name: "Row 1 column 1, 4" });
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(sent.at(-1)).toEqual({ puzzleId: "p1", move: { type: "erase", cell: 0 } });
  });
});

describe("One by One", () => {
  it("sends a letter and won't let it be tapped again", async () => {
    const board = { length: 5, boxes: [null, null, null, null, null], guessed: [], wrong: 0, triesLeft: 5, hintsLeft: 2 };
    const opened = freshPlay("one_by_one", board);
    const sent = fakeGameServer("one_by_one", opened, () => freshPlay("one_by_one", { ...board, boxes: [null, "A", null, null, null], guessed: ["A"] }));
    openAt("/play/one_by_one");
    const pad = await screen.findByLabelText("Keyboard");
    await userEvent.click(within(pad).getByRole("button", { name: "A" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "letter", letter: "A" } }]);
    expect(await within(pad).findByRole("button", { name: "A" })).toBeDisabled();
  });
});

describe("dictoKYN", () => {
  it("checks a word for the open row and says when it isn't a word", async () => {
    const row = { pattern: ["correct", "absent", "absent", "absent", "absent"], solvedWith: null, hints: [], example: null };
    const board = { answer: "CRANE", rows: [row, row, row], invalidEntries: 0, hintsLeft: 2 };
    const opened = freshPlay("dictokyn", board);
    const sent = fakeGameServer("dictokyn", opened, () => Response.json({ error: "not_a_word", view: opened }, { status: 422 }));
    openAt("/play/dictokyn");
    await screen.findByRole("button", { name: /^Row 1/ });
    await userEvent.keyboard("cqzzz");
    await userEvent.click(screen.getByRole("button", { name: "Enter" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "row", row: 0, word: "CQZZZ" } }]);
    expect(await screen.findByText("Not in the word list")).toBeInTheDocument();
  });
});

describe("Vowel Hunt", () => {
  it("sends the taps for a word in one go once every vowel is found", async () => {
    const board = { words: ["TREE", "CAT"], wordIndex: 0, tapped: [], strikes: 0, maxStrikes: 3, wordsCleared: 0, score: 0 };
    const opened = freshPlay("vowel_hunt", board, { timeLimitMs: 30_000 });
    const sent = fakeGameServer("vowel_hunt", opened, () => freshPlay("vowel_hunt", { ...board, wordIndex: 1, wordsCleared: 1, score: 40 }, { timeLimitMs: 30_000 }));
    openAt("/play/vowel_hunt");
    const word = await screen.findByLabelText("Word");
    await userEvent.click(within(word).getAllByRole("button", { name: "E" })[0] as HTMLElement);
    expect(sent).toEqual([]);
    expect(within(word).getByRole("button", { name: "E, found" })).toBeInTheDocument();
    await userEvent.click(within(word).getByRole("button", { name: "E" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "taps", wordIndex: 0, taps: [2, 3] } }]);
    expect(await screen.findByText("SCORE 40")).toBeInTheDocument();
  });
});

describe("StackD", () => {
  it("builds a word from tapped tiles and sends their ids", async () => {
    const tile = (id: number, letter: string) => ({ id, letter });
    const columns = [[tile(0, "C")], [tile(1, "A")], [tile(2, "T")], [], [], []];
    const board = { board: { columns, dropped: 15 }, feed: [], salt: 1, words: [], wrongWords: 0, combo: 0, score: 0 };
    const opened = freshPlay("stackd", board, { timeLimitMs: 60_000 });
    const sent = fakeGameServer("stackd", opened, () => opened);
    openAt("/play/stackd");
    const grid = await screen.findByRole("grid", { name: "Letters" });
    for (const letter of ["C", "A", "T"]) await userEvent.click(within(grid).getByRole("gridcell", { name: letter }));
    expect(screen.getByText("CAT")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Submit word" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "word", tileIds: [0, 1, 2] } }]);
  });
});

describe("AcrossDown", () => {
  it("sends a word once all its squares are filled, and says when it's wrong", async () => {
    const clue = (id: string, direction: string, row: number, col: number) => ({ id, number: 1, direction, row, col, length: 3, clue: "A pet", answer: null });
    const board = { title: "Pets", rows: 3, cols: 3, clues: [clue("across-1", "across", 0, 0), clue("down-1", "down", 0, 0)], wrongChecks: 0 };
    const opened = freshPlay("across_down", board);
    const sent = fakeGameServer("across_down", opened, () => freshPlay("across_down", { ...board, wrongChecks: 1 }));
    openAt("/play/across_down");
    // The first open clue is ready before any tap, as in the design.
    expect(await screen.findByText("1 across: A pet")).toBeInTheDocument();
    const pad = screen.getByLabelText("Keyboard");
    for (const letter of ["D", "O"]) await userEvent.click(within(pad).getByRole("button", { name: letter }));
    expect(sent).toEqual([]);
    await userEvent.click(within(pad).getByRole("button", { name: "G" }));
    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "word", clueId: "across-1", letters: "DOG" } }]);
    expect(await screen.findByText("Not quite. Try another word")).toBeInTheDocument();
  });
});

describe("How to play", () => {
  it("shows before the first game and only opens the game (starting its clock) after Start", async () => {
    window.localStorage.removeItem("lit-arcade-how-to-play-seen:sudoku");
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (path: string) => {
      calls.push(path);
      return path === "/api/me" ? Response.json(testProfile) : new Response(null, { status: 404 });
    });
    openAt("/play/sudoku");
    expect(await screen.findByRole("heading", { name: "How to play" })).toBeInTheDocument();
    expect(calls).not.toContain("/api/games/sudoku/today");
    await userEvent.click(screen.getByRole("checkbox", { name: "Don't show this again" }));
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    await vi.waitFor(() => expect(calls).toContain("/api/games/sudoku/today"));
    expect(window.localStorage.getItem("lit-arcade-how-to-play-seen:sudoku")).toBe("yes");
    vi.unstubAllGlobals();
  });
});
