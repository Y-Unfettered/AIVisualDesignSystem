// AI署名: 豆包 | 2026-12-02 | 第三方动效卡渲染宿主（自适应缩放、可控时钟与暂停）
// AI署名: doubao | 2026-12-04 | 动效实现表改为按需加载，加载期间渲染同尺寸空舞台
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { loadMotionLib } from "../lib/motionLoader";

const STAGE_W = 1920;
const STAGE_H = 1080;

// 第三方动效通过 window.__fxExportMs 读导出时钟。全页只允许一个受控实例持有它，
// 避免多个 MotionStage 同时挂载时每帧互相覆盖，也避免卸载时误删后来实例的时钟。
let activeClockOwner: symbol | null = null;

interface Props {
  legacyId: string;
  params: Record<string, unknown>;
  playToken?: number;
  playing?: boolean;
  speed?: number;
  controlled?: boolean;
  fit?: "contain" | "cover";
  stageLabel?: string;
}

/**
 * 第三方卡片没有 pause API，可用两条通道冻结：
 * 1) 写入 window.__fxExportMs：卡片内的 useCountUp/useElapsed/useProgress 会在渲染期读它，
 *    写 0 即回到首帧，写递增值即按虚拟时钟推进；
 * 2) 暂停子树 CSS 动画与过渡。
 * 个别纯 CSS 动画卡暂停后仍可能有细微残余，本项目已知限制里登记。
 */
export function MotionStage({ legacyId, params, playToken = 0, playing = true, speed = 1, controlled = false, fit = "contain" }: Props) {
  const [lib, setLib] = useState<typeof import("../lib/motion") | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const effect = lib?.getEffect(legacyId);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const clockOwnerRef = useRef<symbol>(Symbol("motion-clock"));
  const [scale, setScale] = useState(0.25);
  const [clock, setClock] = useState(0);
  const clockRef = useRef(0);

  // 只有真的要渲染动效时才把整套实现拉进来；首屏从此不再带上 78 个动效模块
  useEffect(() => {
    let alive = true;
    loadMotionLib()
      .then((module) => {
        if (alive) setLib(module);
      })
      .catch(() => {
        if (alive) setLoadFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const update = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const ratio = width / STAGE_W;
      const ratioHeight = height / STAGE_H;
      setScale(fit === "cover" ? Math.max(ratio, ratioHeight) : Math.min(ratio, ratioHeight));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(host);
    return () => observer.disconnect();
  }, [fit]);

  useEffect(() => {
    clockRef.current = 0;
    setClock(0);
  }, [playToken, legacyId]);

  useEffect(() => {
    if (!controlled || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) * (speed > 0 ? speed : 1);
      last = now;
      clockRef.current += delta;
      setClock(clockRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [controlled, playing, speed, playToken, legacyId]);

  // 渲染期先写时钟，子组件首次渲染就能读到同一基准。
  // 只有当前唯一受控实例可以写；缩略图保持非受控，读不到全局时钟时走各自的实时动画。
  if (controlled) {
    if (!activeClockOwner) activeClockOwner = clockOwnerRef.current;
    if (activeClockOwner === clockOwnerRef.current) {
      (window as unknown as { __fxExportMs?: number }).__fxExportMs = clock;
    }
  }

  useEffect(() => {
    return () => {
      if (!controlled) return;
      if (activeClockOwner === clockOwnerRef.current) {
        delete (window as unknown as { __fxExportMs?: number }).__fxExportMs;
        activeClockOwner = null;
      }
    };
  }, [controlled]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const apply = () => {
      for (const animation of host.getAnimations({ subtree: true })) {
        try {
          if (playing) animation.play();
          else animation.pause();
        } catch {
          /* 个别动画不支持播放控制，跳过 */
        }
      }
    };
    apply();
    const timer = window.setTimeout(apply, 180);
    return () => window.clearTimeout(timer);
  }, [playing, controlled, playToken, legacyId]);

  if (!effect) {
    // 实现表还在路上时先占位，尺寸交给外层 .aw-preview-motion，避免加载完成时卡片跳动
    if (!lib && !loadFailed) return <div className="aw-stage" ref={hostRef} aria-busy="true" data-stage-loading="true" />;
    return (
      <div className="aw-stage-missing" role="alert">
        {loadFailed ? "动效实现加载失败" : "未找到动效实现"}：{legacyId}。请检查第三方 registry 或重新生成 manifest。
      </div>
    );
  }

  // 项目自有演示型动效额外需要 playing 才能把播放状态传进 iframe；第三方卡忽略这个 prop
  const Component = effect.Component as unknown as ComponentType<Record<string, unknown> & { playing?: boolean }>;
  const mergedParams = { ...(effect.defaults as Record<string, unknown>), ...params };

  return (
    <div className="aw-stage" ref={hostRef}>
      <div
        className="stage"
        data-card-theme={String(mergedParams.theme ?? "dark")}
        data-outro="false"
        style={
          {
            width: STAGE_W,
            height: STAGE_H,
            transform: `translate(-50%, -50%) scale(${scale})`,
            // 项目自有动效用纯 CSS 时间轴，倍速通过这个变量生效；第三方卡仍走 __fxExportMs
            "--aw-speed": String(speed > 0 ? speed : 1),
          } as React.CSSProperties
        }
      >
        <Component params={mergedParams} playToken={playToken} playing={playing} />
      </div>
    </div>
  );
}

