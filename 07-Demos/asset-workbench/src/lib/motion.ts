// AI署名: 豆包 | 2026-12-02 | 第三方动效 + 项目自有动效的统一查找表
import type { ComponentType } from "react";
import { EFFECT_GROUPS } from "../../../../08-Third-Party/OverlayStudioFree/effects/registry";
import type { EffectDef, EffectProps } from "../../../../08-Third-Party/OverlayStudioFree/effects/types";
import "../../../../08-Third-Party/OverlayStudioFree/effects/hud/hud.css";
import "../../../../08-Third-Party/OverlayStudioFree/effects/hud/narrative/index.css";
import { CardWallDrift } from "../assets/card-wall-drift/CardWallDrift";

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
    ],
    Component: CardWallDrift as unknown as ComponentType<EffectProps<Record<string, unknown>>>,
    tags: ["3D 浮屏"],
  },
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
