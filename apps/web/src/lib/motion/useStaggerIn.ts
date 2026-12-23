import { useLayoutEffect } from "react";

const SPRING = "cubic-bezier(0.2, 0.9, 0.25, 1.08)";

/**
 * When a screen changes stage without changing page (Face-Off countdown → live → between rounds →
 * podium), its parts rise in one after another, as in the design's "rise" motion.
 * `stage` is anything that changes when the stage does.
 */
export function useStaggerIn(stage: string) {
  useLayoutEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false) return;
    const parts = Array.from(document.querySelectorAll(".bd > *")).slice(0, 8);
    parts.forEach((part, i) => {
      if (typeof part.animate !== "function") return;
      part.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 90 + i * 70, easing: SPRING, fill: "backwards" });
    });
  }, [stage]);
}
