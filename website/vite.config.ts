import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves project sites under /<repo>/. The deploy workflow passes
// VITE_BASE_PATH so forks publish under their own repository name.
const rawBase = process.env.VITE_BASE_PATH || "/906-launcher/";
const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 5175,
    strictPort: false,
  },
});
