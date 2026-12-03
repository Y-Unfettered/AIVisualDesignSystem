# 逐词淡入 · Text Generate

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-text-generate`
- 工作台别名：`ui-text-generate`
- 口令别名：逐词淡入、文字生成、text generate、ai 打字感
- 类别：文字
- 触发：进入视口播放一次
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 逐词淡入

## 长什么样

段落按词依次从模糊和低透明度进入，像 AI 正在生成回答；适合正文开场。

整段话按词依次从透明加模糊进入，词间约 0.2 秒错开，最后全部清晰。

## 什么时候用

AI 产品的回答展示、功能介绍段落、需要“正在生成”的叙事。

## 什么时候别用

长文正文（全部出现要等很久）；需要用户立刻读的内容。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `text` | 文案 | textarea | 一段话，一个字一个字地醒过来。 | — | 文案 |
| `size` | 字号 | range | 56 | 24–90 px | 字号 |
| `duration` | 单词时长 | range | 0.6 | 0.1–2 s | 单个词的淡入时长，0.4–0.8 秒比较稳。 |
| `filter` | 去模糊 | toggle | true | — | 是否同时去模糊，关掉只剩透明度变化。 |
| `color` | 文字色 | color | #f2f4f7 | — | 文字色 |

## 实现要点

motion 的 useAnimate + stagger；中文没有空格，包装层会把字符用空格连接后再交给组件。

## 给 AI 的调用说法

- “用动效库里「逐词淡入」，文案换成 ____，主色 `#f2f4f7`。”
- “用 `ui-text-generate`，速度慢一点，字号 56。”
- 需要精确参数时，直接读 `data/manifests/internal/text-generate.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

减少动态时直接显示全文。

## 已知限制

- 中文按字拆开后，标点也会单独成为一节，长段落建议按句使用。
