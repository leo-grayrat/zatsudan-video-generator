import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 3000,
    host: "0.0.0.0",
  },
  // dev 依赖预构建（optimizeDeps）默认 target 是 vite 的 modules 浏览器数组，
  // esbuild >=0.28 对多 target 解构降级直接报 "not supported yet"，需与 build 一样提到 es2022
  optimizeDeps: {
    esbuildOptions: {
      target: "es2022",
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    target: "es2022",
  },
});
