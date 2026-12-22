import { describe, expect, it } from "vitest";
import { evaluateGuess, scoreFor } from "../../../shared/games/kyndicto/rules.js";
import { ANSWERS, chooseAnswer } from "../../../shared/games/kyndicto/words.js";
import { seededRandom } from "../../../shared/games/common/random.js";
import { isFiveLetterWord as isValidGuess } from "../../../shared/games/common/words.js";
import { dayBefore, istDateOf } from "../../../shared/lib/istDate.js";

describe("evaluateGuess", () => {
  it("marks right place, wrong place and missing letters", () => {
    expect(evaluateGuess("CRANE", "CRANE")).toEqual(["correct", "correct", "correct", "correct", "correct"]);
    expect(evaluateGuess("NACRE", "CRANE")).toEqual(["present", "present", "present", "present", "correct"]);
    expect(evaluateGuess("BUMPY", "CRANE")).toEqual(["absent", "absent", "absent", "absent", "absent"]);
  });

  it("counts repeated letters fairly", () => {
    // Answer has one E: only one E may light up, and the exact match wins.
    expect(evaluateGuess("EERIE", "CRANE")).toEqual(["absent", "absent", "present", "absent", "correct"]);
    // Answer has two L's: both guessed L's light up.
    expect(evaluateGuess("LLAMA", "HELLO")).toEqual(["present", "present", "absent", "absent", "absent"]);
  });
});

describe("scoreFor (live formula)", () => {
  it.each([
    [1, 70],
    [2, 60],
    [6, 20],
  ])("a win in %i tries scores %i", (tries, score) => expect(scoreFor(true, tries)).toBe(score));

  it("a loss scores 0", () => expect(scoreFor(false, 6)).toBe(0));
});

describe("word lists", () => {
  it("has 370 answers, all 5 letters and all guessable", () => {
    expect(ANSWERS).toHaveLength(370);
    for (const answer of ANSWERS) {
      expect(answer.word).toMatch(/^[A-Z]{5}$/);
      expect(isValidGuess(answer.word)).toBe(true);
      expect(answer.definition.length).toBeGreaterThan(0);
    }
  });

  it("refuses non-words", () => {
    expect(isValidGuess("XQZVB")).toBe(false);
    expect(isValidGuess("crane")).toBe(false); // callers upper-case first
  });

  it("never repeats an answer while unused words remain", () => {
    const used = new Set(ANSWERS.slice(0, 369).map((answer) => answer.word));
    expect(chooseAnswer(seededRandom(7), used).word).toBe(ANSWERS[369]?.word);
  });
});

describe("IST day", () => {
  it("rolls over at midnight India time, not UTC", () => {
    expect(istDateOf(new Date("2026-12-15T18:29:59Z"))).toBe("2026-12-15"); // 23:59:59 IST
    expect(istDateOf(new Date("2026-12-15T18:30:00Z"))).toBe("2026-12-16"); // 00:00 IST
  });

  it("knows the day before, across months and leap years", () => {
    expect(dayBefore("2026-03-01")).toBe("2026-02-28");
    expect(dayBefore("2028-03-01")).toBe("2028-02-29");
    expect(dayBefore("2027-01-01")).toBe("2026-12-31");
  });
});
