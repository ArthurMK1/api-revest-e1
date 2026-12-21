import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  root: "src/frontend",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src/frontend"),
    },
  },
  build: {
    outDir: "../../dist-frontend",
    emptyOutDir: true,
  },
});
