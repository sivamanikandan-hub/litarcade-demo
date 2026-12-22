import { setRequestHandlerForTests } from "./requestHandler";
import { createDemoServer } from "./demoServer";
import type { DemoState } from "./demoState";

/**
 * For screen tests: answer requests with a fresh demo server (in memory, clock fixed at
 * 22 Dec 2026 10:00 IST), so screens are tested against the same answers players get.
 */
export function startFreshDemoServer(): void {
  let saved: DemoState | null = null;
  const nowUs = Date.UTC(2026, 11, 22, 4, 30) * 1000;
  const server = createDemoServer({ load: () => saved, save: (state) => void (saved = state) }, { nowUs: () => nowUs });
  setRequestHandlerForTests(server.handle);
}

/** Back to the default for screen tests: requests go to the test's stubbed fetch. */
export function restoreFetchHandler(): void {
  setRequestHandlerForTests((path, init) => fetch(path, init));
}
