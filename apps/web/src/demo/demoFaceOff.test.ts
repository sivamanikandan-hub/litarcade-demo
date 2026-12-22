import { describe, expect, it } from "vitest";
import { finishRound, hostRoom, joinRoom, matchView, startDuel, startMatch, standings } from "./demoFaceOff";

const me = { name: "Asha", avatarId: "f1", poseId: null, streakDays: 6 };
const T0 = 1_000_000_000_000;

describe("demo Face-Off (sample opponents, design review only)", () => {
  it("fills a hosted lobby one by one, one short of full, and starts with 2 or more", () => {
    const room = hostRoom({ gameId: "stackd", rounds: 2, roundSeconds: 60, maxPlayers: 4, visibility: "private" }, T0);
    expect(matchView(room, T0, me).players.map((p) => p.name)).toEqual(["Asha"]);
    expect(startMatch(room, T0)).toBe(false);
    expect(matchView(room, T0 + 4_000_000, me).players).toHaveLength(3);
    expect(startMatch(room, T0 + 4_000_000)).toBe(true);
  });

  it("shows you under the display name you chose, and every opponent as a bot", () => {
    const room = hostRoom({ gameId: "stackd", rounds: 1, roundSeconds: 60, maxPlayers: 3, visibility: "private" }, T0);
    const view = matchView(room, T0 + 4_000_000, { ...me, name: "test_player" });
    expect(view.players.find((p) => p.isMe)).toMatchObject({ name: "test_player", isBot: false });
    expect(view.players.filter((p) => !p.isMe).every((p) => p.isBot)).toBe(true);
    startMatch(room, T0 + 4_000_000);
    finishRound(room, 1, { solved: true, score: 10, durationMs: 1_000 }, T0 + 20_000_000);
    const after = matchView(room, T0 + 20_000_000, { ...me, name: "test_player" });
    expect(after.standings.map((row) => row.name)).toContain("test_player");
    expect(after.rounds[0]?.places.find((p) => p.isMe)?.name).toBe("test_player");
  });

  it("places a round, then the match by the lowest total of round places", () => {
    const room = hostRoom({ gameId: "kyndicto", rounds: 2, roundSeconds: 60, maxPlayers: 3, visibility: "private" }, T0);
    startMatch(room, T0 + 2_000_000);
    finishRound(room, 1, { solved: true, score: 99, durationMs: 1_000 }, T0 + 3_000_000);
    expect(room.roundPlaces[0]?.[0]).toMatchObject({ name: "Asha", place: 1 });
    finishRound(room, 2, null, T0 + 4_000_000); // you made no move: placed last
    expect(room.roundPlaces[1]?.at(-1)).toMatchObject({ name: "Asha" });
    expect(room.status).toBe("finished");
    const table = standings(room);
    expect(table.map((r) => r.place)).toEqual([1, 2]);
    expect(table.reduce((sum, r) => sum + r.total, 0)).toBeGreaterThan(0);
  });

  it("ends a best-of-3 duel as soon as someone has 2 round wins", () => {
    const duel = startDuel({ gameId: "sudoku", rounds: 3, roundSeconds: 60 }, "ArunK", T0);
    expect(duel === null ? null : matchView(duel, T0, me).status).toBe("waiting");
    if (duel === null) return;
    expect(matchView(duel, T0 + 3_000_000, me).status).toBe("lobby");
    startMatch(duel, T0 + 3_000_000);
    finishRound(duel, 1, { solved: true, score: 99, durationMs: 1 }, T0 + 4_000_000);
    finishRound(duel, 2, { solved: true, score: 99, durationMs: 1 }, T0 + 5_000_000);
    expect(duel.status).toBe("finished");
    expect(duel.roundPlaces).toHaveLength(2);
  });

  it("joins a public room by its code, any case, and refuses unknown codes", () => {
    expect(joinRoom("blzq", T0)?.code).toBe("BLZQ");
    expect(joinRoom("ZZZZ", T0)).toBeNull();
  });
});
