import { z } from "zod";
import { gamesApi, type PlayView } from "../../api/gamesApi";

/** KYNdicto's part of the play view (server/games/kyndicto/kyndictoGame.ts `view`). */
const letterStateSchema = z.enum(["correct", "present", "absent"]);
export type LetterState = z.infer<typeof letterStateSchema>;

const kyndictoBoardSchema = z.object({
  wordLength: z.number(),
  maxAttempts: z.number(),
  attempts: z.array(z.object({ word: z.string(), states: z.array(letterStateSchema) })),
  answer: z.object({ word: z.string(), partOfSpeech: z.string(), definition: z.string() }).nullable(),
});
export type KyndictoBoard = z.infer<typeof kyndictoBoardSchema>;
export type KyndictoPlay = PlayView<KyndictoBoard>;

export const kyndictoApi = gamesApi("kyndicto", kyndictoBoardSchema);
