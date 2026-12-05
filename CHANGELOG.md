# Changelog

> AI署名: Codex | 2026-12-01 | 初始化知识库变更记录
> AI署名: WorkBuddy | 2026-12-02 | 补记启动入口修复与 Finder 演示资产登记
> AI署名: WorkBuddy | 2026-12-02 | 补记 Finder 参数化组件与组件注册表
> AI署名: Claude | 2026-12-02 | 加入纸艺定格风格、立体书动效与成片
> AI署名: WorkBuddy | 2026-12-03 | 登记 UI 动效库机械键盘接入
> AI署名: 豆包 | 2026-12-03 | 登记 28 条网页 UI 动效、口令表与许可边界
> AI署名: WorkBuddy | 2026-12-04 | 登记资产状态规则调整：统一项目自有、草稿可标记、来源版本登记
> AI署名: doubao | 2026-12-04 | 登记工作台首屏加载修复：键盘动效的 tabler 图标改为本地替身
> AI署名: doubao | 2026-12-04 | 登记工作台冷启动卡顿修复：测试浏览器 profile 移出仓库并加监听忽略
> AI署名: doubao | 2026-12-04 | 登记动效来源台账、可用性审计与 AI 复刻提示词
> AI署名: doubao | 2026-12-04 | 修复流光描边外框矩形与列表逐条进入只显示一条
> AI署名: doubao | 2026-12-04 | 卡片新增 Prompt 入口、抽屉提示词常驻底栏、修滚动条冲突
> AI署名: doubao | 2026-12-04 | 素材库可读命名与画面说明，AI 免识图

## 0.1.0 — 2026-12-01
- 建立核心规则、Finder 风格草案、组件展示和静态预览。

## 后续更新 — 2026-12-01
- 修复多个 Markdown 目录说明的换行格式，并新增 CommonMark/GFM 编写约定，明确知识库现有内容与占位目录。
- 统一 Finder 预览图标为 Lucide 内联 SVG，新增项目图标使用规范。
- 参考 Apple HIG 完善图标场景适配、光学对齐、辨识度、动效和视觉 QA 要求；Lucide 仍为项目图标资源来源。
- 新增六列斜向交错手机样机动效演示和可复用模式条目，随仓库本地提供 GSAP 3.15.1。
- 建立静态资源库入口与登记模板，明确商业使用、本地复制/再分发、来源、版本和规格记录要求。
- 将设计系统、组件、动效、项目模板、演示与本地资源的职责分层；集中演示页面、按 demo 独立收纳并新增跨 Agent 资产复用指南。
- 扫描并清理仅含规划说明的三个未启动风格系统占位目录，明确不预建空的未来资产目录。

## 后续更新 — 2026-12-02
- 登记 Overlay Studio Free 第三方动效源码及许可证，新增 React/Vite 本地预览画廊。
- 新增统一视觉资产工作台（`07-Demos/asset-workbench/`）：统一检索 1 个参数化组件、25 张第三方动效与个人素材；开发画廊支持拖拽、参数即时预览、暂停/定位/重播、变体保存与 schema 迁移提示；素材库支持目录扫描、绝对路径导入、元数据编辑与缺失检测；本地文件 API 在 `npm run dev` 生效，构建后退回浏览器存储；旧动效画廊保留。
- 工作台修复：画廊锁定视口高度，消除向下滚动的大片空白；素材导入新增系统文件选择器（上传后落盘登记），保留绝对路径高级入口；补齐缩放角与元数据编辑入口说明。
- 工作台修复：中文文件名素材登记因 id 含中文被服务端拒绝（表现为文件已复制但列表为空），改为 ASCII + 短哈希 id；扫描登记失败不再误报成功。
- 工作台修复：桌面画廊改为固定视口并锁住 html/body 滚动，彻底消除整页空白；上下安全区重排，时间线、检查器末尾字段与提示条不再被屏幕边缘或任务栏遮挡；新增第三方许可标记人工覆盖（`data/asset-overrides.json`），可在详情里调整状态、标签、限制与依据，不改第三方 LICENSE。
- 工作台优化：操作提示从底部胶囊改为浮层消息卡片，分「已完成 / 需要注意 / 提示」三种语气，自动消失且可手动关闭，不再占用布局或遮挡时间线控件。
- 工作台新增：素材库支持「选择文件夹」批量导入，递归复制文件夹内所有支持的图片到 `08-Assets/personal/<分类>/` 并保留子目录结构，逐张登记索引；同名默认跳过，可勾选覆盖。
- 工作台优化：动效列表缩略图改为可见度 40% 才挂载、离屏即卸载，页面隐藏时停止全部缩略图播放；`MotionStage` 约束单受控时钟所有权。无头 Edge 滚到底实测挂载 25→4 张，JS 堆 39.6→25.9 MB，DOM Nodes 3407→1657。开发画廊的播放、暂停、重播与调参保持不变。
- 工作台优化：场景 V1 可保存并恢复组件变体、动效卡与动效参数覆盖值；场景卡按保存值静态预览，空组件/空动效显示占位；页面明确标注暂不包含动作时间线。

