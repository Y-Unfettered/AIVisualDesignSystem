// AI署名: 豆包 | 2026-12-03 | 背景类 UI 动效包装：极光、聚光、光束、流星、点阵、数据雨
import { Frame, text, num, type UiMotionComponentProps } from "./Frame";
import { Replay } from "./shared";
import { AuroraBackground } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/aurora-background";
import { Spotlight } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/spotlight";
import { BackgroundBeams } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/background-beams";
import { Meteors } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/meteors";
import DotGrid from "../../../../../08-Third-Party/UI-Motion/reactbits/DotGrid";
import { DataRain } from "../../../../../08-Third-Party/UI-Motion/cybr/ui/data-rain";

export function AuroraDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-aurora"
      category="背景"
      title="极光背景"
      en="Aurora Background"
      hint="大面积柔和色带缓慢漂移，适合首屏垫底；不要在上面再叠高对比纹理"
      note="Aceternity"
      flush
      plain
    >
      <Replay token={playToken}>
        {/* 组件根节点用的是 h-[100vh]，在 flex 居中容器里会被内容撑成小方块，这里显式给满高 */}
        <div className="uim-aurora" style={{ width: "100%", height: "100%", position: "relative" }}>
          <AuroraBackground className="h-full w-full">
            <div className="uim-hero">
              <h3 style={{ color: text(params.titleColor, "#ffffff") }}>{text(params.title, "让界面先有气氛")}</h3>
              <p>{text(params.subtitle, "极光只做背景，信息仍然要压在最高对比层。")}</p>
            </div>
          </AuroraBackground>
        </div>
      </Replay>
    </Frame>
  );
}

export function SpotlightBgDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-spotlight"
      category="背景"
      title="顶部聚光"
      en="Spotlight"
      hint="一束椭圆光从左上斜射下来，进场时放大淡入；适合给标题压一个光源"
      note="Aceternity"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0b0d10]">
          <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill={text(params.fill, "#ffffff")} />
          <div className="uim-hero">
            <h3 style={{ color: text(params.titleColor, "#ffffff") }}>{text(params.title, "光束落在这里")}</h3>
            <p>{text(params.subtitle, "光只负责引导视线，正文依旧保持中性色。")}</p>
          </div>
        </div>
      </Replay>
    </Frame>
  );
}

export function BeamsDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-beams"
      category="背景"
      title="光束"
      en="Background Beams"
      hint="一组斜向光线依次描画，静态时也有细线纹理；适合深色首屏"
      note="Aceternity"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0b0d10]">
          <BackgroundBeams className="uim-beams absolute inset-0" />
          <div className="uim-hero">
            <h3 style={{ color: text(params.titleColor, "#ffffff") }}>{text(params.title, "结构感来自光的方向")}</h3>
            <p>{text(params.subtitle, "光束用同一角度重复，才有秩序；不要混多个方向。")}</p>
          </div>
        </div>
      </Replay>
    </Frame>
  );
}

export function MeteorsDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-meteors"
      category="背景"
      title="流星"
      en="Meteors"
      hint="若干短光点斜向划过并拖尾，适合星空/发布倒计时；密度过高会显脏"
      note="Aceternity"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0b0d10]">
          <div className="absolute inset-0 overflow-hidden">
            <Meteors number={num(params.count, 24)} />
          </div>
          <div className="uim-hero">
            <h3 style={{ color: text(params.titleColor, "#ffffff") }}>{text(params.title, "有什么正在经过")}</h3>
            <p>{text(params.subtitle, "流星只在边缘出现，中心留给标题。")}</p>
          </div>
        </div>
      </Replay>
    </Frame>
  );
}

export function DotGridDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-dot-grid"
      category="背景"
      title="呼吸点阵"
      en="Dot Grid"
      hint="移动鼠标，附近的点被推开再弹回；点击有一次冲击波"
      note="React Bits"
      flush
      plain
    >
      <Replay token={playToken}>
        <div className="absolute inset-0">
          <DotGrid
            dotSize={num(params.dotSize, 5)}
            gap={num(params.gap, 22)}
            baseColor={text(params.baseColor, "#262b32")}
            activeColor={text(params.activeColor, "#ff8a3d")}
            proximity={num(params.proximity, 120)}
            strength={num(params.shockStrength, 4)}
            bounce={0.55}
            shockRadius={num(params.shockRadius, 220)}
            shockStrength={num(params.shockStrength, 4)}
            returnDuration={num(params.returnDuration, 1.2)}
            className="h-full w-full"
          />
        </div>
        <div className="uim-hero pointer-events-none">
          <h3 style={{ color: text(params.titleColor, "#f2f4f7") }}>{text(params.title, "靠近，点会动")}</h3>
          <p>{text(params.subtitle, "点阵只回应指针，不打断阅读。")}</p>
        </div>
      </Replay>
    </Frame>
  );
}

export function DataRainDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-data-rain"
      category="背景"
      title="数据雨"
      en="Data Rain"
      hint="字符列垂直下落，其中一列用强调色；纯装饰，屏幕阅读器完全跳过"
      note="CYBR//UI"
      flush
      plain
    >
      <Replay token={playToken}>
        <DataRain columns={num(params.columns, 26)} signalColumn={num(params.signal, 9)} className="h-full w-full">
          <div className="uim-hero">
            <h3 style={{ color: text(params.titleColor, "#f8f9fa") }}>{text(params.title, "信号正在写入")}</h3>
            <p>{text(params.subtitle, "雨是背景，标题必须完全不透明。")}</p>
          </div>
        </DataRain>
      </Replay>
    </Frame>
  );
}
