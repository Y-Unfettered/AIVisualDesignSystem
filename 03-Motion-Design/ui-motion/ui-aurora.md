# 极光背景 · Aurora Background

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-aurora`
- 工作台别名：`ui-aurora`
- 口令别名：极光、极光背景、aurora、氛围渐变、彩色雾
- 类别：背景
- 触发：自动循环
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/background.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 极光背景

## 长什么样

大面积柔和色带缓慢漂移，像北极光铺在深色底上；只做氛围，不承担信息。

深色底上浮着青绿、靛蓝、玫红三团大面积色雾，边缘很软，整体以约 60 秒的周期缓慢横移。

## 什么时候用

深色首屏、发布页、AI 产品落地页的底层氛围；上方压一个高对比标题。

## 什么时候别用

信息密集的后台、浅色页面；极光会和图表颜色打架。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 主标题 | text | 让界面先有气氛 | — | 主标题 |
| `subtitle` | 副标题 | text | 极光只做背景，信息仍然要压在最高对比层。 | — | 副标题 |
| `titleColor` | 标题色 | color | #ffffff | — | 标题色 |
| `opacity` | 整体强度 | range | 1 | 0.2–1 | 整体透明度，0.6 以下更适合放正文。 |
| `titleSize` | 标题字号 | range | 96 | 48–140 px | 样张标题字号，进页面时按容器宽度重算。 |

## 实现要点

两层 repeating-linear-gradient 叠加 radial-gradient 形成色带，`animate-aurora` 平移背景位置；`opacity` 由包装层整体压暗。

## 给 AI 的调用说法

- “用动效库里「极光背景」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-aurora`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/aurora.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

纯装饰，不承载信息；减少动态时色带静止。

## 已知限制

- 暂无额外限制。
