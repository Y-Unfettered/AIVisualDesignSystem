// AI署名: 豆包 | 2026-12-02 | 场景组合：保存组件变体与动效参数覆盖，按保存值静态预览
// AI署名: WorkBuddy | 2026-12-02 | 场景卡按组件注册表渲染，支持 Finder 组件
import React, { useEffect, useMemo, useState } from "react";
import { resolveComponent } from "../lib/componentRegistry";
import { MotionStage } from "./MotionStage";
import { Inspector } from "./Inspector";
import { applyOverrides, coerceParam, defaultParams, paramMap } from "../lib/params";
import { store } from "../lib/store";
import type { AssetManifest, SceneRecord, Variant } from "../lib/types";

interface Props {
  assets: AssetManifest[];
  scenes: SceneRecord[];
  onScenesChange: (scenes: SceneRecord[]) => void;
  onToast: (message: string) => void;
}

function diffFromDefaults(manifest: AssetManifest, params: Record<string, unknown>) {
  const defaults = defaultParams(manifest);
  const overrides: Record<string, unknown> = {};
  for (const param of manifest.parameters.params) {
    if (JSON.stringify(params[param.key]) !== JSON.stringify(defaults[param.key])) {
      overrides[param.key] = params[param.key];
    }
  }
  return overrides;
}

function resolveMotion(record: SceneRecord, motions: AssetManifest[]) {
  return (
    motions.find((asset) => asset.id === record.motionAssetId) ||
    motions.find((asset) => asset.id === `motion.${record.motionId}`) ||
    motions.find((asset) => (asset.legacyId || asset.id.replace(/^motion\./, "")) === record.motionId)
  );
}

