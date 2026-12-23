import { WordKeyboard } from "../shared/WordKeyboard";
import type { KyndictoPlay, LetterState } from "./kyndictoApi";

const KEY_COLOURS: Record<LetterState, string> = {
  correct: "bg-letter-correct text-card",
  present: "bg-letter-present text-ink",
  absent: "bg-letter-absent text-card",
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

/** KYNdicto's keyboard: keys take the colour of the best result for that letter so far. */
export function Keyboard({ play, onLetter, onDelete, onEnter }: KeyboardProps) {
  const colours = new Map([...letterResults(play)].map(([letter, state]) => [letter, KEY_COLOURS[state]]));
  return <WordKeyboard onLetter={onLetter} onDelete={onDelete} onEnter={onEnter} keyColours={colours} />;
}
