import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { GAME_IDS } from "../../../../shared/games/gameIds";
import { setRequestHandlerForTests } from "../demo/requestHandler";

afterEach(cleanup);

// Screen tests fake the answers they need by stubbing fetch, so send requests there.
setRequestHandlerForTests((path, init) => fetch(path, init));

// Game tests start in the game itself; HowToPlaySheet has its own test.
beforeEach(() => {
  for (const id of GAME_IDS) window.localStorage.setItem(`lit-arcade-how-to-play-seen:${id}`, "yes");
});

// The demo's first-visit flow has its own test; other tests start on the screen they open.
beforeEach(() => window.localStorage.setItem("lit-arcade-demo-welcomed", "yes"));
