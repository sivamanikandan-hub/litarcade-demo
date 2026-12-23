import { useEffect } from "react";
import { settingsApi } from "../../features/settings/settingsApi";
import { feedback, setSoundOn } from "./feedback";

/**
 * Plays the design's tap, tab and switch sounds for every button and link in the app, from one
 * listener, so screens don't each have to remember. Game moments (keys, wrong moves, countdown,
 * results) call feedback() themselves.
 */
export function TapFeedback() {
  useEffect(() => {
    settingsApi.get().then(
      (s) => setSoundOn(s.sound),
      () => undefined,
    );
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("button, a, [role='switch']") : null;
      if (target === null || target.closest("[data-own-sound]") !== null) return;
      if (target.getAttribute("role") === "switch") feedback("toggle");
      else if (target.closest("nav") !== null) feedback("tab");
      else feedback("tap");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
