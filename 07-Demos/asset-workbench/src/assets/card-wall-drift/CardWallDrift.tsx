// AI署名: 豆包 | 2026-12-02 | 项目自有动效：透视卡片墙横向漂移（工作台参数化实现）
import React, { useMemo } from "react";
import "./card-wall-drift.css";
import roomImg from "../../../../card-wall-drift/assets/room.jpg";
import haloImg from "../../../../card-wall-drift/assets/halo.jpg";
import cityImg from "../../../../card-wall-drift/assets/city.jpg";
import phoneImg from "../../../../card-wall-drift/assets/phone.jpg";
import portraitImg from "../../../../card-wall-drift/assets/portrait.jpg";
import textureImg from "../../../../card-wall-drift/assets/texture.jpg";
import deskImg from "../../../../card-wall-drift/assets/desk.jpg";

export interface CardWallParams {
  drift: number;
  gap: number;
  zoom: number;
  tiltY: number;
  tiltZ: number;
  accent: string;
  paper: string;
  showNotes: boolean;
}

type CardSpec = {
  w: number;
  h: number;
  tilt: number;
  lift: number;
  img?: string;
  type?: string;
  ts?: number;
  proposal?: boolean;
  grid?: boolean;
  note?: string;
  pos?: "tl" | "tr" | "bl" | "br";
};

const ROWS: { top: number; gap: number; speed: number; cards: CardSpec[] }[] = [
  {
    top: -108,
    gap: 64,
    speed: 1,
    cards: [
      { img: roomImg, w: 520, h: 300, tilt: -1.4, lift: 12, note: "hours after the light fades", pos: "bl" },
      { img: haloImg, w: 380, h: 240, tilt: 1.3, lift: -14, note: "zero followers", pos: "tr" },
      { type: "STILL", w: 430, h: 270, tilt: -0.9, lift: 6, ts: 104 },
      { img: cityImg, w: 470, h: 290, tilt: 1.8, lift: 16, note: "city light, late shift", pos: "br" },
      { img: textureImg, w: 360, h: 230, tilt: -1.8, lift: -10 },
      { img: phoneImg, w: 340, h: 240, tilt: 1.4, lift: 8 },
    ],
  },
  {
    top: 262,
    gap: 70,
    speed: 0.82,
    cards: [
      { img: portraitImg, w: 380, h: 290, tilt: 1.3, lift: 8 },
      { proposal: true, w: 470, h: 330, tilt: -1.1, lift: -14 },
      { img: phoneImg, w: 440, h: 280, tilt: 1.7, lift: 12, note: "everything fits in one hand", pos: "br" },
      { type: "MOTION", w: 500, h: 300, tilt: -1.5, lift: -8, ts: 84 },
      { img: deskImg, w: 420, h: 270, tilt: 1, lift: 18 },
      { img: textureImg, w: 330, h: 220, tilt: -1.3, lift: -12 },
    ],
  },
  {
    top: 604,
    gap: 58,
    speed: 0.68,
    cards: [
      { img: textureImg, w: 460, h: 280, tilt: -1.2, lift: -12 },
      { img: haloImg, w: 350, h: 240, tilt: 1.5, lift: 14, note: "grain, glow, quiet", pos: "tl" },
      { img: roomImg, w: 440, h: 290, tilt: -1.9, lift: -6, note: "one desk, one window", pos: "bl" },
      { img: deskImg, w: 390, h: 250, tilt: 1.1, lift: 10 },
      { grid: true, w: 380, h: 250, tilt: -1.6, lift: -14 },
      { img: cityImg, w: 330, h: 230, tilt: 1.5, lift: 6 },
    ],
  },
  {
    top: 938,
    gap: 96,
    speed: 0.56,
    cards: [
      { img: cityImg, w: 430, h: 280, tilt: 1.2, lift: -10, note: "after the last train", pos: "tl" },
      { img: phoneImg, w: 360, h: 250, tilt: -1.6, lift: 12 },
      { type: "U.G.C", w: 400, h: 260, tilt: 1.1, lift: -8, ts: 100 },
      { img: haloImg, w: 340, h: 230, tilt: -1.4, lift: 14 },
      { img: portraitImg, w: 360, h: 280, tilt: 1.7, lift: -12 },
      { img: deskImg, w: 400, h: 260, tilt: -1.2, lift: 8 },
    ],
  },
];


