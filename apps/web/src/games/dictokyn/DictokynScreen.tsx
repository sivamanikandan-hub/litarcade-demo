import { useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { Button } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame, type MoveProblem } from "../shared/useDailyGame";

/** dictoKYN's part of the play view (server/games/dictokyn/dictokynGame.ts `view`). */
const letterState = z.enum(["correct", "present", "absent"]);
type LetterState = z.infer<typeof letterState>;
const boardSchema = z.object({
  answer: z.string(),
  rows: z.array(
    z.object({
      pattern: z.array(letterState),
      solvedWith: z.string().nullable(),
      hints: z.array(z.object({ position: z.number(), letter: z.string() })),
      example: z.string().nullable(),
    }),
  ),
  invalidEntries: z.number(),
  hintsLeft: z.number(),
});
const api = gamesApi("dictokyn", boardSchema);

const TILE: Record<LetterState, string> = {
  correct: "bg-letter-correct text-card",
  present: "bg-letter-present text-ink",
  absent: "bg-letter-absent text-card",
};
const STATE_WORDS: Record<LetterState, string> = { correct: "right place", present: "wrong place", absent: "not in word" };
const PROBLEMS: Partial<Record<Exclude<MoveProblem, null>, string>> = {
  not_a_word: "Not in the word list",
  already_used: "You already tried that word here",
  no_hints_left: "No hints left",
  try_again: "Couldn't send that. Try again",
};

/** dictoKYN: you know the word. Find a real word that gives each row's colours. */
export function DictokynScreen() {
  return (
    <GameFrame gameId="dictokyn">
      <DictokynGame />
    </GameFrame>
  );
}

function DictokynGame() {
  const { play, problem, sending, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  const [row, setRow] = useState(0);
  const [typed, setTyped] = useState("");
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";
  const openRow = board.rows[row]?.solvedWith === null ? row : board.rows.findIndex((r) => r.solvedWith === null);

  const submit = async () => {
    if (typed.length !== 5 || openRow < 0) return;
    if (await sendMove({ type: "row", row: openRow, word: typed })) setTyped("");
  };

  return (
    <>
      <p className="m-0 text-center">
        The word is <b className="tracking-widest">{board.answer}</b>
      </p>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {board.rows.map((r, index) => (
          <li key={index}>
            <button
              type="button"
              aria-pressed={index === openRow}
              aria-label={`Row ${index + 1}${r.solvedWith ? `, solved with ${r.solvedWith}` : ""}`}
              disabled={!playing || r.solvedWith !== null}
              onClick={() => setRow(index)}
              className={`flex w-full justify-center gap-1.5 rounded-tab p-1.5 ${index === openRow && playing ? "ring-2 ring-ink" : ""}`}
            >
              {r.pattern.map((state, position) => {
                const letter = r.solvedWith?.[position] ?? r.example?.[position] ?? r.hints.find((h) => h.position === position)?.letter ?? "";
                return (
                  <span key={position} aria-label={`${letter || "blank"}, ${STATE_WORDS[state]}`} className={`grid size-11 place-items-center rounded-tag text-xl font-extrabold ${TILE[state]}`}>
                    {letter}
                  </span>
                );
              })}
            </button>
          </li>
        ))}
      </ol>
      <p className="m-0 min-h-6 text-center font-semibold" aria-live="polite">
        {problem !== null && PROBLEMS[problem] !== undefined ? PROBLEMS[problem] : `Wrong colours: ${board.invalidEntries}`}
      </p>
      {playing ? (
        <>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <label className="sr-only" htmlFor="dictokyn-word">
              Word for row {openRow + 1}
            </label>
            <input
              id="dictokyn-word"
              value={typed}
              maxLength={5}
              autoComplete="off"
              autoCapitalize="characters"
              onChange={(event) => setTyped(event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5))}
              className="min-h-13 min-w-0 flex-1 rounded-button bg-card px-4 text-xl font-extrabold tracking-widest uppercase ring-2 ring-ink"
            />
            <button type="submit" disabled={sending || typed.length !== 5} className="min-h-13 rounded-button bg-ink px-4 font-bold text-card disabled:opacity-50">
              Check word
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={sending || board.hintsLeft === 0} onClick={() => void sendMove({ type: "hint", row: openRow })}>
              Use a hint ({board.hintsLeft})
            </Button>
            <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
          </div>
        </>
      ) : (
        <GameResult play={play} />
      )}
    </>
  );
}
