# 统一视觉资产工作台

> AI署名: 豆包 | 2026-12-02 | 建立工作台说明、依赖、启动与验收记录
> AI署名: WorkBuddy | 2026-12-04 | 统一资产状态口径，移除许可与限制表述
> AI署名: WorkBuddy | 2026-12-02 | 补记 Finder 演示资产、启动入口与第五轮验收
> AI署名: WorkBuddy | 2026-12-02 | Finder 升级为参数化组件，补记注册表与第六轮验收

本地优先的视觉资产工作台：把组件、动效和本地图片素材放在同一个检索入口里，能看详情、进参数化画廊、拖拽调参、保存可恢复的命名变体，并按 manifest 约定把每个资产交给 AI 使用。动效多为开源项目源码经本地二次调整后接入，工作台统一按项目自有资产登记，只保留来源与版本记录。

旧入口 `07-Demos/overlay-studio-preview/` 保留不动，本工作台是新的独立应用，读取同一份第三方动效源码。

## 目录

| 路径 | 作用 |
|---|---|
| `src/App.tsx` | 路由（`#/all`、`#/component`、`#/motion`、`#/library`、`#/scenes`、`#/gallery/<id>`）、检索与筛选 |
| `src/components/` | 资产卡、详情抽屉、开发画廊、参数检查器、素材库、场景、动效宿主 |
| `src/assets/ai-chat-dialog/AiChatDialog.tsx` | 首个参数化组件：40 个参数 + 七步时间线引擎 |
| `data/assets.json` | 资产总索引（动效 58 + 组件 2 + 素材运行时合并） |
| `data/manifests/motion/*.json` | 由脚本从 registry 生成的动效 manifest（25 份） |
| `data/manifests/component/ai-chat-dialog.json` | 组件 manifest（参数 schema、状态、时间线、许可） |
| `data/manifests/component/finder.json` | Finder 文件窗口 manifest（43 项参数、四步时间线、Draft 状态） |
| `src/assets/finder/` | Finder 参数化组件实现与样式 |
| `src/lib/componentRegistry.ts` | 组件注册表：按资产 id 选择实现与时间线构建器 |
| `data/variants/<assetId>/<variantId>.json` | 命名变体，按资产分目录 |
| `data/library/images.json` | 图片素材索引（二进制仍在 `08-Assets/personal/`） |
| `data/asset-overrides.json` | 状态与来源的人工标记，不改原 manifest |
| `server/localFiles.ts` | Vite 中间件 `/__wb/*`，只在 `npm run dev` 下提供本地文件读写 |
| `scripts/gen-manifests.mjs` | 用 esbuild 读取 `08-Third-Party/OverlayStudioFree/effects/registry.ts`，不复制源码 |
| `scripts/qa-screenshots.mjs` / `qa-flows.mjs` / `qa-library.mjs` | 浏览器视觉与交互验收脚本 |

## 环境与依赖

- Node.js 22 及以上，npm 10 及以上。
- 运行时依赖：React 19.2.7、React DOM 19.2.7、Vite 8.1.1、`@vitejs/plugin-react` 6.0.3、TypeScript ~6.0.2、esbuild ^0.28.0。
- 仅验收用：`puppeteer-core` ^25.19.0（连接本机 Edge 调试端口，不随应用运行）。

## 启动与构建

```bash
cd 07-Demos/asset-workbench
npm install
npm run dev        # http://127.0.0.1:5199，本地文件 API 生效
npm run typecheck  # tsc --noEmit
npm run build      # 先重生成 manifest，再 vite build
npm run preview    # 预览构建产物（此时本地文件 API 不可用）
```

`npm run manifests` 可单独重跑。`effects/registry.ts` 更新后必须重跑，否则 manifest 的 id 集合会与实际渲染的卡片不一致。`npm run ui:docs` 会在 UI 动效源码更新后重生成 29 份 manifest 与条目文档。

## 两种存储模式

- **本地文件模式**（`npm run dev`）：`/__wb/health` 探测成功后，变体写 `data/variants/`，素材索引写 `data/library/images.json`，支持目录扫描、文件检查与导入。
- **浏览器回退模式**（`build`/`preview` 或 API 不可用）：变体、素材索引、场景存 `localStorage`（键 `aw.variants.v1`、`aw.library.v1`、`aw.scenes.v1`）。目录扫描与导入会明确提示需要 `npm run dev`。

界面右上角的存储标签会显示当前模式，不会静默降级。

## 资产与参数

