// AI署名: 豆包 | 2026-12-02 | 参数化 AI 对话组件与七步时间线引擎
import React, { useEffect, useMemo, useRef, useState } from "react";
import manifest from "../../../data/manifests/component/ai-chat-dialog.json";

type Params = Record<string, unknown>;

interface Props {
  params: Params;
  playToken?: number;
  paused?: boolean;
  speed?: number;
  onTick?: (state: { time: number; total: number; playing: boolean; phase: string }) => void;
  controllerRef?: React.MutableRefObject<DialogController | null>;
}

export interface DialogController {
  play: () => void;
  pause: () => void;
  replay: () => void;
  step: () => void;
  seek: (time: number) => void;
}

export interface PlanPhase {
  key: string;
  label: string;
  start: number;
  end: number;
}

export interface Plan {
  phases: PlanPhase[];
  marks: Record<string, number>;
  total: number;
  replyMessages: string[];
  replyChars: number;
}

const num = (params: Params, key: string, fallback = 0) => {
  const value = Number(params[key]);
  return Number.isFinite(value) ? value : fallback;
};
const str = (params: Params, key: string, fallback = "") => String(params[key] ?? fallback);
const bool = (params: Params, key: string, fallback = false) =>
  typeof params[key] === "boolean" ? (params[key] as boolean) : fallback;

export function splitReplies(text: string): string[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean);
  return blocks.length ? blocks : [""];
}

export function buildPlan(params: Params): Plan {
  const enter = Math.max(0, num(params, "enterDuration", 420));
  const focusDelay = Math.max(0, num(params, "focusDelay", 600));
  const typingSpeed = Math.max(0, num(params, "typingSpeed", 45));
  const typingPause = Math.max(0, num(params, "typingPause", 400));
  const sendFlash = Math.max(0, num(params, "sendFlashMs", 260));
  const thinkingDelay = Math.max(0, num(params, "thinkingDelay", 200));
  const thinkingDuration = Math.max(200, num(params, "thinkingDuration", 900));
  const replySpeed = Math.max(0, num(params, "replySpeed", 30));
  const hold = Math.max(0, num(params, "holdDuration", 1200));

  const promptChars = Array.from(str(params, "userPrompt")).length;
  const typingDuration = typingSpeed === 0 ? 0 : promptChars * typingSpeed;
  const replies = splitReplies(str(params, "replyText"));
  const replyChars = replies.reduce((sum, item) => sum + Array.from(item).length, 0);
  const replyDuration = replySpeed === 0 ? 0 : replyChars * replySpeed;

  const focusStart = enter;
  const typingStart = enter + focusDelay;
  const typingEnd = typingStart + typingDuration;
  const pauseEnd = typingEnd + typingPause;
  const sendEnd = pauseEnd + sendFlash;
  const thinkingStart = sendEnd + thinkingDelay;
  const thinkingEnd = thinkingStart + thinkingDuration;
  const replyEnd = thinkingEnd + replyDuration;
  const total = replyEnd + hold + (hold > 0 ? 0 : 0);

  return {
    phases: [
      { key: "enter", label: "进入画布", start: 0, end: enter },
      { key: "focus", label: "聚焦输入框", start: focusStart, end: typingStart },
      { key: "typing", label: "逐字打字", start: typingStart, end: typingEnd },
      { key: "pause", label: "输入停顿", start: typingEnd, end: pauseEnd },
      { key: "send", label: "点击发送", start: pauseEnd, end: sendEnd },
      { key: "thinking", label: "AI 思考", start: thinkingStart, end: thinkingEnd },
      { key: "reply", label: "AI 回复", start: thinkingEnd, end: replyEnd },
      { key: "hold", label: "完成停留", start: replyEnd, end: replyEnd + hold },
    ],
    marks: {
      enter: 0,
      focus: focusStart,
      typing: typingStart,
      send: pauseEnd,
      thinking: thinkingStart,
      reply: thinkingEnd,
      hold: replyEnd,
      done: replyEnd + hold,
    },
    total: replyEnd + hold,
    replyMessages: replies,
    replyChars,
  };
}

