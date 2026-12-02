// AI署名: 豆包 | 2026-12-02 | 从第三方 registry 生成 25 张动效卡 manifest（不修改第三方源码）
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const wbRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(wbRoot, "../..");
const registryPath = path.join(repoRoot, "08-Third-Party/OverlayStudioFree/effects/registry.ts");
const thirdPartyReadme = path.join(repoRoot, "08-Third-Party/OverlayStudioFree/README.md");
const outDir = path.join(wbRoot, "data/manifests/motion");
const indexPath = path.join(wbRoot, "data/assets.json");
const tmpDir = path.join(wbRoot, "node_modules/.aw-tmp");
const tmpFile = path.join(tmpDir, "registry.bundle.mjs");

const CONTROL_TYPE = {
  range: "range",
  text: "text",
  textarea: "textarea",
  select: "select",
  toggle: "boolean",
  color: "color",
};

const LICENSE = {
  status: "restricted",
  label: "Overlay Studio Free · source available（非 OSI 开源）",
  path: "08-Third-Party/OverlayStudioFree/LICENSE",
  note: "允许免费使用与自行修改；禁止出售软件或修改版、禁止作为付费产品/同类服务交付，未授予再授权。",
};

const RESTRICTIONS = [
  "不得移除或改写原作者版权与许可声明。",
  "不得对外销售、收费交付或作为同类服务提供本卡片实现。",
  "本项目对外分发前，须核对 LICENSE 并以作者书面授权范围为准。",
  "卡片状态为第三方受限资产，不等于已通过本项目的视觉验收。",
];

