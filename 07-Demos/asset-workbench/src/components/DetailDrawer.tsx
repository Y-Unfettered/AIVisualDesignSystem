// AI署名: 豆包 | 2026-12-02 | 资产详情抽屉：完整预览、参数清单、来源与许可
// AI署名: WorkBuddy | 2026-12-02 | 预览按组件注册表渲染；移除临时 demo 分支
import React, { useState } from "react";
import { MotionStage } from "./MotionStage";
import { defaultParams } from "../lib/params";
import { resolveComponent } from "../lib/componentRegistry";
import { assetFileUrl } from "../lib/store";
import { ASSET_TYPE_LABEL } from "../lib/assets";
import { LICENSE_LABEL, STATUS_LABEL, type AssetManifest, type LicenseInfo, type Variant } from "../lib/types";

interface Props {
  asset: AssetManifest;
  variants: Variant[];
  onClose: () => void;
  onOpenGallery: (asset: AssetManifest) => void;
  onImageMeta?: (asset: AssetManifest) => void;
  onLicenseSave?: (
    assetId: string,
    payload: { license?: Partial<LicenseInfo>; restrictions?: string[]; reason?: string },
  ) => Promise<void> | void;
}

export function DetailDrawer({ asset, variants, onClose, onOpenGallery, onImageMeta, onLicenseSave }: Props) {
  const params = { ...defaultParams(asset), reduceMotion: "on" };
  // 项目自有资产的 manifest 落在 data/manifests/internal/，按 id 拼路径会指错位置
  const legacyId = (asset as AssetManifest & { legacyId?: string }).legacyId;
  const manifestPath =
    asset.type === "image"
      ? "data/library/images.json"
      : legacyId
        ? `data/manifests/internal/${legacyId}.json`
        : `data/manifests/${asset.type}/${asset.id.replace(`${asset.type}.`, "")}.json`;
  const license = asset.license;
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [form, setForm] = useState({
    status: (license?.status || "unclear") as LicenseInfo["status"],
    label: license?.label || "",
    note: license?.note || "",
    restrictions: (asset.restrictions || []).join("\n"),
    reason: "",
  });

  const openLicense = () => {
    setForm({
      status: (license?.status || "unclear") as LicenseInfo["status"],
      label: license?.label || "",
      note: license?.note || "",
      restrictions: (asset.restrictions || []).join("\n"),
      reason: "",
    });
    setLicenseOpen(true);
  };

  const saveLicense = async () => {
    if (!onLicenseSave) return;
    await onLicenseSave(asset.id, {
      license: { status: form.status, label: form.label.trim(), note: form.note.trim() },
      restrictions: form.restrictions
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      reason: form.reason.trim(),
    });
    setLicenseOpen(false);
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
          <section>
            <h3>用途与边界</h3>
            <p>{asset.description}</p>
            {(asset as AssetManifest & { recommendedUse?: string }).recommendedUse ? (
              <p className="aw-muted">{(asset as AssetManifest & { recommendedUse?: string }).recommendedUse}</p>
            ) : null}
          </section>

          <section>
            <h3>状态与标识</h3>
            <dl className="aw-kv">
              <dt>状态</dt>
              <dd>{STATUS_LABEL[asset.status] || asset.status}</dd>
              <dt>许可标记</dt>
              <dd>
                {LICENSE_LABEL[license?.status || "unclear"]}
                {asset.licenseOverridden ? <span className="aw-chip aw-chip-warn">自定义</span> : null}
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
                <dt>许可</dt>
                <dd>{license?.label || "未登记"}</dd>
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
            <h3>来源与许可</h3>
            <dl className="aw-kv">
              <dt>许可状态</dt>
              <dd className={`aw-license is-${license?.status || "unclear"}`}>{LICENSE_LABEL[license?.status || "unclear"]}</dd>
              <dt>许可说明</dt>
              <dd>{license?.label || "未登记"}</dd>
              {license?.path ? (
                <>
                  <dt>许可文件</dt>
                  <dd>
                    <code>{license.path}</code>
                  </dd>
                </>
              ) : null}
              {asset.source?.project ? (
                <>
                  <dt>来源项目</dt>
                  <dd>{asset.source.project}</dd>
                </>
              ) : null}
              {asset.source?.version ? (
                <>
                  <dt>来源版本</dt>
                  <dd>{asset.source.version}</dd>
                </>
              ) : null}
            </dl>
            {license?.note ? <p className="aw-warn">{license.note}</p> : null}
            {asset.licenseOverridden ? (
              <p className="aw-hint">这是自定义标记，保存在 data/asset-overrides.json，不改动第三方 LICENSE 原文。</p>
            ) : null}
            {onLicenseSave ? (
              <button type="button" className="aw-btn aw-btn-ghost" onClick={openLicense}>
                调整许可标记
              </button>
            ) : null}
          </section>

          {asset.restrictions?.length ? (
            <section>
              <h3>使用限制</h3>
              <ul className="aw-list">
                {asset.restrictions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}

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

        {licenseOpen ? (
          <div className="aw-modal-backdrop" role="presentation" onClick={() => setLicenseOpen(false)}>
            <div className="aw-modal" role="dialog" aria-modal="true" aria-label="调整许可标记" onClick={(event) => event.stopPropagation()}>
              <h2>调整许可标记 · {asset.name}</h2>
              <p className="aw-muted">
                这只改工作台里的展示标记与使用限制，不会修改第三方 LICENSE 或源码。请在说明里写清依据，例如作者授权记录或内部决策。
              </p>
              <label className="aw-field">
                <span className="aw-field-head">许可状态</span>
                <select
                  className="aw-field-input"
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as LicenseInfo["status"] })}
                >
                  <option value="unclear">未核实</option>
                  <option value="self">自有素材</option>
                  <option value="verified">已核实许可</option>
                  <option value="restricted">受限使用</option>
                </select>
              </label>
              <label className="aw-field">
                <span className="aw-field-head">展示标签</span>
                <input className="aw-field-input" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">许可说明</span>
                <textarea
                  className="aw-field-input aw-field-textarea"
                  rows={2}
                  value={form.note}
                  onChange={(event) => setForm({ ...form, note: event.target.value })}
                />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">使用限制（每行一条，可清空）</span>
                <textarea
                  className="aw-field-input aw-field-textarea"
                  rows={4}
                  value={form.restrictions}
                  onChange={(event) => setForm({ ...form, restrictions: event.target.value })}
                />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">调整依据（写进覆盖记录）</span>
                <input
                  className="aw-field-input"
                  value={form.reason}
                  placeholder="例：2026-12-02 作者在聊天中确认允许本项目使用"
                  onChange={(event) => setForm({ ...form, reason: event.target.value })}
                />
              </label>
              <div className="aw-modal-actions">
                <button type="button" className="aw-btn aw-btn-ghost" onClick={() => setLicenseOpen(false)}>
                  取消
                </button>
                <button type="button" className="aw-btn aw-btn-primary" onClick={saveLicense}>
                  保存标记
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <footer className="aw-drawer-foot">
          <button type="button" className="aw-btn aw-btn-ghost" onClick={onClose}>
            关闭
          </button>
          {asset.type === "component" || asset.type === "motion" ? (
            <button type="button" className="aw-btn aw-btn-primary" onClick={() => onOpenGallery(asset)}>
              在开发画廊打开
            </button>
          ) : null}
        </footer>
      </aside>
    </div>
  );
}
