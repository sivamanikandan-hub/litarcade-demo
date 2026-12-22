import { Outlet } from "react-router";
import { TabBar } from "../design-system";
import { APP_TABS } from "./tabs";

/** Frame around every tab screen: the screen (with its own top bar) and the floating tab bar. */
export function AppShell() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top)">
      <Outlet />
      <TabBar items={APP_TABS} />
    </div>
  );
}
