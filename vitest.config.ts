import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { textFilesPlugin } from "./tools/textFilesPlugin.js";

// Two test groups: game rules run in Node, web code runs in a simulated browser (jsdom).
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [textFilesPlugin()],
        test: {
          name: "rules",
          include: ["tests/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        plugins: [textFilesPlugin(), react()],
        test: {
          name: "web",
          include: ["apps/web/src/**/*.test.{ts,tsx}"],
          environment: "jsdom",
          setupFiles: ["apps/web/src/test/setup.ts"],
        },
      },
    ],
  },
});
