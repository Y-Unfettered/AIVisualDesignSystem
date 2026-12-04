# 当前任务 · 详情抽屉提示词能常驻 + 卡片直取 Prompt + 滚动条冲突

> AI署名: doubao | 2026-12-04 | 建立任务文档

## Agent

doubao

## 目标

用户实测提出三点：

1. 资产卡片上也要有提示词按钮，和「详情」「开发画廊」并排。
2. 详情抽屉里的提示词按钮不要放在可滚动的内容区里，要和「关闭」一样固定，随时点得到。
3. 详情抽屉内部的滚动条和页面外层滚动条有冲突，需要调整。

## 范围

做什么：

- 新增卡片级 Prompt 入口：卡片操作区「详情」「开发画廊」旁边加一个 Prompt 按钮，点开选「网页复刻 / 视频画面」，复制后给出「已复制」反馈。
- 把抽屉里的两个 Prompt 按钮从 `.aw-drawer-body`（滚动区）移到 `.aw-drawer-foot`（固定区），与「关闭」「在开发画廊打开」同排。
- 抽屉打开时锁住页面滚动，抽屉内滚动独立：`html.aw-drawer-open{overflow:hidden}`、`.aw-drawer-body{overscroll-behavior:contain; scrollbar-gutter:stable}`，参数表的嵌套滚动区同样加 `overscroll-behavior:contain`，并把滚动条样式统一成细条。

明确不做：

- 不改 Prompt 正文的生成规则（`src/lib/prompt.ts` 保持原样）。
- 不改卡片/抽屉的其余信息结构，不动动效实现。
- 不改全局路由与画廊逻辑。

## 验收标准

1. 卡片操作区三个按钮同排且不换行溢出（330px 卡片宽度下）。
2. 卡片 Prompt 按钮点开有两个选项，分别把网页 / 视频 Prompt 写进剪贴板，剪贴板文本非空且含来源站点。
3. 抽屉打开后滚到底部，Prompt 按钮始终可见（不随内容滚走）；`关闭` 同样常驻。
4. 抽屉打开时用滚轮在抽屉内、在遮罩上滚动，页面外层滚动条不动（`document.scrollingElement.scrollTop` 不变）。
5. 抽屉内只有一个滚动条在动，参数表滚动不会带动抽屉主体。
6. `tsc --noEmit` 与 `vite build` 通过。

## 涉及文件

- `07-Demos/asset-workbench/src/components/PromptActions.tsx`（新增，复用复制逻辑）
- `07-Demos/asset-workbench/src/components/AssetCard.tsx`
- `07-Demos/asset-workbench/src/components/DetailDrawer.tsx`
- `07-Demos/asset-workbench/src/style.css`
- `CHANGELOG.md`

## 占用文件

- `src/components/AssetCard.tsx`、`src/components/DetailDrawer.tsx`、`src/components/PromptActions.tsx`、`src/style.css`（工作台内，无其他 Agent 占用）

## 风险点

- `.aw-card` 是 `overflow:hidden`，卡片内的浮层必须约束在卡片边界内，否则会被裁掉。
- 锁页面滚动会改变滚动位置记忆（`App.tsx` 的 `scrollMemo`）；需确认关闭抽屉后列表位置不跳。
- 抽屉 footer 从两个按钮变四个，520px 宽度下可能换行，需实测不挤压。

## 进度

- [x] 新增 PromptActions 共用组件
- [x] 卡片操作区加 Prompt 入口
- [x] 抽屉 Prompt 移到固定 footer
- [x] 滚动锁定与滚动条调整
- [x] 截图与滚轮实测验收
- [x] typecheck / build
- [x] 归档 + 提交

## 结果

**1. 卡片 Prompt 入口**：`AssetCard` 操作区变成「详情 / 开发画廊 / Prompt▾」，Prompt 浮层贴在卡片内部向上展开，两项分别是「网页复刻 Prompt」「视频画面 Prompt」，点完按钮文字变「已复制」，点外部或 Esc 关闭。1280 / 1024 视口下三按钮均单行不溢出（卡片 469 / 348 px，按钮 52+76+80 px）。

**2. 抽屉底栏常驻**：两个复制按钮移入 `.aw-drawer-foot`，与「关闭」「在开发画廊打开」同排（1024 与 1440 视口实测均为 1 行、footer 高 61 px）。滚到底后 footer 位置不变（footTop 839 → 839，`promptVisible: true`）。复制实测：卡片网页 Prompt 5466 字符、抽屉视频 Prompt 834 字符，均真写入剪贴板。

**3. 滚动冲突**：三个成因分别处理。

1. 滚轮串页：抽屉主体 `overscroll-behavior: contain`，参数表内部滚动同样 contain；实测表格滚轮 `wrapTop 0 → 200`，抽屉主体 `scrollTop` 不变。
2. 两条滚动条并排：抽屉打开时 `html.aw-drawer-open{overflow:hidden}` 收掉页面滚动条，只用抽屉自己那条（细 8 px、浅灰）。
3. 锁滚动的副作用：直接 `overflow:hidden` 会把 `scrollTop` 归零、背景整片跳回页首。改成把 body `position:fixed` + `top:-scrollY` 钉住原位，关闭时还原并 `scrollTo(0, savedY)`。实测第 3 张卡视口位置开抽屉前后都是 `top:-365 / left:1041`，关闭后 `pageTop` 回到 600。

