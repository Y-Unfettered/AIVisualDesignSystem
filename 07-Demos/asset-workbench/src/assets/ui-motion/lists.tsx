// AI署名: 豆包 | 2026-12-03 | 列表与终端类 UI 动效包装：无限卡片、无缝跑马灯、列表逐条、Dock、滚动条
import type { CSSProperties } from "react";
import { Frame, text, num, bool, type UiMotionComponentProps } from "./Frame";
import { Replay } from "./shared";
import { InfiniteMovingCards } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/infinite-moving-cards";
import LogoLoop from "../../../../../08-Third-Party/UI-Motion/reactbits/LogoLoop";
import AnimatedList from "../../../../../08-Third-Party/UI-Motion/reactbits/AnimatedList";
import Dock from "../../../../../08-Third-Party/UI-Motion/reactbits/Dock";
import { TickerMarquee } from "../../../../../08-Third-Party/UI-Motion/cybr/ui/ticker-marquee";

export function InfiniteCardsDemo({ params, playToken }: UiMotionComponentProps) {
  const quotes = text(
    params.items,
    "把重复的沟通变成一次点名\n用现成的动效，不再重新写一遍\n参数写在契约里，AI 不用猜\n每一条都能回放到同一帧",
  )
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const items = (quotes.length ? quotes : ["把重复的沟通变成一次点名"]).map((quote, index) => ({
    quote,
    name: ["资产库", "工作台", "动效", "协作"][index % 4],
    title: ["统一入口", "可视化调参", "可复制片段", "减少返工"][index % 4],
  }));

  return (
    <Frame
      id="ui-infinite-cards"
      title="无限卡片"
      en="Infinite Moving Cards"
      category="列表"
      hint="两排卡片反向无缝滚动，悬停暂停；用于口碑、日志或功能条"
      note="Aceternity"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="flex h-full w-full items-center overflow-hidden bg-[#0b0d10] py-10">
          <InfiniteMovingCards
            items={items}
            direction={text(params.direction, "left") as "left" | "right"}
            speed={text(params.speed, "slow") as "fast" | "normal" | "slow"}
            pauseOnHover={bool(params.pause, true)}
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function LogoLoopDemo({ params, playToken }: UiMotionComponentProps) {
  const names = text(params.items, "Cursor\nVercel\nLinear\nRaycast\nFigma\nNotion")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const logos = (names.length ? names : ["Cursor", "Vercel"]).map((name) => ({
    node: (
      <span style={{ fontSize: 26, fontWeight: 600, color: "#c9d1da", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
        {name}
      </span>
    ),
  }));

  return (
    <Frame
      id="ui-logo-loop"
      title="无缝跑马灯"
      en="Logo Loop"
      category="列表"
      hint="内容首尾相接循环，两端渐隐；适合客户 logo、关键词带"
      note="React Bits"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="flex h-full w-full items-center bg-[#0b0d10]">
          <LogoLoop
            logos={logos}
            speed={num(params.speed, 90)}
            direction={text(params.direction, "left") as "left" | "right"}
            gap={num(params.gap, 64)}
            logoHeight={num(params.height, 30)}
            pauseOnHover={bool(params.pause, true)}
            fadeOut
            width="100%"
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function AnimatedListDemo({ params, playToken }: UiMotionComponentProps) {
  const rows = text(params.items, "聚光卡片\n流光文字\n磁吸按钮\n无缝跑马灯")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const items = (rows.length ? rows : ["聚光卡片"]).map((title, index) => ({
    title,
    description: ["鼠标跟随的柔光", "文字表面的扫光", "指针靠近时位移", "首尾相接的循环"][index % 4],
    meta: `${String(index + 1).padStart(2, "0")}`,
  }));

  return (
    <Frame
      id="ui-animated-list"
      title="列表逐条进入"
      en="Animated List"
      category="列表"
      hint="条目依次弹入并在悬停/方向键切换时高亮；上下有渐隐遮罩"
      note="React Bits"
    >
      <Replay token={playToken}>
        <div style={{ width: 720, height: 420 }}>
          <AnimatedList
            items={items}
            animation={text(params.animation, "pop") as "pop" | "slide" | "fade"}
            /* 第三方 stagger 的单位是「秒」（默认 0.05），manifest 里按毫秒登记（默认 70），
               要除以 1000 再传。之前直接传 70，第 2/3/4 条的入场延迟变成 70/140/210 秒，
               表现就是「只显示一条」，其余停在 opacity: 0 的隐藏姿态。 */
            stagger={num(params.stagger, 70) / 1000}
            showGradients
            displayScrollbar={false}
            enableArrowNavigation
            selectOnHover
            /* 第三方 width 默认 420、maxHeight 默认 440：不显式传就只按 420 宽渲染，
               再加上视口高度和渐变遮罩，4 条里只有 1 条落在可见区，其余停在 opacity 0 的入场姿态。
               这里让列表撑满外层 720×420，并把视口高度对齐容器，保证 4 条都进视野。 */
            width="100%"
            maxHeight={420}
            fadeSize={28}
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function DockDemo({ params, playToken }: UiMotionComponentProps) {
  const labels = text(params.items, "首页\n资产\n动效\n组件\n设置")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const icons = ["◉", "▤", "◈", "▣", "⚙"];
  const items = (labels.length ? labels : ["首页"]).map((label, index) => ({
    label,
    icon: (
      <span style={{ fontSize: 24, lineHeight: 1, color: "#e8eaed" }} aria-hidden="true">
        {icons[index % icons.length]}
      </span>
    ),
  }));

  return (
    <Frame
      id="ui-dock"
      title="Dock 放大"
      en="Dock"
      category="列表"
      hint="指针靠近时图标按距离放大并轻微上浮，离开后回弹；适合工具入口"
      note="React Bits"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-8 bg-[#0b0d10]">
          <p style={{ fontSize: 20, color: "#7e8894" }}>把指针移到下方图标上</p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              width: 560,
              minHeight: num(params.panelHeight, 82),
              // 组件按自身测得的容器宽度算缩放，舞台里实测偏小，统一放大到可辨大小
              transform: "scale(1.8)",
              transformOrigin: "center",
            }}
          >
            <Dock
              items={items}
              position="bottom"
              theme="dark"
              baseItemSize={num(params.baseSize, 54)}
              magnification={num(params.magnification, 78)}
              distance={num(params.distance, 180)}
              panelHeight={num(params.panelHeight, 82)}
              gap={num(params.gap, 10)}
              showLabels
              showIndicators
              accentColor={text(params.accent, "#ff8a3d")}
              // 组件的自适应缩放会按首帧测得宽度算 fit，舞台内首帧为 0，导致图标被缩到 ~20px；这里按参数写死
              style={
                {
                  "--dock-base": `${num(params.baseSize, 54)}px`,
                  "--dock-thickness": `${num(params.panelHeight, 82)}px`,
                  "--dock-pad": `${Math.max(0, (num(params.panelHeight, 82) - num(params.baseSize, 54)) / 2)}px`,
                  "--dock-reach": `${Math.max(0, num(params.magnification, 78) - num(params.baseSize, 54))}px`,
                } as CSSProperties
              }
            />
          </div>
        </div>
      </Replay>
    </Frame>
  );
}

export function TickerMarqueeDemo({ params, playToken }: UiMotionComponentProps) {
  const rows = text(params.items, "AI 视觉资源库\n动效可回放\n参数可调\n复制即用")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const items = (rows.length ? rows : ["AI 视觉资源库"]).map((row, index) => (
    <span key={`${row}-${index}`} style={{ fontSize: num(params.size, 30), fontWeight: 700, letterSpacing: "-0.01em", color: index % 2 ? "#ff8a3d" : "#f8f9fa" }}>
      {row}
      <span style={{ margin: "0 26px", color: "#4b535d" }}>◆</span>
    </span>
  ));

  return (
    <Frame
      id="ui-ticker-marquee"
      title="滚动条"
      en="Ticker Marquee"
      category="列表"
      hint="横向循环滚动，悬停可暂停；用于公告、关键词带、活动信息"
      note="CYBR//UI"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="flex h-full w-full items-center bg-[#0b0d10]">
          <TickerMarquee items={items} duration={num(params.duration, 26)} reverse={bool(params.reverse, false)} />
        </div>
      </Replay>
    </Frame>
  );
}
