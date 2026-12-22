import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Standards 6.4: styles come only from design-system tokens. This test fails if
 * code outside apps/web/src/design-system writes a colour or size by hand, e.g.
 * "#ff0000", "bg-[#f00]" or "w-[37px]". Fix it by adding a token in tokens.css.
 */
const WEB_SRC = join(import.meta.dirname, "../../../apps/web/src");
const ALLOWED_FOLDER = join(WEB_SRC, "design-system");

const HAND_WRITTEN_STYLE = [
  { name: "hex colour", pattern: /#[0-9a-fA-F]{3,8}\b/ },
  { name: "Tailwind arbitrary value", pattern: /\b[a-z-]+-\[[^\]]+\]/ },
  { name: "inline style", pattern: /\bstyle=\{/ },
];

function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return path === ALLOWED_FOLDER ? [] : sourceFiles(path);
    return /\.(ts|tsx|css)$/.test(entry.name) && !entry.name.includes(".test.") ? [path] : [];
  });
}

describe("design tokens only", () => {
  it.each(sourceFiles(WEB_SRC).map((path) => [relative(WEB_SRC, path), path]))("%s uses tokens, not hand-written styles", (_, path) => {
    const code = readFileSync(path, "utf8");
    for (const { name, pattern } of HAND_WRITTEN_STYLE) {
      expect(code.match(pattern)?.[0], `${name} found`).toBeUndefined();
    }
  });
});
