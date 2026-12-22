import { z } from "zod";
import { LitArcadeApiError, send } from "../../api/litArcadeApi";

/** Calls to the Lit Coin store (server/functions/store.ts). */
const lookSchema = z.object({
  id: z.string(),
  kind: z.enum(["avatar", "pose", "background"]),
  name: z.string(),
  price: z.number().nullable(),
  streakDays: z.number().nullable(),
  avatarId: z.string().optional(),
  owned: z.boolean(),
});
export type StoreLook = z.infer<typeof lookSchema>;
const currentSchema = z.object({ avatarId: z.string(), poseId: z.string().nullable(), backgroundId: z.string() });
export type CurrentLook = z.infer<typeof currentSchema>;
const storeSchema = z.object({ balance: z.number(), bestStreakDays: z.number(), current: currentSchema, looks: z.array(lookSchema) });
export type StoreView = z.infer<typeof storeSchema>;

export type StoreRefusal = "not_enough_coins" | "already_owned" | "not_for_sale" | "not_owned";
export class StoreRefusedError extends Error {
  constructor(readonly reason: StoreRefusal) {
    super(`store: ${reason}`);
  }
}

async function readStore(response: Response): Promise<StoreView> {
  const data: unknown = await response.json();
  if (response.status === 409) {
    const refusal = z.object({ error: z.enum(["not_enough_coins", "already_owned", "not_for_sale", "not_owned"]) }).safeParse(data);
    throw refusal.success ? new StoreRefusedError(refusal.data.error) : new LitArcadeApiError("try_again");
  }
  const parsed = storeSchema.safeParse(data);
  if (!parsed.success) throw new LitArcadeApiError("try_again");
  return parsed.data;
}

const json = (method: string, body: unknown): RequestInit => ({ method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

export const storeApi = {
  async get(): Promise<StoreView> {
    return readStore(await send("/api/store"));
  },
  /** Buys one look. The server sets the price; purchases are final. */
  async buy(lookId: string): Promise<StoreView> {
    return readStore(await send("/api/store/buy", json("POST", { lookId }), [409]));
  },
  async choose(look: CurrentLook): Promise<StoreView> {
    return readStore(await send("/api/looks", json("PUT", look), [409]));
  },
};
