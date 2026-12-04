# 当前任务-workbuddy：卡片堆叠交换（CardSwap）动效入库

> AI署名: WorkBuddy | 2026-12-04 | 建立任务文档并登记看板

## 目标

把 React Bits 的 `CardSwap`（卡片堆叠自动交换/拖拽飞卡）作为新条目 `ui-card-swap` 收进 UI 动效库，能在工作台画廊里交互预览、调参数、复制口令。

## 范围

### 做什么

1. 在 `data/ui-motion/catalog.json` 的 effects 加 `{ id: "ui-card-swap", source: "reactbits", registry: "CardSwap-TS-CSS" }`，跑 `npm run ui:fetch` 拉取源码到 `08-Third-Party/UI-Motion/reactbits/CardSwap/`；若官方 registry 只有 JS-CSS 变体，则以用户提供的 JS+CSS 源码为准手工入库并注明。
2. 在 `src/assets/ui-motion/effects-data.ts` 加默认值与参数控件（卡片数量、宽高、间距、景深、斜切、delay、速度、回弹、视差、展开、压暗、圆角、自动播放、悬停暂停、拖拽）。
3. 在 `src/assets/ui-motion/cards.tsx` 加 `CardSwapDemo` 包装组件：暗色主题、项目自有示例卡片内容（不依赖外网图片 URL，避免画廊预览受网络影响），并在 `effects.ts` 注册映射。
4. 在 `data/ui-motion/meta-extra.json` 补别名、适用/不适用、实现要点、参数说明、无障碍。
5. 跑 `npm run ui:docs` 生成 manifest 与 `03-Motion-Design/ui-motion/ui-card-swap.md`，跑 `npm run manifests` 更新总索引；同步 `03-Motion-Design/ui-motion/README.md` 口令表与 `index.json`。
6. 启动 dev server 实际打开动效库画廊检查渲染与交互（自动交换、悬停展开、拖拽飞卡、键盘方向键），通过后才标验收。
7. 更新 `CHANGELOG.md` 记录本次新增。

### 明确不做

- 不碰 doubao 正在占用的文件（`ImageLibrary.tsx`、`DetailDrawer.tsx`、`types.ts`、`style.css`、`scripts/apply-image-notes.mjs`）。
- 不清理/合并 git 分支（那是另一个待用户确认的事项）。
- 不改全局规则与既有条目。

## 验收标准

- 画廊中 `ui-card-swap` 卡片可渲染、右侧参数面板可调且实时生效。
- 自动交换、悬停展开、拖拽飞卡、方向键切换在暗色主题下均正常。
- `npm run typecheck` 无新增错误；manifest、文档、口令表、index.json 四处一致。

## 涉及文件（占用登记）

- `07-Demos/asset-workbench/data/ui-motion/catalog.json`
- `07-Demos/asset-workbench/data/ui-motion/meta-extra.json`
- `07-Demos/asset-workbench/src/assets/ui-motion/effects-data-extra.ts`（卡片类数据在此拆分文件）
- `07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- `07-Demos/asset-workbench/src/assets/ui-motion/effects.ts`
- `07-Demos/asset-workbench/src/assets/ui-motion/shims/icons.tsx`（补 Beach/Bridge/Cloud/Sunset 图标）
- `07-Demos/asset-workbench/scripts/fetch-ui-motion.mjs`（新增 CardSwap 图标导入改写规则）
- `07-Demos/asset-workbench/vite.config.ts`（注释数字同步）
- `08-Third-Party/UI-Motion/reactbits/CardSwap/`（新增，本地隔离不进公开仓库）
- `07-Demos/asset-workbench/data/manifests/internal/card-swap.json`（生成）
- `03-Motion-Design/ui-motion/ui-card-swap.md`、`README.md`、`index.json`（生成/同步）
- `CHANGELOG.md`

## 风险点

- 官方 registry 变体名若不存在（`CardSwap-TS-CSS`），fetch 会 404，改走手工入库（源码由用户提供，React Bits 许可允许本地使用但不入公开仓库，与既有 reactbits 条目同规）。
- 组件依赖 `@hugeicons/react` 与 `@hugeicons/core-free-icons`，工作台已安装（^1.1.10 / ^4.4.0），仅默认示例卡片用到图标。
- 容器需要固定高度（官方示例 600px），包装层需配合 `Frame` 的样张区域处理，避免高度塌缩。
- 默认图片是 Unsplash 外链，画廊内改为本地/色块示例，避免预览依赖外网。

## 进度

- [x] 建任务文档、登记看板
- [x] 用户确认开工（2026-12-04 20:55）
- [x] catalog 加条目 + fetch 源码入库（CardSwap-TS-CSS，2 文件）
- [x] effects-data-extra / cards.tsx / effects.ts 接线
- [x] meta-extra 补元信息
- [x] ui:docs + manifests 生成（生成器副作用已还原，见过程记录）
- [x] dev server 画廊实测（自动交换在跑、控制台零报错）
- [x] CHANGELOG 记录
- [x] 归档

## 过程记录

- `npm run ui:docs` / `npm run manifests` 会整批重写既有 manifest 与 README，把 `enrich-sources.mjs` 补的来源字段（site / originalName / pageUrl / verified / checkedAt / localFiles）和 README 的「来源与许可」表冲掉，还把 `implementation.kind` 从 `third-party-react-wrapper` 改成 `local-react-wrapper`。发现后已用 `git checkout --` 还原所有既有 manifest、总索引与 README，只保留本次新增内容；`card-swap.json` 的 kind 与 source 字段按兄弟条目结构手工补齐（pageUrl 与 registryUrl 已 HTTP 200 校验）。
- 新条目在总索引 `data/assets.json` 的登记同样手工插入，避免再次整批重写。
- 5199 端口上有一个旧的 dev 进程，其模块图在本次还原文件后报错（`src/lib/assets.ts` 找不到 `motion/ui-callout.json`，文件实际存在）；新实例自动落到 5200，验证在 5200 完成。该旧进程与本次改动无关，未处理。
- CardSwap 按分行写法引入 `@hugeicons/core-free-icons` 会触发整包预构建并在 dev 下 500；已在 `scripts/fetch-ui-motion.mjs` 加改写规则、shim 补 4 个图标解决。

## 遗留建议（未做，属另一任务）

- 把 `enrich-sources.mjs` 串进 `npm run ui:docs` / `manifests` 之后，或让生成器保留既有 source 增强字段与 README 许可表，避免下次新增条目时再次冲掉。
- 修复 `gen-ui-motion.mjs` 对新条目输出 `source.path = .../undefined` 与 `kind = local-react-wrapper` 的问题。

