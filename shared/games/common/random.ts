/** A random number source in [0, 1). Puzzles take one, so tests can pass a fixed seed. */
export type Random = () => number;

/**
 * Small seeded generator (mulberry32). The same seed always gives the same numbers,
 * which keeps puzzle tests repeatable. Not for secrets: only for laying out puzzles.
 */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/**
 * A fresh, unpredictable seed for a real daily puzzle. Daily puzzles are saved once
 * and then read back, so nobody can work out tomorrow's puzzle from the code.
 */
export function unpredictableRandom(): Random {
  // Web Crypto works in both the browser and Node, so the same rules run anywhere.
  return seededRandom(globalThis.crypto.getRandomValues(new Uint32Array(1))[0] ?? 0);
}

export function pickOne<T>(random: Random, items: readonly T[]): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error("pickOne: empty list");
  return item;
}

/** Fisher-Yates shuffle into a new array. */
export function shuffled<T>(random: Random, items: readonly T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = result[i] as T;
    result[i] = result[j] as T;
    result[j] = a;
  }
  return result;
}
