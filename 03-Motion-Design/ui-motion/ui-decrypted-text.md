# 解码文字 · Decrypted Text

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-decrypted-text`
- 工作台别名：`ui-decrypted-text`
- 口令别名：解码文字、乱码落定、黑客文字、decrypted text、字符解码
- 类别：文字
- 触发：进入视口播放一次，悬停可再次触发
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 解码文字

## 长什么样

乱码从左到右逐位落定成真实文案，带终端/密码气质；HUD 类全屏动效首屏常用。

每个字符先在字符池里随机跳动，再从左到右逐位定格成真实文字；未落定的字符用强调色。

## 什么时候用

科技、安全、AI 主题的首屏标题，HUD 状态字，视频里的系统启动字样。

## 什么时候别用

中文长句（乱码期几乎不可读）；正式文档标题。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `text` | 文案 | textarea | SYSTEM READY | — | 文案 |
| `size` | 字号 | range | 96 | 40–170 px | 字号 |
| `speed` | 每步间隔 | range | 45 | 10–150 ms | 每一步的间隔毫秒数，40–60 比较像终端。 |
| `iterations` | 每字迭代 | range | 18 | 4–40 | 每个字符在落定前切换多少次乱码。 |
| `reveal` | 落定顺序 | select | start | start / end / center / random | 落定顺序 |
| `characters` | 乱码字符池 | text | 01#%&@$*<>/|=+ABCDEFG | — | 乱码字符池，用 0/1 和符号更“技术感”，用字母更像密码。 |
| `effect` | 乱码样式 | select | scramble | scramble / flip / fade | 乱码样式 |
| `scrambleColor` | 乱码颜色 | color | #ff8a3d | — | 乱码颜色 |
| `color` | 落定颜色 | color | #f2f4f7 | — | 落定颜色 |

## 实现要点

定时器按 `speed` 毫秒推进并逐位替换字符；`characters` 决定乱码长相，`reveal` 决定落定顺序。

## 给 AI 的调用说法

- “用动效库里「解码文字」，文案换成 ____，主色 `#f2f4f7`。”
- “用 `ui-decrypted-text`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/decrypted-text.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

屏幕阅读器读最终文本；减少动态时直接显示结果。

## 已知限制

- 中文字符的乱码宽度与原字不一致，落定瞬间会有轻微跳动。
