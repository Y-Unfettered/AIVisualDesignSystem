// AI署名: 豆包 | 2026-12-02 | 定义资产 manifest、参数 schema 与变体类型
// AI署名: WorkBuddy | 2026-12-02 | Finder 升级为组件后移除临时 demo 资产类型
export type AssetType = "component" | "motion" | "image" | "video" | "audio" | "scene";

export type AssetStatus = "third-party" | "internal" | "draft" | "approved";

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
  /** 是否使用了 data/asset-overrides.json 的自定义许可标记 */
  licenseOverridden?: boolean;
  /** 素材库专用 */
  relPath?: string;
  technical?: ImageTechnical;
  category?: string;
  generator?: string;
  prompt?: string;
  usage?: string;
  notes?: string;
  missing?: boolean;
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

export interface SceneRecord {
  id: string;
  name: string;
  description?: string;
  componentId?: string;
  componentVariant?: string;
  componentVariantName?: string;
  motionId?: string;
  motionAssetId?: string;
  motionParams?: Record<string, unknown>;
  imageIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export const STATUS_LABEL: Record<AssetStatus, string> = {
  "third-party": "第三方受限",
  internal: "项目自有",
  draft: "草稿",
  approved: "已验收",
};

export const LICENSE_LABEL: Record<string, string> = {
  self: "自有资产",
  verified: "已核实许可",
  restricted: "受限使用",
  unclear: "许可未核实",
};
