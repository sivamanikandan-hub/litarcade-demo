import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoinCard } from "./CoinCard";

afterEach(() => vi.unstubAllGlobals());

describe("CoinCard", () => {
  it("shows the balance and claims waiting streak road rewards", async () => {
    const before = { balance: 50, earnedThisYear: 50, yearlyCap: 100000, unclaimed: [{ date: "2026-12-15", streakDay: 7, kind: "chest", amount: 300 }, { date: "2026-12-15", streakDay: 7, kind: "daily", amount: 100 }] };
    const after = { ...before, balance: 450, earnedThisYear: 450, unclaimed: [] };
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (path: string, init?: RequestInit) => {
      calls.push(`${init?.method ?? "GET"} ${path}`);
      return Response.json(path === "/api/coins/claim" ? { paid: 400, ...after } : before);
    });
    render(<CoinCard />);
    expect(await screen.findByText("50 LC")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Claim 400 LC" }));
    expect(await screen.findByText("450 LC")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Claim/ })).toBeNull();
    expect(calls).toEqual(["GET /api/coins", "POST /api/coins/claim"]);
  });
});
