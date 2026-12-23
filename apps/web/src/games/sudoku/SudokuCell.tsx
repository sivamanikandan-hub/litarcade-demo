interface SudokuCellProps {
  readonly cell: number;
  readonly value: number;
  /** Printed in the puzzle, or filled by a hint: the player can't change it. */
  readonly given: boolean;
  readonly wrong: boolean;
  readonly selected: boolean;
  readonly notes: readonly number[];
  readonly disabled: boolean;
  readonly onSelect: () => void;
}

/**
 * One square of the 6 x 6 grid, drawn as in the design (SUD): printed numbers on paper, the
 * player's own in green, and a thicker edge after column 3 and rows 2 and 4 to show the boxes.
 */
export function SudokuCell({ cell, value, given, wrong, selected, notes, disabled, onSelect }: SudokuCellProps) {
  const row = Math.floor(cell / 6);
  const col = cell % 6;
  const boxRight = col === 2;
  const boxBottom = row === 1 || row === 3;
  const edge = boxRight && boxBottom ? "shadow-edge-corner" : boxRight ? "shadow-edge-right" : boxBottom ? "shadow-edge-bottom" : "";
  const fill = selected ? "bg-sage-pale" : given ? "bg-paper" : "bg-card";
  const ink = wrong ? "text-down" : given ? "text-ink" : "text-green-deep";
  return (
    <button
      type="button"
      role="gridcell"
      aria-label={`Row ${row + 1} column ${col + 1}, ${value === 0 ? "empty" : value}${wrong ? ", wrong" : ""}${given ? ", given" : ""}`}
      aria-selected={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`grid size-13 place-items-center border-r border-b border-key text-size-23 font-extrabold ${fill} ${ink} ${edge} ${
        selected ? "inset-ring-2 inset-ring-green-deep" : ""
      }`}
    >
      {value !== 0 ? (
        value
      ) : notes.length > 0 ? (
        <span aria-hidden="true" className="grid grid-cols-3 gap-x-1 text-mini font-bold text-soft">
          {[1, 2, 3, 4, 5, 6].map((digit) => (
            <span key={digit}>{notes.includes(digit) ? digit : " "}</span>
          ))}
        </span>
      ) : (
        ""
      )}
    </button>
  );
}
