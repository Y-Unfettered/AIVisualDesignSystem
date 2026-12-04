// AI署名: doubao | 2026-12-04 | 把 01-Design-Systems 的风格令牌归一成风格库索引与 AI 可读清单
// 用法：node scripts/build-styles.mjs [--dry]
import fs from "node:fs";
import path from "node:path";

const WB = "D:/Dev/AIVisualDesignSystem/07-Demos/asset-workbench";
const REPO = "D:/Dev/AIVisualDesignSystem";
const ROOT = path.join(REPO, "01-Design-Systems");
const OUT = path.join(WB, "data/library/styles.json");
const CATALOG = path.join(REPO, "docs/风格库清单.md");

const dry = process.argv.includes("--dry");

const num = (value) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const match = /^-?[\d.]+/.exec(String(value ?? ""));
  return match ? Number(match[0]) : null;
};

const entries = (value) =>
  value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : [];

function normalizeShape(tokens) {
  const shape = [];
  for (const [key, value] of entries(tokens.shape)) {
    if (key.startsWith("_")) continue;
    if (key === "rule") continue;
    const px = num(value);
    if (px !== null) shape.push({ key, px });
  }
  // 旧版令牌把圆角写成扁平的 radius / radiusSmall
  if (!shape.length) {
    if (num(tokens.radius) !== null) shape.push({ key: "window", px: num(tokens.radius) });
    if (num(tokens.radiusSmall) !== null) shape.push({ key: "control", px: num(tokens.radiusSmall) });
  }
  return shape;
}

function normalizeShadow(tokens) {
  const out = [];
  for (const [key, value] of entries(tokens.shadow)) {
    if (key.startsWith("_") || key === "rule") continue;
    if (typeof value === "string") out.push({ key, value, use: "", derived: false });
    else if (value && typeof value === "object" && value.value) {
      out.push({ key, value: String(value.value), use: value.use || "", derived: value.derived === true });
    }
  }
  return out;
}

function normalizeMotion(tokens) {
  const motion = tokens.motion || {};
  const durations = entries(motion.duration)
    .map(([key, value]) => ({ key, ms: num(value) }))
    .filter((item) => item.ms !== null);
  const easings = entries(motion.easing).map(([key, value]) => ({ key, value: String(value) }));
  return {
    durations,
    easings,
    distance: motion.distance || "",
    rule: motion.rule || "",
    fps: num(tokens.render?.fps),
    holdPattern: Array.isArray(tokens.render?.holdPattern) ? tokens.render.holdPattern : null,
  };
}

function readDoc(slug, file) {
  const abs = path.join(ROOT, slug, file);
  return fs.existsSync(abs) ? { label: file, path: `01-Design-Systems/${slug}/${file}` } : null;
}

function collect() {
  const styles = [];
  for (const dir of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const slug = dir.name;
    const tokensPath = path.join(ROOT, slug, "TOKENS.json");
    if (!fs.existsSync(tokensPath)) continue;
    let tokens;
    try {
      tokens = JSON.parse(fs.readFileSync(tokensPath, "utf8"));
    } catch (error) {
      console.error(`跳过 ${slug}：TOKENS.json 解析失败（${error.message}）`);
      continue;
    }
    const lib = tokens.library || {};
    const typography = tokens.typography || {};
    const family = typography.sans || typography.serif || typography.family || [];
    styles.push({
      id: `style.${slug.toLowerCase()}`,
      slug,
      name: lib.name || tokens.label || slug,
      label: tokens.label || slug,
      status: tokens.status || "draft",
      version: tokens.version || "",
      updated: tokens.updated || "",
      definition: lib.definition || "",
      keywords: Array.isArray(lib.keywords) ? lib.keywords : [],
      usage: lib.usage || "",
      avoid: lib.avoid || "",
      note: lib.note || "",
      verifiedCombos: Array.isArray(lib.verifiedCombos) ? lib.verifiedCombos : [],
      source: tokens.source || {},
      palette: entries(tokens.color).map(([key, value]) => ({ key, hex: String(value) })),
      typography: {
        family: Array.isArray(family) ? family : [String(family)],
        sizes: entries(typography.sizes)
          .map(([key, value]) => ({ key, px: num(value) }))
          .filter((item) => item.px !== null),
        weights: entries(typography.weights)
          .map(([key, value]) => ({ key, weight: num(value) }))
          .filter((item) => item.weight !== null),
        lineHeight: num(typography.lineHeight),
        rule: typography.rule || "",
      },
      shape: normalizeShape(tokens),
      shadow: normalizeShadow(tokens),
      motion: normalizeMotion(tokens),
      spacing: Array.isArray(tokens.spacing) ? tokens.spacing.map(num).filter((n) => n !== null) : [],
      // 视频类风格（纸艺定格）的舞台与机位规则直接透传，视频 Prompt 要用
      stage: tokens.stage || null,
      camera: tokens.camera || null,
      render: tokens.render || null,
      fonts: (Array.isArray(tokens.fonts) ? tokens.fonts : []).map((font) => ({
        family: font.family,
        license: font.license || "",
        commercial: font.commercial || "",
        bundled: font.bundled === true,
        source: font.source || "",
      })),
      docs: ["STYLE.md", "TOKENS.json", "TOKENS.css", "USAGE.md", "README.md"].map((file) => readDoc(slug, file)).filter(Boolean),
      // 原样带上 TOKENS.css，卡片上的「复制 CSS 变量」直接复制它，避免二次转写走样
      css: (() => {
        const cssPath = path.join(ROOT, slug, "TOKENS.css");
        return fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8").trim() : "";
      })(),
    });
  }
  styles.sort((a, b) => a.slug.localeCompare(b.slug));
  return styles;
}

