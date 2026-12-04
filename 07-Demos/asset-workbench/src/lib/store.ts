// AI署名: doubao | 2026-12-04 | 图片兜底索引改为按需动态加载，首屏不再解析 205 KB 的 JSON 模块
import type { AssetManifest, AssetStatus, SceneRecord, Variant } from "./types";
import type { OverrideMap } from "./assets";

export type StorageMode = "file" | "browser";

let mode: StorageMode = "browser";

const KEY = {
  variants: "aw.variants.v1",
  library: "aw.library.v1",
  scenes: "aw.scenes.v1",
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 配额满或隐私模式下静默失败，界面会用保存结果提示兜底 */
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const text = await response.text();
  let payload: any;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error("本地文件 API 不可用（返回的不是 JSON）");
  }
  if (!response.ok || payload?.ok === false) {
    const error = new Error(payload?.error || `请求失败 ${response.status}`) as Error & { payload?: any };
    error.payload = payload;
    throw error;
  }
  return payload as T;
}

let ready: Promise<StorageMode> | null = null;

export function initStore(): Promise<StorageMode> {
  if (!ready) {
    ready = (async () => {
      try {
        const health = await api<{ ok: boolean }>("/__wb/health");
        mode = health?.ok ? "file" : "browser";
      } catch {
        mode = "browser";
      }
      return mode;
    })();
  }
  return ready;
}

async function ensureReady(): Promise<void> {
  if (!ready) await initStore();
  else await ready;
}

export function getMode(): StorageMode {
  return mode;
}

