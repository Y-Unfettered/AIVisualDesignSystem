// AI署名: 豆包 | 2026-12-03 | 卡片与按钮类 UI 动效包装：聚光卡、星轨描边、光泽、磁吸、流光边框、3D 倾斜、悬停卡片组、硬偏移按钮
import { Frame, text, num, type UiMotionComponentProps } from "./Frame";
import { Replay } from "./shared";
import SpotlightCard from "../../../../../08-Third-Party/UI-Motion/reactbits/SpotlightCard";
import StarBorder from "../../../../../08-Third-Party/UI-Motion/reactbits/StarBorder";
import GlareHover from "../../../../../08-Third-Party/UI-Motion/reactbits/GlareHover";
import Magnet from "../../../../../08-Third-Party/UI-Motion/reactbits/Magnet/Magnet";
import CardSwap, { Card as SwapCard } from "../../../../../08-Third-Party/UI-Motion/reactbits/CardSwap";
import { Button as MovingBorderButton } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/moving-border";
import { CardBody, CardContainer, CardItem } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/3d-card";
import { HoverEffect } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/card-hover-effect";
import { HardOffsetButton } from "../../../../../08-Third-Party/UI-Motion/cybr/ui/hard-offset-button";

const CARD_TEXT = { category: "卡片与按钮" as const, hint: "鼠标移进样张区域查看交互；触屏上会退化为静态，不依赖悬停传达信息" };

export function SpotlightCardDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-spotlight-card" title="聚光卡片" en="Spotlight Card" {...CARD_TEXT} note="React Bits">
      <Replay token={playToken}>
        <SpotlightCard
          theme="dark"
          spotlightColor={text(params.spotlightColor, "#ff8a3d")}
          intensity={num(params.intensity, 0.9)}
          spotlightSize={num(params.size, 55)}
          softness={num(params.softness, 0.7)}
          shape="circle"
          borderGlow={num(params.borderGlow, 0.55)}
          /* 官方默认纯指针驱动：鼠标不进来就完全静止，画廊预览里等于一张死图。
             打开 ambient 后光斑自己缓慢游走，指针进入再改为跟随。 */
          ambient={params.ambient !== false}
          className="uim-card"
        >
          <span className="uim-card-tag">{text(params.tag, "Workspace")}</span>
          <h4>{text(params.title, "鼠标到哪里，光跟到哪里")}</h4>
          <p>{text(params.body, "光斑只加亮卡片表层和描边，不改变内容颜色；离开后柔和回落。")}</p>
          <div style={{ marginTop: 26, display: "flex", gap: 10 }}>
            <span style={{ height: 8, width: 92, borderRadius: 99, background: text(params.spotlightColor, "#ff8a3d"), opacity: 0.85 }} />
            <span style={{ height: 8, width: 48, borderRadius: 99, background: "rgba(255,255,255,.16)" }} />
          </div>
        </SpotlightCard>
      </Replay>
    </Frame>
  );
}

export function StarBorderDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-star-border" title="星轨描边" en="Star Border" {...CARD_TEXT} note="React Bits">
      <Replay token={playToken}>
        <StarBorder
          as="button"
          color={text(params.color, "#ff8a3d")}
          trailColor={text(params.trailColor, "#5b6472")}
          duration={num(params.duration, 4)}
          thickness={num(params.thickness, 1.5)}
          radius={num(params.radius, 18)}
          stars={num(params.stars, 3)}
          glow={num(params.glow, 4)}
          theme="dark"
          backgroundColor="#14181e"
          textColor="#f2f4f7"
          style={{ padding: "30px 54px", fontSize: 22 }}
        >
          {text(params.label, "开始构建")}
        </StarBorder>
      </Replay>
    </Frame>
  );
}

