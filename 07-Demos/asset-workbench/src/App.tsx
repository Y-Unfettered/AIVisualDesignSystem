// AI署名: doubao | 2026-12-04 | 首屏瘦身：初始化接口并行、不再为取动效计数引入整套动效实现、资产卡分批渲染
// AI署名: doubao | 2026-12-04 | 侧栏「场景 / 组合」换成「风格库」，删掉 scenes 路由与读写
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AssetCard } from "./components/AssetCard";
import { DetailDrawer } from "./components/DetailDrawer";
import { Gallery } from "./components/Gallery";
import { ImageLibrary } from "./components/ImageLibrary";
import { Styles } from "./components/Styles";
import { allTags, applyAssetOverride, mergeAssets, searchAssets, SEEDED_OVERRIDES, type OverrideMap } from "./lib/assets";
import { initStore, modeLabel, store, type StorageMode } from "./lib/store";
import { loadStyles } from "./lib/styles";
import { KeyboardFullDemo } from "./assets/ui-motion/KeyboardFullDemo";
import type { AssetManifest, AssetType, StyleRecord, Variant } from "./lib/types";

type View = "all" | "component" | "motion" | "library" | "styles" | "gallery" | "keyboard-demo";

/** 资产卡首屏先渲染这么多张，滚到底部再按批追加 */
const CARD_PAGE = 60;

interface Route {
  view: View;
  assetId?: string;
}

type ToastTone = "info" | "success" | "warning";

function toastTone(message: string): ToastTone {
  if (/失败|错误|不能为空|请先|已存在|不一致|无效|缺失|拒绝|不支持|超时/.test(message)) return "warning";
  if (/已|成功|保存|更新|写入|登记|复制|导入|删除/.test(message)) return "success";
  return "info";
}

function ToastCard({ message, onClose }: { message: string; onClose: () => void }) {
  const tone = toastTone(message);
  const title = tone === "success" ? "已完成" : tone === "warning" ? "需要注意" : "提示";
  return (
    <div className={`aw-toast is-${tone}`} role="status">
      <span className="aw-toast-icon" aria-hidden>
        {tone === "success" ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : tone === "warning" ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
            <path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        )}
      </span>
      <div className="aw-toast-body">
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
      <button type="button" className="aw-toast-close" onClick={onClose} aria-label="关闭提示">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}