## 后续更新 — 2026-12-02（动效）
- 新增「透视卡片墙横向漂移」动效演示与可复用条目（`07-Demos/card-wall-drift/`、`03-Motion-Design/card-wall-drift.md`）：三排印刷卡片在 3200×2000 透视舞台里以 72s/56s/46s 不同速度向左漂移，整墙 22s 推近呼吸，画面卡另有极慢推镜；卡片序列三份重复，位移 −33.3333% 实现无缝循环；减少动态偏好下保持静态构图。
- 演示自带 7 张 AI 生成的原创暖调画面（Seedream，1600px 级，40–115KB），不使用参考视频中的第三方素材、文案或品牌字标；桌面 1440×900 与窄屏 390×844 已实际截图检查。
- 视觉资产工作台接入该动效：新增项目自有参数化实现（`src/assets/card-wall-drift/`）与内部动效注册表，卡片墙出现在动效库 26 张实现、manifest 27 份清单中，可按标签检索、在开发画廊调参、保存变体；`gen-manifests.mjs` 现会把 `data/manifests/internal/*.json` 并入总索引，且不覆盖人工维护的内部 manifest。
- 工作台修复：在开发画廊关闭「显示卡片小字」时整页被顶出视口且卡住，根因是开关的隐藏复选框（1×1、绝对定位、落在容器外）把固定层 `.aw-gallery` 撑出 286px 可滚动高度，点按时浏览器把该层滚走而 `overflow: hidden` 又滚不回来；改为复选框与可见开关区域重合，并让画廊改用 `overflow: clip` 不再参与滚动。
- 工作台优化：`CardWallDrift` 从 8 项参数扩到 15 项（schema v0.2.0），新增卡片小字文案、小字字号、大字卡文字、提案卡眉标/标题/正文/按钮文案，卡片墙可在不碰代码的情况下整套替换文案；大字按字数自动收敛字号并允许换行，中文文案、长文案与「恢复默认」已实测。

## 后续更新 — 2026-12-02（入口与演示登记）
- 修复根目录 `start.bat`：从打开 Finder 静态示例改为启动统一视觉资产工作台，自动安装依赖、检测端口就绪后打开 `http://127.0.0.1:5199`，已运行的服务直接复用不再重复起 Vite。
- 将 Finder 静态预览登记为工作台演示资产 `demo.finder-preview`（`data/manifests/internal/finder-preview.json`，Draft / 自有、无参数）：新增 `demo` 类型与侧栏「演示」入口，资产卡和详情抽屉内嵌 iframe 预览，并提供「打开演示」新标签页入口；dev 中间件提供 `/__wb/demo/finder` 与 `/__wb/demo/tokens.css`，构建产物中降级为提示文字而不显示空白。
- 此前 Finder 未进入工作台的原因：它只是裸 HTML 静态示例，没有 manifest 与参数化实现，而工作台只从 `data/manifests/**/*.json` 加载资产；本次补齐 manifest 与内嵌预览通道。

