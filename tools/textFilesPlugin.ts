import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

/**
 * Lets the app and tests import .txt word lists as plain text.
 * Runs first ("pre"), because Vite would otherwise turn .txt files into asset URLs.
 */
export function textFilesPlugin(): Plugin {
  return {
    name: "text-files",
    enforce: "pre",
    load(id) {
      const path = id.split("?")[0] ?? id;
      if (!/\.txt$/.test(path)) return null;
      // moduleType "js": otherwise Vite's bundler treats .txt as text and wraps this code in a string a second time.
      return { code: `export default ${JSON.stringify(readFileSync(path, "utf8"))};`, moduleType: "js" };
    },
  };
}
