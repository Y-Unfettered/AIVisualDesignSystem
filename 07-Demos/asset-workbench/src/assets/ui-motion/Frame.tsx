// AI署名: 豆包 | 2026-12-03 | UI 动效样张舞台：统一 1920×1080 内的浏览框、标题与页脚
import type { ReactNode } from "react";

export type UiMotionParams = Record<string, unknown>;

export interface UiMotionComponentProps {
  params: UiMotionParams;
  playToken?: number;
  playing?: boolean;
  speed?: number;
}

interface FrameProps {
  id: string;
  category: string;
  title: string;
  en: string;
  hint?: string;
  note?: string;
  children: ReactNode;
  flush?: boolean;
  plain?: boolean;
  className?: string;
}

export function Frame({ id, category, title, en, hint, note, children, flush, plain, className }: FrameProps) {
  return (
    <div className="uim-stage dark">
      <header className="uim-head">
        <div>
          <span className="uim-eyebrow">UI Motion · {category}</span>
          <h2 className="uim-title">
            {title}
            <small>{en}</small>
          </h2>
        </div>
        <span className="uim-id">{id}</span>
      </header>

      <div className={`uim-panel${plain ? " uim-panel--plain" : ""}${className ? ` ${className}` : ""}`}>
        <div className={`uim-panel-inner${flush ? " uim-panel-inner--flush" : ""}`}>{children}</div>
        {note ? <span className="uim-note">{note}</span> : null}
      </div>

      <footer className="uim-foot">
        <span>{hint || "参数在右侧检查器调整，改文案与颜色会立即重排"}</span>
        <code>{id}</code>
      </footer>
    </div>
  );
}

export function text(value: unknown, fallback: string) {
  const result = typeof value === "string" ? value : "";
  return result.trim() ? result : fallback;
}

export function num(value: unknown, fallback: number) {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
}

export function bool(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}
