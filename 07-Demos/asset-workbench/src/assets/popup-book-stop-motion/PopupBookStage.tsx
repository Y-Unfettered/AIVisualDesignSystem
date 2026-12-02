// AI署名: Claude | 2026-12-02 | 工作台内的立体书定格宿主：iframe 直连真实演示 + postMessage 遥控
import React, { useEffect, useRef } from "react";

/**
 * 这类「整段演示」资产不适合改写成 React 组件（Three.js 场景 + 自绘纸艺贴图），
 * 所以工作台只做宿主：iframe 载入 07-Demos/popup-book-stop-motion 的同一份 HTML，
 * 再把参数面板的数值与播放状态用 postMessage 发进去。演示只有一份，不复制。
 */
const SRC = "/demos/popup-book-stop-motion/index.html?embed=1&captions=1";
const PARAM_KEYS = ["fps", "jitter", "boil", "matter", "flicker"] as const;

interface Props {
  params: Record<string, unknown>;
  playToken?: number;
  playing?: boolean;
}

export function PopupBookStage({ params, playToken = 0, playing = true }: Props) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const readyRef = useRef(false);
  const sentRef = useRef("");

  const send = (message: unknown) => {
    const win = frameRef.current?.contentWindow;
    if (!win || !readyRef.current) return;
    win.postMessage(message, "*");
  };

  const payload = JSON.stringify({
    fps: Number(params.fps ?? 12),
    jitter: Number(params.jitter ?? 1),
    boil: Number(params.boil ?? 1),
    matter: Number(params.matter ?? 1),
    flicker: Number(params.flicker ?? 1),
    captions: params.captions !== false,
  });

  const syncAll = () => {
    const data = JSON.parse(payload) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};
    for (const key of PARAM_KEYS) patch[key] = data[key];
    patch.captions = data.captions;
    sentRef.current = payload;
    send({ type: "params", params: patch });
    send({ type: playing ? "play" : "pause" });
  };

  // 演示自己会先说一句 ready；iframe 的 load 事件可能早于脚本初始化，所以两条通道都收
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string } | null;
      if (data && data.type === "popup-book-ready") {
        readyRef.current = true;
        syncAll();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!readyRef.current || sentRef.current === payload) return;
    syncAll();
  }, [payload]);

  useEffect(() => {
    if (!readyRef.current) return;
    send({ type: playing ? "play" : "pause" });
  }, [playing]);

  useEffect(() => {
    if (!readyRef.current) return;
    send({ type: "replay" });
  }, [playToken]);

  return (
    <iframe
      ref={frameRef}
      title="立体书定格演示"
      src={SRC}
      loading="lazy"
      onLoad={() => {
        readyRef.current = true;
        syncAll();
      }}
      style={{ width: 1920, height: 1080, border: 0, display: "block", background: "#100b07" }}
    />
  );
}
