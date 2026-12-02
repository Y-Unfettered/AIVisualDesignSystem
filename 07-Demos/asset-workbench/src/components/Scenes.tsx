// AI署名: 豆包 | 2026-12-02 | 场景组合：把组件变体与动效简单组合并保存
import React, { useState } from "react";
import { AiChatDialog } from "../assets/ai-chat-dialog/AiChatDialog";
import { MotionStage } from "./MotionStage";
import { defaultParams } from "../lib/params";
import { store } from "../lib/store";
import { ASSET_TYPE_LABEL } from "../lib/assets";
import type { AssetManifest, SceneRecord } from "../lib/types";

interface Props {
  assets: AssetManifest[];
  scenes: SceneRecord[];
  onScenesChange: (scenes: SceneRecord[]) => void;
  onToast: (message: string) => void;
}

export function Scenes({ assets, scenes, onScenesChange, onToast }: Props) {
  const components = assets.filter((asset) => asset.type === "component");
  const motions = assets.filter((asset) => asset.type === "motion");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [componentId, setComponentId] = useState(components[0]?.id || "");
  const [motionId, setMotionId] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) {
      onToast("场景名称不能为空");
      return;
    }
    const now = new Date().toISOString();
    const record: SceneRecord = {
      id: `scene-${Date.now().toString(36)}`,
      name: name.trim(),
      description: description.trim(),
      componentId: componentId || undefined,
      motionId: motionId || undefined,
      createdAt: now,
      updatedAt: now,
    };
    setBusy(true);
    try {
      const next = await store.saveScenes([...scenes, record]);
      onScenesChange(next);
      onToast("场景已保存");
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
          <p className="aw-muted">一个组件（含变体）+ 一个动效卡片 + 说明，按顺序预览。时间线拖拽编排属于后续扩展。</p>
        </div>
      </header>

      <div className="aw-scene-form">
        <label className="aw-field">
          <span className="aw-field-head">场景名称</span>
          <input className="aw-field-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：文章开头 AI 对话演示" />
        </label>
        <label className="aw-field">
          <span className="aw-field-head">组件</span>
          <select className="aw-field-input" value={componentId} onChange={(event) => setComponentId(event.target.value)}>
            <option value="">不使用组件</option>
            {components.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>
        </label>
        <label className="aw-field">
          <span className="aw-field-head">动效卡</span>
          <select className="aw-field-input" value={motionId} onChange={(event) => setMotionId(event.target.value)}>
            <option value="">不使用动效</option>
            {motions.map((asset) => (
              <option key={asset.id} value={(asset as AssetManifest & { legacyId?: string }).legacyId || ""}>
                {asset.name}（{asset.group}）
              </option>
            ))}
          </select>
        </label>
        <label className="aw-field aw-field-span">
          <span className="aw-field-head">说明</span>
          <textarea className="aw-field-input aw-field-textarea" rows={2} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <div className="aw-modal-actions">
          <button type="button" className="aw-btn aw-btn-primary" onClick={save} disabled={busy}>
            保存场景
          </button>
        </div>
      </div>

      {scenes.length ? (
        <div className="aw-scene-list">
          {scenes.map((record) => {
            const component = assets.find((asset) => asset.id === record.componentId);
            const motion = assets.find((asset) => asset.id === `motion.${record.motionId}`);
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
                      <AiChatDialog params={{ ...defaultParams(component), reduceMotion: "on" }} />
                    </div>
                  ) : (
                    <span className="aw-muted">未选择组件</span>
                  )}
                  {motion ? (
                    <div className="aw-scene-motion">
                      <MotionStage legacyId={record.motionId || ""} params={{}} playToken={0} playing={false} />
                    </div>
                  ) : null}
                </div>
                <footer className="aw-scene-meta">
                  组件：{component ? component.name : "无"} · 动效：{motion ? motion.name : "无"}
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="aw-empty-state">
          <h2>还没有场景组合</h2>
          <p>先在上方选择一个组件与动效卡保存，之后可从这里快速打开预览。</p>
        </div>
      )}
    </section>
  );
}
