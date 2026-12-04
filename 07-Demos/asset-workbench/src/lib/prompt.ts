// AI署名: doubao | 2026-12-04 | 生成可投喂 AI 的提示词：网页复刻版与视频画面版（英文正文 + 中文说明行）
// AI署名: doubao | 2026-12-04 | 新增风格 Prompt：把整风格令牌翻成约束说明，供风格库复制
import type { AssetManifest, StyleRecord } from "./types";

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

/**
 * 风格 Prompt：把一套风格令牌翻成可直接投喂的约束说明。
 * 与单个组件的 Prompt 不同，这里只描述「视觉约束」，不描述具体画面内容。
 */
export function buildStylePrompt(style: StyleRecord, kind: "web" | "video"): string {
  const palette = style.palette.map((item) => `${item.key} ${item.hex}`).join(" · ");
  const sizes = style.typography.sizes.map((item) => `${item.key} ${item.px}px`).join(" · ");
  const weights = style.typography.weights.map((item) => `${item.key} ${item.weight}`).join(" · ");
  const shape = style.shape.map((item) => `${item.key} ${item.px}px`).join(" · ");
  const shadow = style.shadow.map((item) => `${item.key} — ${item.value}${item.use ? `（${item.use}）` : ""}`);
  const durations = style.motion.durations.map((item) => `${item.key} ${item.ms}ms`).join(" · ");
  const easings = style.motion.easings.map((item) => `${item.key} ${item.value}`).join(" · ");
  const header = `${style.name}（${style.slug}）v${style.version}`;

  if (kind === "web") {
    return [
      `Build the interface I describe using this visual system as a hard constraint, not as inspiration.`,
      ``,
      `STYLE: ${header}`,
      style.definition ? `INTENT: ${style.definition}` : "",
      style.usage ? `USE WHEN: ${style.usage}` : "",
      style.avoid ? `AVOID: ${style.avoid}` : "",
      ``,
      `COLOR (exact values, no extra accent colours):`,
      `- ${palette}`,
      ``,
      `TYPOGRAPHY:`,
      `- Stack: ${style.typography.family.join(", ")}`,
      sizes ? `- Sizes: ${sizes}` : "",
      weights ? `- Weights: ${weights}` : "",
      style.typography.lineHeight ? `- Line height: ${style.typography.lineHeight}` : "",
      style.typography.rule ? `- Rule: ${style.typography.rule}` : "",
      ``,
      shape ? `SHAPE: ${shape}` : "",
      shadow.length ? `ELEVATION:\n${shadow.map((item) => `- ${item}`).join("\n")}` : "",
      ``,
      `MOTION:`,
      durations ? `- Duration: ${durations}` : "",
      easings ? `- Easing: ${easings}` : "",
      style.motion.distance ? `- Travel: ${style.motion.distance}` : "",
      style.motion.rule ? `- Rule: ${style.motion.rule}` : "",
      ``,
      style.css ? `DROP-IN CSS VARIABLES:\n${style.css}` : "",
      ``,
      `CONSTRAINTS:`,
      `- Token names and values are fixed; do not substitute "close enough" colours or radii.`,
      `- No new shadows, gradients or font families beyond the ones listed.`,
      `- Respect prefers-reduced-motion: keep a legible static state.`,
      `- Fonts must stay commercially licensable; never add external font files.`,
      ``,
      `中文说明：这是「${style.name}」风格，请把上面的令牌当成硬约束来写界面，不要自行发挥配色、圆角与动效曲线。`,
    ]
      .filter((line) => line !== "")
      .join("\n");
  }

  const fps = style.motion.fps ? ` · ${style.motion.fps}fps` : "";
  const stage = style.stage?.width && style.stage?.height ? `${style.stage.width}×${style.stage.height}` : "1920×1080";
  return [
    `A look guide for a motion piece. The visual style is locked; the shot content comes from the brief.`,
    ``,
    `STYLE: ${header}`,
    style.definition ? `LOOK: ${style.definition}` : "",
    style.usage ? `USE WHEN: ${style.usage}` : "",
    style.avoid ? `DO NOT USE FOR: ${style.avoid}` : "",
    ``,
    `PALETTE: ${palette}`,
    ``,
    `STAGE: ${stage}, 16:9${stage === "1920×1080" ? "" : ""}.`,
    style.camera?.rule ? `CAMERA: ${style.camera.rule}` : `CAMERA: locked-off frame; move only between beats.`,
    ``,
    `TYPE:`,
    `- Stack: ${style.typography.family.join(", ")}`,
    sizes ? `- Sizes: ${sizes}${stage === "1920×1080" ? " (authored at 1920×1080)" : ""}` : "",
    weights ? `- Weights: ${weights}` : "",
    style.typography.rule ? `- Rule: ${style.typography.rule}` : "",
    ``,
    shape ? `SHAPE: ${shape}` : "",
    shadow.length ? `LIGHT & EDGE:\n${shadow.map((item) => `- ${item}`).join("\n")}` : "",
    ``,
    `MOTION FEEL:`,
    durations ? `- Duration: ${durations}` : "",
    easings ? `- Easing: ${easings}` : "",
    style.motion.rule ? `- Rule: ${style.motion.rule}` : "",
    fps ? `- Frame rate: ${style.motion.fps}fps${style.motion.holdPattern ? `, hold pattern ${style.motion.holdPattern.join("-")}` : ""}` : "",
    ``,
    `CONSTRAINTS:`,
    `- Palette is closed: no colour outside the list above, no gradients.`,
    `- Typography stays inside the listed sizes; no display or script faces.`,
    `- Keep one idea per shot and hold the last frame long enough to cut against.`,
    ``,
    `中文说明：这是「${style.name}」的镜头语言，风格层已定，具体画面按你的分镜填。`,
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
