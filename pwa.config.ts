import type { VitePWAOptions } from "vite-plugin-pwa";

const BACKGROUND = "#0b0d12";

export const pwaOptions = {
  registerType: "autoUpdate",
  manifest: {
    name: "ShiftLog",
    short_name: "ShiftLog",
    description: "Work hours in a pay period",
    lang: "en",
    display: "standalone",
    background_color: BACKGROUND,
    theme_color: BACKGROUND,
    icons: [
      { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
      { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
      { src: "maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,svg,png}", "**/manrope-latin*.woff2"],
  },
} satisfies Partial<VitePWAOptions>;
