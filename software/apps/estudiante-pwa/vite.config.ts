import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/alumno/" : "/",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === "test",
      registerType: "prompt",
      includeAssets: ["icons/apple-touch-icon-180x180.png", "icons/favicon.ico"],
      manifest: {
        name: "Learning Kids",
        short_name: "Learning Kids",
        description: "Contenido, actividades y apoyo académico para sexto grado.",
        lang: "es",
        start_url: "/alumno/",
        scope: "/alumno/",
        display: "standalone",
        background_color: "#f8fafc",
        theme_color: "#0f766e",
        categories: ["education"],
        icons: [
          { src: "icons/pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        navigateFallback: "/alumno/index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/api\//,
            handler: "NetworkOnly",
          },
          {
            urlPattern: /\.pdf$/,
            handler: "NetworkOnly",
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  server: { proxy: { "/api": "http://localhost:3001" } },
  preview: { proxy: { "/api": "http://localhost:3001" } },
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"], css: false },
}));
