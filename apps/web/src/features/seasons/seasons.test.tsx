import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { appRoutes } from "../../app/routes";
import { restoreFetchHandler, startFreshDemoServer } from "../../demo/testing";
import { timeLeft } from "./SeasonScreens";

const openAt = (path: string) => render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />);

describe("Seasons and contests", () => {
  afterEach(restoreFetchHandler);

  it("counts down to the end of the season's last IST day", () => {
    expect(timeLeft("2027-01-03", Date.parse("2027-01-01T00:00:00+05:30"))).toBe("2d 23h");
    expect(timeLeft("2027-01-03", Date.parse("2027-01-04T00:00:00+05:30"))).toBe("Ended");
  });

  it("shows the season's themed games and its contest", async () => {
    startFreshDemoServer();
    openAt("/season");
    expect(await screen.findByText("Winter Fest")).toBeInTheDocument();
    expect(screen.getByText("Snow Words")).toBeInTheDocument();
    expect(screen.getByText("New Year Riddle Contest")).toBeInTheDocument();
  });

  it("won't submit a contest entry until every riddle has an answer", async () => {
    startFreshDemoServer();
    openAt("/contest/new_year_riddles");
    await userEvent.click(await screen.findByRole("button", { name: "Start" }));
    await userEvent.type(screen.getByLabelText("Your answer"), "An egg");
    for (let i = 0; i < 4; i++) await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Submit" }));
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Answer every riddle before you submit.")).toBeInTheDocument();
  });

  it("previews the winners screen when you won", async () => {
    startFreshDemoServer();
    openAt("/contest/new_year_riddles/results?preview=won");
    expect(await screen.findByRole("heading", { name: "You won" })).toBeInTheDocument();
  });
});