## 后续更新 — 2026-12-02（Finder 组件化）
- 将 Finder 静态预览升级为参数化组件 `component.finder`（`data/manifests/component/finder.json`，43 项参数、5 个分组、四步浏览时间线，状态 Draft）：侧栏导航、文件卡片、列表行、配色与显示开关均可修改；图标使用 Lucide 内联 SVG，保留原始路径。
- 新增 `src/lib/componentRegistry.ts` 按资产 id 选择组件实现与时间线构建器；资产卡、详情抽屉、开发画廊与场景卡统一走注册表，两个组件都能调参、保存变体与组成场景。旧 `demo.finder-preview` 资产及 `/__wb/demo/*` 临时路由移除。
- 修复 Finder 组件首版画布空白：`.aw-finder-wrap` 的 `container-type: inline-size` 与画廊绝对定位容器形成尺寸循环依赖，把窗口压到 1px 宽；改为视口媒体查询后恢复正常。
- 实测（无头 Edge 1440×900）：组件库 2 个组件且 Finder 缩略图正确；画廊 43 项参数、4 步时间线，改标题即时生效、深色主题切换生效；变体保存 → 刷新恢复 → 删除链路通过；场景下拉包含 Finder；无控制台错误。
## 后续更新 — 2026-12-02（纸艺定格）
- 新增「立体书定格展开」动效演示（`07-Demos/popup-book-stop-motion/`）：38.2s / 1920×1080 / 12fps 一拍二，木桌上一本立体书被五根拉条逐层拉起（世界观·故事 → 时间跨度 → 时代背景 → 画面风格 → 节奏·声音），最后满桌灰纸里只有它站着；19 个固定机位、16 条纸条字幕、`prefers-reduced-motion` 降级为定格收尾帧。无构建、无运行时联网，双击即播。
- 新增「纸艺定格」设计系统（`01-Design-Systems/paper-craft/`，Draft 0.1.0）：14 色 Token、单光源暖色布光、五维手作参数（`fps / jitter / boil / matter / flicker`）、纸艺组件清单与视觉验收范围。
- 新增可复现的运动结构：`03-Motion-Design/popup-book-stop-motion.md` 记录完整 38.2s 时间码、19 机位参数、节拍停格表、结构与几何常量、后处理五项与适用边界；`04-References/popup-book-constraints.md` 登记参考仓库并把观察事实与设计推断分开。
- 新增参考仓库条目 `nolangz/popup-book-constraints`：该仓库**无 LICENSE**，仅取运动参数与版式结论；贴图、道具、文案、配色、字体全部自绘，未复制其代码、素材与音频。
- 本地化 Three.js r150.1 UMD（`08-Assets/libraries/three/`，MIT，613,740 字节）：r160 起官方移除 UMD 构建，而 `file://` 下 ES module 会被 CORS 拦截，故锁在最后一个 UMD 版本线；已写 `NOTICE.md` 并登记进资源索引。
- 成片：`08-Assets/video/popup-book-stop-motion.mp4`（带字幕）与 `...-clean.mp4`（干净版），1920×1080 / 12fps / 38.2s / 无音轨；采集链路为页面逐帧 JPEG POST 到本地 node 服务 + ffmpeg 合成。
## 后续更新 — 2026-12-02（立体书复核修正）
- 修正机器正面文字重叠：中文主标与英文副标包围盒相交，重排字号与位置并加一条细分隔线；同步把「提示词入口」从顶面边缘移开。
- 修正「正」字：原实现是自造的四竖加斜杠（视觉上像乱画的记号），改为真正的「正」字按笔顺逐笔写出（五轮对话五笔），并画在一张便签纸上，落在桌前可读位置。
- 修正字幕居中：`rotate()` 覆盖了 `translateX(-50%)`，导致纸条整体右移且轻微倾斜；现统一水平居中、不旋转。
- 修正五根拉条的物理位置：原先把拉条摆在页面上、开书瞬间沉进书里，改为夹在底板（0.05）与页片（0.062）之间的 0.057 层，只露出书口外那一小截；标签卡改为立在书内，与彩色尾巴不再互相遮挡。
- 补规则：`00-Core-Rules/VISUAL-QA.md` 新增「文字按包围盒逐块测量、最小行距 ≥ 0.35 倍字号」硬性检查；纸艺定格风格补排版硬规则（字幕居中不旋转、贴图内文字最多两层、按最终投影尺寸验收字高）。
- 立体书机位微调（书展开段相机后撤到 12.3–12.6），避免书页占满画面；成片按新画面重新渲染。
## 后续更新 — 2026-12-02（立体书接入资产工作台）
- 立体书定格动效进工作台：动效库「手工质感」组新增 `motion.popup-book`，可按「立体书」检索、卡片内实时预览、开发画廊调五维手作参数与字幕开关、保存变体；参数表 6 项，时间线 9 步。
- 实现方式为 iframe 宿主而不是 React 重写：`src/assets/popup-book-stop-motion/PopupBookStage.tsx` 直连 `07-Demos/popup-book-stop-motion/index.html?embed=1`，参数与播放状态通过 `postMessage` 下发；演示侧新增 `?embed=1` 嵌入模式与 `popup-book-ready` 握手，实现仍只有一份。
- 新增 `server/demoRoutes.ts`：dev 下 `/demos/**`、`/08-Assets/**` 直连仓库目录，构建时把演示目录与 `08-Assets/libraries` 拷进 `dist`，`vite preview` 里 iframe 不再 404。
- `MotionStage` 把 `playing` 一并传给自有动效实现（第三方卡忽略该 prop）；`INTERNAL_EFFECTS` 新增 `popup-book` 条目。
- 修复：manifest 里 `select` 选项 `value` 写成数字，导致 `coerceParam` 校验不通过、改帧率后参数回弹到 12fps；改为字符串后 `12 → 24` 实测生效。
- 修复：详情抽屉里「manifest」路径按 `data/manifests/<type>/<id>.json` 硬拼，项目自有资产实际在 `data/manifests/internal/`，现按 `legacyId` 指向真实文件。
- 实测：dev 与 `vite preview` 均通过——搜索「立体书」命中唯一卡片、iframe 内 API 存活（38.2s、播放中、零错误）、`fps 12→24` 与字幕开关真实改变画面、变体写入 `data/variants/motion.popup-book/`、详情抽屉 6 项参数与时间线完整。

## 后续更新 — 2026-12-03（列表滚动记忆）
- 工作台修复：滚到列表深处点进「开发画廊」，退出来又回到页面顶部。根因是画廊走独立渲染分支时整个列表被卸载、文档高度塌到一屏，配合 `aw-gallery-open` 对 html 的 `overflow: hidden`，两处都会把文档滚动清零。现按视图（全部资产 / 组件库 / 动效库 / 素材库 / 场景）各记一份滚动位置，离开前存、回来时瞬时恢复，列表未撑开时按帧重试兜底。
- 返回目标从「按资产类型固定跳组件库 / 动效库」改为「回到来源视图」：从全部资产进的画廊，返回后仍在全部资产原位置，不再掉到别的列表。画廊的页面滚动锁改由 `App` 在布局阶段统一挂载与清理，避免与滚动恢复抢时序。
- 实测（Edge 1440×900 与 390×844）：全部资产 3960px、动效库 1805px 往返误差 0；侧边栏 A→B→A 各自恢复上次位置；浏览器后退返回同样恢复；刷新仍从顶部开始；控制台零错误。新增 `scripts/qa-scroll-memory.mjs` 作为该行为的回归脚本。



