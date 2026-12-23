import { restoreFetchHandler, startFreshDemoServer } from "../../demo/testing";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { appRoutes } from "../../app/routes";
import { testProfile } from "../../games/shared/testing";

afterEach(() => vi.unstubAllGlobals());

const look = (id: string, kind: string, name: string, price: number | null, owned: boolean, streakDays: number | null = null) => ({ id, kind, name, price, streakDays, owned });
const store = (balance: number, oceanOwned: boolean, backgroundId = "meadow") => ({
  balance,
  bestStreakDays: 4,
  current: { avatarId: "f1", poseId: null, backgroundId },
  looks: [look("f1", "avatar", "Avatar 1", null, true), look("f2", "avatar", "Avatar 2", 1000, false, 7), look("meadow", "background", "Meadow", null, true), look("ocean", "background", "Ocean", 1500, oceanOwned)],
});

function fakeServer() {
  const calls: string[] = [];
  vi.stubGlobal("fetch", async (path: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? "GET"} ${path}${init?.body === undefined ? "" : ` ${String(init.body)}`}`);
    if (path === "/api/me") return Response.json(testProfile);
    if (path === "/api/store") return Response.json(store(2000, false));
    if (path === "/api/store/buy") return Response.json(store(500, true));
    if (path === "/api/looks") return Response.json(store(500, true, "ocean"));
    return new Response(null, { status: 404 });
  });
  return calls;
}

describe("Your look and the Lit Coin store", () => {
  it("opens from the You tab", async () => {
    startFreshDemoServer();
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ["/you"] })} />);
    await userEvent.click(await screen.findByRole("link", { name: "Change look" }));
    expect(await screen.findByRole("heading", { name: "Lit Coin store" })).toBeInTheDocument();
    restoreFetchHandler();
  });

  it("asks before buying, buys at the server's price, then wears the new background", async () => {
    const calls = fakeServer();
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ["/you/looks"] })} />);
    expect(await screen.findByText("2,000")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Avatars" }));
    expect(screen.getByText("Free at a 7-day streak")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Backgrounds" }));

    await userEvent.click(screen.getByRole("button", { name: "Buy for 1,500 LC" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText(/Purchases are final/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Buy" }));
    expect(await screen.findByText("500")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Use background" }));
    expect(await screen.findByText("In use")).toBeInTheDocument();
    expect(calls).toContain('POST /api/store/buy {"lookId":"ocean"}');
    expect(calls).toContain('PUT /api/looks {"avatarId":"f1","poseId":null,"backgroundId":"ocean"}');
  });

  it("says so when the player can't afford a look", async () => {
    fakeServer();
    vi.stubGlobal("fetch", async (path: string) => {
      if (path === "/api/me") return Response.json(testProfile);
      if (path === "/api/store/buy") return Response.json({ error: "not_enough_coins" }, { status: 409 });
      return Response.json(store(100, false));
    });
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ["/you/looks"] })} />);
    await userEvent.click(await screen.findByRole("tab", { name: "Backgrounds" }));
    await userEvent.click(await screen.findByRole("button", { name: "Buy for 1,500 LC" }));
    await userEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Buy" }));
    expect(await screen.findByText("Not enough Lit Coins yet")).toBeInTheDocument();
  });
});