function Face({ card, showNotes }: { card: CardSpec; showNotes: boolean }) {
  if (card.proposal) {
    return (
      <div className="cwd-face cwd-proposal">
        <div className="cwd-kicker">
          <s />
          合作提案
        </div>
        <h3>
          编辑内容
          <br />
          共创计划
        </h3>
        <div className="cwd-meta">
          <span>长期合作</span>
          <em>·</em>
          <span>品牌联名</span>
          <em>·</em>
          <span>按需结算</span>
        </div>
        <div className="cwd-rule" />
        <div className="cwd-label">About the opportunity</div>
        <p>我们和认同同一套审美的人一起，把真实生活拍成能长期复用的视觉资产。</p>
        <p className="is-soft">稳定更新、清晰沟通、按时交付。</p>
        <div className="cwd-cta">
          <span>APPLY</span>
          <u>→</u>
        </div>
      </div>
    );
  }

  if (card.grid) {
    return (
      <div className="cwd-face">
        <div className="cwd-grid">
          <img src={roomImg} alt="" />
          <img src={cityImg} alt="" />
          <img src={phoneImg} alt="" />
          <img src={textureImg} alt="" />
        </div>
      </div>
    );
  }

  if (card.type) {
    return (
      <div className="cwd-face cwd-type">
        <i className="cwd-echo" />
        <b style={{ fontSize: card.ts }}>{card.type}</b>
      </div>
    );
  }

  return (
    <div className="cwd-face cwd-img">
      <img className="cwd-shot" src={card.img} alt="" />
      {showNotes && card.note ? <p className={`cwd-note cwd-note-${card.pos || "bl"}`}>{card.note}</p> : null}
    </div>
  );
}

function Card({ card, showNotes }: { card: CardSpec; showNotes: boolean }) {
  return (
    <article
      className="cwd-card"
      style={{ width: card.w, height: card.h, ["--tilt" as string]: `${card.tilt}deg`, ["--lift" as string]: `${card.lift}px` }}
    >
      <Face card={card} showNotes={showNotes} />
    </article>
  );
}

export function CardWallDrift({ params, playToken }: { params: CardWallParams; playToken: number }) {
  const drift = Math.max(24, Number(params.drift) || 72);
  const gapBase = Math.max(16, Number(params.gap) || 64);
  const zoom = Math.min(0.14, Math.max(0, (Number(params.zoom) || 4) / 100));
  const accent = params.accent || "#ff6a12";
  const paper = params.paper || "#f2ece2";
  const showNotes = params.showNotes !== false;

  const rows = useMemo(
    () =>
      ROWS.map((row) => ({
        ...row,
        duration: (drift * row.speed).toFixed(2),
        gap: Math.round(gapBase * (row.gap / 64)),
      })),
    [drift, gapBase],
  );

  return (
    <div
      className="cwd"
      role="img"
      aria-label="深色空间中成排印刷卡片向左缓慢漂移，整体缓慢推近"
      style={{
        ["--wall-accent" as string]: accent,
        ["--wall-paper" as string]: paper,
        ["--wall-zoom-min" as string]: String(1 - zoom / 2),
        ["--wall-zoom-max" as string]: String(1 + zoom),
        ["--wall-tilt-y" as string]: `${params.tiltY ?? -6}deg`,
        ["--wall-tilt-z" as string]: `${params.tiltZ ?? -1.3}deg`,
      }}
    >
      <div className="cwd-inner" key={playToken}>
        <div className="cwd-camera">
        <div className="cwd-breathe">
          <div className="cwd-wall">
            {rows.map((row, index) => {
              const set = row.cards.map((card, cardIndex) => (
                <Card key={`${index}-${cardIndex}`} card={card} showNotes={showNotes} />
              ));
              return (
                <div className="cwd-row" key={index} style={{ top: row.top }}>
                  <div className="cwd-track" style={{ ["--dur" as string]: `${row.duration}s` }}>
                    <div className="cwd-set" style={{ gap: row.gap, paddingRight: row.gap }}>
                      {set}
                    </div>
                    <div className="cwd-set" style={{ gap: row.gap, paddingRight: row.gap }} aria-hidden="true">
                      {row.cards.map((card, cardIndex) => (
                        <Card key={`b-${index}-${cardIndex}`} card={card} showNotes={showNotes} />
                      ))}
                    </div>
                    <div className="cwd-set" style={{ gap: row.gap, paddingRight: row.gap }} aria-hidden="true">
                      {row.cards.map((card, cardIndex) => (
                        <Card key={`c-${index}-${cardIndex}`} card={card} showNotes={showNotes} />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="cwd-vignette" aria-hidden="true" />
        <div className="cwd-grain" aria-hidden="true" />
      </div>
    </div>
  );
}
