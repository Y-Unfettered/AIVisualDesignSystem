// AI署名: 豆包 | 2026-12-02 | 配置工作台 React/Vite 宿主与本地文件 API
// AI署名: Claude | 2026-12-02 | 挂载演示直连路由（立体书定格 iframe）
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { workbenchFiles } from "./server/localFiles";
import { demoRoutes } from "./server/demoRoutes";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");

export default defineConfig({
  plugins: [react(), tailwindcss(), workbenchFiles(), demoRoutes()],
  root: here,
  server: {
    fs: { allow: [repoRoot] },
    watch: {
      // 第三方目录里的 node_modules 是本地链接，只用于解析依赖，不参与热更新监听
      ignored: ["**/08-Third-Party/UI-Motion/node_modules/**"],
    },
  },
  optimizeDeps: {
    // 避免把隔离目录里的整包图标带进预构建（该包在 08-Third-Party 链接下预构建会失败）
    exclude: ["@tabler/icons-react"],
  },
  resolve: {
    alias: {
      react: path.dirname(require.resolve("react/package.json")),
      "react-dom": path.dirname(require.resolve("react-dom/package.json")),
      // 第三方 registry 源码用 shadcn 习惯的 @/lib/* 导入，这里只提供最小 shim，不改源码
      "@/lib/utils": path.resolve(here, "src/assets/ui-motion/shims/utils.ts"),
      "@/lib/use-reduced-motion": path.resolve(here, "src/assets/ui-motion/shims/use-reduced-motion.ts"),
      // Hugeicons 整包预构建会产出 8MB 且解析失败，这里用 12 个线性图标的最小替身
      "@/lib/ui-motion-icons": path.resolve(here, "src/assets/ui-motion/shims/icons.tsx"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

