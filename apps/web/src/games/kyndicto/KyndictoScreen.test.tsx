import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { samplePodium } from "../shared/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { appRoutes } from "../../app/routes";

const profile = { name: "test_asha", streakDays: 4, look: { avatarId: "f1", poseId: null, backgroundId: "meadow" } };
const fresh = {
  gameId: "kyndicto",
  puzzleId: "p1",
  date: "2026-12-15",
  status: "in_progress",
  endReason: null,
  timeLimitMs: null,
  elapsedMs: 1000,
  board: { wordLength: 5, maxAttempts: 6, attempts: [], answer: null },
  result: null,
};
const crane = { word: "CRANE", partOfSpeech: "noun", definition: "a tall lifting machine." };
const won = {
  ...fresh,
  status: "ended",
  endReason: "completed",
  board: { ...fresh.board, attempts: [{ word: "CRANE", states: ["correct", "correct", "correct", "correct", "correct"] }], answer: crane },
  result: { score: 70, solved: true, durationMs: 102318.4 },
};
const gaveUp = { ...fresh, status: "ended", endReason: "gave_up", board: { ...fresh.board, answer: crane }, result: { score: 0, solved: false, durationMs: 5000 } };

/** Fake server. `guessAnswer` decides what POST /moves returns. */
function fakeServer(guessAnswer: () => Response) {
  const sent: unknown[] = [];
  vi.stubGlobal("fetch", async (path: string, init?: RequestInit) => {
    if (path === "/api/me") return Response.json(profile);
    if (path === "/api/games/kyndicto/today") return Response.json(fresh);
    if (path === "/api/games/kyndicto/give-up") {
      sent.push(JSON.parse(String(init?.body)));
      return Response.json(gaveUp);
    }
    if (path === "/api/games/kyndicto/moves") {
      sent.push(JSON.parse(String(init?.body)));
      return guessAnswer();
    }
    if (path.startsWith("/api/games/kyndicto/podium")) return Response.json(samplePodium);
    return new Response(null, { status: 404 });
  });
  return sent;
}

function openGame() {
  const router = createMemoryRouter(appRoutes, { initialEntries: ["/play/kyndicto"] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => vi.unstubAllGlobals());

describe("KYNdicto screen", () => {
  it("types a word, sends it to the server, and shows the result and podium", async () => {
    const sent = fakeServer(() => Response.json(won));
    openGame();
    const keyboard = await screen.findByLabelText("Keyboard");
    for (const letter of "CRANE") await userEvent.click(within(keyboard).getByRole("button", { name: letter }));
    await userEvent.click(within(keyboard).getByRole("button", { name: "Enter" }));

    expect(sent).toEqual([{ puzzleId: "p1", move: { type: "guess", word: "CRANE" } }]);
    expect(await screen.findByText("1/6")).toBeInTheDocument();
    expect(screen.getByText("CRANE · 1:42.318")).toBeInTheDocument();
    expect(screen.getByText("a tall lifting machine.")).toBeInTheDocument();
    expect(await screen.findByText("You: 1st")).toBeInTheDocument();
    expect(screen.getByLabelText("4 day streak")).toBeInTheDocument();
  });

  it("says when a word isn't in the list, and keeps the letters", async () => {
    fakeServer(() => Response.json({ error: "not_a_word", view: fresh }, { status: 422 }));
    openGame();
    await screen.findByLabelText("Keyboard");
    await userEvent.keyboard("XQZVB{Enter}");
    expect(await screen.findByText("Not in the word list")).toBeInTheDocument();
    expect(screen.getAllByRole("gridcell")[0]).toHaveTextContent("X");
  });

  it("won't send fewer than 5 letters", async () => {
    const sent = fakeServer(() => Response.json(won));
    openGame();
    await screen.findByLabelText("Keyboard");
    await userEvent.keyboard("CRA{Enter}");
    expect(screen.getByText("Type all 5 letters")).toBeInTheDocument();
    expect(sent).toEqual([]);
  });

  it("asks before leaving, and Stay keeps you in the game", async () => {
    fakeServer(() => Response.json(won));
    const router = openGame();
    await userEvent.click(await screen.findByRole("button", { name: "Leave game" }));
    expect(screen.getByRole("alertdialog", { name: "Leave KYNdicto?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Keep playing" }));
    expect(router.state.location.pathname).toBe("/play/kyndicto");

    await userEvent.click(screen.getByRole("button", { name: "Leave game" }));
    await userEvent.click(screen.getByRole("button", { name: "Leave" }));
    expect(router.state.location.pathname).toBe("/");
  });

  it("asks before giving up, then shows the word", async () => {
    const sent = fakeServer(() => Response.json(won));
    openGame();
    await userEvent.click(await screen.findByRole("button", { name: "Give up" }));
    const dialog = screen.getByRole("alertdialog", { name: "Give up today's word?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Give up" }));
    // Not solved: the design's "So close" card shows the word as tiles (S5).
    expect(await screen.findByText("So close")).toBeInTheDocument();
    expect(screen.getByText("NOT SOLVED")).toBeInTheDocument();
    expect(screen.getByLabelText("CRANE")).toBeInTheDocument();
    expect(sent).toEqual([{ puzzleId: "p1" }]);
  });
});
