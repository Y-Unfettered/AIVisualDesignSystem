// AI署名: WorkBuddy | 2026-12-03 | 键盘 UI 动效包装层：只做参数映射与样张排版，源码来自 Aceternity registry
import { Frame, text, bool, num, type UiMotionComponentProps } from "./Frame";
import { Replay } from "./shared";
import { MotionConfig } from "motion/react";
import { Keyboard } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/keyboard";

export function KeyboardDemo({ params, playToken }: UiMotionComponentProps) {
  const light = text(params.stageTheme, "light") === "light";
  const caption = text(params.caption, "");
  const zoom = num(params.scale, 1.75);

  return (
    <Frame
      id="ui-keyboard"
      category="交互"
      title="机械键盘"
      en="Keyboard"
      hint="键帽可点击，也响应实体键盘；重播会清空按键状态"
      note="ACETERNITY UI"
    >
      <div className={`uim-keyboard-stage ui-motion-scope keyboard-scope${light ? " is-light" : ""}`}>
        <button
          type="button"
          className="uim-keyboard-full"
          onClick={() => {
            window.location.hash = "#/keyboard-demo";
          }}
        >
          原尺寸查看
        </button>
        <Replay token={playToken}>
          <div style={{ zoom }}>
            <MotionConfig reducedMotion="user">
              <Keyboard
                enableSound={bool(params.enableSound, true)}
                showPreview={bool(params.showPreview, true)}
              />
            </MotionConfig>
          </div>
        </Replay>
        {caption ? <p className="uim-keyboard-hint">{caption}</p> : null}
      </div>
    </Frame>
  );
}