## 后续更新 — 2026-12-03（UI 动效库 · 机械键盘）
- 新增 `motion.ui-keyboard`（机械键盘）：按官方 registry `keyboard-demo` 引入 Aceternity 双文件源码到 gitignore 隔离目录，工作台包装层提供按键音效、按键预览、展台底色与提示四项参数；键帽可点击，实体键盘在组件可见时联动。
- 键盘音效精灵不在 registry 的 files 内：拉取脚本新增 `binaryAssets`，从官方地址下载 `sound.ogg` 到 `public/sounds/` 并加入 gitignore；`npm run ui:fetch` 现在也会拉二进制资源，缺文件时动画照常运行。
- 工作台补 `ui:fetch` 脚本命令，安装 `@tabler/icons-react`，新增 `ui-keyboard` 的动效数据、组件注册、manifest、资产索引与口令表条目；包装层用 `MotionConfig reducedMotion="user"` 让预览动画在系统减少动态时降级。
- 新增 `03-Motion-Design/ui-motion/ui-keyboard.md`：记录别名、参数、状态、减少动态、来源许可与已知问题；受限第三方源码不标为项目自有资产或 Approved。
- 机械键盘观感调整：默认改为近白底、去掉默认提示文字，包装层新增「键盘大小」参数（默认 1.75×）让键盘在画廊里占约三分之二宽度；新增 `#/keyboard-demo` 原尺寸白底示范页与展台入口，避免 1920×1080 舞台二次缩放导致边缘发虚；示范容器补 `ui-motion-scope`，消除关闭 preflight 后键帽多出的深色描边。
- 机械键盘标签对齐修正：当前 Edge 把源码的 `items-start/items-end` 解析成 `flow-start/flow-end` 并落到居中，长英文溢出键帽；包装层 `.keyboard-scope` 按行序显式改成 `flex-start/flex-end`，修饰键字号 4px 并左移 8px。现在 esc/tab/caps lock/左 shift 靠左下、delete/return/右 shift 靠右下、左右 command/option/control 靠左且文字完整；第三方源码未改。
- 键盘对齐再精修：以 fn 字母左边缘为基准，左侧四个长键再左移同一距离形成一条竖线；右侧 delete/return/shift 的文字右边缘各向右移同一距离，与键帽右边缘留白相等且与 fn 左侧留白对称。QA 断言实测左侧竖线 8/8/8/8/8px、右侧留白 8/8/8px。
- 机械键盘库条目新增 `经验` 参数：以「现象 → 原因 → 做法」记录八条实测踩坑（源码不可改、音效、观感缩放、描边、对齐解析、左右竖线、减少动态、验收方法），同步写入 manifest、条目文档、总索引 `index.json` 与 `meta-extra.json`；AI 调用说明补第 3 步「先读 经验 字段」。
- 修复 UI 动效文档生成器：键盘条目因缺 meta 被排除在总索引和口令表外，现补 `ui-keyboard` 元数据；生成器对 `manual: true` 的人工维护条目跳过覆盖 manifest/文档，只纳入索引与口令表，避免手写经验被冲掉。

## 后续更新 — 2026-12-03（UI 动效库 · 28 条网页动效）
- 新增 28 条网页 UI 动效：文字 9（流光、逐字上浮、模糊聚焦、词轮换、解码、故障标题、词翻转、逐词淡入、终端打字）、背景 6（极光、顶部聚光、光束、流星、点阵、数据雨）、卡片与按钮 8（聚光卡片、星轨描边、光泽掠过、磁吸按钮、流光描边、3D 倾斜卡片、悬停卡片组、硬偏移按钮）、列表 5（无限卡片、无缝跑马灯、列表逐条、Dock、滚动条）。源码来自 Aceternity（9）、React Bits（14）、CYBR//UI（5），包装层只在工作台内做参数映射，不重写实现。
- 引入 Tailwind v4（只引 theme + utilities，不引 preflight）承载第三方 className；`@custom-variant dark` 让 `dark:` 跟随舞台容器；补齐 registry 缺失的 `aurora`、`spotlight`、`meteor` keyframes。
- 许可：Aceternity 与 React Bits 禁止再分发源码，第三方目录 `08-Third-Party/UI-Motion/` 整体 gitignore，改由 `npm run ui:fetch` 从官方 registry 还原；仓库只提交适配层、manifest、文档与许可说明。CYBR 为 MIT，可随仓库分发。shadcn.io 的 Terminal 走账号 token，公开端点 404，首批用 CYBR 的 `ui-typewriter-terminal` 补位并在文档注明。
- 修复第三方在 React 19 类型下的不兼容：`useRef<T>()` 补 `null`；Hugeicons 整包预构建产出 8MB 且解析失败，改由 `@/lib/ui-motion-icons` 提供 12 个线性图标的最小替身。两处都由拉取脚本的 `patches` 保证，重新 fetch 不会退回。
- 生成 `data/manifests/internal/*.json`（28 份）、`03-Motion-Design/ui-motion/*.md`（每条含长什么样、何时用、何时别用、参数表、实现要点、给 AI 的说法、无障碍）、`index.json` 与中文口令表 README；`npm run manifests` 同步总索引。
- 工作台修复：`ui-motion.css` 的 `@source` 只扫第三方具体子目录（根目录有 node_modules junction，整目录扫描会拖死 dev server）；舞台新增 `.uim-panel-inner > div` 撑满规则，修网格类动效在 flex 居中被压成 0 宽；光束样张按舞台加粗描边（原 0.5px 几乎不可见）；悬停卡片组改用唯一 link 作为 key，消除 492 条重复 key 告警。
- 验收：`npm run typecheck` 通过，`npm run build` 通过；`scripts/qa-ui-motion.mjs` 覆盖 28 条，全部渲染、无报错、无横向溢出（跑马灯类溢出为滚动本身，属预期）。

