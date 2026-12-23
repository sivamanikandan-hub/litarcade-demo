import { vi } from "vitest";

/** Test helpers for game screens: a fake server and a fresh play view. */
export const testProfile = { name: "test_asha", streakDays: 4, look: { avatarId: "f1", poseId: null, backgroundId: "meadow" } };

export function freshPlay(gameId: string, board: unknown, extra: Record<string, unknown> = {}) {
  return { gameId, puzzleId: "p1", date: "2026-12-15", status: "in_progress", endReason: null, timeLimitMs: null, elapsedMs: 0, board, result: null, ...extra };
}

export function endedPlay(play: ReturnType<typeof freshPlay>, board: unknown, score: number) {
  return { ...play, status: "ended", endReason: "completed", board, result: { score, solved: true, durationMs: 61234.4 } };
}

/**
 * Fakes the server for one game. `onMove` gets each POSTed body and returns the next view
 * (or a Response for errors). Returns the list of bodies sent.
 */
export function fakeGameServer(gameId: string, opened: unknown, onMove: (body: unknown) => unknown) {
  const sent: unknown[] = [];
  vi.stubGlobal("fetch", async (path: string, init?: RequestInit) => {
    if (path === "/api/me") return Response.json(testProfile);
    if (path === `/api/games/${gameId}/today`) return Response.json(opened);
    if (path === `/api/games/${gameId}/moves` || path === `/api/games/${gameId}/give-up`) {
      const body: unknown = JSON.parse(String(init?.body));
      sent.push(body);
      const answer = onMove(body);
      return answer instanceof Response ? answer : Response.json(answer);
    }
    if (path.startsWith(`/api/games/${gameId}/podium`)) return Response.json(samplePodium);
    return new Response(null, { status: 404 });
  });
  return sent;
}

/** A result podium answer with the player first. */
export const samplePodium = {
  scope: "friends",
  top: [{ place: 1, name: "test_asha", avatarId: "f1", poseId: null, streakDays: 4, score: 70, durationMs: 102318.4, isMe: true }],
  board: [{ place: 1, name: "test_asha", avatarId: "f1", isMe: true }],
  myPlace: 1,
  total: 1,
  today: { playedGameIds: ["kyndicto"], played: 1, streakDays: 4, streakCountedToday: false },
};
