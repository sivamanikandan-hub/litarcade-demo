import { useCallback, useState } from "react";
import { useDailyGame } from "../shared/useDailyGame";
import { kyndictoApi } from "./kyndictoApi";

export type KyndictoMessage = "not_a_word" | "too_short" | "try_again" | null;

/**
 * Screen state for KYNdicto: the letters being typed, on top of the shared game state.
 * The server checks every guess (standards 0.3).
 */
export function useKyndicto() {
  const game = useDailyGame(kyndictoApi);
  const { play, sending, setProblem, sendMove } = game;
  const [typed, setTyped] = useState("");
  const [tooShort, setTooShort] = useState(false);

  const playing = play !== null && play.status === "in_progress" && !sending;
  const wordLength = play?.board.wordLength ?? 5;

  const clearMessage = useCallback(() => {
    setTooShort(false);
    setProblem(null);
  }, [setProblem]);

  const typeLetter = useCallback(
    (letter: string) => {
      if (!playing) return;
      clearMessage();
      setTyped((current) => (current.length < wordLength ? current + letter : current));
    },
    [playing, wordLength, clearMessage],
  );

  const deleteLetter = useCallback(() => {
    if (!playing) return;
    clearMessage();
    setTyped((current) => current.slice(0, -1));
  }, [playing, clearMessage]);

  const submit = useCallback(async () => {
    if (!playing) return;
    if (typed.length < wordLength) {
      setTooShort(true);
      return;
    }
    if (await sendMove({ type: "guess", word: typed })) setTyped("");
  }, [playing, typed, wordLength, sendMove]);

  const message: KyndictoMessage = tooShort
    ? "too_short"
    : game.problem === null
      ? null
      : game.problem === "not_a_word"
        ? "not_a_word"
        : "try_again";

  return { play, typed, message, loadFailed: game.loadFailed, reload: game.reload, typeLetter, deleteLetter, submit, giveUp: game.giveUp };
}
