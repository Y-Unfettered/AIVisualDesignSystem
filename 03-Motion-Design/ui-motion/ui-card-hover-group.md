# 悬停卡片组 · Card Hover Effect

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-card-hover-group`
- 工作台别名：`ui-card-hover-group`
- 口令别名：悬停卡片组、卡片网格高亮、card hover、跟随高亮
- 类别：卡片与按钮
- 触发：指针悬停
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 悬停卡片组

## 长什么样

多列卡片共享一个跟随指针的柔光背景，悬停时当前卡片的边框与背景被点亮。

三列卡片共享一个跟随指针的高亮背景层，指针停在哪张，哪张的边框和底色被点亮。

## 什么时候用

功能矩阵、案例列表、导航卡片。

## 什么时候别用

超过 9 张（光斑移动路径太长）。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `items` | 卡片标题（一行一个） | textarea | 设计系统
动效资产
页面模板
组件规范 | — | 每行一个卡片标题，描述按位置自动配对。 |

## 实现要点

网格容器监听 pointerenter，按索引切换一个绝对定位的高亮背景层。

## 给 AI 的调用说法

- “用动效库里「悬停卡片组」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-card-hover-group`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/card-hover-group.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

焦点态同样触发高亮。

## 已知限制

- 暂无额外限制。
