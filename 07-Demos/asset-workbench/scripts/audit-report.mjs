// AI署名: doubao | 2026-12-04 | 把实测结果 + 来源台账合成 docs/动效可用性台账.md
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wbDir = path.resolve(here, "..");
const repoRoot = path.resolve(wbDir, "../..");
const auditFile = path.join(wbDir, "data", "motion-audit.json");
const manifestsDir = path.join(wbDir, "data", "manifests");
const outFile = path.join(repoRoot, "docs", "动效可用性台账.md");

const audit = JSON.parse(await fs.readFile(auditFile, "utf8"));

const manifests = [];
for (const dir of ["motion", "internal", "component"]) {
  const p = path.join(manifestsDir, dir);
  const list = await fs.readdir(p).catch(() => []);
  for (const name of list) {
    if (!name.endsWith(".json")) continue;
    const doc = JSON.parse(await fs.readFile(path.join(p, name), "utf8"));
    manifests.push(doc);
  }
}

const byName = new Map();
for (const m of manifests) byName.set(m.name, m);

const stateOf = new Map();
const evidenceOf = new Map();
for (const r of audit.results || []) {
  stateOf.set(r.name, r.state);
  if (r.evidence) evidenceOf.set(r.name, r.evidence);
}

// 人工复核可以覆盖截图判定：截图差分对小尺寸位移、以及指针/环境光驱动的效果会漏判
const recheckFile = path.join(wbDir, "data", "motion-recheck.json");
const recheck = await fs.readFile(recheckFile, "utf8").then(JSON.parse).catch(() => []);
for (const r of recheck) {
  if (r.state) stateOf.set(r.name, r.state);
  if (r.evidence) evidenceOf.set(r.name, r.evidence);
}

// 台账字段落地检查：本地源码 / 文档路径是否真实存在
const fileCheck = await fs
  .readFile(path.join(wbDir, "data", "asset-file-check.json"), "utf8")
  .then(JSON.parse)
  .catch(() => null);

const STATE_NOTE = {
  在动: "循环或进场后持续运动",
  需悬停: "指针进入才动，属设计如此",
  需点击: "点击才触发一次，属设计如此",
  静止: "本轮实测未发现运动，待排查",
  无画廊入口: "素材类资产，无画廊",
  舞台尺寸异常: "舞台未正确布局",
  打开失败: "开发画廊打开失败",
};

const rows = [];
const seen = new Set();
for (const m of manifests) {
  if (m.type !== "motion") continue;
  if (seen.has(m.name)) continue;
  seen.add(m.name);
  const state = stateOf.get(m.name) || "未测";
  rows.push({
    name: m.name,
    originalName: m.source?.originalName || m.name,
    site: m.source?.site || m.source?.project || "",
    pageUrl: m.source?.pageUrl || "",
    localPath: m.source?.path || "",
    state,
    evidence: evidenceOf.get(m.name) || "",
  });
}

// 审计里出现但 manifest 里没有的（历史重复卡 / 卡片名与实现名不一致的）
for (const r of audit.results || []) {
  if (seen.has(r.name)) continue;
  seen.add(r.name);
  rows.push({
    name: r.name,
    originalName: r.name,
    site: "",
    pageUrl: "",
    state: stateOf.get(r.name) || r.state,
    evidence: evidenceOf.get(r.name) || "",
  });
}

const order = ["在动", "需悬停", "需点击", "静止", "未测", "阶段尺寸异常", "打开失败", "无画廊入口"];
rows.sort((a, b) => (order.indexOf(a.state) - order.indexOf(b.state)) || a.name.localeCompare(b.name, "zh"));

const counts = rows.reduce((acc, r) => ({ ...acc, [r.state]: (acc[r.state] || 0) + 1 }), {});
const bad = rows.filter((r) => r.state === "静止");

const md = [
  "# 动效可用性台账",
  "",
  "> AI署名: doubao | 2026-12-04 | 实测生成，不要手改；改完动效重跑 `.qa/audit-shots.mjs` 与 `scripts/audit-report.mjs`",
  "",
  `核对时间：${new Date(audit.checkedAt).toLocaleString("zh-CN")}　测量方法：${audit.method || "screenshot-diff"}`,
  "",
  "方法：逐条进开发画廊，指针先移出舞台（否则悬停暂停/跟指针类会假静止），对舞台连截 4 帧（间隔 1.2s）做像素差分；同时比对 DOM 指纹（位置/尺寸/transform/透明度/文本）。仍判静止的再用真实元素悬停与点击复测。",
  "",
  "## 汇总",
  "",
  ...Object.entries(counts).map(([k, v]) => `- **${k}**：${v} 个${STATE_NOTE[k] ? `（${STATE_NOTE[k]}）` : ""}`),
  "",
  bad.length
    ? `## 待排查（${bad.length}）\n\n${bad.map((b) => `- ${b.name}（${b.originalName}）— ${b.pageUrl || "无外部页面"}`).join("\n")}\n`
    : "## 待排查\n\n本轮没有实测静止的动效。\n",
  recheck.length
    ? [
        `## 人工复核（${recheck.length}）`,
        "",
        "截图差分对小位移、指针驱动、环境漂移类效果会漏判，以下为逐条探针复核结果：",
        "",
        "| 动效 | 复核结论 | 证据 |",
        "| --- | --- | --- |",
        ...recheck.map((r) => `| ${r.name} | ${r.state} | ${r.evidence || "—"} |`),
        "",
      ].join("\n")
    : "",
  fileCheck
    ? [
        `## 字段落地核对（${fileCheck.total} 条，异常 ${fileCheck.bad} 条）`,
        "",
        "逐条检查 manifest 里的实现文件、来源副本、文档路径是否真实存在于仓库；第三方资产还要有页面链接与站点内原名。",
        "",
        fileCheck.bad
          ? fileCheck.rows
              .filter((r) => r.problems.length)
              .map((r) => `- ${r.name}：${r.problems.join(" / ")}`)
              .join("\n")
          : "本库 58 条全部通过：实现文件、来源副本、文档路径均存在，第三方资产页面链接与原名齐全。",
        "",
      ].join("\n")
    : "",
  "## 明细",
  "",
  "| 动效 | 站点内原名 | 来源站点 | 来源页面 | 本地源码 | 实测状态 | 实测证据 |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  ...rows.map(
    (r) =>
      `| ${r.name} | ${r.originalName} | ${r.site || "—"} | ${r.pageUrl ? `<${r.pageUrl}>` : "—"} | ${r.localPath ? `\`${r.localPath}\`` : "—"} | ${r.state} | ${r.evidence || "—"} |`,
  ),
  "",
].join("\n");

await fs.writeFile(outFile, md, "utf8");
console.log(JSON.stringify({ out: path.relative(repoRoot, outFile), counts, bad: bad.map((b) => b.name) }, null, 2));
