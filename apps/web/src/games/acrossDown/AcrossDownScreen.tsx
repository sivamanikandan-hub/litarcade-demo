import { useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { ColumnGrid, LineIcon } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame } from "../shared/useDailyGame";
import { useFrameClock } from "../shared/useFrameClock";
import { WordKeyboard } from "../shared/WordKeyboard";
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
  const [chosen, setSelected] = useState<{ clueId: string; index: number } | null>(null);
  const [notQuite, setNotQuite] = useState<string | null>(null);
  useFrameClock(play);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";

  // Found (or, at the end, all) answers are fixed letters; the player's typing fills the rest.
  const fixed = new Map<string, string>();
  for (const clue of board.clues) if (clue.answer !== null) cellsOf(clue).forEach((key, i) => fixed.set(key, clue.answer?.[i] ?? ""));
  const letters = new Map([...typed, ...fixed]);
  /** The first square at or after `from` that the player can still type in (found letters are fixed). */
  const editableFrom = (c: Clue, from: number) => {
    const cells = cellsOf(c);
    for (let i = from; i < cells.length; i += 1) if (!fixed.has(cells[i] ?? "")) return i;
    return Math.min(from, cells.length - 1);
  };

  // Until the player taps a square, the first open clue is ready to type, as drawn.
  const firstOpen = playing ? board.clues.find((c) => c.answer === null) : undefined;
  const selected = chosen ?? (firstOpen === undefined ? null : { clueId: firstOpen.id, index: editableFrom(firstOpen, 0) });
  const clue = board.clues.find((c) => c.id === selected?.clueId) ?? null;
  const selectedCells = clue === null ? [] : cellsOf(clue);
  const cursor = clue === null || selected === null ? null : selectedCells[selected.index];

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

  /** Moves to the previous or next clue that is still open, as the arrows on the clue bar do. */
  const stepClue = (step: 1 | -1) => {
    const open = board.clues.filter((c) => c.answer === null);
    if (open.length === 0) return;
    const at = open.findIndex((c) => c.id === clue?.id);
    const next = open[(at + step + open.length) % open.length] ?? open[0];
    if (next !== undefined) setSelected({ clueId: next.id, index: editableFrom(next, 0) });
  };

  const wrongNow = notQuite !== null && !sending && board.clues.find((c) => c.id === notQuite)?.answer === null;
  // Live themes are up to 12 squares wide, so letters shrink as the grid grows (the design drew 5 x 5).
  const letterSize = board.cols > 8 ? "text-sm" : board.cols > 6 ? "text-lg" : "text-size-23";
  return (
    <>
      <p className="m-0 text-center text-lead font-extrabold">{board.title}</p>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <ColumnGrid columns={board.cols} label="Crossword" className="grid w-full gap-0.5">
          {Array.from({ length: board.rows * board.cols }, (_, i) => {
            const row = Math.floor(i / board.cols);
            const col = i % board.cols;
            const key = cellKey(row, col);
            const inGrid = board.clues.some((c) => cellsOf(c).includes(key));
            if (!inGrid) return <span key={key} aria-hidden="true" />;
            const number = board.clues.find((c) => c.row === row && c.col === col)?.number;
            const fill = selectedCells.includes(key) ? "bg-game-acrossdown" : "bg-card";
            const ink = fixed.has(key) ? "text-green-deep" : "text-ink";
            return (
              <button
                type="button"
                role="gridcell"
                key={key}
                aria-label={`Row ${row + 1} column ${col + 1}${letters.get(key) ? `, ${letters.get(key)}` : ", empty"}`}
                disabled={!playing}
                onClick={() => selectCell(row, col)}
                className={`relative grid aspect-square place-items-center rounded-sm font-extrabold ${letterSize} ${fill} ${ink} ${key === cursor ? "inset-ring-3 inset-ring-ink" : "inset-ring-1 inset-ring-ink"}`}
              >
                {number !== undefined && <span className="absolute top-0.5 left-1 text-tiny leading-none font-bold text-soft">{number}</span>}
                {letters.get(key) ?? ""}
              </button>
            );
          })}
        </ColumnGrid>
      </div>
      <div className="flex h-11 flex-none items-center gap-2.5 rounded-r14 bg-game-acrossdown px-3" aria-live="polite">
        <button type="button" aria-label="Previous clue" disabled={!playing} onClick={() => stepClue(-1)} className="grid place-items-center">
          <LineIcon size={18}>
            <path d="M15 18l-6-6 6-6" />
          </LineIcon>
        </button>
        <span className="flex-1 text-sm font-bold">
          {wrongNow
            ? "Not quite. Try another word"
            : problem === "try_again"
              ? "Couldn't send that. Try again"
              : clue !== null
                ? `${clue.number} ${clue.direction}: ${clue.clue}`
                : "Tap a square to start"}
        </span>
        <button type="button" aria-label="Next clue" disabled={!playing} onClick={() => stepClue(1)} className="grid place-items-center">
          <LineIcon size={18}>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </LineIcon>
        </button>
      </div>
      {playing ? (
        <>
          <WordKeyboard disabled={clue === null} onLetter={typeLetter} onDelete={deleteLetter} />
          <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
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
