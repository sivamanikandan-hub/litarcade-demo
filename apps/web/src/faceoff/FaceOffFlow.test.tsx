import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { appRoutes } from "../app/routes";
import { restoreFetchHandler, startFreshDemoServer } from "../demo/testing";

const openAt = (path: string) => render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />);

describe("Face-Off", () => {
  afterEach(restoreFetchHandler);

  it("joins a room with its code and shows the lobby with streaks next to names", async () => {
    startFreshDemoServer();
    openAt("/face-off/join");
    await userEvent.type(await screen.findByLabelText("Room code"), "blzq");
    await userEvent.click(screen.getByRole("button", { name: "Join room" }));
    expect(await screen.findByText("BLZQ")).toBeInTheDocument();
    const players = screen.getByRole("list", { name: "Players" });
    expect(within(players).getByText("ArunK")).toBeInTheDocument();
    expect(within(players).getByLabelText("21 day streak")).toBeInTheDocument();
  });

  it("labels every demo opponent as a bot, so nobody mistakes them for real players", async () => {
    startFreshDemoServer();
    openAt("/face-off/join");
    await userEvent.type(await screen.findByLabelText("Room code"), "blzq");
    await userEvent.click(screen.getByRole("button", { name: "Join room" }));
    const players = await screen.findByRole("list", { name: "Players" });
    const rows = within(players).getAllByRole("listitem").filter((row) => !row.textContent.includes("(you)") && !row.textContent.includes("Waiting"));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(within(row).getByText("Bot")).toBeInTheDocument();
  });

  it("says on the Face-Off tab and the 1 vs 1 screen that opponents are bots", async () => {
    startFreshDemoServer();
    openAt("/face-off");
    expect(await screen.findByText(/every opponent here is a bot/)).toBeInTheDocument();
    openAt("/duel");
    expect(await screen.findByText("Play a bot now (demo)")).toBeInTheDocument();
  });

  it("says when a code matches no room", async () => {
    startFreshDemoServer();
    openAt("/face-off/join");
    await userEvent.type(await screen.findByLabelText("Room code"), "QQQQ");
    await userEvent.click(screen.getByRole("button", { name: "Join room" }));
    expect(await screen.findByText("No open room has that code. Check it with the host.")).toBeInTheDocument();
  });

  it("hosts a room: pick a game, set the rules, and land in the lobby as host", async () => {
    startFreshDemoServer();
    openAt("/face-off/host");
    await userEvent.click(await screen.findByRole("button", { name: /Sudoku/ }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Fewer players" }));
    await userEvent.click(screen.getByRole("button", { name: "Create room" }));
    expect(await screen.findByText("Players 1 of 3")).toBeInTheDocument();
    expect(screen.getByText("Host")).toBeInTheDocument();
  });
});
