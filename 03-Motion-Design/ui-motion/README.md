# UI 动效库

> AI署名: 豆包 | 2026-12-03 | 建立网页 UI 动效条目、口令表与 AI 调用契约
> AI署名: WorkBuddy | 2026-12-04 | 新增卡片堆叠交换口令行，React Bits 计数 14 → 15

这里收录网页界面里可复用的动效：文字、背景、卡片与按钮、列表与终端。每条同时有可交互示范、可调参数、可复制代码和一句能叫得应的口令。

## 怎么用（人）

1. 打开工作台（`start.bat`）→ 动效库 → 筛「UI 动效」。
2. 点卡片进开发画廊，右侧改参数，满意后「保存变体」。
3. 要把效果用到真实页面时，把条目里的 ID 和参数告诉 AI，例如：“用 `ui-spotlight-card`，光斑 #ff8a3d，强度 0.8”。

## 怎么用（AI）

1. 先读 `index.json`，按 `aliases` / `name` / `category` 命中条目。
2. 再读 `07-Demos/asset-workbench/data/manifests/internal/<slug>.json` 拿参数 schema 与默认值。
3. 条目带 `经验` 字段时先读它：记录实测踩坑、原因与正确做法，别凭源码字面推断。
4. 组件源码在 `08-Third-Party/UI-Motion/`（本地隔离，不进公开仓库）；包装与参数映射在 `07-Demos/asset-workbench/src/assets/ui-motion/`。
5. 只改 manifest 声明过的 key；不要凭描述猜参数。

## 口令表

