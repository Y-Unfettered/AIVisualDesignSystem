// AI署名: 豆包 | 2026-12-03 | Hugeicons 最小替身：只用 12 个线性图标，避免预构建 8MB 图标包
// 第三方组件（ReactBits AnimatedList）从 @hugeicons 引入，这里提供同形 API，不改组件源码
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
