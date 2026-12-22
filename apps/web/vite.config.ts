import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { textFilesPlugin } from "../../tools/textFilesPlugin.js";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  // GitHub Pages serves the demo from /litarcade-demo/ (set by .github/workflows/pages.yml).
  base: process.env.DEMO_BASE_PATH ?? "/",
  // Word lists (.txt) load as text: the demo runs the game rules in the browser.
  plugins: [textFilesPlugin(), react(), tailwindcss()],
  build: {
    outDir: fileURLToPath(new URL("../../dist/web", import.meta.url)),
    emptyOutDir: true,
    // The demo server chunk carries the word lists and AcrossDown themes (about 430 kB gzipped). It loads after the first screen.
    chunkSizeWarningLimit: 1600,
  },
});
