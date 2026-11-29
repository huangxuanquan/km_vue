import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { HttpsProxyAgent } from "https-proxy-agent";

// ===== 切后端，只改这一个值 =====
// true  = 连国外 Vercel（https://km-node.vercel.app），必须开着本机 Clash
// false = 直连国内服务器（http://43.136.51.102）
const USE_VERCEL = true;

// 本机 Clash 代理端口，只有连 Vercel 时才用得上
const CLASH_PROXY = "http://127.0.0.1:7897";

const target = USE_VERCEL
  ? "https://km-node.vercel.app"
  : "http://43.136.51.102";

const proxyOpts = {
  target,
  changeOrigin: true,
  secure: false,
};

// 连 Vercel 才挂代理：本机直连 *.vercel.app 被墙，不走 Clash 会一直超时
if (USE_VERCEL) {
  proxyOpts.agent = new HttpsProxyAgent(CLASH_PROXY);
}

export default defineConfig({
  plugins: [vue()],
  server: {
    // 其它可选后端：
    //   https://km-node-p9qkksmls-kimi-2bd5.vercel.app —— 部署专属域名，带访问保护，外用 302，别用
    //   http://localhost:3001                    —— 本地跑的后端
    proxy: {
      "/api": proxyOpts,
    },
  },
});
