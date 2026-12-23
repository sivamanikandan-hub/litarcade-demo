import { useCallback, useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame, type MoveProblem } from "../shared/useDailyGame";
import { useFrameClock } from "../shared/useFrameClock";
import { WordKeyboard } from "../shared/WordKeyboard";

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
  present: "bg-letter-present text-card",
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
  useFrameClock(play);
  const typeLetter = useCallback((letter: string) => setTyped((word) => (word.length < 5 ? word + letter : word)), []);
  const deleteLetter = useCallback(() => setTyped((word) => word.slice(0, -1)), []);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";
  const openRow = board.rows[row]?.solvedWith === null ? row : board.rows.findIndex((r) => r.solvedWith === null);

  const submit = async () => {
    if (typed.length !== 5 || openRow < 0) return;
    if (await sendMove({ type: "row", row: openRow, word: typed })) setTyped("");
  };
  const tile = "grid size-11 flex-none place-items-center rounded-xl text-size-19 font-extrabold";

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2">
        <p className="m-0 text-center text-mini font-bold tracking-t06em text-soft uppercase">The answer</p>
        <div aria-label={`The answer is ${board.answer}`} className="flex justify-center gap-1.5">
          {[...board.answer].map((letter, index) => (
            <span key={index} className={`${tile} bg-green-deep text-card`}>
              {letter}
            </span>
          ))}
        </div>
        <div className="h-1.5" />
        <p className="m-0 text-center text-mini font-bold tracking-t06em text-soft uppercase">Find a word for each row · tap a row</p>
        <ol className="m-0 flex list-none flex-col gap-2.5 px-0 py-1.5">
          {board.rows.map((r, index) => {
            const isOpen = index === openRow && playing;
            return (
              <li key={index}>
                <button
                  type="button"
                  aria-pressed={isOpen}
                  aria-label={`Row ${index + 1}${r.solvedWith ? `, solved with ${r.solvedWith}` : ""}`}
                  disabled={!playing || r.solvedWith !== null}
                  onClick={() => {
                    setRow(index);
                    setTyped("");
                  }}
                  className={`flex gap-1.5 rounded-2xl ${isOpen ? "outline-3 outline-offset-3 outline-green-deep" : ""}`}
                >
                  {r.pattern.map((state, position) => {
                    const shown = r.solvedWith ?? (isOpen && typed.length > 0 ? typed : null) ?? r.example;
                    const letter = shown?.[position] ?? r.hints.find((h) => h.position === position)?.letter ?? "";
                    return (
                      <span
                        key={position}
                        aria-label={`${letter || "blank"}, ${STATE_WORDS[state]}`}
                        className={`${tile} ${TILE[state]} ${r.solvedWith !== null ? "shadow-inset-ink" : ""}`}
                      >
                        {letter}
                      </span>
                    );
                  })}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="m-0 min-h-5 text-center text-sm font-semibold" aria-live="polite">
          {problem !== null && PROBLEMS[problem] !== undefined ? PROBLEMS[problem] : board.invalidEntries > 0 ? `Wrong colours: ${board.invalidEntries}` : ""}
        </p>
      </div>
      {playing ? (
        <>
          <WordKeyboard disabled={sending} onLetter={typeLetter} onDelete={deleteLetter} onEnter={() => void submit()} />
          <div className="flex flex-none justify-center gap-2">
            <button type="button" className="btn o sm" disabled={sending || board.hintsLeft === 0} onClick={() => void sendMove({ type: "hint", row: openRow })}>
              Use a hint ({board.hintsLeft})
            </button>
            <GiveUpButton timed={false} className="btn o sm" onConfirm={() => void giveUp()} />
          </div>
        </>
      ) : (
        <GameResult play={play} />
      )}
    </>
  );
}
