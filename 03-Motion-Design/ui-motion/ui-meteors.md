# 流星 · Meteors

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-meteors`
- 工作台别名：`ui-meteors`
- 口令别名：流星、流星雨、meteors、划过光点
- 类别：背景
- 触发：循环
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/background.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 流星

## 长什么样

若干短光点斜向划过并拖尾，适合星空、发布倒计时或“正在发生”的氛围。

十几个小光点以 45° 斜向划过，每个后面拖一条渐隐的细尾，出现位置和时长各不相同。

## 什么时候用

星空、倒计时、活动页的氛围；数量 12–30 较稳。

## 什么时候别用

浅色底、需要严肃阅读的页面。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 主标题 | text | 有什么正在经过 | — | 主标题 |
| `subtitle` | 副标题 | text | 流星只在边缘出现，中心留给标题。 | — | 副标题 |
| `count` | 流星数量 | range | 24 | 6–60 | 流星数量，超过 40 会显得杂乱。 |
| `titleColor` | 标题色 | color | #ffffff | — | 标题色 |

## 实现要点

绝对定位的小圆点 + before 拖尾渐变，`animate-meteor-effect` 5 秒线性循环，随机延迟与时长。

## 给 AI 的调用说法

- “用动效库里「流星」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-meteors`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/meteors.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

装饰；减少动态时隐藏或静止。

## 已知限制

- 暂无额外限制。
