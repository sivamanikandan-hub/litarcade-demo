import { expect, it } from "vitest";
import { formatDuration } from "./formatDuration";

it.each([
  [102_318.4, "1:42.318"],
  [5_007, "0:05.007"],
  [0, "0:00.000"],
  [3_600_000, "60:00.000"],
])("%f ms → %s", (ms, text) => expect(formatDuration(ms)).toBe(text));
