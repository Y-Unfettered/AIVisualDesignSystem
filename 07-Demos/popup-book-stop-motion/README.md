# 立体书定格 · 演示

> AI署名: Claude | 2026-12-02 | 立体书定格动效的可播放演示与复刻说明

38.2 秒，1920×1080，12fps 一拍二。木桌上一本立体书，五条写作约束被一根根拉条拉起来，满桌灰纸里只有它站着。

## 打开

双击 `index.html` 即可。无构建、无运行时联网，Three.js 与全部贴图都在本地。

- 空格：播放 / 暂停
- `R`：重播
- `P`：参数面板（五维滑杆 + 时间码）

URL 参数：

| 参数 | 作用 |
| --- | --- |
| `?t=12.4` | 定格到某一秒 |
| `?fps=8` | 改成强定格（8 / 12 / 24） |
| `?jitter=1.6&boil=0.9` | 五维手作参数单点覆盖 |
| `?captions=0` | 关闭字幕，只看画面 |
| `?capture=1&capfps=12` | 逐帧采集模式，配合 `scripts/capture-server.mjs` |
| `?embed=1` | 嵌进资产工作台：隐藏自带参数面板，等待父窗口 `postMessage` |

## 被资产工作台引用

资产工作台（`07-Demos/asset-workbench/`）里这张卡不是 React 版，而是 iframe 直连本目录的 `index.html?embed=1`，实现只有这一份。宿主侧的约定：

- 演示初始化完成后 `postMessage({type:"popup-book-ready"})` 通知父窗口。
- 父窗口下发 `{type:"params", params:{fps,jitter,boil,matter,flicker,captions}}` 调 `__popupBook.setVars()`；`{type:"play"}` / `{type:"pause"}` / `{type:"replay"}` 控制播放。
- 路由由 `asset-workbench/server/demoRoutes.ts` 提供，dev 下 `/demos/**` 与 `/08-Assets/**` 直连仓库目录，构建时把本目录拷进 `dist/demos/`。

## 文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 舞台、字幕纸、参数面板、逐帧采集钩子 |
| `paper-art.js` | 31 个 `draw*`：木桌、纸、海、沙丘、人物、胶片格、道具、留声机、印章、字幕纸…全部 canvas 程序化绘制 |
| `scene.js` | 时间码 `T`、19 个机位 `SHOTS`、五维参数、后处理、`window.__popupBook` API |
| `scripts/capture-server.mjs` | 收帧落盘，供 ffmpeg 合成 |

## 成片

- `08-Assets/video/popup-book-stop-motion.mp4`（带字幕，31.6 MB）
- `08-Assets/video/popup-book-stop-motion-clean.mp4`（干净版，32.6 MB）

两条都是 1920×1080 / 12fps / 38.2s / 无音轨。重出片：

```
node scripts/capture-server.mjs ./frames 8731
chrome --headless=new --enable-unsafe-swiftshader --window-size=1920,1080 \
  "file:///…/index.html?capture=1&capfps=12&port=8731"
ffmpeg -framerate 12 -i frames/%04d.jpg -c:v libx264 -crf 22 -pix_fmt yuv420p out.mp4
```

## 改它

- 换标题与文案：`paper-art.js` 里的 `drawCloth` 标题、`scene.js` 里的 `CUES_TEXT`。
- 换五条约束的名字：`paper-art.js` 的 `KEY_LABELS`。
- 换图形：重写对应的 `draw*`，几何与机位不用动。
- 换节奏：只改 `T`，不动 `SHOTS`。

## 依赖

- `08-Assets/libraries/three/three.min.js`（Three.js r150.1 UMD，MIT，见 `NOTICE.md`）
- 字体只用系统衬线（宋体 / Noto Serif CJK），不做本地分发。

## 已知问题

- 灰纸在暖光下偏奶油色，靠材质冷色 tint 抵消，未完全解决。
- 纸片高密度飞行时会呈现刀刃状侧边，`spitCount` 超过 40 会显脏。
- 窄屏（390×844）下只做了等比缩放，未单独做裁切版式。
