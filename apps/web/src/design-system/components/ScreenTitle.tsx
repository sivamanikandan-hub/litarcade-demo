/** The one visible heading of a screen. Each screen has exactly one, for screen readers. */
export function ScreenTitle({ children }: { children: string }) {
  return <h1 className="m-0 text-2xl font-extrabold">{children}</h1>;
}
