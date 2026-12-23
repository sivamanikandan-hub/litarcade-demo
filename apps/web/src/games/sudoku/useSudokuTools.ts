import { useState } from "react";

/** One change the player made, so Undo can put the cell back as it was. */
interface Change {
  readonly cell: number;
  readonly before: number;
}

/**
 * The design's Notes and Undo (SUD screen). Both live on the phone only: notes are pencil marks
 * the server never sees, and Undo sends an ordinary enter or erase move that restores the cell.
 */
export function useSudokuTools() {
  const [notesOn, setNotesOn] = useState(false);
  const [notes, setNotes] = useState<ReadonlyMap<number, readonly number[]>>(new Map());
  const [history, setHistory] = useState<readonly Change[]>([]);

  const toggleNote = (cell: number, digit: number) =>
    setNotes((current) => {
      const next = new Map(current);
      const marks = current.get(cell) ?? [];
      next.set(cell, marks.includes(digit) ? marks.filter((d) => d !== digit) : [...marks, digit].sort());
      return next;
    });
  const clearNotes = (cell: number) =>
    setNotes((current) => {
      const next = new Map(current);
      next.delete(cell);
      return next;
    });
  const remember = (cell: number, before: number) => setHistory((current) => [...current, { cell, before }]);
  const takeLast = (): Change | undefined => {
    const last = history.at(-1);
    setHistory((current) => current.slice(0, -1));
    return last;
  };
  const forgetAll = () => {
    setHistory([]);
    setNotes(new Map());
  };

  return { notesOn, setNotesOn, notes, toggleNote, clearNotes, canUndo: history.length > 0, remember, takeLast, forgetAll };
}