## 后续更新 — 2026-12-04（资产状态与来源规则）
- 工作台移除「第三方受限」状态与「使用限制」展示：状态只剩项目自有 / 草稿 / 已验收，当前 56 张动效与 2 个组件统一登记为项目自有，详情只显示来源项目、来源版本、来源链接与路径。
- 草稿转正式有了操作入口：资产详情的「资产标记」可改状态与来源，图片写入 `data/library/images.json`，其他资产写入 `data/asset-overrides.json`；素材库「编辑元数据」也加了状态与来源版本字段。
- 动效库说明改为按实际动效数动态显示，去掉写死的「25 张第三方」与「隔离读取、许可独立登记」表述；侧栏与筛选同步移除许可维度。
- 两个生成脚本同步新口径：`gen-manifests.mjs` 与 `gen-ui-motion.mjs` 生成的状态为 `internal`，不再写 restrictions；重跑 `npm run manifests` 不会把状态回退。
- `data/asset-overrides.json` 的 25 条历史许可覆盖清空，schema 升到 0.2.0；原 `LICENSE` 文件与第三方源码目录未改动。
- 清理两组重复 manifest（`motion.ui-keyboard`、`motion.ui-shiny-text` 各有两个文件，导致画廊把「机械键盘」「流光文字」各显示两遍并报 React 重复 key）：按字段合并为单份后删除副本，资产索引从 59 条降到 57 条，动效卡从 58 张降到 56 张。
- 验收：`npm run typecheck` 与 `npm run build` 通过；`scripts/qa-status-source.mjs` 12 项全过（无「第三方受限 / 使用限制」字样、状态筛选三项、动效说明 56、卡片无重复、详情有「来源与版本」与「资产标记」、素材库无「授权状态」），四个页面控制台零报错；实测草稿改「项目自有」写入 `images.json`、动效改「已验收」写入 `asset-overrides.json`，测试数据已还原。

## 后续更新 — 2026-12-04（工作台首屏加载修复）
- 工作台首屏加载从 7109 个请求降到 208 个，DOMContentLoaded 由 5.86 s 降到 0.69 s，资产卡可用约 1.2 s（无头 Chrome、禁缓存、同机测量）。
- 根因：机械键盘动效（`08-Third-Party/UI-Motion/aceternity/components/ui/keyboard.tsx`）从 `@tabler/icons-react` 桶文件只导入 19 个图标，而该包被 `optimizeDeps.exclude` 排除预构建，dev 下整包 6966 个图标文件被逐个当 ES 模块请求（6903 个请求、约 44 MB JS）。
- 修法：新增自包含替身 `src/assets/ui-motion/shims/tabler-icons.tsx`（19 个图标的 SVG 定义落地到项目内，零运行时依赖，outline/filled 两套默认属性与 color/size/stroke/title/className 透传与官方一致），`vite.config.ts` 用精确匹配的 `resolveId` 插件把裸包名改写到替身；不用字符串 alias 是因为它按「等值或前缀 + /」匹配，会把替身内部路径一起改写。
- `optimizeDeps.exclude` 保留：依赖扫描器读原始源码时仍会看到这个包，排除可避免冷启动时把整包拉进预构建。
- 验收：`npm run typecheck`、`npm run build` 通过；`#/keyboard-demo` 与动效库「机械键盘」卡片实测 20 个 `svg.tabler-icon` 全部带 path、4 个 filled 变体正常、控制台零报错；资产数仍为 232（组件 2 / 动效 56 / 素材 174），第三方源码零改动。

