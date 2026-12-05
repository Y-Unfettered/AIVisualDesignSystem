# 当前任务-workbuddy：5 个叙事型网页动效完整参数化入库

> AI署名: workbuddy | 2026-12-05 | 建立任务文档并登记看板，等待用户过目后开工
> AI署名: workbuddy | 2026-12-05 | 按用户补充，明确 4 个动效的内容参数化设计并写入验收标准

## Agent

workbuddy（当前产品/环境名，小写英文；与看板、git 分支、署名一致）

## 目标

把用户提供的 5 个独立 HTML 动效（原先由其他 Agent 制作）按本仓库标准收编进视觉资产库：每个动效同时具备「可双击打开的独立 demo」「工作台内可调参的资产卡」「动效条目文档」「manifest 与总索引登记」，并在工作台画廊里实测通过。参数 schema、来源登记、状态、文案结构全部对齐项目现有约定，不把示例参数当成平台官方规范。

## 范围

### 做什么

1. 5 个源 HTML 从 `C:\Users\lemon\Downloads\` 复制到 `07-Demos/<slug>/index.html`，改造成「可被工作台遥控」的演示：保留原有确定性时间轴 `renderAtTime(t)` 与播放/暂停/重播/倍速/阶段跳转；新增 `postMessage` 收参（对齐 popup-book 的 `type: "params"` / `play` / `pause` / `replay` 协议）+ ready 信号；参数变化后用新参数重绘当前帧。
2. 素材本地化并按用户确认的「自有资产」登记：
   - `3d.html` 的 2 张 PNG（96KB / 133KB）抽出为独立文件；
   - `comic-editor-demo.html` 的 27 处 base64 引用去重为 4 张唯一 JPEG（约 2.4MB），HTML 改为相对路径引用，文件体积从 22MB 降到几十 KB；
   - `content_workflow_hyperframes.html` 去掉 GSAP CDN 与 Google Fonts 外链，走自带的零依赖降级引擎 + 系统 serif 栈，保证离线双击可用。
3. 在工作台加一个通用 `TimelineDemoStage` iframe 宿主（一套控制协议，5 个 demo 共用），注册进 `src/lib/motion.ts`；`server/demoRoutes.ts` 的构建拷贝清单加入 5 个新目录。
4. 每个动效一份 manifest（`data/manifests/internal/<slug>.json`）：参数 schema 与默认值、状态、时间线阶段、来源字段、已知问题全部按 `popup-book.json` / `card-wall-drift.json` 的结构填写。参数分两类：**内容参数**（标题、卡面文字/图片、牌面、节点等可替换内容，见下方「内容参数化设计」）与**行为参数**（间距、角度、时长等）；默认值取自源 HTML 现有常量。内容参数必须真正驱动重绘，不能只做 manifest 声明。
5. 每个动效一份 `03-Motion-Design/<slug>.md` 动效条目（状态/版本/日期/来源/结构参数表/实现要点/适用边界/演进记录），并同步 `03-Motion-Design/README.md` 索引。
6. 同步 `data/assets.json` 总索引；沿用 card-swap 任务的教训：若生成脚本整批重写冲掉 source 增强字段，则手工按兄弟条目插入，不覆盖既有内容。
7. `CHANGELOG.md` 记录本次 5 条新增。
8. 实测：跑 `npm run typecheck`；起 dev server 在工作台逐个检查 5 张卡的预览、调参、重播与变体保存；用无头浏览器对 5 个独立 demo 截图核对（浏览器 profile 放 `%TEMP%`，截图留在各 demo 的 `.qa/`，测试结束清理临时 profile）。未实际检查不标 Approved，状态统一记 `internal`。

### 明确不做

- 不改 5 个动效的核心时间轴算法与视觉设计（这是复刻入库，不是重做）。
- 不改 `08-Third-Party/` 下任何第三方源码、许可文件。
- 不改 doubao 占用的文件（看板中「场景 / 组合 → 风格库」仍为等反馈，涉及风格库与字体核查的文件一律不碰）。
- 不改 `AGENTS.md`、`CLAUDE.md`、全局规则与既有资产条目。
- 不直接合并 main；按分支交用户合并。

## 五个动效与 slug 对照

| 源文件 | slug | 动效 | 时长 | 舞台 |
|---|---|---|---|---|
| code_artifact_2.html | `molecule-fan-reveal` | 化学小分子药物 · 扇形卡牌拉远（光圈展开→特写→拉远+标题→八卡扇形，点击抬升） | 3.9s | 1280×720 |
| 3d.html | `camus-3d-flip` | 加缪 · 痛苦的人 → 西西弗斯神话 3D 翻牌 | 6.57s | 1280×720 |
| code_artifact.html | `card-keep-reshuffle` | 选择性换牌 · 保留/分离/洗牌/重组 + 互动选牌 | 13.2s | 1280×720 |
| content_workflow_hyperframes.html | `content-workflow` | 内容工作流 · 纵向长画布相机下移 + 贝塞尔连线描边生长 | 7.5s | 1920×1080（长画布 2800） |
| comic-editor-demo.html | `comic-editor-demo` | 小克剪辑 · 角色联动分镜演示（打字→编辑器→拖素材→转场→文字→调色→卡点→导出） | 24s | 1920×1080 |

## 内容参数化设计（本轮重点）

用户已明确：4 个动效里「装的内容」后续复用时都要能换。参数不只调行为，必须能换文字与图片。逐条设计如下（默认值为源 HTML 现有内容）：

### 1. molecule-fan-reveal · 扇形卡牌

- `titleOutline` / `titleSolid` / `subtitle`：标题三段文字（「化学」/「小分子药物」/「SMALL MOLECULE DRUGS」）分别可改。
- `cardItems`：`textarea`，每行一张卡，格式 `名称 | 通用名 | 底部年份 | 内容`。内容字段支持三类：
  - `img:<路径>` — 图片（相对 demo 的 assets/ 或 data URL），图片自动适配卡内画面区；
  - `text:<文字>` — 一段文字铺在画面区；
  - 留空 — 只显示标题与年份的干净卡。
  - 默认 8 行即现有 8 个分子；行数变化时扇形角度/间距/弧度按张数自动重算（`getCardFanPose` 已按 total 计算）。
- 卡片数量、名称、通用名、年份、画面内容全部由 `cardItems` 驱动，SVG 分子结构不再硬编码在脚本里。

### 2. camus-3d-flip · 3D 翻牌

- `leftCardImage` / `backCardImage`：两张卡的图片（左卡肖像、背面西西弗斯），支持相对路径或 data URL。
- `frontTitleZh` / `frontTitleEn`：正面「痛苦的人 / SUFFERING PERSON」文字可改，支持 `<br>` 换行。
- `sideChars`：两侧「加 / 缪」字符可改（格式 `左|右`）。
- 翻牌角度、位移、时序仍为行为参数。

### 3. card-keep-reshuffle · 选择性换牌

- `cards`：`textarea`，按行替换七张牌的标签，支持 `<br>` 换行（默认 TOPIC / ANGLE / STORY / KEY VISUALS / VISUAL FORMATS / AUDIO / HOOK）。本动效固定七张结构，只换标签不改张数；实测传 5 行时后两张保留默认，已如实写入 manifest 与文档。
- `keptCards`：初始保留项的标签列表（默认 VISUAL FORMATS / HOOK），互动模式里点选保留仍然生效。
- `finalOrder`：重组后的标签顺序（默认 story/audio/angle/key_visuals/topic/visual_formats/hook）；留空则按洗牌结果自动排。
- `subtitles`：`textarea`，每行 `中文 | EN`，按时间顺序分配；留空沿用内置 8 段。
- 牌面是纯 CSS 渐变发光卡，换标签即可换内容，不需要换图。

### 4. content-workflow · 贝塞尔连线

- `nodes`：`textarea`，每行一个节点 `标签 | x | y`（默认 8 个：Aroll / Broll / 动效 / 花字 / 音乐 / 音效 / 调色 / 输出）。标签、坐标、节点数量全部可改；连线按相邻节点自动生成三次贝塞尔，数量随节点走。
- `title`：主标题「CONTENT WORKFLOW」可改。
- `accentColor`：连线与胶囊节点荧光色可改。
- 相机下移终点、描边时长为行为参数。

### 关于第 5 个 comic-editor-demo

用户这轮只点名前 4 个的内容可换；第 5 个「小克剪辑」是带固定角色与具体叙事的分镜演示，暂按原样入库（仅保留已有字幕/导出开关类参数）。若也要求换内容，需单独确认——它的内容散落在 20+ 个元素与 4 张插画里，改造量明显更大。

## 验收标准

- 工作台画廊中 5 张新卡均可渲染，右侧参数面板可调且实时生效；重播/暂停/倍速与演示内控制条行为一致。
- 前 4 个动效的内容参数逐条实测：改标题/卡面文字与图片、换牌标签与保留项、换节点标签与坐标后，画面确实跟着变；分子卡与节点列表改数量后布局不塌、连线/扇形不错位（换牌固定七张，不在此列）。
- 5 个独立 demo 双击可打开，离线无外链请求（content-workflow 尤其验证）；`comic-editor-demo` 不再内嵌重复 base64。
- `npm run typecheck` 无新增错误；manifest、`assets.json`、动效文档、README 四处 ID 与参数一致。
- 实际浏览器检查 5 个 demo 与工作台预览，控制台无报错；窄屏不溢出。
- 遵守 `prefers-reduced-motion`：减少动态偏好下不自动播放，保留静态首帧。

## 涉及文件（占用登记）

### 新增

- `07-Demos/molecule-fan-reveal/`、`camus-3d-flip/`、`card-keep-reshuffle/`、`content-workflow/`、`comic-editor-demo/`（各含 `index.html`、`README.md`，后两个含 `assets/`）
- `07-Demos/asset-workbench/src/assets/timeline-demos/TimelineDemoStage.tsx`
- `07-Demos/asset-workbench/data/manifests/internal/{molecule-fan-reveal,camus-3d-flip,card-keep-reshuffle,content-workflow,comic-editor-demo}.json`
- `03-Motion-Design/{molecule-fan-reveal,camus-3d-flip,card-keep-reshuffle,content-workflow,comic-editor-demo}.md`

### 修改（独占区，开工前登记）

- `07-Demos/asset-workbench/src/lib/motion.ts`（共享注册表）
- `07-Demos/asset-workbench/server/demoRoutes.ts`（构建拷贝清单）
- `07-Demos/asset-workbench/data/assets.json`（总索引）
- `03-Motion-Design/README.md`
- `CHANGELOG.md`
- `docs/任务看板.md`（只改自己那行）

## 风险点

- 这 5 个是「整段演示型」动效（确定性时间轴、虚拟画布、自带控制条），不适合改写成 React 组件；沿用 popup-book 的 iframe + postMessage 宿主模式，单一来源不复制实现。
- 参数面板要真正生效，必须让 demo HTML 暴露收参接口并在参数变化后按新参数重绘；不能只做 manifest 声明。内容参数（文字/图片/列表）改造量大于行为参数：分子卡要把硬编码 SVG 数据改成 `cardItems` 驱动，换牌与节点列表要按实际张数重算布局，翻牌要替换两处图片源。
- 用户上传的图片以 data URL 传进 iframe 时需限制体积（单张建议 ≤ 2MB），否则 postMessage 载荷过大且工作台变体 JSON 会膨胀；manifest 里对图片参数写明该约束。
- 图片按用户确认登记为项目自有资产，但 `comic-editor-demo` 的 4 张 JPEG 带 Google C2PA 签名、来源未独立核实，须在动效文档的来源段与 manifest 的 `knownIssues` 如实注明「商用前请用户复核素材授权」，不要写成已核实授权。
- `content-workflow` 去 CDN 后走内置降级引擎，缓动函数与 GSAP 版并不完全一致；文档要写清差异，不写成等价实现。
- `gen-manifests.mjs` 会整批重写既有 manifest/README 并冲掉 `source` 增强字段（card-swap 任务已踩过）；总索引优先手工增量插入，跑脚本后核对 git diff，发现越界改动立即还原。
- `demoRoutes.ts` 的 `closeBundle` 只拷贝白名单目录，漏加会导致 `vite preview` / 打包产物里 iframe 404。
- 工作台同时挂载多张动效卡时，控制条与宿主时钟可能互相干扰；遵守既有「唯一受控实例」约定，缩略图不创建第二个受控时钟。
- 有远端（origin 指向 GitHub）：收尾推分支、不直接合 main。

## 进度

- [x] 读源码/规范，确认 5 个动效与资产库标准
- [x] 与用户确认入库深度、执行范围、素材来源口径
- [x] 建任务文档、登记看板
- [x] 用户过目任务文档并确认开工（2026-12-05 23:00，含第 5 个保持原样入库）
- [x] 切 git 分支 `agent/workbuddy/five-motion-assets`
- [x] 5 个 demo 落地、素材抽出去重、离线化改造、收参接口
- [x] 通用 iframe 宿主 + motion.ts / demoRoutes.ts 接线
- [x] 5 份 manifest + 5 份动效文档 + README / assets.json / CHANGELOG
- [x] typecheck + dev server 实测 + 截图核对
- [ ] 归档、推分支交用户合并

## 实测记录（2026-12-05 23:14）

- `npm run typecheck` 通过，零报错。
- `npm run manifests` 生成 63 条总索引（58 → 63）；该脚本把 25 份既有第三方 manifest 的 source 增强字段冲掉，已 `git checkout --` 还原，仅保留 assets.json 的 5 条新增。
- 无头 Edge（profile 在 `%TEMP%`）实测 5 个独立 demo：全部加载成功、`window.__demo` 六方法齐全、零控制台错误；5 个工作台画廊卡：iframe 就绪、参数面板改动实时生效、画面按新参数变化、零控制台错误。截图在 `07-Demos/asset-workbench/.qa/workbench-motion.*.png` 5 张。
- 内容参数逐条实测通过：分子卡标题/副标题/3 张自定义卡（含文字内容）、加缪正反面文字与两侧字符、换牌 7 张标签与双语字幕、工作流标题/3 节点/2 条连线、漫画气泡开关。
- 离线与窄屏：content-workflow 零外部请求，`scrollWidth = clientWidth = 390`，标题可见。
- 修复两个实测发现的问题：molecule 的 `WB` 扇形参数变量漏定义（工作台调参会报 ReferenceError）；5 个 demo 在 `?embed=1` 下双控制条重叠（嵌入时隐藏自带控制条）。
- 换牌的 `cards` 参数只换标签不改张数（洗牌逻辑绑定内置七张 id 与时序），实测传 5 行时后两张保留默认，已如实写入 manifest、动效文档与本任务文档，不写成「张数可变」。

## 结果与交接

- 最终做法：5 个整段演示走 iframe + postMessage 宿主，单一来源不复制实现；前 4 个按用户要求做内容参数化，第 5 个按用户要求保持原样。
- 全部验收项通过（typecheck、5 个独立 demo、5 个工作台卡、参数联动、离线、窄屏、截图核对）；状态保持 internal，未标 Approved，等用户复核观感。
- 遗留问题：`npm run manifests` 会冲掉既有第三方 manifest 的 source 增强字段（本次已还原），生成器修复属另一任务；换牌固定七张结构不支持改张数，已在文档写清。
- 下一个 Agent 提示：要改这 5 个动效的内容，改 `07-Demos/<slug>/index.html` 与对应 manifest 的 params/defaults，并同步工作台 `motion.ts` 的 controls/defaults（三处需一致）；不要改 `08-Third-Party/`。

### git 收尾记录

- 分支：`agent/workbuddy/five-motion-assets`，本地提交 `6071284`（34 文件，6507 行新增）。按路径精确 `git add`，未用 `-A` / `.`。
- 远端推送：首次遇 HTTP2 framing / 502 代理错误，网络恢复后重试成功。分支 `agent/workbuddy/five-motion-assets` 已推到 origin 并设为 upstream，含入库提交 `98e6b92` 与舞台适配修复 `b4dc158`；未直接合 main，交用户合并。

### 用户验收返工（2026-12-05 23:20，workbuddy）

- 用户反馈：画廊预览里扇形卡、加缪翻牌等内容只占舞台左上角一小块，右侧和下方大片黑边。
- 原因：`TimelineDemoStage` 的 iframe 按演示原始尺寸设成 1280×720，被放进工作台固定的 1920×1080 舞台，未铺满。
- 修法：宿主 iframe 固定 1920×1080、移除分演示尺寸参数；前 3 个 1280×720 演示在 `?embed=1` 下去掉 body padding/gap 与 stage-shell 的 max-width，靠原有 `resizeStage()` 按 clientWidth/1280 等比放大 1.5 倍铺满，16:9 不变形。
- 验收：5 个演示填充率均 1.0（1920×1080 铺满），参数联动回归 4/4 通过，typecheck 通过，控制台零报错。截图在 `.qa/workbench-fill-motion.*.png`。

### 正式验收

- 用户正式验收通过（2026-12-05 23:28）：5 个资产状态统一由 internal 改为 approved，三处一致。
