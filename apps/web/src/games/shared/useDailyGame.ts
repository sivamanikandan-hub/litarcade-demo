import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePlaySource } from "./playSource";
import { feedback } from "../../lib/feedback/feedback";
import { MoveRefusedError, type gamesApi, type MoveRefusal, type PlayView } from "../../api/gamesApi";

type GameApi<Board> = ReturnType<typeof gamesApi<Board>>;

/** What a game screen shows when a move didn't go through. */
export type MoveProblem = MoveRefusal | "try_again" | null;

/**
 * Screen state shared by every daily game. The server is the referee (standards 0.3):
 * this hook sends moves one at a time, in order, and shows whatever the server answers.
 */
export function useDailyGame<Board>(dailyApi: GameApi<Board>) {
  const source = usePlaySource();
  const api = useMemo(() => (source === null ? dailyApi : dailyApi.at(source.basePath)), [dailyApi, source]);
  const [play, setPlay] = useState<PlayView<Board> | null>(null);
  const [problem, setProblem] = useState<MoveProblem>(null);
  const [sending, setSending] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const fetchPlay = useCallback(() => {
    api.open().then(setPlay, () => setLoadFailed(true));
  }, [api]);
  useEffect(fetchPlay, [fetchPlay]);

  const reload = useCallback(() => {
    setLoadFailed(false);
    fetchPlay();
  }, [fetchPlay]);

  /** Runs server calls strictly one after another, so moves arrive in the order they were made. */
  const run = useCallback(
    (call: () => Promise<PlayView<Board>>): Promise<boolean> => {
      const next = queue.current.then(async () => {
        setSending(true);
        try {
          setPlay(await call());
          setProblem(null);
          return true;
        } catch (error) {
          feedback("nope");
          if (error instanceof MoveRefusedError) {
            if (error.view !== null) setPlay(error.view as PlayView<Board>);
            if (error.reason !== "already_ended" && error.reason !== "time_up") setProblem(error.reason);
          } else {
            setProblem("try_again");
          }
          return false;
        } finally {
          setSending(false);
        }
      });
      queue.current = next;
      return next;
    },
    [],
  );

  const sendMove = useCallback(
    (move: unknown) => (play === null ? Promise.resolve(false) : run(() => api.move(play.puzzleId, move))),
    [api, play, run],
  );
  const giveUp = useCallback(
    () => (play === null ? Promise.resolve(false) : run(() => api.giveUp(play.puzzleId))),
    [api, play, run],
  );

  const ended = play?.status === "ended";
  useEffect(() => {
    if (ended) source?.onEnded?.();
  }, [ended, source]);

  return { play, problem, setProblem, sending, loadFailed, reload, sendMove, giveUp };
}
