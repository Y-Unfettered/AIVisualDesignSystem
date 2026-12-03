# 聚光卡片 · Spotlight Card

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-spotlight-card`
- 工作台别名：`ui-spotlight-card`
- 口令别名：聚光卡片、鼠标光斑卡片、spotlight card、跟随光、卡片高光
- 类别：卡片与按钮
- 触发：指针悬停跟随
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 聚光卡片

## 长什么样

指针在卡片上移动时，一片柔光跟着走并带亮描边；离开后缓慢回落。

深色卡片表面有一团柔光跟着指针移动，卡片描边同时被照亮；离开后光斑在 0.3 秒内回落。

## 什么时候用

功能卡、价格卡、作品卡；深色底最明显。

## 什么时候别用

列表里每张都开（视觉噪音）；触屏页面（看不到效果）。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `tag` | 角标 | text | Workspace | — | 角标 |
| `title` | 标题 | text | 鼠标到哪里，光跟到哪里 | — | 标题 |
| `body` | 正文 | textarea | 光斑只加亮卡片表层和描边，不改变内容颜色；离开后柔和回落。 | — | 正文 |
| `spotlightColor` | 光斑色 | color | #ff8a3d | — | 光斑色 |
| `intensity` | 强度 | range | 0.9 | 0.2–1 | 光斑亮度，0.6–0.9 之间最像材质反光。 |
| `size` | 光斑大小 | range | 55 | 20–90 % | 光斑大小 |
| `softness` | 边缘柔和 | range | 0.7 | 0–1 | 边缘柔和 |
| `borderGlow` | 描边发光 | range | 0.55 | 0–1 | 描边被照亮的程度，过高会像发光边框。 |

## 实现要点

监听 pointermove 写入 CSS 变量，两层 radial-gradient 分别画光斑与描边高光，离开时过渡回落。

## 给 AI 的调用说法

- “用动效库里「聚光卡片」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-spotlight-card`，速度慢一点，字号 55。”
- 需要精确参数时，直接读 `data/manifests/internal/spotlight-card.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

不承载信息；键盘聚焦时用静态描边替代。

## 已知限制

- 暂无额外限制。
