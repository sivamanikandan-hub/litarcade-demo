import { z } from "zod";
import { GAME_IDS } from "../../../../shared/games/gameIds";
import { GAMES } from "../../../../shared/games/registry";
import { duelOpponents, finishRound, hostRoom, joinRoom, liveLane, matchView, PUBLIC_ROOMS, roundStore, startDuel, startMatch, type Match, type MyLook } from "./demoFaceOff";
import { giveUp, makeMove, openTodaysGame, type PlayAnswer } from "./demoPlays";

/**
 * DEMO BUILD ONLY. The `/api/face-off/...` requests (Proposed in docs/api-contract.md),
 * answered in the browser. Matches live in memory: reloading the page ends them, which is
 * fine for a design review.
 */

const json = (status: number, body: unknown) => Response.json(body, { status });
const notFound = () => json(404, { error: "not_found" });
const badRequest = () => json(400, { error: "bad_request" });

const gameId = z.enum(GAME_IDS);
/** Face-Off round lengths: 1, 3 or 5 minutes (Face-Off repo, faceoff-round-lengths). */
const roundSeconds = z.union([z.literal(60), z.literal(180), z.literal(300)]);
const hostBody = z.strictObject({ gameId, rounds: z.number().int().min(1).max(5), roundSeconds, maxPlayers: z.number().int().min(2).max(10), visibility: z.enum(["private", "public"]) });
const joinBody = z.strictObject({ code: z.string().regex(/^[A-Za-z]{4}$/) });
const duelBody = z.strictObject({ gameId, bestOf: z.union([z.literal(1), z.literal(3), z.literal(5)]), roundSeconds, opponent: z.string().max(32).nullable() });
const moveBody = z.strictObject({ puzzleId: z.string(), move: z.unknown() });
const giveUpBody = z.strictObject({ puzzleId: z.string() });

interface Context {
  readonly nowUs: () => number;
  readonly today: () => string;
  readonly me: () => MyLook;
}

export function createFaceOffRoutes({ nowUs, today, me }: Context) {
  const matches = new Map<string, Match>();
  const keep = (match: Match) => {
    matches.set(match.id, match);
    return json(200, matchView(match, nowUs(), me()));
  };

  /** Your play in one round: same open / move / give up as the daily games, on its own puzzle. */
  function roundPlay(match: Match, round: number, action: string, method: string, body: unknown): Response {
    if (match.status !== "playing" || round !== match.currentRound) return json(409, { error: "round_over" });
    const store = roundStore(match, round, today());
    const context = { game: GAMES[match.settings.gameId], today: today(), nowUs: nowUs(), paysCoins: false };
    const answer = (result: { state: typeof store; answer: PlayAnswer }) => {
      match.roundPlays.set(round, result.state);
      const a = result.answer;
      if (a.ok) return json(200, a.view);
      return json(a.status, a.view === undefined ? { error: a.error } : { error: a.error, view: a.view });
    };
    if (action === "today" && method === "GET") {
      const opened = openTodaysGame(store, context);
      match.roundPlays.set(round, opened.state);
      return json(200, opened.view);
    }
    if (action === "moves" && method === "POST") {
      const parsed = moveBody.safeParse(body);
      return parsed.success ? answer(makeMove(store, context, parsed.data.puzzleId, parsed.data.move)) : badRequest();
    }
    if (action === "give-up" && method === "POST") {
      const parsed = giveUpBody.safeParse(body);
      return parsed.success ? answer(giveUp(store, context, parsed.data.puzzleId)) : badRequest();
    }
    return notFound();
  }

  /** Answers a `/api/face-off/...` request; `parts` is the path split on "/" without "api". */
  return function handleFaceOff(parts: readonly string[], method: string, body: unknown): Response {
    const route = parts.join("/");
    if (route === "face-off/rooms" && method === "GET") {
      return json(200, { rooms: PUBLIC_ROOMS });
    }
    if (route === "face-off/rooms" && method === "POST") {
      const parsed = hostBody.safeParse(body);
      return parsed.success ? keep(hostRoom(parsed.data, nowUs())) : badRequest();
    }
    if (route === "face-off/rooms/join" && method === "POST") {
      const parsed = joinBody.safeParse(body);
      if (!parsed.success) return badRequest();
      const match = joinRoom(parsed.data.code, nowUs());
      return match === null ? notFound() : keep(match);
    }
    if (route === "face-off/duels/opponents" && method === "GET") return json(200, { friends: duelOpponents() });
    if (route === "face-off/duels" && method === "POST") {
      const parsed = duelBody.safeParse(body);
      if (!parsed.success) return badRequest();
      const { bestOf, ...settings } = parsed.data;
      const match = startDuel({ gameId: settings.gameId, roundSeconds: settings.roundSeconds, rounds: bestOf }, settings.opponent, nowUs());
      return match === null ? notFound() : keep(match);
    }

    // /face-off/matches/{id}[/start | /rounds/{n}/{today|moves|give-up|live|finish}]
    if (parts[1] !== "matches") return notFound();
    const match = matches.get(parts[2] ?? "");
    if (match === undefined) return notFound();
    const view = () => json(200, matchView(match, nowUs(), me()));
    if (parts.length === 3 && method === "GET") return view();
    if (parts[3] === "start" && method === "POST") return startMatch(match, nowUs()) ? view() : json(409, { error: "not_ready" });
    if (parts[3] === "leave" && method === "POST") {
      matches.delete(match.id);
      return json(200, { left: true });
    }
    const round = Number(parts[4]);
    if (parts[3] !== "rounds" || !Number.isInteger(round)) return notFound();
    if (parts[5] === "live" && method === "GET") return json(200, { round: match.currentRound, lane: liveLane(match, nowUs()) });
    if (parts[5] === "finish" && method === "POST") {
      const plays = match.roundPlays.get(round)?.plays ?? [];
      const mine = plays.find((p) => p.status === "ended" && p.score !== null);
      const moved = plays.length > 0;
      finishRound(match, round, moved ? { solved: mine?.solved ?? false, score: mine?.score ?? 0, durationMs: mine === undefined ? match.settings.roundSeconds * 1000 : (mine.durationUs ?? 0) / 1000 } : null, nowUs());
      return view();
    }
    return roundPlay(match, round, parts[5] ?? "", method, body);
  };
}
