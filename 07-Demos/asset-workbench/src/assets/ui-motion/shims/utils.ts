// AI署名: 豆包 | 2026-12-03 | 第三方组件 import "@/lib/utils" 的最小 shim（不修改第三方源码）
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
