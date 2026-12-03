# 顶部聚光 · Spotlight

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-spotlight`
- 工作台别名：`ui-spotlight`
- 口令别名：顶部聚光、聚光灯、spotlight、斜射光、一束光
- 类别：背景
- 触发：进场播放一次（约 2 秒）
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/background.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 顶部聚光

## 长什么样

一束椭圆柔光从左上斜射下来，进场时放大淡入；给标题压一个明确光源。

一束椭圆柔光从左上斜射下来，进场时由小放大到满幅，最终停在标题上方。

## 什么时候用

深色 hero 标题上方，给视线一个落点；发布会、SaaS 首屏。

## 什么时候别用

浅色背景（光看不见）、正文区域（干扰阅读）。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 主标题 | text | 光束落在这里 | — | 主标题 |
| `subtitle` | 副标题 | text | 光只负责引导视线，正文依旧保持中性色。 | — | 副标题 |
| `fill` | 光的颜色 | color | #ffffff | — | 光的颜色，暖白最自然，品牌色会更有立场。 |
| `titleColor` | 标题色 | color | #ffffff | — | 标题色 |

## 实现要点

SVG 椭圆 + feGaussianBlur 做柔光，`animate-spotlight` 从 -72%/-62% 放大到 -50%/-40% 并淡入。

## 给 AI 的调用说法

- “用动效库里「顶部聚光」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-spotlight`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/spotlight.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

装饰层 aria-hidden；减少动态时直接显示最终位置。

## 已知限制

- 暂无额外限制。
