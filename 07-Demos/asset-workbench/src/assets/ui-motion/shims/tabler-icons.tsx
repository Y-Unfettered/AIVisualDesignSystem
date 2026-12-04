// AI署名: doubao | 2026-12-04 | 键盘动效的 tabler 图标本地替身：自包含 SVG 定义，替掉整包桶文件
//
// 背景：08-Third-Party/UI-Motion/aceternity/components/ui/keyboard.tsx 从 `@tabler/icons-react` 桶文件导入 19 个图标。
// 该包 18.9 MB / 6966 个图标文件，dev 下会把整包当独立 ES 模块逐个请求（实测 6903 个请求、首屏多 5 s）。
// 这里把用到的 19 个图标定义直接落地到项目内，零运行时依赖，渲染结构与 tabler 官方组件一致
// （outline / filled 两套默认属性、color / size / stroke / title / className 透传）。
// 图标数据来源：@tabler/icons-react v3.55.0，MIT License，https://tabler.io/icons
import React, { forwardRef } from "react";

type IconNode = Array<[string, Record<string, string>]>;

interface TablerIconProps extends Omit<React.SVGProps<SVGSVGElement>, "stroke" | "color"> {
  size?: number | string;
  stroke?: number | string;
  color?: string;
  title?: string;
}

const BASE = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
} as const;

