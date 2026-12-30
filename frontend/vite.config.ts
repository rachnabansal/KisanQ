import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

const proxy = { "/api": "http://127.0.0.1:8000" };

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        demo: fileURLToPath(new URL("./demo/index.html", import.meta.url)),
      },
    },
  },
  server: { proxy },
  preview: { proxy },
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      manifest: {
        name: "KisanQ",
        short_name: "KisanQ",
        theme_color: "#154533",
        icons: [{ src: "/mark.svg", sizes: "any", type: "image/svg+xml" }],
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,svg,woff2}"],
        navigateFallbackDenylist: [/^\/(api|demo)(\/|$)/],
      },
    }),
  ],
});
