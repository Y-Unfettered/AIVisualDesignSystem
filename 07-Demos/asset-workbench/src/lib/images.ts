// AI署名: 豆包 | 2026-12-02 | 素材条目生成与格式化辅助
import type { AssetManifest, ImageTechnical } from "./types";

export interface ScanCandidate {
  relPath: string;
  fileName: string;
  ext: string;
  mime: string;
  kind: "image" | "video" | "audio" | "file";
  bytes: number;
  width: number | null;
  height: number | null;
  ratio: number | null;
  mtime: string;
  hash: string;
  previewable: boolean;
}

export function formatBytes(bytes?: number | null): string {
  if (!bytes && bytes !== 0) return "未知";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function shortHash(input: string): string {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) | 0;
  }
  return Math.abs(hash).toString(36).slice(0, 6);
}

export function slugId(relPath: string, existing: Set<string>): string {
  const nonAscii = /[^\x20-\x7e]/.test(relPath);
  const base = relPath
    .replace(/\.[a-zA-Z0-9]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  // 服务端只接受 ASCII id；文件名含中文时补短哈希，避免不同中文名归一化后撞车
  const suffix = nonAscii ? `-${shortHash(relPath)}` : "";
  let id = `image.${base || "asset"}${suffix}`;
  let index = 2;
  while (existing.has(id)) {
    id = `image.${base || "asset"}${suffix}-${index}`;
    index += 1;
  }
  existing.add(id);
  return id;
}

export function entryFromCandidate(
  candidate: ScanCandidate,
  existingIds: Set<string>,
  options: { category?: string; tags?: string[] } = {},
): AssetManifest {
  const category = options.category || candidate.relPath.split("/")[0] || "未分类";
  const technical: ImageTechnical = {
    fileName: candidate.fileName,
    ext: candidate.ext,
    mime: candidate.mime,
    width: candidate.width,
    height: candidate.height,
    ratio: candidate.ratio,
    bytes: candidate.bytes,
    hash: candidate.hash,
    modifiedAt: candidate.mtime,
    importedAt: new Date().toISOString(),
  };
  return {
    id: slugId(candidate.relPath, existingIds),
    name: candidate.fileName.replace(/\.[a-zA-Z0-9]+$/, ""),
    type: candidate.kind === "file" ? "image" : candidate.kind,
    group: category,
    category,
    description: `从 08-Assets/personal 登记的本地${candidate.kind === "video" ? "视频" : candidate.kind === "audio" ? "音效" : "图片"}素材。`,
    tags: options.tags?.length ? options.tags : [category],
    status: "draft",
    preview: { kind: "image" },
    parameters: { version: "0.1.0", params: [] },
    relPath: candidate.relPath,
    technical,
    license: { status: "unclear", label: "未核实 · 本地个人素材", note: "对外发布前请确认该文件的来源与使用权。" },
    source: { path: candidate.relPath },
    notes: "",
  };
}

export function technicalSummary(entry: AssetManifest): string {
  const tech = entry.technical || {};
  const size = tech.width && tech.height ? `${tech.width}×${tech.height}` : "尺寸未知";
  return `${(tech.ext || "").toUpperCase()} · ${size} · ${formatBytes(tech.bytes)}`;
}
