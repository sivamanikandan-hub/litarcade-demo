import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { PlayView } from "../../api/gamesApi";

/**
 * Where a game screen's play lives when it is NOT today's daily game:
 * - "round": a Face-Off round or duel (`/api/face-off/matches/{id}/rounds/{n}`); the match
 *   screen draws the frame, and the result waits for the round to end.
 * - "guest": a guest's puzzle in a browser (`/api/guest/...`); nothing is saved to an account,
 *   and the result asks them to join.
 * - "season": a season game, an existing game with a themed name and words (`/api/seasons/...`).
 * The same game screens serve all of them, so a rule or layout fix lands everywhere at once.
 */
export interface PlaySource {
  readonly kind: "round" | "guest" | "season";
  readonly basePath: string;
  /** Shown in the top bar instead of the game's own name (a season game's themed name). */
  readonly title?: string;
  /** Called once when the play ends (finished, gave up or out of time). */
  readonly onEnded?: () => void;
  /** What shows instead of the solo result. */
  readonly renderResult: (play: PlayView<unknown>, headline: string | undefined) => ReactNode;
}

const PlaySourceContext = createContext<PlaySource | null>(null);

export function PlaySourceProvider({ kind, basePath, title, onEnded, renderResult, children }: PlaySource & { children: ReactNode }) {
  const value = useMemo(
    () => ({ kind, basePath, renderResult, ...(onEnded === undefined ? {} : { onEnded }), ...(title === undefined ? {} : { title }) }),
    [kind, basePath, title, onEnded, renderResult],
  );
  return <PlaySourceContext value={value}>{children}</PlaySourceContext>;
}

/** The play source this game is part of, or null for today's daily game. */
export function usePlaySource(): PlaySource | null {
  return useContext(PlaySourceContext);
}