function createTablerIcon(type: "outline" | "filled", iconName: string, iconNode: IconNode) {
  const Component = forwardRef<SVGSVGElement, TablerIconProps>(function TablerIcon(
    { color = "currentColor", size = 24, stroke = 2, title, className, children, ...rest },
    ref,
  ) {
    return (
      <svg
        ref={ref}
        {...BASE}
        width={size}
        height={size}
        className={["tabler-icon", `tabler-icon-${iconName}`, className].filter(Boolean).join(" ")}
        {...(type === "filled"
          ? { fill: color, stroke: "none" }
          : { fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round" })}
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        {iconNode.map(([tag, attrs], index) => React.createElement(tag, { key: "n" + index, ...attrs }))}
        {children}
      </svg>
    );
  });
  Component.displayName = iconName.replace(/(^|-)([a-z])/g, (_, __, char) => char.toUpperCase());
  return Component;
}

const IconBrightnessDownNode: IconNode = [["path",{"d":"M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0","key":"svg-0"}],["path",{"d":"M12 5l0 .01","key":"svg-1"}],["path",{"d":"M17 7l0 .01","key":"svg-2"}],["path",{"d":"M19 12l0 .01","key":"svg-3"}],["path",{"d":"M17 17l0 .01","key":"svg-4"}],["path",{"d":"M12 19l0 .01","key":"svg-5"}],["path",{"d":"M7 17l0 .01","key":"svg-6"}],["path",{"d":"M5 12l0 .01","key":"svg-7"}],["path",{"d":"M7 7l0 .01","key":"svg-8"}]];
export const IconBrightnessDown = createTablerIcon("outline", "brightness-down", IconBrightnessDownNode);

const IconBrightnessUpNode: IconNode = [["path",{"d":"M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0","key":"svg-0"}],["path",{"d":"M12 5l0 -2","key":"svg-1"}],["path",{"d":"M17 7l1.4 -1.4","key":"svg-2"}],["path",{"d":"M19 12l2 0","key":"svg-3"}],["path",{"d":"M17 17l1.4 1.4","key":"svg-4"}],["path",{"d":"M12 19l0 2","key":"svg-5"}],["path",{"d":"M7 17l-1.4 1.4","key":"svg-6"}],["path",{"d":"M6 12l-2 0","key":"svg-7"}],["path",{"d":"M7 7l-1.4 -1.4","key":"svg-8"}]];
export const IconBrightnessUp = createTablerIcon("outline", "brightness-up", IconBrightnessUpNode);

const IconCaretRightFilledNode: IconNode = [["path",{"d":"M9 6c0 -.852 .986 -1.297 1.623 -.783l.084 .076l6 6a1 1 0 0 1 .083 1.32l-.083 .094l-6 6l-.094 .083l-.077 .054l-.096 .054l-.036 .017l-.067 .027l-.108 .032l-.053 .01l-.06 .01l-.057 .004l-.059 .002l-.059 -.002l-.058 -.005l-.06 -.009l-.052 -.01l-.108 -.032l-.067 -.027l-.132 -.07l-.09 -.065l-.081 -.073l-.083 -.094l-.054 -.077l-.054 -.096l-.017 -.036l-.027 -.067l-.032 -.108l-.01 -.053l-.01 -.06l-.004 -.057l-.002 -12.059z","key":"svg-0"}]];
export const IconCaretRightFilled = createTablerIcon("filled", "caret-right-filled", IconCaretRightFilledNode);

const IconCaretLeftFilledNode: IconNode = [["path",{"d":"M13.883 5.007l.058 -.005h.118l.058 .005l.06 .009l.052 .01l.108 .032l.067 .027l.132 .07l.09 .065l.081 .073l.083 .094l.054 .077l.054 .096l.017 .036l.027 .067l.032 .108l.01 .053l.01 .06l.004 .057l.002 .059v12c0 .852 -.986 1.297 -1.623 .783l-.084 -.076l-6 -6a1 1 0 0 1 -.083 -1.32l.083 -.094l6 -6l.094 -.083l.077 -.054l.096 -.054l.036 -.017l.067 -.027l.108 -.032l.053 -.01l.06 -.01z","key":"svg-0"}]];
export const IconCaretLeftFilled = createTablerIcon("filled", "caret-left-filled", IconCaretLeftFilledNode);

const IconCaretUpFilledNode: IconNode = [["path",{"d":"M11.293 7.293a1 1 0 0 1 1.32 -.083l.094 .083l6 6l.083 .094l.054 .077l.054 .096l.017 .036l.027 .067l.032 .108l.01 .053l.01 .06l.004 .057l.002 .059l-.002 .059l-.005 .058l-.009 .06l-.01 .052l-.032 .108l-.027 .067l-.07 .132l-.065 .09l-.073 .081l-.094 .083l-.077 .054l-.096 .054l-.036 .017l-.067 .027l-.108 .032l-.053 .01l-.06 .01l-.057 .004l-.059 .002h-12c-.852 0 -1.297 -.986 -.783 -1.623l.076 -.084l6 -6z","key":"svg-0"}]];
export const IconCaretUpFilled = createTablerIcon("filled", "caret-up-filled", IconCaretUpFilledNode);

const IconCaretDownFilledNode: IconNode = [["path",{"d":"M18 9c.852 0 1.297 .986 .783 1.623l-.076 .084l-6 6a1 1 0 0 1 -1.32 .083l-.094 -.083l-6 -6l-.083 -.094l-.054 -.077l-.054 -.096l-.017 -.036l-.027 -.067l-.032 -.108l-.01 -.053l-.01 -.06l-.004 -.057v-.118l.005 -.058l.009 -.06l.01 -.052l.032 -.108l.027 -.067l.07 -.132l.065 -.09l.073 -.081l.094 -.083l.077 -.054l.096 -.054l.036 -.017l.067 -.027l.108 -.032l.053 -.01l.06 -.01l.057 -.004l12.059 -.002z","key":"svg-0"}]];
export const IconCaretDownFilled = createTablerIcon("filled", "caret-down-filled", IconCaretDownFilledNode);

const IconChevronUpNode: IconNode = [["path",{"d":"M6 15l6 -6l6 6","key":"svg-0"}]];
export const IconChevronUp = createTablerIcon("outline", "chevron-up", IconChevronUpNode);

const IconCommandNode: IconNode = [["path",{"d":"M7 9a2 2 0 1 1 2 -2v10a2 2 0 1 1 -2 -2h10a2 2 0 1 1 -2 2v-10a2 2 0 1 1 2 2h-10","key":"svg-0"}]];
export const IconCommand = createTablerIcon("outline", "command", IconCommandNode);

const IconMicrophoneNode: IconNode = [["path",{"d":"M9 5a3 3 0 0 1 3 -3a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3a3 3 0 0 1 -3 -3l0 -5","key":"svg-0"}],["path",{"d":"M5 10a7 7 0 0 0 14 0","key":"svg-1"}],["path",{"d":"M8 21l8 0","key":"svg-2"}],["path",{"d":"M12 17l0 4","key":"svg-3"}]];
export const IconMicrophone = createTablerIcon("outline", "microphone", IconMicrophoneNode);

const IconMoonNode: IconNode = [["path",{"d":"M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008","key":"svg-0"}]];
export const IconMoon = createTablerIcon("outline", "moon", IconMoonNode);

const IconPlayerSkipForwardNode: IconNode = [["path",{"d":"M4 5v14l12 -7l-12 -7","key":"svg-0"}],["path",{"d":"M20 5l0 14","key":"svg-1"}]];
export const IconPlayerSkipForward = createTablerIcon("outline", "player-skip-forward", IconPlayerSkipForwardNode);

const IconPlayerTrackNextNode: IconNode = [["path",{"d":"M3 5v14l8 -7l-8 -7","key":"svg-0"}],["path",{"d":"M14 5v14l8 -7l-8 -7","key":"svg-1"}]];
export const IconPlayerTrackNext = createTablerIcon("outline", "player-track-next", IconPlayerTrackNextNode);

const IconPlayerTrackPrevNode: IconNode = [["path",{"d":"M21 5v14l-8 -7l8 -7","key":"svg-0"}],["path",{"d":"M10 5v14l-8 -7l8 -7","key":"svg-1"}]];
export const IconPlayerTrackPrev = createTablerIcon("outline", "player-track-prev", IconPlayerTrackPrevNode);

const IconSearchNode: IconNode = [["path",{"d":"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0","key":"svg-0"}],["path",{"d":"M21 21l-6 -6","key":"svg-1"}]];
export const IconSearch = createTablerIcon("outline", "search", IconSearchNode);

const IconTableNode: IconNode = [["path",{"d":"M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14","key":"svg-0"}],["path",{"d":"M3 10h18","key":"svg-1"}],["path",{"d":"M10 3v18","key":"svg-2"}]];
export const IconTable = createTablerIcon("outline", "table", IconTableNode);

const IconVolumeNode: IconNode = [["path",{"d":"M15 8a5 5 0 0 1 0 8","key":"svg-0"}],["path",{"d":"M17.7 5a9 9 0 0 1 0 14","key":"svg-1"}],["path",{"d":"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5","key":"svg-2"}]];
export const IconVolume = createTablerIcon("outline", "volume", IconVolumeNode);

const IconVolume2Node: IconNode = [["path",{"d":"M15 8a5 5 0 0 1 0 8","key":"svg-0"}],["path",{"d":"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5","key":"svg-1"}]];
export const IconVolume2 = createTablerIcon("outline", "volume2", IconVolume2Node);

const IconVolume3Node: IconNode = [["path",{"d":"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5","key":"svg-0"}],["path",{"d":"M16 10l4 4m0 -4l-4 4","key":"svg-1"}]];
export const IconVolume3 = createTablerIcon("outline", "volume3", IconVolume3Node);

const IconWorldNode: IconNode = [["path",{"d":"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0","key":"svg-0"}],["path",{"d":"M3.6 9h16.8","key":"svg-1"}],["path",{"d":"M3.6 15h16.8","key":"svg-2"}],["path",{"d":"M11.5 3a17 17 0 0 0 0 18","key":"svg-3"}],["path",{"d":"M12.5 3a17 17 0 0 1 0 18","key":"svg-4"}]];
export const IconWorld = createTablerIcon("outline", "world", IconWorldNode);
