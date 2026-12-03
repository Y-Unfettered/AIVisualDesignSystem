// AI署名: 豆包 | 2026-12-02 | 开发画廊：画布、参数检查器、时间线与变体保存
// AI署名: WorkBuddy | 2026-12-02 | 通过组件注册表渲染不同组件，支持 Finder 文件窗口
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { resolveComponent } from "../lib/componentRegistry";
import type { ComponentController } from "../lib/componentTypes";
import { MotionStage } from "./MotionStage";
import { Inspector } from "./Inspector";
import { applyOverrides, coerceParam, defaultParams, migrateVariant, paramsEqual } from "../lib/params";
import { store, type StorageMode } from "../lib/store";
import { ASSET_TYPE_LABEL } from "../lib/assets";
import { STATUS_LABEL, type AssetManifest, type Variant } from "../lib/types";

interface Props {
  asset: AssetManifest;
  storageMode: StorageMode;
  onBack: () => void;
  onToast: (message: string) => void;
  onVariantsChanged: (assetId: string, count: number) => void;
}

type Viewport = "desktop" | "narrow";
type SaveMode = "new" | "copy" | "rename" | null;

function diffFromDefaults(manifest: AssetManifest, params: Record<string, unknown>) {
  const defaults = defaultParams(manifest);
  const overrides: Record<string, unknown> = {};
  for (const param of manifest.parameters.params) {
    if (!paramsEqual({ value: params[param.key] }, { value: defaults[param.key] })) {
      overrides[param.key] = params[param.key];
    }
  }
  return overrides;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`;
}

export function Gallery({ asset, storageMode, onBack, onToast, onVariantsChanged }: Props) {
  const { Component: PreviewComponent, buildPlan } = useMemo(() => resolveComponent(asset), [asset]);
  const defaults = useMemo(() => defaultParams(asset), [asset]);
  const [params, setParams] = useState<Record<string, unknown>>(() => defaultParams(asset));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [variants, setVariants] = useState<Variant[]>([]);
  const [currentVariantId, setCurrentVariantId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [showGuides, setShowGuides] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [playToken, setPlayToken] = useState(0);
  const [tick, setTick] = useState({ time: 0, total: 0, playing: true, phase: "enter" });
  const [saveMode, setSaveMode] = useState<SaveMode>(null);
  const [saveName, setSaveName] = useState("");
  const [migrationNotice, setMigrationNotice] = useState<{ dropped: string[]; schemaChanged: boolean } | null>(null);
  const [compare, setCompare] = useState(false);

  const controllerRef = useRef<ComponentController | null>(null);
  const artboardRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(1);
  const isComponent = asset.type === "component";
  const isMotion = asset.type === "motion";
  const legacyId: string = (asset as AssetManifest & { legacyId?: string }).legacyId || "";

  const plan = useMemo(() => (isComponent ? buildPlan(params) : null), [isComponent, buildPlan, params]);

  useLayoutEffect(() => {
    if (!isComponent) return;
    const element = artboardRef.current;
    if (!element) return;
    const update = () => {
      const boxW = element.clientWidth;
      const boxH = element.clientHeight;
      const dialogW = Number(params.width ?? 380);
      const dialogH = Number(params.height ?? 520);
      const scale = Math.min(1, (boxW - 56) / dialogW, (boxH - 96) / dialogH);
      setFitScale(Number.isFinite(scale) && scale > 0 ? scale : 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isComponent, params.width, params.height]);

  useEffect(() => {
    document.documentElement.classList.add("aw-gallery-open");
    return () => document.documentElement.classList.remove("aw-gallery-open");
  }, []);

  // AI署名: 豆包 | 2026-12-03 | 切换资产时重置参数，避免上一条的文案/颜色串到下一条
  const assetId = asset.id;
  useEffect(() => {
    setParams(defaultParams(asset));
    setErrors({});
    setCurrentVariantId(null);
    setDirty(false);
    setCompare(false);
    setPlayToken((token) => token + 1);
  }, [assetId]);

  useEffect(() => {
    let cancelled = false;
    store
      .listVariants(asset.id)
      .then((list) => {
        if (!cancelled) {
          setVariants(list);
          onVariantsChanged(asset.id, list.length);
        }
      })
      .catch(() => onToast("读取变体失败，已切换到空列表"));
    return () => {
      cancelled = true;
    };
  }, [asset.id]);

  const currentVariant = variants.find((variant) => variant.id === currentVariantId) || null;
  const baseValues = currentVariant ? applyOverrides(asset, currentVariant.overrides).params : defaults;
  const unsaved = dirty || (currentVariant ? !paramsEqual(params, baseValues) : !paramsEqual(params, defaults));

  const applyChange = useCallback(
    (key: string, raw: unknown, options?: { restart?: boolean }) => {
      const param = asset.parameters.params.find((item) => item.key === key);
      if (!param) return;
      const result = coerceParam(param, raw);
      if (result.error) {
        setErrors((prev) => ({ ...prev, [key]: result.error as string }));
        return;
      }
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setParams((prev) => ({ ...prev, [key]: result.value }));
      setDirty(true);
      if (options?.restart !== false) {
        setPlayToken((token) => token + 1);
        setPlaying(true);
      }
    },
    [asset],
  );

  const restoreDefault = () => {
    setParams({ ...defaults });
    setErrors({});
    setCurrentVariantId(null);
    setDirty(false);
    setPlayToken((token) => token + 1);
  };

  const openSave = (mode: SaveMode) => {
    setSaveMode(mode);
    setSaveName(mode === "rename" ? currentVariant?.name || "" : currentVariant ? `${currentVariant.name} 副本` : `${asset.name} 变体`);
  };

  const confirmSave = async () => {
    if (!saveMode) return;
    const trimmed = saveName.trim();
    if (!trimmed) {
      onToast("变体名称不能为空");
      return;
    }
    const overrides = diffFromDefaults(asset, params);
    const now = new Date().toISOString();

    if (saveMode === "rename" && currentVariant) {
      const updated: Variant = { ...currentVariant, name: trimmed, updatedAt: now };
      try {
        const list = await store.saveVariant(updated);
        setVariants(list);
        onVariantsChanged(asset.id, list.length);
        onToast(`已重命名为「${trimmed}」`);
      } catch (error) {
        onToast(`重命名失败：${String((error as Error).message)}`);
      }
      setSaveMode(null);
      return;
    }

    const source = saveMode === "copy" ? null : currentVariant;
    const variant: Variant = {
      id: source ? source.id : makeId("v"),
      assetId: asset.id,
      name: trimmed,
      overrides,
      schemaVersion: asset.parameters.version,
      createdAt: source?.createdAt || now,
      updatedAt: now,
    };
    try {
      const list = await store.saveVariant(variant);
      setVariants(list);
      setCurrentVariantId(variant.id);
      setDirty(false);
      onVariantsChanged(asset.id, list.length);
      onToast(`已保存变体「${trimmed}」到 data/variants/${asset.id}`);
    } catch (error) {
      onToast(`保存失败：${String((error as Error).message)}`);
    }
    setSaveMode(null);
  };

  const applyVariant = (variant: Variant) => {
    const migrated = migrateVariant(asset, variant);
    const next = applyOverrides(asset, migrated.overrides).params;
    setParams(next);
    setErrors({});
    setCurrentVariantId(variant.id);
    setDirty(false);
    setPlayToken((token) => token + 1);
    setPlaying(true);
    setMigrationNotice(
      migrated.droppedKeys.length || migrated.schemaVersionChanged
        ? { dropped: migrated.droppedKeys, schemaChanged: migrated.schemaVersionChanged }
        : null,
    );
  };

  const deleteVariant = async (variant: Variant) => {
    if (!window.confirm(`删除变体「${variant.name}」？磁盘上的 JSON 文件会一并移除。`)) return;
    try {
      const list = await store.deleteVariant(asset.id, variant.id);
      setVariants(list);
      if (currentVariantId === variant.id) {
        setCurrentVariantId(null);
        setDirty(false);
      }
      onVariantsChanged(asset.id, list.length);
      onToast(`已删除「${variant.name}」`);
    } catch (error) {
      onToast(`删除失败：${String((error as Error).message)}`);
    }
  };

  const replay = () => {
    setPlayToken((token) => token + 1);
    setPlaying(true);
    controllerRef.current?.replay();
  };

  const togglePlay = () => {
    if (isComponent) {
      if (playing) controllerRef.current?.pause();
      else controllerRef.current?.play();
      setPlaying(!playing);
    } else {
      setPlaying(!playing);
    }
  };

  const step = () => {
    controllerRef.current?.step();
    setPlaying(false);
  };

  // 画布拖动
  const dragState = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent) => {
    if (!isComponent) return;
    const target = event.target as HTMLElement;
    if (target.closest(".aw-resize-handle")) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    dragState.current = {
      x: event.clientX,
      y: event.clientY,
      offsetX: Number(params.offsetX ?? 0),
      offsetY: Number(params.offsetY ?? 0),
    };
    setShowGuides(true);
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const state = dragState.current;
    if (!state) return;
    const nextX = Math.round(state.offsetX + (event.clientX - state.x));
    const nextY = Math.round(state.offsetY + (event.clientY - state.y));
    applyChange("offsetX", nextX, { restart: false });
    applyChange("offsetY", nextY, { restart: false });
  };
  const onPointerUp = () => {
    dragState.current = null;
    setShowGuides(false);
  };

  // 尺寸拖拽
  const resizeState = useRef<{ x: number; y: number; width: number; height: number } | null>(null);
  const onResizeDown = (event: React.PointerEvent) => {
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    resizeState.current = {
      x: event.clientX,
      y: event.clientY,
      width: Number(params.width ?? 380),
      height: Number(params.height ?? 520),
    };
  };
  const onResizeMove = (event: React.PointerEvent) => {
    const state = resizeState.current;
    if (!state) return;
    applyChange("width", Math.round(state.width + (event.clientX - state.x)), { restart: false });
    applyChange("height", Math.round(state.height + (event.clientY - state.y)), { restart: false });
  };
  const onResizeUp = () => {
    resizeState.current = null;
  };
  const onResizeUpFromState = onResizeUp;

  const comparePanel = compare ? (
    <div className="aw-compare">
      <div className="aw-compare-col">
        <span className="aw-compare-label">默认版本</span>
        {isComponent ? (
          <div className="aw-compare-dialog">
            <PreviewComponent params={{ ...defaults, reduceMotion: "on" }} />
          </div>
        ) : (
          <div className="aw-compare-motion">
            <MotionStage legacyId={legacyId} params={{}} playToken={0} playing={false} />
          </div>
        )}
      </div>
      <div className="aw-compare-col">
        <span className="aw-compare-label">当前修改</span>
        {isComponent ? (
          <div className="aw-compare-dialog">
            <PreviewComponent params={{ ...params, reduceMotion: "on" }} />
          </div>
        ) : (
          <div className="aw-compare-motion">
            <MotionStage legacyId={legacyId} params={params} playToken={playToken} playing={false} />
          </div>
        )}
      </div>
    </div>
  ) : null;

  return (
    <main className="aw-gallery">
      <header className="aw-gallery-head">
        <div className="aw-gallery-title">
          <button type="button" className="aw-icon-btn" onClick={onBack} aria-label="返回资产列表">
            ←
          </button>
          <div>
            <span className="aw-eyebrow">
              {ASSET_TYPE_LABEL[asset.type]} · {asset.group || "未分组"} · 开发画廊
            </span>
            <h1>{asset.name}</h1>
            {isComponent ? <span className="aw-gallery-hint">拖动画布移动位置 · 拖右下角改尺寸 · 也可直接在检查器输入数值</span> : null}
          </div>
          <span className={`aw-chip aw-chip-status is-${asset.status}`}>{STATUS_LABEL[asset.status]}</span>
          {unsaved ? <span className="aw-chip aw-chip-dirty">未保存修改</span> : null}
        </div>
        <div className="aw-gallery-tools">
          {isComponent ? (
            <div className="aw-seg" role="group" aria-label="预览视口">
              <button type="button" className={viewport === "desktop" ? "is-active" : ""} onClick={() => setViewport("desktop")}>
                桌面
              </button>
              <button type="button" className={viewport === "narrow" ? "is-active" : ""} onClick={() => setViewport("narrow")}>
                窄屏 390
              </button>
            </div>
          ) : null}
          <div className="aw-seg" role="group" aria-label="播放速度">
            {[0.5, 1, 2].map((value) => (
              <button key={value} type="button" className={speed === value ? "is-active" : ""} onClick={() => setSpeed(value)}>
                {value}×
              </button>
            ))}
          </div>
          <button type="button" className={`aw-btn ${compare ? "aw-btn-primary" : "aw-btn-ghost"}`} onClick={() => setCompare(!compare)}>
            {compare ? "退出对比" : "对比默认"}
          </button>
          <span className="aw-storage-chip" title={storageMode === "file" ? "变体写入仓库 JSON" : "浏览器本地存储"}>
            {storageMode === "file" ? "本地文件" : "浏览器存储"}
          </span>
        </div>
      </header>

      {migrationNotice ? (
        <div className="aw-notice" role="status">
          <strong>变体与当前 schema 不一致：</strong>
          {migrationNotice.schemaChanged ? "schema 版本已变化；" : ""}
          {migrationNotice.dropped.length
            ? `以下字段已不在 schema 中，其值仍保留在原变体文件里：${migrationNotice.dropped.join("、")}`
            : "已按当前 schema 载入可识别字段。"}
          <button type="button" className="aw-link-btn" onClick={() => setMigrationNotice(null)}>
            知道了
          </button>
        </div>
      ) : null}

      <div className="aw-gallery-body">
        <section className="aw-stage-column">
          {compare ? comparePanel : null}
          <div className="aw-canvas-wrap">
            <div className={`aw-canvas aw-canvas--${viewport}`}>
            {isComponent ? (
              <div
                className="aw-artboard"
                ref={artboardRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                {showGuides ? (
                  <div className="aw-guides" aria-hidden="true">
                    <i className="aw-guide-v" />
                    <i className="aw-guide-h" />
                  </div>
                ) : null}
                <div
                  className="aw-artboard-dialog"
                  style={{ transform: `translate(-50%, -50%) scale(${fitScale})`, transformOrigin: "center center" }}
                >
                  <PreviewComponent
                    params={params}
                    playToken={playToken}
                    speed={speed}
                    paused={!playing}
                    controllerRef={controllerRef}
                    onTick={setTick}
                  />
                  <span
                    className="aw-resize-handle"
                    role="separator"
                    aria-label="拖拽调整对话框尺寸"
                    title="拖动这个角可调整宽高，等于修改宽度与高度参数"
                    onPointerDown={onResizeDown}
                    onPointerMove={onResizeMove}
                    onPointerUp={onResizeUpFromState}
                    onPointerCancel={onResizeUpFromState}
                  />
                </div>
              </div>
            ) : (
              <div className="aw-artboard aw-artboard--motion">
                <MotionStage
                  legacyId={legacyId}
                  params={params}
                  playToken={playToken}
                  playing={playing}
                  speed={speed}
                  controlled
                />
              </div>
            )}
            </div>

            <div className="aw-canvas-toolbar">
              <button type="button" className="aw-btn aw-btn-ghost" onClick={togglePlay}>
                {playing ? "暂停" : "播放"}
              </button>
              <button type="button" className="aw-btn aw-btn-ghost" onClick={replay}>
                重播
              </button>
              {isComponent ? (
                <button type="button" className="aw-btn aw-btn-ghost" onClick={step}>
                  单步
                </button>
              ) : null}
              {isComponent ? (
                <input
                  className="aw-seek"
                  type="range"
                  min={0}
                  max={Math.max(1, Number.isFinite(tick.total) ? tick.total : 1)}
                  step={10}
                  value={
                    Number.isFinite(tick.time) && Number.isFinite(tick.total)
                      ? Math.max(0, Math.min(tick.time, tick.total))
                      : 0
                  }
                  onChange={(event) => {
                    controllerRef.current?.seek(Number(event.target.value));
                    setPlaying(false);
                  }}
                  aria-label="时间线定位"
                />
              ) : null}
              {isComponent ? (
                <span className="aw-time-readout">
                  {Math.round(tick.time)} / {Math.round(tick.total)} ms
                </span>
              ) : (
                <span className="aw-time-readout">卡片内建循环，暂停依赖虚拟时钟</span>
              )}
            </div>
          </div>

          {isComponent && plan ? (
            <div className="aw-timeline" aria-label="状态时间线">
              {plan.phases.map((phase) => {
                const width = tick.total ? ((phase.end - phase.start) / plan.total) * 100 : 0;
                const active = tick.time >= phase.start && tick.time < phase.end;
                return (
                  <button
                    key={phase.key}
                    type="button"
                    className={`aw-timeline-seg${active ? " is-active" : ""}`}
                    style={{ flexGrow: Math.max(width, 6) }}
                    onClick={() => {
                      controllerRef.current?.seek(phase.start);
                      setPlaying(false);
                    }}
                    title={`${phase.label} · ${Math.round(phase.start)}–${Math.round(phase.end)} ms`}
                  >
                    {phase.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {errors && Object.keys(errors).length ? (
            <div className="aw-field-errors" role="alert">
              {Object.entries(errors).map(([key, message]) => (
                <p key={key}>
                  <code>{key}</code> {message}
                </p>
              ))}
            </div>
          ) : null}
        </section>

        <aside className="aw-side">
          <section className="aw-variant-panel">
            <header>
              <h2>变体</h2>
              <span className="aw-muted">
                {variants.length} 个 · {storageMode === "file" ? "写入 data/variants" : "浏览器存储"}
              </span>
            </header>
            {variants.length ? (
              <div className="aw-variant-list">
                {variants.map((variant) => (
                  <div key={variant.id} className={`aw-variant-item${currentVariantId === variant.id ? " is-current" : ""}`}>
                    <button type="button" className="aw-variant-name" onClick={() => applyVariant(variant)}>
                      {variant.name}
                      {variant.schemaVersion !== asset.parameters.version ? <span className="aw-chip aw-chip-warn">schema 不一致</span> : null}
                    </button>
                    <div className="aw-variant-actions">
                      <button type="button" className="aw-link-btn" onClick={() => applyVariant(variant)}>
                        应用
                      </button>
                      <button type="button" className="aw-link-btn" onClick={() => deleteVariant(variant)}>
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="aw-muted">还没有保存的变体。调好参数后点「保存变体」。</p>
            )}
            <div className="aw-variant-actions-row">
              <button type="button" className="aw-btn aw-btn-primary" onClick={() => openSave(currentVariant ? "rename" : "new")}>
                保存变体
              </button>
              <button type="button" className="aw-btn aw-btn-ghost" onClick={() => openSave("copy")}>
                另存副本
              </button>
              {currentVariant ? (
                <button type="button" className="aw-btn aw-btn-ghost" onClick={() => openSave("rename")}>
                  重命名
                </button>
              ) : null}
            </div>
            {currentVariant && unsaved ? (
              <p className="aw-hint">当前参数与「{currentVariant.name}」不同，保存会覆盖该变体。</p>
            ) : null}
          </section>

          <Inspector manifest={asset} params={params} errors={errors} onChange={applyChange} onRestore={restoreDefault} />
        </aside>
      </div>

      {saveMode ? (
        <div className="aw-modal-backdrop" role="presentation" onClick={() => setSaveMode(null)}>
          <div className="aw-modal" role="dialog" aria-modal="true" aria-label="保存变体" onClick={(event) => event.stopPropagation()}>
            <h2>
              {saveMode === "rename" ? "重命名变体" : saveMode === "copy" ? "另存为新变体" : "保存变体"}
            </h2>
            <p className="aw-muted">
              目标资产：{asset.name}（{asset.id}）<br />
              存储位置：{storageMode === "file" ? `data/variants/${asset.id}/` : "浏览器本地存储"}
            </p>
            <label className="aw-field">
              <span className="aw-field-head">变体名称</span>
              <input
                className="aw-field-input"
                value={saveName}
                onChange={(event) => setSaveName(event.target.value)}
                autoFocus
                onKeyDown={(event) => {
                  if (event.key === "Enter") confirmSave();
                }}
              />
            </label>
            {saveMode !== "rename" ? (
              <p className="aw-hint">只保存与默认值不同的字段（{Object.keys(diffFromDefaults(asset, params)).length} 项），默认定义与第三方源码不会被改写。</p>
            ) : null}
            <div className="aw-modal-actions">
              <button type="button" className="aw-btn aw-btn-ghost" onClick={() => setSaveMode(null)}>
                取消
              </button>
              <button type="button" className="aw-btn aw-btn-primary" onClick={confirmSave}>
                确认保存
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
