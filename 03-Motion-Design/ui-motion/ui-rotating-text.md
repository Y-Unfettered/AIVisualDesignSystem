# 词轮换 · Rotating Text

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-rotating-text`
- 工作台别名：`ui-rotating-text`
- 口令别名：词轮换、轮播词、rotating text、卖点轮换
- 类别：文字
- 触发：自动循环
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 词轮换

## 长什么样

固定前缀后跟一个不断替换的词，可高亮、可换进场方式，适合标题里轮换卖点。

固定前缀不动，右侧词槽每隔 2.2 秒换词：旧词上滑离开、新词从下方进入，当前词带一块强调色底。

## 什么时候用

标题里轮换 3–5 个卖点，如“更快 / 更稳 / 更省心”，前面配一句固定前缀。

## 什么时候别用

超过 8 个字的词会撑开词槽；同一屏多处使用会互相抢注意力。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `prefix` | 固定前缀 | text | 我们让它 | — | 固定前缀 |
| `texts` | 轮换词（一行一个） | textarea | 更快
更稳
更省心 | — | 轮换词（一行一个） |
| `size` | 字号 | range | 96 | 40–170 px | 字号 |
| `interval` | 停留时长 | range | 2200 | 800–6000 ms | 每个词停留的时间，低于 1200ms 会显得急躁。 |
| `effect` | 替换方式 | select | slide | slide / flip / blur / scale / drop | 替换方式 |
| `direction` | 方向 | select | up | up / down | 方向 |
| `highlight` | 强调底色 | toggle | true | — | 给当前词加一块强调色底，弱化时关掉。 |
| `accent` | 强调色 | color | #ff8a3d | — | 强调色 |
| `color` | 文字色 | color | #f2f4f7 | — | 文字色 |
| `prefixColor` | 前缀色 | color | #f2f4f7 | — | 前缀色 |

## 实现要点

motion/react 的 AnimatePresence + layout；`interval` 控制停留时长，`effect` 切换 slide/flip/blur/scale/drop。

## 给 AI 的调用说法

- “用动效库里「词轮换」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-rotating-text`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/rotating-text.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

减少动态时只显示第一个词，不自动轮换。

## 已知限制

- 英文长词在窄容器里可能换行，需要限制词长。