| 中文名 | 英文名 | ID | 类别 | 常见叫法 | 触发 |
|---|---|---|---|---|---|
| 流光文字 | Shiny Text | `ui-shiny-text` | 文字 | 流光字 / 扫光文字 / 金属扫光 | 自动循环，悬停可暂停 |
| 逐字上浮 | Split Text | `ui-split-text` | 文字 | 逐字上浮 / 文字上浮 / split text | 进入视口或重播时播放一次 |
| 模糊聚焦 | Blur Text | `ui-blur-text` | 文字 | 模糊聚焦 / 对焦文字 / blur text | 进入视口或重播时播放一次 |
| 词轮换 | Rotating Text | `ui-rotating-text` | 文字 | 词轮换 / 轮播词 / rotating text | 自动循环 |
| 解码文字 | Decrypted Text | `ui-decrypted-text` | 文字 | 解码文字 / 乱码落定 / 黑客文字 | 进入视口播放一次，悬停可再次触发 |
| 故障标题 | Glitch Heading | `ui-glitch-heading` | 文字 | 故障标题 / 故障字 / glitch heading | 每 3.2 秒一次短促爆发 |
| 词翻转 | Flip Words | `ui-flip-words` | 文字 | 词翻转 / 翻转词 / flip words | 自动循环 |
| 逐词淡入 | Text Generate | `ui-text-generate` | 文字 | 逐词淡入 / 文字生成 / text generate | 进入视口播放一次 |
| 终端打字 | Typewriter Terminal | `ui-typewriter-terminal` | 文字 | 终端打字 / 命令行打字 / terminal | 进入视口播放一次 |
| 机械键盘 | Keyboard | `ui-keyboard` | 交互 | 键盘 / 按键键盘 / 键帽 | 点击键帽或按实体键盘，按下与抬起各触发一次 |
| 极光背景 | Aurora Background | `ui-aurora` | 背景 | 极光 / 极光背景 / aurora | 自动循环 |
| 顶部聚光 | Spotlight | `ui-spotlight` | 背景 | 顶部聚光 / 聚光灯 / spotlight | 进场播放一次（约 2 秒） |
| 光束 | Background Beams | `ui-beams` | 背景 | 光束 / 背景光束 / beams | 进场逐条描画一次 |
| 流星 | Meteors | `ui-meteors` | 背景 | 流星 / 流星雨 / meteors | 循环 |
| 呼吸点阵 | Dot Grid | `ui-dot-grid` | 背景 | 点阵 / 呼吸点阵 / dot grid | 指针交互 + 点击冲击 |
| 数据雨 | Data Rain | `ui-data-rain` | 背景 | 数据雨 / 字符雨 / matrix | 循环 |
| 聚光卡片 | Spotlight Card | `ui-spotlight-card` | 卡片与按钮 | 聚光卡片 / 鼠标光斑卡片 / spotlight card | 指针悬停跟随 |
| 星轨描边 | Star Border | `ui-star-border` | 卡片与按钮 | 星轨描边 / 星点边框 / star border | 自动循环 + 悬停增亮 |
| 光泽掠过 | Glare Hover | `ui-glare-hover` | 卡片与按钮 | 光泽掠过 / 扫光卡片 / glare hover | 悬停触发一次 |
| 磁吸按钮 | Magnet | `ui-magnet` | 卡片与按钮 | 磁吸按钮 / 磁铁按钮 / magnet | 指针进入吸附范围 |
| 流光描边 | Moving Border | `ui-moving-border` | 卡片与按钮 | 流光描边 / 流动边框 / moving border | 自动循环 |
| 3D 倾斜卡片 | 3D Card | `ui-tilt-card` | 卡片与按钮 | 3D 倾斜卡片 / 倾斜卡片 / 3d card | 指针悬停 |
| 卡片堆叠交换 | Card Swap | `ui-card-swap` | 卡片与按钮 | 卡片堆叠 / 卡片交换 / 飞卡 | 自动定时交换；可拖拽最上层飞出，或用方向键切换 |
| 悬停卡片组 | Card Hover Effect | `ui-card-hover-group` | 卡片与按钮 | 悬停卡片组 / 卡片网格高亮 / card hover | 指针悬停 |
| 硬偏移按钮 | Hard Offset Button | `ui-hard-offset-button` | 卡片与按钮 | 硬偏移按钮 / 实心阴影按钮 / hard offset | 悬停 / 按下 |
| 无限卡片 | Infinite Moving Cards | `ui-infinite-cards` | 列表 | 无限卡片 / 卡片循环 / infinite cards | 循环 |
| 无缝跑马灯 | Logo Loop | `ui-logo-loop` | 列表 | 无缝跑马灯 / logo 墙 / logo loop | 循环 |
| 列表逐条进入 | Animated List | `ui-animated-list` | 列表 | 列表逐条进入 / 列表弹入 / animated list | 进场 + 悬停 / 方向键 |
| Dock 放大 | Dock | `ui-dock` | 列表 | dock / 底部 dock / 图标放大 | 指针靠近 |
| 滚动条 | Ticker Marquee | `ui-ticker-marquee` | 列表 | 滚动条 / 跑马灯 / ticker | 循环，悬停暂停 |

## 来源与许可

| 站点 | 收了几条 | 许可 | 源码能否随仓库分发 |
|---|---|---|---|
| Aceternity UI | 9 | 禁止再分发源文件 | 否，本地 `npm run ui:fetch` 还原 |
| React Bits | 15 | MIT + Commons Clause | 否，组件本身不得再分发 |
| CYBR//UI | 5 | MIT | 可 |
| shadcn.io | 0（首批） | 账号 token 分发 | 否 |

shadcn.io 的 Terminal 只对登录账号开放 registry 端点，公开地址返回 404，所以首批用 CYBR//UI 的 `ui-typewriter-terminal` 补位；拿到 token 后按“新增一条”的流程补第二批，不要用近似实现冒充原组件。

## 目录约定

- 每条一页：`<id>.md`，含视觉说明、适用/不适用、参数表、实现要点、给 AI 的说法、无障碍。
- 可复制实现：第三方源码 + 包装层；文档不复制源码，只指向路径。
- 第三方许可见 `08-Third-Party/UI-Motion/README.md` 与各 manifest 的 `license`。

## 新增一条

1. 在 `catalog.json` 加来源与 registry 名，跑 `npm run ui:fetch`。
2. 在 `effects-data.ts` 加默认值与控件，在 `text/background/cards/lists.tsx` 加包装组件。
3. 在 `meta.json` 补别名、适用/不适用、实现要点。
4. 跑 `npm run ui:docs` 生成 manifest 与文档，再跑 `npm run manifests` 更新总索引。
