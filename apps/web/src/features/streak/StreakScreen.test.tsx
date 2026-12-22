import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { appRoutes } from "../../app/routes";
import { restoreFetchHandler, startFreshDemoServer } from "../../demo/testing";

describe("Your streak", () => {
  afterEach(restoreFetchHandler);

  it("shows the streak, the next chest, today on the road and what's left to play", async () => {
    startFreshDemoServer();
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ["/streak"] })} />);
    expect(await screen.findByText("day streak · best 12")).toBeInTheDocument();
    expect(screen.getByText("Next: 7 days")).toBeInTheDocument();
    expect(screen.getByText("Play 3 more games today to reach day 7. Any game counts, finished or not.")).toBeInTheDocument();
    const road = screen.getByRole("list", { name: "Streak road" });
    expect(within(road).getByLabelText("Day 7, 400 LC with a chest, today")).toBeInTheDocument();
    expect(within(road).getByLabelText("Day 6, 100 LC, collected")).toBeInTheDocument();
  });

  it("lists every chest of the year with how far the next one is", async () => {
    startFreshDemoServer();
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ["/streak/rewards"] })} />);
    expect(await screen.findByText("1,000 LC chest")).toBeInTheDocument();
    expect(screen.getByText("1 day to go")).toBeInTheDocument(); // on day 6, so the day-7 chest is next
  });
});
