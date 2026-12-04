// AI署名: 豆包 | 2026-12-02 | 资产详情抽屉：完整预览、参数清单、来源与许可
// AI署名: WorkBuddy | 2026-12-04 | 许可标记改为状态与来源登记，移除使用限制
// AI署名: WorkBuddy | 2026-12-02 | 预览按组件注册表渲染；移除临时 demo 分支
// AI署名: doubao | 2026-12-04 | 提示词按钮移到固定底栏；抽屉打开时锁住页面滚动
import React, { useEffect, useState } from "react";
import { MotionStage } from "./MotionStage";
import { defaultParams } from "../lib/params";
import { resolveComponent } from "../lib/componentRegistry";
import { assetFileUrl } from "../lib/store";
import { ASSET_TYPE_LABEL } from "../lib/assets";
import { STATUS_LABEL, type AssetManifest, type AssetStatus, type Variant } from "../lib/types";
import { PromptButtons, usePromptCopy } from "./PromptActions";

interface Props {
  asset: AssetManifest;
  variants: Variant[];
  onClose: () => void;
  onOpenGallery: (asset: AssetManifest) => void;
  onImageMeta?: (asset: AssetManifest) => void;
  onMarkSave?: (
    assetId: string,
    payload: { status?: AssetStatus; source?: Record<string, string>; note?: string; reason?: string },
  ) => Promise<void> | void;
  onImageStatusSave?: (
    asset: AssetManifest,
    payload: { status: AssetStatus; source?: Record<string, string> },
  ) => Promise<void> | void;
}

