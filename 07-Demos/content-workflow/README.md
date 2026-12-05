# 内容工作流（贝塞尔连线）

> AI署名: workbuddy | 2026-12-05 | 建立演示入口与来源说明

- 页面：`index.html`
- 动效规范：`03-Motion-Design/content-workflow.md`
- 打开方式：直接双击 `index.html`；无构建、无外链、无运行时联网。
- 工作台资产 ID：`motion.content-workflow`

## 效果

纵向长画布上的相机缓慢下移，荧光绿胶囊节点之间由贝塞尔曲线逐段描边生长，形成内容流程依次点亮的观感。

## 素材来源与授权

演示由用户提供、原由其他 Agent 制作的 HyperFrames 模板（`content_workflow_hyperframes.html`），按项目自有资产登记。入库时移除了 GSAP CDN 与 Google Fonts 外链，改走内置零依赖引擎与系统 serif 栈。

## 可调项

工作台参数面板可改节点列表（每行「标签 | x | y」，坐标基于 1920×2800 设计稿）、主标题与荧光色。节点数量变化后连线自动按相邻节点生成；内置引擎缓动与 GSAP 版不完全等价，字体为系统 serif 栈。