- 资产类型：`component`、`motion`、`image`（素材卡片使用 `image` 并带技术字段）。
- 参数类型：`number`、`range`、`text`、`textarea`、`select`、`boolean`、`color`、`duration`、`point`、`size`。范围、枚举、颜色格式都在 schema 里声明。
- 非法规格（超范围、颜色格式错、枚举不存在）只在字段级提示，不写回参数，不重置画布。
- 变体只保存与默认值不同的字段，并记录 `schemaVersion`。schema 版本变化时提示被丢弃的字段，原 JSON 文件保留原值。

面向 Agent 的字段说明、检索路径与示例见 [AGENT-USAGE.md](AGENT-USAGE.md)。

## AI 对话框组件

- 40 个参数，分六组：布局、内容、样式、动效、行为、无障碍。
- 时间线：进入画布 → 聚焦输入框 → 逐字打字 → 输入停顿 → 点击发送 → AI 思考 → AI 回复 → 完成停留。每段可点进度条定位；支持暂停、重播、单步、0.5/1/2 倍速。
- 内容参数（提示词、回复、角色名、欢迎语）替换后时间线按文本长度重算，不需要改代码。
- 预设变体：`data/variants/component.ai-chat-dialog/dark-support.json`（深色客服版）与 `minimal-quiet.json`（极简静默版）。

## Finder 文件窗口组件

- `component.finder` 是 `07-Demos/finder/preview.html` 的参数化实现：43 项参数分布局、内容、样式、动效、无障碍五组，四步时间线为进入 → 浏览卡片 → 选中文件 → 完成停留；状态 `Draft`，许可 `self`，不代表 Apple 官方规范。
- 注册表 `src/lib/componentRegistry.ts` 按资产 id 选择实现；资产卡缩略图、详情抽屉、开发画廊与场景卡都通过它渲染，新增组件需同时登记 manifest 与注册表。
- 内容与配色完全可换：侧栏导航、文件卡片与列表行均为 `标签|图标` 或 `名称|日期|大小|状态|图标` 的多行文本；主题切换时保留用户手动改过的颜色。
- 静态示例 `preview.html` 与服务端的 `/__wb/demo/*` 临时路由已移除；旧的演示资产 `demo.finder-preview` 被本组件取代，不再单独出现在侧栏。

## 素材库

- 素材根目录 `08-Assets/personal/`，按分类子目录存放；索引记录相对路径、格式、像素宽高、比例、大小、mtime、sha1。
- 扫描只登记，不改文件；导入优先用「选择文件」打开系统文件选择器，选中后复制进库内分类目录；「选择文件夹」会递归读取其中支持的图片（PNG / JPG / WebP / GIF / SVG / AVIF / BMP），复制到 `08-Assets/personal/<分类>/` 并保留子目录结构，分类默认取文件夹名。也可填绝对路径（会去掉首尾引号）做单文件高级导入。同名默认拒绝，勾选覆盖才替换。
- 移出索引不会删除磁盘文件；文件缺失时卡片显示「文件缺失」并给出路径，同时缩略图加载失败会即时转为缺失态。
- 同一 hash 的重复图片只提示，不自动删除或合并。

## 动效缩略图与场景 V1

- 动效卡片只有在可见比例达到 40% 时才挂载真实舞台，离开视口立即卸载；重新进入视口会恢复预览。页面切到后台时同样卸载，避免 56 张缩略图同时跑时钟。
- 单卡开发画廊是唯一的受控播放实例。`MotionStage` 用模块级 owner 约束 `window.__fxExportMs`，后挂载的受控实例不会覆盖当前实例，卸载时也只让 owner 清理全局时钟。
- 场景保存组件与组件变体、动效卡与动效参数覆盖值。场景卡按保存值恢复变体参数和动效参数，以暂停态做静态组合预览；组件或动效留空时显示占位。
- V1 场景不含动作时间线，也不自动播放整套流程。页面与表单固定展示这条边界，避免把组合预览误认为完整流程演示。
- 场景记录在 `data/scenes.json`；变体沿用 `data/variants/<组件 ID>/<变体 ID>.json`。
- 实测（无头 Edge、1440×900，滚动到动效列表底部后 2.5 秒）：优化前 25 张全挂载、JS 堆 39.6 MB、3407 nodes；优化后 4 张挂载、JS 堆 25.9 MB、1657 nodes。该数值是页面 JS 堆与 DOM 节点，不等同于 Chrome 进程 RSS。

## 已知限制

