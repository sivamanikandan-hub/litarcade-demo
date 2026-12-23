import { feedback } from "../../lib/feedback/feedback";
import { useEffect } from "react";
import { LineIcon } from "../../design-system";

const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const PLAIN_KEY = "bg-card text-ink";

interface WordKeyboardProps {
  readonly onLetter: (letter: string) => void;
  /** Leave out for games that take one letter at a time (no Delete or Enter key). */
  readonly onDelete?: () => void;
  readonly onEnter?: () => void;
  /** Colour classes for letters the game already knows something about (green, amber, grey). */
  readonly keyColours?: ReadonlyMap<string, string>;
  /** Letters that can't be pressed again, such as letters already guessed. */
  readonly usedLetters?: readonly string[];
  readonly disabled?: boolean;
}

/**
 * The design's on-screen keyboard (KYN, DIC and ONE screens), shared by the word games.
 * A physical keyboard works too.
 */
export function WordKeyboard({ onLetter, onDelete, onEnter, keyColours, usedLetters = [], disabled = false }: WordKeyboardProps) {
  useEffect(() => {
    if (disabled) return undefined;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "Enter") onEnter?.();
      else if (event.key === "Backspace") onDelete?.();
      else if (/^[a-zA-Z]$/.test(event.key) && !usedLetters.includes(event.key.toUpperCase())) onLetter(event.key.toUpperCase());
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLetter, onDelete, onEnter, usedLetters, disabled]);

  const keyClass = "grid h-12 place-items-center rounded-xl font-sans font-extrabold shadow-icon-button";
  return (
    <div className="flex flex-none flex-col gap-1.5" aria-label="Keyboard" data-own-sound onClickCapture={() => feedback("key")}>
      {ROWS.map((row, rowIndex) => (
        <div key={row} className={`flex gap-1.5 ${rowIndex === 1 ? "px-4" : ""}`}>
          {rowIndex === 2 && onDelete !== undefined && (
            <button type="button" aria-label="Delete letter" disabled={disabled} className={`${keyClass} flex-wide-key ${PLAIN_KEY}`} onClick={onDelete}>
              <BackspaceIcon />
            </button>
          )}
          {[...row].map((letter) => (
            <button
              type="button"
              key={letter}
              disabled={disabled || usedLetters.includes(letter)}
              className={`${keyClass} min-w-0 flex-1 text-lg ${keyColours?.get(letter) ?? PLAIN_KEY}`}
              onClick={() => onLetter(letter)}
            >
              {letter}
            </button>
          ))}
          {rowIndex === 2 && onEnter !== undefined && (
            <button type="button" disabled={disabled} className={`${keyClass} flex-wide-key text-sm ${PLAIN_KEY}`} onClick={onEnter}>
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
