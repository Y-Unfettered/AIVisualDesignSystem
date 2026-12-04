// AI署名: doubao | 2026-12-04 | 提示词复制：卡片浮层与抽屉底栏共用同一套复制逻辑
import React, { useEffect, useRef, useState } from "react";
import { buildVideoPrompt, buildWebPrompt, copyText } from "../lib/prompt";
import type { AssetManifest } from "../lib/types";

type Kind = "web" | "video";

/** 复制状态：1.8 s 后自动回退，避免按钮一直停在「已复制」 */
export function usePromptCopy(asset: AssetManifest) {
  const [copied, setCopied] = useState<Kind | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async (kind: Kind) => {
    const ok = await copyText(kind === "web" ? buildWebPrompt(asset) : buildVideoPrompt(asset));
    if (timer.current) window.clearTimeout(timer.current);
    setCopied(ok ? kind : null);
    timer.current = window.setTimeout(() => setCopied(null), 1800);
    return ok;
  };

  return { copied, copy };
}

interface ButtonsProps {
  asset: AssetManifest;
  copied: Kind | null;
  onCopy: (kind: Kind) => void;
  compact?: boolean;
}

/** 两个复制按钮本体，抽屉底栏直接用 */
export function PromptButtons({ asset, copied, onCopy, compact }: ButtonsProps) {
  return (
    <div className={`aw-prompt-actions${compact ? " is-compact" : ""}`}>
      <button
        type="button"
        className="aw-btn aw-btn-primary"
        title="复制给编码 AI 的网页复刻提示词"
        onClick={() => onCopy("web")}
      >
        {copied === "web" ? "已复制网页 Prompt" : "复制网页 Prompt"}
      </button>
      <button
        type="button"
        className="aw-btn aw-btn-ghost"
        title="复制给视频模型的画面提示词"
        onClick={() => onCopy("video")}
      >
        {copied === "video" ? "已复制视频 Prompt" : "复制视频 Prompt"}
      </button>
    </div>
  );
}

interface MenuProps {
  asset: AssetManifest;
}

/**
 * 卡片上的 Prompt 入口：卡片 `overflow:hidden`，浮层只能贴在卡片内部的右下方展开。
 */
export function PromptMenu({ asset }: MenuProps) {
  const [open, setOpen] = useState(false);
  const { copied, copy } = usePromptCopy(asset);
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = async (kind: Kind) => {
    const ok = await copy(kind);
    if (ok) window.setTimeout(() => setOpen(false), 900);
  };

  return (
    <div className="aw-prompt-menu" ref={root}>
      <button
        type="button"
        className={`aw-btn aw-btn-ghost aw-btn-prompt${open ? " is-open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="复制 AI 提示词"
        onClick={() => setOpen((value) => !value)}
      >
        Prompt
        <span className="aw-btn-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open ? (
        <div className="aw-prompt-pop" role="menu" aria-label={`${asset.name} 提示词`}>
          <button type="button" role="menuitem" onClick={() => pick("web")}>
            <strong>{copied === "web" ? "已复制网页 Prompt" : "网页复刻 Prompt"}</strong>
            <span>给编码 AI，直接落成组件</span>
          </button>
          <button type="button" role="menuitem" onClick={() => pick("video")}>
            <strong>{copied === "video" ? "已复制视频 Prompt" : "视频画面 Prompt"}</strong>
            <span>给视频模型，还原这个画面</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
