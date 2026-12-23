import { z } from "zod";
import { GAMES } from "../../../../shared/games/registry";
import type { GameId } from "../../../../shared/games/gameIds";
import { giveUp, makeMove, openTodaysGame, type PlayAnswer } from "./demoPlays";
import { newDemoState, type DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. A sample season with themed games and a contest, as players see them
 * (prototype SG1-SG10). A season game is an existing game with a themed look and words (Jan,
 * 11 Dec 2026); in the demo it uses the normal word lists. In the real app Jan's admin panel
 * creates seasons and contests (admin screens are not part of this demo).
 */

const json = (status: number, body: unknown) => Response.json(body, { status });
const badRequest = () => json(400, { error: "bad_request" });
const notFound = () => json(404, { error: "not_found" });

const SEASON = {
  id: "winter_fest",
  name: "Winter Fest",
  startsOn: "2026-12-20",
  endsOn: "2027-01-03",
  games: [
    { id: "snow_words", name: "Snow Words", ruleGameId: "kyndicto", line: "KYNdicto rules" },
    { id: "gift_stack", name: "Gift Stack", ruleGameId: "stackd", line: "StackD rules" },
  ] satisfies { id: string; name: string; ruleGameId: GameId; line: string }[],
};

/** Sample contest. Prizes are Lit Coins (Jan: LC and coupon codes); a person picks the winners. */
const CONTEST = {
  id: "new_year_riddles",
  title: "New Year Riddle Contest",
  seasonName: SEASON.name,
  prizeLc: 1_000,
  winnersCount: 3,
  closesOn: "2026-12-31",
  announceOn: "2027-01-05",
  riddles: [
    "What has to be broken before you can use it?",
    "I'm tall when I'm young and short when I'm old. What am I?",
    "I have keys but open no locks. I have space but no room. What am I?",
    "What gets wetter the more it dries?",
    "What can you catch but not throw?",
  ],
};
const SAMPLE_WINNERS = ["NishaK", "ArunK"];

const answersBody = z.strictObject({ answers: z.array(z.string().max(200)).max(CONTEST.riddles.length) });
const moveBody = z.strictObject({ puzzleId: z.string(), move: z.unknown() });
const giveUpBody = z.strictObject({ puzzleId: z.string() });

export function createSeasonRoutes() {
  /** Season plays and contest answers live in memory in the demo. */
  const seasonPlays = new Map<string, DemoState>();
  let answers: string[] = [];
  let submittedOn: string | null = null;

  function seasonGame(gameId: string, action: string, method: string, body: unknown, today: string, nowUs: number): Response {
    const game = SEASON.games.find((g) => g.id === gameId);
    if (game === undefined) return notFound();
    const store = seasonPlays.get(game.id) ?? newDemoState(today);
    const context = { game: GAMES[game.ruleGameId], today, nowUs, paysCoins: false };
    const answer = (result: { state: DemoState; answer: PlayAnswer }) => {
      seasonPlays.set(game.id, result.state);
      const a = result.answer;
      if (a.ok) return json(200, a.view);
      return json(a.status, a.view === undefined ? { error: a.error } : { error: a.error, view: a.view });
    };
    if (action === "today" && method === "GET") {
      const opened = openTodaysGame(store, context);
      seasonPlays.set(game.id, opened.state);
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

  const contestView = () => ({ ...CONTEST, riddles: CONTEST.riddles.map((text, i) => ({ n: i + 1, text })), answers, submittedOn });

  return function handleSeasons(parts: readonly string[], method: string, body: unknown, query: Record<string, string>, today: string, nowUs: number): Response | null {
    const route = parts.join("/");
    if (route === "seasons/current" && method === "GET") {
      const played = SEASON.games.filter((g) => (seasonPlays.get(g.id)?.plays ?? []).some((p) => p.status === "ended")).map((g) => g.id);
      return json(200, { season: { ...SEASON, playedToday: played, contests: [{ id: CONTEST.id, title: CONTEST.title, closesOn: CONTEST.closesOn, winnersCount: CONTEST.winnersCount }] } });
    }
    // /seasons/{id}/games/{seasonGameId}/{today|moves|give-up}
    if (parts[0] === "seasons" && parts[1] === SEASON.id && parts[2] === "games" && parts.length === 5) return seasonGame(parts[3] ?? "", parts[4] ?? "", method, body, today, nowUs);
    if (parts[0] !== "contests" || parts[1] !== CONTEST.id) return null;
    if (parts.length === 2 && method === "GET") return json(200, contestView());
    if (parts[2] === "answers" && method === "PUT") {
      if (submittedOn !== null) return json(409, { error: "already_submitted" });
      const parsed = answersBody.safeParse(body);
      if (!parsed.success) return badRequest();
      answers = parsed.data.answers;
      return json(200, contestView());
    }
    if (parts[2] === "submit" && method === "POST") {
      if (submittedOn !== null) return json(409, { error: "already_submitted" });
      if (answers.length !== CONTEST.riddles.length || answers.some((a) => a.trim() === "")) return json(422, { error: "answer_every_riddle" });
      submittedOn = today;
      return json(200, contestView());
    }
    // Results are announced later; the demo previews both outcomes (?preview=won|lost).
    if (parts[2] === "results" && method === "GET") {
      if (query.preview !== "won" && query.preview !== "lost") return json(200, { announced: false, announceOn: CONTEST.announceOn });
      const third = query.preview === "won" ? { name: "You", isMe: true } : { name: "MeeraJ", isMe: false };
      return json(200, { announced: true, title: CONTEST.title, prizeLc: CONTEST.prizeLc, won: query.preview === "won", winners: [...SAMPLE_WINNERS.map((name) => ({ name, isMe: false })), third] });
    }
    return notFound();
  };
}
