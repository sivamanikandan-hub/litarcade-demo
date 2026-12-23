/**
 * Which motion a page change gets, as in the design prototype (v2, "Motion"):
 * - tab: switching tabs fades the page up a little (Quiet, 220 ms);
 * - grow: tapping a card (such as a game on Home) grows the card into its page (Move, 380 ms);
 * - push: going deeper slides the new page in from the right (Move);
 * - back: going back slides the earlier page in from the left;
 * - fade: the first page, or when the player asked their phone for less motion.
 * Kept apart from React so the choice is easy to read and test.
 */
export type PageMotion = "tab" | "grow" | "push" | "back" | "fade";

export interface CardRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export function choosePageMotion(input: { first: boolean; reducedMotion: boolean; wentBack: boolean; fromTab: boolean; toTab: boolean; tappedCard: CardRect | null }): PageMotion {
  if (input.first || input.reducedMotion) return "fade";
  if (input.wentBack) return "back";
  if (input.fromTab && input.toTab) return "tab";
  if (input.tappedCard !== null) return "grow";
  return "push";
}

const MOVE = { duration: 380, easing: "cubic-bezier(0.2, 0.9, 0.25, 1.08)" };
const QUIET = { duration: 220, easing: "ease-out" };

/** The keyframes for a motion. `page` is where the page sits on screen; `card` the tapped card. */
export function pageKeyframes(motion: PageMotion, page: CardRect, card: CardRect | null): { frames: Keyframe[]; timing: KeyframeAnimationOptions } {
  switch (motion) {
    case "tab":
      return { frames: [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], timing: QUIET };
    case "push":
      return { frames: [{ transform: "translateX(100%)" }, { transform: "none" }], timing: MOVE };
    case "back":
      return { frames: [{ transform: "translateX(-30%)", filter: "brightness(0.92)" }, { transform: "none", filter: "none" }], timing: MOVE };
    case "grow": {
      if (card === null) return pageKeyframes("push", page, null);
      // Start clipped to the card's outline, then open to the full page.
      const top = Math.max(0, card.y - page.y);
      const left = Math.max(0, card.x - page.x);
      const right = Math.max(0, page.x + page.width - (card.x + card.width));
      const bottom = Math.max(0, page.y + page.height - (card.y + card.height));
      return {
        frames: [
          { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 20px)`, opacity: 0.4 },
          { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 },
        ],
        timing: MOVE,
      };
    }
    case "fade":
      return { frames: [{ opacity: 0 }, { opacity: 1 }], timing: { duration: 150, easing: "ease-out" } };
  }
}
