# 面向 Agent 的使用说明

> AI署名: 豆包 | 2026-12-02 | 说明工作台 manifest、变体、素材与场景的 AI 读取方式
> AI署名: WorkBuddy | 2026-12-02 | 补记 demo 演示资产类型与 Finder 演示索引
> AI署名: WorkBuddy | 2026-12-02 | Finder 升级为组件，更新 manifest 索引与注册表约束

本文件是给下游 Agent 的契约说明：如何找到资产、读懂参数、生成可恢复的变体、登记素材，以及哪些事不能做。人读的启动与限制见 [README.md](README.md)。

## 一、入口与索引

| 位置 | 内容 | 用途 |
|---|---|---|
| `data/assets.json` | 资产总索引 | 先读这里拿 `id / type / manifest 路径 / 名称 / 标签 / 许可` |
| `data/manifests/motion/<id>.json` | 25 张第三方动效 | 参数来自第三方 `controls`，实现指向 `08-Third-Party/OverlayStudioFree/effects/` |
| `data/manifests/component/ai-chat-dialog.json` | AI 对话框组件 | 40 个参数、6 个状态、7 步时间线 |
| `data/manifests/component/finder.json` | Finder 文件窗口组件 | `component` 类型、Draft 状态、43 项参数、四步时间线 |
| `data/manifests/internal/<slug>.json` | 28 条 UI 动效（第三批） | 口令见 `03-Motion-Design/ui-motion/README.md`，实现指向 `src/assets/ui-motion/` |
| `data/library/images.json` | 本地图文素材索引 | `relPath` 指向 `08-Assets/personal/` 下的真实文件 |
| `data/variants/<assetId>/*.json` | 命名变体 | 只存与默认值不同的字段 |
| `data/asset-overrides.json` | 人工许可覆盖 | 覆盖 manifest 的 `license / restrictions` 展示，不改第三方 LICENSE |

检索顺序：`data/assets.json` → 对应 manifest →（如是素材）确认 `relPath` 文件存在 → 需要落地样式就读 `src/` 里的实现。读到 `data/asset-overrides.json` 中的条目时，以覆盖值为准，同时保留 `source.project` 与来源链接的第三方归属。

## 二、manifest 关键字段

- `id`：全局唯一，动效为 `motion.<registry id>` 形式，组件为 `component.ai-chat-dialog`，素材为 `image.<slug>`。
- `type`：`component | motion | image | video | audio | scene`。
- `status`：`third-party | internal | draft | approved`。第三方卡固定 `third-party`，不得改成 `approved`。
- `parameters`：`{ version, params[], defaults? }`。`params` 每项含 `key / label / type / default / group / editable`，数值型还有 `min / max / step / unit`，枚举型有 `options`。
- `license`：`status` 取 `self | verified | restricted | unclear`；第三方动效默认 `restricted`，`note` 写明禁止出售与收费交付。作者另行确认授权后，工作台可在 `data/asset-overrides.json` 里覆盖为 `verified` 并写明 `reason`，但不得覆盖成 `self`，也不得删掉第三方来源。
- `restrictions`：直接可读的限制清单，生成对外物料前必须读。
- `knownIssues`：已知缺陷，不要当成实现规范。
- `technical`（仅素材）：`ext / mime / width / height / ratio / bytes / hash / modifiedAt`。

## 三、参数如何改

1. 只能使用 manifest 里声明的 `key`；`editable: false` 的字段不要改。
2. 值的类型必须匹配：`number/range/duration` 用数字并落在 `min–max`；`select` 只能取 `options[].value`；`color` 用 `#rgb` 或 `#rrggbb`；`point` 用 `{ x, y }`；`size` 用 `{ width, height }`；`boolean` 用 `true/false`。
3. 越界或非法值在工作台里只报字段错误、不写回；Agent 生成 JSON 时应先自行校验，避免产生脏变体。
4. 改 `parameters.version` 视为 schema 变更，需要同时说明旧变体里哪些字段已失效；工作台会提示，但不会静默删除原值。

## 四、生成变体

变体是“覆盖层”，不是完整参数快照。只写与默认值不同的字段，便于默认值升级后继续生效。

```json
{
  "id": "dark-support",
  "assetId": "component.ai-chat-dialog",
  "name": "深色客服版",
  "schemaVersion": "0.1.0",
  "createdAt": "2026-12-02T09:00:00.000Z",
  "updatedAt": "2026-12-02T09:00:00.000Z",
  "overrides": {
    "theme": "dark",
    "width": 420,
    "accentColor": "#ff8a3d",
    "replyText": "已查到订单 #A2481。\n\n预计明天 18 点前送达。"
  }
}
```

- 路径必须是 `data/variants/<assetId>/<id>.json`，`id` 只用字母、数字、`-`、`_`。
- `assetId` 必须与 manifest `id` 完全一致。
- 新变体请给新的 `id`；覆盖已有变体时保留原 `createdAt`，更新 `updatedAt`。
- 回复文本用空行分段，工作台会拆成多条回复依次出现。

## 五、素材登记

