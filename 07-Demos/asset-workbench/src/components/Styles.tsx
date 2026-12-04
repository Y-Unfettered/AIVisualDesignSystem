// AI署名: doubao | 2026-12-04 | 风格库：把 01-Design-Systems 的风格做成可复制的风格卡，替代「场景 / 组合」
import React, { useEffect, useMemo, useState } from "react";
import { buildStylePrompt, copyText } from "../lib/prompt";
import { useDrawerScrollLock } from "../lib/useDrawerScrollLock";
import type { StyleRecord } from "../lib/types";

interface Props {
  /** 由 App 统一加载（侧栏要显示计数），这里只负责展示与复制 */
  items: StyleRecord[];
  onToast: (message: string) => void;
}

type CopyTarget = "web" | "video" | "css";

const STATUS_TEXT: Record<string, string> = {
  approved: "已验收",
  draft: "草稿",
  internal: "项目自有",
};

/** 令牌名转中文：卡片和详情里直接读英文 key 太重，能翻的都翻掉 */
const KEY_LABEL: Record<string, string> = {
  canvas: "画布",
  surface: "表面",
  sidebar: "侧栏",
  line: "描边",
  text: "文字",
  muted: "次级文字",
  blue: "强调色",
  blueSoft: "强调底",
  trafficRed: "关闭点",
  trafficYellow: "最小化点",
  trafficGreen: "最大化点",
  tagText: "标签字",
  tagBg: "标签底",
  ink: "墨色",
  cream: "奶油底",
  sticker: "贴片面",
  gray: "浅灰",
  grayMid: "中灰",
  navy: "深蓝",
  gold: "金",
  world: "世界观",
  time: "时间",
  era: "时代",
  style: "风格",
  sound: "声音",
  red: "警示红",
  table: "桌面",
  window: "窗口",
  card: "卡片",
  control: "控件",
  nav: "导航项",
  pill: "标签",
  title: "页面标题",
  crumb: "层级标题",
  body: "正文",
  meta: "次级信息",
  groupLabel: "分组标签",
  subtitle: "字幕",
  fast: "快",
  base: "标准",
  slow: "慢",
  beat: "单帧",
  hold: "停留",
  regular: "常规",
  medium: "中粗",
  semibold: "半粗",
  bold: "粗",
};

const label = (key: string) => KEY_LABEL[key] || key;

