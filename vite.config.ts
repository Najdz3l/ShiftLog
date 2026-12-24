import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";
import { pwaOptions } from "./pwa.config.ts";

export default defineConfig({
  base: "/ShiftLog/",
  plugins: [react(), VitePWA(pwaOptions)],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    port: 8080,
    strictPort: true,
  },
  test: {
    environment: "jsdom",
    env: { TZ: "Europe/Warsaw" },
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: "./tests/setup.ts",
  },
});
