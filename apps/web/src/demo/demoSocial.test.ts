import { describe, expect, it } from "vitest";
import { rankView } from "./demoSocial";
import { newDemoState, type DemoPlay } from "./demoState";

const TODAY = "2026-12-23";

function endedPlay(gameId: string, score: number): DemoPlay {
  return { puzzleId: `${gameId}-${TODAY}`, startedAtUs: 0, status: "ended", endReason: "completed", state: null, score, solved: true, durationUs: 60_000_000 };
}

describe("rank board place changes", () => {
  it("shows no moves before you play today", () => {
    const rows = rankView(newDemoState(TODAY), TODAY, "today", "global").rows;
    expect(rows.every((r) => r.change === 0)).toBe(true);
  });

  it("moves you up and the players you passed down", () => {
    const state = { ...newDemoState(TODAY), plays: [endedPlay("kyndicto", 300)] };
    const rows = rankView(state, TODAY, "today", "global").rows;
    const me = rows.find((r) => r.isMe);
    // 300 points passes RohanD (290), KabirM, KiranR, PoojaD, Sid and VikramS: from 11th to 5th.
    expect(me?.change).toBe(6);
    expect(rows.find((r) => r.name === "KabirM")?.change).toBe(-1);
    expect(rows.find((r) => r.name === "NishaK")?.change).toBe(0);
  });
});
