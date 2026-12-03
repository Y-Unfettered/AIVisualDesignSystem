// AI署名: 豆包 | 2026-12-02 | 新增工作台本地文件 API（变体、素材库、扫描与导入）
import type { Plugin } from "vite";
import type { ServerResponse, IncomingMessage } from "node:http";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".bmp"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov", ".m4v"]);
const AUDIO_EXT = new Set([".mp3", ".wav", ".m4a", ".ogg", ".flac"]);
const MAX_SCAN = 600;

interface DirContext {
  repoRoot: string;
  dataDir: string;
  assetsRoot: string;
  variantsDir: string;
  libraryFile: string;
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 60_000_000) reject(new Error("请求体过大（上限约 60 MB）"));
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("请求体不是合法 JSON"));
      }
    });
    req.on("error", reject);
  });
}

/** 只接受仓库内相对路径，拒绝绝对路径与 .. 越界 */
function safeResolve(root: string, relPath: string): string {
  if (typeof relPath !== "string" || !relPath) throw new Error("缺少路径");
  if (path.isAbsolute(relPath)) throw new Error("只接受仓库内相对路径");
  const abs = path.resolve(root, relPath);
  const rel = path.relative(root, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) throw new Error("路径越界");
  return abs;
}

async function pathExists(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function hashFile(absPath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha1");
    const stream = fsSync.createReadStream(absPath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
}

/** 手写常见图片容器头解析，不引入图像依赖 */
async function readImageSize(absPath: string, ext: string): Promise<{ width: number | null; height: number | null }> {
  try {
    if (ext === ".svg") {
      const text = await fs.readFile(absPath, "utf8");
      const head = text.slice(0, 4096);
      const w = /\bwidth=["']?\s*([\d.]+)/i.exec(head);
      const h = /\bheight=["']?\s*([\d.]+)/i.exec(head);
      if (w && h) return { width: Math.round(Number(w[1])), height: Math.round(Number(h[1])) };
      const vb = /viewBox=["']([^"']+)["']/i.exec(head);
      if (vb) {
        const parts = vb[1].trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && Number.isFinite(parts[2]) && Number.isFinite(parts[3])) {
          return { width: Math.round(parts[2]), height: Math.round(parts[3]) };
        }
      }
      return { width: null, height: null };
    }

    const stat = await fs.stat(absPath);
    const readLen = Math.min(stat.size, ext === ".jpg" || ext === ".jpeg" ? 2_000_000 : 512);
    const fh = await fs.open(absPath, "r");
    const buf = Buffer.alloc(readLen);
    await fh.read(buf, 0, readLen, 0);
    await fh.close();

    if (ext === ".png" && buf.length >= 24 && buf.toString("ascii", 12, 16) === "IHDR") {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (ext === ".gif" && buf.length >= 10) {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    if (ext === ".bmp" && buf.length >= 26) {
      return { width: Math.abs(buf.readInt32LE(18)), height: Math.abs(buf.readInt32LE(22)) };
    }
    if (ext === ".webp" && buf.length >= 30) {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8X") {
        return {
          width: 1 + buf.readUIntLE(24, 3),
          height: 1 + buf.readUIntLE(27, 3),
        };
      }
      if (chunk === "VP8L") {
        const bits = buf.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
      return { width: null, height: null };
    }
    if (ext === ".jpg" || ext === ".jpeg") {
      let pos = 2;
      while (pos + 9 < buf.length) {
        if (buf[pos] !== 0xff) {
          pos += 1;
          continue;
        }
        const marker = buf[pos + 1];
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
          pos += 2;
          continue;
        }
        const length = buf.readUInt16BE(pos + 2);
        const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
        if (isSof) {
          return { height: buf.readUInt16BE(pos + 5), width: buf.readUInt16BE(pos + 7) };
        }
        pos += 2 + length;
      }
      return { width: null, height: null };
    }
    return { width: null, height: null };
  } catch {
    return { width: null, height: null };
  }
}

function mimeFor(ext: string) {
  const map: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".avif": "image/avif",
    ".bmp": "image/bmp",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
    ".flac": "audio/flac",
  };
  return map[ext] || "application/octet-stream";
}

function mediaKind(ext: string): "image" | "video" | "audio" | "file" {
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  if (AUDIO_EXT.has(ext)) return "audio";
  return "file";
}

async function describeFile(absPath: string, root: string) {
  const stat = await fs.stat(absPath);
  const ext = path.extname(absPath).toLowerCase();
  const kind = mediaKind(ext);
  const size = await readImageSize(absPath, ext);
  const hash = await hashFile(absPath);
  const relPath = path.relative(root, absPath).split(path.sep).join("/");
  return {
    relPath,
    fileName: path.basename(absPath),
    ext: ext.replace(".", ""),
    mime: mimeFor(ext),
    kind,
    bytes: stat.size,
    width: size.width,
    height: size.height,
    ratio: size.width && size.height ? Number((size.width / size.height).toFixed(4)) : null,
    mtime: stat.mtime.toISOString(),
    hash: `sha1:${hash}`,
    previewable: kind === "image",
  };
}

async function walk(root: string, dir: string, out: string[] = [], depth = 0) {
  if (depth > 5 || out.length >= MAX_SCAN) return out;
  let items: fsSync.Dirent[];
  try {
    items = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const item of items) {
    if (item.name.startsWith(".")) continue;
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) {
      await walk(root, abs, out, depth + 1);
    } else {
      const ext = path.extname(item.name).toLowerCase();
      if (mediaKind(ext) !== "file" || IMAGE_EXT.has(ext)) out.push(abs);
      if (out.length >= MAX_SCAN) break;
    }
  }
  return out;
}

async function loadLibrary(ctx: DirContext) {
  try {
    const raw = await fs.readFile(ctx.libraryFile, "utf8");
    const parsed = JSON.parse(raw);
    return {
      schemaVersion: parsed.schemaVersion || "0.1.0",
      updatedAt: parsed.updatedAt || null,
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
    };
  } catch {
    return { schemaVersion: "0.1.0", updatedAt: null, entries: [] };
  }
}

async function saveLibrary(ctx: DirContext, library: any) {
  const payload = {
    schemaVersion: "0.1.0",
    updatedAt: new Date().toISOString(),
    entries: Array.isArray(library.entries) ? library.entries : [],
  };
  await fs.mkdir(path.dirname(ctx.libraryFile), { recursive: true });
  await fs.writeFile(ctx.libraryFile, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return payload;
}

function sanitizeId(id: unknown): string {
  const value = String(id || "");
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,120}$/.test(value)) throw new Error("非法 ID");
  return value;
}

export function workbenchFiles(): Plugin {
  const ctx: DirContext = {
    repoRoot: "",
    dataDir: "",
    assetsRoot: "",
    variantsDir: "",
    libraryFile: "",
  };

  return {
    name: "asset-workbench-local-files",
    apply: "serve",
    configResolved(config) {
      ctx.repoRoot = path.resolve(config.root, "../..");
      ctx.dataDir = path.join(config.root, "data");
      ctx.assetsRoot = path.join(ctx.repoRoot, "08-Assets", "personal");
      ctx.variantsDir = path.join(ctx.dataDir, "variants");
      ctx.libraryFile = path.join(ctx.dataDir, "library", "images.json");
    },
    async configureServer(server) {
      await fs.mkdir(ctx.variantsDir, { recursive: true });
      await fs.mkdir(ctx.assetsRoot, { recursive: true });
      await fs.mkdir(path.join(ctx.dataDir, "library"), { recursive: true });

      server.middlewares.use("/__wb", async (req, res) => {
        const url = new URL(req.url || "/", "http://localhost");
        const route = url.pathname.replace(/\/+$/, "") || "/";
        const method = req.method || "GET";

        try {
          if (route === "/health" && method === "GET") {
            const library = await loadLibrary(ctx);
            return sendJson(res, 200, {
              ok: true,
              repoRoot: ctx.repoRoot,
              assetsRoot: path.relative(ctx.repoRoot, ctx.assetsRoot).split(path.sep).join("/"),
              variantCount: (await fs.readdir(ctx.variantsDir).catch(() => [])).length,
              libraryEntries: library.entries.length,
            });
          }

          if (route === "/variants/summary" && method === "GET") {
            const counts: Record<string, number> = {};
            const dirs = await fs.readdir(ctx.variantsDir).catch(() => [] as string[]);
            for (const dir of dirs) {
              const stat = await fs.stat(path.join(ctx.variantsDir, dir)).catch(() => null);
              if (!stat || !stat.isDirectory()) continue;
              const files = await fs.readdir(path.join(ctx.variantsDir, dir)).catch(() => [] as string[]);
              counts[dir] = files.filter((file) => file.endsWith(".json")).length;
            }
            return sendJson(res, 200, { ok: true, counts });
          }

          if (route === "/variants" && method === "GET") {
            const assetId = sanitizeId(url.searchParams.get("assetId"));
            const dir = path.join(ctx.variantsDir, assetId);
            const files = await fs.readdir(dir).catch(() => [] as string[]);
            const variants: any[] = [];
            for (const file of files) {
              if (!file.endsWith(".json")) continue;
              try {
                variants.push(JSON.parse(await fs.readFile(path.join(dir, file), "utf8")));
              } catch {
                /* 跳过损坏文件，界面上仍能保存新的 */
              }
            }
            return sendJson(res, 200, { ok: true, variants });
          }

          if (route === "/variants/save" && method === "POST") {
            const body = await readBody(req);
            const assetId = sanitizeId(body?.variant?.assetId);
            const id = sanitizeId(body?.variant?.id);
            const variant = {
              id,
              assetId,
              name: String(body.variant.name || "未命名变体").slice(0, 80),
              overrides: body.variant.overrides && typeof body.variant.overrides === "object" ? body.variant.overrides : {},
              schemaVersion: String(body.variant.schemaVersion || "0.1.0"),
              createdAt: body.variant.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            const dir = path.join(ctx.variantsDir, assetId);
            await fs.mkdir(dir, { recursive: true });
            await fs.writeFile(path.join(dir, `${id}.json`), `${JSON.stringify(variant, null, 2)}\n`, "utf8");
            return sendJson(res, 200, { ok: true, variant });
          }

          if (route === "/variants/delete" && method === "POST") {
            const body = await readBody(req);
            const assetId = sanitizeId(body?.assetId);
            const id = sanitizeId(body?.id);
            const file = path.join(ctx.variantsDir, assetId, `${id}.json`);
            await fs.rm(file, { force: true });
            return sendJson(res, 200, { ok: true });
          }

          if (route === "/library" && method === "GET") {
            return sendJson(res, 200, { ok: true, library: await loadLibrary(ctx) });
          }

          if (route === "/library/save" && method === "POST") {
            const body = await readBody(req);
            const entry = body?.entry;
            if (!entry) return sendJson(res, 400, { ok: false, error: "缺少条目" });
            sanitizeId(entry.id);
            const library = await loadLibrary(ctx);
            const index = library.entries.findIndex((item: any) => item.id === entry.id);
            if (index >= 0) library.entries[index] = entry;
            else library.entries.push(entry);
            const saved = await saveLibrary(ctx, library);
            return sendJson(res, 200, { ok: true, library: saved });
          }

          if (route === "/library/remove" && method === "POST") {
            const body = await readBody(req);
            const id = sanitizeId(body?.id);
            const library = await loadLibrary(ctx);
            library.entries = library.entries.filter((item: any) => item.id !== id);
            const saved = await saveLibrary(ctx, library);
            return sendJson(res, 200, { ok: true, library: saved, note: "仅从索引移除，未删除磁盘文件" });
          }

          if (route === "/library/scan" && method === "POST") {
            const body = await readBody(req);
            const dirRel = String(body?.dir || "");
            const startDir = dirRel ? safeResolve(ctx.assetsRoot, dirRel) : ctx.assetsRoot;
            if (!(await pathExists(startDir))) {
              return sendJson(res, 404, { ok: false, error: "素材根目录不存在", dir: startDir });
            }
            const files = await walk(ctx.assetsRoot, startDir);
            const described: Array<Awaited<ReturnType<typeof describeFile>>> = [];
            for (const file of files) {
              try {
                described.push(await describeFile(file, ctx.assetsRoot));
              } catch {
                /* 单个文件失败不阻塞整体扫描 */
              }
            }
            return sendJson(res, 200, { ok: true, entries: described, scanned: files.length });
          }

          if (route === "/library/inspect" && method === "POST") {
            const body = await readBody(req);
            const target = path.isAbsolute(String(body?.path || ""))
              ? String(body.path)
              : safeResolve(ctx.repoRoot, String(body?.path || ""));
            if (!(await pathExists(target))) return sendJson(res, 404, { ok: false, error: "文件不存在" });
            return sendJson(res, 200, { ok: true, entry: await describeFile(target, ctx.assetsRoot) });
          }

          if (route === "/library/import" && method === "POST") {
            const body = await readBody(req);
            const source = String(body?.sourcePath || "")
              .trim()
              .replace(/^["']|["']$/g, "");
            if (!path.isAbsolute(source)) return sendJson(res, 400, { ok: false, error: "导入需要绝对路径，例如 D:\\Pictures\\cover.png" });
            if (!(await pathExists(source))) return sendJson(res, 404, { ok: false, error: `源文件不存在：${source}` });
            const ext = path.extname(source).toLowerCase();
            if (mediaKind(ext) === "file" || ext === ".exe" || ext === ".ps1" || ext === ".bat") {
              return sendJson(res, 400, { ok: false, error: "只允许图片、视频与音频素材" });
            }
            const category = String(body?.category || "imported").replace(/[^a-zA-Z0-9._\u4e00-\u9fa5-]/g, "");
            const targetDir = path.join(ctx.assetsRoot, category || "imported");
            await fs.mkdir(targetDir, { recursive: true });
            let fileName = String(body?.fileName || path.basename(source)).replace(/[\\/:*?"<>|]/g, "_");
            let target = path.join(targetDir, fileName);
            if (await pathExists(target)) {
              if (body?.force !== true) {
                return sendJson(res, 409, {
                  ok: false,
                  conflict: true,
                  target: path.relative(ctx.repoRoot, target).split(path.sep).join("/"),
                  error: "目标已存在同名文件，请改名或确认覆盖",
                });
              }
            } else {
              fileName = fileName;
              target = path.join(targetDir, fileName);
            }
            if (path.resolve(source) === path.resolve(target)) {
              return sendJson(res, 200, { ok: true, entry: await describeFile(target, ctx.assetsRoot), copied: false });
            }
            await fs.copyFile(source, target);
            return sendJson(res, 200, { ok: true, entry: await describeFile(target, ctx.assetsRoot), copied: true });
          }

          if (route === "/library/upload" && method === "POST") {
            const body = await readBody(req);
            const raw = String(body?.dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
            if (!raw) return sendJson(res, 400, { ok: false, error: "没有收到文件内容" });
            const buffer = Buffer.from(raw, "base64");
            if (!buffer.length) return sendJson(res, 400, { ok: false, error: "文件内容为空" });
            if (buffer.length > 40 * 1024 * 1024) {
              return sendJson(res, 400, { ok: false, error: "单个文件超过 40 MB，请压缩后再导入" });
            }
            const category = String(body?.category || "imported").replace(/[^a-zA-Z0-9._\u4e00-\u9fa5-]/g, "") || "imported";
            const original = path.basename(String(body?.fileName || "upload").replace(/[\\/:*?"<>|]/g, "_"));
            const ext = path.extname(original).toLowerCase();
            if (!ext || mediaKind(ext) === "file") {
              return sendJson(res, 400, { ok: false, error: "只允许导入图片、视频或音频文件" });
            }
            const relativeDir = String(body?.relativeDir || "")
              .replace(/\\/g, "/")
              .split("/")
              .filter((part) => part && part !== ".")
              .map((part) => (part === ".." ? "_" : part.replace(/[\\/:*?"<>|]/g, "_")))
              .join(path.sep);
            const targetDir = path.resolve(ctx.assetsRoot, category, relativeDir);
            const assetsRootAbs = path.resolve(ctx.assetsRoot);
            if (targetDir !== assetsRootAbs && !targetDir.startsWith(assetsRootAbs + path.sep)) {
              return sendJson(res, 400, { ok: false, error: "目标目录超出素材库范围" });
            }
            await fs.mkdir(targetDir, { recursive: true });
            const target = path.join(targetDir, original);
            if ((await pathExists(target)) && body?.force !== true) {
              return sendJson(res, 409, {
                ok: false,
                conflict: true,
                target: path.relative(ctx.repoRoot, target).split(path.sep).join("/"),
                error: "目标已存在同名文件，请改名或确认覆盖",
              });
            }
            await fs.writeFile(target, buffer);
            return sendJson(res, 200, { ok: true, entry: await describeFile(target, ctx.assetsRoot), copied: true });
          }

          if (route === "/file" && method === "GET") {
            const rel = url.searchParams.get("path") || "";
            const abs = safeResolve(ctx.assetsRoot, rel);
            if (!(await pathExists(abs))) return sendJson(res, 404, { ok: false, error: "素材文件不存在" });
            const ext = path.extname(abs).toLowerCase();
            res.setHeader("Content-Type", mimeFor(ext));
            res.setHeader("Cache-Control", "no-cache");
            fsSync.createReadStream(abs).pipe(res);
            return;
          }

          if (route === "/scenes" && method === "GET") {
            const file = path.join(ctx.dataDir, "scenes.json");
            try {
              return sendJson(res, 200, { ok: true, scenes: JSON.parse(await fs.readFile(file, "utf8")).scenes || [] });
            } catch {
              return sendJson(res, 200, { ok: true, scenes: [] });
            }
          }

          if (route === "/scenes" && method === "POST") {
            const body = await readBody(req);
            const scenes = Array.isArray(body?.scenes) ? body.scenes : [];
            const file = path.join(ctx.dataDir, "scenes.json");
            await fs.writeFile(
              file,
              `${JSON.stringify({ schemaVersion: "0.1.0", updatedAt: new Date().toISOString(), scenes }, null, 2)}\n`,
              "utf8",
            );
            return sendJson(res, 200, { ok: true, scenes });
          }

          if (route === "/asset-overrides" && method === "GET") {
            const file = path.join(ctx.dataDir, "asset-overrides.json");
            try {
              const parsed = JSON.parse(await fs.readFile(file, "utf8"));
              return sendJson(res, 200, { ok: true, overrides: parsed.assets || {} });
            } catch {
              return sendJson(res, 200, { ok: true, overrides: {} });
            }
          }

          if (route === "/asset-overrides/save" && method === "POST") {
            const body = await readBody(req);
            const assetId = sanitizeId(body?.assetId);
            const allowedStatus = new Set(["internal", "draft", "approved"]);
            if (
              !body?.status &&
              !body?.source &&
              !body?.note &&
              !body?.reason
            ) {
              return sendJson(res, 400, { ok: false, error: "没有可保存的状态或来源字段" });
            }
            if (body?.status && !allowedStatus.has(String(body.status))) {
              return sendJson(res, 400, { ok: false, error: "状态值无效" });
            }
            const file = path.join(ctx.dataDir, "asset-overrides.json");
            let parsed: any = { schemaVersion: "0.2.0", updatedAt: null, assets: {} };
            try {
              parsed = JSON.parse(await fs.readFile(file, "utf8"));
            } catch {
              /* 首次写入 */
            }
            parsed.assets = parsed.assets || {};
            const source = body?.source && typeof body.source === "object" ? body.source : {};
            const previous = parsed.assets[assetId] || {};
            parsed.assets[assetId] = {
              ...previous,
              status: body?.status ? String(body.status) : previous.status,
              source: Object.keys(source).length ? { ...(previous.source || {}), ...source } : previous.source,
              note: String(body?.note || previous.note || "").slice(0, 300),
              reason: String(body?.reason || previous.reason || "").slice(0, 300),
              updatedAt: new Date().toISOString(),
            };
            parsed.updatedAt = new Date().toISOString();
            parsed.schemaVersion = "0.2.0";
            await fs.writeFile(file, `${JSON.stringify(parsed, null, 2)}\n`, "utf8");
            return sendJson(res, 200, { ok: true, overrides: parsed.assets });
          }

          if (route === "/library/check" && method === "POST") {
            const library = await loadLibrary(ctx);
            const missing: string[] = [];
            for (const entry of library.entries) {
              const abs = safeResolve(ctx.assetsRoot, String(entry.relPath || ""));
              if (!(await pathExists(abs))) missing.push(entry.id);
            }
            return sendJson(res, 200, { ok: true, missing });
          }

          return sendJson(res, 404, { ok: false, error: `未知接口 ${method} ${route}` });
        } catch (error: any) {
          return sendJson(res, 400, { ok: false, error: String(error?.message || error) });
        }
      });
    },
  };
}
