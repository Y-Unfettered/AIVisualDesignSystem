// AI署名: 豆包 | 2026-12-02 | 第三方动效卡查找表与渲染宿主
import { EFFECT_GROUPS } from "../../../../08-Third-Party/OverlayStudioFree/effects/registry";
import type { EffectDef } from "../../../../08-Third-Party/OverlayStudioFree/effects/types";
import "../../../../08-Third-Party/OverlayStudioFree/effects/hud/hud.css";
import "../../../../08-Third-Party/OverlayStudioFree/effects/hud/narrative/index.css";

const lookup = new Map<string, EffectDef<Record<string, unknown>>>();

for (const group of EFFECT_GROUPS) {
  for (const effect of group.effects) {
    lookup.set(effect.id, effect as EffectDef<Record<string, unknown>>);
  }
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
