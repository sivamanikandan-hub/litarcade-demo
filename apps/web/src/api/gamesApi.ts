import { z } from "zod";
import type { GameId } from "../../../../shared/games/gameIds";
import { LitArcadeApiError, send } from "./litArcadeApi";

/**
 * Calls to the shared daily-game endpoints (server/functions/games.ts). Every game uses the
 * same three calls; only the `board` part differs, so each game passes its own board schema.
 */
const playResultSchema = z.object({ score: z.number(), solved: z.boolean(), durationMs: z.number() });

export function playViewSchema<Board extends z.ZodType>(board: Board) {
  return z.object({
    gameId: z.string(),
    puzzleId: z.string(),
    date: z.string(),
    status: z.enum(["in_progress", "ended"]),
    endReason: z.enum(["completed", "gave_up"]).nullable(),
    timeLimitMs: z.number().nullable(),
    elapsedMs: z.number(),
    board,
    result: playResultSchema.nullable(),
  });
}

export type PlayView<Board> = Omit<z.infer<ReturnType<typeof playViewSchema>>, "board"> & { board: Board };

/** Why the server refused a move (the move counted for nothing). Matches server/games/engine.ts. */
export type MoveRefusal = "not_a_word" | "too_short" | "already_used" | "not_allowed" | "no_hints_left";

/** A move the server refused or could not take, with the current view when the server sent one. */
export class MoveRefusedError<Board> extends Error {
  constructor(
    readonly reason: MoveRefusal | "already_ended" | "time_up",
    readonly view: PlayView<Board> | null,
  ) {
    super(`move refused: ${reason}`);
  }
}

const refusalSchema = z.object({
  error: z.enum(["not_a_word", "too_short", "already_used", "not_allowed", "no_hints_left", "already_ended", "time_up"]),
  view: z.unknown().optional(),
});

export function gamesApi<Board>(gameId: GameId, boardSchema: z.ZodType<Board>, base = `/api/games/${gameId}`) {
  const viewSchema = playViewSchema(boardSchema);

  const parseView = (data: unknown): PlayView<Board> => {
    const result = viewSchema.safeParse(data);
    if (!result.success) throw new LitArcadeApiError("try_again");
    return result.data as PlayView<Board>;
  };

  /** POSTs, turning a 409/422 answer into MoveRefusedError (with the view, so the screen can redraw). */
  const post = async (path: string, body: unknown): Promise<PlayView<Board>> => {
    const response = await send(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, [409, 422]);
    const data: unknown = await response.json();
    if (response.ok) return parseView(data);
    const refusal = refusalSchema.safeParse(data);
    if (!refusal.success) throw new LitArcadeApiError("try_again");
    throw new MoveRefusedError<Board>(refusal.data.error, refusal.data.view === undefined ? null : parseView(refusal.data.view));
  };

  return {
    /** The same calls for a Face-Off round, whose play lives at `roundBase` (same shapes). */
    at(roundBase: string) {
      return gamesApi(gameId, boardSchema, roundBase);
    },
    /** Opens today's game. The first open starts the player's clock and counts for the streak. */
    async open(): Promise<PlayView<Board>> {
      return parseView(await (await send(`${base}/today`)).json());
    },
    /** Sends one move. The server checks it against the game's rules. */
    move(puzzleId: string, move: unknown): Promise<PlayView<Board>> {
      return post(`${base}/moves`, { puzzleId, move });
    },
    /** Ends the play as it stands. It still counts for the streak. */
    giveUp(puzzleId: string): Promise<PlayView<Board>> {
      return post(`${base}/give-up`, { puzzleId });
    },
  };
}
