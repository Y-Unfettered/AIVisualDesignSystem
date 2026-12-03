// AI署名: 豆包 | 2026-12-03 | 文字类 UI 动效包装：只做参数映射与样张排版，组件实现来自第三方源码
import { Frame, text, num, bool, type UiMotionComponentProps } from "./Frame";
import { Replay } from "./shared";
import ShinyText from "../../../../../08-Third-Party/UI-Motion/reactbits/ShinyText";
import SplitText from "../../../../../08-Third-Party/UI-Motion/reactbits/SplitText/SplitText";
import BlurText from "../../../../../08-Third-Party/UI-Motion/reactbits/BlurText/BlurText";
import RotatingText from "../../../../../08-Third-Party/UI-Motion/reactbits/RotatingText";
import DecryptedText from "../../../../../08-Third-Party/UI-Motion/reactbits/DecryptedText/DecryptedText";
import { GlitchHeading } from "../../../../../08-Third-Party/UI-Motion/cybr/ui/glitch-heading";
import { TypewriterTerminal } from "../../../../../08-Third-Party/UI-Motion/cybr/ui/typewriter-terminal";
import { FlipWords } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/flip-words";
import { TextGenerateEffect } from "../../../../../08-Third-Party/UI-Motion/aceternity/components/ui/text-generate-effect";

const FRAME_TEXT = { category: "文字", hint: "「重播」会重新触发一次入场；改文案后按长度自动重排" };
export function ShinyTextDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-shiny-text" title="流光文字" en="Shiny Text" {...FRAME_TEXT}>
      <Replay token={playToken}>
        <ShinyText
          text={text(params.text, "把光扫过这一行字")}
          color={text(params.color, "#7f8896")}
          shineColor={text(params.shineColor, "#ffffff")}
          speed={num(params.speed, 3)}
          angle={num(params.angle, 120)}
          shineWidth={num(params.shineWidth, 34)}
          softness={num(params.softness, 0.75)}
          glow={num(params.glow, 6)}
          direction={text(params.direction, "right") as "left" | "right"}
          pauseOnHover={bool(params.pauseOnHover, true)}
          style={{ fontSize: num(params.size, 118), fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.1 }}
        />
      </Replay>
    </Frame>
  );
}