## 后续更新 — 2026-12-04（工作台首屏瘦身第二批）
- 首屏请求数 208 → 102，DOMContentLoaded 0.69 s → 0.33 s，资产卡可用 1.19 s → 0.60 s（同机、无头 Chrome、禁缓存）；构建产物从单个 1.48 MB 包拆成 `index` 773 KB + 按需的 `motion` 579 KB、`images` 131 KB。
- 动效实现按需加载：新增 `src/lib/motionLoader.ts`，`MotionStage` 第一次真正挂载动效时才 `import("../lib/motion")`，加载期间渲染同尺寸空舞台；首屏不再为「动效实现 56 张」这个文案把 56 个实现、约 78 个模块一起拉进来。侧栏与动效库文案改用资产里的 motion 数量。
- 图片兜底索引按需加载：`store.loadLibrary()` 不再静态 import `data/library/images.json`（205 KB，dev 下膨胀成约 756 KB 的 JS 模块），只在浏览器存储模式、且本地没有已存索引时才动态加载。
- 资产列表分批渲染：首批 60 张，底部哨兵进入 800px 预取区再追加 60，筛选条件变化时重置；返回列表恢复滚动位置时若目标位置超过已渲染高度，会继续补批次，实测 2400px 位置原样恢复。
- 初始化接口并行：`initStore` 之后 health 之外的 library / overrides / variants / scenes 四个读取改为 `Promise.all`，任一失败只影响自己那部分。
- 验收：`npm run typecheck`、`npm run build` 通过；首屏 60 张卡、滚到底 232 张、加载更多提示消失；机械键盘卡片预览 20 个图标与舞台正常；开发画廊打开、播放控件、参数检查器正常，返回列表滚动位置 2400 → 2400；组件库、动效库、素材库（174 张）、场景视图均无控制台报错；第三方源码零改动。

## 后续更新 — 2026-12-04（工作台冷启动卡顿：测试 profile 拖垮 dev server）
- 现象：关掉服务后双击 `start.bat`，第一次进页面要将近一分钟（用户侧 DevTools：`DOMContentLoaded 34.6 s`、`Finish 53.3 s`、108 个请求，其中大量 304 单条耗时 8.44 s）；前两批优化把请求数降到 102 后问题依旧，说明瓶颈在 dev server 响应速度，不在页面代码量。
- 根因：`07-Demos/asset-workbench/.qa/` 下堆了 9 个无人值守浏览器 profile（`edge-profile*`）与一个废弃 cacheDir，合计 7.6 GB、6.4 万个文件，位置正好在 Vite 的 `root` 内。dev server 启动后要爬完这棵目录树，事件循环被占满，所有模块请求排队——实测冷启动后首个 `/src/style.css` 请求 48.4 s（同一文件只有 45.9 KB 纯 CSS，无 Tailwind 指令、无 `@import`、无 `url()`）。
- 修法：`vite.config.ts` 的 `server.watch.ignored` 增加 `**/.qa/**`、`**/dist/**`；`AGENTS.md` 新增「本地测试产物」约定——浏览器 profile 一律放 `%TEMP%`，不落仓库。已把现有 7.6 GB profile 移到 `%TEMP%\aw-qa-archive` 后删除（C 盘释放 7.63 GB）。
- 效果（同机、冷启动 dev server、禁缓存）：`/src/style.css` 首次 48 431 ms → 12–612 ms、二次 7 252 ms → 8–10 ms；真实浏览器冷访问 `DOMContentLoaded` 34.6 s → **0.78 s**、`Load` 0.78 s、资产卡可用 **1.21 s**，首屏仍 60 张、滚动到底 232 张。
- 验收：`npm run typecheck`、`npm run build` 通过（产物与第二批一致：index 773 KB / motion 579 KB / images 131 KB）；`verify-batch2.mjs` 分批、键盘卡 20 图标、画廊、参数检查器、滚动恢复 2400→2400、四视图全部通过且零报错；HMR 实测改 `src/style.css` 圆角变量 207 ms 生效、不整页刷新，证明忽略规则未误伤源码监听。
## 后续更新 — 2026-12-04（动效来源台账与可用性审计）
- 动效资产补来源台账：58 条全部登记站点、站点内原名与精确页面链接（`scripts/enrich-sources.mjs` 逐条 HTTP 校验，58/58 通过）；修正 React Bits 13 条此前退化为 `/r/*.json` 的链接。
- 新增实测可用性台账 `docs/动效可用性台账.md`：截图差分 + 探针复核，在动 49 / 需悬停 3 / 需点击 3 / 静止 1 / 无画廊入口 1；「悬停卡片组」仍无视觉变化，标为待排查。
- 修好用户点名的失效动效：无限卡片（补 `aw-scroll-x` keyframes）、流光描边（光点固定类名 + 加宽留白让光斑可见）、聚光卡片（打开 ambient 环境漂移）。
- 资产详情新增「AI 复刻提示词」：一键复制网页复刻 / 视频画面两份 prompt，含来源、参数表与验收要求。
## 后续更新 — 2026-12-04（动效失真修复）
- 流光描边：第三方 `<Component style={{borderRadius}} {...otherProps}>` 会被我们传入的 style 整体覆盖，导致外圈圆角丢失、露出浏览器默认 `2px outset` 边框，渲染成直角矩形。改为把 `borderRadius` 一并透传、加 `border-0` 并在 `.uim-mb-frame` 兜底，恢复「比内侧按钮大一圈的胶囊描边」。
- 列表逐条进入：`stagger` 组件按秒计、manifest 按毫秒登记，直接传 70 导致第 2/3/4 条延迟 70–210 秒、停在透明状态，看起来只有一条。改为 `ms / 1000`，并显式传 `width="100%"`、`maxHeight`、`fadeSize`，4 条全部可见。
## 后续更新 — 2026-12-04（提示词入口与抽屉滚动）
- 资产卡片操作区新增「Prompt」入口，与「详情」「开发画廊」并排：展开可选「网页复刻 Prompt」「视频画面 Prompt」，复制后即时反馈，点外部或 Esc 收起。
- 详情抽屉的两个提示词按钮从滚动内容区移到固定底栏，与「关闭」「在开发画廊打开」同排，滚到任何位置都能直接点。
- 修详情抽屉与页面的滚动条冲突：抽屉与参数表各自 `overscroll-behavior: contain` 不再把滚动传给页面；打开抽屉时页面滚动条收掉，同时用 `position:fixed` 锁住 body，背景不再跳回页首，关闭后滚动位置还原。
## 后续更新 — 2026-12-04（素材库命名与画面说明）
- 新增 `data/library/image-notes.json`：76 条正式素材按内容标注中文名、一句画面说明、关键词、适合用途、图上文字；`scripts/apply-image-notes.mjs` 回写索引并生成 `docs/素材库清单.md`，AI 读清单即可认图，不必再调识图工具。
- 素材库列表：名称从 `BG_01`/`PR_01` 改为「背景 · 工位（虚化）」这类可读名；卡片显示画面说明与分类；缩略图与源文件标为衍生、默认折叠（174 → 76），可一键展开。
- 分类按目录语义重排：参考图 / 背景 / 人物 / 道具 / UI 元素 / 版式 / 生成素材 / 试单；搜索覆盖画面说明、关键词、适合用途与图上文字。
- 图片详情抽屉新增「画面说明」分区；竖图缩略图改 `contain`，不再截掉头脚。
> AI署名: doubao | 2026-12-04 | 登记「场景 / 组合」下线与风格库上线（含 macOS 风格补齐）