export function Scenes({ assets, scenes, onScenesChange, onToast }: Props) {
  const components = assets.filter((asset) => asset.type === "component");
  const motions = assets.filter((asset) => asset.type === "motion");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [componentId, setComponentId] = useState(components[0]?.id || "");
  const [componentVariantId, setComponentVariantId] = useState("");
  const [motionId, setMotionId] = useState("");
  const [motionParams, setMotionParams] = useState<Record<string, unknown>>({});
  const [motionErrors, setMotionErrors] = useState<Record<string, string>>({});
  const [variantsByAsset, setVariantsByAsset] = useState<Record<string, Variant[]>>({});
  const [variantsLoaded, setVariantsLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  const componentIds = useMemo(() => components.map((asset) => asset.id).join("|"), [components]);

  useEffect(() => {
    let cancelled = false;
    setVariantsLoaded(false);
    Promise.all(
      components.map(async (asset) => [asset.id, await store.listVariants(asset.id)] as const),
    )
      .then((entries) => {
        if (cancelled) return;
        setVariantsByAsset(Object.fromEntries(entries));
        setVariantsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setVariantsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
    // componentIds 已覆盖列表变化；不依赖 components 数组本身，避免每次渲染重复请求
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [componentIds]);

  const selectedComponent = components.find((asset) => asset.id === componentId);
  const selectedVariants = selectedComponent ? variantsByAsset[selectedComponent.id] || [] : [];
  const selectedVariant = selectedVariants.find((variant) => variant.id === componentVariantId);
  const selectedMotion = motions.find((asset) => asset.id === motionId);

  useEffect(() => {
    if (!componentVariantId) return;
    if (!selectedVariants.some((variant) => variant.id === componentVariantId)) setComponentVariantId("");
  }, [componentId, componentVariantId, selectedVariants]);

  useEffect(() => {
    setMotionParams(selectedMotion ? defaultParams(selectedMotion) : {});
    setMotionErrors({});
    // 只跟随动效选择变化；参数由用户编辑
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionId]);

  const onMotionParamChange = (key: string, raw: unknown) => {
    if (!selectedMotion) return;
    const param = paramMap(selectedMotion).get(key);
    if (!param) return;
    const result = coerceParam(param, raw);
    if (result.error) {
      setMotionErrors((prev) => ({ ...prev, [key]: result.error || "参数无效" }));
      return;
    }
    setMotionErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setMotionParams((prev) => ({ ...prev, [key]: result.value }));
  };

  const save = async () => {
    if (!name.trim()) {
      onToast("场景名称不能为空");
      return;
    }
    if (Object.keys(motionErrors).length) {
      onToast("动效参数还有错误，先修正再保存");
      return;
    }
    const now = new Date().toISOString();
    const overrides = selectedMotion ? diffFromDefaults(selectedMotion, motionParams) : {};
    const record: SceneRecord = {
      id: `scene-${Date.now().toString(36)}`,
      name: name.trim(),
      description: description.trim(),
      componentId: componentId || undefined,
      componentVariant: componentVariantId || undefined,
      componentVariantName: selectedVariant?.name,
      motionId: selectedMotion ? selectedMotion.legacyId || selectedMotion.id.replace(/^motion\./, "") : undefined,
      motionAssetId: selectedMotion?.id,
      motionParams: overrides,
      createdAt: now,
      updatedAt: now,
    };
    setBusy(true);
    try {
      const next = await store.saveScenes([...scenes, record]);
      onScenesChange(next);
      onToast("场景已保存：组件变体、动效参数与说明已写入 data/scenes.json");
      setName("");
      setDescription("");
    } catch (error) {
      onToast(String((error as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (record: SceneRecord) => {
    if (!window.confirm(`删除场景「${record.name}」？`)) return;
    const next = await store.saveScenes(scenes.filter((item) => item.id !== record.id));
    onScenesChange(next);
  };

  return (
    <section className="aw-scenes">
      <header className="aw-library-head">
        <div>
          <span className="aw-eyebrow">场景 / 组合 · V1 简单配置</span>
          <h1>可复用场景</h1>
          <p className="aw-muted">一个组件（可带变体）+ 一个动效卡片（可带参数覆盖）+ 说明。场景卡按保存值静态预览，完整播放请进入开发画廊。</p>
        </div>
      </header>

      <div className="aw-scene-boundary" role="note">
        <strong>V1 边界：</strong>当前场景只保存组件/动效组合与参数，暂不包含动作时间线。场景卡不会自动播放整套流程。
      </div>

      <div className="aw-scene-form">
        <label className="aw-field">
          <span className="aw-field-head">场景名称</span>
          <input className="aw-field-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：文章开头 AI 对话演示" />
        </label>
        <label className="aw-field">
          <span className="aw-field-head">组件</span>
          <select
            className="aw-field-input"
            value={componentId}
            onChange={(event) => {
              setComponentId(event.target.value);
              setComponentVariantId("");
            }}
          >
            <option value="">不使用组件</option>
            {components.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>
        </label>
        <label className="aw-field">
          <span className="aw-field-head">组件变体</span>
          <select
            className="aw-field-input"
            value={componentVariantId}
            onChange={(event) => setComponentVariantId(event.target.value)}
            disabled={!selectedComponent || !selectedVariants.length}
          >
            <option value="">{variantsLoaded ? "默认参数" : "读取变体…"}</option>
            {selectedVariants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {variant.name}
              </option>
            ))}
          </select>
          {selectedComponent && variantsLoaded && !selectedVariants.length ? <p className="aw-field-hint">该组件还没有已保存变体</p> : null}
        </label>
        <label className="aw-field">
          <span className="aw-field-head">动效卡</span>
          <select className="aw-field-input" value={motionId} onChange={(event) => setMotionId(event.target.value)}>
            <option value="">不使用动效</option>
            {motions.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name}（{asset.group}）
              </option>
            ))}
          </select>
        </label>
        <label className="aw-field aw-field-span">
          <span className="aw-field-head">说明</span>
          <textarea className="aw-field-input aw-field-textarea" rows={2} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>

        {selectedMotion ? (
          <details className="aw-scene-params aw-field-span" open={Object.keys(motionErrors).length > 0}>
            <summary>
              动效参数 · {selectedMotion.name}
              <span className="aw-scene-params-count">{Object.keys(diffFromDefaults(selectedMotion, motionParams)).length} 项非默认</span>
            </summary>
            <p className="aw-hint">这里的值会写入场景记录，刷新后场景卡按保存值预览；不会修改第三方默认值。</p>
            <Inspector
              manifest={selectedMotion}
              params={motionParams}
              errors={motionErrors}
              onChange={onMotionParamChange}
              onRestore={() => {
                setMotionParams(defaultParams(selectedMotion));
                setMotionErrors({});
              }}
            />
          </details>
        ) : null}

        <div className="aw-modal-actions aw-field-span">
          <button type="button" className="aw-btn aw-btn-primary" onClick={save} disabled={busy}>
            保存场景
          </button>
        </div>
      </div>

      {scenes.length ? (
        <div className="aw-scene-list">
          {scenes.map((record) => {
            const component = components.find((asset) => asset.id === record.componentId);
            const variants = component ? variantsByAsset[component.id] || [] : [];
            const variant = variants.find((item) => item.id === record.componentVariant);
            const motion = resolveMotion(record, motions);
            const componentParams = component ? (variant ? applyOverrides(component, variant.overrides).params : defaultParams(component)) : {};
            const motionApplied = motion ? applyOverrides(motion, record.motionParams || {}) : { params: {}, invalidKeys: [] };
            const motionOverrides = Object.keys(record.motionParams || {}).length;
            const variantMissing = Boolean(record.componentVariant && variantsLoaded && !variant);
            return (
              <article key={record.id} className="aw-scene-card">
                <header>
                  <h3>{record.name}</h3>
                  <button type="button" className="aw-link-btn" onClick={() => remove(record)}>
                    删除
                  </button>
                </header>
                <p className="aw-muted">{record.description || "无说明"}</p>
                <div className="aw-scene-body">
                  {component ? (
                    <div className="aw-scene-dialog">
                      {(() => {
                        const { Component } = resolveComponent(component);
                        return <Component params={{ ...componentParams, reduceMotion: "on" }} />;
                      })()}
                    </div>
                  ) : (
                    <div className="aw-scene-empty-slot">未选择组件</div>
                  )}
                  {motion ? (
                    <div className="aw-scene-motion">
                      <MotionStage legacyId={motion.legacyId || record.motionId || ""} params={motionApplied.params} playToken={0} playing={false} />
                    </div>
                  ) : (
                    <div className="aw-scene-empty-slot">未选择动效</div>
                  )}
                </div>
                {variantMissing ? <p className="aw-scene-warning">保存的组件变体「{record.componentVariantName || record.componentVariant}」已不存在，当前按默认参数显示。</p> : null}
                {motion && motionApplied.invalidKeys.length ? (
                  <p className="aw-scene-warning">动效参数中有 {motionApplied.invalidKeys.length} 项已不在当前 schema，已回退默认值。</p>
                ) : null}
                <footer className="aw-scene-meta">
                  组件：{component ? component.name : "无"}
                  {variant ? `（变体：${variant.name}）` : record.componentVariantName && !variant ? `（变体缺失：${record.componentVariantName}）` : ""}
                  {" · "}动效：{motion ? motion.name : "无"}
                  {motion ? `（${motionOverrides} 项参数覆盖）` : ""}
                  {" · "}
                  <span className="aw-scene-meta-static">静态组合预览 · 不含时间线</span>
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="aw-empty-state">
          <h2>还没有场景组合</h2>
          <p>先在上方选择一个组件与动效卡保存，之后可从这里快速打开预览。空组件或空动效也可以保存。</p>
        </div>
      )}
    </section>
  );
}
