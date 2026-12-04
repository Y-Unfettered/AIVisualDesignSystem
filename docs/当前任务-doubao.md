# 当前任务 · 素材库命名与画面说明（让 AI 不靠识图也能认图）

> AI署名: doubao | 2026-12-04 | 建立任务文档

## Agent

doubao

## 目标

用户提出两件事：

1. 素材库命名有问题——列表里是 `BG_01`、`PR_01`、`P_MAIN_04` 这类看不懂的短名。
2. AI 读内容要靠识图软件，效率低——希望每张图自带说明，AI 读文字就能理解这张图是什么。

另提一句「场景 / 组合没啥用、我们的风格没放进来」，需先诊断再定方向。

## 范围

做什么：

- 新增 `data/library/image-notes.json`：按 relPath 记录 76 张正式素材的中文名、一句话画面说明、关键词、适合用途、图上文字。
- 新增 `scripts/apply-image-notes.mjs`：把标注写回 `data/library/images.json`（`name` / `description` / `tags` / `category` / `visual`），并生成 `docs/素材库清单.md` 供 AI 直接读。
- 缩略图与源文件标 `derived`，默认在素材库折叠；分类改为按目录语义（参考图 / 背景 / 人物 / 道具 / UI 元素 / 版式 / 生成素材 / 试单）。
- 素材卡显示画面说明与分类，缩略图改 `object-fit: contain` 避免竖图被截头。
- 图片详情抽屉加「画面说明」分区（关键词 / 适合用途 / 图上文字 / 标注方式）。

明确不做：

- 不重命名磁盘文件，`relPath` 与外部引用保持不动（用户未确认是否要物理改名）。
- 不改动效、组件、版式的实现。
- 场景 / 组合本轮只诊断，不重建。

## 验收标准

1. 素材库默认显示 76 条（原 174 条里 98 条缩略图/源文件折叠），切换开关能看到全部 174 条且标「缩略图 / 源文件」。
2. 列表名称是可读中文（如「主角 · 抱头崩溃」），并显示一句画面说明与分类。
3. 搜索「抱头」能命中「主角 · 抱头崩溃」「主角 · 三视图设定表」（说明文字参与检索）。
4. 图片详情抽屉出现「画面说明」分区，含关键词、适合用途、图上文字。
5. `docs/素材库清单.md` 生成，76 行明细，含名称 / 画面说明 / 关键词 / 用途 / 图上文字 / 尺寸 / 路径。
6. `tsc --noEmit` 与 `vite build` 通过。

## 涉及文件

- `07-Demos/asset-workbench/data/library/image-notes.json`（新增）
- `07-Demos/asset-workbench/data/library/images.json`（脚本回写）
- `07-Demos/asset-workbench/scripts/apply-image-notes.mjs`（新增）
- `07-Demos/asset-workbench/src/components/ImageLibrary.tsx`
- `07-Demos/asset-workbench/src/components/DetailDrawer.tsx`
- `07-Demos/asset-workbench/src/lib/types.ts`
- `07-Demos/asset-workbench/src/style.css`
- `docs/素材库清单.md`（生成）
- `CHANGELOG.md`

## 占用文件

- `src/components/ImageLibrary.tsx`、`src/components/DetailDrawer.tsx`、`src/lib/types.ts`、`src/style.css`、`scripts/apply-image-notes.mjs`

## 风险点

- `images.json` 体积会变大（约 205 KB → 更大），浏览器存储模式下会作为兜底模块加载；dev 下走 `/__wb/library` 不受影响。
- 脚本必须幂等：每轮从 `technical.fileName` 重新推导名称，否则重跑会把标题套娃。
- 竖图（1254×1881）在 170 px 高的缩略框里用 cover 会被截，必须 contain。

## 进度

- [x] 逐张看图（74 张正式素材 + 1 张超宽风景）
- [x] 写标注表并回写索引
- [x] 生成 AI 可读清单
- [x] 素材库列表改造（命名 / 说明 / 分类 / 折叠衍生）
- [x] 详情抽屉画面说明
- [x] 截图与搜索实测
- [x] typecheck / build
- [ ] 归档 + 提交

## 结果

- 标注覆盖：76 条正式素材全部有中文名与画面说明，6 条同图副本自动继承，98 条缩略图/源文件标为衍生。
- 列表默认 76 条（原 174 全量靠一条副标题说明），分类芯片按语义分组，顺序为 参考图 → 背景 → 人物 → 道具 → UI 元素 → 版式 → 生成素材 → 试单。
- 搜索「抱头」命中 3 条，其中「主角 · 三视图设定表」是靠说明文字里的「双手抱头慌张」命中的——说明正文已进入检索。
- 详情抽屉新增「画面说明」，版式图还能看到「图上文字：1800 万 / 曝光量 / …」。

## 场景 / 组合诊断（待用户定方向）

- 现状：`scenes` 记录为空，侧边栏计数 0，所以点击后只有空白表单；功能本身是「组件变体 + 动效参数覆盖」的组合存档，不含任何风格维度。
- 仓库里已有两套风格资产：`01-Design-Systems/macOS-Style`（STYLE.md / TOKENS.json / TOKENS.css / USAGE.md）与 `paper-craft`（同结构），但工作台的场景没有引用它们，因此「我们的风格没放进来」属实。
- 可选方向：A 把风格令牌接进场景（场景 = 风格 + 组件 + 动效 + 参数，可导出页面级样例）；B 场景只保留动效组合、砍掉组件维度；C 暂时下线该入口。
