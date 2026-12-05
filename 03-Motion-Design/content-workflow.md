# 内容工作流（贝塞尔连线）

> AI署名: workbuddy | 2026-12-05 | 入库来自用户提供的 HyperFrames 模板，补齐参数与来源记录

## 状态与来源

- 状态：internal（项目自有，2026-12-05 入库；未经用户逐项复核观感，不标 Approved）
- 版本：0.1.0
- 日期：2026-12-05
- 来源：用户提供，原由其他 Agent 制作的 HyperFrames 动效模板（`content_workflow_hyperframes.html`）。按项目自有资产登记。
- 授权边界：入库时移除 GSAP CDN 与 Google Fonts 外链，改走内置零依赖引擎与系统 serif 栈，无外部图片素材。
- 演示：`07-Demos/content-workflow/index.html`
- 工作台资产 ID：`motion.content-workflow`

## 观察与推断

### 观察到的画面

- 近黑底、右下角柔和荧光绿环境光晕，顶部一行斜体衬线大标题「CONTENT WORKFLOW」。
- 纵向超长画布上分布八个荧光绿内发光胶囊节点，相邻节点之间由三次贝塞尔 S 型曲线连接。
- 相机沿画布缓慢下移，连线随镜头推进逐段从左端描边生长到末端。

### 设计推断

- 「无限向下」的观感来自一块 1920×2800 的长画布在 1920×1080 视口里被相机上移（world 的 translateY 从 0 到 -1720），不是节点自己移动。
- 连线生长用 `strokeDasharray / strokeDashoffset` 从全长收到 0，相邻节点错峰 0.78s 开始，形成逐段点亮的节奏。
- 节点是 DOM 元素、连线是 SVG，两者叠在同一坐标系里；因此节点坐标变化时必须重建两者才能对齐。

## 结构与参数

1920×1080 视口 + 1920×2800 设计稿画布，时间轴 t ∈ [0, 7.5]。

| 参数 | 默认值 | 调整说明 |
| --- | --- | --- |
| 总时长 | 7.5s | 相机 0.3–6.7s；连线从第 0.55s 起每 0.78s 错峰，各 0.72s 描完 |
| 节点列表 | 8 个（Aroll…输出） | 每行「标签 \| x \| y」，坐标基于 1920×2800；至少 2 个 |
| 主标题 | CONTENT WORKFLOW | 斜体衬线 |
| 荧光色 | #76e000 | 连线与胶囊边框 |
| 相机终点 | y = -1720 | 固定值，不随参数改动 |

## 实现要点

- `rebuildWorld(nodes)` 同时重建胶囊 DOM 与 SVG 连线，并把新的 `{ el, length, start, dur }` 写回 `paths`；渲染引擎读的是 `paths` 变量引用，所以重建后按当前时间重绘即可接续，不用重建时间轴。
- 节点坐标缺省时按默认布局（x 两列交替、y 递增 300px）填充，避免空坐标导致节点重叠。
- 原模板优先用 GSAP，入库版移除了 CDN，走内置零依赖缓动引擎；`easeInOutSine` 驱动相机、`easeInOutQuad` 驱动连线，与 GSAP 版不完全等价。
- 字体从 Google Fonts 改为系统 serif 栈，离线可用，字形与原版有差异。
- `prefers-reduced-motion: reduce` 下不自动播放。
- 工作台经 `TimelineDemoStage` 用 iframe + postMessage 遥控。

## 适用场景与边界

适合流程说明、内容生产链路、步骤导览；节点换成自有流程后可作为通用纵向流程模板。节点文字建议 2–6 个字，过长会撑破胶囊。相机终点固定，节点纵向跨度变化大时末端可能不在画面中心。

## 工作台实现

- manifest：`07-Demos/asset-workbench/data/manifests/internal/content-workflow.json`
- 宿主：`src/assets/timeline-demos/TimelineDemoStage.tsx`，注册在 `src/lib/motion.ts`
- 可调参数 3 项：节点列表、主标题、荧光色

## 演进记录

- 0.1.0（2026-12-05）：首版入库。移除 GSAP CDN 与字体外链，新增节点/标题/荧光色参数与 postMessage 收参接口。