export function SplitTextDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-split-text" title="逐字上浮" en="Split Text" {...FRAME_TEXT}>
      <Replay token={playToken}>
        <div className="uim-live-type" style={{ fontSize: num(params.size, 108) }}>
          <SplitText
            text={text(params.text, "每一个字都自己走上来")}
            splitType={text(params.splitType, "chars") as "chars" | "words" | "lines"}
            effect={text(params.effect, "rise") as "rise" | "fade" | "blur" | "flip" | "pop" | "skew" | "wave"}
            delay={num(params.delay, 45)}
            duration={num(params.duration, 1.1)}
            mask={bool(params.mask, true)}
            trigger="load"
            color={text(params.color, "#f2f4f7")}
            accentColor={text(params.accent, "#ff8a3d")}
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function BlurTextDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-blur-text" title="模糊聚焦" en="Blur Text" {...FRAME_TEXT}>
      <Replay token={playToken}>
        <div className="uim-live-type" style={{ fontSize: num(params.size, 104) }}>
          <BlurText
            text={text(params.text, "先模糊，再对准焦")}
            effect={text(params.effect, "blur") as "blur"}
            animateBy={text(params.animateBy, "words") as "words" | "letters"}
            direction={text(params.direction, "top") as "top" | "bottom" | "left" | "right"}
            delay={num(params.delay, 120)}
            blur={num(params.blur, 12)}
            distance={num(params.distance, 24)}
            trigger="load"
            color={text(params.color, "#f2f4f7")}
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function RotatingTextDemo({ params, playToken }: UiMotionComponentProps) {
  const lines = text(params.texts, "更快\n更稳\n更省心")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <Frame id="ui-rotating-text" title="词轮换" en="Rotating Text" {...FRAME_TEXT}>
      <Replay token={playToken}>
        <div className="uim-live-type" style={{ fontSize: num(params.size, 96), display: "flex", alignItems: "center", justifyContent: "center", gap: 18, whiteSpace: "nowrap" }}>
          <span style={{ color: text(params.prefixColor, "#f2f4f7") }}>{text(params.prefix, "我们让它")}</span>
          <RotatingText
            texts={lines.length ? lines : ["更快", "更稳", "更省心"]}
            rotationInterval={num(params.interval, 2200)}
            effect={text(params.effect, "slide") as "slide"}
            direction={text(params.direction, "up") as "up" | "down"}
            highlight={bool(params.highlight, true)}
            highlightColor={text(params.accent, "#ff8a3d")}
            pauseOnHover
            mainClassName="inline-flex overflow-hidden align-bottom"
            style={{ color: text(params.color, "#f2f4f7") }}
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function DecryptedTextDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame id="ui-decrypted-text" category="文字" title="解码文字" en="Decrypted Text" hint="鼠标悬停可再次触发；字符池决定乱码长什么样" note="SCRAMBLE">
      <Replay token={playToken}>
        <div className="uim-live-type" style={{ fontSize: num(params.size, 96), color: text(params.color, "#f2f4f7") }}>
          <DecryptedText
            text={text(params.text, "SYSTEM READY")}
            speed={num(params.speed, 45)}
            maxIterations={num(params.iterations, 18)}
            sequential
            revealDirection={text(params.reveal, "start") as "start" | "end" | "center" | "random"}
            characters={text(params.characters, "01#%&@$*<>/|=+ABCDEFG")}
            animateOn="view"
            effect={text(params.effect, "scramble") as "scramble" | "flip" | "fade"}
            scrambleColor={text(params.scrambleColor, "#ff8a3d")}
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function GlitchHeadingDemo({ params, playToken }: UiMotionComponentProps) {
  return (
    <Frame
      id="ui-glitch-heading"
      category="文字"
      title="故障标题"
      en="Glitch Heading"
      hint="每 3.2 秒一次短促撕裂，不做持续闪烁；减少动态偏好下完全静止"
      note="CYBR//UI"
    >
      <Replay token={playToken}>
        <div style={{ fontSize: num(params.size, 96) }}>
          <GlitchHeading as="h2" style={{ color: text(params.color, "#f8f9fa") }}>
            {text(params.text, "SIGNAL LOST")}
          </GlitchHeading>
        </div>
      </Replay>
    </Frame>
  );
}

export function FlipWordsDemo({ params, playToken }: UiMotionComponentProps) {
  const words = text(params.words, "设计\n工程\n动效")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <Frame id="ui-flip-words" category="文字" title="词翻转" en="Flip Words" hint="按节奏替换词，适合标题里轮换卖点" note="Aceternity">
      <Replay token={playToken}>
        <div className="uim-live-type" style={{ fontSize: num(params.size, 104), color: text(params.color, "#f2f4f7") }}>
          <span>{text(params.prefix, "我们做")}</span>
          <FlipWords
            words={words.length ? words : ["设计", "工程", "动效"]}
            duration={num(params.duration, 2600)}
            className="uim-flip-word"
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function TextGenerateDemo({ params, playToken }: UiMotionComponentProps) {
  const raw = text(params.text, "一段话，一个字一个字地醒过来。");
  const spaced = /\s/.test(raw) ? raw : Array.from(raw).join(" ");

  return (
    <Frame id="ui-text-generate" category="文字" title="逐词淡入" en="Text Generate" hint="按词递进淡入并去模糊，适合段落开场" note="Aceternity">
      <Replay token={playToken}>
        <div style={{ maxWidth: 1080, fontSize: num(params.size, 56), lineHeight: 1.45, color: text(params.color, "#f2f4f7") }}>
          <TextGenerateEffect
            words={spaced}
            duration={num(params.duration, 0.6)}
            filter={bool(params.filter, true)}
            className="uim-generate"
          />
        </div>
      </Replay>
    </Frame>
  );
}

export function TypewriterTerminalDemo({ params, playToken }: UiMotionComponentProps) {
  const lines = text(params.lines, "pnpm build\n> vite build\n✓ built in 1.42s\nDONE")
    .split("\n")
    .map((line, index) => ({ text: line, prompt: index === 0 }));

  return (
    <Frame
      id="ui-typewriter-terminal"
      category="文字"
      title="终端打字"
      en="Typewriter Terminal"
      hint="按行打印并保留块状光标，适合演示命令执行或 AI 流式输出"
      note="CYBR//UI"
      plain
    >
      <Replay token={playToken}>
        <div
          style={{
            width: 980,
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 14,
            overflow: "hidden",
            fontSize: num(params.size, 20),
          }}
        >
          <div style={{ display: "flex", gap: 8, padding: "12px 16px", background: "#1b1f24" }}>
            <i style={{ width: 10, height: 10, borderRadius: 99, background: "#ff5f57" }} />
            <i style={{ width: 10, height: 10, borderRadius: 99, background: "#febc2e" }} />
            <i style={{ width: 10, height: 10, borderRadius: 99, background: "#28c840" }} />
          </div>
          <TypewriterTerminal
            lines={lines}
            charsPerSecond={num(params.cps, 36)}
            promptSymbol={text(params.prompt, "› ")}
            style={{ fontSize: num(params.size, 20), lineHeight: 1.9, minHeight: 260 }}
          />
        </div>
      </Replay>
    </Frame>
  );
}
