import { z } from "zod";
import { badgesView, deleteData, dropFriend, faceOffHistory, friendsView, gameStats, milestonesView, playerProfile, setTagline, settingsView, updateSettings } from "./demoYou";
import type { DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. The You tab's extra requests (Proposed in docs/api-contract.md),
 * answered in the browser. Returns null for a path it doesn't own.
 */

const json = (status: number, body: unknown) => Response.json(body, { status });
const badRequest = () => json(400, { error: "bad_request" });
const notFound = () => json(404, { error: "not_found" });

const taglineBody = z.strictObject({ badgeId: z.string().max(32).nullable() });
const settingsBody = z.strictObject({ streakReminder: z.boolean().optional(), whatsappReminders: z.boolean().optional(), sound: z.boolean().optional() });
const deleteBody = z.strictObject({ confirm: z.literal("DELETE") });
const nameSchema = z.string().regex(/^[A-Za-z0-9 _.-]{1,32}$/);

interface Context {
  readonly state: DemoState;
  readonly save: (state: DemoState) => void;
  readonly today: string;
}

export function handleYouRoutes(parts: readonly string[], method: string, body: unknown, { state, save, today }: Context): Response | null {
  const route = parts.join("/");
  if (route === "badges" && method === "GET") return json(200, badgesView(state));
  if (route === "badges/tagline" && method === "PUT") {
    const parsed = taglineBody.safeParse(body);
    if (!parsed.success) return badRequest();
    const next = setTagline(state, parsed.data.badgeId);
    if (next === null) return json(409, { error: "not_earned" });
    save(next);
    return json(200, badgesView(next));
  }
  if (route === "milestones" && method === "GET") return json(200, milestonesView());
  if (route === "friends" && method === "GET") return json(200, friendsView(state));
  // /friends/{name}/{remove|block|report}
  if (parts[0] === "friends" && parts.length === 3 && method === "POST" && ["remove", "block", "report"].includes(parts[2] ?? "")) {
    const name = nameSchema.safeParse(decodeURIComponent(parts[1] ?? ""));
    if (!name.success) return badRequest();
    const next = dropFriend(state, name.data);
    if (next === null) return notFound();
    save(next);
    return json(200, friendsView(next));
  }
  if (parts[0] === "players" && parts.length === 2 && method === "GET") {
    const profile = playerProfile(state, decodeURIComponent(parts[1] ?? ""));
    return profile === null ? notFound() : json(200, profile);
  }
  if (route === "settings" && method === "GET") return json(200, settingsView(state));
  if (route === "settings" && method === "PUT") {
    const parsed = settingsBody.safeParse(body);
    if (!parsed.success) return badRequest();
    const change = Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => v !== undefined));
    const next = updateSettings(state, change);
    save(next);
    return json(200, settingsView(next));
  }
  if (route === "you/delete" && method === "POST") {
    if (!deleteBody.safeParse(body).success) return badRequest();
    save(deleteData(today));
    return json(200, { deleted: true });
  }
  if (route === "you/stats" && method === "GET") return json(200, gameStats(state));
  if (route === "you/face-off-history" && method === "GET") return json(200, faceOffHistory());
  return null;
}
