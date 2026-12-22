import { useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { Button, ColumnGrid } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { LetterPad } from "../shared/LetterPad";
import { useDailyGame } from "../shared/useDailyGame";
import { cellKey, cellsOf, lettersIn } from "./crosswordCells";

/** AcrossDown's part of the play view (server/games/acrossDown/acrossDownGame.ts `view`). */
const clueSchema = z.object({
  id: z.string(),
  number: z.number(),
  direction: z.enum(["across", "down"]),
  row: z.number(),
  col: z.number(),
  length: z.number(),
  clue: z.string(),
  answer: z.string().nullable(),
});
type Clue = z.infer<typeof clueSchema>;
const boardSchema = z.object({ title: z.string(), rows: z.number(), cols: z.number(), clues: z.array(clueSchema), wrongChecks: z.number() });
const api = gamesApi("across_down", boardSchema);

/** AcrossDown: today's themed crossword. A word is checked by the server once all its letters are in. */
export function AcrossDownScreen() {
  return (
    <GameFrame gameId="across_down">
      <AcrossDownGame />
    </GameFrame>
  );
}

function AcrossDownGame() {
  const { play, problem, sending, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  const [typed, setTyped] = useState<ReadonlyMap<string, string>>(new Map());
  const [selected, setSelected] = useState<{ clueId: string; index: number } | null>(null);
  const [notQuite, setNotQuite] = useState<string | null>(null);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";

  // Found (or, at the end, all) answers are fixed letters; the player's typing fills the rest.
  const fixed = new Map<string, string>();
  for (const clue of board.clues) if (clue.answer !== null) cellsOf(clue).forEach((key, i) => fixed.set(key, clue.answer?.[i] ?? ""));
  const letters = new Map([...typed, ...fixed]);
  const clue = board.clues.find((c) => c.id === selected?.clueId) ?? null;
  const selectedCells = clue === null ? [] : cellsOf(clue);
  const cursor = clue === null || selected === null ? null : selectedCells[selected.index];

  /** The first square at or after `from` that the player can still type in (found letters are fixed). */
  const editableFrom = (c: Clue, from: number) => {
    const cells = cellsOf(c);
    for (let i = from; i < cells.length; i += 1) if (!fixed.has(cells[i] ?? "")) return i;
    return Math.min(from, cells.length - 1);
  };

  const selectCell = (row: number, col: number) => {
    const key = cellKey(row, col);
    const here = board.clues.filter((c) => c.answer === null && cellsOf(c).includes(key));
    // Tapping the same cell again switches between across and down.
    const next = here.find((c) => c.id !== clue?.id && cursor === key) ?? here.find((c) => c.id === clue?.id) ?? here[0];
    if (next !== undefined) setSelected({ clueId: next.id, index: editableFrom(next, cellsOf(next).indexOf(key)) });
  };

  /** Sends every unfound word through `key` whose letters are now all filled in. */
  const checkWordsThrough = (key: string, after: ReadonlyMap<string, string>) => {
    const all = new Map([...after, ...fixed]);
    for (const c of board.clues) {
      if (c.answer !== null || !cellsOf(c).includes(key)) continue;
      const word = lettersIn(c, all);
      if (word === null) continue;
      setNotQuite(c.id); // shown only if the server leaves it unfound
      void sendMove({ type: "word", clueId: c.id, letters: word });
    }
  };

  const typeLetter = (letter: string) => {
    if (clue === null || selected === null || cursor === undefined || cursor === null || fixed.has(cursor)) return;
    const next = new Map(typed);
    next.set(cursor, letter);
    setTyped(next);
    setNotQuite(null);
    setSelected({ clueId: clue.id, index: editableFrom(clue, selected.index + 1) });
    checkWordsThrough(cursor, next);
  };

  const deleteLetter = () => {
    if (clue === null || selected === null || cursor === undefined || cursor === null) return;
    const next = new Map(typed);
    next.delete(cursor);
    setTyped(next);
    setNotQuite(null);
    setSelected({ clueId: clue.id, index: Math.max(selected.index - 1, 0) });
  };

  const wrongNow = notQuite !== null && !sending && board.clues.find((c) => c.id === notQuite)?.answer === null;
  return (
    <>
      <p className="m-0 text-center font-semibold">{board.title}</p>
      <ColumnGrid columns={board.cols} label="Crossword">
        {Array.from({ length: board.rows * board.cols }, (_, i) => {
          const row = Math.floor(i / board.cols);
          const col = i % board.cols;
          const key = cellKey(row, col);
          const inGrid = board.clues.some((c) => cellsOf(c).includes(key));
          if (!inGrid) return <span key={key} aria-hidden="true" />;
          const number = board.clues.find((c) => c.row === row && c.col === col)?.number;
          const style = key === cursor ? "bg-amber" : selectedCells.includes(key) ? "bg-mint" : fixed.has(key) ? "bg-game-acrossdown" : "bg-card";
          return (
            <button
              type="button"
              role="gridcell"
              key={key}
              aria-label={`Row ${row + 1} column ${col + 1}${letters.get(key) ? `, ${letters.get(key)}` : ", empty"}`}
              disabled={!playing}
              onClick={() => selectCell(row, col)}
              className={`relative grid aspect-square place-items-center rounded-tag text-base font-extrabold shadow-card ${style}`}
            >
              {number !== undefined && <span className="absolute top-0 left-0.5 text-xs leading-none font-semibold">{number}</span>}
              {letters.get(key) ?? ""}
            </button>
          );
        })}
      </ColumnGrid>
      <p className="m-0 min-h-12 text-center" aria-live="polite">
        {wrongNow ? "Not quite. Try another word" : problem === "try_again" ? "Couldn't send that. Try again" : clue !== null ? `${clue.number} ${clue.direction}: ${clue.clue}` : "Tap a square to start"}
      </p>
      {playing ? (
        <>
          <LetterPad used={[]} disabled={clue === null} onLetter={typeLetter} />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={clue === null} onClick={deleteLetter}>
              Delete letter
            </Button>
            <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
          </div>
        </>
      ) : (
        <GameResult play={play} details={<ClueList clues={board.clues} />} />
      )}
    </>
  );
}

function ClueList({ clues }: { clues: readonly Clue[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
      {clues.map((c) => (
        <li key={c.id}>
          <b>
            {c.number} {c.direction}
          </b>{" "}
          {c.answer} · {c.clue}
        </li>
      ))}
    </ul>
  );
}
