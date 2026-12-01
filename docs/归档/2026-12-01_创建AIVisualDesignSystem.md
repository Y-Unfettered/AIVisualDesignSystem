# 当前任务：创建 AI Visual Design System

## 目标
在本项目中创建轻量、可运行、可被不同 AI Agent 读取与执行的视觉设计知识库，并提供 macOS Finder 风格示范系统与组件预览。

## 范围
### 做什么
- 建立根目录 AGENTS.md、README.md、CHANGELOG.md 和约定的核心规则、设计系统、组件、动效、参考资料、模板、工作流、演示目录。
- 建立可执行的 AI Agent 使用规则、版本状态机制、参考图提取流程和视觉 QA 标准。
- 完成 macOS Finder 风格设计系统：STYLE、TOKENS.css、TOKENS.json、COMPONENTS、MOTION、USAGE、preview.html。
- 提供组件展示页面与 Windows 本地启动脚本。
- 以纯 HTML/CSS/JavaScript/Markdown/JSON 为主，检查并避免覆盖已有文件。
- 启动本地预览并尽可能进行实际视觉检查；如环境不支持则如实记录。

### 明确不做
- 不引入数据库、后端服务或大型前端框架。
- 不逐像素复制 Apple 原生界面，也不宣称未经验证的参数为 Apple 官方规范。
- 不将未经视觉验收的设计系统标为 Approved。
- 不擅自覆盖任何现存用户文件。

## 验收标准
- 需求列出的核心目录与文档齐全，空分类目录有 README 保留。
- Agent 入口规则能指导读取规范、复用组件、遵守令牌、检查实际视觉效果及保护全局规范。
- 每套风格有状态、版本、日期、来源、验收状态和已知问题记录。
- Finder 示例使用设计令牌，页面布局完整并展示需求中的关键组件。
- 启动方式适用于 Windows，且文档间参数与状态规则一致。
- 预览已启动并检查；报告检查范围及无法检查的限制。

## 涉及文件
- 根目录：AGENTS.md、README.md、CHANGELOG.md、start.bat
- docs/当前任务.md（本文件，完成后按全局规则归档）
- 00-Core-Rules/**
- 01-Design-Systems/macOS-Style/**
- 01-Design-Systems/{Financial-Editorial,Apple-Presentation,Cinematic-Documentary}/README.md
- 02-Components/**、03-Motion-Design/**、04-References/**、05-Templates/**、06-Workflows/**、07-Demos/**

## 风险点
- 本仓库当前未发现现有文件或任务模板；因此本任务文档按全局规则直接建立。
- 本地浏览器/截图能力可能受运行环境限制；若无法视觉检查，会明确标注，且不虚报验收通过。
- 视觉参数是本项目的示范提案，不代表 Apple 官方参数。

## 进度
- [x] 检查项目现状与任务模板
- [x] 编写任务文档，提交用户审阅
- [x] 用户审阅通过
- [x] 创建项目框架与 Agent 核心规则
- [x] 完成 macOS 风格规范、令牌与组件展示
- [x] 完成工作流、模板与示例资料
- [ ] 启动预览并进行视觉检查
- [ ] 汇报产物与重点验收项
- [ ] 用户反馈后归档任务文档


## 验收记录
- 用户反馈：目前看没什么问题（2026-12-01）。
- 自动检查：TOKENS.json 可解析；预览 HTML 文档边界和 TOKENS.css 存在。
- 浏览器截图级检查：未完成；按用户反馈接受首版，系统仍标记 Draft。

## 收尾
- 本地提交：8da655e。
- 远端推送：待重试。

