// AI署名: 豆包 | 2026-12-03 | 从 effects-data + meta 生成 UI 动效 manifest、总索引与条目文档
// 用法：npm run ui:docs（生成脚本会先确保第三方源码已就位）
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const wbRoot = path.resolve(here, "..");
const repoRoot = path.resolve(wbRoot, "../..");
const dataFile = path.join(wbRoot, "src/assets/ui-motion/effects-data-all.ts");
const metaPath = path.join(wbRoot, "data/ui-motion/meta.json");
const metaExtraPath = path.join(wbRoot, "data/ui-motion/meta-extra.json");
const registryMetaPath = path.join(repoRoot, "08-Third-Party/UI-Motion/registry-meta.json");
const manifestDir = path.join(wbRoot, "data/manifests/internal");
const docsDir = path.join(repoRoot, "03-Motion-Design/ui-motion");
const tmpDir = path.join(wbRoot, "node_modules/.aw-tmp");
const tmpFile = path.join(tmpDir, "ui-motion-data.mjs");

const CONTENT_KEYS = new Set(["text", "prefix", "words", "texts", "lines", "characters", "prompt"]);
const MOTION_KEYS = new Set(["speed", "delay", "duration", "interval", "cps", "angle", "effect", "direction", "reveal", "iterations"]);
const TYPO_KEYS = new Set(["size", "color", "shineColor", "accent", "glow", "blur", "distance", "shineWidth", "softness", "scrambleColor", "prefixColor", "highlight", "filter", "mask", "pauseOnHover"]);

function groupOf(key) {
  if (CONTENT_KEYS.has(key)) return "内容";
  if (MOTION_KEYS.has(key)) return "运动";
  if (TYPO_KEYS.has(key)) return "外观";
  return "行为";
}

function paramUnit(control) {
  if (control.unit) return control.unit;
  if (control.type === "range") return "";
  return "";
}

async function loadData() {
  fs.mkdirSync(tmpDir, { recursive: true });
  await build({
    entryPoints: [dataFile],
    bundle: true,
    write: true,
    outfile: tmpFile,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    logLevel: "warning",
  });
  const module = await import(`${pathToFileURL(tmpFile).href}?t=${Date.now()}`);
  return module.UI_MOTION_ALL ?? module.UI_MOTION_DATA;
}

function buildParams(effect, meta) {
  const params = effect.controls.map((control) => {
    const param = {
      key: control.key,
      label: control.label,
      type: control.type === "toggle" ? "boolean" : control.type,
      default: effect.defaults[control.key],
      description: meta.paramHelp?.[control.key] || `${control.label}；默认值取自第三方组件的公开 props。`,
      group: groupOf(control.key),
      editable: true,
      required: false,
    };
    if (control.type === "range") {
      param.min = control.min;
      param.max = control.max;
      param.step = control.step;
      if (control.unit) param.unit = control.unit;
      param.constraints = `取值 ${control.min}–${control.max}${control.unit ? ` ${control.unit}` : ""}，步长 ${control.step}`;
    }
    if (control.type === "select") {
      param.options = control.options;
      param.constraints = `可选：${control.options.map((option) => option.value).join(" / ")}`;
    }
    return param;
  });
  return { version: "0.1.0", params, defaults: effect.defaults };
}

function buildManifest(effect, meta, source) {
  const slug = effect.id.replace(/^ui-/, "");
  return {
    id: `motion.${effect.id}`,
    legacyId: effect.id,
    name: effect.name,
    type: "motion",
    group: "UI 动效",
    description: effect.description,
    tags: ["UI 动效", meta.category, ...effect.tags, ...(meta.extraTags || [])],
    status: "third-party",
    preview: { kind: "motion", aspect: "16:9", stage: "1920x1080" },
    implementation: {
      kind: "third-party-react-wrapper",
      path: meta.implFile,
      entry: "07-Demos/asset-workbench/src/assets/ui-motion/effects.ts",
    },
    documentation: {
      path: `03-Motion-Design/ui-motion/${effect.id}.md`,
      title: `${effect.name} · ${meta.en}`,
      thirdParty: false,
    },
    parameters: buildParams(effect, meta),
    states: [
      { key: "playing", label: "播放中", description: "动效按组件自身节奏运行或循环" },
      { key: "paused", label: "暂停", description: "冻结当前帧；CSS 动画可完全暂停，JS 驱动的组件可能有残留" },
    ],
    timeline: {
      kind: "loop-or-once",
      steps: [
        { key: "play", label: "播放", description: meta.trigger },
        { key: "replay", label: "重播", description: "递增播放令牌，重建组件，从首帧重放" },
      ],
    },
    dependencies: meta.dependencies || ["react", `${source.label} 组件源码（本地隔离）`],
    license: {
      status: source.redistribute ? "verified" : "restricted",
      label: `${source.label} · ${source.license}`,
      url: source.licenseUrl,
      note: source.note,
    },
    source: {
      project: source.label,
      url: source.homepage,
      path: `08-Third-Party/UI-Motion/${meta.registryPath}`,
    },
    restrictions: [
      "第三方组件源码不随公开仓库分发；换机器先运行 npm run ui:fetch。",
      "不得标为项目自有资产或 Approved，对外物料需先确认许可。",
      "不得移除组件内的版权与许可声明。",
    ],
    variantsDir: `data/variants/motion.${effect.id}`,
    recommendedUse: meta.use,
    knownIssues: meta.knownIssues || [],
  };
}

