// AI署名: workbuddy | 2026-12-05 | 叙事型演示通用 iframe 宿主：一套 postMessage 协议服务 5 个 demo
// AI署名: workbuddy | 2026-12-05 | 修复 iframe 尺寸与工作台 1920×1080 舞台不匹配导致的黑边
import React, { useEffect, useRef } from "react";

/**
 * 这 5 个动效是「整段演示型」资产：自带 1280×720 / 1920×1080 虚拟舞台、确定性时间轴与控制条，
 * 不适合改写成 React 组件。工作台只做宿主：iframe 载入 07-Demos/<slug>/index.html 同一份文件，
 * 把参数面板的值与播放状态用 postMessage 发进去；演示只有一份，不复制。
 *
 * 协议（与 popup-book 一致，方向相反）：
 *   演示 → 宿主：{ type: "demo-ready", slug }
 *   宿主 → 演示：{ type: "params" | "play" | "pause" | "replay" | "speed" | "seek" }
 */
interface Props {
  slug: string;
  params: Record<string, unknown>;
  playToken?: number;
  playing?: boolean;
  speed?: number;
}

// 与工作台 MotionStage 的舞台尺寸一致；不同演示的内部画布（1280×720 / 1920×1080）
// 在各自 index.html 里按 iframe 宽度等比缩放铺满，宿主不再按演示分别设尺寸。
const STAGE_W = 1920;
const STAGE_H = 1080;

const PARAM_KEYS: Record<string, string[]> = {
  "molecule-fan-reveal": ["titleOutline", "titleSolid", "subtitle", "cardItems", "fanSpread", "fanArc", "fanRot"],
  "camus-3d-flip": ["leftCardImage", "backCardImage", "frontTitleZh", "frontTitleEn", "sideChars", "moveX", "flipAngle"],
  "card-keep-reshuffle": ["cards", "keptCards", "finalOrder", "subtitles", "fanSpread", "fanAngle"],
  "content-workflow": ["nodes", "title", "accentColor"],
  "comic-editor-demo": ["showBubbles"],
};

export function TimelineDemoStage({
  slug,
  params,
  playToken = 0,
  playing = true,
}: Props) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const readyRef = useRef(false);
  const sentRef = useRef("");
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const send = (message: unknown) => {
    const win = frameRef.current?.contentWindow;
    if (!win || !readyRef.current) return;
    win.postMessage(message, "*");
  };

  const payload = JSON.stringify(
    Object.fromEntries((PARAM_KEYS[slug] || []).map((key) => [key, params[key]])),
  );

  const syncAll = () => {
    const patch = JSON.parse(payload) as Record<string, unknown>;
    send({ type: "params", params: patch });
    send({ type: playingRef.current ? "play" : "pause" });
    sentRef.current = payload;
  };

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; slug?: string } | null;
      if (data && data.type === "demo-ready" && data.slug === slug) {
        readyRef.current = true;
        syncAll();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  useEffect(() => {
    if (!readyRef.current || sentRef.current === payload) return;
    syncAll();
  }, [payload]);

  useEffect(() => {
    if (!readyRef.current) return;
    send({ type: playing ? "play" : "pause" });
  }, [playing]);

  useEffect(() => {
    if (!readyRef.current || playToken === 0) return;
    send({ type: "replay" });
  }, [playToken]);

  return (
    <iframe
      ref={frameRef}
      title={`${slug} 演示`}
      src={`/demos/${slug}/index.html?embed=1`}
      loading="lazy"
      onLoad={() => {
        readyRef.current = true;
        syncAll();
      }}
      style={{ width: STAGE_W, height: STAGE_H, border: 0, display: "block", background: "#18181b" }}
    />
  );
}
