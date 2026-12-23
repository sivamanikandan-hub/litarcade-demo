import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigationType } from "react-router";
import { APP_TABS } from "../../app/tabs";
import { choosePageMotion, pageKeyframes, type CardRect } from "./pageMotion";

/** A tap counts as "opening a card" when the link is at least this big (game cards, rows of rooms). */
const CARD_MIN_WIDTH = 120;
const CARD_MIN_HEIGHT = 56;
/** A card tap only shapes the page change that follows it straight away. */
const CARD_TAP_FRESH_MS = 800;

const isTabPath = (path: string) => APP_TABS.some((tab) => tab.path === path);

/**
 * Plays the design's page motion each time the address changes (see pageMotion.ts).
 * One wrapper around every page, so screens don't each need to know about motion.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const box = useRef<HTMLDivElement>(null);
  const lastPath = useRef<string | null>(null);
  const lastCardTap = useRef<{ rect: CardRect; at: number } | null>(null);

  // Remember the card a player taps, so the next page can grow out of it.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link === null) return;
      const r = link.getBoundingClientRect();
      lastCardTap.current = r.width >= CARD_MIN_WIDTH && r.height >= CARD_MIN_HEIGHT ? { rect: { x: r.x, y: r.y, width: r.width, height: r.height }, at: Date.now() } : null;
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    const from = lastPath.current;
    lastPath.current = location.pathname;
    if (el === null || from === location.pathname || typeof el.animate !== "function") return;
    const tap = lastCardTap.current;
    lastCardTap.current = null;
    const tappedCard = tap !== null && Date.now() - tap.at < CARD_TAP_FRESH_MS ? tap.rect : null;
    const motion = choosePageMotion({
      first: from === null,
      reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
      wentBack: navigationType === "POP",
      fromTab: from !== null && isTabPath(from),
      toTab: isTabPath(location.pathname),
      tappedCard,
    });
    const page = el.getBoundingClientRect();
    const { frames, timing } = pageKeyframes(motion, { x: page.x, y: page.y, width: page.width, height: window.innerHeight }, tappedCard);
    // Tabs keep the tab bar still: only the page content moves (the pill slides on its own).
    const moving = motion === "tab" ? (el.querySelector("main") ?? el) : el;
    moving.animate(frames, timing);
  }, [location.pathname, navigationType]);

  return <div ref={box}>{children}</div>;
}
