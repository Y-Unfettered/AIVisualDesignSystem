# Dock 放大 · Dock

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-dock`
- 工作台别名：`ui-dock`
- 口令别名：dock、底部 dock、图标放大、mac dock、磁吸图标栏
- 类别：列表
- 触发：指针靠近
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/lists.tsx`
- 工作台检索：动效库 → 「UI 动效」→ Dock 放大

## 长什么样

指针靠近时图标按距离放大并上浮，离开后回弹；适合工具入口。

底部一条半透明底板，指针靠近某个图标时它按距离放大并上浮，两侧图标依次减弱；当前项下方有强调色小点。

## 什么时候用

工具入口、桌面式 Web 应用底栏。

## 什么时候别用

移动端（触控没有 hover）、入口超过 8 个。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `items` | 图标标签（一行一个） | textarea | 首页
资产
动效
组件
设置 | — | 图标标签（一行一个） |
| `baseSize` | 基础尺寸 | range | 54 | 36–80 px | 基础尺寸 |
| `magnification` | 放大尺寸 | range | 78 | 56–130 px | 最大放大尺寸，70–90px 比较明显。 |
| `distance` | 影响半径 | range | 180 | 60–320 px | 影响半径，越大联动范围越宽。 |
| `panelHeight` | 底板高度 | range | 82 | 56–120 px | 底板高度 |
| `gap` | 间距 | range | 10 | 4–28 px | 间距 |
| `accent` | 指示点颜色 | color | #ff8a3d | — | 指示点颜色 |

## 实现要点

按指针与每个图标的距离计算放大倍数与上浮，spring 回弹。

## 给 AI 的调用说法

- “用动效库里「Dock 放大」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-dock`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/dock.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

键盘可聚焦；减少动态时关闭放大。

## 已知限制

- 暂无额外限制。
