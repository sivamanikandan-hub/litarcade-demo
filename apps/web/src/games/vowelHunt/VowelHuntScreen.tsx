import { useCallback, useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame } from "../shared/useDailyGame";
import { useFrameClock } from "../shared/useFrameClock";

/** Vowel Hunt's part of the play view (server/games/vowelHunt/vowelHuntGame.ts `view`). */
const boardSchema = z.object({
  words: z.array(z.string()),
  wordIndex: z.number(),
  tapped: z.array(z.number()),
  strikes: z.number(),
  maxStrikes: z.number(),
  wordsCleared: z.number(),
  score: z.number(),
});
const api = gamesApi("vowel_hunt", boardSchema);
const VOWELS = "AEIOU";
const isVowel = (letter: string | undefined) => letter !== undefined && VOWELS.includes(letter);

/** Taps on the word on screen, not yet sent. Sent in one go when the word is cleared (fewer requests). */
interface LocalWord {
  readonly wordIndex: number;
  readonly taps: readonly number[];
  readonly strikes: number;
}

/** Vowel Hunt: 30 seconds. Tap every vowel; 3 wrong taps end the game. */
export function VowelHuntScreen() {
  return (
    <GameFrame gameId="vowel_hunt">
      <VowelHuntGame />
    </GameFrame>
  );
}

function VowelHuntGame() {
  const { play, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  const [local, setLocal] = useState<LocalWord | null>(null);

  const flush = useCallback(
    (word: LocalWord) => {
      if (word.taps.length > 0) void sendMove({ type: "taps", wordIndex: word.wordIndex, taps: word.taps });
    },
    [sendMove],
  );
  const onTimeUp = useCallback(() => {
    if (local !== null) flush(local);
    reload();
  }, [local, flush, reload]);
  useFrameClock(play, onTimeUp);

  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";

  // What's on screen: our unsent taps if we are ahead of the server, else the server's state.
  const current: LocalWord =
    local !== null && local.wordIndex >= board.wordIndex
      ? local
      : { wordIndex: board.wordIndex, taps: board.tapped, strikes: board.strikes };
  const word = board.words[current.wordIndex] ?? "";
  // Taps the server already has for this word (after reopening mid-game) plus our unsent ones.
  const serverTaps = board.wordIndex === current.wordIndex ? board.tapped : [];
  const shownTaps = [...new Set([...serverTaps, ...current.taps])];

  const tap = (position: number) => {
    if (!playing || shownTaps.includes(position)) return;
    const taps = [...shownTaps, position];
    const strikes = current.strikes + (isVowel(word[position]) ? 0 : 1);
    const cleared = [...word].every((letter, i) => !isVowel(letter) || taps.includes(i));
    // Only taps the server hasn't seen yet are sent.
    const unsentBefore = local?.wordIndex === current.wordIndex ? local.taps : [];
    const unsent = { wordIndex: current.wordIndex, taps: [...unsentBefore, position], strikes };
    if (cleared || strikes >= board.maxStrikes) {
      flush(unsent);
      setLocal({ wordIndex: current.wordIndex + (cleared ? 1 : 0), taps: [], strikes });
    } else {
      setLocal(unsent);
    }
  };

  return (
    <>
      <div className="flex flex-none justify-between text-xs font-extrabold tracking-t04em" aria-live="polite">
        <span>WORDS {board.wordsCleared}</span>
        <span>
          STRIKES {current.strikes}/{board.maxStrikes}
        </span>
        <span>SCORE {board.score}</span>
      </div>
      {playing ? (
        <>
          {/* Five tiles a row, as drawn; long words (up to 15 letters) wrap to more rows. */}
          <div aria-label="Word" className="mx-auto mt-3 flex w-76 flex-none flex-wrap justify-center gap-1.5">
            {[...word].map((letter, position) => {
              const tapped = shownTaps.includes(position);
              const style = !tapped ? "bg-card text-ink shadow-icon-button" : isVowel(letter) ? "animate-rise bg-green-deep text-card" : "bg-game-acrossdown text-ink/50";
              return (
                <button
                  type="button"
                  key={`${current.wordIndex}-${position}`}
                  aria-label={`${letter}${tapped ? (isVowel(letter) ? ", found" : ", wrong") : ""}`}
                  onClick={() => tap(position)}
                  className={`grid size-14 flex-none place-items-center rounded-xl text-size-25 font-extrabold ${style}`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
          <div className="flex-1" />
          <GiveUpButton
            timed
            className="flex h-10 flex-none items-center gap-1.5 self-center rounded-full bg-card px-4 text-chip font-extrabold shadow-icon-button"
            onConfirm={() => {
              if (local !== null) flush(local); // send unsent taps first; calls run in order
              void giveUp();
            }}
          />
        </>
      ) : (
        <GameResult play={play} details={<p className="m-0 text-center text-sm">{board.wordsCleared} words cleared</p>} />
      )}
    </>
  );
}
