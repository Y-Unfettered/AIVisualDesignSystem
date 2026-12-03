# 光束 · Background Beams

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-beams`
- 工作台别名：`ui-beams`
- 口令别名：光束、背景光束、beams、斜线光、光线路径
- 类别：背景
- 触发：进场逐条描画一次
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/background.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 光束

## 长什么样

一组斜向光线依次描画，静态时留下细线纹理；深色首屏的结构感来源。

几十条平行斜线从左上向右下依次亮起，像光线被逐条画出；完成后保留细线纹理。

## 什么时候用

深色技术型首屏、架构图背景、发布页。

## 什么时候别用

文字密集区域；线条会穿透正文。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 主标题 | text | 结构感来自光的方向 | — | 主标题 |
| `subtitle` | 副标题 | text | 光束用同一角度重复，才有秩序；不要混多个方向。 | — | 副标题 |
| `titleColor` | 标题色 | color | #ffffff | — | 标题色 |
| `opacity` | 线条强度 | range | 1 | 0.2–1 | 线条整体强度，0.5 左右更克制。 |

## 实现要点

一组 SVG path 用 motion 的 pathLength 从 0 描到 1，按索引错峰启动。

## 给 AI 的调用说法

- “用动效库里「光束」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-beams`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/beams.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

装饰；减少动态时静态显示路径。

## 已知限制

- 暂无额外限制。