export function GlareHoverDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-glare-hover" title="光泽掠过" en="Glare Hover" {...CARD_TEXT} note="React Bits">
      <Replay token={playToken}>
        <GlareHover
          width="420px"
          height="300px"
          background="#14181e"
          borderRadius="18px"
          borderColor="rgba(255,255,255,.12)"
          glareColor={text(params.glareColor, "#ffffff")}
          glareOpacity={num(params.opacity, 0.35)}
          glareAngle={num(params.angle, -30)}
          glareSize={num(params.glareSize, 220)}
          transitionDuration={num(params.duration, 800)}
        >
          <div style={{ padding: 30, height: "100%" }}>
            <span className="uim-card-tag">{text(params.tag, "Premium")}</span>
            <h4>{text(params.title, "一道光扫过表面")}</h4>
            <p>{text(params.body, "适合按钮、价格卡、会员卡；只在悬停时出现一次，不循环打扰。")}</p>
          </div>
        </GlareHover>
      </Replay>
    </Frame>
  );
}

export function MagnetDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-magnet" title="磁吸按钮" en="Magnet" {...CARD_TEXT} note="React Bits">
      <Replay token={playToken}>
        <Magnet
          padding={num(params.padding, 110)}
          magnetStrength={num(params.strength, 0.45)}
          maxOffset={num(params.maxOffset, 44)}
          tilt={num(params.tilt, 10)}
          scale={num(params.scale, 1.06)}
          axis={text(params.axis, "both") as "both" | "x" | "y"}
        >
          <button
            type="button"
            style={{
              padding: "26px 54px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,.18)",
              background: text(params.color, "#ff8a3d"),
              color: "#141414",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "-0.01em",
              cursor: "pointer",
            }}
          >
            {text(params.label, "靠近我")}
          </button>
        </Magnet>
      </Replay>
    </Frame>
  );
}

export function MovingBorderDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-moving-border" title="流光描边" en="Moving Border" {...CARD_TEXT} note="Aceternity">
      <Replay token={playToken}>
        <MovingBorderButton
          borderRadius="9999px"
          duration={num(params.duration, 3200)}
          /* 第三方外层默认 p-[1px]：光点全被内层实心面板盖住，只在 1px 缝里露出一条，
             画廊缩到 0.46 倍后等于看不见。沿用固定类名把缝加宽（见 ui-motion.css 的 .uim-mb-frame）。 */
          containerClassName="flex items-center justify-center uim-mb uim-mb-frame !h-auto !w-auto !min-w-[460px] border-0"
          /* 第三方默认是 w-40 h-16（160×64）的窄按钮，中文标签会被 overflow-hidden 切掉；
             这里把尺寸放开，让光点有足够的周长跑，标签也放得下。 */
          className="h-auto w-auto min-w-[420px] whitespace-nowrap bg-[#15191f] text-[#f2f4f7] border-neutral-700 text-[22px] px-14 py-7"
          /* 原来是运行时拼出来的 `bg-[radial-gradient(${color}_40%,transparent_60%)]`：Tailwind 扫不到动态字符串，
             类根本不会生成，光点没有背景色就等于看不见。改成固定类名 + CSS 变量传色。 */
          borderClassName="uim-mb-glow"
          /* 注意：第三方内部是 `<Component style={{ borderRadius }} {...otherProps}>`，我们传的 style 会整体覆盖它，
             不把 borderRadius 一起带上，外层就变成直角 + 浏览器默认 2px 边框的矩形。
             radius 用 9999px（胶囊），与内层 calc(9999px * 0.96) 的形状保持同心。 */
          style={{ "--uim-mb-color": text(params.color, "#ff8a3d"), borderRadius: "9999px" }}
        >
          {text(params.label, "流光沿边走")}
        </MovingBorderButton>
      </Replay>
    </Frame>
  );
}

export function TiltCardDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-tilt-card" title="3D 倾斜卡片" en="3D Card" {...CARD_TEXT} note="Aceternity">
      <Replay token={playToken}>
        <CardContainer className="inter-var">
          <CardBody className="relative h-auto w-[460px] rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b2027] to-[#0e1216] p-8 [transform-style:preserve-3d]">
            <CardItem translateZ={50} className="text-[26px] font-semibold text-white">
              {text(params.title, "卡片跟着指针倾斜")}
            </CardItem>
            <CardItem as="p" translateZ={30} className="mt-3 text-[15px] leading-relaxed text-neutral-400">
              {text(params.body, "通过 rotateX / rotateY 营造景深，内部元素按 Z 轴分层；离开后归位。")}
            </CardItem>
            <CardItem translateZ={70} className="mt-8">
              <div
                style={{
                  height: 132,
                  borderRadius: 14,
                  background: `linear-gradient(135deg, ${text(params.color, "#ff8a3d")}, #2a3038 70%)`,
                }}
              />
            </CardItem>
          </CardBody>
        </CardContainer>
      </Replay>
    </Frame>
  );
}

