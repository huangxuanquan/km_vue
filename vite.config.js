import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: {
    // target: 'http://43.136.51.102', //线上
    // target: 'https://km-node-p9qkksmls-kimi-2bd5.vercel.app', //免费线上
    // target: "http://localhost:3001", //线下
    proxy: {
      "/api": {
        target: "https://km-node-p9qkksmls-kimi-2bd5.vercel.app",
        changeOrigin: true,
      },
    },
  },
});
