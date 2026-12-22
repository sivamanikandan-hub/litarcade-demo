import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { appRoutes } from "../../app/routes";
import { restoreFetchHandler, startFreshDemoServer } from "../../demo/testing";

const openAt = (path: string) => render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />);

describe("First visit and guests", () => {
  afterEach(restoreFetchHandler);

  it("sends a first visit to sign-in, then the display name", async () => {
    window.localStorage.removeItem("lit-arcade-demo-welcomed");
    startFreshDemoServer();
    openAt("/");
    expect(await screen.findByText("Signing you in with KYN…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Welcome to Lit Arcade" }, { timeout: 3000 })).toBeInTheDocument();
  });

  it("refuses a display name that's too short, and saves a good one, then goes straight to Home (no restore step)", async () => {
    startFreshDemoServer();
    openAt("/welcome/name");
    const input = await screen.findByLabelText("Display name");
    await userEvent.clear(input);
    await userEvent.type(input, "Ab");
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    await userEvent.type(input, "c_123");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("0 down, 8 to go")).toBeInTheDocument();
    expect(screen.queryByText("WE FOUND YOUR PROGRESS")).not.toBeInTheDocument();
  });

  it("opens KYNdicto for a guest in a browser", async () => {
    startFreshDemoServer();
    openAt("/guest/play");
    expect(await screen.findByLabelText("Keyboard")).toBeInTheDocument();
  });
});
