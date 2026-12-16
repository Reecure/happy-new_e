import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/happy-new-E/",
  plugins: [react()],
});