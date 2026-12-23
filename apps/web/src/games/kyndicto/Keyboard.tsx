import { useEffect } from "react";
import { LineIcon } from "../../design-system";
import type { KyndictoPlay, LetterState } from "./kyndictoApi";

const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const KEY_COLOURS: Record<LetterState | "unused", string> = {
  correct: "bg-letter-correct text-card",
  present: "bg-letter-present text-ink",
  absent: "bg-letter-absent text-card",
  unused: "bg-card text-ink",
};

/** Best known result for each letter so far: correct beats present beats absent. */
function letterResults(play: KyndictoPlay): Map<string, LetterState> {
  const rank: Record<LetterState, number> = { absent: 0, present: 1, correct: 2 };
  const best = new Map<string, LetterState>();
  for (const attempt of play.board.attempts) {
    attempt.states.forEach((state, index) => {
      const letter = attempt.word[index] ?? "";
      const known = best.get(letter);
      if (known === undefined || rank[state] > rank[known]) best.set(letter, state);
    });
  }
  return best;
}

interface KeyboardProps {
  readonly play: KyndictoPlay;
  readonly onLetter: (letter: string) => void;
  readonly onDelete: () => void;
  readonly onEnter: () => void;
}

/** On-screen keyboard. A physical keyboard works too. */
export function Keyboard({ play, onLetter, onDelete, onEnter }: KeyboardProps) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Enter") onEnter();
      else if (event.key === "Backspace") onDelete();
      else if (/^[a-zA-Z]$/.test(event.key)) onLetter(event.key.toUpperCase());
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLetter, onDelete, onEnter]);

  const results = letterResults(play);
  const keyClass = "grid h-12 place-items-center rounded-xl font-sans font-extrabold shadow-icon-button";
  return (
    <div className="flex flex-col gap-1.5" aria-label="Keyboard">
      {ROWS.map((row, rowIndex) => (
        <div key={row} className={`flex gap-1.5 ${rowIndex === 1 ? "px-4" : ""}`}>
          {rowIndex === 2 && (
            <button type="button" aria-label="Delete letter" className={`${keyClass} flex-wide-key bg-card text-ink`} onClick={onDelete}>
              <BackspaceIcon />
            </button>
          )}
          {[...row].map((letter) => (
            <button type="button" key={letter} className={`${keyClass} min-w-0 flex-1 text-lg ${KEY_COLOURS[results.get(letter) ?? "unused"]}`} onClick={() => onLetter(letter)}>
              {letter}
            </button>
          ))}
          {rowIndex === 2 && (
            <button type="button" className={`${keyClass} flex-wide-key bg-card text-sm text-ink`} onClick={onEnter}>
              Enter
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

const BackspaceIcon = () => (
  <LineIcon size={20}>
    <path d="M21 5H9l-6 7 6 7h12a1 1 0 001-1V6a1 1 0 00-1-1z" />
    <path d="M12 9l6 6M18 9l-6 6" />
  </LineIcon>
);
