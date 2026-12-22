/**
 * Shares a line of text (prototype S6). Uses the phone's share sheet where there is one,
 * otherwise copies the text. Never shares the answer, so a share can't spoil today's game.
 */
export async function shareText(text: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ text });
      return "shared";
    }
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
