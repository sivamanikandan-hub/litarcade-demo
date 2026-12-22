import { describe, expect, it } from "vitest";
import { dailyStreakReward, streakChest } from "../../../shared/coins/coinRules.js";

describe("streak road amounts (Jan, 15 Dec 2026)", () => {
  it("daily: 100 for days 1-29, 150 for 30-99, 175 from day 100", () => {
    expect([1, 29, 30, 99, 100, 400].map(dailyStreakReward)).toEqual([100, 100, 150, 150, 175, 175]);
  });

  it("chests on the big days, then every 50 and 365 days after the first year", () => {
    expect([6, 7, 14, 21, 30, 50, 100, 150, 200, 365].map(streakChest)).toEqual([0, 300, 500, 500, 1000, 1500, 3000, 3000, 4000, 6000]);
    expect([400, 401, 730].map(streakChest)).toEqual([4000, 0, 6000]);
  });

  it("first year adds up to the planned 87,750 LC (59,950 daily + 27,800 chests)", () => {
    let daily = 0;
    let chests = 0;
    for (let day = 1; day <= 365; day += 1) {
      daily += dailyStreakReward(day);
      chests += streakChest(day);
    }
    expect([daily, chests]).toEqual([59_950, 27_800]);
  });
});
