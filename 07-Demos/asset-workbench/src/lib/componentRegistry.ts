// AI署名: WorkBuddy | 2026-12-02 | 组件注册表：按资产 id 选择实现与时间线构建器
import type { ComponentType } from "react";
import { AiChatDialog, buildPlan as buildDialogPlan } from "../assets/ai-chat-dialog/AiChatDialog";
import { Finder, buildPlan as buildFinderPlan } from "../assets/finder/Finder";
import type { ComponentPlan, ComponentProps } from "./componentTypes";
import type { AssetManifest } from "./types";

export interface ComponentImplementation {
  Component: ComponentType<ComponentProps>;
  buildPlan: (params: Record<string, unknown>) => ComponentPlan;
}

const REGISTRY: Record<string, ComponentImplementation> = {
  "component.ai-chat-dialog": { Component: AiChatDialog, buildPlan: buildDialogPlan },
  "component.finder": { Component: Finder, buildPlan: buildFinderPlan },
};

/** 未登记的组件回退到 AI 对话框，避免画布空白；manifest 的 implementation.path 是权威来源说明 */
export function resolveComponent(asset: AssetManifest): ComponentImplementation {
  return REGISTRY[asset.id] || REGISTRY["component.ai-chat-dialog"];
}

export const REGISTERED_COMPONENT_IDS = Object.keys(REGISTRY);
