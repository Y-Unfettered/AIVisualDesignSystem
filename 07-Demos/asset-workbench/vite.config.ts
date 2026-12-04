// AI署名: 豆包 | 2026-12-02 | 配置工作台 React/Vite 宿主与本地文件 API
// AI署名: Claude | 2026-12-02 | 挂载演示直连路由（立体书定格 iframe）
// AI署名: doubao | 2026-12-04 | 键盘动效的 tabler 图标改为精确 shim，避免整包 6966 个图标在 dev 下逐个请求
// AI署名: doubao | 2026-12-04 | 忽略 .qa 与 dist 的文件监听，修复测试 profile 堆积导致的冷启动分钟级卡顿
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

/**
 * 第三方键盘动效从 `@tabler/icons-react` 桶文件导入 19 个图标。该包体积 18.9 MB / 6966 个图标文件，
 * 被 exclude 排除预构建后，dev 会把它退化成几千个独立模块请求（实测 6903 个请求、首屏 +5 s）。
 * 这里只把裸包名精确改写到自包含的最小替身。不用 resolve.alias 的字符串键：它按「等值或前缀 + /」匹配，
 * 会把 `@tabler/icons-react/...` 之类的子路径一起改写，后续真要用子路径时会踩到。
 */
function tablerIconsShim() {
  const shim = path.resolve(here, "src/assets/ui-motion/shims/tabler-icons.tsx");
  return {
    name: "aw-tabler-icons-shim",
    enforce: "pre" as const,
    resolveId(id: string) {
      return id === "@tabler/icons-react" ? shim : null;
    },
  };
}

export default defineConfig({
  plugins: [tablerIconsShim(), react(), tailwindcss(), workbenchFiles(), demoRoutes()],
  root: here,
  server: {
    fs: { allow: [repoRoot] },
    watch: {
      // 第三方目录里的 node_modules 是本地链接，只用于解析依赖，不参与热更新监听
      // `.qa` 放的是测量脚本与浏览器 profile；profile 曾堆到 7.6 GB / 6.4 万文件，chokidar 爬它会把事件循环占满，
      // 表现为「冷启动后首个 CSS 请求等 48 s」。`.qa`、`dist` 都不参与源码热更新，直接排除。
      ignored: [
        "**/08-Third-Party/UI-Motion/node_modules/**",
        "**/.qa/**",
        "**/dist/**",
      ],
    },
  },
  optimizeDeps: {
    // 源码里的 `@tabler/icons-react` 已在解析阶段被 tablerIconsShim 换成本地图标，运行时不会真的加载这个包；
    // 但依赖扫描器读的是原始源码，仍会把它当依赖去预构建（整包 18.9 MB / 6966 个文件，冷启动会卡很久），所以继续排除。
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

