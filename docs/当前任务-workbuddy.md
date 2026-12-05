# 当前任务-workbuddy：正式验收 5 个动效并合并到 main

> AI署名: workbuddy | 2026-12-05 | 用户正式验收，建立任务文档并登记看板

## 目标

用户确认 5 个叙事型动效正式验收通过。把资产状态从 `internal` 统一改为 `approved`，随后把分支 `agent/workbuddy/five-motion-assets` 合并到 `main` 并推送远端。

## 范围

### 做什么

1. 三处状态同步改为 `approved`：5 份 manifest 的 `status`、总索引 `assets.json` 里 5 个条目的 `status`、5 份动效文档的「状态」行（改为 Approved 并注明 2026-12-05 用户验收）。
2. 同步 `docs/动效可用性台账.md` 的汇总（如该台账记录这 5 条）与 `CHANGELOG.md`、归档文档。
3. `npm run typecheck` + 工作台实测确认状态改动没影响渲染。
4. 提交到 `agent/workbuddy/five-motion-assets` 后，合并到 `main` 并 `git push origin main`；不删除分支（按项目习惯保留）。

### 明确不做

- 不改动效实现、参数、素材与文档正文（只改状态）。
- 不动 `08-Third-Party/` 与全局规则。

## 涉及文件（占用登记）

- `07-Demos/asset-workbench/data/manifests/internal/*.json`（5 份）
- `07-Demos/asset-workbench/data/assets.json`
- `03-Motion-Design/{molecule-fan-reveal,camus-3d-flip,card-keep-reshuffle,content-workflow,comic-editor-demo}.md`
- `docs/动效可用性台账.md`（如需）
- `CHANGELOG.md`、归档文档、`docs/任务看板.md`

## 验收标准

- 5 个资产在三处（manifest / 总索引 / 文档）状态一致为 approved。
- typecheck 通过，工作台 5 张卡仍正常渲染。
- main 分支已包含本次全部提交并推送到 origin。

## 进度

- [x] 用户正式验收，建任务文档
- [ ] 三处状态改 approved
- [ ] typecheck + 工作台实测
- [ ] 提交、合并 main 并推送
- [ ] 归档、清看板