export function CardHoverGroupDemo({ params, playToken }: UiMotionComponentProps) {
  const items = text(params.items, "设计系统\n动效资产\n页面模板\n组件规范")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => ({
      title: line,
      description: ["令牌、组件与验收状态", "可播放的动效与参数", "按场景拼装的页面", "尺寸、间距与用法"][index % 4],
      // Aceternity 用 link 作为 key，重复会让列表整片重渲染，这里给唯一值
      link: `#card-${index + 1}`,
    }));

  return (
    <Frame id="ui-card-hover-group" title="悬停卡片组" en="Card Hover Effect" {...CARD_TEXT} note="Aceternity">
      <Replay token={playToken}>
        {/* 舞台是 grid 居中容器，直接放网格会收缩到内容宽度，这里给一个显式宽度 */}
        <div style={{ width: "100%" }}>
          <HoverEffect items={items.length ? items : [{ title: "设计系统", description: "令牌、组件与验收状态", link: "#card-1" }]} />
        </div>
      </Replay>
    </Frame>
  );
}

export function HardOffsetButtonDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-hard-offset-button"
      title="硬偏移按钮"
      en="Hard Offset Button"
      category="卡片与按钮"
      hint="悬停时按钮整体右下位移、阴影消失，像被按进纸面；赛博/工业风"
      note="CYBR//UI"
    >
      <Replay token={playToken}>
        <HardOffsetButton style={{ fontSize: num(params.size, 17) }}>{text(params.label, "立即执行")}</HardOffsetButton>
      </Replay>
    </Frame>
  );
}

const SWAP_CARDS = [
  { tag: "Tokens", title: "设计令牌", body: "颜色、字号、间距统一收口", color: "#ff8a3d" },
  { tag: "Motion", title: "动效资产", body: "可播放、可调参、可复制口令", color: "#6ea8fe" },
  { tag: "Pages", title: "页面模板", body: "按场景拼装，直接交付", color: "#5ec4a0" },
];

export function CardSwapDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-card-swap"
      title="卡片堆叠交换"
      en="Card Swap"
      {...CARD_TEXT}
      hint="自动定时交换；拖拽最上层卡片飞出，或用方向键切换，悬停时牌堆展开"
      note="React Bits"
    >
      <Replay token={playToken}>
        {/* CardSwap 需要显式高度才有舞台，示例卡片用本地内容，不依赖外网图片 */}
        <div style={{ height: 420, width: "100%" }}>
          <CardSwap
            theme="dark"
            width={num(params.width, 420)}
            height={num(params.height, 280)}
            cardDistance={num(params.cardDistance, 56)}
            verticalDistance={num(params.verticalDistance, 66)}
            depth={num(params.depth, 90)}
            skewAmount={num(params.skewAmount, 6)}
            visibleCards={num(params.visibleCards, 3)}
            delay={num(params.delay, 3200)}
            speed={num(params.speed, 1)}
            bounce={num(params.bounce, 0.35)}
            parallax={num(params.parallax, 0.5)}
            hoverSpread={num(params.hoverSpread, 0.12)}
            dim={num(params.dim, 0.5)}
            cardRadius={num(params.cardRadius, 18)}
            autoplay={params.autoplay !== false}
            pauseOnHover={params.pauseOnHover !== false}
            draggable={params.draggable !== false}
          >
            {SWAP_CARDS.map((card) => (
              <SwapCard key={card.title}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, height: "100%", padding: 22, boxSizing: "border-box" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 99, background: card.color }} />
                    <span style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", opacity: 0.6 }}>{card.tag}</span>
                  </div>
                  <h4 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>{card.title}</h4>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, opacity: 0.72 }}>{card.body}</p>
                  <span style={{ marginTop: "auto", height: 8, width: 96, borderRadius: 99, background: card.color, opacity: 0.85 }} />
                </div>
              </SwapCard>
            ))}
          </CardSwap>
        </div>
      </Replay>
    </Frame>
  );
}