/** 从第三方 README 的登记表读取 id → 源文件，缺失时回退到 registry */
function readSourceMap() {
  const map = new Map();
  if (!fs.existsSync(thirdPartyReadme)) return map;
  const lines = fs.readFileSync(thirdPartyReadme, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const match = /^\|\s*([a-z0-9-]+)\s*\|\s*([A-Za-z0-9]+)\s*\|\s*`([^`]+)`\s*\|/.exec(line);
    if (match) map.set(match[1], `08-Third-Party/OverlayStudioFree/${match[3]}`);
  }
  return map;
}

function toParameter(control, defaults, tagLabel) {
  const type = CONTROL_TYPE[control.type] || "text";
  const key = control.key;
  const fallback = control.options?.[0]?.value;
  const defaultValue = defaults?.[key] ?? fallback ?? "";

  const param = {
    key,
    label: control.label,
    type,
    default: defaultValue,
    description:
      control.help ||
      `${control.label}：由第三方组件声明的可调参数，本工作台只透传数值，不改写源码。`,
    group: "卡片参数",
    editable: true,
    required: false,
    example: defaultValue,
  };

  if (control.unit) param.unit = control.unit;
  if (type === "range") {
    param.min = control.min;
    param.max = control.max;
    param.step = control.step;
    param.constraints = `取值 ${control.min}–${control.max}${control.unit ? ` ${control.unit}` : ""}，步长 ${control.step}`;
  }
  if (type === "select") {
    param.options = (control.options || []).map((option) => ({ label: option.label, value: option.value }));
    param.constraints = `可选：${(control.options || []).map((option) => option.value).join(" / ")}`;
  }
  if (type === "textarea" && control.rows) {
    param.constraints = `建议 ${control.rows} 行以内，支持多行文本`;
  }
  if (typeof defaultValue === "string" && defaultValue.length > 120) {
    param.example = `${defaultValue.slice(0, 118)}…`;
  }
  return param;
}

async function loadRegistry() {
  fs.mkdirSync(tmpDir, { recursive: true });
  await build({
    absWorkingDir: wbRoot,
    entryPoints: [registryPath],
    bundle: true,
    write: true,
    outfile: tmpFile,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    logLevel: "warning",
    nodePaths: [path.join(wbRoot, "node_modules")],
    loader: {
      ".css": "empty",
      ".png": "empty",
      ".jpg": "empty",
      ".jpeg": "empty",
      ".webp": "empty",
      ".svg": "empty",
      ".mp4": "empty",
      ".woff2": "empty",
    },
  });
  const module = await import(`${pathToFileURL(tmpFile).href}?t=${Date.now()}`);
  return module.EFFECT_GROUPS;
}

async function main() {
  const sourceMap = readSourceMap();
  const groups = await loadRegistry();
  fs.mkdirSync(outDir, { recursive: true });

  const entries = [];
  let count = 0;
  const duplicateIds = [];
  const seen = new Set();

  for (const group of groups) {
    for (const effect of group.effects) {
      if (seen.has(effect.id)) duplicateIds.push(effect.id);
      seen.add(effect.id);

      const defaults = effect.defaults || {};
      const tags = Array.from(new Set([group.title, ...(effect.tags || [])]));
      const params = (effect.controls || []).map((control) => toParameter(control, defaults, (effect.tags || [])[0]));

      const manifest = {
        id: `motion.${effect.id}`,
        legacyId: effect.id,
        name: effect.name,
        type: "motion",
        group: group.title,
        description: effect.description,
        tags,
        status: "third-party",
        preview: { kind: "motion", aspect: "16:9", stage: "1920x1080" },
        implementation: {
          kind: "third-party-react",
          path: sourceMap.get(effect.id) || "08-Third-Party/OverlayStudioFree/effects/registry.ts",
          entry: "08-Third-Party/OverlayStudioFree/effects/registry.ts",
        },
        documentation: { path: "08-Third-Party/OverlayStudioFree/README.md", thirdParty: true },
        parameters: {
          version: "0.1.0",
          params,
          defaults,
        },
        states: [
          { key: "playing", label: "播放中", description: "播放令牌触发卡片内建动画" },
          { key: "paused", label: "暂停", description: "保留当前帧，不推进动画" },
        ],
        timeline: {
          kind: "card-loop",
          steps: [
            { key: "play", label: "播放", description: "第三方卡片自行驱动的入场/循环动画" },
            { key: "replay", label: "重播", description: "递增播放令牌，从首帧重启" },
          ],
        },
        dependencies: ["react", "Overlay Studio Free 时间轴与 HUD 样式（随第三方源码隔离）"],
        license: LICENSE,
        source: {
          project: "jeszhou/overlay-studio",
          version: "Overlay Studio Free 本地副本（未获取 commit/tag）",
          path: "08-Third-Party/OverlayStudioFree/effects/",
        },
        restrictions: RESTRICTIONS,
        variantsDir: `data/variants/motion.${effect.id}`,
        recommendedUse: `适合「${group.title}」场景；参数与默认值以第三方组件声明为准。`,
        knownIssues: [],
      };

      fs.writeFileSync(path.join(outDir, `${effect.id}.json`), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
      entries.push({
        id: manifest.id,
        type: "motion",
        name: manifest.name,
        group: group.title,
        status: manifest.status,
        tags,
        manifest: `data/manifests/motion/${effect.id}.json`,
      });
      count += 1;
    }
  }

  const componentManifest = path.join(wbRoot, "data/manifests/component/ai-chat-dialog.json");
  if (fs.existsSync(componentManifest)) {
    const component = JSON.parse(fs.readFileSync(componentManifest, "utf8"));
    entries.push({
      id: component.id,
      type: "component",
      name: component.name,
      group: component.group,
      status: component.status,
      tags: component.tags,
      manifest: "data/manifests/component/ai-chat-dialog.json",
    });
  } else {
    console.warn("未找到组件 manifest：data/manifests/component/ai-chat-dialog.json");
  }

  // 项目自有资产：data/manifests/internal/*.json 由人工维护，脚本只把它们并入总索引，不覆盖文件
  const internalDir = path.join(wbRoot, "data/manifests/internal");
  if (fs.existsSync(internalDir)) {
    for (const file of fs.readdirSync(internalDir).sort()) {
      if (!file.endsWith(".json")) continue;
      const manifest = JSON.parse(fs.readFileSync(path.join(internalDir, file), "utf8"));
      entries.push({
        id: manifest.id,
        type: manifest.type,
        name: manifest.name,
        group: manifest.group,
        status: manifest.status,
        tags: manifest.tags,
        manifest: `data/manifests/internal/${file}`,
      });
    }
  }

  const index = {
    schemaVersion: "0.1.0",
    generatedAt: new Date().toISOString(),
    description: "资产总索引：动效与组件由脚本生成；图片素材索引在 data/library/images.json",
    assets: entries,
    imageLibrary: "data/library/images.json",
    variantRoot: "data/variants",
  };
  fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");

  console.log(`生成动效 manifest ${count} 份，索引条目 ${entries.length} 条。`);
  if (duplicateIds.length) console.warn(`重复 ID：${duplicateIds.join(", ")}`);
  if (count !== 25) console.warn(`动效数量为 ${count}，与 PRD 记录的 25 张不一致，请核对 registry。`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
