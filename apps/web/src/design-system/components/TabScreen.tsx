import type { ReactNode } from "react";
import { TopBar } from "./TopBar";

/** One tab's page: its top bar, then its content, kept clear of the floating tab bar. */
export function TabScreen({ title, brand, badge, actions, children }: { title: string; brand?: boolean; badge?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <TopBar title={title} {...(brand === undefined ? {} : { brand })} {...(badge === undefined ? {} : { badge })} actions={actions} />
      <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-(--tab-bar-clearance)">{children}</main>
    </>
  );
}