- 本地文件 API 是开发期中间件，`npm run build` 产物没有它；构建后素材缩略、目录扫描、文件导入不可用。组件预览不依赖该 API，构建产物中仍可正常渲染。
- 第三方动效卡的暂停依赖虚拟时钟（`window.__fxExportMs`）与 CSS 动画暂停，纯 CSS 时间轴的卡可能有少量残留动画。
- 卡片缩略图按 16:9 原比例缩小展示，密集信息需要进开发画廊看。窄屏（390）画廊的工具栏与时间线是横向滚动的。
- 25 张 OverlayStudioFree 卡首帧可能出现一次 `NaN` opacity 警告，来源在原始源码，未修改。
- 动效缩略图采用“可见即挂载、离屏即卸载”，不是静态截图。快速拖动滚动条时，离屏卡的卸载依赖 IntersectionObserver 回调，可能有一帧延迟。
- 画布拖动只改 `offsetX/offsetY`，尺寸仍以数值字段为准；场景页只是组合记录 V1，不含时间线编排，场景卡为暂停态静态预览。
- 场景变体被删除后会回退组件默认参数并在卡片上提示；动效参数键失效时回退该字段默认值，不会阻止场景显示。
- 状态与来源标记存在 `data/asset-overrides.json`，只影响工作台展示；清除该文件中的对应条目即恢复 manifest 原始状态。

## 状态与来源

工作台里的资产只有三种状态：`internal`（项目自有）、`draft`（草稿）、`approved`（已验收）。动效多数来自 GitHub 开源项目，本地按项目需要做过参数与包装调整，统一按项目自有资产登记；工作台不展示许可状态与使用限制，只登记来源项目、来源版本和来源链接。

- 25 张动效来自 `08-Third-Party/OverlayStudioFree/`，29 张 UI 动效来自 `08-Third-Party/UI-Motion/`，2 张自有动效与 2 个组件的实现在项目内，合计 56 张动效、58 份 manifest。
- 同一动效只能保留一份 manifest：历史上有两组 ID 重复（`motion.ui-keyboard`、`motion.ui-shiny-text`）导致画廊出现重复卡片，已合并为单份并删除多余副本。
- 草稿转正式：在资产详情点「资产标记」，把状态从草稿改为项目自有或已验收；图片也可在素材库「编辑元数据」里改状态。非图片资产的状态标记写入 `data/asset-overrides.json`，图片写入 `data/library/images.json`，都不改原实现。
- `source` 字段记录来源项目、版本、链接与路径；重生成 manifest 不会丢失这些登记。原始 `LICENSE` 文件仍留在第三方目录，工作台不改写。

## 验收记录

- 日期：2026-12-02。
- 视觉：桌面 1440×900（全部资产、动效库、组件画廊、动效画廊、素材库、场景）与窄屏 390×844（全部资产、组件画廊）实机截图检查，无页面级横向溢出，无控制台错误。
- 交互：变体加载 → 应用 → 非法宽度提示 → 另存副本 → 刷新恢复 → 删除落盘文件；素材扫描 → 登记 → 缩略图加载 → 元数据编辑 → 搜索命中 → 文件缺失提示 → 移出索引保留原文件。
- 回归（2026-12-02 第二轮）：画廊整页高度锁定视口，滚动不再出现空白区；文件选择器导入、导入后编辑名称/标签并搜索命中；桌面 1440×900 复验。
- 回归（2026-12-02 第三轮）：画廊改为桌面固定视口（`position:fixed` + html/body 锁滚），`window.scrollTo` 也无法带动整页；1440×900 与 1280×720 下时间线与检查器最后字段均在视口内。
- 回归（2026-12-02 第四轮）：动效列表滚到底后仅 4/25 张卡挂载（优化前 25/25），回顶部恢复 6 张可见卡；25/25 动效均可进入开发画廊并播放、暂停、重播。场景用临时变体与非默认动效参数保存，刷新后组件宽度恢复 300px、动效主题恢复 light；空组件空动效场景显示双占位。临时场景与临时变体已清理，用户素材索引未改写。
- 回归（2026-12-02 第五轮）：`start.bat` 改为启动工作台并检查端口就绪；Finder 登记为 `demo.finder-preview`，侧栏「演示」计数 1，卡片内嵌 iframe 成功渲染 Finder 窗口，1440×900 无横向溢出、无控制台错误，`npm run typecheck` 通过。
- 回归（2026-12-02 第六轮）：Finder 升级为 `component.finder`，组件库计数 2、缩略图正确渲染；开发画廊 43 项参数、5 个分组、4 步时间线，改标题即时生效、深色主题切换生效；保存变体后刷新可恢复参数，删除后目录清空；场景页组件下拉包含 Finder；无控制台错误。截图在 `.qa/finder-component-*.png`。
- 构建：`npm run build` 通过（JS 约 827 KB、CSS 约 70 KB，单块超过 500 KB 仅有体积警告）。
- 截图与报告在 `.qa/`，属于临时产物，不提交。

