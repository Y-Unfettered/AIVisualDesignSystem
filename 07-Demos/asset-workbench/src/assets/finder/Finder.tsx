// AI署名: WorkBuddy | 2026-12-02 | 参数化 Finder 风格文件窗口组件与四步时间线
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentController, ComponentPhase, ComponentPlan, ComponentProps } from "../../lib/componentTypes";
import "../finder/finder.css";

type Params = Record<string, unknown>;

const num = (params: Params, key: string, fallback = 0) => {
  const value = Number(params[key]);
  return Number.isFinite(value) ? value : fallback;
};
const str = (params: Params, key: string, fallback = "") => String(params[key] ?? fallback);
const bool = (params: Params, key: string, fallback = false) =>
  typeof params[key] === "boolean" ? (params[key] as boolean) : fallback;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const PALETTE_LIGHT = {
  canvasColor: "#f5f5f7",
  surfaceColor: "#ffffff",
  sidebarColor: "#e8e8ed",
  textColor: "#202124",
  mutedColor: "#777982",
  selectedColor: "#d9d9df",
  lineColor: "#e8e8ec",
};
const PALETTE_DARK = {
  canvasColor: "#1c1d21",
  surfaceColor: "#24262c",
  sidebarColor: "#2a2c33",
  textColor: "#f2f3f5",
  mutedColor: "#a5a8b3",
  selectedColor: "#3a3d46",
  lineColor: "#3a3d46",
};
type ColorKey = keyof typeof PALETTE_LIGHT;

