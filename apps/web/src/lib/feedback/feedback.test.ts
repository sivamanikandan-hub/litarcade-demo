import { afterEach, describe, expect, it, vi } from "vitest";
import { playSound } from "./sounds";
import { feedback, setSoundOn } from "./feedback";

vi.mock("./sounds", () => ({ playSound: vi.fn() }));

describe("feedback", () => {
  afterEach(() => {
    setSoundOn(true);
    vi.mocked(playSound).mockClear();
  });

  it("plays the sound while Sound is on", () => {
    feedback("tap");
    expect(playSound).toHaveBeenCalledWith("tap");
  });

  it("stays quiet when the player turned Sound off", () => {
    setSoundOn(false);
    feedback("win");
    expect(playSound).not.toHaveBeenCalled();
  });

  it("buzzes the phone where the browser can", () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
    feedback("nope");
    expect(vibrate).toHaveBeenCalledWith([30, 40, 30]);
  });
});