/** 色板条：卡面上的第一眼信息，直接反映这套风格的真实取值 */
function PaletteBar({ palette }: { palette: StyleRecord["palette"] }) {
  return (
    <div className="aw-style-palette" aria-label="风格色板">
      {palette.map((item) => (
        <span key={item.key} style={{ background: item.hex }} title={`${item.key} ${item.hex}`} />
      ))}
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="aw-style-meta">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function StyleCard({
  style,
  onOpen,
  onCopy,
  copied,
}: {
  style: StyleRecord;
  onOpen: (style: StyleRecord) => void;
  onCopy: (style: StyleRecord, target: CopyTarget) => void;
  copied: string | null;
}) {
  const sizes = style.typography.sizes.map((item) => `${label(item.key)} ${item.px}`).join(" / ");
  const durations = style.motion.durations.map((item) => `${label(item.key)} ${item.ms}ms`).join(" / ");
  const fontHead = style.typography.family[0] || "未登记";
  return (
    <article className="aw-card aw-style-card">
      <PaletteBar palette={style.palette} />
      <div className="aw-card-body">
        <div className="aw-style-head">
          <h3 className="aw-card-title">{style.name}</h3>
          <span className={`aw-chip aw-chip-status is-${style.status}`}>{STATUS_TEXT[style.status] || style.status}</span>
        </div>
        <p className="aw-card-desc">{style.definition || "尚未写一句话定义"}</p>
        <div className="aw-style-meta-list">
          <MetaRow label="字体" value={`${fontHead}${style.typography.family.length > 1 ? ` 等 ${style.typography.family.length} 项` : ""}`} />
          <MetaRow label="字号" value={sizes} />
          <MetaRow label="圆角" value={style.shape.map((item) => `${label(item.key)} ${item.px}`).join(" / ")} />
          <MetaRow label="动效" value={[durations, style.motion.fps ? `${style.motion.fps}fps` : ""].filter(Boolean).join(" · ")} />
        </div>
        <div className="aw-card-tags">
          {style.keywords.slice(0, 3).map((keyword) => (
            <span key={keyword} className="aw-tag">
              {keyword}
            </span>
          ))}
        </div>
        <div className="aw-card-actions">
          <button type="button" className="aw-btn aw-btn-primary" onClick={() => onCopy(style, "web")}>
            {copied === `${style.id}:web` ? "已复制风格 Prompt" : "复制风格 Prompt"}
          </button>
          <button type="button" className="aw-btn aw-btn-ghost" onClick={() => onOpen(style)}>
            详情
          </button>
        </div>
      </div>
    </article>
  );
}

function StyleDrawer({
  style,
  onClose,
  onCopy,
  copied,
}: {
  style: StyleRecord;
  onClose: () => void;
  onCopy: (style: StyleRecord, target: CopyTarget) => void;
  copied: string | null;
}) {
  useDrawerScrollLock();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="aw-drawer-backdrop" onClick={onClose} role="presentation">
      <aside
        className="aw-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${style.name} 风格详情`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="aw-drawer-head">
          <div>
            <span className="aw-eyebrow">风格库 · {style.slug}</span>
            <h2>{style.name}</h2>
            <p className="aw-muted">
              v{style.version} · {style.updated} · {STATUS_TEXT[style.status] || style.status}
            </p>
          </div>
          <button type="button" className="aw-icon-btn" onClick={onClose} aria-label="关闭">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="aw-drawer-body">
          <section>
            <h3>一句话定义</h3>
            <p>{style.definition || "尚未写定义"}</p>
            {style.note ? <p className="aw-muted">{style.note}</p> : null}
          </section>

          <section>
            <h3>色板 {style.palette.length} 色</h3>
            <div className="aw-style-swatch-grid">
              {style.palette.map((item) => (
                <div key={item.key} className="aw-style-swatch" title={item.key}>
                  <span style={{ background: item.hex }} />
                  <code>{label(item.key)}</code>
                  <em>{item.hex}</em>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3>字体</h3>
            <p className="aw-style-stack">{style.typography.family.join(", ") || "未登记"}</p>
            {style.typography.sizes.length ? (
              <table className="aw-param-table">
                <thead>
                  <tr>
                    <th>档位</th>
                    <th>字号</th>
                  </tr>
                </thead>
                <tbody>
                  {style.typography.sizes.map((item) => (
                    <tr key={item.key}>
                      <td>{label(item.key)}</td>
                      <td>{item.px}px</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {style.typography.rule ? <p>{style.typography.rule}</p> : null}
          </section>

          {style.shape.length ? (
            <section>
              <h3>形状</h3>
              <p>{style.shape.map((item) => `${item.key} ${item.px}px`).join(" · ")}</p>
            </section>
          ) : null}

          {style.shadow.length ? (
            <section>
              <h3>阴影</h3>
              {style.shadow.map((item) => (
                <p key={item.key}>
                  <strong>{item.key}</strong> <code>{item.value}</code>
                  {item.use ? ` — ${item.use}` : ""}
                  {item.derived ? "（派生值）" : ""}
                </p>
              ))}
            </section>
          ) : null}

          {style.motion.durations.length || style.motion.fps ? (
            <section>
              <h3>动效基调</h3>
              <p>
                {style.motion.durations.map((item) => `${label(item.key)} ${item.ms}ms`).join(" · ")}
                {style.motion.fps ? ` · ${style.motion.fps}fps` : ""}
                {style.motion.holdPattern ? ` · 节拍 ${style.motion.holdPattern.join("-")}` : ""}
              </p>
              {style.motion.easings.length ? (
                <p className="aw-muted">{style.motion.easings.map((item) => `${item.key} ${item.value}`).join(" · ")}</p>
              ) : null}
              {style.motion.rule ? <p>{style.motion.rule}</p> : null}
            </section>
          ) : null}

          <section>
            <h3>适用与不适用</h3>
            {style.usage ? <p>适合：{style.usage}</p> : null}
            {style.avoid ? <p>不适合：{style.avoid}</p> : null}
            {style.keywords.length ? <p className="aw-muted">关键词：{style.keywords.join("、")}</p> : null}
          </section>

          <section>
            <h3>已验证搭配</h3>
            {style.verifiedCombos.length ? (
              style.verifiedCombos.map((combo, index) => (
                <p key={index}>
                  <strong>{combo.name || `搭配 ${index + 1}`}</strong>
                  {combo.detail ? ` — ${combo.detail}` : ""}
                </p>
              ))
            ) : (
              <p className="aw-muted">还没有登记。等某套「组件 + 动效 + 参数」在这套风格下验收过，再写进 TOKENS.json 的 library.verifiedCombos。</p>
            )}
          </section>

          <section>
            <h3>字体许可（须可免费商用）</h3>
            {style.fonts.length ? (
              style.fonts.map((font) => (
                <p key={font.family}>
                  <strong>{font.family}</strong>
                  <br />
                  {font.license}
                  {font.commercial ? ` · ${font.commercial}` : ""}
                  {font.bundled ? " · 随仓库打包" : " · 不随仓库打包"}
                </p>
              ))
            ) : (
              <p className="aw-muted">未登记字体许可，补齐前不要对外交付。</p>
            )}
          </section>

          <section>
            <h3>原始文档</h3>
            {style.docs.map((doc) => (
              <p key={doc.path}>
                <code>{doc.path}</code>
              </p>
            ))}
            {style.source.reference ? <p className="aw-muted">来源：{style.source.reference}</p> : null}
          </section>
        </div>

        <footer className="aw-drawer-foot">
          <div className="aw-drawer-foot-actions">
            <button type="button" className="aw-btn aw-btn-primary" onClick={() => onCopy(style, "web")}>
              {copied === `${style.id}:web` ? "已复制网页 Prompt" : "复制网页 Prompt"}
            </button>
            <button type="button" className="aw-btn aw-btn-ghost" onClick={() => onCopy(style, "video")}>
              {copied === `${style.id}:video` ? "已复制视频 Prompt" : "复制视频 Prompt"}
            </button>
            <button type="button" className="aw-btn aw-btn-ghost" onClick={() => onCopy(style, "css")}>
              {copied === `${style.id}:css` ? "已复制 CSS 变量" : "复制 CSS 变量"}
            </button>
            <button type="button" className="aw-btn aw-btn-ghost" onClick={onClose}>
              关闭
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

export function Styles({ items, onToast }: Props) {
  const [active, setActive] = useState<StyleRecord | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((style) =>
      [style.name, style.slug, style.definition, style.usage, style.avoid, ...style.keywords]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [items, query]);

  const copy = async (style: StyleRecord, target: CopyTarget) => {
    const text =
      target === "css" ? style.css || "/* 该风格还没有 TOKENS.css */" : buildStylePrompt(style, target);
    const ok = await copyText(text);
    const label = target === "css" ? "CSS 变量" : target === "web" ? "网页风格 Prompt" : "视频风格 Prompt";
    onToast(ok ? `${style.name} 的${label}已复制（${text.length} 字符）` : "复制失败：浏览器拒绝了剪贴板访问");
    if (!ok) return;
    const key = `${style.id}:${target}`;
    setCopied(key);
    window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1800);
  };

  return (
    <main className="aw-assets">
      <header className="aw-assets-head">
        <div className="aw-title-block">
          <span className="aw-eyebrow">风格库 · 给模型的一层约束</span>
          <h1>风格库</h1>
          <p className="aw-muted">
            {items.length} 套风格，令牌来自 <code>01-Design-Systems/*/TOKENS.json</code>。复制出去就是一段可粘贴的风格约束；具体用哪个组件、哪个动效，做的时候再说。
          </p>
        </div>
        <div className="aw-head-actions">
          <input
            className="aw-search"
            type="search"
            placeholder="搜索风格、关键词、适用场景"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="搜索风格"
          />
        </div>
      </header>

      {filtered.length ? (
        <section className="aw-grid" aria-label="风格列表">
          {filtered.map((style) => (
            <StyleCard key={style.id} style={style} onOpen={setActive} onCopy={copy} copied={copied} />
          ))}
        </section>
      ) : (
        <div className="aw-empty-state">
          <h2>{items.length ? "没有匹配的风格" : "风格库是空的"}</h2>
          <p>
            {items.length
              ? "试试清空搜索。"
              : "先在 01-Design-Systems 下建一套带 TOKENS.json 的风格，再跑 npm run styles。"}
          </p>
        </div>
      )}

      {active ? <StyleDrawer style={active} onClose={() => setActive(null)} onCopy={copy} copied={copied} /> : null}
    </main>
  );
}
