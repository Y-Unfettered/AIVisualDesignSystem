// AI署名: 豆包 | 2026-12-02 | 参数默认值、类型校验与 schema 版本迁移
import type { AssetManifest, ParamDef, Variant } from "./types";

export function defaultParams(manifest: AssetManifest): Record<string, unknown> {
  const defaults: Record<string, unknown> = {};
  for (const param of manifest.parameters.params) {
    defaults[param.key] = param.default;
  }
  return { ...defaults, ...(manifest.parameters.defaults || {}) };
}

export function paramMap(manifest: AssetManifest): Map<string, ParamDef> {
  return new Map(manifest.parameters.params.map((param) => [param.key, param]));
}

export interface FieldResult {
  value: unknown;
  error: string | null;
}

/** 按 schema 类型校验并收敛单个值；非法值不写回参数，只在字段上提示 */
export function coerceParam(param: ParamDef, raw: unknown): FieldResult {
  if (!param.editable) return { value: param.default, error: "该字段不允许在画廊修改" };

  switch (param.type) {
    case "number":
    case "range":
    case "duration": {
      const value = typeof raw === "string" && raw.trim() === "" ? NaN : Number(raw);
      if (!Number.isFinite(value)) return { value: param.default, error: "需要一个数字" };
      const min = param.min ?? -Infinity;
      const max = param.max ?? Infinity;
      if (value < min) return { value: param.default, error: `不得小于 ${min}${param.unit || ""}` };
      if (value > max) return { value: param.default, error: `不得大于 ${max}${param.unit || ""}` };
      return { value, error: null };
    }
    case "boolean":
      return { value: Boolean(raw), error: null };
    case "select": {
      const allowed = (param.options || []).map((option) => option.value);
      const value = String(raw);
      if (allowed.length && !allowed.includes(value)) {
        return { value: param.default, error: `只能选择 ${allowed.join(" / ")}` };
      }
      return { value, error: null };
    }
    case "point": {
      const value = raw as { x?: unknown; y?: unknown } | undefined;
      const x = Number(value?.x);
      const y = Number(value?.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return { value: param.default, error: "需要 x、y 两个数字" };
      return { value: { x, y }, error: null };
    }
    case "size": {
      const value = raw as { width?: unknown; height?: unknown } | undefined;
      const width = Number(value?.width);
      const height = Number(value?.height);
      if (!Number.isFinite(width) || !Number.isFinite(height)) {
        return { value: param.default, error: "需要宽、高两个数字" };
      }
      if (width <= 0 || height <= 0) return { value: param.default, error: "宽高必须大于 0" };
      return { value: { width, height }, error: null };
    }
    case "color": {
      const value = String(raw || "").trim();
      if (!/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) && value !== "transparent") {
        return { value: param.default, error: "需要 #rrggbb 形式的颜色值" };
      }
      return { value, error: null };
    }
    case "textarea":
    case "text":
    case "assetRef":
    default: {
      const value = String(raw ?? "");
      if (param.required && value.trim() === "") return { value: param.default, error: "必填字段不能为空" };
      return { value, error: null };
    }
  }
}

export function applyOverrides(
  manifest: AssetManifest,
  overrides: Record<string, unknown>,
): { params: Record<string, unknown>; invalidKeys: string[] } {
  const params = defaultParams(manifest);
  const invalidKeys: string[] = [];
  for (const [key, raw] of Object.entries(overrides || {})) {
    const param = manifest.parameters.params.find((item) => item.key === key);
    if (!param || !param.editable) {
      invalidKeys.push(key);
      continue;
    }
    const result = coerceParam(param, raw);
    if (result.error) invalidKeys.push(key);
    else params[key] = result.value;
  }
  return { params, invalidKeys };
}

export interface MigrationResult {
  overrides: Record<string, unknown>;
  droppedKeys: string[];
  schemaVersionChanged: boolean;
}

/** schema 变化时只提示失效字段，不静默丢值：失效值保留在 droppedKeys 里供用户查看 */
export function migrateVariant(manifest: AssetManifest, variant: Variant): MigrationResult {
  const known = new Set(manifest.parameters.params.map((param) => param.key));
  const overrides: Record<string, unknown> = {};
  const droppedKeys: string[] = [];
  for (const [key, value] of Object.entries(variant.overrides || {})) {
    if (known.has(key)) overrides[key] = value;
    else droppedKeys.push(key);
  }
  return {
    overrides,
    droppedKeys,
    schemaVersionChanged: variant.schemaVersion !== manifest.parameters.version,
  };
}

export function paramsEqual(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) return false;
  }
  return true;
}
