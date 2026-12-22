import { z } from "zod";
import { answerRequest } from "../demo/requestHandler";

/**
 * The ONLY code that asks for Lit Arcade data (standards 4).
 * DEMO BUILD: requests are answered inside the browser by the demo server
 * (src/demo/), with sample data. No KYN or server calls (Jan, 22 Dec 2026).
 */

const profileSchema = z.object({
  name: z.string(),
  streakDays: z.number(),
  look: z.object({ avatarId: z.string(), poseId: z.string().nullable(), backgroundId: z.string() }),
});
export type Profile = z.infer<typeof profileSchema>;

const coinSummarySchema = z.object({
  balance: z.number(),
  earnedThisYear: z.number(),
  yearlyCap: z.number(),
  unclaimed: z.array(z.object({ date: z.string(), streakDay: z.number(), kind: z.enum(["daily", "chest"]), amount: z.number() })),
});
export type CoinSummary = z.infer<typeof coinSummarySchema>;

const streakSchema = z.object({ currentDays: z.number(), bestDays: z.number(), lastPlayDate: z.string().nullable() });
export type Streak = z.infer<typeof streakSchema>;


export type ApiFailure = "signed_out" | "try_again";

export class LitArcadeApiError extends Error {
  constructor(readonly failure: ApiFailure) {
    super(`Lit Arcade API: ${failure}`);
  }
}

function failureFor(status: number): ApiFailure {
  return status === 401 ? "signed_out" : "try_again";
}

/** Checks a server answer against the shape we expect; anything else is treated as a failure. */
async function parsed<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await response.json());
  if (!result.success) throw new LitArcadeApiError("try_again");
  return result.data;
}

/**
 * Sends one request. Statuses in `passThrough` are returned to the caller (games read
 * refusals from them); any other failure becomes a LitArcadeApiError.
 */
export async function send(path: string, init: RequestInit = {}, passThrough: readonly number[] = []): Promise<Response> {
  let response: Response;
  try {
    response = await answerRequest(path, init);
  } catch {
    throw new LitArcadeApiError("try_again");
  }
  if (!response.ok && !passThrough.includes(response.status)) throw new LitArcadeApiError(failureFor(response.status));
  return response;
}

/** Sends one request and checks the answer's shape. Feature api files use this. */
export async function request<T>(path: string, schema: z.ZodType<T>, init: RequestInit = {}): Promise<T> {
  return parsed(await send(path, init), schema);
}

/** A JSON body for POST/PUT requests. */
export function jsonBody(method: "POST" | "PUT", body: unknown): RequestInit {
  return { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) };
}

export const litArcadeApi = {
  async getMe(): Promise<Profile> {
    return parsed(await send("/api/me"), profileSchema);
  },

  async getStreak(): Promise<Streak> {
    return parsed(await send("/api/streak"), streakSchema);
  },

  async getCoins(): Promise<CoinSummary> {
    return parsed(await send("/api/coins"), coinSummarySchema);
  },

  /** Claims every waiting streak road reward. The server decides the amounts. */
  async claimCoins(): Promise<CoinSummary> {
    return parsed(await send("/api/coins/claim", { method: "POST" }), coinSummarySchema);
  },

};
