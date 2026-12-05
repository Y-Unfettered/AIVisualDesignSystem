// AI署名: 豆包 | 2026-12-02 | 第三方动效 + 项目自有动效的统一查找表
// AI署名: workbuddy | 2026-12-05 | 注册 5 个叙事型演示的通用宿主
import React from "react";
import type { ComponentType } from "react";
import { EFFECT_GROUPS } from "../../../../08-Third-Party/OverlayStudioFree/effects/registry";
import type { EffectDef, EffectProps } from "../../../../08-Third-Party/OverlayStudioFree/effects/types";
import "../../../../08-Third-Party/OverlayStudioFree/effects/hud/hud.css";
import "../../../../08-Third-Party/OverlayStudioFree/effects/hud/narrative/index.css";
import { CardWallDrift } from "../assets/card-wall-drift/CardWallDrift";
import { PopupBookStage } from "../assets/popup-book-stop-motion/PopupBookStage";
import { TimelineDemoStage } from "../assets/timeline-demos/TimelineDemoStage";
import { UI_MOTION_EFFECTS } from "../assets/ui-motion/effects";

/** AI署名: workbuddy | 2026-12-05 | 5 个叙事型演示的通用宿主工厂 */
function timelineEffect(
  id: string,
  name: string,
  description: string,
  defaults: Record<string, unknown>,
  controls: EffectDef<Record<string, unknown>>["controls"],
  tags: EffectDef<Record<string, unknown>>["tags"],
  stageWidth = 1280,
  stageHeight = 720,
): EffectDef<Record<string, unknown>> {
  const SlugStage = (props: { params: Record<string, unknown>; playToken?: number; playing?: boolean }) =>
    React.createElement(TimelineDemoStage, {
      slug: id,
      params: props.params,
      playToken: props.playToken,
      playing: props.playing,
      stageWidth,
      stageHeight,
    });
  return {
    id,
    name,
    description,
    defaults,
    controls,
    Component: SlugStage as unknown as ComponentType<EffectProps<Record<string, unknown>>>,
    tags,
  };
}

const lookup = new Map<string, EffectDef<Record<string, unknown>>>();

for (const group of EFFECT_GROUPS) {
  for (const effect of group.effects) {
    lookup.set(effect.id, effect as EffectDef<Record<string, unknown>>);
  }
}

/**
 * 项目自有动效：实现放在 src/assets/ 下，manifest 放在 data/manifests/internal/。
 * 它们和第三方卡共用 MotionStage（1920×1080 舞台、播放令牌、暂停/播放），
 * 时间轴用纯 CSS 动画，暂停依赖 MotionStage 对子树 animation 的统一控制。
 */
