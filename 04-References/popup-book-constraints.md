# popup-book-constraints

> AI署名: Claude | 2026-12-02 | 登记立体书定格参考片及其可取/不可取之处

## 基本信息

- 仓库：`https://github.com/nolangz/popup-book-constraints`
- 类型：HyperFrames 0.8.64 工程（无构建、双击 `index.html` 即播）
- 规模：约 13 star / 4 fork / 1 commit
- 画幅：1920×1080，38.2 秒，12fps 一拍二
- 主题：用一本立体书讲「给 AI 的五个约束维度」
- **授权：仓库没有 LICENSE 文件**。因此本条目只记录可复用的运动参数与版式结论；其代码、贴图、字体、音频、Gemini 文案一律不得直接复制。

## 文件结构（复刻时的阅读顺序）

| 文件 | 内容 |
| --- | --- |
| `index.html` | 舞台、字幕轨、两条音频 stem |
| `src/scene.js` | 立体书布景（约 8.9k 字符） |
| `src/timeline.js` | 完整时间码 `T` + 20 个相机关键帧 + 16 条字幕 cue |
| `src/handmade.js` | 五维手作层 + 后处理 shader |
| `src/art.js` | 全部纸艺贴图的程序化绘制（色板、五色、时代、画风名） |
| `compositions/captions.html` | 米白纸条字幕，`steps(3)` / `steps(2)` |
| `BRIEF.md` | 概念说明，原片时间码从 00:02:04.500 起 |

## 它做对了什么

- **动与静的分工**。动作发生时镜头不动，动作完成才挪机位。这是定格片的基本语法，也是它比同题材 3D 动画更像「拍的」的根本原因。
- **参数即风格**。`fps / jitter / boil / matter / flicker` 五个数字就定义完了整套观感，不用写上百行关键帧。
- **信息用物理动作承载**。五条约束不是列表，而是五根拉条、五层立起的纸、五个砸下的勾。
- **反面用材质表达**。平庸不是一个形容词，是 34 张同款灰纸。
- **字幕是纸不是 UI**。米白纸条、不规则裁边、轻旋转、`steps` 出现——字幕属于布景。

## 它的问题（本项目刻意改掉的）

- **信息密度过高**。38 秒塞了 16 条字幕，中段每条约束只有 2–3 秒，读不完。本项目保留节奏但把每条约束的停留拉长到 3 秒以上。
- **色板偏亮饱和**。原片五色在暗桌上仍然抢眼。本项目把五色整体压暗约 12%，让纸的米白当主角。
- **机位过近**。原片部分特写的视野高不足 4.5 单位，纸页会被裁。本项目重算了 19 个机位，`dist` 抬到 9.4 以上。
- **无降级方案**。原片没有 `prefers-reduced-motion` 处理，只有播放。

## 本项目如何引用

- 版式与运动结构：参考。
- 五维参数命名与默认值：参考并保留（`fps / jitter / boil / matter / flicker`）。
- 色板：重新取值，见 `01-Design-Systems/paper-craft/TOKENS.json`。
- 代码、贴图、字体、音频、文案：全部自绘自写，未复制。
- 主题：Gemini 换成豆包，文案重写。

## 复刻落点

- 演示：`07-Demos/popup-book-stop-motion/`
- 动效条目：`03-Motion-Design/popup-book-stop-motion.md`
- 风格：`01-Design-Systems/paper-craft/`
