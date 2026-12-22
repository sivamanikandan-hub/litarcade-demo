const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

/** An on-screen A to Z pad. `used` letters are dimmed and can't be tapped again. */
export function LetterPad({ used, disabled, onLetter }: { used: readonly string[]; disabled: boolean; onLetter: (letter: string) => void }) {
  return (
    <div aria-label="Letters" className="flex flex-col gap-1.5">
      {ROWS.map((row) => (
        <div key={row} className="flex justify-center gap-1">
          {[...row].map((letter) => (
            <button
              type="button"
              key={letter}
              disabled={disabled || used.includes(letter)}
              onClick={() => onLetter(letter)}
              className="min-h-12 flex-1 rounded-tag bg-key font-bold disabled:opacity-40"
            >
              {letter}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
