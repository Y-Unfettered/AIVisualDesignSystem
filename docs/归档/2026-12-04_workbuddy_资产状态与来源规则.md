# 当前任务 · workbuddy

> AI署名: WorkBuddy | 2026-12-04 | 建立资产状态与来源展示规则调整任务文档

## 零、Agent 与占用

- **Agent**：workbuddy（全文统一用这个名字：文件名、看板、分支、署名四处一致）
- **占用文件（独占区）**：`src/lib/types.ts`、`src/App.tsx`、`src/lib/assets.ts`、`src/components/DetailDrawer.tsx`、`src/components/AssetCard.tsx`、`src/components/Gallery.tsx`、`src/components/ImageLibrary.tsx`、`src/style.css`、`CHANGELOG.md`、`data/manifests/**`、`data/asset-overrides.json`、`docs/PRD-统一视觉资产工作台.md`
- **git 分支**：`agent/workbuddy/status-source-refactor`

## 一、任务名称

调整资产工作台的状态与来源展示规则：移除「第三方受限」与「使用限制」，统一为「项目自有」，并为草稿提供可操作的验收入口。

## 二、需求沟通记录

- 提出时间：2026-12-03 深夜
- 用户原话要点：
  - 动效虽来自 GitHub 开源项目，但不打算出售或付费交付，且多数经过二次调整，不应算「第三方受限」。
  - 去掉「第三方受限」，统一改为「项目自有」；只需展示来源与版本。
  - 去掉「使用限制」。
  - 草稿没有转正入口，希望能在界面上把草稿变成正式资产。
  - 动效库小字写死「25 张第三方动效卡」已过时，应动态计数。
- 建议方案：状态四态改三态（internal / draft / approved）；许可展示改为来源与版本；草稿通过详情抽屉的「资产标记」入口改状态；动效小字动态计数。
- 用户确认：☑ 已确认（2026-12-03，"可以，那就这样，先去做"）

## 三、目标

- 工作台中不再出现「第三方受限」「使用限制」字样。
- 56 张动效全部显示「项目自有」，详情只展示来源项目、版本与链接。
- 草稿资产可在界面上改为「项目自有」或「已验收」，并持久化。
- 动效库说明文字随实际动效数量动态更新。

## 四、范围

**做什么：**

- 修改状态模型与筛选选项，移除 `third-party` 状态值。
- 批量更新 25 份 OverlayStudioFree manifest 与 29 份 UI 动效 manifest 的状态与来源字段。
- 改造 `gen-manifests.mjs` 的硬编码状态与限制清单，避免重跑回退。
- 改造详情抽屉「调整许可标记」→「资产标记」，加入状态选择与来源版本编辑；去掉许可与使用限制展示。
- 卡片与列表移除许可 chip，保留状态 chip。
- 清理 `asset-overrides.json` 的 25 条历史许可覆盖。
- 更新工作台 README、AGENT-USAGE、07-Demos/README、PRD 与 CHANGELOG。
- 跑 typecheck / build 并实际打开页面检查。

**明确不做什么：**

- 不改 `AGENTS.md` 全局第三方资源规则（用户确认只改工作台层，全局规则保留作兜底）。
- 不改 `08-Third-Party/` 下的源码与 LICENSE 原文。
- 不改 `08-Third-Party/UI-Motion/` 的 gitignore 策略与 `ui:fetch` 脚本。
- 不改归档文档（历史记录保留原样）。
- 不删除任何动效资产或改动其参数、视觉。

## 五、验收标准

- [x] `STATUS_LABEL` 与筛选器不再包含 `third-party`；全仓代码与数据无「第三方受限」「使用限制」展示字样。
- [x] 56 张动效状态均为 `internal`，详情显示来源项目/版本。
- [x] 草稿可在详情抽屉改为「项目自有」或「已验收」，刷新后保持。
- [x] 动效库小字显示的张数与实际动效数一致，去掉「隔离」「独立登记」表述。
- [x] `npm run typecheck`、`npm run build` 通过。
- [x] 浏览器实际检查：全部资产、动效库、详情抽屉、素材库均无异常，无控制台错误。
- [x] `CHANGELOG.md` 记录本次用户可见变更，任务文档与看板归档。

## 六、涉及文件 / 模块

| 文件 | 改动类型 | 说明 |
|---|---|---|
| `src/lib/types.ts` | 修改 | 状态枚举、标签映射、移除许可标签 |
| `src/App.tsx` | 修改 | 筛选选项、动效库动态小字 |
| `src/lib/assets.ts` | 修改 | 覆盖支持 status 字段 |
| `src/components/DetailDrawer.tsx` | 修改 | 来源与版本展示、资产标记弹窗 |
| `src/components/AssetCard.tsx` | 修改 | 移除许可 chip |
| `src/components/Gallery.tsx` | 修改 | 状态 chip 兼容 |
| `src/components/ImageLibrary.tsx` | 修改 | 编辑元数据加状态选择 |
| `src/style.css` | 修改 | 清理第三方/许可相关样式 |
| `scripts/gen-manifests.mjs` | 修改 | 状态、来源、动态数量 |
| `data/manifests/**/*.json` | 批量修改 | 25 + 29 份状态与来源字段 |
| `data/asset-overrides.json` | 修改 | 清空历史许可覆盖 |
| `README.md`、`AGENT-USAGE.md`、`07-Demos/README.md`、`docs/PRD-统一视觉资产工作台.md`、`CHANGELOG.md` | 修改 | 规则同步与变更记录 |

