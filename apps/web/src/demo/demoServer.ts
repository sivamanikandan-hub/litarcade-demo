import { z } from "zod";
import { GAMES, isGameId } from "../../../../shared/games/registry";
import { istDateOf } from "../../../../shared/lib/istDate";
import { buyLook, chooseLook, claimStreakRewards, coinSummary, countGameOpened, storeView, streakView } from "./demoAccount";
import { giveUp, makeMove, openTodaysGame, type PlayAnswer } from "./demoPlays";
import { chatRoom, chatRooms, coinHistory, gamePodium, homeView, rankView, sendChat, youView } from "./demoSocial";
import { browserStorage, newDemoState, DEMO_PLAYER, type DemoState, type DemoStorage } from "./demoState";
import { streakRoadView } from "./demoStreak";
import { createFaceOffRoutes } from "./demoFaceOffRoutes";
import { handleYouRoutes } from "./demoYouRoutes";
import { createWelcomeRoutes } from "./demoWelcomeRoutes";
import { createSeasonRoutes } from "./demoSeasons";

/**
 * DEMO BUILD ONLY (Jan, 22 Dec 2026: a hosted demo with no KYN, tribe or server calls, and no "restore your progress" step).
 * Answers the app's `/api/...` requests inside the browser, with the same shapes and status
 * codes as the real server, so no screen needed to change. The real server lives in the private
 * lit-arcade-native repository. The game answers are in the browser here, so this build is a
 * demo only: no real coins, no real prizes.
 */
interface Clock {
  /** Current time in microseconds. */
  readonly nowUs: () => number;
}

const browserClock: Clock = { nowUs: () => Math.round((performance.timeOrigin + performance.now()) * 1000) };

const json = (status: number, body: unknown) => Response.json(body, { status });
const notFound = () => json(404, { error: "not_found" });
const badRequest = () => json(400, { error: "bad_request" });

const lookIdSchema = z.string().regex(/^[a-z0-9_]{1,32}$/);
const moveBody = z.strictObject({ puzzleId: z.string(), move: z.unknown() });
const giveUpBody = z.strictObject({ puzzleId: z.string() });
const buyBody = z.strictObject({ lookId: lookIdSchema });
const chatBody = z.strictObject({ text: z.string().max(40) });
const rankQuery = z.object({ period: z.enum(["today", "week"]), scope: z.string().max(64) });
const lookBody = z.strictObject({ avatarId: lookIdSchema, poseId: lookIdSchema.nullable(), backgroundId: lookIdSchema });