export const INTERNAL_EFFECTS: EffectDef<Record<string, unknown>>[] = [
  {
    id: "card-wall-drift",
    name: "CardWallDrift",
    description: "三排印刷卡片在透视平面里向左漂移并缓慢推近，卡内另有极慢推镜。",
    defaults: {
      drift: 72,
      gap: 64,
      zoom: 4,
      tiltY: -6,
      tiltZ: -1.3,
      accent: "#ff6a12",
      paper: "#f2ece2",
      showNotes: true,
      noteSize: 10,
      notes: [
        "hours after the light fades",
        "zero followers",
        "city light, late shift",
        "everything fits in one hand",
        "grain, glow, quiet",
        "one desk, one window",
        "after the last train",
      ].join("\n"),
      typeWords: ["STILL", "MOTION", "U.G.C"].join("\n"),
      proposalKicker: "合作提案",
      proposalTitle: ["编辑内容", "共创计划"].join("\n"),
      proposalBody: ["我们和认同同一套审美的人一起，把真实生活拍成能长期复用的视觉资产。", "", "稳定更新、清晰沟通、按时交付。"].join("\n"),
      ctaLabel: "APPLY",
    },
    controls: [
      { key: "drift", label: "首排单轮时长", type: "range", min: 24, max: 140, step: 2, unit: "s" },
      { key: "gap", label: "卡片间距", type: "range", min: 16, max: 160, step: 4, unit: "px" },
      { key: "zoom", label: "推近幅度", type: "range", min: 0, max: 14, step: 1, unit: "%" },
      { key: "tiltY", label: "平面左右倾斜", type: "range", min: -14, max: 0, step: 0.5, unit: "°" },
      { key: "tiltZ", label: "平面旋转", type: "range", min: -5, max: 5, step: 0.1, unit: "°" },
      { key: "accent", label: "强调色", type: "color" },
      { key: "paper", label: "卡片边框色", type: "color" },
      { key: "showNotes", label: "显示卡片小字", type: "toggle" },
      { key: "noteSize", label: "小字字号", type: "range", min: 7, max: 20, step: 1, unit: "px" },
      { key: "notes", label: "卡片小字文案", type: "textarea" },
      { key: "typeWords", label: "大字卡文字", type: "textarea" },
      { key: "proposalKicker", label: "提案卡眉标", type: "text" },
      { key: "proposalTitle", label: "提案卡标题", type: "textarea" },
      { key: "proposalBody", label: "提案卡正文", type: "textarea" },
      { key: "ctaLabel", label: "提案卡按钮文案", type: "text" },
    ],
    Component: CardWallDrift as unknown as ComponentType<EffectProps<Record<string, unknown>>>,
    tags: ["3D 浮屏"],
  },
  {
    id: "popup-book",
    name: "PopupBook",
    description: "木桌上一本立体书，被五根拉条逐层拉起来；12fps 一拍二 + 手抖 + 灯闪，最后满桌废稿里只有它站着。",
    defaults: {
      fps: 12,
      jitter: 1,
      boil: 1,
      matter: 1,
      flicker: 1,
      captions: true,
    },
    controls: [
      { key: "fps", label: "拍摄帧率", type: "select", options: [
        { label: "8 fps · 强定格", value: "8" },
        { label: "12 fps · 一拍二（默认）", value: "12" },
        { label: "24 fps · 顺滑", value: "24" },
      ] },
      { key: "jitter", label: "手抖幅度", type: "range", min: 0, max: 2, step: 0.1 },
      { key: "boil", label: "画面沸腾", type: "range", min: 0, max: 2, step: 0.1 },
      { key: "matter", label: "纸张物性", type: "range", min: 0, max: 2, step: 0.1 },
      { key: "flicker", label: "灯闪强度", type: "range", min: 0, max: 2, step: 0.1 },
      { key: "captions", label: "显示字幕", type: "toggle" },
    ],
    Component: PopupBookStage as unknown as ComponentType<EffectProps<Record<string, unknown>>>,
    tags: ["逐条落位", "堆叠累积"],
  },
  // ===== 5 个叙事型网页动效（workbuddy 2026-12-05 入库）=====
  timelineEffect(
    "molecule-fan-reveal",
    "化学小分子扇形卡",
    "圆形光圈展开 → 局部特写 → 镜头拉远 + 标题 → 八卡扇形定格；卡片内容与标题可换。",
    {
      titleOutline: "化学",
      titleSolid: "小分子药物",
      subtitle: "SMALL MOLECULE DRUGS",
      cardItems: "",
      fanSpread: 124,
      fanArc: 68,
      fanRot: 7.2,
    },
    [
      { key: "titleOutline", label: "标题前半", type: "text" },
      { key: "titleSolid", label: "标题后半", type: "text" },
      { key: "subtitle", label: "英文副标题", type: "text" },
      { key: "cardItems", label: "卡片内容", type: "textarea", rows: 8, help: "每行一张卡：名称 | 通用名 | 年份 | 内容\n内容可用 img:图片路径 或 text:文字，留空只显示标题\n留空整栏则恢复内置 8 个分子卡" },
      { key: "fanSpread", label: "扇形横向间距", type: "range", min: 60, max: 200, step: 4, unit: "px" },
      { key: "fanArc", label: "扇形弧度", type: "range", min: 0, max: 160, step: 4, unit: "px" },
      { key: "fanRot", label: "卡片旋转", type: "range", min: 0, max: 16, step: 0.2, unit: "°" },
    ],
    ["聚散飞行", "3D 浮屏"],
  ),
  timelineEffect(
    "camus-3d-flip",
    "加缪 3D 翻牌",
    "两侧字符淡出、加缪卡左移、右卡旋入并沿 Y 轴翻面；两张卡图片与文案可换。",
    {
      leftCardImage: "assets/camus-portrait.png",
      backCardImage: "assets/sisyphus.png",
      frontTitleZh: "痛 苦<br>的 人",
      frontTitleEn: "SUFFERING PERSON",
      sideChars: "加|缪",
      moveX: 276,
      flipAngle: 180,
    },
    [
      { key: "leftCardImage", label: "左卡图片", type: "text" },
      { key: "backCardImage", label: "背面图片", type: "text" },
      { key: "frontTitleZh", label: "正面中文", type: "text" },
      { key: "frontTitleEn", label: "正面英文", type: "text" },
      { key: "sideChars", label: "两侧字符", type: "text" },
      { key: "moveX", label: "卡片横移", type: "range", min: 160, max: 380, step: 4, unit: "px" },
      { key: "flipAngle", label: "翻牌角度", type: "range", min: 90, max: 360, step: 15, unit: "°" },
    ],
    ["翻转轮换", "对撞并置"],
  ),
  timelineEffect(
    "card-keep-reshuffle",
    "选择性换牌",
    "异常值 → 拆解七张 → 保留与分离 → 洗牌 → 重组；牌标签、保留项、重组顺序与字幕可换。",
    {
      cards: ["TOPIC", "ANGLE", "STORY<br>STRUCTURE", "KEY<br>VISUALS", "VISUAL<br>FORMATS", "AUDIO", "HOOK"].join("\n"),
      keptCards: "VISUAL FORMATS, HOOK",
      finalOrder: "STORY, AUDIO, ANGLE, KEY VISUALS, TOPIC, VISUAL FORMATS, HOOK",
      subtitles: "",
      fanSpread: 62,
      fanAngle: 11.2,
    },
    [
      { key: "cards", label: "牌面标签", type: "textarea", rows: 8, help: "每行一张牌，必须至少 2 张；<br> 可换行。改标签即换牌面内容" },
      { key: "keptCards", label: "初始保留项", type: "text" },
      { key: "finalOrder", label: "重组顺序", type: "text" },
      { key: "subtitles", label: "字幕文案", type: "textarea", rows: 8, help: "每行一段：中文 | EN；留空沿用内置 8 段" },
      { key: "fanSpread", label: "扇形横向间距", type: "range", min: 30, max: 110, step: 2, unit: "px" },
      { key: "fanAngle", label: "扇形角度", type: "range", min: 4, max: 20, step: 0.4, unit: "°" },
    ],
    ["翻转轮换", "聚散飞行"],
  ),
  timelineEffect(
    "content-workflow",
    "内容工作流",
    "纵向长画布相机下移，相邻节点间贝塞尔连线逐段描边生长；节点、标题、荧光色可换。",
    {
      nodes: [
        "Aroll | 640 | 420",
        "Broll | 1180 | 740",
        "动效 | 1360 | 1060",
        "花字 | 840 | 1380",
        "音乐 | 480 | 1700",
        "音效 | 920 | 2020",
        "调色 | 1120 | 2340",
        "输出 | 680 | 2580",
      ].join("\n"),
      title: "CONTENT WORKFLOW",
      accentColor: "#76e000",
    },
    [
      { key: "nodes", label: "节点列表", type: "textarea", rows: 8, help: "每行一个节点：标签 | x | y（设计稿 1920×2800 坐标）；至少 2 个" },
      { key: "title", label: "主标题", type: "text" },
      { key: "accentColor", label: "荧光色", type: "color" },
    ],
    ["生长描画", "逐条落位"],
    1920,
    1080,
  ),
  timelineEffect(
    "comic-editor-demo",
    "小克剪辑分镜",
    "打字 → 编辑器 → 角色拖素材 → 转场 → 文字 → 调色 → 卡点 → 导出的 24 秒分镜演示；内容保持原样。",
    { showBubbles: true },
    [{ key: "showBubbles", label: "显示角色气泡", type: "toggle" }],
    ["逐条落位", "对撞并置"],
    1920,
    1080,
  ),
  ...UI_MOTION_EFFECTS,
];

for (const effect of INTERNAL_EFFECTS) {
  lookup.set(effect.id, effect);
}

export function getEffect(legacyId: string | undefined) {
  if (!legacyId) return undefined;
  return lookup.get(legacyId);
}

export const EFFECT_COUNT = lookup.size;

export const MOTION_GROUPS = EFFECT_GROUPS.map((group) => ({
  title: group.title,
  ids: group.effects.map((effect) => effect.id),
}));

