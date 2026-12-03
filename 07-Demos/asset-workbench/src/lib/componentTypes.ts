// AI署名: WorkBuddy | 2026-12-02 | 定义组件共享的控制器、时间线与预览契约
import type React from "react";

/** 组件画廊统一控制器：AI 对话框与 Finder 文件窗口都实现这组方法 */
export interface ComponentController {
  play: () => void;
  pause: () => void;
  replay: () => void;
  step: () => void;
  seek: (time: number) => void;
}

export type ComponentControllerRef = React.MutableRefObject<ComponentController | null>;

export interface ComponentPhase {
  key: string;
  label: string;
  start: number;
  end: number;
}

export interface ComponentPlan {
  phases: ComponentPhase[];
  marks: Record<string, number>;
  total: number;
}

export interface ComponentTick {
  time: number;
  total: number;
  playing: boolean;
  phase: string;
}

export interface ComponentProps {
  params: Record<string, unknown>;
  playToken?: number;
  paused?: boolean;
  speed?: number;
  onTick?: (state: ComponentTick) => void;
  controllerRef?: ComponentControllerRef;
}
