# Overlay Studio Free 动效卡

> AI署名: Codex | 2026-12-02 | 登记第三方动效源码与授权边界

## 资源状态

- 状态：第三方源码镜像（未验收为本项目可运行组件）
- 来源项目： [jeszhou/overlay-studio](https://github.com/jeszhou/overlay-studio)
- 来源版本：用户提供的 `C:\Users\lemon\Downloads\OverlayStudioFree` 本地副本；README 标识免费版。未获取 Git commit/tag 信息。
- 来源子目录：`motion-playground/src/effects/`
- 收录日期：2026-12-02
- 卡片数量：24（按来源 `registry.ts` 的 `EffectDef` 导出核对）
- 导入路径：`effects/`
- 许可文件：[`LICENSE`](LICENSE)、[`LICENSE-EN`](LICENSE-EN)
- 授权状态：用户表示已向作者确认可以使用；确认记录暂在本任务对话中，建议将作者回复另存以便审计。

## 卡片清单

| ID | 名称 | 来源文件 |
|---|---|---|
| quote-lockup | QuoteLockup | `effects/QuoteLockup.tsx` |
| blur-text | BlurText | `effects/hud/BlurText.tsx` |
| chapter-bar | ChapterBar | `effects/hud/ChapterBar.tsx` |
| caption-track | CaptionTrack | `effects/hud/CaptionTrack.tsx` |
| checklist | Checklist | `effects/hud/Checklist.tsx` |
| entity-chips | EntityChips | `effects/hud/EntityChips.tsx` |
| growth-curve | GrowthCurve | `effects/hud/GrowthCurve.tsx` |
| focus-card | FocusCard | `effects/hud/FocusCard.tsx` |
| odometer | Odometer | `effects/hud/Odometer.tsx` |
| versus-card | VersusCard | `effects/hud/VersusCard.tsx` |
| terminal-3d | Terminal3D | `effects/hud/Terminal3D.tsx` |
| punch-pill | PunchPill | `effects/hud/PunchPill.tsx` |
| step-timeline | StepTimeline | `effects/hud/StepTimeline.tsx` |
| stat-proof | StatProof | `effects/hud/StatProof.tsx` |
| type-shift | TypeShift | `effects/hud/TypeShift.tsx` |
| ui-callout | UICallout | `effects/hud/UICallout.tsx` |
| term-card | TermCard | `effects/hud/TermCard.tsx` |
| donut-split | DonutSplit | `effects/hud/narrative/DonutSplit.tsx` |
| ring-metric | RingMetric | `effects/hud/RingMetric.tsx` |
| growth-bars | GrowthBars | `effects/hud/narrative/GrowthBars.tsx` |
| radar-profile | RadarProfile | `effects/hud/narrative/RadarProfile.tsx` |
| waffle-fill | WaffleFill | `effects/hud/narrative/WaffleFill.tsx` |
| rank-bars | RankBars | `effects/hud/RankBars.tsx` |
| waterfall-bridge | WaterfallBridge | `effects/hud/narrative/WaterfallBridge.tsx` |

## 授权与限制

随附许可证称该项目为 source available，并非 OSI 开源许可。许可证允许免费使用和为自己修改，允许免费转发原始副本但须保留协议及版权声明；禁止出售软件或修改版，禁止将其作为付费产品/服务交付，禁止搭建基于该软件的同类对外服务（包括不收费的服务），且未授予再授权或转让权。用户称已向作者确认可使用；若本项目要公开分发、收费交付或作为对外服务提供，应保存作者的明确授权证据并核对其覆盖范围。

许可证明确字体与音效需分别确认授权。此次未复制字体、音效或项目外部静态资源。效果源码引用 React；仓库的 `package.json.source-reference` 仅供核对来源依赖，不是本目录独立可运行项目的依赖安装清单。

## 使用方式与限制

此目录是隔离保存的第三方源码，不接入项目自有组件索引，也不表示已经通过页面验收。使用或改造前须保留来源版权与许可，遵守本文件限制。该源码基于 React/Overlay Studio 的类型及时间轴 API，当前设计系统没有同等运行宿主，需先适配并单独做预览验收后才能标为可调用资产。
