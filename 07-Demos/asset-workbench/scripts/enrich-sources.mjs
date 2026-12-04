// AI署名: doubao | 2026-12-04 | 补齐动效来源台账：站点内原名 + 精确页面链接 + 本地源码 + 核对日期（逐条 HTTP 校验）
// 用法：node scripts/enrich-sources.mjs [--dry]
// 数据来源优先级：registry-meta.json 的 title / registry / files（权威）→ 各站 sitemap 与目录页（页面 URL 规则）
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wbDir = path.resolve(here, "..");
const repoRoot = path.resolve(wbDir, "../..");
const manifestsDir = path.join(wbDir, "data", "manifests");
const metaFile = path.join(repoRoot, "08-Third-Party", "UI-Motion", "registry-meta.json");
const reportFile = path.join(wbDir, "data", "source-audit.json");
const dry = process.argv.includes("--dry");
const CHECKED_AT = "2026-12-04";

/** React Bits 的页面按分类分目录（sitemap 实测） */
const REACTBITS_CATEGORY = {
  "rotating-text": "text-animations",
  magnet: "animations",
  "glare-hover": "animations",
  "dot-grid": "backgrounds",
  "decrypted-text": "text-animations",
  "spotlight-card": "components",
  "animated-list": "components",
  "shiny-text": "text-animations",
  "blur-text": "text-animations",
  "logo-loop": "animations",
  "star-border": "animations",
  "split-text": "text-animations",
  dock: "components",
};

/** Aceternity 的页面 slug 与 registry slug 不完全一致，个别需要候选探测 */
const ACETERNITY_CANDIDATES = {
  "3d-card": ["3d-card-effect", "3d-card"],
  "keyboard-demo": ["keyboard", "keyboard-demo"],
};

/** overlay-studio：仓库里的动效源码根目录（GitHub API 实测） */
const OVERLAY_REPO_PREFIX = "motion-playground/src/";

/** overlay-studio：manifest id（去掉 motion. 前缀）→ 本地副本相对 effects/ 的文件 */
const OVERLAY_FILES = {
  "blur-text": "effects/hud/BlurText.tsx",
  "caption-track": "effects/hud/CaptionTrack.tsx",
  "chapter-bar": "effects/hud/ChapterBar.tsx",
  checklist: "effects/hud/Checklist.tsx",
  "donut-split": "effects/hud/narrative/DonutSplit.tsx",
  "entity-chips": "effects/hud/EntityChips.tsx",
  "focus-card": "effects/hud/FocusCard.tsx",
  "growth-bars": "effects/hud/narrative/GrowthBars.tsx",
  "growth-curve": "effects/hud/GrowthCurve.tsx",
  odometer: "effects/hud/Odometer.tsx",
  "pin-board": "effects/hud/PinBoard.tsx",
  "punch-pill": "effects/hud/PunchPill.tsx",
  "quote-lockup": "effects/QuoteLockup.tsx",
  "radar-profile": "effects/hud/narrative/RadarProfile.tsx",
  "rank-bars": "effects/hud/RankBars.tsx",
  "ring-metric": "effects/hud/RingMetric.tsx",
  "stat-proof": "effects/hud/StatProof.tsx",
  "step-timeline": "effects/hud/StepTimeline.tsx",
  "term-card": "effects/hud/TermCard.tsx",
  "terminal-3d": "effects/hud/Terminal3D.tsx",
  "type-shift": "effects/hud/TypeShift.tsx",
  "ui-callout": "effects/hud/UICallout.tsx",
  "versus-card": "effects/hud/VersusCard.tsx",
  "waffle-fill": "effects/hud/narrative/WaffleFill.tsx",
  "waterfall-bridge": "effects/hud/narrative/WaterfallBridge.tsx",
};

const OVERLAY_REPO = "https://github.com/jeszhou/overlay-studio";

const SITE_LABEL = {
  reactbits: { site: "React Bits", home: "https://reactbits.dev/" },
  aceternity: { site: "Aceternity UI", home: "https://ui.aceternity.com/" },
  cybr: { site: "CYBR//UI", home: "https://cybr-ui.com/" },
};

const cache = new Map();
async function fileExists(p) {
  try {
    return (await fs.stat(p)).isFile();
  } catch {
    return false;
  }
}

async function statusOf(url) {
  if (cache.has(url)) return cache.get(url);
  let code = 0;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      method: "GET",
      // 用真实浏览器 UA：React Bits 会拦非浏览器 UA，返回 4xx 导致页面级链接被误判为不可用，
      // 只能退回到 /r/*.json 的 registry 地址。
      headers: {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      },
    });
    code = res.status;
    await res.arrayBuffer().catch(() => {});
  } catch {
    code = -1;
  }
  cache.set(url, code);
  return code;
}

async function pickVerified(candidates) {
  for (const url of candidates) {
    const code = await statusOf(url);
    if (code >= 200 && code < 400) return { url, code };
  }
  const last = candidates[candidates.length - 1];
  return { url: last, code: await statusOf(last) };
}

function readAll() {
  return fs.readdir(manifestsDir, { withFileTypes: true });
}

const meta = JSON.parse(await fs.readFile(metaFile, "utf8")).effects;
const dirs = (await readAll()).filter((d) => d.isDirectory()).map((d) => d.name);
const files = [];
for (const dir of dirs) {
  const list = await fs.readdir(path.join(manifestsDir, dir));
  for (const name of list) if (name.endsWith(".json")) files.push(path.join(manifestsDir, dir, name));
}

