import { restoreFetchHandler, startFreshDemoServer } from "../demo/testing";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { appRoutes } from "./routes";
import { APP_TABS } from "./tabs";

function openAppAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

function tabBar() {
  return screen.getByRole("navigation", { name: "Lit Arcade tabs" });
}

describe("app shell", () => {
  it("shows the five tabs in the canvas order", () => {
    openAppAt("/");
    const labels = Array.from(tabBar().querySelectorAll("a")).map((link) => link.textContent);
    expect(labels).toEqual(["Home", "Face-Off", "Rank", "Chat", "You"]);
  });

  it.each(APP_TABS.map((tab) => [tab.path, tab.label]))("opens %s on the %s screen with its tab marked", (path, label) => {
    openAppAt(path);
    expect(screen.getByRole("heading", { level: 1, name: label })).toBeInTheDocument();
    const current = tabBar().querySelector('[aria-current="page"]');
    expect(current?.textContent).toBe(label);
  });

  it("moves between screens when a tab is tapped", async () => {
    const router = openAppAt("/");
    await userEvent.click(screen.getByRole("link", { name: "Rank" }));
    expect(router.state.location.pathname).toBe("/rank");
    expect(screen.getByRole("heading", { level: 1, name: "Rank" })).toBeInTheDocument();
  });

  it("sends an unknown address to Home instead of a broken page", () => {
    const router = openAppAt("/not-a-real-page?x=<script>");
    expect(router.state.location.pathname).toBe("/");
    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeInTheDocument();
  });

  it("shows the KYN tag and the LIT-ARCADE wordmark", () => {
    openAppAt("/");
    expect(screen.getByText("KYN")).toBeInTheDocument();
    expect(screen.getByText("LIT-ARCADE")).toBeInTheDocument();
  });
});

describe("You tab", () => {
  it("shows the player's name with their streak", async () => {
    startFreshDemoServer();
    openAppAt("/you");
    expect(await screen.findByText("Asha")).toBeInTheDocument();
    expect(screen.getAllByLabelText("6 day streak").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Change look" })).toBeInTheDocument();
    restoreFetchHandler();
  });

  it("offers Try again when the player can't be loaded", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }));
    openAppAt("/you");
    expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
