import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { appRoutes } from "../../app/routes";
import { restoreFetchHandler, startFreshDemoServer } from "../../demo/testing";

const openAt = (path: string) => render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />);

describe("You tab extras", () => {
  afterEach(restoreFetchHandler);

  it("lists earned badges and the closest to unlock with progress", async () => {
    startFreshDemoServer();
    openAt("/you/badges");
    const earned = await screen.findByRole("region", { name: "Earned badges" });
    expect(within(earned).getByText("Weekly Champ")).toBeInTheDocument();
    const locked = screen.getByRole("region", { name: "Badges to unlock" });
    expect(within(locked).getByText("430/500")).toBeInTheDocument();
  });

  it("changes the tagline to another earned badge", async () => {
    startFreshDemoServer();
    openAt("/you/badges/tagline");
    await userEvent.click(await screen.findByRole("button", { name: "Duelist" }));
    expect(await screen.findByRole("button", { name: "Duelist", pressed: true })).toBeInTheDocument();
  });

  it("turns a reminder off in settings", async () => {
    startFreshDemoServer();
    openAt("/you/settings");
    const sound = await screen.findByRole("switch", { name: "Sound" });
    expect(sound).toHaveAttribute("aria-checked", "true");
    await userEvent.click(sound);
    expect(await screen.findByRole("switch", { name: "Sound", checked: false })).toBeInTheDocument();
  });

  it("removes a friend from their profile", async () => {
    startFreshDemoServer();
    openAt("/players/Sid");
    await userEvent.click(await screen.findByRole("button", { name: "More" }));
    await userEvent.click(within(screen.getByRole("dialog", { name: "Sid" })).getByText("Remove friend"));
    expect(await screen.findByText(/Your friends · 3/)).toBeInTheDocument();
    expect(screen.queryByText("Sid")).not.toBeInTheDocument();
  });

  it("only deletes data after DELETE is typed", async () => {
    startFreshDemoServer();
    openAt("/you/settings/delete");
    const button = await screen.findByRole("button", { name: "Delete my Lit Arcade data" });
    expect(button).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Type DELETE to confirm"), "DELETE");
    expect(button).toBeEnabled();
  });
});
