// AI署名: doubao | 2026-12-04 | 风格库数据入口：读 scripts/build-styles.mjs 生成的索引
import type { StyleRecord } from "./types";

let cache: StyleRecord[] | null = null;

/**
 * 风格库是生成物（`data/library/styles.json`），不走本地文件 API，也不需要用户编辑；
 * 用动态 import 让它在进入风格库时才加载，不占首屏。
 */
export async function loadStyles(): Promise<StyleRecord[]> {
  if (cache) return cache;
  const mod = (await import("../../data/library/styles.json")) as unknown as {
    default: { styles?: StyleRecord[] };
  };
  cache = mod.default?.styles ?? [];
  return cache;
}
