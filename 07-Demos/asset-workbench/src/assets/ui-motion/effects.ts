// AI署名: 豆包 | 2026-12-03 | UI 动效注册表：纯数据 + 组件映射，避免默认值与生成脚本漂移
import type { ComponentType } from "react";
import type { EffectDef } from "../../../../../08-Third-Party/OverlayStudioFree/effects/types";
import { UI_MOTION_ALL } from "./effects-data-all";
import type { UiMotionComponentProps } from "./Frame";
import { KeyboardDemo } from "./keyboard";
import {
  BlurTextDemo,
  DecryptedTextDemo,
  FlipWordsDemo,
  GlitchHeadingDemo,
  RotatingTextDemo,
  ShinyTextDemo,
  SplitTextDemo,
  TextGenerateDemo,
  TypewriterTerminalDemo,
} from "./text";
import { AuroraDemo, BeamsDemo, DataRainDemo, DotGridDemo, MeteorsDemo, SpotlightBgDemo } from "./background";
import {
  CardHoverGroupDemo,
  CardSwapDemo,
  GlareHoverDemo,
  HardOffsetButtonDemo,
  MagnetDemo,
  MovingBorderDemo,
  SpotlightCardDemo,
  StarBorderDemo,
  TiltCardDemo,
} from "./cards";
import { AnimatedListDemo, DockDemo, InfiniteCardsDemo, LogoLoopDemo, TickerMarqueeDemo } from "./lists";

const COMPONENTS: Record<string, ComponentType<UiMotionComponentProps>> = {
  "ui-shiny-text": ShinyTextDemo,
  "ui-split-text": SplitTextDemo,
  "ui-blur-text": BlurTextDemo,
  "ui-rotating-text": RotatingTextDemo,
  "ui-decrypted-text": DecryptedTextDemo,
  "ui-glitch-heading": GlitchHeadingDemo,
  "ui-flip-words": FlipWordsDemo,
  "ui-text-generate": TextGenerateDemo,
  "ui-typewriter-terminal": TypewriterTerminalDemo,
  "ui-keyboard": KeyboardDemo,
  "ui-aurora": AuroraDemo,
  "ui-spotlight": SpotlightBgDemo,
  "ui-beams": BeamsDemo,
  "ui-meteors": MeteorsDemo,
  "ui-dot-grid": DotGridDemo,
  "ui-data-rain": DataRainDemo,
  "ui-spotlight-card": SpotlightCardDemo,
  "ui-star-border": StarBorderDemo,
  "ui-glare-hover": GlareHoverDemo,
  "ui-magnet": MagnetDemo,
  "ui-moving-border": MovingBorderDemo,
  "ui-tilt-card": TiltCardDemo,
  "ui-card-swap": CardSwapDemo,
  "ui-card-hover-group": CardHoverGroupDemo,
  "ui-hard-offset-button": HardOffsetButtonDemo,
  "ui-infinite-cards": InfiniteCardsDemo,
  "ui-logo-loop": LogoLoopDemo,
  "ui-animated-list": AnimatedListDemo,
  "ui-dock": DockDemo,
  "ui-ticker-marquee": TickerMarqueeDemo,
};

export const UI_MOTION_EFFECTS: EffectDef<Record<string, unknown>>[] = UI_MOTION_ALL.flatMap((item) => {
  const Component = COMPONENTS[item.id];
  if (!Component) {
    console.warn(`UI 动效缺少组件实现，已跳过：${item.id}`);
    return [];
  }
  return [
    {
      id: item.id,
      name: item.name,
      description: item.description,
      tags: item.tags,
      defaults: item.defaults,
      controls: item.controls,
      Component: Component as unknown as ComponentType<{
        params: Record<string, unknown>;
        playToken: number;
      }>,
    },
  ];
});
