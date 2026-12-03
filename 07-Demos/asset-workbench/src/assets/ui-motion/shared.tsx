// AI署名: 豆包 | 2026-12-03 | 动效重播外壳：playToken 变化时重建子树，让一次性动画从头播放
import type { ReactNode } from "react";

export function Replay({ token, children }: { token?: number; children: ReactNode }) {
  return (
    <div key={token ?? 0} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
