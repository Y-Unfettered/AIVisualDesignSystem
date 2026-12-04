// AI署名: doubao | 2026-12-04 | 台账字段落地检查：manifest 里的源码/文档/来源路径是否真实存在
// 用法：node scripts/check-asset-files.mjs
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wbDir = path.resolve(here, "..");
const repoRoot = path.resolve(wbDir, "../..");
const manifestsDir = path.join(wbDir, "data", "manifests");
const outFile = path.join(wbDir, "data", "asset-file-check.json");

const exists = async (p) => {
  if (!p) return "missing";
  try {
    const st = await fs.stat(path.join(repoRoot, p));
    return st.isFile() ? "file" : st.isDirectory() ? "dir" : "other";
  } catch {
    return "missing";
  }
};

const rows = [];
for (const dir of ["motion", "internal", "component"]) {
  const list = await fs.readdir(path.join(manifestsDir, dir)).catch(() => []);
  for (const name of list) {
    if (!name.endsWith(".json")) continue;
    const doc = JSON.parse(await fs.readFile(path.join(manifestsDir, dir, name), "utf8"));
    const implPath = doc.implementation?.path || "";
    const srcPath = doc.source?.path || "";
    const docPath = doc.documentation?.path || "";
    const problems = [];
    const implKind = await exists(implPath);
    const srcKind = await exists(srcPath);
    const docKind = await exists(docPath);
    if (implPath && implKind === "missing") problems.push(`实现文件缺失：${implPath}`);
    if (srcPath && srcKind === "missing") problems.push(`来源副本缺失：${srcPath}`);
    if (docPath && docKind === "missing") problems.push(`文档缺失：${docPath}`);
    if (!doc.source?.pageUrl && doc.source?.site && doc.source.site !== "AIVisualDesignSystem") problems.push("第三方资产缺页面链接");
    if (!doc.source?.originalName) problems.push("缺站点内原名");
    rows.push({
      name: doc.name,
      type: doc.type,
      site: doc.source?.site || "",
      originalName: doc.source?.originalName || "",
      pageUrl: doc.source?.pageUrl || "",
      implPath,
      srcKind,
      docKind,
      problems,
    });
  }
}

const bad = rows.filter((r) => r.problems.length);
await fs.writeFile(outFile, `${JSON.stringify({ checkedAt: new Date().toISOString(), total: rows.length, bad: bad.length, rows }, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ out: path.relative(repoRoot, outFile), total: rows.length, bad: bad.length, detail: bad.map((b) => `${b.name}: ${b.problems.join(" / ")}`) }, null, 2));
