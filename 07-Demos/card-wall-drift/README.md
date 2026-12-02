# 透视卡片墙横向漂移

> AI署名: 豆包 | 2026-12-02 | 新建卡片墙漂移动效演示入口

- 页面：`index.html`
- 动效规范：`03-Motion-Design/card-wall-drift.md`
- 画面素材：`assets/`（7 张 AI 生成的原创画面，来源与授权见下）
- 共享依赖：`08-Assets/libraries/gsap/gsap.min.js`（本地固定版本 GSAP 3.15.1，不在 demo 目录重复存放）
- 打开方式：直接双击 `index.html` 即可；无构建、无运行时联网。若浏览器限制本地文件，用任意静态服务器指向仓库根目录后访问本目录。

## 效果

深色空间里三排带白色印刷边框的卡片持续向左漂移，整墙缓慢推近再回退；每张卡片的画面另有极慢的推镜，形成“参考板墙在流动”的观感。三排速度不同形成视差，循环无缝。

## 素材来源与授权

- 7 张画面（`room.jpg`、`halo.jpg`、`city.jpg`、`phone.jpg`、`portrait.jpg`、`texture.jpg`、`desk.jpg`）由 AI 生成（豆包 Seedream，2026-12-02），无第三方版权素材、无品牌字标、人物为虚构合成。
- 生成后由 ffmpeg 按卡片比例裁切并压缩到 1600px 级别，单张 40–115KB。
- 参考视频（用户提供的 Motion Face 录屏）仅用于观察版式与运动，不复制其画面、文案或字标。

## 可调项

- 卡片清单：`index.html` 中 `ROWS` 常量，按 `img / type / proposal / grid` 四种类型排布。
- 排速度：`ROWS[].duration`（秒），越小越快；三排数值不同才有视差。
- 排间距：`ROWS[].top`，单位是设计稿像素（舞台 3200×2000）。
- 透视强度：`.wall` 的 `rotateX / rotateY / rotateZ` 与 `.camera` 的 `perspective`。
- 推近幅度：脚本里 `#breathe` 的 `scale` 起止值。

## 自检记录

- 桌面 1440×900 与窄屏 390×844 已用无头 Chrome 实际截图检查，三排均无露底，底部一排按设计被画面边缘裁切。
- `prefers-reduced-motion: reduce` 下时间轴不启动，两个不同时间点截图哈希一致，确认是静态。
- 每排循环带（单份序列）设计宽度 3400 / 3630 / 3488 px，均大于 3200 px 的可见宽度，接缝不会露空。
