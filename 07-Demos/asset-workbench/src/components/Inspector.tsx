// AI署名: 豆包 | 2026-12-02 | 参数检查器：按 schema 分组生成控件并显示字段级错误
import React, { useMemo } from "react";
import type { AssetManifest, ParamDef } from "../lib/types";

interface Props {
  manifest: AssetManifest;
  params: Record<string, unknown>;
  errors: Record<string, string>;
  onChange: (key: string, raw: unknown) => void;
  onRestore: () => void;
}

function groupParams(manifest: AssetManifest) {
  const order: string[] = [];
  const map = new Map<string, ParamDef[]>();
  for (const param of manifest.parameters.params) {
    if (!map.has(param.group)) {
      map.set(param.group, []);
      order.push(param.group);
    }
    map.get(param.group)!.push(param);
  }
  return order.map((group) => ({ group, params: map.get(group)! }));
}

function Field({ param, value, error, onChange }: { param: ParamDef; value: unknown; error?: string; onChange: (raw: unknown) => void }) {
  const common = `aw-field-input${error ? " is-invalid" : ""}`;
  const hint = param.constraints || (param.min !== undefined ? `${param.min}–${param.max}${param.unit ? ` ${param.unit}` : ""}` : "");

  const wrap = (control: React.ReactNode) => (
    <div className="aw-field" key={param.key} title={param.description}>
      <div className="aw-field-head">
        <label htmlFor={`field-${param.key}`}>{param.label}</label>
        {param.unit ? <span className="aw-field-unit">{param.unit}</span> : null}
      </div>
      {control}
      {error ? <p className="aw-field-error">{error}</p> : hint ? <p className="aw-field-hint">{hint}</p> : null}
    </div>
  );

  switch (param.type) {
    case "textarea":
      return wrap(
        <textarea
          id={`field-${param.key}`}
          className={`${common} aw-field-textarea`}
          value={String(value ?? "")}
          rows={4}
          onChange={(event) => onChange(event.target.value)}
        />,
      );
    case "boolean":
      return wrap(
        <label className="aw-switch" htmlFor={`field-${param.key}`}>
          <input
            id={`field-${param.key}`}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.target.checked)}
          />
          <span className="aw-switch-track" aria-hidden="true" />
          <span className="aw-switch-text">{Boolean(value) ? "开启" : "关闭"}</span>
        </label>,
      );
    case "select":
      return wrap(
        <select
          id={`field-${param.key}`}
          className={common}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        >
          {(param.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>,
      );
    case "range":
      return wrap(
        <div className="aw-range-row">
          <input
            id={`field-${param.key}`}
            className={common}
            type="range"
            min={param.min}
            max={param.max}
            step={param.step}
            value={Number(value ?? param.min)}
            onChange={(event) => onChange(event.target.value)}
          />
          <input
            className={`${common} aw-range-number`}
            type="number"
            min={param.min}
            max={param.max}
            step={param.step}
            value={Number(value ?? 0)}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>,
      );
    case "color":
      return wrap(
        <div className="aw-color-row">
          <input
            id={`field-${param.key}`}
            type="color"
            className="aw-color-swatch"
            value={/^#[0-9a-f]{6}$/i.test(String(value)) ? String(value) : "#087cff"}
            onChange={(event) => onChange(event.target.value)}
          />
          <input
            className={common}
            type="text"
            value={String(value ?? "")}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>,
      );
    case "number":
    case "duration":
      return wrap(
        <div className="aw-number-row">
          <input
            id={`field-${param.key}`}
            className={common}
            type="number"
            min={param.min}
            max={param.max}
            step={param.step ?? 1}
            value={Number(value ?? 0)}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>,
      );
    case "point": {
      const point = (value || { x: 0, y: 0 }) as { x?: number; y?: number };
      return wrap(
        <div className="aw-vector-row">
          <label>
            X
            <input
              className={common}
              type="number"
              value={Number(point.x ?? 0)}
              onChange={(event) => onChange({ x: Number(event.target.value), y: Number(point.y ?? 0) })}
            />
          </label>
          <label>
            Y
            <input
              className={common}
              type="number"
              value={Number(point.y ?? 0)}
              onChange={(event) => onChange({ x: Number(point.x ?? 0), y: Number(event.target.value) })}
            />
          </label>
        </div>,
      );
    }
    case "size": {
      const size = (value || { width: 0, height: 0 }) as { width?: number; height?: number };
      return wrap(
        <div className="aw-vector-row">
          <label>
            宽
            <input
              className={common}
              type="number"
              value={Number(size.width ?? 0)}
              onChange={(event) => onChange({ width: Number(event.target.value), height: Number(size.height ?? 0) })}
            />
          </label>
          <label>
            高
            <input
              className={common}
              type="number"
              value={Number(size.height ?? 0)}
              onChange={(event) => onChange({ width: Number(size.width ?? 0), height: Number(event.target.value) })}
            />
          </label>
        </div>,
      );
    }
    default:
      return wrap(
        <input
          id={`field-${param.key}`}
          className={common}
          type="text"
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />,
      );
  }
}

export function Inspector({ manifest, params, errors, onChange, onRestore }: Props) {
  const groups = useMemo(() => groupParams(manifest), [manifest]);
  const editableCount = manifest.parameters.params.filter((param) => param.editable).length;

  return (
    <aside className="aw-inspector" aria-label="参数检查器">
      <header className="aw-inspector-head">
        <div>
          <h2>参数检查器</h2>
          <p>
            共 {manifest.parameters.params.length} 项，可编辑 {editableCount} 项 · schema v{manifest.parameters.version}
          </p>
        </div>
        <button type="button" className="aw-btn aw-btn-ghost" onClick={onRestore}>
          恢复默认
        </button>
      </header>
      <div className="aw-inspector-body">
        {groups.map((group) => (
          <details key={group.group} open className="aw-param-group">
            <summary>
              {group.group}
              <span>{group.params.length}</span>
            </summary>
            <div className="aw-param-fields">
              {group.params.map((param) => (
                <Field
                  key={param.key}
                  param={param}
                  value={params[param.key]}
                  error={errors[param.key]}
                  onChange={(raw) => onChange(param.key, raw)}
                />
              ))}
            </div>
          </details>
        ))}
        {manifest.parameters.params.length === 0 ? <p className="aw-empty">该资产没有声明可调参数。</p> : null}
      </div>
    </aside>
  );
}
