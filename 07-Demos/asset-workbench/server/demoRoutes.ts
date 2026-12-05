// AI署名: Claude | 2026-12-02 | 为工作台提供演示（demo）只读直连：dev 中间件 + 构建拷贝
// AI署名: workbuddy | 2026-12-05 | 构建白名单加入 5 个叙事型演示目录
import type { Plugin } from "vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * 工作台里有一类资产「整段演示」（例如立体书定格）：实现是独立的、可双击打开的 HTML，
 * 不适合改写成 React 组件。这里把仓库里的演示目录与依赖资产以只读方式挂到固定前缀，
 * 让 iframe 能直接加载同一份文件——单一来源，不复制、不维护两份实现。
 *
 * 路由约定：
 *   /demos/<演示目录名>/...  ->  <repo>/07-Demos/<演示目录名>/...
 *   /08-assets/...           ->  <repo>/08-Assets/...（大小写不敏感匹配前缀，用于 three.min.js 等共享依赖）
 *
 * 构建时把上述目录拷贝进 dist，保证 `vite preview` 与打包产物里 iframe 仍然可用。
 */

const DEMO_ROOTS = ["/demos/", "/08-assets/"];

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

function toDiskPath(repoRoot: string, urlPath: string): string | null {
  const lower = urlPath.toLowerCase();
  if (lower.startsWith("/demos/")) {
    const rest = urlPath.slice("/demos/".length);
    return path.join(repoRoot, "07-Demos", rest);
  }
  if (lower.startsWith("/08-assets/")) {
    const rest = urlPath.slice("/08-assets/".length);
    return path.join(repoRoot, "08-Assets", rest);
  }
  return null;
}

export function demoRoutes(): Plugin {
  const here = path.dirname(fileURLToPath(import.meta.url)); // .../07-Demos/asset-workbench/server
  const repoRoot = path.resolve(here, "../../..");

  return {
    name: "aw-demo-routes",

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || "";
        const urlPath = decodeURIComponent(rawUrl.split("?")[0].split("#")[0]);
        if (!DEMO_ROOTS.some((prefix) => urlPath.toLowerCase().startsWith(prefix))) return next();

        const disk = toDiskPath(repoRoot, urlPath);
        if (!disk) return next();

        const rel = path.relative(repoRoot, disk);
        if (rel.startsWith("..") || path.isAbsolute(rel)) {
          res.statusCode = 403;
          return res.end("forbidden");
        }

        fs.stat(disk, (err, stat) => {
          if (err || !stat.isFile()) {
            res.statusCode = 404;
            return res.end("not found");
          }
          res.statusCode = 200;
          res.setHeader("Content-Type", MIME[path.extname(disk).toLowerCase()] || "application/octet-stream");
          res.setHeader("Cache-Control", "no-cache");
          fs.createReadStream(disk).pipe(res);
        });
      });
    },

    closeBundle() {
      const outDir = path.resolve(here, "../dist");
      // 只拷被登记过的演示目录，避免把整个 07-Demos（含工作台自身与 dist）拷进去造成递归
      const demoIds = [
        "popup-book-stop-motion",
        "molecule-fan-reveal",
        "camus-3d-flip",
        "card-keep-reshuffle",
        "content-workflow",
        "comic-editor-demo",
      ];
      const copies: Array<[string, string]> = demoIds.map((id) => [
        path.join(repoRoot, "07-Demos", id),
        path.join(outDir, "demos", id),
      ]);
      copies.push([path.join(repoRoot, "08-Assets/libraries"), path.join(outDir, "08-Assets/libraries")]);
      for (const [from, to] of copies) {
        if (!fs.existsSync(from)) continue;
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.cpSync(from, to, {
          recursive: true,
          filter: (src) =>
            !src.includes(`${path.sep}frames`) &&
            !src.includes(`${path.sep}node_modules`) &&
            !src.includes(`${path.sep}dist`) &&
            !src.endsWith(".mp4"),
        });
      }
      console.log("[aw-demo-routes] 已把演示目录与共享依赖拷入 dist");
    },
  };
}
