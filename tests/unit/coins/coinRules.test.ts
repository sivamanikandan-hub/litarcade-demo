import { describe, expect, it } from "vitest";
import { dailyStreakReward, gameReward, streakChest } from "../../../shared/coins/coinRules.js";

describe("daily game coins (Jan, 23 Dec 2026)", () => {
  it("10 LC unsolved, 20 LC solved, nothing for giving up", () => {
    expect(gameReward({ endReason: "completed", solved: false })).toBe(10);
    expect(gameReward({ endReason: "completed", solved: true })).toBe(20);
    expect(gameReward({ endReason: "gave_up", solved: false })).toBe(0);
  });
});

describe("streak bonus and chests (23 Dec 2026)", () => {
  it("bonus: 20 for days 1-29, 40 for 30-99, 45 from day 100", () => {
    expect([1, 29, 30, 99, 100, 400].map(dailyStreakReward)).toEqual([20, 20, 40, 40, 45, 45]);
  });

  it("chests on the big days, then every 50 and 365 days after the first year", () => {
    expect([6, 7, 14, 21, 30, 50, 100, 150, 200, 365].map(streakChest)).toEqual([0, 200, 300, 300, 500, 1000, 1500, 1500, 2000, 2700]);
    expect([400, 401, 730].map(streakChest)).toEqual([2000, 0, 2700]);
  });

  it("a perfect first year stays inside the 100,000 LC cap with seasons, invites and bonuses", () => {
    let streak = 0;
    for (let day = 1; day <= 365; day += 1) streak += dailyStreakReward(day) + streakChest(day);
    const games = 8 * gameReward({ endReason: "completed", solved: true }) * 365;
    // 58,400 from games + 29,350 from the streak road, as in the Lit Coin logic doc.
    expect([games, streak]).toEqual([58_400, 29_350]);
    const seasons = 10_000;
    const invites = 2_000;
    const welcomeAndEmail = 250;
    expect(games + streak + seasons + invites + welcomeAndEmail).toBeLessThanOrEqual(100_000);
  });
});
