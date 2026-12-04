# 使用说明

> AI署名: Codex | 2026-12-01 | 编写 Finder 风格使用边界
> AI署名: doubao | 2026-12-04 | 补令牌同步口径、字体许可与风格库入口

先读取 `STYLE.md`、`TOKENS.css`、[Finder 组件说明](../../02-Components/macos-finder-components.md)、[Finder 动效说明](../../03-Motion-Design/macos-finder-motion.md) 与[图标规范](../../00-Core-Rules/ICON-STYLE.md)。图标优先使用 Lucide。可复用风格规则，不复制 Apple 商标或暗示官方关系。调整令牌时同步更新 JSON，并在 `07-Demos/` 的演示中检查。状态保持 Draft，直到完成视觉 QA。

## 在风格库里使用

视觉资产工作台侧栏「风格库」会读本目录的 `TOKENS.json`（由 `npm run styles` 归一成 `data/library/styles.json`）。卡片上的「复制网页 Prompt / 复制视频 Prompt / 复制 CSS 变量」直接由这份 JSON 生成，所以**改令牌只改 JSON**，再跑一次 `npm run styles`。

## 字体与许可

- 字族全部是系统字体或 SIL OFL 1.1 开源字族，只声明字族名，不打包任何字体文件。
- 不得替换成来源不明的「好看字体」或只授权个人使用的字体；确需固定字形时，按 `AGENTS.md`「第三方资源与本地资产」登记许可文本、版本、来源与本地路径。
- 图标沿用 Lucide（ISC），不引入图标字体。

## 边界

- 只取桌面文件管理界面的层级与节奏，不复刻 Apple 的图标、动效曲线数值与品牌资产。
- 浮层级阴影是派生值，需要严格还原时以窗口级阴影为准。
