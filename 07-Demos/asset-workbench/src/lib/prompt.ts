// AI署名: doubao | 2026-12-04 | 生成可投喂 AI 的提示词：网页复刻版与视频画面版（英文正文 + 中文说明行）
import type { AssetManifest } from "./types";

/** 参数一行式描述，给 AI 复刻时定 API 用 */
function paramLines(asset: AssetManifest): string[] {
  const params = asset.parameters?.params || [];
  if (!params.length) return ["- No tunable parameters; keep the effect self-contained."];
  return params.map((p) => {
    const bits = [`- \`${p.key}\` (${p.type}, group: ${p.group}, default: ${JSON.stringify(p.default)}`];
    if (p.min !== undefined || p.max !== undefined) bits.push(`, range ${p.min ?? "-"}–${p.max ?? "-"}${p.unit ? ` ${p.unit}` : ""}`);
    if (p.step !== undefined) bits.push(`, step ${p.step}`);
    if (p.options?.length) bits.push(`, options: ${p.options.map((o) => o.value).join(" / ")}`);
    bits.push(")");
    if (p.description) bits.push(` — ${p.description}`);
    return bits.join("");
  });
}

function timingLines(asset: AssetManifest): string[] {
  const out: string[] = [];
  if (asset.timeline?.kind) out.push(`- Timeline kind: ${asset.timeline.kind}.`);
  if (asset.timeline?.description) out.push(`- ${asset.timeline.description}`);
  for (const step of asset.timeline?.steps || []) {
    out.push(`- Step "${step.key}" (${step.label})${step.defaultDurationMs ? `, ~${step.defaultDurationMs} ms` : ""}${step.description ? `: ${step.description}` : ""}`);
  }
  for (const state of asset.states || []) out.push(`- State "${state.key}" (${state.label})${state.description ? `: ${state.description}` : ""}`);
  return out;
}

/**
 * 网页复刻版：给 Cursor / Codex / Claude 之类的编码 AI，目标是能直接落地的组件
 */
export function buildWebPrompt(asset: AssetManifest): string {
  const src = asset.source || {};
  const origin = src.originalName
    ? `Originally "${src.originalName}"${src.site ? ` on ${src.site}` : ""}${src.pageUrl ? ` (${src.pageUrl})` : ""}.`
    : src.site
      ? `Origin: ${src.site}.`
      : "Original in-house effect.";
  const deps = asset.dependencies?.length ? asset.dependencies.join(", ") : "none (pure CSS is preferred)";
  return [
    `Recreate this motion effect as a production-ready React + TypeScript component.`,
    ``,
    `EFFECT: ${asset.name}`,
    asset.description ? `WHAT IT DOES: ${asset.description}` : "",
    asset.tags?.length ? `MOOD / TAGS: ${asset.tags.join(", ")}` : "",
    origin,
    ``,
    `STAGE: ${asset.preview?.aspect || "16:9"} composition, authored at ${asset.preview?.stage || "1920x1080"} and scaled to fit the container. Dark stage unless the parameters say otherwise.`,
    ``,
    `PUBLIC API (props, with defaults):`,
    ...paramLines(asset),
    ``,
    `MOTION SPEC:`,
    ...(timingLines(asset).length ? timingLines(asset) : ["- Continuous or on-mount animation driven by the component itself."]),
    ``,
    `TECH CONSTRAINTS:`,
    `- Prefer CSS keyframes / transitions; use Framer Motion ("motion/react") only when orchestration or springs are required.`,
    `- Respect prefers-reduced-motion: fall back to a static, legible final frame.`,
    `- No external runtime assets: inline SVG, no remote images, no icon-font packages.`,
    `- Keep it dependency-light (current reference deps: ${deps}).`,
    `- One file if possible: component + styles, exported as a named component.`,
    ``,
    `ACCEPTANCE:`,
    `- The effect is visibly moving within 1 s of mount, loops or settles exactly as described above.`,
    `- Every prop changes the result as documented; defaults reproduce the reference look.`,
    `- No layout shift when the component mounts; 60 fps on a 1920x1080 stage in Chrome.`,
    ``,
    `中文说明：这是「${asset.name}」${src.site ? `（来源 ${src.site}${src.originalName ? ` · ${src.originalName}` : ""}）` : ""}，请按上面的 API 与动效规格复刻成网页组件。`,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

/**
 * 视频画面版：给 HyperFrames / 视频模型，描述镜头里发生什么
 */
export function buildVideoPrompt(asset: AssetManifest): string {
  const src = asset.source || {};
  const timing = (asset.timeline?.steps || []).map((s) => `${s.label}${s.defaultDurationMs ? ` (~${s.defaultDurationMs}ms)` : ""}`).join(" → ");
  return [
    `A 5-second, 16:9 motion-graphics insert — clean screen-capture look, no camera shake, no film grain.`,
    ``,
    `SHOT: ${asset.name}`,
    asset.description ? `WHAT HAPPENS: ${asset.description}` : "",
    asset.tags?.length ? `VISUAL LANGUAGE: ${asset.tags.join(", ")}` : "",
    ``,
    `STAGING: 1920x1080 canvas, generous negative space, one focal element; dark neutral background with a single accent colour. Everything is vector-crisp, UI-grade typography, no photographic texture.`,
    ``,
    timing ? `BEAT SHEET: ${timing}.` : `BEAT SHEET: a single continuous motion that resolves inside 5 seconds.`,
    ``,
    `MOTION RULES:`,
    `- Ease-out on entrances, ease-in-out on loops; nothing linear except deliberate marquees.`,
    `- One idea per shot: the element moves, the frame stays locked.`,
    `- Hold the final state for the last 0.6 s so it can be cut against.`,
    ``,
    `中文说明：这是「${asset.name}」的镜头描述${src.site ? `（来源 ${src.site}${src.originalName ? ` · ${src.originalName}` : ""}）` : ""}，可直接作为 HyperFrames 的画面提示词。`,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

/** 一键复制：优先 Clipboard API，非安全上下文退回 execCommand */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 落到兜底 */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