## 后续更新 — 2026-12-04（场景 / 组合 → 风格库）
- 删掉「场景 / 组合」模块：侧栏入口、`src/components/Scenes.tsx`、`data/scenes.json`（空数组）、`store.ts` 的读写、`server/localFiles.ts` 的 `/__wb/scenes` 接口、`types.ts` 的 `SceneRecord` 一并移除；旧 `#/scenes` 回落到全部资产。理由：风格是给模型的约束、组件动效是按需取的零件，而「场景」是把一次成品存成资产，只在同一套画面要重复几十次时才划算。
- 新增「风格库」：`scripts/build-styles.mjs` 扫 `01-Design-Systems/*/TOKENS.json` 归一成 `data/library/styles.json`（色板、字号档、圆角、阴影、动效、字体许可、原始 CSS），并生成 `docs/风格库清单.md` 供 AI 直接读。侧栏计数取风格数。
- 风格卡：真实色板条 + 一句话定义 + 状态 + 字体/字号/圆角/动效摘要，按钮「复制风格 Prompt」「详情」。详情抽屉分色板表、字体、形状、阴影、动效基调、适用与不适用、已验证搭配、字体许可、原始文档；底栏可复制网页风格 Prompt / 视频风格 Prompt / 原样 TOKENS.css。
- 补齐 `macOS-Style`（0.1.0 → 0.2.0）：按 `07-Demos/finder/preview.html` 实测与 `03-Motion-Design/macos-finder-motion.md` 的 120–180ms 建议，补字体栈与五档字号、四档圆角、窗口/浮层两级阴影、120/180/240ms 动效基调，并写明哪些是派生值。
- 字体许可全部可免费商用：两套风格都只声明系统字族与 SIL OFL 1.1 开源字族，不随仓库打包任何字体文件；`TOKENS.json` 的 `fonts` 逐条登记许可与「是否随仓库打包」。
- 抽屉滚动锁抽成 `useDrawerScrollLock`，资产详情与风格详情共用；`qa-round4.mjs`、`qa-screenshots.mjs` 的 `#/scenes` 同步改成 `#/styles`。
- 验收：`tsc --noEmit` 与 `vite build` 通过；`22/22` 项浏览器实测通过（色板 13/14 色、三个复制按钮剪贴板 3082/1654/1421 字符、抽屉锁滚动、关闭回原位、1024 宽零溢出、风格库页面零控制台错误）。
- 已知问题（既有，不属本次改动）：动效卡片的 `@hugeicons/core-free-icons` 预构建包在 dev 下返回 500（`#/all`、`#/motion` 各报一条），不影响页面渲染。
> AI署名: WorkBuddy | 2026-12-04 | 登记卡片堆叠交换（CardSwap）动效入库

