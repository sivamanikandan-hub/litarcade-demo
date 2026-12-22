/**
 * The address of a file in apps/web/public/, wherever the app is hosted. The demo is served
 * from a sub-folder on GitHub Pages (/litarcade-demo/), so "/looks/..." alone would miss.
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}