export function createDemoServer(storage: DemoStorage = browserStorage, clock: Clock = browserClock) {
  const today = () => istDateOf(new Date(clock.nowUs() / 1000));
  const load = (): DemoState => storage.load() ?? newDemoState(today());
  const handleWelcome = createWelcomeRoutes();
  const handleSeasons = createSeasonRoutes();
  const handleFaceOff = createFaceOffRoutes({
    nowUs: clock.nowUs,
    today,
    me: () => {
      const state = load();
      return { name: state.displayName ?? DEMO_PLAYER.name, avatarId: state.currentLook.avatarId, poseId: state.currentLook.poseId, streakDays: streakView(state, today()).currentDays };
    },
  });

  const readBody = (init: RequestInit): unknown => {
    try {
      return typeof init.body === "string" ? JSON.parse(init.body) : undefined;
    } catch {
      return undefined;
    }
  };

  const playResponse = (state: DemoState, answer: PlayAnswer): Response => {
    storage.save(state);
    if (answer.ok) return json(200, answer.view);
    return json(answer.status, answer.view === undefined ? { error: answer.error } : { error: answer.error, view: answer.view });
  };

  function handleGame(state: DemoState, gameId: string, action: string, method: string, init: RequestInit): Response {
    if (!isGameId(gameId)) return notFound();
    const context = { game: GAMES[gameId], today: today(), nowUs: clock.nowUs(), paysCoins: true };
    if (action === "today" && method === "GET") {
      const opened = openTodaysGame(state, context);
      const next = opened.firstOpen ? countGameOpened(opened.state, gameId, context.today) : opened.state;
      storage.save(next);
      return json(200, opened.view);
    }
    if (action === "moves" && method === "POST") {
      const body = moveBody.safeParse(readBody(init));
      if (!body.success) return badRequest();
      const moved = makeMove(state, context, body.data.puzzleId, body.data.move);
      return playResponse(moved.state, moved.answer);
    }
    if (action === "give-up" && method === "POST") {
      const body = giveUpBody.safeParse(readBody(init));
      if (!body.success) return badRequest();
      const ended = giveUp(state, context, body.data.puzzleId);
      return playResponse(ended.state, ended.answer);
    }
    return notFound();
  }

  /** One `/api/...` request, answered the way the real server would. */
  async function handle(path: string, init: RequestInit = {}): Promise<Response> {
    const method = (init.method ?? "GET").toUpperCase();
    const state = load();
    const [pathname = "", queryString = ""] = path.split("?");
    const query = Object.fromEntries(new URLSearchParams(queryString));
    const parts = pathname.split("/").filter(Boolean);
    const route = parts.slice(1).join("/"); // without "api"

    if (parts[1] === "face-off") return handleFaceOff(parts.slice(1), method, readBody(init));
    const seasonAnswer = handleSeasons(parts.slice(1), method, readBody(init), query, today(), clock.nowUs());
    if (seasonAnswer !== null) return seasonAnswer;
    const welcomeAnswer = handleWelcome(parts.slice(1), method, readBody(init), { state, save: (next) => storage.save(next), today: today(), nowUs: clock.nowUs() });
    if (welcomeAnswer !== null) return welcomeAnswer;
    const youAnswer = handleYouRoutes(parts.slice(1), method, readBody(init), { state, save: (next) => storage.save(next), today: today() });
    if (youAnswer !== null) return youAnswer;
    if (route === "me" && method === "GET") {
      return json(200, { ...DEMO_PLAYER, name: state.displayName ?? DEMO_PLAYER.name, streakDays: streakView(state, today()).currentDays, look: state.currentLook });
    }
    if (route === "streak" && method === "GET") return json(200, streakView(state, today()));
    if (route === "streak/road" && method === "GET") return json(200, streakRoadView(state, today()));
    if (route === "coins" && method === "GET") return json(200, coinSummary(state));
    if (route === "coins/claim" && method === "POST") {
      const claimed = claimStreakRewards(state);
      storage.save(claimed.state);
      return json(200, { paid: claimed.paid, ...coinSummary(claimed.state) });
    }
    if (route === "home" && method === "GET") return json(200, homeView(state, today()));
    if (route === "rank" && method === "GET") {
      const parsed = rankQuery.safeParse(query);
      return parsed.success ? json(200, rankView(state, today(), parsed.data.period, parsed.data.scope)) : badRequest();
    }
    if (route === "you" && method === "GET") return json(200, youView(state, today()));
    if (route === "you/email" && method === "POST") {
      // Demo stand-in for "add your email": the real flow verifies the address first, then pays 200 LC once.
      if (state.emailAdded === true) return json(409, { error: "already_added" });
      const next = { ...state, emailAdded: true, coinLedger: [...state.coinLedger, { amount: 200, reason: "email_added", requestId: "email" }] };
      storage.save(next);
      return json(200, youView(next, today()));
    }
    if (route === "coins/history" && method === "GET") return json(200, coinHistory(state, today()));
    if (route === "chat/rooms" && method === "GET") return json(200, { rooms: chatRooms(state, today()) });
    if (parts[1] === "chat" && parts[2] === "rooms" && parts.length === 4 && method === "GET") {
      const room = chatRoom(state, today(), decodeURIComponent(parts[3] ?? ""), clock.nowUs());
      return room === null ? notFound() : json(200, room);
    }
    if (parts[1] === "chat" && parts[2] === "rooms" && parts[4] === "messages" && method === "POST") {
      const body = chatBody.safeParse(readBody(init));
      if (!body.success) return badRequest();
      const roomId = decodeURIComponent(parts[3] ?? "");
      const next = sendChat(state, roomId, body.data.text, clock.nowUs());
      if (next === null) return badRequest();
      storage.save(next);
      const room = chatRoom(next, today(), roomId, clock.nowUs());
      return room === null ? notFound() : json(200, room);
    }
    if (route === "store" && method === "GET") return json(200, storeView(state));
    if (route === "store/buy" && method === "POST") {
      const body = buyBody.safeParse(readBody(init));
      if (!body.success) return badRequest();
      const bought = buyLook(state, body.data.lookId);
      if (bought.outcome === "unknown_look") return notFound();
      if (bought.outcome !== "bought") return json(409, { error: bought.outcome });
      storage.save(bought.state);
      return json(200, storeView(bought.state));
    }
    if (route === "looks" && method === "PUT") {
      const body = lookBody.safeParse(readBody(init));
      if (!body.success) return badRequest();
      const chosen = chooseLook(state, body.data);
      if (chosen === null) return json(409, { error: "not_owned" });
      storage.save(chosen);
      return json(200, storeView(chosen));
    }
    // /api/games/{gameId}/podium?scope=friends|lit_arcade|global
    if (parts[1] === "games" && parts[3] === "podium" && method === "GET") {
      const scope = z.enum(["friends", "lit_arcade", "global"]).safeParse(query.scope);
      const gameId = parts[2] ?? "";
      if (!scope.success || !isGameId(gameId)) return badRequest();
      return json(200, gamePodium(state, today(), gameId, scope.data));
    }
    // /api/games/{gameId}/{today|moves|give-up}
    if (parts[1] === "games" && parts.length === 4) return handleGame(state, parts[2] ?? "", parts[3] ?? "", method, init);
    return notFound();
  }

  return { handle };
}
