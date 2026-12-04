// AI署名: 豆包 | 2026-12-02 | 定义资产 manifest、参数 schema 与变体类型
// AI署名: WorkBuddy | 2026-12-02 | Finder 升级为组件后移除临时 demo 资产类型
// AI署名: WorkBuddy | 2026-12-04 | 移除第三方受限状态，统一为项目自有 / 草稿 / 已验收
// AI署名: doubao | 2026-12-04 | 删掉「场景 / 组合」记录类型，改为风格库的 StyleRecord
export type AssetType = "component" | "motion" | "image" | "video" | "audio";

export type AssetStatus = "internal" | "draft" | "approved";

export type ParamType =
  | "text"
  | "textarea"
  | "number"
  | "range"
  | "select"
  | "boolean"
  | "color"
  | "assetRef"
  | "point"
  | "size"
  | "duration";

export interface ParamOption {
  label: string;
  value: string;
}

export interface ParamDef {
  key: string;
  label: string;
  type: ParamType;
  default: unknown;
  description?: string;
  group: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: ParamOption[];
  editable: boolean;
  required?: boolean;
  constraints?: string;
  example?: unknown;
}

export interface LicenseInfo {
  status: "self" | "verified" | "restricted" | "unclear";
  label: string;
  path?: string;
  url?: string;
  note?: string;
}

export interface SourceInfo {
  project?: string;
  url?: string;
  version?: string;
  path?: string;
  /** 站点名（与 project 一致，供分层展示） */
  site?: string;
  /** 该动效在来源站点里的原名，如 Infinite Moving Cards */
  originalName?: string;
  /** 精确页面链接（已 HTTP 校验）；上游改版失效时保留旧值并标未校验 */
  pageUrl?: string;
  /** 第三方 registry slug 与 registry JSON */
  registry?: string;
  registryUrl?: string;
  /** GitHub 类来源的具体文件路径 */
  repoFile?: string;
  /** 链接最近一次核对日期 */
  checkedAt?: string;
  /** 该条来源信息是否通过校验 */
  verified?: boolean;
  note?: string;
}

export interface TimelineStep {
  key: string;
  label: string;
  description?: string;
  defaultDurationMs?: number;
}

export interface TimelineInfo {
  kind: string;
  description?: string;
  steps?: TimelineStep[];
}

export interface StateInfo {
  key: string;
  label: string;
  description?: string;
}

export interface ImageTechnical {
  fileName?: string;
  ext?: string;
  mime?: string;
  width?: number | null;
  height?: number | null;
  ratio?: number | null;
  bytes?: number;
  hash?: string;
  modifiedAt?: string;
  importedAt?: string;
}

export interface AssetManifest {
  id: string;
  name: string;
  type: AssetType;
  group?: string;
  description: string;
  tags: string[];
  status: AssetStatus;
  preview?: { kind: string; aspect?: string; stage?: string };
  implementation?: { kind: string; path: string; entry?: string };
  documentation?: { path?: string; title?: string; thirdParty?: boolean };
  parameters: { version: string; params: ParamDef[]; defaults?: Record<string, unknown> };
  states?: StateInfo[];
  timeline?: TimelineInfo;
  dependencies?: string[];
  license?: LicenseInfo;
  source?: SourceInfo;
  restrictions?: string[];
  knownIssues?: string[];
  variantsDir?: string;
  /** 第三方动效 registry 的 legacy id；进入 MotionStage 时使用 */
  legacyId?: string;
  /** 是否使用了 data/asset-overrides.json 的自定义状态 / 来源标记 */
  assetMarked?: boolean;
  /** 素材库专用 */
  relPath?: string;
  technical?: ImageTechnical;
  category?: string;
  generator?: string;
  prompt?: string;
  usage?: string;
  notes?: string;
  missing?: boolean;
  /** 画面标注：AI 读这段文字就能知道图里是什么，不必再看图 */
  visual?: {
    summary: string;
    keywords: string[];
    usage?: string;
    textInImage?: string;
    by?: string;
    updatedAt?: string;
  };
  /** 缩略图 / 源文件等衍生条目，正式使用时应取对应正式素材 */
  derived?: { kind: "thumb" | "raw" };
}

export interface Variant {
  id: string;
  assetId: string;
  name: string;
  overrides: Record<string, unknown>;
  schemaVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetEntry {
  manifest: AssetManifest;
  variantCount: number;
}

/**
 * 风格库条目：由 `scripts/build-styles.mjs` 从 `01-Design-Systems/<slug>/TOKENS.json` 归一生成。
 * 它是「给模型的一层约束」，不是成品画面——组件与动效按需再调。
 */
export interface StyleRecord {
  id: string;
  /** 磁盘目录名，如 macOS-Style */
  slug: string;
  name: string;
  label: string;
  status: AssetStatus;
  version: string;
  updated: string;
  definition: string;
  keywords: string[];
  usage: string;
  avoid: string;
  note: string;
  /** 已验证过的「组件 + 动效 + 参数」搭配，作为风格卡的参考行 */
  verifiedCombos: Array<{ name?: string; detail?: string }>;
  source: { reference?: string; license?: string; usage?: string };
  palette: Array<{ key: string; hex: string }>;
  typography: {
    family: string[];
    sizes: Array<{ key: string; px: number }>;
    weights: Array<{ key: string; weight: number }>;
    lineHeight: number | null;
    rule: string;
  };
  shape: Array<{ key: string; px: number }>;
  shadow: Array<{ key: string; value: string; use: string; derived: boolean }>;
  motion: {
    durations: Array<{ key: string; ms: number }>;
    easings: Array<{ key: string; value: string }>;
    distance: string;
    rule: string;
    fps: number | null;
    holdPattern: number[] | null;
  };
  spacing: number[];
  /** 视频类风格的舞台 / 机位 / 渲染参数，可能为空 */
  stage: { width?: number; height?: number; fov?: number; safeMargin?: number } | null;
  camera: { type?: string; distRange?: number[]; elevRange?: number[]; azimRange?: number[]; rule?: string } | null;
  render: Record<string, unknown> | null;
  fonts: Array<{ family: string; license: string; commercial: string; bundled: boolean; source: string }>;
  docs: Array<{ label: string; path: string }>;
  /** TOKENS.css 原文，供「复制 CSS 变量」直接使用 */
  css: string;
}

export interface StyleLibrary {
  schemaVersion: string;
  generatedBy: string;
  source: string;
  updatedAt: string;
  styles: StyleRecord[];
}

export const STATUS_LABEL: Record<AssetStatus, string> = {
  internal: "项目自有",
  draft: "草稿",
  approved: "已验收",
};