## 后续更新 — 2026-12-04（卡片堆叠交换入库）
- UI 动效库新增 `ui-card-swap`（卡片堆叠交换，来源 React Bits `CardSwap-TS-CSS`，MIT + Commons Clause，源码仅本地隔离保存、不随公开仓库分发）：一组卡片斜向层叠成牌堆，定时把最上层送出、后排依次弹簧补位；支持拖拽飞卡、悬停展开、方向键切换。
- 工作台画廊实测通过：卡片堆渲染正常、17 项参数（宽高、横向/纵向错位、景深、斜切角、可见张数、交换间隔、速度、回弹、视差、悬停展开、压暗、圆角与三个开关）实时生效，相隔 4 秒两帧像素不同（自动交换在跑），控制台零报错。
- 示例卡片改用本地内容，不用组件自带的 Unsplash 外链图片，画廊预览不再依赖外网。
- 顺带修掉既有隐患：CardSwap 按分行的写法引入 `@hugeicons/core-free-icons`，会触发整包预构建（8MB）并在 dev 下 500 报错；`scripts/fetch-ui-motion.mjs` 新增一条改写规则把它换成本地最小图标集，并在 `src/assets/ui-motion/shims/icons.tsx` 补 Beach / Bridge / Cloud / Sunset 四个线性图标（12 → 16）。
- 验收：`tsc --noEmit` 对本次改动文件零报错（`src/App.tsx` 另有与本次无关的报错，属另一条进行中的任务）；`npm run ui:fetch`、`ui:docs`、`manifests` 全部成功，动效库条目 29 → 30，总索引 58 条。

> AI署名: workbuddy | 2026-12-05 | 登记 5 个叙事型网页动效完整参数化入库

## 后续更新 — 2026-12-05（5 个叙事型网页动效入库）
- 新增 5 个项目自有动效资产，均含「独立 demo + 工作台可调参卡片 + 动效条目文档 + manifest + 总索引」四件套：`motion.molecule-fan-reveal`（化学小分子扇形卡）、`motion.camus-3d-flip`（加缪 3D 翻牌）、`motion.card-keep-reshuffle`（选择性换牌）、`motion.content-workflow`（内容工作流贝塞尔连线）、`motion.comic-editor-demo`（小克剪辑分镜）。
- 前 4 个按用户要求做了内容参数化：标题、卡面文字/图片、牌标签/保留项/重组顺序/字幕、节点标签/坐标全部可通过工作台参数面板替换，数量变化时布局按实际项数重算；第 5 个按用户要求保持原样入库，只保留气泡开关。
- 新增通用 `TimelineDemoStage` iframe 宿主（5 个演示共用一套 postMessage 协议），注册进 `motion.ts`；`demoRoutes.ts` 的构建白名单加入 5 个演示目录，`npm run manifests` 后总索引 58 → 63 条。
- 素材处理：`3d.html` 两张内嵌 PNG 抽为独立文件；`comic-editor-demo.html` 的 27 处 base64 引用去重为 4 张唯一 JPEG（约 2.4MB），HTML 从 22MB 降到约 52KB；`content-workflow` 移除 GSAP CDN 与 Google Fonts 外链，改走内置零依赖引擎与系统 serif 栈，离线可用。
- 来源口径：5 个演示均为用户提供、原由其他 Agent 制作，按项目自有资产登记；带 C2PA 签名的 4 张插画与两张人物 PNG 的授权未独立核实，已在文档与 manifest 的 knownIssues 里注明「商用前请用户复核」。
- 注意：`npm run manifests` 会重写 25 份既有第三方 manifest 的 source 增强字段（site/originalName/pageUrl/verified/repoFile/checkedAt），本次已 git checkout 还原，仅保留 assets.json 的 5 条新增；该生成器隐患仍待单独任务修复。
> AI署名: workbuddy | 2026-12-05 | 登记叙事演示舞台尺寸黑边修复

## 后续更新 — 2026-12-05（叙事演示舞台适配修复）
- 修复用户验收反馈：画廊里扇形卡、加缪翻牌等演示只占舞台左上角一小块。根因是 iframe 按演示原始 1280×720 设定，与工作台固定 1920×1080 舞台不匹配。
- 宿主 iframe 统一为 1920×1080；前 3 个 1280×720 演示在 embed 模式下等比放大 1.5 倍铺满，保持 16:9 不变形。
- 验收：5 张卡填充率均 1.0、参数联动回归 4/4 通过、typecheck 通过、控制台零报错。
> AI署名: workbuddy | 2026-12-05 | 登记 5 个叙事型动效正式验收并合入 main

## 后续更新 — 2026-12-05（正式验收与合并）
- 用户正式验收通过：5 个叙事型动效资产状态由 `internal` 统一改为 `approved`，manifest、总索引 `assets.json`、动效条目文档三处一致。
- 分支 `agent/workbuddy/five-motion-assets` 合入 `main` 并推送远端。
