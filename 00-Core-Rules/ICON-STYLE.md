# 图标使用规范

> AI署名: Codex | 2026-12-01 | 建立项目统一图标约定

## 图标来源

- 项目界面图标统一优先使用 [Lucide](https://lucide.dev/icons/)；图标集以 SVG 提供，采用 ISC 许可，具体许可文本以官方仓库为准。
- 选择最贴近语义的图标，避免用不同图标表达同一含义，也不要用图标替代必要文字。
- Lucide 不包含的品牌标识不得用近似 Lucide 图形冒充；需另行说明来源和使用依据。

## 视觉约定

- 默认画布为 `24 × 24`，SVG 使用 `viewBox="0 0 24 24"`。
- 默认描边宽度 `2`，`fill="none"`、`stroke="currentColor"`，端点和连接使用圆角。
- 通过 CSS 控制尺寸与颜色，优先使用当前文本色或设计 token；同一控件组保持尺寸一致。常用尺寸为 16、20、24 CSS px。
- 需要填充形态时只用于有明确语义的状态，不随意混搭线性与填充风格。

## 使用和无障碍

- 优先使用官方 SVG 源文件或官方组件；静态、无构建预览可内联 SVG。保持路径来自对应 Lucide 图标，不自行改造路径。
- 纯装饰图标设置 `aria-hidden="true"`、`focusable="false"`。
- 图标承载信息时提供可访问名称；独立图标按钮在按钮上设置 `aria-label`，避免重复朗读。
- 图标与文字共同出现时，图标作为装饰处理，由文字提供名称。
- 不依赖颜色单独表达状态；交互控件需有可见焦点和足够点击区域。

## 参考

- [Lucide 图标设计原则](https://lucide.dev/contribute/icons/design-principles)
- [Lucide 描边宽度说明](https://lucide.dev/guide/lucide/basics/stroke-width)
- [Lucide 官方仓库及许可](https://github.com/lucide-icons/lucide)
