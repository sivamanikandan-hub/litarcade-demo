import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** First visit (Proposed endpoint): the display name players see (prototype A3). */

export const welcomeApi = {
  setDisplayName: (name: string) => request("/api/display-name", z.object({ name: z.string() }), jsonBody("PUT", { name })),
};

/** 3 to 16 letters, numbers or underscores (prototype A3). The server checks it again. */
export const DISPLAY_NAME_RULE = /^[A-Za-z0-9_]{3,16}$/;