function buildDocsIndex(data) {
  return {
    version: 1,
    updatedAt: new Date().toISOString().slice(0, 10),
    note: "UI 动效口令表：id 是唯一标识，aliases 是用户可能说的中文/英文口语。先按 aliases 或 keywords 命中，再读对应 manifest 的参数。",
    library: "03-Motion-Design/ui-motion/",
    workbench: "07-Demos/asset-workbench/#/motion",
    effects: data.map((item) => ({
      id: item.id,
      name: item.name,
      en: item.meta.en,
      category: item.meta.category,
      aliases: item.meta.aliases,
      trigger: item.meta.trigger,
      summary: item.description,
      params: item.controls.map((control) => control.key),
      docs: `03-Motion-Design/ui-motion/${item.id}.md`,
      manifest: `07-Demos/asset-workbench/data/manifests/internal/${item.id.replace(/^ui-/, "")}.json`,
      source: item.meta.source,
      ...(item.meta.experience ? { 经验: item.meta.experience } : {}),
    })),
  };
}

function paramTable(effect, meta) {
  const rows = effect.controls.map((control) => {
    let range = "—";
    if (control.type === "range") range = `${control.min}–${control.max}${control.unit ? ` ${control.unit}` : ""}`;
    if (control.type === "select") range = control.options.map((option) => option.value).join(" / ");
    const help = meta.paramHelp?.[control.key] || control.label;
    return `| \`${control.key}\` | ${control.label} | ${control.type} | ${String(effect.defaults[control.key])} | ${range} | ${help} |`;
  });
  return ["| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |", "|---|---|---|---|---|---|", ...rows].join("\n");
}

function buildEffectDoc(effect, meta, source) {
  const aliases = meta.aliases.join("、");
  return `# ${effect.name} · ${meta.en}

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：\`motion.${effect.id}\`
- 工作台别名：\`${effect.id}\`
- 口令别名：${aliases}
- 类别：${meta.category}
- 触发：${meta.trigger}
- 来源：${source.label}（${source.license}）
- 代码位置：\`${meta.implFile}\`
- 工作台检索：动效库 → 「UI 动效」→ ${effect.name}

## 长什么样

${effect.description}

${meta.appearance}

## 什么时候用

${meta.use}

## 什么时候别用

${meta.avoid}

## 参数

${paramTable(effect, meta)}

## 实现要点

${meta.impl}

## 给 AI 的调用说法

- “用动效库里「${effect.name}」，文案换成 ____，主色 \`${effect.defaults.accent || effect.defaults.color || "#ff8a3d"}\`。”
- “用 \`${effect.id}\`，速度慢一点，字号 ${effect.defaults.size || 96}。”
- 需要精确参数时，直接读 \`data/manifests/internal/${effect.id.replace(/^ui-/, "")}.json\` 的 \`parameters.params\`，只传要改的 key。

## 无障碍与降级

${meta.a11y}

## 已知限制

${(meta.knownIssues || []).map((issue) => `- ${issue}`).join("\n") || "- 暂无额外限制。"}
`;
}

