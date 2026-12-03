# 逐字上浮 · Split Text

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-split-text`
- 工作台别名：`ui-split-text`
- 口令别名：逐字上浮、文字上浮、split text、字一个个出来
- 类别：文字
- 触发：进入视口或重播时播放一次
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 逐字上浮

## 长什么样

文字按字符拆开，逐字从下方浮入，可选遮罩与强调色，适合大标题开场。

整行字拆成独立字符，每个字从下方约 40px 处向上就位，外层遮罩裁掉超出部分，像从字槽里推上来。

## 什么时候用

首屏大标题、章节标题、发布会口号；4–14 个字最稳。

## 什么时候别用

长段落（节点过多）；需要稳定可复制的文本节点时不要用图片替代。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `text` | 文案 | textarea | 每一个字都自己走上来 | — | 文案 |
| `size` | 字号 | range | 108 | 40–170 px | 字号 |
| `effect` | 进场方式 | select | rise | rise / fade / blur / flip / pop / skew / wave | 进场方式 |
| `splitType` | 拆分单位 | select | chars | chars / words | 拆分单位 |
| `delay` | 字间延迟 | range | 45 | 10–140 ms | 相邻两个字的启动间隔，40–60ms 比较自然。 |
| `duration` | 单字时长 | range | 1.1 | 0.2–2 s | 单字时长 |
| `mask` | 遮罩裁切 | toggle | true | — | 开启后每个字在独立遮罩里上浮，关闭则是整行直接位移。 |
| `color` | 文字色 | color | #f2f4f7 | — | 文字色 |
| `accent` | 强调色 | color | #ff8a3d | — | 强调色 |

## 实现要点

GSAP SplitText 拆字后逐字 tween。`delay` 是字间间隔（毫秒），`duration` 是单字时长（秒），`mask` 打开时用 overflow:hidden 裁切。

## 给 AI 的调用说法

- “用动效库里「逐字上浮」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-split-text`，速度慢一点，字号 108。”
- 需要精确参数时，直接读 `data/manifests/internal/split-text.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

保留完整文本节点；减少动态时一次性显示全部文字。

## 已知限制

- 依赖 GSAP，首帧在字体未加载完时可能按回退字体计算宽度。
