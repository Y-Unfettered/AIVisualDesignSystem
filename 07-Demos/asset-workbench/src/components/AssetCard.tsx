// AI署名: 豆包 | 2026-12-02 | 资产卡片：缩略预览、许可与变体标识、详情与画廊入口
// AI署名: WorkBuddy | 2026-12-02 | 预览按组件注册表渲染；移除临时 demo 分支
// AI署名: doubao | 2026-12-04 | 操作区增加 Prompt 入口，与详情、开发画廊并排
import React, { useEffect, useRef, useState } from "react";
import { MotionStage } from "./MotionStage";
import { PromptMenu } from "./PromptActions";
import { assetFileUrl } from "../lib/store";
import { resolveComponent } from "../lib/componentRegistry";
import { defaultParams } from "../lib/params";
import { ASSET_TYPE_LABEL } from "../lib/assets";
import { STATUS_LABEL, type AssetManifest } from "../lib/types";

interface Props {
  asset: AssetManifest;
  variantCount: number;
  onOpenDetail: (asset: AssetManifest) => void;
  onOpenGallery: (asset: AssetManifest) => void;
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setActive(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.4));
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, active };
}

function usePageVisible() {
  const [visible, setVisible] = useState(() => document.visibilityState !== "hidden");
  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return visible;
}

function Preview({ asset }: { asset: AssetManifest }) {
  const { ref, active } = useInView<HTMLDivElement>();
  const pageVisible = usePageVisible();

  if (asset.type === "image" || asset.type === "video" || asset.type === "audio") {
    const rel = asset.relPath || "";
    if (!rel) return <div className="aw-preview-empty">未登记文件路径</div>;
    if (asset.missing) {
      return (
        <div className="aw-preview-missing" role="alert">
          <strong>文件缺失</strong>
          <span>{rel}</span>
        </div>
      );
    }
    if (asset.type !== "image") {
      return (
        <div className="aw-preview-empty">
          <span>{asset.type === "video" ? "视频" : "音效"}素材</span>
          <code>{rel}</code>
        </div>
      );
    }
    return (
      <img
        src={assetFileUrl(rel)}
        alt={asset.name}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.style.display = "none";
          event.currentTarget.parentElement?.classList.add("is-broken");
        }}
      />
    );
  }

  if (asset.type === "component") {
    const params = { ...defaultParams(asset), reduceMotion: "on" };
    const { Component } = resolveComponent(asset);
    return (
      <div className="aw-preview-dialog">
        <div className="aw-preview-dialog-scale">
          <Component params={params} />
        </div>
      </div>
    );
  }

  return (
    <div className="aw-preview-motion" ref={ref}>
      {active && pageVisible ? (
        <MotionStage
          legacyId={(asset as AssetManifest & { legacyId?: string }).legacyId || ""}
          params={{}}
          playToken={0}
          playing
          fit="contain"
        />
      ) : (
        <div className="aw-preview-empty">进入视口后播放 · 离开即卸载</div>
      )}
    </div>
  );
}

export function AssetCard({ asset, variantCount, onOpenDetail, onOpenGallery }: Props) {
  const canOpenGallery = asset.type === "component" || asset.type === "motion";

  return (
    <article className="aw-card">
      <div className={`aw-card-preview is-${asset.type}${asset.type === "component" ? " is-component" : ""}`} role="img" aria-label={`${asset.name} 预览`}>
        <Preview asset={asset} />
        <div className="aw-card-badges">
          <span className={`aw-chip aw-chip-status is-${asset.status}`}>{STATUS_LABEL[asset.status] || asset.status}</span>
          {variantCount > 0 ? <span className="aw-chip aw-chip-variant">{variantCount} 个变体</span> : null}
        </div>
      </div>
      <div className="aw-card-body">
        <div className="aw-card-title">
          <h3>{asset.name}</h3>
          <span className="aw-type">{ASSET_TYPE_LABEL[asset.type] || asset.type}</span>
        </div>
        <p className="aw-card-desc">{asset.description}</p>
        <div className="aw-card-tags">
          {(asset.tags || []).slice(0, 4).map((tag) => (
            <span key={tag} className="aw-tag">
              {tag}
            </span>
          ))}
        </div>
        <div className="aw-card-meta">
          {asset.source?.project ? <span className="aw-meta-path">来源：{asset.source.project}</span> : null}
          {asset.implementation?.path ? <span className="aw-meta-path">本地实现</span> : null}
        </div>
        <div className="aw-card-actions">
          <button type="button" className="aw-btn aw-btn-ghost" onClick={() => onOpenDetail(asset)}>
            详情
          </button>
          {canOpenGallery ? (
            <button type="button" className="aw-btn aw-btn-primary" onClick={() => onOpenGallery(asset)}>
              开发画廊
            </button>
          ) : null}
          <PromptMenu asset={asset} />
        </div>
      </div>
    </article>
  );
}
