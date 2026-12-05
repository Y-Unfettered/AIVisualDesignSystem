# 当前任务-workbuddy：修复 5 个叙事演示在工作台的舞台尺寸不匹配

> AI署名: workbuddy | 2026-12-05 | 用户验收反馈后建返工任务文档

## 目标

修复用户验收发现的显示缺陷：扇形卡、加缪翻牌等演示在画廊预览里只占舞台左上角一小块，右侧和下方大片黑边。改完重新截图给用户验收。

## 范围

### 做什么

1. 前 3 个 1280×720 演示（`molecule-fan-reveal`、`camus-3d-flip`、`card-keep-reshuffle`）在 `?embed=1` 时让内部画布以 1920 为基准等比放大 1.5 倍铺满 iframe，保持 16:9 不变形。
2. `TimelineDemoStage` 的 iframe 尺寸统一为 1920×1080（与工作台舞台一致），前 3 个不再用 1280×720 的宿主尺寸。
3. 重新用无头浏览器截图核对 5 张卡：内容铺满黑色舞台、无变形、参数联动与控制台仍正常。
4. 更新归档文档记录本次返工，追加 CHANGELOG 条目。

### 明确不做

- 不改 5 个演示的核心时间轴与内容参数（只改舞台适配 CSS 与宿主尺寸）。
- 不动 `08-Third-Party/`，不动全局规则与既有资产条目。

## 验收标准

- 画廊里 5 张卡的画面都铺满舞台，不再有大片黑边；16:9 不变形。
- 参数面板改动仍实时生效，控制台零报错；typecheck 通过。

## 涉及文件（占用登记）

- `07-Demos/asset-workbench/src/assets/timeline-demos/TimelineDemoStage.tsx`
- `03-Motion-Design/{molecule-fan-reveal,camus-3d-flip,card-keep-reshuffle}.md`（补舞台适配说明）
- `docs/归档/2026-12-05_workbuddy_五个叙事型网页动效入库.md`（返工记录）
- `CHANGELOG.md`
- 前 3 个演示的 `index.html`（embed 模式样式）

## 风险点

- 等比放大要作用在缩放层而不是外层舞台，否则会双重缩放。
- 演示自带的控制条在 embed 模式下已隐藏，放大后不要让它重新露出。
- 漫画演示是 1920 基准，不受影响，但要复查确认没有回归。

## 进度

- [x] 用户验收反馈，建任务文档
- [x] 修 iframe 宿主尺寸与前 3 个演示的 embed 放大
- [x] typecheck + 重新截图核对 5 张卡（填充率 5/5 为 1.0，参数联动回归 4/4 通过）
- [x] 更新归档文档与 CHANGELOG，提交

## 实测记录（返工）
- 5 个演示在 1920×1080 iframe 里 shell 尺寸均为 1920×1080，填充率 fillW/fillH = 1.0，控制台零报错。
- 截图：`07-Demos/asset-workbench/.qa/workbench-fill-motion.*.png` 5 张；扇形卡与加缪翻牌目视铺满、比例正常。
- 放大后参数联动回归 4/4 通过（标题、正面英文、牌面标签、主标题）。
- 修法：宿主 iframe 固定 1920×1080，移除分演示尺寸参数；前 3 个 1280×720 演示在 embed 模式下去掉 body padding/gap、stage-shell 去掉 max-width 并 width 100%，靠原有 `resizeStage()` 按 clientWidth/1280 等比放大 1.5 倍。

### 正式验收

- 用户正式验收通过（2026-12-05 23:28），状态改 approved，分支合入 main。
