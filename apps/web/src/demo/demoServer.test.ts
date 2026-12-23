import { describe, expect, it } from "vitest";
import { createDemoServer } from "./demoServer";
import type { DemoState, DemoStorage } from "./demoState";

/** A demo server with in-memory storage and a clock the test moves (starts 22 Dec 2026, 10:00 IST). */
function demo() {
  let saved: DemoState | null = null;
  const storage: DemoStorage = { load: () => saved, save: (state) => void (saved = state) };
  let nowUs = Date.UTC(2026, 11, 22, 4, 30) * 1000;
  const server = createDemoServer(storage, { nowUs: () => nowUs });
  const call = async (path: string, method = "GET", body?: unknown) => {
    const response = await server.handle(path, body === undefined ? { method } : { method, body: JSON.stringify(body) });
    return { status: response.status, body: (await response.json()) as Record<string, unknown> };
  };
  return { call, wait: (ms: number) => void (nowUs += ms * 1000), saved: () => saved };
}

describe("demo server (in-browser stand-in for the real server)", () => {
  it("plays as the sample player, mid-streak, with coins to spend", async () => {
    const { call } = demo();
    expect((await call("/api/me")).body).toMatchObject({ name: "Asha", streakDays: 6, look: { avatarId: "f1" } });
    expect((await call("/api/coins")).body).toMatchObject({ balance: 3050, unclaimed: [] });
  });

  it("counts a streak day after 3 different games are opened, and pays the day-7 chest when claimed", async () => {
    const { call } = demo();
    await call("/api/games/kyndicto/today");
    await call("/api/games/kyndicto/today"); // same game again: still one
    await call("/api/games/sudoku/today");
    expect((await call("/api/streak")).body).toMatchObject({ currentDays: 6 });
    await call("/api/games/tile_match/today");
    expect((await call("/api/streak")).body).toMatchObject({ currentDays: 7 });
    expect((await call("/api/coins/claim", "POST")).body).toMatchObject({ paid: 220, balance: 3270, unclaimed: [] });
  });

  it("shows the streak road: day 7 is today's chest, and it waits to be collected once counted", async () => {
    const { call } = demo();
    const before = (await call("/api/streak/road")).body;
    expect(before).toMatchObject({ currentDays: 6, todayDay: 7, countedToday: false, gamesToday: 0, startedOn: "2026-12-16", nextChest: { day: 7, amount: 200, daysToGo: 1 } });
    expect(before.road).toContainEqual({ day: 7, amount: 220, chest: true, status: "today" });
    for (const game of ["kyndicto", "sudoku", "stackd"]) await call(`/api/games/${game}/today`);
    const after = (await call("/api/streak/road")).body;
    expect(after).toMatchObject({ currentDays: 7, todayDay: 7, countedToday: true, nextChest: { day: 14, amount: 300, badge: "Wordsmith" } });
    expect(after.road).toContainEqual({ day: 7, amount: 220, chest: true, status: "waiting" });
  });

  it("pays 20 LC for solving a daily game, once, and nothing for giving up", async () => {
    const { call, saved } = demo();
    const opened = await call("/api/games/kyndicto/today");
    const answer = (saved()?.puzzles.find((p) => p.id === opened.body.puzzleId)?.answer as { answer: { word: string } }).answer.word;
    const moved = await call("/api/games/kyndicto/moves", "POST", { puzzleId: opened.body.puzzleId, move: { type: "guess", word: answer } });
    expect(moved.body).toMatchObject({ status: "ended", result: { solved: true } });
    expect((await call("/api/coins")).body).toMatchObject({ balance: 3070 });
    // Ending again (a second give-up) can't pay the same game twice.
    await call("/api/games/kyndicto/give-up", "POST", { puzzleId: opened.body.puzzleId });
    expect((await call("/api/coins")).body).toMatchObject({ balance: 3070 });

    const sudoku = await call("/api/games/sudoku/today");
    await call("/api/games/sudoku/give-up", "POST", { puzzleId: sudoku.body.puzzleId });
    expect((await call("/api/coins")).body).toMatchObject({ balance: 3070 });
  });

  it("pays 10 LC when a timed game runs out of time unsolved", async () => {
    const { call, wait } = demo();
    const opened = await call("/api/games/vowel_hunt/today");
    wait((opened.body.timeLimitMs as number) + 5_000);
    const ended = await call("/api/games/vowel_hunt/today");
    expect(ended.body).toMatchObject({ status: "ended", endReason: "completed", result: { solved: false } });
    expect((await call("/api/coins")).body).toMatchObject({ balance: 3060 });
  });

  it("keeps a guest's puzzle off the sample player's account", async () => {
    const { call } = demo();
    expect((await call("/api/guest/games/kyndicto/today")).status).toBe(200);
    expect((await call("/api/streak/road")).body).toMatchObject({ gamesToday: 0 });
  });

  it("accepts dictionary words and refuses others without counting them", async () => {
    const { call } = demo();
    const opened = await call("/api/games/kyndicto/today");
    const refused = await call("/api/games/kyndicto/moves", "POST", { puzzleId: opened.body.puzzleId, move: { type: "guess", word: "QQQQQ" } });
    expect(refused).toMatchObject({ status: 422, body: { error: "not_a_word" } });
    const accepted = await call("/api/games/kyndicto/moves", "POST", { puzzleId: opened.body.puzzleId, move: { type: "guess", word: "CRANE" } });
    expect(accepted.status).toBe(200);
  });

  it("gives up and scores the play", async () => {
    const { call, wait } = demo();
    const opened = await call("/api/games/sudoku/today");
    wait(42_318.5);
    const ended = await call("/api/games/sudoku/give-up", "POST", { puzzleId: opened.body.puzzleId });
    expect(ended.body).toMatchObject({ status: "ended", endReason: "gave_up", result: { durationMs: 42318.5 } });
    expect((await call("/api/tribes/demo_readers/boards/sudoku/today")).status).toBe(404);
  });

  it("ends a timed game at its limit", async () => {
    const { call, wait } = demo();
    const opened = await call("/api/games/stackd/today");
    wait(61_000);
    const late = await call("/api/games/stackd/moves", "POST", { puzzleId: opened.body.puzzleId, move: { type: "word", tileIds: [1, 2, 3] } });
    expect(late).toMatchObject({ status: 409, body: { error: "time_up", view: { status: "ended", result: { durationMs: 60000 } } } });
  });

  it("sells a look once at the catalogue price and only lets owned looks be worn", async () => {
    const { call } = demo();
    expect((await call("/api/looks", "PUT", { avatarId: "f1", poseId: null, backgroundId: "ocean" })).status).toBe(409);
    expect((await call("/api/store/buy", "POST", { lookId: "ocean" })).body).toMatchObject({ balance: 1550 });
    expect((await call("/api/store/buy", "POST", { lookId: "ocean" })).body).toEqual({ error: "already_owned" });
    expect((await call("/api/store/buy", "POST", { lookId: "f2_victory" })).body).toEqual({ error: "not_enough_coins" });
    expect((await call("/api/looks", "PUT", { avatarId: "f1", poseId: null, backgroundId: "ocean" })).body).toMatchObject({ current: { backgroundId: "ocean" } });
  });
});
