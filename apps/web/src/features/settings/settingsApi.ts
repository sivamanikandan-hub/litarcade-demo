import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** Settings (prototype Y7) and Delete Lit Arcade data (Y8). Proposed endpoints. */
const settingsSchema = z.object({ displayName: z.string(), emailAdded: z.boolean(), streakReminder: z.boolean(), whatsappReminders: z.boolean(), sound: z.boolean() });
export type Settings = z.infer<typeof settingsSchema>;
export type SettingKey = "streakReminder" | "whatsappReminders" | "sound";

export const settingsApi = {
  get: () => request("/api/settings", settingsSchema),
  set: (change: Partial<Record<SettingKey, boolean>>) => request("/api/settings", settingsSchema, jsonBody("PUT", change)),
  /** The word must be typed by the player: a deliberate, final step. */
  deleteData: () => request("/api/you/delete", z.object({ deleted: z.boolean() }), jsonBody("POST", { confirm: "DELETE" })),
};

export const SETTINGS_PATH = "/you/settings";
export const DELETE_DATA_PATH = "/you/settings/delete";
