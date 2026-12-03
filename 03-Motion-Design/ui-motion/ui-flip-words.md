# 词翻转 · Flip Words

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-flip-words`
- 工作台别名：`ui-flip-words`
- 口令别名：词翻转、翻转词、flip words、关键词轮换
- 类别：文字
- 触发：自动循环
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 词翻转

## 长什么样

标题里的关键词按节奏替换，旧词上移淡出、新词从下方进入，适合轮换卖点。

前缀不动，后面的词每 2.6 秒换一次：旧词向上淡出并轻微旋转，新词从下方淡入。

## 什么时候用

SaaS/工具类首屏的“我们做 ___”，3–4 个短词最稳。

## 什么时候别用

长词导致换行；与「词轮换」同时使用，两者视觉语言太接近。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `prefix` | 固定前缀 | text | 我们做 | — | 固定前缀 |
| `words` | 轮换词（一行一个） | textarea | 设计
工程
动效 | — | 轮换词（一行一个） |
| `size` | 字号 | range | 104 | 40–170 px | 字号 |
| `duration` | 每个词停留 | range | 2600 | 800–6000 ms | 每个词停留多久，2000–3000ms 比较从容。 |
| `color` | 文字色 | color | #f2f4f7 | — | 文字色 |

## 实现要点

AnimatePresence + motion.span，`duration` 是每个词的停留时长。

## 给 AI 的调用说法

- “用动效库里「词翻转」，文案换成 ____，主色 `#f2f4f7`。”
- “用 `ui-flip-words`，速度慢一点，字号 104。”
- 需要精确参数时，直接读 `data/manifests/internal/flip-words.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

减少动态时停留在第一个词。

## 已知限制

- 暂无额外限制。
