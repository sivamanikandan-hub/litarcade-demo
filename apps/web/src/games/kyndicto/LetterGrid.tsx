import type { KyndictoPlay, LetterState } from "./kyndictoApi";

const TILE_COLOURS: Record<LetterState | "typed" | "empty", string> = {
  correct: "bg-letter-correct text-card animate-rise",
  present: "bg-letter-present text-ink animate-rise",
  absent: "bg-letter-absent text-card animate-rise",
  typed: "bg-card text-ink inset-ring-2 inset-ring-stone",
  empty: "bg-line text-ink",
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
    // Rows share the free height and tiles stay square, so the board shrinks to fit under the
    // Face-Off live board instead of running over it (50px tiles at most, as drawn).
    <div role="grid" aria-label="Your guesses" className="fit-board flex min-h-0 flex-1 flex-col items-center justify-center gap-1.5">
      {rows.map((tiles, rowIndex) => (
        <div role="row" key={rowIndex} className="flex justify-center gap-1.5">
          {tiles.map((tile, column) => (
            <div
              role="gridcell"
              key={column}
              aria-label={tile.letter === "" ? "empty" : `${tile.letter}${tile.label ? `, ${tile.label}` : ""}`}
              className={`fit-tile grid flex-none place-items-center rounded-xl text-heading font-extrabold ${TILE_COLOURS[tile.style]}`}
            >
              {tile.letter}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
