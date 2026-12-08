import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  root: path.resolve(__dirname, "web"),
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3001",
      "/out": "http://localhost:3001",
      "/generated": "http://localhost:3001",
      "/uploads": "http://localhost:3001",
      "/sfx": "http://localhost:3001",
      "/zugou_bgm.mp3": "http://localhost:3001",
    },
  },
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "src"),
    },
  },
});
