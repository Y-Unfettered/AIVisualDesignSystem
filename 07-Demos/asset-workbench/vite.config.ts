// AI署名: 豆包 | 2026-12-02 | 配置工作台 React/Vite 宿主与本地文件 API
// AI署名: Claude | 2026-12-02 | 挂载演示直连路由（立体书定格 iframe）
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { workbenchFiles } from "./server/localFiles";
import { demoRoutes } from "./server/demoRoutes";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");

export default defineConfig({
  plugins: [react(), workbenchFiles(), demoRoutes()],
  root: here,
  server: {
    fs: { allow: [repoRoot] },
  },
  resolve: {
    alias: {
      react: path.dirname(require.resolve("react/package.json")),
      "react-dom": path.dirname(require.resolve("react-dom/package.json")),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