## 七、风险点 / 待决策

- **会不会和别人撞**：豆包任务（`docs/当前任务-豆包.md`）已合并完成但因故未归档，其占用表含 `CHANGELOG.md`；本次用户已明确确认方案包含改 CHANGELOG，按用户授权处理，并在看板登记自己的占用，提交时只包含本任务路径。
- 29 张 UI 动效的源许可为 React Bits（MIT + Commons Clause）与 Aceternity License，原文含「禁止再分发源文件」；按用户意愿，工作台展示层改为来源登记与项目自有，不展示限制，但不改第三方 LICENSE 原文。
- `gen-manifests.mjs` 只在 `npm run manifests` / `build` 时重生成 25 份 OverlayStudioFree manifest；29 份 UI 动效 manifest 由另一脚本或人工维护，需确认不会被回退。

## 八、进度勾选表

- [x] 第 1 步 沟通确认
- [x] 第 2 步 编写本任务文档 + 看板登记
- [x] 第 3 步 开发
- [x] 第 4 步 打包 + 给出测试清单
- [x] 第 5 步 用户测试反馈
- [x] 第 6 步 归档（改名 + 清看板 + 分支提交）

## 九、测试清单（打包后填写，给用户）

| # | 测试点 | 预期 | 实际 | 结果 |
|---|---|---|---|---|
| 1 | 全部资产页状态筛选 | 无「第三方受限」选项 | 选项为 全部/项目自有/草稿/已验收 | ✅ |
| 2 | 动效库小字 | 显示实际张数（56） | 「56 张动效可播放、调参与保存变体；来源与版本随卡片登记。」 | ✅ |
| 3 | 动效详情 | 状态「项目自有」，只显示来源与版本 | 有「来源与版本」「资产标记」，无「使用限制」 | ✅ |
| 4 | 草稿资产改状态 | 可改「项目自有」/「已验收」，刷新保持 | 图片改 internal 写入 `images.json`；动效改 approved 写入 `asset-overrides.json`，测试后已还原 | ✅ |
| 5 | 页面视觉与控制台 | 无溢出、无错误 | 四个页面控制台零报错；重复卡片与重复 key 警告已消除 | ✅ |

### 实施中发现的额外问题

- **重复 manifest**：`data/manifests/internal/` 下 `keyboard.json` 与 `ui-keyboard.json`、`shiny-text.json` 与 `ui-shiny-text.json` 各自 ID 相同，画廊把「机械键盘」「流光文字」各渲染两遍（58 张卡）并触发 React 重复 key 警告。已按字段合并（保留更完整的描述、标签、来源与「经验」字段）后删除多余副本，索引从 59 条降到 57 条（56 动效 + 1 组件），卡片 56 张无重复。
- **`component/finder.json` 未进索引**：`gen-manifests.mjs` 只把 `ai-chat-dialog.json` 写入索引，finder 虽然在运行时能加载（组件库显示 2），索引里没有它。属既有行为，本次未改，留待后续确认。

## 十、用户反馈 / 追加轮次

- **2026-12-04 01:06**：用户实测后反馈「好，OK，我看了基本上没什么问题」，无需返工，直接进入归档。

## 十一、当前状态一句话

已归档。状态三态、来源登记、草稿转正入口、动态计数全部上线并验收通过；顺带清理了两组重复 manifest。

## 十二、归档结果

- **最终做法**：`types.ts` 移除 `third-party`；详情抽屉「调整许可标记」改为「资产标记」（状态 + 来源项目/版本/链接）；图片状态写 `data/library/images.json`，其他资产写 `data/asset-overrides.json`（`applyAssetOverride` 与 `server/localFiles.ts` 均支持 `status`）；卡片、筛选、侧栏移除许可维度；两个生成脚本输出 `internal` 且不写 restrictions，重跑不回退；动效库小字改用 `EFFECT_COUNT` 动态计数。
- **顺带修复**：`data/manifests/internal/` 下 `keyboard.json`/`ui-keyboard.json`、`shiny-text.json`/`ui-shiny-text.json` 两组同 ID 重复，删副本留单份后资产索引 59 → 57 条（56 动效 + 1 组件），重复卡片与 React 重复 key 警告消失。
- **遗留问题**：`data/manifests/component/finder.json` 运行时可见但未写入 `data/assets.json`（`gen-manifests.mjs` 只索引 `ai-chat-dialog.json`），属既有行为，未改。
- **给下一个 Agent 的提示**：动效来源默认登记在 manifest 的 `source` 字段，不要再引入「许可状态/使用限制」展示层；改状态走 `asset-overrides.json`，不要直接改 manifest（`npm run manifests` 会重写 25 份 OverlayStudioFree manifest）。验收脚本 `scripts/qa-status-source.mjs` 可在 dev 服务 + 9222 调试端口下直接跑。
