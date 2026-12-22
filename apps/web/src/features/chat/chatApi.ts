import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** Chat (Proposed endpoints). Players send preset lines, emojis and stickers only (Jan, 11 Dec 2026). */
const roomSummarySchema = z.object({ id: z.string(), name: z.string(), kind: z.enum(["lounge", "spoilers"]), locked: z.boolean(), lastLine: z.string(), unread: z.number() });
export type RoomSummary = z.infer<typeof roomSummarySchema>;

const roomSchema = z.object({
  id: z.string(),
  name: z.string(),
  messages: z.array(z.object({ id: z.string(), from: z.string(), mine: z.boolean(), text: z.string(), atMs: z.number() })),
  presets: z.array(z.string()),
  emojis: z.array(z.string()),
  stickers: z.array(z.string()),
});
export type ChatRoom = z.infer<typeof roomSchema>;

export const chatApi = {
  rooms: async () => (await request("/api/chat/rooms", z.object({ rooms: z.array(roomSummarySchema) }))).rooms,
  room: (roomId: string) => request(`/api/chat/rooms/${encodeURIComponent(roomId)}`, roomSchema),
  send: (roomId: string, text: string) => request(`/api/chat/rooms/${encodeURIComponent(roomId)}/messages`, roomSchema, jsonBody("POST", { text })),
};
