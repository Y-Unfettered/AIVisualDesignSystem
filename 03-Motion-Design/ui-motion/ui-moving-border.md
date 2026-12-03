# 流光描边 · Moving Border

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-moving-border`
- 工作台别名：`ui-moving-border`
- 口令别名：流光描边、流动边框、moving border、跑马灯边框、轮廓光
- 类别：卡片与按钮
- 触发：自动循环
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 流光描边

## 长什么样

一粒高光沿圆角矩形边框匀速绕行，形成流动的轮廓光；适合深色主按钮。

一粒橙色高光沿按钮的圆角矩形边框匀速绕行，边框其余部分是暗色，形成“电流在走”的感觉。

## 什么时候用

深色底主按钮、订阅卡；和星轨描边二选一。

## 什么时候别用

浅色底（光带不明显）、多个按钮同时使用。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `label` | 文案 | text | 流光沿边走 | — | 文案 |
| `color` | 光点颜色 | color | #ff8a3d | — | 光点颜色 |
| `duration` | 绕行一圈 | range | 3200 | 800–8000 ms | 绕一圈的毫秒数，3000–4000 比较平稳。 |
| `radius` | 圆角 | range | 999 | 0–999 px | 圆角 |

## 实现要点

SVG rect 路径 + motion 的 offsetDistance 沿路径运动，外层 mask 只保留边框。

## 给 AI 的调用说法

- “用动效库里「流光描边」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-moving-border`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/moving-border.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

装饰；减少动态时静态渐变边框。

## 已知限制

- 暂无额外限制。
