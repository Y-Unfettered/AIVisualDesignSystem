# 图标使用规范

> AI署名: Codex | 2026-12-01 | 建立项目统一图标约定

## 图标来源

- 项目界面图标统一优先使用 [Lucide](https://lucide.dev/icons/)；图标集以 SVG 提供，采用 ISC 许可，具体许可文本以官方仓库为准。
- 选择最贴近语义的图标，避免用不同图标表达同一含义，也不要用图标替代必要文字。
- Lucide 不包含的品牌标识不得用近似 Lucide 图形冒充；需另行说明来源和使用依据。

本规范的图标资源约定使用 Lucide；下方关于语义清晰、视觉一致、场景适配和光学对齐的原则参考 Apple Human Interface Guidelines（HIG），是项目自行采用的通用设计原则，不代表 Apple 对本项目的认可，也不意味着使用 SF Symbols。

## 视觉约定

- 默认画布为 `24 × 24`，SVG 使用 `viewBox="0 0 24 24"`。
- 默认描边宽度 `2`，`fill="none"`、`stroke="currentColor"`，端点和连接使用圆角。
- 显示尺寸按场景决定，并与相邻文字的大小和视觉重量协调；16、20、24 CSS px 可作为起始档位，不是硬性尺寸。比较时检查图标是否显得过重、过轻或抢过文字。
- 同一组图标保持一致的细节密度、描边重量和视觉风格。需要时可对不同图标做细微尺寸补偿，使它们看起来同样平衡；避免为了几何尺寸相同而牺牲光学一致。
- 图标通常与文字基线、控件中心对齐。对明显不对称或带徽标的图形，可微调位置或留白以实现视觉居中，并在实际尺寸下复查。
- 通过 CSS 控制颜色，优先使用当前文本色或设计 token；确保图标与背景有足够对比。检查不同背景和尺寸下的辨识度，尤其是列表或工具栏中的小图标。
- 线性样式作为默认。只有在所用图标集提供匹配变体且状态语义明确时，才使用填充或其他变体表达选中/强调；确保状态仍有文字、形状或其他非颜色提示，不自行改造 Lucide 路径。

## 使用和无障碍

- 优先使用官方 SVG 源文件或官方组件；静态、无构建预览可内联 SVG。保持路径来自对应 Lucide 图标，不自行改造路径。
- 纯装饰图标设置 `aria-hidden="true"`、`focusable="false"`。
- 图标承载信息时提供可访问名称；独立图标按钮在按钮上设置 `aria-label`，避免重复朗读。
- 图标与文字共同出现时，图标作为装饰处理，由文字提供名称。
- 不依赖颜色单独表达状态；交互控件需有可见焦点和足够点击区域。
- 仅在动画能说明操作反馈、状态变化或进行中进度时使用图标动效；避免持续或装饰性动画造成干扰。遵守 `prefers-reduced-motion`，并检查动画不会模糊图标所表达的动作。

## 参考

- [Lucide 图标设计原则](https://lucide.dev/contribute/icons/design-principles)
- [Lucide 描边宽度说明](https://lucide.dev/guide/lucide/basics/stroke-width)
- [Lucide 官方仓库及许可](https://github.com/lucide-icons/lucide)
- [Apple HIG：Icons](https://developer.apple.com/design/human-interface-guidelines/icons)
- [Apple HIG：SF Symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols)