function markdown(styles) {
  const lines = [
    "# 风格库清单",
    "",
    "> 由 `07-Demos/asset-workbench/scripts/build-styles.mjs` 从 `01-Design-Systems/*/TOKENS.json` 生成，不要手改。",
    "> 给 AI 直接读：先看一句话定义与色板，需要细节再按需读对应 `STYLE.md`。",
    "",
    `共 ${styles.length} 套风格。`,
    "",
  ];
  for (const style of styles) {
    lines.push(`## ${style.name}（${style.slug}）`, "");
    lines.push(`- 状态：${style.status === "approved" ? "已验收" : "草稿"} · 版本 ${style.version} · 更新 ${style.updated}`);
    if (style.definition) lines.push(`- 一句话：${style.definition}`);
    if (style.keywords.length) lines.push(`- 关键词：${style.keywords.join("、")}`);
    if (style.usage) lines.push(`- 适合：${style.usage}`);
    if (style.avoid) lines.push(`- 不适合：${style.avoid}`);
    if (style.palette.length) lines.push(`- 色板：${style.palette.map((item) => `${item.key} \`${item.hex}\``).join(" · ")}`);
    if (style.typography.sizes.length) {
      const sizes = style.typography.sizes.map((item) => `${item.key} ${item.px}px`).join(" / ");
      lines.push(`- 字体：${style.typography.family.join(", ")}；字号 ${sizes}`);
    }
    if (style.shape.length) lines.push(`- 圆角：${style.shape.map((item) => `${item.key} ${item.px}px`).join(" / ")}`);
    if (style.shadow.length) lines.push(`- 阴影：${style.shadow.map((item) => `\`${item.value}\``).join(" / ")}`);
    if (style.motion.durations.length) {
      const durations = style.motion.durations.map((item) => `${item.key} ${item.ms}ms`).join(" / ");
      const easings = style.motion.easings.map((item) => `${item.key} \`${item.value}\``).join(" / ");
      lines.push(`- 动效：${durations}${easings ? `；${easings}` : ""}${style.motion.fps ? `；${style.motion.fps}fps` : ""}`);
    }
    if (style.typography.rule) lines.push(`- 排版规则：${style.typography.rule}`);
    if (style.motion.rule) lines.push(`- 动效规则：${style.motion.rule}`);
    const freeFonts = style.fonts.filter((font) => font.commercial);
    if (freeFonts.length) lines.push(`- 字体许可：${freeFonts.map((font) => `${font.family}（${font.license}）`).join("；")}`);
    if (style.docs.length) lines.push(`- 文档：${style.docs.map((doc) => `\`${doc.path}\``).join("、")}`);
    lines.push("");
  }
  return `${lines.join("\n")}\n`;
}

const styles = collect();
const payload = {
  schemaVersion: "0.1.0",
  generatedBy: "scripts/build-styles.mjs",
  source: "01-Design-Systems/*/TOKENS.json",
  updatedAt: new Date().toISOString(),
  styles,
};

if (dry) {
  console.log(`[dry] 识别到 ${styles.length} 套风格：${styles.map((style) => style.slug).join(", ")}`);
  for (const style of styles) {
    console.log(
      `  - ${style.name}: ${style.palette.length} 色 / ${style.typography.sizes.length} 字号 / ${style.shape.length} 圆角 / ` +
        `${style.shadow.length} 阴影 / ${style.motion.durations.length} 时长 / ${style.fonts.length} 字体`,
    );
  }
} else {
  fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  fs.writeFileSync(CATALOG, markdown(styles), "utf8");
  console.log(`已写入 ${path.relative(REPO, OUT)}（${styles.length} 套风格）`);
  console.log(`已写入 ${path.relative(REPO, CATALOG)}`);
}
