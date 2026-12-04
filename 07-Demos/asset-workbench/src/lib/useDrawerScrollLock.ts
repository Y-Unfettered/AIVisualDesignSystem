// AI署名: doubao | 2026-12-04 | 抽屉滚动锁：从 DetailDrawer 抽出，风格库详情复用同一套行为
import { useEffect } from "react";

/**
 * 抽屉铺满视口高度时，页面自身不能再滚，否则滚轮到底会串到背后的列表。
 * 用 `position: fixed` 把 body 钉在当前位置，而不是 `overflow: hidden`——
 * 后者会把 scrollTop 归零，关闭抽屉时背景会整片跳到页面顶部。
 */
export function useDrawerScrollLock() {
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (root.classList.contains("aw-drawer-open")) return;
    const savedY = window.scrollY;
    // 先量再锁：锁住后页面滚动条消失，用同宽 padding 补上，避免整页横向跳
    const gutter = Math.max(0, window.innerWidth - root.clientWidth);
    const prev = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };
    body.style.position = "fixed";
    body.style.top = `-${savedY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    if (gutter) body.style.paddingRight = `${gutter}px`;
    root.classList.add("aw-drawer-open");
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      body.style.paddingRight = prev.paddingRight;
      root.classList.remove("aw-drawer-open");
      // 进画廊时页面已被画廊接管，不再回滚位置
      if (savedY > 0 && !root.classList.contains("aw-gallery-open")) window.scrollTo(0, savedY);
    };
  }, []);
}
