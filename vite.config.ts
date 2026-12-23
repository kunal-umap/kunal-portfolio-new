import { env } from "node:process";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: env.GITHUB_PAGES === "true" ? "/kunal-portfolio-new/" : "/",
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
  },
  build: {
    target: "es2022",
    // Three.js (~1 MB raw) is only reachable through the Immersive and Explore designs' dynamic
    // imports, so it never blocks the other designs. The warning would just be noise.
    // Don't add manualChunks for it: Rollup would pull React into that chunk and preload it everywhere.
    chunkSizeWarningLimit: 1200,
  },
});
