import { describe, expect, it } from "vitest";
import { choosePageMotion, pageKeyframes } from "./pageMotion";

const base = { first: false, reducedMotion: false, wentBack: false, fromTab: false, toTab: false, tappedCard: null };
const card = { x: 20, y: 300, width: 320, height: 90 };

describe("page motion", () => {
  it("fades the first page and when the phone asks for less motion", () => {
    expect(choosePageMotion({ ...base, first: true })).toBe("fade");
    expect(choosePageMotion({ ...base, reducedMotion: true, tappedCard: card })).toBe("fade");
  });

  it("slides back, switches tabs quietly, grows cards and pushes the rest", () => {
    expect(choosePageMotion({ ...base, wentBack: true })).toBe("back");
    expect(choosePageMotion({ ...base, fromTab: true, toTab: true })).toBe("tab");
    expect(choosePageMotion({ ...base, fromTab: true, tappedCard: card })).toBe("grow");
    expect(choosePageMotion(base)).toBe("push");
  });

  it("grows from the card's outline to the full page", () => {
    const { frames } = pageKeyframes("grow", { x: 0, y: 0, width: 360, height: 760 }, card);
    expect(frames[0]?.clipPath).toBe("inset(300px 20px 370px 20px round 20px)");
    expect(frames[1]?.clipPath).toBe("inset(0px 0px 0px 0px round 0px)");
  });
});
