import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { textFilesPlugin } from "../../tools/textFilesPlugin.js";

/**
 * Two builds:
 * - the hosted demo (npm run build), for GitHub Pages;
 * - one self-contained HTML file (npm run build:single) that opens by double-clicking, with
 *   scripts, styles, fonts and images all inside it, and page addresses after a "#".
 */
const singleFile = process.env["LIT_SINGLE_FILE"] === "1";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  // GitHub Pages serves the demo from /litarcade-demo/ (set by .github/workflows/pages.yml).
  base: singleFile ? "./" : (process.env["DEMO_BASE_PATH"] ?? "/"),
  // Word lists (.txt) load as text: the demo runs the game rules in the browser.
  plugins: [textFilesPlugin(), react(), tailwindcss(), ...(singleFile ? [viteSingleFile()] : [])],
  define: { "import.meta.env.VITE_SINGLE_FILE": JSON.stringify(singleFile ? "1" : "") },
  resolve: singleFile ? { alias: [{ find: /^(.*)\/lib\/assetUrl$/, replacement: "$1/lib/assetUrl.singleFile" }] } : {},
  build: {
    outDir: fileURLToPath(new URL(singleFile ? "../../dist/single" : "../../dist/web", import.meta.url)),
    emptyOutDir: true,
    // The one file must carry everything, fonts included.
    ...(singleFile ? { assetsInlineLimit: Number.MAX_SAFE_INTEGER, copyPublicDir: false } : {}),
    // The demo server chunk carries the word lists and AcrossDown themes (about 430 kB gzipped). It loads after the first screen.
    chunkSizeWarningLimit: singleFile ? 20_000 : 1600,
  },
});