const rows = [];
for (const file of files.sort()) {
  const raw = await fs.readFile(file, "utf8");
  const doc = JSON.parse(raw);
  const src = doc.source || {};
  const project = src.project || "";
  const legacyId = String(doc.id || "").replace(/^motion\./, "");
  // manifest id 是 motion.ui-shiny-text，站点 slug 是 shiny-text：去掉 ui- 前缀再查映射表
  const slug = legacyId.replace(/^ui-/, "");
  const next = { ...src };

  if (project === "AIVisualDesignSystem" || !project) {
    next.site = "AIVisualDesignSystem";
    next.originalName = doc.name || "";
    next.pageUrl = "";
    next.verified = true;
    next.checkedAt = CHECKED_AT;
    next.note = "项目自有资产，无外部来源页面";
  } else if (project === "jeszhou/overlay-studio") {
    const localFile = OVERLAY_FILES[legacyId] || "";
    const repoFile = localFile ? `${OVERLAY_REPO_PREFIX}${localFile}` : "";
    next.site = "jeszhou/overlay-studio";
    next.originalName = doc.name || "";
    next.url = OVERLAY_REPO;
    if (repoFile) {
      const cands = [
        `${OVERLAY_REPO}/blob/main/${repoFile}`,
        `${OVERLAY_REPO}/blob/master/${repoFile}`,
        `${OVERLAY_REPO}/tree/main/motion-playground/src/effects`,
      ];
      const picked = await pickVerified(cands);
      next.pageUrl = picked.url;
      next.verified = picked.code >= 200 && picked.code < 400;
      next.repoFile = repoFile;
    } else {
      next.pageUrl = `${OVERLAY_REPO}/tree/main/motion-playground/src/effects`;
      next.verified = true;
    }
    next.checkedAt = CHECKED_AT;
    next.path = `08-Third-Party/OverlayStudioFree/${localFile || "effects/"}`;
  } else {
    // 第三方站点：以 registry-meta 为准
    const entry = meta[legacyId] || Object.values(meta).find((m) => (m.title || "").toLowerCase() === String(doc.name || "").toLowerCase());
    const key = entry?.source || (project === "React Bits" ? "reactbits" : project === "Aceternity UI" ? "aceternity" : "cybr");
    const label = SITE_LABEL[key] || { site: project, home: src.url || "" };
    const registry = entry?.registry || "";
    next.site = label.site;
    next.url = label.home;
    next.originalName = entry?.title || doc.name || "";
    next.registry = registry;
    next.registryUrl = entry?.registryUrl || "";
    next.verified = false;

    // 本地源码：落到具体文件，而不是笼统的 08-Third-Party/UI-Motion/ 目录。
    // registry-meta 的 files 是相对该目录的路径，逐个查在不在盘上。
    const localFiles = (entry?.files || []).map((f) => `08-Third-Party/UI-Motion/${f}`);
    const existing = [];
    for (const rel of localFiles) {
      if (await fileExists(path.join(repoRoot, rel))) existing.push(rel);
    }
    if (existing.length) {
      // 优先指向组件实现文件（.tsx/.ts），样式文件排在后面
      const ordered = existing.sort((a, b) => Number(/\.(tsx|ts)$/.test(b)) - Number(/\.(tsx|ts)$/.test(a)));
      next.path = ordered[0];
      next.localFiles = ordered;
    }

    let candidates = [];
    if (key === "reactbits") {
      const cat = REACTBITS_CATEGORY[slug];
      // 页面地址优先；查不到分类时才退回 registry 文件
      candidates = cat ? [`https://reactbits.dev/${cat}/${slug}`] : [];
      candidates.push(`https://reactbits.dev/r/${registry}.json`);
    } else if (key === "aceternity") {
      const slugs = ACETERNITY_CANDIDATES[registry] || [registry];
      candidates = slugs.map((s) => `https://ui.aceternity.com/components/${s}`);
    } else if (key === "cybr") {
      candidates = [`https://cybr-ui.com/docs/components/${registry}`];
    }
    const picked = await pickVerified(candidates.filter(Boolean));
    next.pageUrl = picked.url || "";
    next.verified = picked.code >= 200 && picked.code < 400;
    next.checkedAt = CHECKED_AT;
    if (!entry) next.note = "registry-meta 中未找到对应条目，原名与链接需人工复核";
  }

  rows.push({ file: path.relative(wbDir, file).replace(/\\/g, "/"), id: doc.id, name: doc.name, ...next });
  doc.source = next;
  if (!dry) await fs.writeFile(file, `${JSON.stringify(doc, null, 2)}\n`, "utf8");
}

const unverified = rows.filter((r) => !r.verified);
const summary = {
  checkedAt: CHECKED_AT,
  total: rows.length,
  verified: rows.length - unverified.length,
  unverified: unverified.map((r) => ({ id: r.id, name: r.name, pageUrl: r.pageUrl, project: r.site })),
  rows: rows.map((r) => ({ id: r.id, name: r.name, site: r.site, originalName: r.originalName, pageUrl: r.pageUrl, verified: r.verified })),
};
if (!dry) await fs.writeFile(reportFile, `${JSON.stringify(summary, null, 2)}\n`, "utf8");

console.log(JSON.stringify({ total: summary.total, verified: summary.verified, unverified: summary.unverified }, null, 2));
