# 终端打字 · Typewriter Terminal

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-typewriter-terminal`
- 工作台别名：`ui-typewriter-terminal`
- 口令别名：终端打字、命令行打字、terminal、终端输出、构建日志
- 类别：文字
- 触发：进入视口播放一次
- 来源：CYBR//UI（MIT）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 终端打字

## 长什么样

终端窗口按行打印命令与输出，带块状光标，模拟构建、测试或 AI 流式输出。

终端窗口顶部三个圆点，下面按行打印命令和输出，行末有块状光标；打印完成后光标停在最后一行继续闪。

## 什么时候用

开发者工具演示、构建/测试日志、AI Agent 执行命令的过程展示。

## 什么时候别用

需要真实滚动的长日志；移动端小屏字号低于 14px 会难读。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `lines` | 逐行内容 | textarea | pnpm build
> vite build
✓ built in 1.42s
DONE | — | 第一行会加提示符，其余按普通输出行打印。 |
| `cps` | 每秒字数 | range | 36 | 6–120 cps | 每秒打印字符数，30–45 接近真实终端。 |
| `prompt` | 提示符 | text | ›  | — | 提示符 |
| `size` | 字号 | range | 20 | 14–30 px | 字号 |

## 实现要点

按 charsPerSecond 把字符预算分配到多行；光标用 CYBR 的 cursor-blink 工具类，减少动态时一次性显示。

## 给 AI 的调用说法

- “用动效库里「终端打字」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-typewriter-terminal`，速度慢一点，字号 20。”
- 需要精确参数时，直接读 `data/manifests/internal/typewriter-terminal.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

屏幕阅读器读完整行；减少动态时直接显示全部内容。

## 已知限制

- 暂无额外限制。
