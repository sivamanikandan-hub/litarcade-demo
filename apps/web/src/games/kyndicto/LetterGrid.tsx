import type { KyndictoPlay, LetterState } from "./kyndictoApi";

const TILE_COLOURS: Record<LetterState | "typed" | "empty", string> = {
  correct: "bg-letter-correct text-card",
  present: "bg-letter-present text-ink",
  absent: "bg-letter-absent text-card",
  typed: "bg-card text-ink ring-2 ring-ink",
  empty: "bg-card text-ink",
};

/** Words for screen readers, so the result is never carried by colour alone (standards 8). */
const STATE_WORDS: Record<LetterState, string> = { correct: "right place", present: "wrong place", absent: "not in word" };

/** The 6 × 5 board: past guesses with their colours, the row being typed, then empty rows. */
export function LetterGrid({ play, typed }: { play: KyndictoPlay; typed: string }) {
  const board = play.board;
  const rows = Array.from({ length: board.maxAttempts }, (_, rowIndex) => {
    const attempt = board.attempts[rowIndex];
    const isTypingRow = rowIndex === board.attempts.length && play.status === "in_progress";
    return Array.from({ length: board.wordLength }, (_, column) => {
      if (attempt !== undefined) {
        const state = attempt.states[column] ?? "absent";
        return { letter: attempt.word[column] ?? "", style: state, label: STATE_WORDS[state] };
      }
      const letter = isTypingRow ? (typed[column] ?? "") : "";
      return { letter, style: letter === "" ? "empty" : "typed", label: "" } as const;
    });
  });

  return (
    <div role="grid" aria-label="Your guesses" className="mx-auto grid gap-1.5">
      {rows.map((tiles, rowIndex) => (
        <div role="row" key={rowIndex} className="grid grid-cols-5 gap-1.5">
          {tiles.map((tile, column) => (
            <div
              role="gridcell"
              key={column}
              aria-label={tile.letter === "" ? "empty" : `${tile.letter}${tile.label ? `, ${tile.label}` : ""}`}
              className={`grid size-14 place-items-center rounded-tab text-2xl font-extrabold shadow-card ${TILE_COLOURS[tile.style]}`}
            >
              {tile.letter}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
