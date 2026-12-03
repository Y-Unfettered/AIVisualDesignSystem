# 呼吸点阵 · Dot Grid

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-dot-grid`
- 工作台别名：`ui-dot-grid`
- 口令别名：点阵、呼吸点阵、dot grid、互动点阵、鼠标推开点
- 类别：背景
- 触发：指针交互 + 点击冲击
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/background.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 呼吸点阵

## 长什么样

指针靠近时附近的点被推开再弹回，点击产生一次冲击波；交互式背景。

均匀点阵铺满画面，指针靠近时附近的点被推开并变成强调色，离开后带弹性回到原位；点击有一次环形冲击波。

## 什么时候用

技术感 hero 背景、可交互展示区；适合演示“有生命”的界面。

## 什么时候别用

移动端（没有 hover，只剩静态点）、低性能设备上大面积使用。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 主标题 | text | 靠近，点会动 | — | 主标题 |
| `subtitle` | 副标题 | text | 点阵只回应指针，不打断阅读。 | — | 副标题 |
| `dotSize` | 点大小 | range | 5 | 2–10 px | 点大小 |
| `gap` | 点间距 | range | 22 | 12–40 px | 点间距 |
| `baseColor` | 静息色 | color | #262b32 | — | 静息色 |
| `activeColor` | 响应色 | color | #ff8a3d | — | 响应色 |
| `proximity` | 响应半径 | range | 120 | 60–240 px | 多大范围内的点会响应指针。 |
| `shockRadius` | 点击冲击范围 | range | 220 | 80–420 px | 点击冲击范围 |
| `shockStrength` | 冲击强度 | range | 4 | 1–8 | 点击冲击的强度，过大像爆炸。 |
| `returnDuration` | 回弹时长 | range | 1.2 | 0.4–2.4 s | 回弹时长 |
| `titleColor` | 标题色 | color | #f2f4f7 | — | 标题色 |

## 实现要点

Canvas 逐点绘制，指针距离决定位移与颜色，弹簧回位；点击产生环形冲击波。

## 给 AI 的调用说法

- “用动效库里「呼吸点阵」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-dot-grid`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/dot-grid.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

纯装饰；减少动态时关闭鼠标交互。

## 已知限制

- 暂无额外限制。
