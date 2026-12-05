# 动效设计

> AI署名: 豆包 | 2026-12-02 | 加入卡片墙漂移与立体书定格动效条目
> AI署名: WorkBuddy | 2026-12-03 | 加入 UI 动效库入口与机械键盘条目
> AI署名: workbuddy | 2026-12-05 | 加入 5 个叙事型网页动效条目

动效条目记录初始状态、触发条件、运动轨迹、时长/速度、缓动、结束状态、循环方式、减少动态偏好与适用边界。视频场景编排可组合多个条目，但应保留各动作的独立定义。

- [六列斜向交错手机样机](diagonal-screen-cascade.md)：六列沿倾斜轴交错反向运动。对应演示位于 `07-Demos/diagonal-screen-cascade/`。
- [透视卡片墙横向漂移](card-wall-drift.md)：三排印刷卡片在透视平面里向左漂移并缓慢推近。对应演示位于 `07-Demos/card-wall-drift/`。
- [立体书定格展开](popup-book-stop-motion.md)：一本立体书被五根拉条逐层拉起来，12fps 一拍二加手抖。对应演示位于 `07-Demos/popup-book-stop-motion/`。
- [macOS/Finder 启发式动效](macos-finder-motion.md)：该风格下的轻量反馈过渡。
- [UI 动效库口令表](ui-motion/README.md)：28 条网页界面动效（文字 9 / 背景 6 / 卡片与按钮 8 / 列表 5），把中文口语映射到工作台里的动效资产 ID；每条一页，含适用边界、参数表与实现路径。
- [机械键盘 · Keyboard](ui-motion/ui-keyboard.md)：可点击、响应实体键盘并分段发声的键帽。
- [化学小分子扇形卡](molecule-fan-reveal.md)：光圈展开 → 镜头推近拉远 → 八卡扇形定格；标题与卡面内容可换。对应演示位于 `07-Demos/molecule-fan-reveal/`。
- [加缪 3D 翻牌](camus-3d-flip.md)：字符淡出、双卡分离、右卡沿 Y 轴翻面；两张卡图文可换。对应演示位于 `07-Demos/camus-3d-flip/`。
- [选择性换牌](card-keep-reshuffle.md)：拆解七张 → 保留分离 → 洗牌 → 重组；牌标签与字幕可换。对应演示位于 `07-Demos/card-keep-reshuffle/`。
- [内容工作流（贝塞尔连线）](content-workflow.md)：纵向长画布相机下移，胶囊节点间连线逐段描边；节点与标题可换。对应演示位于 `07-Demos/content-workflow/`。
- [小克剪辑分镜](comic-editor-demo.md)：打字 → 剪辑 → 调色 → 卡点 → 导出的 24 秒角色联动演示，内容保持原样。对应演示位于 `07-Demos/comic-editor-demo/`。