export const store = {
  async listVariants(assetId: string): Promise<Variant[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ variants: Variant[] }>(`/__wb/variants?assetId=${encodeURIComponent(assetId)}`);
      return data.variants || [];
    }
    const all = readLocal<Record<string, Variant[]>>(KEY.variants, {});
    return all[assetId] || [];
  },

  async saveVariant(variant: Variant): Promise<Variant[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ variant: Variant }>("/__wb/variants/save", {
        method: "POST",
        body: JSON.stringify({ variant }),
      });
      return this.listVariants(data.variant.assetId);
    }
    const all = readLocal<Record<string, Variant[]>>(KEY.variants, {});
    const list = all[variant.assetId] || [];
    const index = list.findIndex((item) => item.id === variant.id);
    if (index >= 0) list[index] = variant;
    else list.push(variant);
    all[variant.assetId] = list;
    writeLocal(KEY.variants, all);
    return list;
  },

  async deleteVariant(assetId: string, id: string): Promise<Variant[]> {
    await ensureReady();
    if (mode === "file") {
      await api("/__wb/variants/delete", { method: "POST", body: JSON.stringify({ assetId, id }) });
      return this.listVariants(assetId);
    }
    const all = readLocal<Record<string, Variant[]>>(KEY.variants, {});
    all[assetId] = (all[assetId] || []).filter((item) => item.id !== id);
    writeLocal(KEY.variants, all);
    return all[assetId];
  },

  async countVariants(): Promise<Record<string, number>> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ counts: Record<string, number> }>("/__wb/variants/summary");
      return data.counts || {};
    }
    const all = readLocal<Record<string, Variant[]>>(KEY.variants, {});
    const counts: Record<string, number> = {};
    for (const [assetId, list] of Object.entries(all)) counts[assetId] = list.length;
    return counts;
  },

  async loadLibrary(): Promise<AssetManifest[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ library: { entries: AssetManifest[] } }>("/__wb/library");
      return data.library.entries || [];
    }
    const stored = readLocal<AssetManifest[] | null>(KEY.library, null);
    if (stored) return stored;
    // 内置兜底索引 205 KB（dev 下会膨胀成约 756 KB 的 JS 模块），只在没有本地文件 API 时才需要
    const fallback = (await import("../../data/library/images.json")).default as { entries?: AssetManifest[] };
    return fallback?.entries || [];
  },

  async saveImage(entry: AssetManifest): Promise<AssetManifest[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ library: { entries: AssetManifest[] } }>("/__wb/library/save", {
        method: "POST",
        body: JSON.stringify({ entry }),
      });
      return data.library.entries || [];
    }
    const list = await this.loadLibrary();
    const index = list.findIndex((item) => item.id === entry.id);
    if (index >= 0) list[index] = entry;
    else list.push(entry);
    writeLocal(KEY.library, list);
    return list;
  },

  async removeImage(id: string): Promise<AssetManifest[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ library: { entries: AssetManifest[] } }>("/__wb/library/remove", {
        method: "POST",
        body: JSON.stringify({ id }),
      });
      return data.library.entries || [];
    }
    const list = (await this.loadLibrary()).filter((item) => item.id !== id);
    writeLocal(KEY.library, list);
    return list;
  },

  async scanLibrary(dir = ""): Promise<Array<Record<string, unknown>>> {
    await ensureReady();
    if (mode !== "file") throw new Error("目录扫描需要本地开发模式（npm run dev）");
    const data = await api<{ entries: Array<Record<string, unknown>> }>("/__wb/library/scan", {
      method: "POST",
      body: JSON.stringify({ dir }),
    });
    return data.entries || [];
  },

  async inspectFile(pathValue: string): Promise<Record<string, unknown>> {
    await ensureReady();
    if (mode !== "file") throw new Error("文件检查需要本地开发模式（npm run dev）");
    const data = await api<{ entry: Record<string, unknown> }>("/__wb/library/inspect", {
      method: "POST",
      body: JSON.stringify({ path: pathValue }),
    });
    return data.entry;
  },

  async importFile(options: {
    sourcePath: string;
    category?: string;
    fileName?: string;
    force?: boolean;
  }): Promise<{ entry: Record<string, unknown>; copied: boolean }> {
    await ensureReady();
    if (mode !== "file") throw new Error("文件导入需要本地开发模式（npm run dev）");
    const data = await api<{ entry: Record<string, unknown>; copied: boolean }>("/__wb/library/import", {
      method: "POST",
      body: JSON.stringify(options),
    });
    return { entry: data.entry, copied: data.copied };
  },

  async uploadImage(
    file: File,
    options: { category?: string; force?: boolean; relativeDir?: string } = {},
  ): Promise<{ entry: Record<string, unknown>; copied: boolean }> {
    await ensureReady();
    if (mode !== "file") throw new Error("文件上传需要本地开发模式（npm run dev）");
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("读取本地文件失败"));
      reader.readAsDataURL(file);
    });
    const data = await api<{ entry: Record<string, unknown>; copied: boolean }>("/__wb/library/upload", {
      method: "POST",
      body: JSON.stringify({
        fileName: file.name,
        category: options.category || "imported",
        relativeDir: options.relativeDir || "",
        force: options.force === true,
        dataBase64,
      }),
    });
    return { entry: data.entry, copied: data.copied };
  },

  async loadAssetOverrides(): Promise<OverrideMap> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ overrides: OverrideMap }>("/__wb/asset-overrides");
      return data.overrides || {};
    }
    return readLocal<OverrideMap>("aw.assetOverrides.v1", {});
  },

  async saveAssetOverride(
    assetId: string,
    payload: { status?: AssetStatus; source?: Record<string, string>; note?: string; reason?: string },
  ): Promise<OverrideMap> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ overrides: OverrideMap }>("/__wb/asset-overrides/save", {
        method: "POST",
        body: JSON.stringify({ assetId, ...payload }),
      });
      return data.overrides || {};
    }
    const all = readLocal<OverrideMap>("aw.assetOverrides.v1", {});
    const previous = all[assetId] || {};
    all[assetId] = {
      ...previous,
      status: payload.status ?? previous.status,
      source: payload.source ? { ...(previous.source || {}), ...payload.source } : previous.source,
      note: payload.note ?? previous.note,
      reason: payload.reason ?? previous.reason,
      updatedAt: new Date().toISOString(),
    };
    writeLocal("aw.assetOverrides.v1", all);
    return all;
  },

  async checkMissing(): Promise<string[]> {
    await ensureReady();
    if (mode !== "file") return [];
    const data = await api<{ missing: string[] }>("/__wb/library/check", { method: "POST", body: "{}" });
    return data.missing || [];
  },

  async loadScenes(): Promise<SceneRecord[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ scenes: SceneRecord[] }>("/__wb/scenes");
      return data.scenes || [];
    }
    return readLocal<SceneRecord[]>(KEY.scenes, []);
  },

  async saveScenes(scenes: SceneRecord[]): Promise<SceneRecord[]> {
    await ensureReady();
    if (mode === "file") {
      const data = await api<{ scenes: SceneRecord[] }>("/__wb/scenes", {
        method: "POST",
        body: JSON.stringify({ scenes }),
      });
      return data.scenes || [];
    }
    writeLocal(KEY.scenes, scenes);
    return scenes;
  },
};

export function assetFileUrl(relPath: string): string {
  return `/__wb/file?path=${encodeURIComponent(relPath)}`;
}

export function modeLabel(value: StorageMode): string {
  return value === "file" ? "本地文件持久化" : "浏览器存储（重启本机浏览器后仍在，换浏览器丢失）";
}

