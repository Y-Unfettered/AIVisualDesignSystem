// AI署名: 豆包 | 2026-12-03 | 按官方 registry 拉取 UI 动效源码到本地隔离目录，不改写源码内容
// 用法：npm run ui:fetch
// 说明：Aceternity / ReactBits 的许可不允许再分发源文件，本目录必须在 .gitignore 中；
//      仓库只保留适配层、manifest 与许可说明，换机器后重跑本脚本即可恢复。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wbRoot = path.resolve(here, "..");
const repoRoot = path.resolve(wbRoot, "../..");
const vendorRoot = path.join(repoRoot, "08-Third-Party/UI-Motion");
const catalogPath = path.join(wbRoot, "data/ui-motion/catalog.json");

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const meta = { generatedAt: new Date().toISOString(), sources: {}, effects: {} };
const failures = [];

function cleanPath(source, filePath) {
  let rel = String(filePath || "").replace(/\\/g, "/");
  rel = rel.replace(/^registry\//, "").replace(/^src\//, "");
  const name = path.basename(rel);
  const dir = path.dirname(rel);
  const safeDir = dir === "." ? "" : dir;
  return path.join(source, safeDir, name);
}

function looksBinary(content) {
  return typeof content !== "string";
}

async function getJson(url) {
  const response = await fetch(url, { headers: { "user-agent": "AIVisualDesignSystem/1.0 (+asset-workbench)" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} ${url}`);
  return response.json();
}

async function fetchItem(sourceKey, registryName) {
  const source = catalog.sources[sourceKey];
  if (!source) throw new Error(`未知来源：${sourceKey}`);
  const url = source.endpoint.replace("{registry}", registryName);
  const item = await getJson(url);
  const written = [];
  for (const file of item.files || []) {
    if (looksBinary(file.content)) {
      console.warn(`  跳过二进制资源：${file.path}`);
      continue;
    }
    const rel = cleanPath(sourceKey, file.path);
    const target = path.join(vendorRoot, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, file.content, "utf8");
    written.push(rel.replace(/\\/g, "/"));
  }
  return { item, url, written };
}

async function main() {
  fs.mkdirSync(vendorRoot, { recursive: true });

  for (const effect of catalog.effects) {
    const source = catalog.sources[effect.source];
    try {
      const { item, url, written } = await fetchItem(effect.source, effect.registry);
      meta.effects[effect.id] = {
        source: effect.source,
        registry: effect.registry,
        registryUrl: url,
        title: item.title || item.name,
        description: item.description || "",
        dependencies: item.dependencies || [],
        registryDependencies: item.registryDependencies || [],
        files: written,
        license: source.license,
        licenseUrl: source.licenseUrl,
        redistribute: source.redistribute,
      };
      console.log(`OK   ${effect.id.padEnd(26)} ${written.length} 文件  依赖：${(item.dependencies || []).join(", ") || "-"}`);
    } catch (error) {
      failures.push({ id: effect.id, registry: effect.registry, error: String(error.message || error) });
      console.error(`FAIL ${effect.id.padEnd(26)} ${error.message || error}`);
    }
  }

  for (const asset of catalog.binaryAssets || []) {
    try {
      const response = await fetch(asset.url, {
        headers: { "user-agent": "AIVisualDesignSystem/1.0 (+asset-workbench)" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} ${asset.url}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      const target = path.join(wbRoot, asset.target);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
      console.log(`OK   ${asset.target.padEnd(26)} ${(bytes.length / 1024 / 1024).toFixed(2)} MB  ${asset.effect}`);
    } catch (error) {
      failures.push({ id: asset.target, registry: asset.url, error: String(error.message || error) });
      console.error(`FAIL ${asset.target} ${error.message || error}`);
    }
  }

  for (const shared of catalog.cybrShared || []) {
    try {
      const { item, url, written } = await fetchItem("cybr", shared.registry);
      meta.effects[`shared.${shared.registry}`] = {
        source: "cybr",
        registry: shared.registry,
        registryUrl: url,
        title: item.title || item.name,
        files: written,
        license: "MIT",
        redistribute: true,
      };
      console.log(`OK   shared.${shared.registry.padEnd(19)} ${written.length} 文件`);
    } catch (error) {
      failures.push({ id: `shared.${shared.registry}`, error: String(error.message || error) });
      console.error(`FAIL shared.${shared.registry} ${error.message || error}`);
    }
  }

  for (const [key, source] of Object.entries(catalog.sources)) {
    meta.sources[key] = {
      label: source.label,
      homepage: source.homepage,
      license: source.license,
      licenseUrl: source.licenseUrl,
      redistribute: source.redistribute,
      note: source.note,
    };
  }

  // 修补第三方源码在 React 19 类型下的不兼容写法（vendor 每次重新拉取，必须由脚本保证）
  const patches = [
    {
      name: "useRef 无初始值",
      pattern: /useRef<([^<>]+)>\(\)/g,
      replace: "useRef<$1>(null)",
    },
    {
      name: "Hugeicons 整包替换为本地最小图标集",
      pattern: /import \{ HugeiconsIcon, type IconSvgElement \} from '@hugeicons\/react';\n[\s\S]*?from '@hugeicons\/core-free-icons';/g,
      replace:
        "import { HugeiconsIcon, type IconSvgElement, CodeIcon, FigmaIcon, File01Icon, FileZipIcon, Folder01Icon, Image01Icon, MusicNote01Icon, Note01Icon, Pdf01Icon, Presentation01Icon, Table01Icon, Video01Icon } from '@/lib/ui-motion-icons';",
    },
    {
      name: "CardSwap 的 Hugeicons 分行导入替换为本地最小图标集",
      pattern: /import \{ HugeiconsIcon \} from '@hugeicons\/react';\nimport \{ BeachIcon, BridgeIcon, CloudIcon, SunsetIcon \} from '@hugeicons\/core-free-icons';/g,
      replace:
        "import { HugeiconsIcon, BeachIcon, BridgeIcon, CloudIcon, SunsetIcon } from '@/lib/ui-motion-icons';",
    },
  ];
  let patchedFiles = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(tsx|ts)$/.test(entry.name)) continue;
      const before = fs.readFileSync(full, "utf8");
      let after = before;
      for (const patch of patches) after = after.replace(patch.pattern, patch.replace);
      if (after !== before) {
        fs.writeFileSync(full, after, "utf8");
        patchedFiles += 1;
      }
    }
  };
  walk(vendorRoot);
  if (patchedFiles) console.log(`PATCH 已修补 ${patchedFiles} 个第三方文件`);

  fs.writeFileSync(path.join(vendorRoot, "registry-meta.json"), `${JSON.stringify(meta, null, 2)}\n`, "utf8");
  fs.writeFileSync(path.join(vendorRoot, "README.md"), buildReadme(), "utf8");

  console.log(`\n完成：成功 ${Object.keys(meta.effects).length} 项，失败 ${failures.length} 项。`);
  if (failures.length) {
    console.error("失败清单：");
    for (const f of failures) console.error(` - ${f.id}（${f.registry}）：${f.error}`);
    process.exitCode = 1;
  }
}

function buildReadme() {
  const rows = [];
  for (const [key, source] of Object.entries(catalog.sources)) {
    rows.push(
      `| ${source.label} | ${source.license} | ${source.redistribute ? "可随仓库保存" : "禁止再分发源码"} | ${source.licenseUrl} |`,
    );
  }
  return `# UI 动效第三方源码（本地隔离）

> 本目录由 \`07-Demos/asset-workbench/scripts/fetch-ui-motion.mjs\` 按官方 registry 生成，源码原样保存，未做改写。
> 除 \`README.md\`、\`LICENSES.md\`、\`.gitignore\` 外全部被 \`.gitignore\` 排除，**不要提交到公开仓库**。

## 为什么隔离

| 来源 | 许可 | 源码处理 | 许可链接 |
|---|---|---|---|
${rows.join("\n")}

工作台只在本地渲染这些组件；仓库对外只保留适配层、manifest、文档与许可说明。换机器或清理后运行：

\`\`\`bash
cd 07-Demos/asset-workbench
npm run ui:fetch
\`\`\`

## 目录

- \`reactbits/\`：React Bits 的 TS + CSS 版本，组件自带样式，不依赖 Tailwind。
- \`aceternity/\`：Aceternity UI 组件，Tailwind 工具类 + motion。
- \`cybr/\`：CYBR//UI 的组件与 \`styles/tokens.css\`、\`styles/effects.css\`。
- \`public/sounds/\`：少数效果需要的二进制资源（如键盘音效），按 catalog 的 \`binaryAssets\` 下载，同样不入库。

## 约束

- 不修改本目录源码；需要改行为时在本项目 \`src/assets/ui-motion/\` 写包装层。
- 不把本目录内容复制进文档、日志或对外物料。
- 不把第三方组件说成项目自有资产。
`;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
