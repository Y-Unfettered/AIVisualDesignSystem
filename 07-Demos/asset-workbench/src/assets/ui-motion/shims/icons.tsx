// AI署名: 豆包 | 2026-12-03 | Hugeicons 最小替身：只用 12 个线性图标，避免预构建 8MB 图标包
// AI署名: WorkBuddy | 2026-12-04 | 新增 Beach/Bridge/Cloud/Sunset 四个图标，供 ReactBits CardSwap 使用
// 第三方组件（ReactBits AnimatedList / CardSwap）从 @hugeicons 引入，这里提供同形 API，不改组件源码
import type { ReactNode } from "react";

export type IconSvgElement = string;

const PATHS = {
  code: "M8 6 3 12l5 6M16 6l5 6-5 6",
  figma: "M9 3h3v6H9a3 3 0 1 1 0-6Zm3 0h3a3 3 0 1 1 0 6h-3V3ZM9 9h3v6H9a3 3 0 1 1 0-6Zm3 6a3 3 0 1 1-3 3V15h3Z",
  file: "M6 3h7l5 5v13H6V3Zm7 0v5h5",
  zip: "M6 3h7l5 5v13H6V3Zm7 0v5h5M9 12h2M9 15h2M9 18h2",
  folder: "M3 7h6l2 2h10v11H3V7Z",
  image: "M4 4h16v16H4V4Zm3 12 3.5-4 3 3.5L16 11l4 5",
  music: "M9 18V6l10-2v12M9 18a2 2 0 1 1-2-2h2v2Zm10-2a2 2 0 1 1-2-2h2v2Z",
  note: "M6 3h9l4 4v14H6V3Zm9 0v4h4M9 12h7M9 16h5",
  pdf: "M6 3h7l5 5v13H6V3Zm7 0v5h5M9 16h1.5a1.5 1.5 0 0 0 0-3H9v3Zm4 0v-3h1",
  presentation: "M3 4h18v11H3V4Zm6 15 3-4 3 4",
  table: "M3 4h18v16H3V4Zm0 5h18M3 14h18M10 4v16",
  video: "M3 6h12v12H3V6Zm12 4 6-3v10l-6-3",
  beach: "M22 12a10 10 0 1 0-20 0Zm-10 0v8a2 2 0 0 0 4 0m-4-18v1",
  bridge: "M3 18h18m-16 0v-5a7 7 0 0 1 14 0v5m-10 0v-4m6 4v-4m-16-5h18",
  cloud: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",
  sunset: "M17 18a5 5 0 0 0-10 0m5-9V3M4.2 10.2l1.4 1.4M1 18h2m18 0h2M18.5 11.6l1.4-1.4M23 22H1",
};

export const CodeIcon = PATHS.code;
export const FigmaIcon = PATHS.figma;
export const File01Icon = PATHS.file;
export const FileZipIcon = PATHS.zip;
export const Folder01Icon = PATHS.folder;
export const Image01Icon = PATHS.image;
export const MusicNote01Icon = PATHS.music;
export const Note01Icon = PATHS.note;
export const Pdf01Icon = PATHS.pdf;
export const Presentation01Icon = PATHS.presentation;
export const Table01Icon = PATHS.table;
export const Video01Icon = PATHS.video;
export const BeachIcon = PATHS.beach;
export const BridgeIcon = PATHS.bridge;
export const CloudIcon = PATHS.cloud;
export const SunsetIcon = PATHS.sunset;

export function HugeiconsIcon({
  icon,
  size = 20,
  strokeWidth = 1.6,
  color = "currentColor",
  className,
  ...rest
}: {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
  [key: string]: unknown;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      <path d={icon} />
    </svg>
  );
}

export type IconLike = ReactNode;
