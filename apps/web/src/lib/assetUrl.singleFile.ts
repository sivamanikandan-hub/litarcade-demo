/**
 * The one-file build (npm run build:single) has no folder of images next to it, so every file
 * from apps/web/public/looks/ is packed into the page as a data URL and looked up here.
 * Swapped in for assetUrl.ts by apps/web/vite.config.ts only in that build.
 */
const PACKED = import.meta.glob<string>("../../public/looks/**/*", { eager: true, query: "?inline", import: "default" });

export function assetUrl(path: string): string {
  const key = `../../public/${path.replace(/^\//, "")}`;
  return PACKED[key] ?? "";
}
