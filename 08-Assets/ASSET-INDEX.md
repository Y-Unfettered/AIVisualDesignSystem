# 静态资源登记模板

> AI署名: 豆包 | 2026-12-02 | 登记个人素材根目录与工作台素材索引

复制以下条目登记每项资源。授权条件不清楚时标记“候选/未核实”，不得视为可用资产。

## 个人素材根目录

- 本地路径：`08-Assets/personal/`
- 用途：工作台素材库的图片/视频/音效二进制根目录，按分类建子目录。
- 索引文件：`07-Demos/asset-workbench/data/library/images.json`（记录相对路径、格式、宽高、比例、大小、mtime、sha1、来源与授权）。
- 登记方式：`07-Demos/asset-workbench` 内 `npm run dev` 后，在素材库页扫描目录或填绝对路径导入；扫描与导入只复制/登记，不移动或改写原文件。
- 授权规则：未核实的个人素材在工作台标「许可未核实」，对外使用前必须补来源与授权依据；本目录不因“本地存在”而被视为已授权资产。
- 维护说明见 `08-Assets/personal/README.md`。

## 已核实资源

### GSAP 核心浏览器构建

- 名称：GSAP（GreenSock Animation Platform）核心浏览器构建
- 类别：动画库
- 状态：已核实可用（遵守下述范围与限制）
- 用途与适用场景：网页界面动画；本项目六列斜向交错样机演示
- 官方来源 URL：https://www.npmjs.com/package/gsap ，发布包由 https://registry.npmjs.org/gsap 提供
- 版本 / 获取日期：3.15.1 / 2026-12-01
- 本地路径：`08-Assets/libraries/gsap/gsap.min.js`
- 文件格式：压缩 JavaScript 浏览器构建，约 73 KB
- 组件/运行库补充：通过本地 `<script>` 加载，无构建步骤，无运行时网络依赖
- 商业使用许可：GSAP Standard “No Charge” License，https://gsap.com/standard-license；许可允许在网站、Web 应用和数字界面使用，适用限制以官方完整条款为准
- 本地复制 / 再分发权：官方许可授予在许可允许用途下使用、复制、展示和实现；保留上游文件头声明，不移除专有声明
- 署名 / 版权声明要求：保留 `gsap.min.js` 文件头版权和许可声明；本地说明见 `08-Assets/libraries/gsap/NOTICE.md`
- 商标或品牌限制：不得用于许可中定义的竞品可视化动画构建工具
- 已知限制与注意事项：官方许可可更新；更新版本前重新核对许可证。不得将本副本用于许可禁止用途。
- 本地文件 SHA-512（Base64）：`VMHB/Dy1/3d+djJPdMhxbplbZgbfPNHy+yWCxB1MSrwUEcNE+gnviL/DwlGsh9wwobnRTiQc6ChK2ZoJamshXA==`
- npm 发布 `.tgz` 包完整性（SRI）：`sha512-63yjWRFWj3QRP1UOuD8kcidCcy3nxb1mMRpwHr/xJRvPfm9GtWOXFAYUiL0ro1fgPq2nY53LR+98pAgy9BumBg==`

---

### Three.js（UMD 浏览器构建）

- 名称：Three.js r150.1 核心浏览器构建
- 类别：动画库 / 3D 渲染库
- 状态：已核实可用（遵守下述范围与限制）
- 用途与适用场景：WebGL 三维场景；本项目立体书定格演示
- 官方来源 URL：https://www.npmjs.com/package/three ，文件取自 https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js
- 版本 / 获取日期：0.150.1 / 2026-12-02
- 本地路径：`08-Assets/libraries/three/three.min.js`
- 文件格式：压缩 JavaScript UMD 浏览器构建，613,740 字节（全局 `THREE`）
- 组件/运行库补充：本地 `<script>` 加载，无构建、无运行时网络依赖；可直接 `file://` 打开
- 商业使用许可：MIT，https://cdn.jsdelivr.net/npm/three@0.150.1/LICENSE
- 本地复制 / 再分发权：允许，需保留版权与许可声明；本地许可原文见 `08-Assets/libraries/three/LICENSE`
- 署名 / 版权声明要求：保留 `three.min.js` 文件头版权行与 `LICENSE`
- 商标或品牌限制：不得以 Three.js 名义为本项目衍生产品背书
- 已知限制与注意事项：r160 起官方移除 UMD 构建，只剩 ES module，而 `file://` 下 ES module 会被 CORS 拦截，故锁定 0.150.1；升级前必须确认仍可双击直开。说明见 `08-Assets/libraries/three/NOTICE.md`
- 文件校验值（SHA256）：`72C8A8302444FB39CB8E04BE1F556B2FDCA798E606A99B4B37C8CFE3E3EE3272`

---

### 视频成片

- 名称：立体书定格成片（字幕版 / 干净版）
- 类别：本项目自制视频
- 状态：已核实可用（本项目原创，无第三方素材）
- 用途与适用场景：风格参考、对外演示、切片素材
- 本地路径：`08-Assets/video/popup-book-stop-motion.mp4`、`08-Assets/video/popup-book-stop-motion-clean.mp4`
- 文件格式：H.264 / MP4，1920×1080，12fps，38.2s，无音轨
- 商业使用许可：本项目自有，随知识库使用
- 本地复制 / 再分发权：允许（无第三方素材）
- 署名 / 版权声明要求：无
- 已知限制与注意事项：无音轨；灰纸在暖光下略偏奶油色

---

## 空白登记模板

## 资源条目

- 名称：
- 类别：字体 / 图标 / 品牌图形 / UI 组件 / 动画库 / 插画 / 其他
- 状态：已核实可用 / 候选未核实 / 已弃用
- 用途与适用场景：
- 官方来源 URL：
- 版本 / 获取日期：
- 本地路径：
- 文件格式：
- 原始尺寸 / viewBox / 宽高比：
- 字体补充：家族、字重、样式、格式、字符集覆盖、子集信息
- 组件/运行库补充：入口、所需依赖、调用方式、是否可离线
- 商业使用许可：许可名称与链接、允许范围、条件
- 本地复制 / 再分发权：允许 / 不允许 / 未核实；依据链接
- 署名 / 版权声明要求：
- 商标或品牌限制：
- 已知限制与注意事项：
- 文件校验值（可选）：