function buildReadme(data) {
  const rows = data.map(
    (item) =>
      `| ${item.name} | ${item.meta.en} | \`${item.id}\` | ${item.meta.category} | ${item.meta.aliases.slice(0, 3).join(" / ")} | ${item.meta.trigger} |`,
  );
  return `# UI 动效库

> AI署名: 豆包 | 2026-12-03 | 建立网页 UI 动效条目、口令表与 AI 调用契约

这里收录网页界面里可复用的动效：文字、背景、卡片与按钮、列表与终端。每条同时有可交互示范、可调参数、可复制代码和一句能叫得应的口令。

## 怎么用（人）

1. 打开工作台（\`start.bat\`）→ 动效库 → 筛「UI 动效」。
2. 点卡片进开发画廊，右侧改参数，满意后「保存变体」。
3. 要把效果用到真实页面时，把条目里的 ID 和参数告诉 AI，例如：“用 \`ui-spotlight-card\`，光斑 #ff8a3d，强度 0.8”。

## 怎么用（AI）

1. 先读 \`index.json\`，按 \`aliases\` / \`name\` / \`category\` 命中条目。
2. 再读 \`07-Demos/asset-workbench/data/manifests/internal/<slug>.json\` 拿参数 schema 与默认值。
3. 条目带 \`经验\` 字段时先读它：记录实测踩坑、原因与正确做法，别凭源码字面推断。
4. 组件源码在 \`08-Third-Party/UI-Motion/\`（本地隔离，不进公开仓库）；包装与参数映射在 \`07-Demos/asset-workbench/src/assets/ui-motion/\`。
5. 只改 manifest 声明过的 key；不要凭描述猜参数。

## 口令表

| 中文名 | 英文名 | ID | 类别 | 常见叫法 | 触发 |
|---|---|---|---|---|---|
${rows.join("\n")}

## 来源与许可

| 站点 | 收了几条 | 许可 | 源码能否随仓库分发 |
|---|---|---|---|
| Aceternity UI | 9 | 禁止再分发源文件 | 否，本地 \`npm run ui:fetch\` 还原 |
| React Bits | 14 | MIT + Commons Clause | 否，组件本身不得再分发 |
| CYBR//UI | 5 | MIT | 可 |
| shadcn.io | 0（首批） | 账号 token 分发 | 否 |

shadcn.io 的 Terminal 只对登录账号开放 registry 端点，公开地址返回 404，所以首批用 CYBR//UI 的 \`ui-typewriter-terminal\` 补位；拿到 token 后按“新增一条”的流程补第二批，不要用近似实现冒充原组件。

## 目录约定

- 每条一页：\`<id>.md\`，含视觉说明、适用/不适用、参数表、实现要点、给 AI 的说法、无障碍。
- 可复制实现：第三方源码 + 包装层；文档不复制源码，只指向路径。
- 第三方许可见 \`08-Third-Party/UI-Motion/README.md\` 与各 manifest 的 \`license\`。

## 新增一条

1. 在 \`catalog.json\` 加来源与 registry 名，跑 \`npm run ui:fetch\`。
2. 在 \`effects-data.ts\` 加默认值与控件，在 \`text/background/cards/lists.tsx\` 加包装组件。
3. 在 \`meta.json\` 补别名、适用/不适用、实现要点。
4. 跑 \`npm run ui:docs\` 生成 manifest 与文档，再跑 \`npm run manifests\` 更新总索引。
`;
}

async function main() {
  const data = await loadData();
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  const metaExtra = fs.existsSync(metaExtraPath) ? JSON.parse(fs.readFileSync(metaExtraPath, "utf8")) : {};
  Object.assign(meta, metaExtra);
  const registryMeta = fs.existsSync(registryMetaPath)
    ? JSON.parse(fs.readFileSync(registryMetaPath, "utf8"))
    : { effects: {}, sources: {} };

  fs.mkdirSync(manifestDir, { recursive: true });
  fs.mkdirSync(docsDir, { recursive: true });

  const enriched = [];

  for (const effect of data) {
    const itemMeta = meta[effect.id];
    if (!itemMeta) {
      console.warn(`缺少 meta：${effect.id}`);
      continue;
    }
    const sourceKey = itemMeta.source;
    const sourceInfo = registryMeta.sources?.[sourceKey] || {
      label: sourceKey,
      license: "未核实",
      licenseUrl: "",
      redistribute: false,
      note: "",
      homepage: "",
    };
    const registryEntry = registryMeta.effects?.[effect.id];
    const registryPath = registryEntry?.files?.[0] || `${sourceKey}/`;
    const source = { ...sourceInfo, registryPath };

    const manifest = buildManifest(effect, itemMeta, source);
    const slug = effect.id.replace(/^ui-/, "");
    const manifestPath = path.join(manifestDir, `${slug}.json`);
    const docPath = path.join(docsDir, `${effect.id}.md`);
    // 人工维护的条目（如 ui-keyboard）：保留手写 manifest/文档，只纳入总索引与口令表
    if (itemMeta.manual && fs.existsSync(manifestPath) && fs.existsSync(docPath)) {
      console.log(`KEEP ${effect.id.padEnd(26)} 人工维护，跳过覆盖`);
    } else {
      fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
      fs.writeFileSync(docPath, buildEffectDoc(effect, itemMeta, source), "utf8");
      console.log(`OK   ${effect.id.padEnd(26)} manifest + doc`);
    }

    enriched.push({ ...effect, meta: itemMeta, controls: effect.controls });
  }

  fs.writeFileSync(path.join(docsDir, "index.json"), `${JSON.stringify(buildDocsIndex(enriched), null, 2)}\n`, "utf8");
  fs.writeFileSync(path.join(docsDir, "README.md"), buildReadme(enriched), "utf8");
  console.log(`\n生成 ${enriched.length} 条：manifest → data/manifests/internal，文档 → 03-Motion-Design/ui-motion。`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
