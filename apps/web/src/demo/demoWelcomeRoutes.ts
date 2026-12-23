import { z } from "zod";
import { GAMES, isGameId } from "../../../../shared/games/registry";
import { giveUp, makeMove, openTodaysGame, type PlayAnswer } from "./demoPlays";
import { newDemoState, type DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. First visit and guests (Proposed in docs/api-contract.md):
 * - display name (prototype A3);
 * - a guest's puzzle in a browser (G1-G3, I1-I3): played on its own store, never on an account.
 * The real sign-in is the KYN app's JWT (main branch); none of that runs here.
 */

const json = (status: number, body: unknown) => Response.json(body, { status });
const badRequest = () => json(400, { error: "bad_request" });
const notFound = () => json(404, { error: "not_found" });

/** 3 to 16 letters, numbers or underscores (A3). */
export const displayNameSchema = z.string().regex(/^[A-Za-z0-9_]{3,16}$/);
const nameBody = z.strictObject({ name: displayNameSchema });
const moveBody = z.strictObject({ puzzleId: z.string(), move: z.unknown() });
const giveUpBody = z.strictObject({ puzzleId: z.string() });


interface Context {
  readonly state: DemoState;
  readonly save: (state: DemoState) => void;
  readonly today: string;
  readonly nowUs: number;
}

export function createWelcomeRoutes() {
  /** The guest's puzzles live only in memory (in the real app: this browser only, nothing on a server account). */
  let guest: DemoState | null = null;

  return function handleWelcome(parts: readonly string[], method: string, body: unknown, { state, save, today, nowUs }: Context): Response | null {
    const route = parts.join("/");
    if (route === "display-name" && method === "PUT") {
      const parsed = nameBody.safeParse(body);
      if (!parsed.success) return json(422, { error: "bad_name" });
      save({ ...state, displayName: parsed.data.name });
      return json(200, { name: parsed.data.name });
    }
    // /guest/games/{gameId}/{today|moves|give-up}
    if (parts[0] === "guest" && parts[1] === "games" && parts.length === 4) {
      const gameId = parts[2] ?? "";
      if (!isGameId(gameId)) return notFound();
      const store = guest ?? newDemoState(today);
      const context = { game: GAMES[gameId], today, nowUs, paysCoins: false };
      const answer = (result: { state: DemoState; answer: PlayAnswer }) => {
        guest = result.state;
        const a = result.answer;
        if (a.ok) return json(200, a.view);
        return json(a.status, a.view === undefined ? { error: a.error } : { error: a.error, view: a.view });
      };
      if (parts[3] === "today" && method === "GET") {
        const opened = openTodaysGame(store, context);
        guest = opened.state;
        return json(200, opened.view);
      }
      if (parts[3] === "moves" && method === "POST") {
        const parsed = moveBody.safeParse(body);
        return parsed.success ? answer(makeMove(store, context, parsed.data.puzzleId, parsed.data.move)) : badRequest();
      }
      if (parts[3] === "give-up" && method === "POST") {
        const parsed = giveUpBody.safeParse(body);
        return parsed.success ? answer(giveUp(store, context, parsed.data.puzzleId)) : badRequest();
      }
      return notFound();
    }
    return null;
  };
}