- 二进制文件必须真实存在于 `08-Assets/personal/` 下，`relPath` 相对该目录，例如 `generated/cover-01.png`。
- 索引条目用 `saveImage` 的同一结构（本质是 `AssetManifest`），`technical` 由扫描或导入自动补齐，不要手填宽高。
- 缺文件时保留条目并标记，界面会显示「文件缺失」；不要自动删除条目或覆盖原文件。
- 同 `hash` 的重复图片只提示，不合并。
- 导入库外文件必须提供绝对路径并复制进库，或通过素材库「选择文件 / 选择文件夹」让浏览器读取后 `POST /__wb/library/upload`（base64，单文件上限 40 MB）；文件夹导入会给每张图带上 `relativeDir` 以保留子目录，分类默认取文件夹名。不要用 `..` 越出素材根，服务端会拒绝越界目标。
- 素材卡片右下角的「编辑元数据」是修改名称、标签、来源、授权、生成工具与备注的入口；技术字段不要手改。

## 六、场景记录（V1）

- 场景保存到 `data/scenes.json`。`componentId` 与可选的 `componentVariant` 决定组件和变体；`motionAssetId` 保存动效卡 ID，`motionId` 保留旧字段兼容，`motionParams` 只保存与默认值不同的覆盖项。
- 场景卡按 `componentVariant` 恢复组件参数、按 `motionParams` 恢复动效参数，并以暂停态静态预览，不自动播放整套流程。
- V1 不保存动作时间线。界面固定提示「当前场景只保存组件/动效组合与参数，暂不包含动作时间线」，不要写成完整流程预览。
- 组件或动效可以留空，场景卡会显示「未选择组件 / 未选择动效」占位；不要为了预览强行补默认资产。
- 变体被删除时场景回退默认参数并提示；动效参数键失效时只回退该字段，不要删除整条场景。

## 七、UI 动效库（点名叫用）

这一批是 28 条网页界面动效，来自 Aceternity / ReactBits / CYBR//UI，统一走“口令 → ID → 参数 schema”的调用方式，不要凭视觉描述重写实现。

1. 读 `03-Motion-Design/ui-motion/README.md` 的口令表，用用户的中文叫法命中 `id`（如“聚光卡片” → `ui-spotlight-card`）。
2. 读 `data/manifests/internal/<去掉 ui- 前缀的 slug>.json` 拿 `parameters.params`：只传与默认值不同的 key，类型与范围必须符合。
3. 需要看实现时读 `src/assets/ui-motion/{text,background,cards,lists}.tsx`，第三方源码在 `08-Third-Party/UI-Motion/`（本地隔离、不进公开仓库、禁止再分发）。
4. 每条文档 `03-Motion-Design/ui-motion/<id>.md` 已写明“什么时候用 / 什么时候别用 / 实现要点 / 无障碍”，落地前先按这三项判断场景是否合适。
5. 舞台约定：动效默认落在深色舞台（`.uim-stage.dark`），第三方 `dark:` 变体跟随舞台容器而不是系统主题；浅色页面接入时需自行补浅色配色。

不能做：

- 不把 `08-Third-Party/UI-Motion/` 的源码复制进公开仓库或对外交付；只能通过 `npm run ui:fetch` 在本地还原。
- 不改第三方源码来“顺手调效果”；需要改行为时在包装层加参数或在 `meta-extra.json` 里补说明。
- 不把 `ui-` 前缀当资产 ID 直接写进场景文件，场景里用 `motion.ui-<slug>`。

## 八、不能做的事

- 不修改 `08-Third-Party/OverlayStudioFree/` 的源码、LICENSE、README。
- 不把第三方卡描述成项目自有资产、不标 Approved、不用于出售或收费交付。
- 不凭 `description` 猜参数；参数只认 manifest。
- 不直接改 `data/library/images.json` 里的技术字段来“修好”缺失文件。
- 不把 `.qa/`、`node_modules/`、`dist/` 当资产引用。
- 不把动效缩略图改回“进入过视口就永久挂载”，也不要在缩略图里创建第二个受控时钟；开发画廊保持唯一受控播放实例。
- 新增组件必须同时登记 `data/manifests/component/*.json` 与 `src/lib/componentRegistry.ts`；只写 manifest 会在画廊回退到 AI 对话框实现。
- `component.finder` 状态为 Draft，不得标 Approved；图标使用 Lucide 内联 SVG，保持原始路径。

## 九、自检

- 起服务：`npm run dev`。健康检查 `GET /__wb/health` 返回 `ok: true` 才说明本地文件模式可用。
- 校验 manifest：`npm run manifests` 会按第三方 registry 重生成 25 份，并打印生成数量。
- 校验类型：`npm run typecheck`。
- 交互回归：`node scripts/qa-flows.mjs`（变体）与 `node scripts/qa-library.mjs`（素材），需要本机 Edge 以 `--remote-debugging-port=9222` 启动。
- 动效与场景回归：`node scripts/qa-round4.mjs`，检查缩略图挂载数、25 张画廊、场景边界和窄屏溢出；脚本只读，不改素材与场景数据。
- 滚动记忆回归：`node scripts/qa-scroll-memory.mjs`，检查进出开发画廊、侧边栏切换视图、浏览器后退和窄屏下的列表滚动恢复；脚本只读。
