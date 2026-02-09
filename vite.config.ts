import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

function resovePath(paths: string) {
  return path.resolve(__dirname, paths);
}
// https://vitejs.dev/config/
export default defineConfig({
  base: "/AutoWrite",
  plugins: [react()],
  resolve: {
    // 设置别名
    alias: {
      "@": resovePath("src"),
    },
  },
  server: {
    host: "0.0.0.0", // 监听所有网络接口，支持通过 IP 访问
    port: 5173,
    strictPort: false, // 默认就是 false，会自动递增找可用端口
    cors: true,
    proxy: {
      // // 处理直接以/ai_write开头的请求
      // "^/ai_write": {
      //   target: "https://ips.wanhuida.cn/ai_write/",
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/ai_write/, ""),
      // },
      // // 处理直接以/ip_service开头的请求
      // "^/ip_service": {
      //   target: "https://we.wanhuida.com",
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/ip_service/, "/ip_service"),
      // },
      // 处理直接以/ai_write开头的请求
      "^/ai_write": {
        target: "http://192.168.0.17:8000/ai_write/",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ai_write/, ""),
      },
      "^/ip_sysm": {
        target: "http://192.168.0.17:8000/ip_sysm/",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ip_sysm/, ""),
      },
    },
  },
});