function phaseAt(plan: Plan, time: number): string {
  for (const phase of plan.phases) {
    if (time >= phase.start && time < phase.end) return phase.key;
  }
  return "done";
}

function typedCount(fullText: string, elapsed: number, speed: number): number {
  const total = Array.from(fullText).length;
  if (elapsed <= 0) return 0;
  if (speed <= 0) return total;
  return Math.min(total, Math.floor(elapsed / speed));
}

export function AiChatDialog({ params, playToken = 0, paused = false, speed = 1, onTick, controllerRef }: Props) {
  const plan = useMemo(() => buildPlan(params), [params]);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const totalRef = useRef(plan.total);
  totalRef.current = plan.total;

  const reduceMode = str(params, "reduceMotion", "auto");
  const systemReduce =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;
  const reduced = reduceMode === "on" || (reduceMode === "auto" && systemReduce);

  useEffect(() => {
    timeRef.current = 0;
    setTime(0);
    setPlaying(!reduced);
    playingRef.current = !reduced;
  }, [playToken, reduced]);

  useEffect(() => {
    if (reduced) {
      timeRef.current = plan.total;
      setTime(plan.total);
      setPlaying(false);
      return;
    }
    if (!playing || paused) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) * (speed > 0 ? speed : 1);
      last = now;
      const next = Math.min(totalRef.current, timeRef.current + delta);
      timeRef.current = next;
      setTime(next);
      if (next < totalRef.current) raf = requestAnimationFrame(tick);
      else {
        playingRef.current = false;
        setPlaying(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, paused, speed, plan.total, reduced]);

  useEffect(() => {
    if (!controllerRef) return;
    controllerRef.current = {
      play: () => {
        if (timeRef.current >= plan.total) {
          timeRef.current = 0;
          setTime(0);
        }
        playingRef.current = true;
        setPlaying(true);
      },
      pause: () => {
        playingRef.current = false;
        setPlaying(false);
      },
      replay: () => {
        timeRef.current = 0;
        setTime(0);
        playingRef.current = true;
        setPlaying(true);
      },
      step: () => {
        const nextMark = plan.phases.map((phase) => phase.start).find((mark) => mark > timeRef.current + 1);
        const target = nextMark ?? plan.total;
        timeRef.current = target;
        setTime(target);
        setPlaying(false);
      },
      seek: (value: number) => {
        const clamped = Math.max(0, Math.min(plan.total, value));
        timeRef.current = clamped;
        setTime(clamped);
      },
    };
    return () => {
      controllerRef.current = null;
    };
  }, [controllerRef, plan]);

  useEffect(() => {
    onTick?.({ time, total: plan.total, playing, phase: phaseAt(plan, time) });
  }, [time, playing, plan, onTick]);

  const phase = phaseAt(plan, time);
  const focused = time >= plan.marks.focus;
  const sent = time >= plan.marks.send + 0.001;
  const thinking = time >= plan.marks.thinking && time < plan.marks.reply;
  const replyStart = plan.marks.reply;
  const replyElapsed = Math.max(0, time - replyStart);
  const replySpeed = Math.max(0, num(params, "replySpeed", 30));
  const replyProgress = typedCount("x".repeat(plan.replyChars), replyElapsed, replySpeed);

  const promptText = str(params, "userPrompt");
  const typingSpeed = Math.max(0, num(params, "typingSpeed", 45));
  const typed = sent ? Array.from(promptText).length : typedCount(promptText, Math.max(0, time - plan.marks.typing), typingSpeed);

  const userVisible = sent;
  const assistantVisible = time >= replyStart;

  const messages: Array<{ role: "user" | "thinking" | "ai"; text: string; complete?: boolean }> = [];
  if (userVisible) messages.push({ role: "user" as const, text: promptText });
  if (thinking) messages.push({ role: "thinking" as const, text: str(params, "thinkingText", "正在思考") });
  if (assistantVisible) {
    let remaining = replyProgress;
    for (const [index, block] of plan.replyMessages.entries()) {
      if (remaining <= 0 && index > 0) break;
      const chars = Array.from(block).slice(0, Math.max(0, remaining)).join("");
      if (remaining > 0 || replyProgress === 0) {
        messages.push({ role: "ai" as const, text: chars, complete: remaining >= Array.from(block).length });
      }
      remaining -= Array.from(block).length;
    }
  }

  const theme = str(params, "theme", "light");
  const dark = theme === "dark";
  const width = num(params, "width", 380);
  const height = num(params, "height", 520);
  const radius = num(params, "radius", 18);
  const padding = num(params, "padding", 16);
  const gap = num(params, "messageGap", 14);
  const composerHeight = num(params, "composerHeight", 96);
  const bubbleMax = num(params, "bubbleMaxWidth", 78);
  const fontSize = num(params, "fontSize", 14);
  const accent = str(params, "accentColor", "#087cff");
  const userBubble = str(params, "userBubbleColor", "#e5f1ff");
  const aiBubble = str(params, "assistantBubbleColor", "#f5f5f7");
  const offsetX = num(params, "offsetX", 0);
  const offsetY = num(params, "offsetY", 0);
  const shadow = str(params, "shadow", "soft") === "soft";
  const showLabel = bool(params, "showStatusLabel", true);
  const showTime = bool(params, "showTimestamps", false);
  const cursorBlink = bool(params, "cursorBlink", true);
  const focusRing = bool(params, "focusRing", true);
  const direction = str(params, "insertDirection", "fade-up");
  const autoScroll = bool(params, "autoScroll", true);
  const scrollDuration = num(params, "scrollDuration", 300);

  const surface = dark ? "#1c1d21" : "#ffffff";
  const textColor = dark ? "#f2f3f5" : "#202124";
  const mutedColor = dark ? "#a5a8b3" : "#777982";
  const lineColor = dark ? "#33353c" : "#e8e8ec";
  const composerBg = dark ? "#24262c" : "#ffffff";

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;
    try {
      el.scrollTo({ top: el.scrollHeight, behavior: scrollDuration > 0 ? "smooth" : "auto" });
    } catch {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, replyProgress, autoScroll, scrollDuration]);

  return (
    <div className="aw-dialog-wrap" style={{ transform: `translate(${offsetX}px, ${offsetY}px)` }}>
      <div
        className={`aw-dialog aw-dialog--${phase}${reduced ? " aw-dialog--reduced" : ""}`}
        role="group"
        aria-label={str(params, "ariaLabel", "AI 对话演示")}
        style={{
          width,
          height,
          borderRadius: radius,
          background: surface,
          color: textColor,
          fontSize,
          border: `1px solid ${lineColor}`,
          boxShadow: shadow ? (dark ? "0 18px 44px #00000066" : "0 14px 38px #2021241f") : "none",
          ["--aw-accent" as string]: accent,
        }}
      >
        <header className="aw-dialog-titlebar" style={{ borderColor: lineColor }}>
          <span className="aw-dialog-traffic" aria-hidden="true">
            <i style={{ background: "#ff6259" }} />
            <i style={{ background: "#ffbf3e" }} />
            <i style={{ background: "#30c94b" }} />
          </span>
          <span className="aw-dialog-title">{str(params, "welcomeTitle", "新对话")}</span>
          <span className="aw-dialog-dots" aria-hidden="true">
            ⋯
          </span>
        </header>

        <section
          className="aw-dialog-thread"
          ref={scrollRef}
          aria-live="polite"
          style={{ padding: `18px ${padding}px 12px`, gap }}
        >
          {!userVisible && !thinking && !assistantVisible ? (
            <div className="aw-dialog-welcome">
              <span className="aw-dialog-mark" style={{ color: accent, borderColor: `${accent}33` }}>
                ✳
              </span>
              <h2>{str(params, "welcomeTitle", "有什么可以帮你？")}</h2>
              <p style={{ color: mutedColor }}>输入一条消息，看看对话如何开始。</p>
            </div>
          ) : null}

          {messages.map((message, index) => {
            if (message.role === "thinking") {
              return (
                <div className="aw-msg aw-msg--ai" key={`thinking-${index}`}>
                  {showLabel ? (
                    <span className="aw-msg-label" style={{ color: mutedColor }}>
                      {str(params, "assistantName", "助手")}
                      {showTime ? <em style={{ color: mutedColor }}> · 刚刚</em> : null}
                    </span>
                  ) : null}
                  <div className="aw-bubble aw-bubble--thinking" style={{ background: aiBubble, color: mutedColor, borderRadius: 16 }}>
                    <span>{message.text}</span>
                    <span className="aw-thinking-dots" aria-hidden="true">
                      <i style={{ background: mutedColor }} />
                      <i style={{ background: mutedColor }} />
                      <i style={{ background: mutedColor }} />
                    </span>
                  </div>
                </div>
              );
            }
            const isUser = message.role === "user";
            return (
              <div
                className={`aw-msg aw-msg--${isUser ? "user" : "ai"} aw-insert--${direction}`}
                key={`${message.role}-${index}`}
              >
                {showLabel ? (
                  <span className="aw-msg-label" style={{ color: mutedColor }}>
                    {isUser ? str(params, "userName", "你") : str(params, "assistantName", "助手")}
                    {showTime ? <em style={{ color: mutedColor }}> · 刚刚</em> : null}
                  </span>
                ) : null}
                <div
                  className="aw-bubble"
                  style={{
                    background: isUser ? userBubble : aiBubble,
                    color: dark && !isUser ? "#f2f3f5" : undefined,
                    maxWidth: `${bubbleMax}%`,
                    border: `1px solid ${isUser ? `${accent}33` : lineColor}`,
                    borderRadius: 16,
                    borderBottomRightRadius: isUser ? 6 : 16,
                    borderBottomLeftRadius: isUser ? 16 : 6,
                  }}
                >
                  {message.text}
                  {!message.complete && assistantVisible && !reduced ? (
                    <span className="aw-cursor" style={{ background: accent }} />
                  ) : null}
                </div>
              </div>
            );
          })}
        </section>

        <div className="aw-dialog-composer-wrap" style={{ borderColor: lineColor }}>
          <div
            className={`aw-dialog-composer${focused ? " is-focused" : ""}`}
            style={{
              minHeight: composerHeight,
              borderColor: focused && focusRing ? accent : lineColor,
              boxShadow: focused && focusRing ? `0 0 0 3px ${accent}1f` : "none",
              background: composerBg,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
            }}
          >
            <div className="aw-dialog-input" aria-hidden="true">
              {typed > 0 && !sent ? (
                <span>
                  {Array.from(promptText).slice(0, typed).join("")}
                  {focused && !reduced ? (
                    <span
                      className={`aw-caret${cursorBlink ? " is-blinking" : ""}`}
                      style={{ background: accent }}
                    />
                  ) : null}
                </span>
              ) : (
                <span style={{ color: mutedColor }}>
                  {str(params, "placeholder", "给 AI 助手发送消息")}
                  {focused && !sent && !reduced ? (
                    <span className={`aw-caret${cursorBlink ? " is-blinking" : ""}`} style={{ background: accent }} />
                  ) : null}
                </span>
              )}
            </div>
            <div className="aw-dialog-composer-footer">
              <span style={{ color: mutedColor }}>Enter 发送 · Shift + Enter 换行</span>
              <span
                className={`aw-dialog-send${phase === "send" ? " is-sending" : ""}`}
                style={{
                  background: sent ? `${accent}55` : accent,
                  color: "#fff",
                  transform: phase === "send" ? "translateY(-2px) scale(0.94)" : "none",
                }}
                aria-hidden="true"
              >
                ↑
              </span>
            </div>
          </div>
        </div>

        {reduced ? (
          <span className="aw-dialog-reduced-badge" style={{ background: dark ? "#2f3138" : "#f3f4f6", color: mutedColor }}>
            已减少动态
          </span>
        ) : null}
      </div>
    </div>
  );
}

export const AI_CHAT_MANIFEST = manifest;
