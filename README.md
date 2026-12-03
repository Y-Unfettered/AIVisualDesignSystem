# Visual Design System

> AI署名: Codex | 2026-12-01 | 建立跨 Agent 视觉设计知识库入口
> AI署名: WorkBuddy | 2026-12-02 | start.bat 改为启动工作台，补记 Finder 演示资产登记
> AI署名: WorkBuddy | 2026-12-02 | Finder 静态预览升级为参数化组件，更新入口说明

本仓库是供多个 AI Agent 共用的视觉设计与制作资产库。风格规则、可复用组件、动效方式、项目模板、演示和静态资源分别归档，供产品界面与视频制作共同调用。开始前先阅读 `00-Core-Rules/AGENT-GUIDE.md`、`00-Core-Rules/REUSE-GUIDE.md` 和 `00-Core-Rules/MARKDOWN-STYLE.md`。

## 目录
- `00-Core-Rules/`：协作规则、状态机制、视觉 QA
- `01-Design-Systems/`：已建立的风格规范和设计令牌；可运行演示统一在 `07-Demos/`
- `02-Components/`：可复用界面组件与状态约定
- `03-Motion-Design/`：可组合的动作和状态变化模式
- `04-References/`：参考资料归档目录（当前无独立条目）
- `05-Templates/`：项目模板
- `06-Workflows/`：设计工作流，目前含参考图提取流程
- `07-Demos/`：可运行演示索引
- `08-Assets/`：经过授权核实并本地保存的可调用静态资源及索引模板

## 运行
Windows 双击 `start.bat` 会启动并打开统一视觉资产工作台（`http://127.0.0.1:5199`，需 Node.js 22+；首次运行自动安装依赖）。各演示仍可直接打开，按 demo 独立收纳于 `07-Demos/<demo-name>/`；Finder 静态预览已升级为参数化组件「Finder 文件窗口」，收入工作台的组件库，可在开发画廊调参、保存变体并接入场景。

工作台的动效库里另有 28 条网页 UI 动效（文字 / 背景 / 卡片与按钮 / 列表），来自 Aceternity、ReactBits 与 CYBR//UI。每条都有可交互示范、参数、实现路径和中文口令，口令表见 [`03-Motion-Design/ui-motion/README.md`](03-Motion-Design/ui-motion/README.md)；接入方式与许可边界见 [`07-Demos/asset-workbench/AGENT-USAGE.md`](07-Demos/asset-workbench/AGENT-USAGE.md)。

视觉参数为本项目提案，不代表 Apple 官方规范。当前 Finder 风格状态为 Draft，未经视觉验收不得标为 Approved。
