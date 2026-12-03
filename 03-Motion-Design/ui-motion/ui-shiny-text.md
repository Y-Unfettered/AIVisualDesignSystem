# 流光文字 · Shiny Text

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-shiny-text`
- 工作台别名：`ui-shiny-text`
- 口令别名：流光字、扫光文字、金属扫光、shiny text、扫光
- 类别：文字
- 触发：自动循环，悬停可暂停
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 流光文字

## 长什么样

一条柔光从左到右扫过文字表面，暗底上的金属/玻璃质感；悬停可暂停。

底色是低对比灰，一条窄高光沿 120° 斜向匀速扫过；光带边缘柔和，文字会短暂亮到接近白色再回落。

## 什么时候用

深色底的产品首屏大标题、价格数字、按钮文案；需要材质感但不希望文字一直闪。

## 什么时候别用

正文段落与需要长时间阅读的文本；浅色底上高光会糊成一片，必须调深底色字并降低发光。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `text` | 文案 | textarea | 把光扫过这一行字 | — | 文案 |
| `size` | 字号 | range | 118 | 40–170 px | 字号 |
| `color` | 底色字 | color | #7f8896 | — | 底色字 |
| `shineColor` | 高光色 | color | #ffffff | — | 高光色 |
| `speed` | 扫光速度 | range | 3 | 0.5–8 s | 一轮完整扫光所需秒数，越小越快。 |
| `angle` | 光带角度 | range | 120 | 0–180 ° | 光带角度 |
| `shineWidth` | 光带宽度 | range | 34 | 5–100 % | 高光带占文字宽度的比例，越大越像整块金属反光。 |
| `softness` | 边缘柔和 | range | 0.75 | 0–1 | 高光边缘的羽化程度，0 是硬边。 |
| `glow` | 外发光 | range | 6 | 0–40 px | 字符外发光半径，暗底上 4–8px 最自然。 |
| `direction` | 方向 | select | right | right / left | 方向 |
| `pauseOnHover` | 悬停暂停 | toggle | true | — | 悬停暂停 |

## 实现要点

background-clip:text + 移动的 linear-gradient 画高光，外层叠一份模糊副本做发光。`speed` 是一轮扫光时长，`angle` 改渐变角度，`shineWidth` 改高光占比。

## 给 AI 的调用说法

- “用动效库里「流光文字」，文案换成 ____，主色 `#7f8896`。”
- “用 `ui-shiny-text`，速度慢一点，字号 118。”
- 需要精确参数时，直接读 `data/manifests/internal/shiny-text.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

文字全程可读，动画不改变布局；减少动态时应停在无高光的底色状态。

## 已知限制

- 浅色背景下需要手动加深底色字，否则对比度不足。
