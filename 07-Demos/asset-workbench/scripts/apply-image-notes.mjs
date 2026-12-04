// AI署名: doubao | 2026-12-04 | 把画面标注写回素材索引，并生成 AI 可读的素材清单
// 用法：node scripts/apply-image-notes.mjs [--dry]
import fs from "node:fs";
import path from "node:path";

const WB = "D:/Dev/AIVisualDesignSystem/07-Demos/asset-workbench";
const INDEX = path.join(WB, "data/library/images.json");
const NOTES = path.join(WB, "data/library/image-notes.json");
const CATALOG = "D:/Dev/AIVisualDesignSystem/docs/素材库清单.md";

const dry = process.argv.includes("--dry");
const index = JSON.parse(fs.readFileSync(INDEX, "utf8"));
const notes = JSON.parse(fs.readFileSync(NOTES, "utf8")).notes || {};

const CATEGORY_OF = {
  "00_参考图": "参考图",
  "10_背景": "背景",
  "20_人物": "人物",
  "30_道具": "道具",
  "40_UI": "UI 元素",
  "50_版式": "版式",
  "_试单_太极": "试单",
  "_源": "源文件",
  "_缩略图": "缩略图",
};

function categoryOf(relPath) {
  const parts = String(relPath || "").split("/");
  if (parts[0] === "generated") return "生成素材";
  return CATEGORY_OF[parts[1]] || parts[1] || "未分类";
}

// 目录里的语义化的分类（背景/人物/道具...）优先于「素材库」这种兜底分组
function groupOf(relPath) {
  const parts = String(relPath || "").split("/");
  const cat = CATEGORY_OF[parts[1]];
  if (!cat) return null;
  if (cat === "缩略图" || cat === "源文件") return "衍生文件";
  return cat;
}

let annotated = 0;
let inherited = 0;
let derived = 0;
const byHash = new Map();

// 幂等：每次从文件名重新推导，避免上一轮写进去的标题/标注残留
for (const entry of index.entries) {
  delete entry.visual;
  delete entry.derived;
  const fileName = entry.technical?.fileName;
  if (fileName) entry.name = fileName.replace(/\.[^.]+$/, "");
}

// 先处理有直接标注的
for (const entry of index.entries) {
  const note = notes[entry.relPath];
  if (!note) continue;
  entry.name = note.title;
  entry.description = note.summary;
  entry.category = categoryOf(entry.relPath);
  const group = groupOf(entry.relPath);
  if (group) entry.group = group;
  const tags = new Set([...(entry.tags || []).filter((t) => t !== "素材库"), ...(note.keywords || [])]);
  entry.tags = [...tags];
  entry.visual = {
    summary: note.summary,
    keywords: note.keywords || [],
    usage: note.usage || "",
    textInImage: note.textInImage || "",
    by: "ai-vision",
    updatedAt: "2026-12-04",
  };
  annotated += 1;
  if (entry.technical?.hash) byHash.set(entry.technical.hash, entry.visual);
}

// 同 hash 的副本继承标注
for (const entry of index.entries) {
  if (entry.visual) continue;
  const shared = entry.technical?.hash ? byHash.get(entry.technical.hash) : null;
  if (!shared) continue;
  entry.visual = { ...shared };
  entry.description = shared.summary;
  if (!entry.name || /^[A-Z_0-9-]+$/.test(entry.name)) entry.name = `${entry.name}（副本）`;
  inherited += 1;
}

// 缩略图 / 源文件：标成衍生，避免和正式素材混排时看不懂
for (const entry of index.entries) {
  const rel = String(entry.relPath || "");
  const isThumb = rel.startsWith("素材库/_缩略图/");
  const isRaw = rel.startsWith("素材库/_源/");
  if (!isThumb && !isRaw) continue;
  const stem = (entry.technical?.fileName || rel).replace(/\.[^.]+$/, "");
  entry.derived = { kind: isThumb ? "thumb" : "raw" };
  entry.category = isThumb ? "缩略图" : "源文件";
  entry.group = "衍生文件";
  if (!entry.visual) {
    entry.name = `${isThumb ? "缩略图" : "源文件"} · ${stem}`;
    entry.description = isThumb
      ? "正式素材的列表用缩略图，内容与同名正式文件一致；不要当独立素材用。"
      : "正式素材的原始输出文件，命名沿用旧短名；正式使用请取「背景 / 人物 / 道具 / UI 元素 / 版式」里的同名文件。";
    entry.tags = [...new Set([...(entry.tags || []).filter((t) => t !== "素材库"), isThumb ? "缩略图" : "源文件"])];
  }
  derived += 1;
}

index.updatedAt = new Date().toISOString();

// ---- 生成 AI 可读清单
const order = ["参考图", "背景", "人物", "道具", "UI 元素", "版式", "试单"];
const main = index.entries
  .filter((entry) => entry.visual && !entry.derived)
  .sort((a, b) => {
    const ai = order.indexOf(a.category);
    const bi = order.indexOf(b.category);
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || String(a.relPath).localeCompare(String(b.relPath), "zh");
  });

const lines = [];
lines.push("# 素材库清单");
lines.push("");
lines.push("> AI署名: doubao | 2026-12-04 | 由 `scripts/apply-image-notes.mjs` 自动生成，改素材后重跑脚本即可。");
lines.push(">");
lines.push("> 用途：AI 读这份清单就能知道每张图是什么，不必再调识图工具。每行给出一句话画面说明、关键词、适合用途与图上文字。");
lines.push("");
lines.push(`共 ${main.length} 张已标注素材（另有 ${index.entries.length - main.length} 条缩略图/源文件/未标注条目，见文末）。`);
lines.push("");
let currentCat = "";
for (const entry of main) {
  if (entry.category !== currentCat) {
    currentCat = entry.category;
    lines.push("");
    lines.push(`## ${currentCat}`);
    lines.push("");
    lines.push("| 名称 | 画面说明 | 关键词 | 适合用途 | 图上文字 | 尺寸 | 路径 |");
    lines.push("| --- | --- | --- | --- | --- | --- | --- |");
  }
  const v = entry.visual || {};
  const dims = `${entry.technical?.width ?? "?"}×${entry.technical?.height ?? "?"}`;
  const esc = (s) => String(s || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
  lines.push(
    `| ${esc(entry.name)} | ${esc(entry.description)} | ${esc((v.keywords || []).join("、"))} | ${esc(v.usage)} | ${esc(v.textInImage) || "—"} | ${dims} | \`${entry.relPath}\` |`,
  );
}

const rest = index.entries.filter((entry) => !entry.visual || entry.derived);
if (rest.length) {
  lines.push("");
  lines.push("## 未标注 / 衍生条目");
  lines.push("");
  lines.push("| 名称 | 类型 | 说明 | 路径 |");
  lines.push("| --- | --- | --- | --- |");
  for (const entry of rest) {
    const kind = entry.derived?.kind === "thumb" ? "缩略图" : entry.derived?.kind === "raw" ? "源文件" : "未标注";
    lines.push(`| ${entry.name} | ${kind} | ${String(entry.description || "").replace(/\|/g, "\\|")} | \`${entry.relPath}\` |`);
  }
}
lines.push("");

const summary = {
  total: index.entries.length,
  annotated,
  inherited,
  derived,
  catalogRows: main.length,
  catalog: CATALOG,
};

if (!dry) {
  fs.writeFileSync(INDEX, JSON.stringify(index, null, 2) + "\n", "utf8");
  fs.writeFileSync(CATALOG, lines.join("\n"), "utf8");
}
console.log(JSON.stringify(summary, null, 2));
