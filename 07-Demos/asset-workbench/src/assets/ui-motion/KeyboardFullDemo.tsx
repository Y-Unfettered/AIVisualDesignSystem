// AI署名: WorkBuddy | 2026-12-03 | 机械键盘原尺寸示范：白底、无舞台缩放，直接呈现官方演示观感
import { MotionConfig } from "motion/react";
import { Keyboard } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/keyboard";

export function KeyboardFullDemo({ onBack }: { onBack: () => void }) {
  return (
    <div className="kb-full ui-motion-scope keyboard-scope">
      <header className="kb-full-bar">
        <button type="button" onClick={onBack}>
          ← 返回动效库
        </button>
        <span>机械键盘 · 原尺寸示范</span>
      </header>
      <main className="kb-full-stage">
        <MotionConfig reducedMotion="user">
          <Keyboard enableSound showPreview />
        </MotionConfig>
      </main>
    </div>
  );
}
