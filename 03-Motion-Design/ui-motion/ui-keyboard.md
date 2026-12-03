# 机械键盘 · Keyboard

> AI署名: WorkBuddy | 2026-12-03 | 登记 Aceternity 键盘动效的口令、参数、来源、降级与调用经验

## 口令与定位

- 资产 ID：`motion.ui-keyboard`
- 工作台别名：`ui-keyboard`
- 中文名：机械键盘
- 口语别名：键盘、按键键盘、键帽、敲键盘、keyboard
- 类别：UI 动效 / 交互
- 工作台路径：资产库 → UI 动效 → 机械键盘；展台右上角「原尺寸查看」跳到 `#/keyboard-demo`，用白底整页看未经舞台缩放的键盘。

## 视觉与行为

一整排键帽按 QWERTY 排列，含功能行、数字行、修饰键与方向键。点击键帽或按实体键盘时，对应键帽缩小、底色变淡、内阴影收紧；抬起时恢复。音效用预录的按键精灵按每个键的偏移量裁切，按下与抬起取不同片段。`showPreview` 打开时，键盘上方弹出最近一次按键的放大字样；空格与 Shift 不显示预览。

实体键盘事件只在组件进入视口后监听，重复触发（长按）被忽略。

## 可调参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `enableSound` | 布尔 | `true` | 开启分段按键音；需先有一次用户手势解锁音频 |
| `showPreview` | 布尔 | `true` | 显示最近按键的放大预览 |
| `stageTheme` | 选择 | `light` | 工作台展台底色，默认浅色贴近官方演示；只影响包装层，不改组件配色 |
| `scale` | 范围 | `1.75` | 包装层放大倍数，让键盘在 1920×1080 舞台里占约三分之二宽度；不改源码的响应式 `zoom` |
| `caption` | 文本 | 空 | 展台下方提示，默认留空以贴近官方演示 |

## 键帽标签对齐适配

源码用 `items-start` / `items-end` 控制长键标签靠左/靠右，但在当前 Edge 下计算值变成 `flow-start` / `flow-end`，实测落到居中，`control` / `option` / `command` 还会溢出键帽。包装层在 `.keyboard-scope` 内按行序用 `flex-start` / `flex-end` 显式纠正，并把修饰键文案缩到 4px、左移 8px；第三方源码与 Tailwind 工具类本身未改。适配后 esc / tab / caps lock / 左 shift 靠左下，delete / return / 右 shift 靠右下，左右 command / option / control 靠左且文字完整。

最终对齐基准取 fn 字母左边缘：左侧 esc / tab / caps lock / shift 的文字左边缘与它同在一条竖线；右侧 delete / return / shift 的文字右边缘到各自键帽右边缘留同样宽（与 fn 左侧留白相等），三者间距一致。实测两侧留白都是 8px（1440 宽视口）。

## 状态与减少动态

- 状态：`idle` 待命 → `pressed` 按下 → `idle` 抬起。
- 时间线为交互触发，没有固定时长；工作台的 0.5× / 1× / 2× 不改变按键响应。
- 源码未声明 `prefers-reduced-motion` 处理；工作台包装层用 `MotionConfig reducedMotion="user"` 让 JS 驱动的预览动画在系统开启减少动态时降级，CSS 过渡由 `.uim-stage` 的兜底规则处理。

## 来源与许可

- 来源：Aceternity UI · Keyboard Demo，registry `keyboard-demo`。
- 许可：Aceternity License，禁止再分发源文件；允许自用与客户项目。
- 源码：`08-Third-Party/UI-Motion/aceternity/components/ui/keyboard.tsx`（本地隔离，gitignore）。
- 音效：`07-Demos/asset-workbench/public/sounds/sound.ogg`（单独下载，gitignore）。
- 包装层：`07-Demos/asset-workbench/src/assets/ui-motion/keyboard.tsx`。
- 重新获取：在 `07-Demos/asset-workbench/` 运行 `npm run ui:fetch`。

## 已知问题

- 音效不在 registry 的 `files` 内，缺少 `sound.ogg` 时按键动画照常运行，只是没有声音。
- 浏览器自动播放策略要求首次点击或按键后才解锁音频，自动预览默认静音。
- 键帽使用固定中性灰工具类和 `zoom` 响应式缩放；缩到窄容器时需要外层再缩放，不能只改容器宽度。
- 工作台把 1920×1080 舞台整体缩到小预览，键盘会显得比官方演示小且边缘略软；`scale` 参数只在包装层放大，源码工具类与缩放断点保持不变。要看与官方演示一致的清晰度，用「原尺寸查看」进入 `#/keyboard-demo`。
- 第三方受限源码不得提交到公开仓库，也不得标为项目自有资产或 Approved。

## 经验（给 AI 的调用参考）

调用或改动本组件前先读本节。结论全部来自实测，不要凭源码字面推断；同步副本在 manifest 的 `经验` 字段与 `index.json` 的 `经验` 字段。

| 主题 | 现象 | 原因 | 做法 |
| --- | --- | --- | --- |
| 源码不可改 | 想直接改 keycap 的 Tailwind 类或音效逻辑 | Aceternity License 禁止再分发，源码在 gitignore 的隔离目录，`ui:fetch` 会还原 | 所有改动只写包装层 `keyboard.tsx` 与 `ui-motion.css` 的 `.keyboard-scope` |
| 音效缺失 | `enableSound=true` 但没声音 | `sound.ogg` 不在 registry 的 `files` 内；浏览器要求用户手势解锁音频 | 靠 `catalog.json` 的 `binaryAssets` 下载；首次点击/按键后发声，自动预览静音属正常 |
| 观感偏小发虚 | 画廊预览键盘只占三分之一宽、边缘发糊 | 1920×1080 舞台被整体缩到小预览 | 默认浅底 `#fafafa`、提示留空、`scale` 默认 `1.75×`；对照官方演示用 `#/keyboard-demo` |
| 键帽深色描边 | 出现浏览器默认深色边框 | 工作台关闭 Tailwind preflight，button 保留 UA 边框 | 示范容器加 `ui-motion-scope`，由 `@layer base` 重置 border |
| 标签对齐解析 | 左侧长键与修饰键标签居中，长英文溢出 | 当前 Edge 把 `items-start/items-end` 算成 `flow-start/flow-end` 并落到居中 | `.keyboard-scope` 按行序用 `flex-start/flex-end !important`；修饰键字号 4px、nowrap、`margin-left: -8px` |
| 左右竖线与等距 | 左侧长键与 fn 字母左边缘不齐；右侧三键右留白不等 | 仅靠 padding 无法与 fn 的位移基准对齐 | 以 fn 字母左边缘为基准：左侧长键 `margin-left: -8px`，右侧长键 `margin-right: -8px`；两侧留白同为 8px |
| 减少动态 | 系统开启减少动态后预览动画仍在动 | 源码未声明 Motion 的 reduced-motion 处理 | 包装层套 `MotionConfig reducedMotion="user"`；CSS 过渡由 `.uim-stage` 兜底 |
| 验收方法 | 肉眼判断对齐容易漏 1–2px | 预览缩放会放大或掩盖偏差 | 跑 `.qa/keyboard-qa.mjs` 断言竖线/留白差值 ≤1px、修饰键零溢出，再跑 typecheck/build |

## 最小用法

```tsx
import { Keyboard } from "@/components/ui/keyboard";

export default function Demo() {
  return <Keyboard enableSound showPreview />;
}
```