const ICON_PATHS: Record<string, React.ReactNode> = {
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  grid: (
    <>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </>
  ),
  folder: <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 9.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
  "file-text": (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h8" />
    </>
  ),
  cloud: (
    <>
      <path d="M20 16.2A4.5 4.5 0 0 0 18.5 7H17A6 6 0 1 0 5 16.3" />
      <path d="M16 16h.01" />
    </>
  ),
  image: (
    <>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L8 19" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
};
const DEFAULT_NAV = "最近使用|clock\n应用程序|grid\n桌面|folder\n文稿|file-text\n云盘|cloud";
const DEFAULT_CARDS = "设计资料|12 个项目|folder\n灵感收集|8 个项目|folder\n参考图.png|2.4 MB|image\n项目计划|今天 14:20|file-text";
const DEFAULT_ROWS =
  "产品界面|今天 15:42|—|已同步|folder\n视觉规范.md|昨天 18:10|24 KB||file-text\n封面草图.jpg|11月28日|1.8 MB||image";

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg
      className={`aw-finder-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[name] || ICON_PATHS["file-text"]}
    </svg>
  );
}

function parseRows(text: string, minCols: number): string[][] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      while (cells.length < minCols) cells.push("");
      return cells;
    });
}

export function buildPlan(params: Params): ComponentPlan {
  const enter = Math.max(0, num(params, "enterDuration", 420));
  const browse = Math.max(0, num(params, "browseDuration", 700));
  const select = Math.max(0, num(params, "selectDuration", 600));
  const hold = Math.max(0, num(params, "holdDuration", 1200));
  const phases: ComponentPhase[] = [
    { key: "enter", label: "进入画布", start: 0, end: enter },
    { key: "browse", label: "浏览卡片", start: enter, end: enter + browse },
    { key: "select", label: "选中文件", start: enter + browse, end: enter + browse + select },
    { key: "hold", label: "完成停留", start: enter + browse + select, end: enter + browse + select + hold },
  ];
  return {
    phases,
    marks: { enter: 0, browse: enter, select: enter + browse, hold: enter + browse + select, done: enter + browse + select + hold },
    total: enter + browse + select + hold,
  };
}

function phaseAt(plan: ComponentPlan, time: number): string {
  for (const phase of plan.phases) {
    if (time >= phase.start && time < phase.end) return phase.key;
  }
  return "done";
}

export function Finder({ params, playToken = 0, paused = false, speed = 1, onTick, controllerRef }: ComponentProps) {
  const plan = useMemo(() => buildPlan(params), [params]);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const totalRef = useRef(plan.total);
  totalRef.current = plan.total;

  const reduceMode = str(params, "reduceMotion", "auto");
  const systemReduce =
    typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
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
    const controller: ComponentController = {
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
        const clamped = clamp(value, 0, plan.total);
        timeRef.current = clamped;
        setTime(clamped);
      },
    };
    controllerRef.current = controller;
    return () => {
      controllerRef.current = null;
    };
  }, [controllerRef, plan]);

  useEffect(() => {
    onTick?.({ time, total: plan.total, playing, phase: phaseAt(plan, time) });
  }, [time, playing, plan, onTick]);

  const dark = str(params, "theme", "light") === "dark";
  const palette = dark ? PALETTE_DARK : PALETTE_LIGHT;
  const color = (key: ColorKey) => {
    const value = String(params[key] || "").trim();
    if (!value) return palette[key];
    if (dark && value.toLowerCase() === PALETTE_LIGHT[key].toLowerCase()) return PALETTE_DARK[key];
    return value;
  };

  const width = num(params, "width", 1100);
  const height = num(params, "height", 690);
  const sidebarWidth = num(params, "sidebarWidth", 220);
  const toolbarHeight = num(params, "toolbarHeight", 62);
  const contentPadding = num(params, "contentPadding", 24);
  const radius = num(params, "radius", 12);
  const fontSize = num(params, "fontSize", 14);
  const cardColumns = clamp(Math.round(num(params, "cardColumns", 4)), 1, 8);
  const accent = str(params, "accentColor", "#087cff");
  const showTrafficLights = bool(params, "showTrafficLights", true);
  const showSearch = bool(params, "showSearch", true);
  const showFileCards = bool(params, "showFileCards", true);
  const showTable = bool(params, "showTable", true);
  const showStatusTag = bool(params, "showStatusTag", true);
  const offsetX = num(params, "offsetX", 0);
  const offsetY = num(params, "offsetY", 0);

  const navItems = parseRows(str(params, "navItems", DEFAULT_NAV), 2);
  const cards = parseRows(str(params, "cards", DEFAULT_CARDS), 3);
  const rows = parseRows(str(params, "tableRows", DEFAULT_ROWS), 5);
  const activeNavIndex = clamp(Math.round(num(params, "activeNavIndex", 2)), 0, Math.max(0, navItems.length - 1));
  const dividerIndex = clamp(Math.round(num(params, "navDividerIndex", 4)), 0, navItems.length);
  const selectedRow = clamp(Math.round(num(params, "selectedRow", 0)), -1, Math.max(0, rows.length - 1));

  const phase = phaseAt(plan, time);
  const enterSpan = Math.max(1, plan.marks.browse);
  const enterProgress = reduced ? 1 : clamp(time / enterSpan, 0, 1);
  const hoverIndex = phase === "browse" ? clamp(Math.round(num(params, "hoverCard", 0)), -1, cards.length - 1) : -1;
  const selected = phase === "enter" ? -1 : selectedRow;

  return (
    <div className="aw-finder-wrap" style={{ transform: `translate(${offsetX}px, ${offsetY}px)` }}>
      <div
        className={`aw-finder-window${dark ? " is-dark" : ""}${reduced ? " is-reduced" : ""}`}
        role="group"
        aria-label={str(params, "ariaLabel", "Finder 风格文件窗口")}
        style={{
          width,
          height,
          borderRadius: radius,
          gridTemplateColumns: `${sidebarWidth}px 1fr`,
          background: color("surfaceColor"),
          color: color("textColor"),
          fontSize,
          border: `1px solid ${color("lineColor")}`,
          boxShadow: str(params, "shadow", "soft") === "soft" ? "0 18px 48px #20212426" : "none",
          opacity: reduced ? 1 : 0.18 + 0.82 * enterProgress,
          transform: reduced ? "none" : `translateY(${Math.round((1 - enterProgress) * 12)}px)`,
          ["--aw-finder-line" as string]: color("lineColor"),
          ["--aw-finder-muted" as string]: color("mutedColor"),
          ["--aw-finder-canvas" as string]: color("canvasColor"),
        }}
      >
        <aside className="aw-finder-sidebar" style={{ background: color("sidebarColor"), paddingLeft: clamp(Math.round(sidebarWidth * 0.06), 6, 24) }}>
          {showTrafficLights ? (
            <div className="aw-finder-traffic" aria-hidden="true">
              <i style={{ background: "#ff6259" }} />
              <i style={{ background: "#ffbf3e" }} />
              <i style={{ background: "#30c94b" }} />
            </div>
          ) : null}
          {navItems.map((item, index) => (
            <React.Fragment key={`nav-${index}`}>
              {index === 0 ? (
                <div className="aw-finder-group" style={{ color: color("mutedColor") }}>
                  {str(params, "favoritesLabel", "个人收藏")}
                </div>
              ) : null}
              {index === dividerIndex ? (
                <div className="aw-finder-group" style={{ color: color("mutedColor") }}>
                  {str(params, "locationsLabel", "位置")}
                </div>
              ) : null}
              <div
                className={`aw-finder-nav${index === activeNavIndex ? " is-active" : ""}`}
                style={index === activeNavIndex ? { background: color("selectedColor"), color: accent } : undefined}
              >
                <Icon name={item[1]} />
                <span className="aw-finder-label">{item[0]}</span>
              </div>
            </React.Fragment>
          ))}
        </aside>

        <main className="aw-finder-main">
          <header className="aw-finder-toolbar" style={{ height: toolbarHeight, borderColor: color("lineColor"), padding: `0 ${Math.round(toolbarHeight * 0.35)}px` }}>
            <button type="button" className="aw-finder-tool-btn" tabIndex={-1} aria-label="后退">
              <Icon name="chevron-left" />
            </button>
            <button type="button" className="aw-finder-tool-btn" tabIndex={-1} aria-label="前进">
              <Icon name="chevron-right" />
            </button>
            <span className="aw-finder-crumb">{str(params, "windowTitle", "桌面")}</span>
            {showSearch ? (
              <span className="aw-finder-search" style={{ borderColor: color("lineColor"), background: color("canvasColor"), color: color("mutedColor") }}>
                <Icon name="search" />
                <span>{str(params, "searchPlaceholder", "搜索")}</span>
              </span>
            ) : null}
          </header>

          <section className="aw-finder-content" style={{ padding: contentPadding }}>
            <div className="aw-finder-title">{str(params, "sectionTitle", "桌面")}</div>
            {showFileCards ? (
              <div className="aw-finder-cards" style={{ gridTemplateColumns: `repeat(${cardColumns}, minmax(110px, 1fr))` }}>
                {cards.map((card, index) => (
                  <div
                    key={`card-${index}`}
                    className={`aw-finder-card${index === hoverIndex ? " is-hover" : ""}`}
                    style={{
                      borderColor: color("lineColor"),
                      transform: index === hoverIndex ? "translateY(-3px)" : undefined,
                      boxShadow: index === hoverIndex ? `0 8px 18px ${accent}22` : undefined,
                    }}
                  >
                    <div className="aw-finder-card-icon" style={{ color: accent }}>
                      <Icon name={card[2] || "folder"} />
                    </div>
                    <div className="aw-finder-card-name">{card[0]}</div>
                    <div className="aw-finder-card-meta" style={{ color: color("mutedColor") }}>
                      {card[1]}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {showTable ? (
              <table className="aw-finder-table">
                <thead>
                  <tr>
                    <th>名称</th>
                    <th>修改日期</th>
                    <th>大小</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={`row-${index}`} className={index === selected ? "is-selected" : ""} style={index === selected ? { background: color("selectedColor") } : undefined}>
                      <td>
                        <span className="aw-finder-file">
                          <Icon name={row[4] || "file-text"} />
                          {row[0]}
                        </span>
                      </td>
                      <td>{row[1]}</td>
                      <td>{row[2]}</td>
                      <td>
                        {row[3] && showStatusTag ? (
                          <span className="aw-finder-tag" style={{ color: "#08733f", background: "#e3f6eb" }}>
                            {row[3]}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </section>
        </main>
      </div>
    </div>
  );
}