export function DetailDrawer({ asset, variants, onClose, onOpenGallery, onImageMeta, onMarkSave, onImageStatusSave }: Props) {
  const params = { ...defaultParams(asset), reduceMotion: "on" };
  // 项目自有资产的 manifest 落在 data/manifests/internal/，按 id 拼路径会指错位置
  const legacyId = (asset as AssetManifest & { legacyId?: string }).legacyId;
  const manifestPath =
    asset.type === "image"
      ? "data/library/images.json"
      : legacyId
        ? `data/manifests/internal/${legacyId}.json`
        : `data/manifests/${asset.type}/${asset.id.replace(`${asset.type}.`, "")}.json`;
  const [markOpen, setMarkOpen] = useState(false);
  const { copied, copy } = usePromptCopy(asset);
  const [form, setForm] = useState({
    status: asset.status as AssetStatus,
    project: asset.source?.project || "",
    version: asset.source?.version || "",
    url: asset.source?.url || "",
    note: "",
    reason: "",
  });

  // 抽屉铺满视口高度，页面自身不能再滚：否则滚轮到底会串到背后的列表。
  // 用 position:fixed 把 body 钉在当前位置，避免 overflow:hidden 把 scrollTop 归零、背景整片跳到页面顶部。
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (root.classList.contains("aw-drawer-open")) return;
    const savedY = window.scrollY;
    // 先量再锁：锁住后页面滚动条消失，用同宽 padding 补上，避免整页横向跳
    const gutter = Math.max(0, window.innerWidth - root.clientWidth);
    const prev = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };
    body.style.position = "fixed";
    body.style.top = `-${savedY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    if (gutter) body.style.paddingRight = `${gutter}px`;
    root.classList.add("aw-drawer-open");
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      body.style.paddingRight = prev.paddingRight;
      root.classList.remove("aw-drawer-open");
      // 进画廊时页面已被画廊接管，不再回滚位置
      if (savedY > 0 && !root.classList.contains("aw-gallery-open")) window.scrollTo(0, savedY);
    };
  }, []);

  const openMark = () => {
    setForm({
      status: asset.status,
      project: asset.source?.project || "",
      version: asset.source?.version || "",
      url: asset.source?.url || "",
      note: "",
      reason: "",
    });
    setMarkOpen(true);
  };

  const saveMark = async () => {
    const source = {
      project: form.project.trim(),
      version: form.version.trim(),
      url: form.url.trim(),
    };
    if (asset.type === "image" && onImageStatusSave) {
      await onImageStatusSave(asset, { status: form.status, source });
    } else if (onMarkSave) {
      await onMarkSave(asset.id, {
        status: form.status,
        source,
        note: form.note.trim(),
        reason: form.reason.trim(),
      });
    }
    setMarkOpen(false);
  };

  return (
    <div className="aw-drawer-backdrop" onClick={onClose} role="presentation">
      <aside className="aw-drawer" role="dialog" aria-modal="true" aria-label={`${asset.name} 详情`} onClick={(event) => event.stopPropagation()}>
        <header className="aw-drawer-head">
          <div>
            <span className="aw-eyebrow">
              {ASSET_TYPE_LABEL[asset.type]} · {asset.group || "未分组"}
            </span>
            <h2>{asset.name}</h2>
          </div>
          <button type="button" className="aw-icon-btn" onClick={onClose} aria-label="关闭详情">
            ✕
          </button>
        </header>

        <div className="aw-drawer-preview">
          {asset.type === "component" ? (
            <div className="aw-detail-dialog-scale">
              {(() => {
                const { Component } = resolveComponent(asset);
                return <Component params={params} />;
              })()}
            </div>
          ) : asset.type === "motion" ? (
            <div className="aw-detail-motion">
              <MotionStage
                legacyId={(asset as AssetManifest & { legacyId?: string }).legacyId || ""}
                params={{}}
                playToken={0}
              />
            </div>
          ) : asset.relPath && !asset.missing ? (
            <img className="aw-detail-image" src={assetFileUrl(asset.relPath)} alt={asset.name} />
          ) : (
            <div className="aw-preview-missing">{asset.missing ? "文件缺失" : "该素材没有可预览文件"}</div>
          )}
        </div>

        <div className="aw-drawer-body">
          {asset.visual ? (
            <section>
              <h3>画面说明</h3>
              <p>{asset.visual.summary}</p>
              <dl className="aw-kv">
                <dt>关键词</dt>
                <dd>{asset.visual.keywords?.length ? asset.visual.keywords.join("、") : "—"}</dd>
                <dt>适合用途</dt>
                <dd>{asset.visual.usage || "—"}</dd>
                <dt>图上文字</dt>
                <dd>{asset.visual.textInImage || "无"}</dd>
                <dt>标注方式</dt>
                <dd className="aw-muted">
                  {asset.visual.by === "ai-vision" ? "AI 看图标注" : asset.visual.by || "人工"} · {asset.visual.updatedAt || "未记"}
                </dd>
              </dl>
              <p className="aw-hint">这段文字写进索引，AI 读清单就能理解这张图，不必再调识图工具。</p>
            </section>
          ) : null}

          {asset.description && asset.description !== asset.visual?.summary ? (
            <section>
              <h3>用途与边界</h3>
              <p>{asset.description}</p>
              {(asset as AssetManifest & { recommendedUse?: string }).recommendedUse ? (
                <p className="aw-muted">{(asset as AssetManifest & { recommendedUse?: string }).recommendedUse}</p>
              ) : null}
            </section>
          ) : null}

          <section>
            <h3>状态与标识</h3>
            <dl className="aw-kv">
              <dt>状态</dt>
              <dd>
                {STATUS_LABEL[asset.status] || asset.status}
                {asset.assetMarked ? <span className="aw-chip aw-chip-warn">已标记</span> : null}
              </dd>
              <dt>标签</dt>
              <dd>{(asset.tags || []).join("、") || "无"}</dd>
              <dt>已保存变体</dt>
              <dd>{variants.length ? variants.map((variant) => variant.name).join("、") : "暂无"}</dd>
              {asset.timeline?.steps?.length ? (
                <>
                  <dt>时间线</dt>
                  <dd>{asset.timeline.steps.map((step) => step.label).join(" → ")}</dd>
                </>
              ) : null}
            </dl>
          </section>

          {asset.type === "image" && asset.technical ? (
            <section>
              <h3>文件信息</h3>
              <dl className="aw-kv">
                <dt>相对路径</dt>
                <dd>
                  <code>{asset.relPath}</code>
                </dd>
                <dt>格式 / 尺寸</dt>
                <dd>
                  {asset.technical.ext?.toUpperCase()} · {asset.technical.width ?? "?"}×{asset.technical.height ?? "?"} ·{" "}
                  {asset.technical.ratio ?? "?"} 比例
                </dd>
                <dt>文件大小</dt>
                <dd>{asset.technical.bytes ? `${(asset.technical.bytes / 1024).toFixed(1)} KB` : "未知"}</dd>
              </dl>
              {onImageMeta ? (
                <button type="button" className="aw-btn aw-btn-ghost" onClick={() => onImageMeta(asset)}>
                  编辑元数据
                </button>
              ) : null}
            </section>
          ) : null}

          <section>
            <h3>参数 schema（{asset.parameters.params.length} 项）</h3>
            {asset.parameters.params.length ? (
              <div className="aw-param-table-wrap">
                <table className="aw-param-table">
                  <thead>
                    <tr>
                      <th>字段</th>
                      <th>类型</th>
                      <th>默认值</th>
                      <th>分组</th>
                    </tr>
                  </thead>
                  <tbody>
                    {asset.parameters.params.map((param) => (
                      <tr key={param.key}>
                        <td>
                          <code>{param.key}</code>
                          <span className="aw-param-label">{param.label}</span>
                        </td>
                        <td>{param.type}</td>
                        <td className="aw-param-default">
                          {typeof param.default === "object" ? JSON.stringify(param.default) : String(param.default).slice(0, 46)}
                        </td>
                        <td>{param.group}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="aw-muted">该资产没有可调参数；素材类资产只登记文件路径与元数据。</p>
            )}
          </section>

          <section>
            <h3>调用入口</h3>
            <dl className="aw-kv">
              {"path" in (asset.implementation || {}) ? (
                <>
                  <dt>实现</dt>
                  <dd>
                    <code>{asset.implementation?.path}</code>
                  </dd>
                </>
              ) : null}
              {asset.documentation?.path ? (
                <>
                  <dt>文档</dt>
                  <dd>
                    <code>{asset.documentation.path}</code>
                  </dd>
                </>
              ) : null}
              <dt>manifest</dt>
              <dd>
                <code>{manifestPath}</code>
              </dd>
            </dl>
          </section>

          <section>
            <h3>来源与版本</h3>
            <dl className="aw-kv">
              <dt>来源站点</dt>
              <dd>{asset.source?.site || asset.source?.project || "未登记"}</dd>
              <dt>站点内原名</dt>
              <dd>{asset.source?.originalName || "未登记"}</dd>
              {asset.source?.pageUrl ? (
                <>
                  <dt>精确页面</dt>
                  <dd>
                    <a href={asset.source.pageUrl} target="_blank" rel="noreferrer">
                      {asset.source.pageUrl}
                    </a>
                    {asset.source.verified === false ? <span className="aw-chip aw-chip-warn">待复核</span> : null}
                  </dd>
                </>
              ) : (
                <>
                  <dt>精确页面</dt>
                  <dd className="aw-muted">项目自有，无外部页面</dd>
                </>
              )}
              {asset.source?.registryUrl ? (
                <>
                  <dt>registry</dt>
                  <dd>
                    <a href={asset.source.registryUrl} target="_blank" rel="noreferrer">
                      {asset.source.registry || asset.source.registryUrl}
                    </a>
                  </dd>
                </>
              ) : null}
              <dt>来源版本</dt>
              <dd>{asset.source?.version || "未登记"}</dd>
              {asset.source?.path ? (
                <>
                  <dt>本地源码</dt>
                  <dd>
                    <code>{asset.source.path}</code>
                  </dd>
                </>
              ) : null}
              {asset.source?.checkedAt ? (
                <>
                  <dt>核对日期</dt>
                  <dd>{asset.source.checkedAt}</dd>
                </>
              ) : null}
            </dl>
            {asset.source?.note ? <p className="aw-hint">{asset.source.note}</p> : null}
            {asset.assetMarked ? (
              <p className="aw-hint">这是手动登记的标记，保存在 data/asset-overrides.json，不改动原 manifest。</p>
            ) : null}
            {onMarkSave || onImageStatusSave ? (
              <button type="button" className="aw-btn aw-btn-ghost" onClick={openMark}>
                资产标记
              </button>
            ) : null}
          </section>

          <section>
            <h3>AI 复刻提示词</h3>
            <p className="aw-hint">
              提示词按钮固定在底部栏，不随内容滚动。复制后粘给编码 AI 复刻成网页组件，或粘给视频模型还原这个画面。
            </p>
            <p className="aw-prompt-foot">英文正文 + 中文说明行；参数、动效节奏与验收标准都写进去了。</p>
          </section>

          {asset.knownIssues?.length ? (
            <section>
              <h3>已知问题</h3>
              <ul className="aw-list">
                {asset.knownIssues.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {markOpen ? (
          <div className="aw-modal-backdrop" role="presentation" onClick={() => setMarkOpen(false)}>
            <div className="aw-modal" role="dialog" aria-modal="true" aria-label="资产标记" onClick={(event) => event.stopPropagation()}>
              <h2>资产标记 · {asset.name}</h2>
              <p className="aw-muted">
                状态与来源登记只写入工作台索引，不改动原实现或源码。草稿可在这里标记为项目自有或已验收。
              </p>
              <label className="aw-field">
                <span className="aw-field-head">状态</span>
                <select
                  className="aw-field-input"
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as AssetStatus })}
                >
                  <option value="draft">草稿</option>
                  <option value="internal">项目自有</option>
                  <option value="approved">已验收</option>
                </select>
              </label>
              <label className="aw-field">
                <span className="aw-field-head">来源项目</span>
                <input
                  className="aw-field-input"
                  value={form.project}
                  onChange={(event) => setForm({ ...form, project: event.target.value })}
                  placeholder="例：React Bits"
                />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">来源版本</span>
                <input
                  className="aw-field-input"
                  value={form.version}
                  onChange={(event) => setForm({ ...form, version: event.target.value })}
                  placeholder="例：本地副本（未获取 commit/tag）"
                />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">来源链接（可选）</span>
                <input
                  className="aw-field-input"
                  value={form.url}
                  onChange={(event) => setForm({ ...form, url: event.target.value })}
                  placeholder="https://"
                />
              </label>
              {asset.type !== "image" ? (
                <>
                  <label className="aw-field">
                    <span className="aw-field-head">备注（可选）</span>
                    <textarea
                      className="aw-field-input aw-field-textarea"
                      rows={2}
                      value={form.note}
                      onChange={(event) => setForm({ ...form, note: event.target.value })}
                    />
                  </label>
                  <label className="aw-field">
                    <span className="aw-field-head">登记依据（可选）</span>
                    <input
                      className="aw-field-input"
                      value={form.reason}
                      placeholder="例：已按项目配置二次调整"
                      onChange={(event) => setForm({ ...form, reason: event.target.value })}
                    />
                  </label>
                </>
              ) : null}
              <div className="aw-modal-actions">
                <button type="button" className="aw-btn aw-btn-ghost" onClick={() => setMarkOpen(false)}>
                  取消
                </button>
                <button type="button" className="aw-btn aw-btn-primary" onClick={saveMark}>
                  保存标记
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <footer className="aw-drawer-foot">
          <PromptButtons asset={asset} copied={copied} onCopy={copy} compact />
          <div className="aw-drawer-foot-actions">
            <button type="button" className="aw-btn aw-btn-ghost" onClick={onClose}>
              关闭
            </button>
            {asset.type === "component" || asset.type === "motion" ? (
              <button type="button" className="aw-btn aw-btn-primary" onClick={() => onOpenGallery(asset)}>
                在开发画廊打开
              </button>
            ) : null}
          </div>
        </footer>
      </aside>
    </div>
  );
}
