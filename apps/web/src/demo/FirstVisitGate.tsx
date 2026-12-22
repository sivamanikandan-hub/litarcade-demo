import type { ReactNode } from "react";
import { Navigate } from "react-router";

/**
 * DEMO BUILD ONLY. The first time the demo opens, show the first-visit flow (prototype A1-A6)
 * once, as a player coming from the KYN GAME tab would see it. In the real app the server
 * decides this (a player with no display name yet).
 */
export const FIRST_VISIT_KEY = "lit-arcade-demo-welcomed";

export function FirstVisitGate({ children }: { children: ReactNode }) {
  let welcomed = true;
  try {
    welcomed = window.localStorage.getItem(FIRST_VISIT_KEY) === "yes";
    if (!welcomed) window.localStorage.setItem(FIRST_VISIT_KEY, "yes");
  } catch {
    // Storage blocked: skip the welcome rather than loop.
  }
  return welcomed ? children : <Navigate to="/welcome" replace />;
}
