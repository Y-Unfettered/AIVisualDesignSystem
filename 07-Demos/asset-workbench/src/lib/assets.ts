// AI署名: 豆包 | 2026-12-02 | 汇总 manifest 与素材条目，生成统一资产列表
// AI署名: WorkBuddy | 2026-12-04 | 覆盖记录改为状态与来源标记，移除许可 / 限制字段
import type { AssetManifest, AssetStatus, AssetType, SourceInfo } from "./types";
import overrideSeed from "../../data/asset-overrides.json";

export interface AssetOverride {
  status?: AssetStatus;
  source?: Partial<SourceInfo>;
  note?: string;
  reason?: string;
  updatedAt?: string;
}

export type OverrideMap = Record<string, AssetOverride>;

const modules = import.meta.glob("../../data/manifests/**/*.json", { eager: true }) as Record<
  string,
  { default: AssetManifest }
>;

export const MANIFESTS: AssetManifest[] = Object.values(modules)
  .map((module) => module.default)
  .filter((item) => item && item.id);

export const SEEDED_OVERRIDES: OverrideMap = (overrideSeed as { assets?: OverrideMap }).assets || {};

export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  component: "组件",
  motion: "动效",
  image: "图片",
  video: "视频",
  audio: "音效",
  scene: "场景",
};

export function applyAssetOverride(asset: AssetManifest, override?: AssetOverride): AssetManifest {
  if (!override) return asset;
  return {
    ...asset,
    status: override.status ?? asset.status,
    source: override.source ? { ...(asset.source || {}), ...override.source } : asset.source,
    assetMarked: true,
  };
}

export function mergeAssets(images: AssetManifest[], overrides: OverrideMap = SEEDED_OVERRIDES): AssetManifest[] {
  const list = [...MANIFESTS, ...images].map((asset) => applyAssetOverride(asset, overrides[asset.id]));
  return list.sort((a, b) => {
    if (a.type !== b.type) {
      const order: Record<string, number> = { component: 0, motion: 1, image: 2, video: 3, audio: 4 };
      return (order[a.type] ?? 9) - (order[b.type] ?? 9);
    }
    if ((a.group || "") !== (b.group || "")) return (a.group || "").localeCompare(b.group || "");
    return a.name.localeCompare(b.name);
  });
}

export function allTags(list: AssetManifest[]): string[] {
  const tags = new Set<string>();
  for (const asset of list) for (const tag of asset.tags || []) tags.add(tag);
  return Array.from(tags).sort((a, b) => a.localeCompare(b));
}

export function searchAssets(
  list: AssetManifest[],
  options: { query: string; type: AssetType | "all"; tag: string; status: string },
): AssetManifest[] {
  const query = options.query.trim().toLowerCase();
  return list.filter((asset) => {
    if (options.type !== "all" && asset.type !== options.type) return false;
    if (options.tag && !(asset.tags || []).includes(options.tag)) return false;
    if (options.status && asset.status !== options.status) return false;
    if (!query) return true;
    return `${asset.name} ${asset.description} ${(asset.tags || []).join(" ")} ${asset.group || ""}`
      .toLowerCase()
      .includes(query);
  });
}
