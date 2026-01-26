import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const API_PROXY_TARGET = process.env.VITE_API_PROXY_TARGET || "http://localhost:35800";

export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.PORT) || 35806,
    host: process.env.HOST || "localhost",
    proxy: {
      "/api": {
        target: API_PROXY_TARGET,
        changeOrigin: true,
      },
    },
  },
});
