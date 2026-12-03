# 3D 倾斜卡片 · 3D Card

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-tilt-card`
- 工作台别名：`ui-tilt-card`
- 口令别名：3D 倾斜卡片、倾斜卡片、3d card、跟随鼠标倾斜、立体卡片
- 类别：卡片与按钮
- 触发：指针悬停
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 3D 倾斜卡片

## 长什么样

卡片跟随指针做 rotateX/rotateY，内部元素按 Z 轴分层浮起；离开后归位。

卡片随指针做小角度 rotateX/rotateY，标题、正文、封面按不同 Z 轴深度轻微错位，离开后回正。

## 什么时候用

产品展示、作品封面、硬件/潮玩卡片。

## 什么时候别用

长文卡片（倾斜时阅读不适）、移动端。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 标题 | text | 卡片跟着指针倾斜 | — | 标题 |
| `body` | 正文 | textarea | 通过 rotateX / rotateY 营造景深，内部元素按 Z 轴分层；离开后归位。 | — | 正文 |
| `color` | 强调色 | color | #ff8a3d | — | 强调色 |
| `depth` | 层深 | range | 70 | 10–140 px | 封面层浮起的距离，60–90px 立体感明显但不飘。 |

## 实现要点

根据指针相对中心的位置计算 rotateX/rotateY（除以 25 做阻尼），内部元素用 translateZ 分层。

## 给 AI 的调用说法

- “用动效库里「3D 倾斜卡片」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-tilt-card`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/tilt-card.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

键盘聚焦时不倾斜；减少动态时保持正面。

## 已知限制

- 暂无额外限制。