function parseHash(hash: string): Route {
  const value = hash.replace(/^#\//, "") || "all";
  if (value === "keyboard-demo") return { view: "keyboard-demo" };
  if (value.startsWith("gallery/")) return { view: "gallery", assetId: decodeURIComponent(value.slice("gallery/".length)) };
  if (value === "component" || value === "motion" || value === "library" || value === "styles") return { view: value };
  return { view: "all" };
}

const NAV: Array<{ key: View; label: string; sub: string; types?: AssetType[] }> = [
  { key: "all", label: "全部资产", sub: "统一检索与筛选" },
  { key: "component", label: "组件库", sub: "可参数化界面部件", types: ["component"] },
  { key: "motion", label: "动效库", sub: "本地动效与来源登记", types: ["motion"] },
  { key: "library", label: "素材库", sub: "本地图片与文件索引" },
  { key: "styles", label: "风格库", sub: "可复制的视觉约束" },
];

export function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [images, setImages] = useState<AssetManifest[]>([]);
  const [overrides, setOverrides] = useState<OverrideMap>(SEEDED_OVERRIDES);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [styles, setStyles] = useState<StyleRecord[]>([]);
  const [mode, setMode] = useState<StorageMode>("browser");
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [status, setStatus] = useState("");
  const [detail, setDetail] = useState<AssetManifest | null>(null);
  const [detailVariants, setDetailVariants] = useState<Variant[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(CARD_PAGE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // 滚动记忆：每个列表视图各记一份位置；画廊单独记住来源视图
  const scrollMemo = useRef<Record<string, number>>({});
  const galleryOrigin = useRef<View>("all");
  const lastView = useRef<View | null>(null);
  const routeRef = useRef<Route>(route);
  routeRef.current = route;

  // 只有列表视图需要记录位置，画廊本身的滚动交给画廊内部容器
  const rememberScroll = () => {
    const current = routeRef.current.view;
    if (current !== "gallery") scrollMemo.current[current] = window.scrollY;
  };

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 3600);
  };

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    const onHash = () => {
      rememberScroll();
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const storageMode = await initStore();
      if (cancelled) return;
      setMode(storageMode);
      // 四个读取互不依赖，并行发起；任何一个失败都只影响自己那部分
      const [library, saved, variantCounts, styleList] = await Promise.all([
        store.loadLibrary().catch(() => null),
        store.loadAssetOverrides().catch(() => null),
        store.countVariants().catch(() => null),
        loadStyles().catch(() => null),
      ]);
      if (cancelled) return;
      if (library) setImages(library);
      else notify("素材索引读取失败，已使用内置空索引");
      if (saved) setOverrides({ ...SEEDED_OVERRIDES, ...saved });
      if (variantCounts) setCounts(variantCounts);
      if (styleList) setStyles(styleList);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const assets = useMemo(() => mergeAssets(images, overrides), [images, overrides]);
  const tags = useMemo(() => allTags(assets), [assets]);
  const typeFilter = route.view === "component" || route.view === "motion" ? route.view : "all";
  const filtered = useMemo(
    () =>
      searchAssets(assets, {
        query,
        type: typeFilter as AssetType | "all",
        tag,
        status,
      }),
    [assets, query, tag, status, typeFilter],
  );

  const galleryAsset = route.view === "gallery" ? assets.find((asset) => asset.id === route.assetId) : null;
  const galleryOpen = route.view === "gallery" && Boolean(galleryAsset);

  // 侧栏「动效实现 N 张」直接数资产，不再为拿一个常量而 import 整套动效实现
  const motionCount = useMemo(() => assets.filter((asset) => asset.type === "motion").length, [assets]);

  // 筛选条件一变就回到首批，避免残留上一轮的分批进度
  useEffect(() => {
    setVisibleCount(CARD_PAGE);
  }, [query, tag, status, typeFilter]);

  const visibleAssets = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMoreCards = visibleAssets.length < filtered.length;

  // 底部哨兵进入视口就追加一批；rootMargin 提前 800px 预取，滚动时基本看不到空档
  useEffect(() => {
    if (!hasMoreCards) return;
    const node = loadMoreRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((current) => Math.min(current + CARD_PAGE, filtered.length));
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMoreCards, filtered.length, visibleCount]);

  const navigate = (view: View, assetId?: string) => {
    rememberScroll();
    const target = assetId ? `#/gallery/${encodeURIComponent(assetId)}` : view === "all" ? "#/all" : `#/${view}`;
    window.location.hash = target;
    setRoute({ view, assetId });
  };

  // 进画廊前记下来源视图，返回时回到原处而不是固定跳组件库/动效库
  const openGallery = (asset: AssetManifest) => {
    const origin = routeRef.current.view;
    if (origin !== "gallery") galleryOrigin.current = origin;
    navigate("gallery", asset.id);
  };

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (galleryOpen) {
      // 画廊独占一屏，锁住页面滚动避免背后列表跟着动
      root.classList.add("aw-gallery-open");
      lastView.current = "gallery";
      return;
    }
    root.classList.remove("aw-gallery-open");
    if (lastView.current === route.view) return;
    lastView.current = route.view;

    const target = Math.max(0, scrollMemo.current[route.view] ?? 0);
    let frames = 0;
    let raf = 0;
    // 列表可能还没撑开高度，逐帧重试几次，避免恢复被浏览器夹到 0；
    // 分批渲染下若目标位置超过当前已渲染高度，就顺手再放一批（最多几次），否则会被夹在半路
    const apply = () => {
      const max = Math.max(0, root.scrollHeight - window.innerHeight);
      const y = Math.min(target, max);
      window.scrollTo({ top: y, left: 0, behavior: "auto" });
      frames += 1;
      const needsMore = target > max + 1;
      if (needsMore && frames < 8) setVisibleCount((current) => current + CARD_PAGE);
      if (frames < 12 && (needsMore || Math.abs(window.scrollY - y) > 1)) raf = window.requestAnimationFrame(apply);
    };
    apply();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [route.view, ready, galleryOpen]);

  const openDetail = async (asset: AssetManifest) => {
    setDetail(asset);
    setDetailVariants([]);
    if (asset.type === "component" || asset.type === "motion") {
      try {
        setDetailVariants(await store.listVariants(asset.id));
      } catch {
        setDetailVariants([]);
      }
    }
  };

  const refreshCounts = (assetId: string, count: number) => {
    setCounts((prev) => ({ ...prev, [assetId]: count }));
  };

  if (route.view === "keyboard-demo") {
    return <KeyboardFullDemo onBack={() => navigate("motion")} />;
  }

  if (route.view === "gallery" && galleryAsset) {
    return (
      <>
        <Gallery
          asset={galleryAsset}
          storageMode={mode}
          onBack={() => navigate(galleryOrigin.current)}
          onToast={notify}
          onVariantsChanged={refreshCounts}
        />
        {toast ? <ToastCard message={toast} onClose={() => setToast(null)} /> : null}
      </>
    );
  }

  return (
    <div className="aw-shell">
      <aside className="aw-sidebar">
        <div className="aw-brand">
          <span className="aw-brand-mark" aria-hidden="true">
            ✳
          </span>
          <div>
            <strong>视觉资产工作台</strong>
            <span>Visual Asset Workbench</span>
          </div>
        </div>
        <nav className="aw-nav" aria-label="工作台导航">
          {NAV.map((item) => {
            const count =
              item.key === "all"
                ? assets.length
                : item.key === "library"
                  ? images.length
                  : item.key === "styles"
                    ? styles.length
                    : assets.filter((asset) => asset.type === (item.types?.[0] || "component")).length;
            const active = route.view === item.key || (item.key === "all" && route.view === "all");
            return (
              <button
                key={item.key}
                type="button"
                className={`aw-nav-item${active ? " is-active" : ""}`}
                onClick={() => navigate(item.key)}
                aria-current={active ? "page" : undefined}
              >
                <span className="aw-nav-label">
                  {item.label}
                  <em>{count}</em>
                </span>
                <span className="aw-nav-sub">{item.sub}</span>
              </button>
            );
          })}
        </nav>
        <div className="aw-sidebar-foot">
          <p>
            动效实现 {motionCount} 张 · manifest {assets.filter((asset) => asset.type !== "image").length} 份
          </p>
          <p className="aw-storage-note">{modeLabel(mode)}</p>
          <p className="aw-muted">动效均由项目本地登记，来源与版本可在详情查看。</p>
        </div>
      </aside>

      <div className="aw-main">
        {route.view === "library" ? (
          <ImageLibrary
            entries={images}
            storageMode={mode}
            onEntriesChange={(next) => {
              setImages(next);
              notify("素材索引已更新");
            }}
            onToast={notify}
          />
        ) : route.view === "styles" ? (
          <Styles items={styles} onToast={notify} />
        ) : (
          <main className="aw-assets">
            <header className="aw-assets-head">
              <div className="aw-title-block">
                <span className="aw-eyebrow">统一资产索引 · 本地优先</span>
                <h1>
                  {route.view === "component" ? "组件库" : route.view === "motion" ? "动效库" : "全部资产"}
                </h1>
                <p className="aw-muted">
                  {route.view === "motion"
                    ? `${motionCount} 张动效可播放、调参与保存变体；来源与版本随卡片登记。`
                    : "浏览组件、动效与素材，进详情看参数与来源，进开发画廊调参与保存变体。"}
                </p>
              </div>
              <div className="aw-head-actions">
                <input
                  className="aw-search"
                  type="search"
                  placeholder="搜索名称、用途、标签"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="搜索资产"
                />
              </div>
            </header>

            <div className="aw-filters">
              <div className="aw-filter-group" role="group" aria-label="标签筛选">
                <span className="aw-filter-label">标签</span>
                <select className="aw-filter-select" value={tag} onChange={(event) => setTag(event.target.value)}>
                  <option value="">全部标签</option>
                  {tags.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="aw-filter-group">
                <span className="aw-filter-label">状态</span>
                <select className="aw-filter-select" value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="">全部</option>
                  <option value="internal">项目自有</option>
                  <option value="draft">草稿</option>
                  <option value="approved">已验收</option>
                </select>
              </div>
              <span className="aw-result-count">显示 {filtered.length} / {assets.length} 项</span>
            </div>

            {ready && filtered.length ? (
              <>
                <section className="aw-grid" aria-label="资产列表">
                  {visibleAssets.map((asset) => (
                    <AssetCard
                      key={asset.id}
                      asset={asset}
                      variantCount={counts[asset.id] || 0}
                      onOpenDetail={openDetail}
                      onOpenGallery={openGallery}
                    />
                  ))}
                </section>
                {hasMoreCards ? (
                  <div className="aw-load-more" ref={loadMoreRef} role="status">
                    正在加载更多 · 已显示 {visibleAssets.length} / {filtered.length}
                  </div>
                ) : null}
              </>
            ) : ready ? (
              <div className="aw-empty-state">
                <h2>没有匹配的资产</h2>
                <p>试试清空搜索或切换标签与状态筛选。</p>
              </div>
            ) : (
              <div className="aw-empty-state">
                <h2>正在读取资产索引…</h2>
                <p>首次启动会检查本地文件 API 与 manifest。</p>
              </div>
            )}
          </main>
        )}
      </div>

      {detail ? (
        <DetailDrawer
          asset={detail}
          variants={detailVariants}
          onClose={() => setDetail(null)}
          onMarkSave={async (assetId, payload) => {
            try {
              const next = await store.saveAssetOverride(assetId, payload);
              setOverrides({ ...SEEDED_OVERRIDES, ...next });
              setDetail((previous) => (previous && previous.id === assetId ? applyAssetOverride(previous, next[assetId]) : previous));
              notify("资产标记已更新，写入 data/asset-overrides.json");
            } catch (error) {
              notify(`资产标记保存失败：${String((error as Error).message)}`);
            }
          }}
          onImageStatusSave={async (asset, payload) => {
            try {
              const entry: AssetManifest = {
                ...asset,
                status: payload.status,
                source: { ...(asset.source || {}), ...(payload.source || {}) },
              };
              const next = await store.saveImage(entry);
              setImages(next);
              setDetail((previous) => (previous && previous.id === asset.id ? entry : previous));
              notify(`素材状态已更新为「${payload.status === "approved" ? "已验收" : payload.status === "internal" ? "项目自有" : "草稿"}」`);
            } catch (error) {
              notify(`素材状态保存失败：${String((error as Error).message)}`);
            }
          }}
          onOpenGallery={(asset) => {
            setDetail(null);
            openGallery(asset);
          }}
        />
      ) : null}

      {toast ? (
        <ToastCard message={toast} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}
