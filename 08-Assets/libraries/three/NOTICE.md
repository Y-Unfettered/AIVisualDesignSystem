# Three.js（本地副本说明）

> AI署名: Claude | 2026-12-02 | 记录 Three.js 本地副本的来源、许可与使用边界

## 文件

- `three.min.js`：613,740 字节，SHA256 `72C8A8302444FB39CB8E04BE1F556B2FDCA798E606A99B4B37C8CFE3E3EE3272`
- `LICENSE`：MIT 许可证原文，1,081 字节

## 来源

- 版本：three@0.150.1，UMD 浏览器构建（全局 `THREE`，无 ES module 依赖，可直接 `file://` 加载）
- 下载地址：`https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js`
- 许可原文：`https://cdn.jsdelivr.net/npm/three@0.150.1/LICENSE`
- 获取日期：2026-12-02

## 为什么锁 0.150.1

从 r160 起官方移除 UMD 构建，只剩 ES module。本项目要求「双击打开、无构建、无联网」，而 ES module 在 `file://` 下会被 CORS 拦死，因此必须用最后一个保留 UMD 的版本线。

## 许可与边界

- 许可：MIT。允许商业使用、修改、再分发，需保留版权声明与许可声明（`LICENSE` 文件与文件头已保留）。
- 本地复制与再分发：允许，随项目保留许可原文。
- 署名要求：保留 `three.min.js` 文件头的版权行与 `LICENSE`。
- 商标：Three.js 是 mrdoob 的项目名，不得用其名称为本项目的衍生产品背书。
- 已知限制：r150 为旧版本，新特性缺失；不得随意替换为 ES module 版本，会破坏「双击打开」的约定。升级前必须确认仍可 `file://` 直开。
