// AI署名: 豆包 | 2026-12-02 | 立体书定格演示的程序化纸艺贴图（全部自绘，无第三方素材）

const PAL = {
  ink: "#1e1a16",
  cream: "#f2e9da",
  sticker: "#fbf6ec",
  gray: "#b3b1ab",
  grayMid: "#9b9994",
  navy: "#1f3349",
  gold: "#d8b25e",
  world: "#2f7f76",
  time: "#dfa03c",
  era: "#d0472f",
  style: "#33559f",
  sound: "#8a4a86",
  red: "#c63a2c",
  table: "#5a4231",
};

const KEYS = [PAL.world, PAL.time, PAL.era, PAL.style, PAL.sound];
const KEY_LABELS = ["世界观 · 故事", "时间跨度", "时代背景", "画面风格", "节奏 · 声音"];
const STYLE_NAMES = ["剪影", "网点", "像素", "霓虹"];
const STYLE_KEYS = ["silhouette", "halftone", "pixel", "neon"];
const ERAS = ["1925", "1965", "1995", "2035"];

const SERIF = '"STSong", "SimSun", "Songti SC", serif';
const HAND = '"KaiTi", "STKaiti", "Kaiti SC", serif';
const SANS = '"Microsoft YaHei", "PingFang SC", sans-serif';

// ---------------------------------------------------------------- 基础工具
function cv(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  const g = c.getContext("2d");
  return [c, g];
}

function stream(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash01(...keys) {
  let h = 0x9e3779b1;
  for (const k of keys) {
    let n = (k | 0) ^ 0x85ebca6b;
    n = Math.imul(n ^ (n >>> 15), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 13), 0x846ca68b);
    h ^= n;
    h = Math.imul(h + 0x632be5ab, 0x27d4eb2d);
  }
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function poly(g, pts) {
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}

// 纸张质感：底色 + 纤维 + 斑点
function paper(g, w, h, color, seed = 1, fibres = 1.1) {
  const r = stream(seed);
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320 * fibres; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.045)";
    g.lineWidth = 0.8 + r() * 1.1;
    const x = r() * w, y = r() * h, a = r() * Math.PI, l = 5 + r() * 16;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  for (let i = 0; i < 1400 * fibres; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
}

// 手剪纸边：带轻微波动的矩形路径
function cutRect(g, x, y, w, h, seed = 1, wobble = 1.2) {
  const r = stream(seed);
  const step = 90;
  const pts = [];
  for (let i = 0; i <= w; i += step) pts.push([x + i, y + (r() - 0.5) * wobble * 2]);
  for (let i = 0; i <= h; i += step) pts.push([x + w + (r() - 0.5) * wobble * 2, y + i]);
  for (let i = w; i >= 0; i -= step) pts.push([x + i, y + h + (r() - 0.5) * wobble * 2]);
  for (let i = h; i >= 0; i -= step) pts.push([x + (r() - 0.5) * wobble * 2, y + i]);
  poly(g, pts);
}

function cutFill(g, build, color, seed = 1, shadow = true) {
  g.beginPath();
  build(g);
  if (shadow) {
    g.save();
    g.shadowColor = "rgba(18,10,4,0.34)";
    g.shadowBlur = 9;
    g.shadowOffsetX = 2;
    g.shadowOffsetY = 4;
    g.fillStyle = color;
    g.fill();
    g.restore();
  } else {
    g.fillStyle = color;
    g.fill();
  }
  g.save();
  g.beginPath();
  build(g);
  g.clip();
  const r = stream(seed);
  for (let i = 0; i < 180; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.045)";
    g.lineWidth = 0.8 + r();
    const x = r() * g.canvas.width, y = r() * g.canvas.height, a = r() * Math.PI, l = 5 + r() * 13;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  g.restore();
}

// 立牌白边（纸偶剪影外的一圈白）
function stickerMargin(g, builds, margin) {
  g.save();
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = PAL.sticker;
  g.fillStyle = PAL.sticker;
  g.lineWidth = margin * 2;
  g.shadowColor = "rgba(18,10,4,0.26)";
  g.shadowBlur = 7;
  g.shadowOffsetY = 2;
  for (const b of builds) {
    g.beginPath();
    b(g);
    g.stroke();
    g.fill();
  }
  g.restore();
}

function label(g, text, x, y, { font = SERIF, size = 40, color = PAL.ink, spacing = 0, align = "center", weight = "normal" } = {}) {
  g.save();
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  const chars = [...text];
  const widths = chars.map((ch) => g.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  chars.forEach((ch, i) => {
    g.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  g.restore();
}

// 轻微做旧：把贴图局部擦薄
function distress(g, x, y, w, h, seed = 1, strength = 0.5) {
  const r = stream(seed);
  g.save();
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 900 * strength; i++) {
    g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.25})`;
    const px = x + r() * w, py = y + r() * h;
    g.beginPath();
    g.arc(px, py, 0.6 + r() * 2.4, 0, 6.283);
    g.fill();
  }
  g.restore();
}

// ---------------------------------------------------------------- 桌面 / 布面 / 纸
function drawTable(size = 1024) {
  const [c, g] = cv(size, size);
  const r = stream(4242);
  g.fillStyle = PAL.table;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const y0 = r() * size, amp = 3 + r() * 12, ph = r() * 6.283;
    g.strokeStyle = r() < 0.6 ? `rgba(32,20,10,${0.05 + r() * 0.13})` : `rgba(154,116,80,${0.04 + r() * 0.1})`;
    g.lineWidth = 1 + r() * 4;
    for (const off of [-size, 0, size]) {
      g.beginPath();
      for (let x = 0; x <= size; x += 24) {
        const y = y0 + off + Math.sin((x / size) * 6.283 * (1 + Math.floor(r() * 2)) + ph) * amp;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  for (let i = 0; i < 4200; i++) {
    g.fillStyle = `rgba(18,10,4,${r() * 0.1})`;
    g.fillRect(r() * size, r() * size, 1 + r() * 2, 1);
  }
  return c;
}

function drawCloth(withTitle = false, w = 1024, h = 512) {
  const [c, g] = cv(w, h);
  const r = stream(77);
  g.fillStyle = PAL.navy;
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) {
    g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.03})`;
    g.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 3) {
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`;
    g.fillRect(x, 0, 1, h);
  }
  if (withTitle) {
    g.strokeStyle = PAL.gold;
    g.lineWidth = w / 240;
    g.strokeRect(w * 0.07, h * 0.11, w * 0.86, h * 0.78);
    g.lineWidth = w / 620;
    g.strokeRect(w * 0.09, h * 0.14, w * 0.82, h * 0.72);
    label(g, "豆包 · 创作约束", w / 2, h * 0.42, { size: w / 13.5, color: PAL.gold, spacing: w / 200, weight: "bold" });
    label(g, "A POP-UP BOOK OF CONSTRAINTS", w / 2, h * 0.55, { font: SANS, size: w / 46, color: PAL.gold, spacing: w / 420 });
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(w / 2 + (i - 2) * w * 0.052, h * 0.68, w / 96, 0, 6.283);
      g.fillStyle = KEYS[i];
      g.fill();
    }
    distress(g, 0, 0, w, h, 9, 0.35);
  }
  return c;
}

function drawPaper(w, h, color, seed) {
  const [c, g] = cv(w, h);
  paper(g, w, h, color, seed);
  return c;
}

// ---------------------------------------------------------------- 世界层：卷轴、海浪、沙丘、人物、灯塔
function drawWorld(w = 2048, h = 960) {
  const [c, g] = cv(w, h);
  const r = stream(1201);
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#e9e2d0");
  sky.addColorStop(0.42, "#cfd8c9");
  sky.addColorStop(1, "#9dbdb3");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  // 太阳
  g.beginPath();
  g.arc(w * 0.72, h * 0.3, w * 0.055, 0, 6.283);
  g.fillStyle = "rgba(216,178,94,0.85)";
  g.fill();
  // 海：分层纸带
  const seaY = h * 0.56;
  const bands = [
    ["#5f9d95", 0.0],
    ["#488b85", 0.16],
    ["#356f6d", 0.34],
    ["#285a5c", 0.56],
  ];
  bands.forEach(([col, k], i) => {
    g.beginPath();
    g.moveTo(0, seaY + k * h * 0.4);
    for (let x = 0; x <= w; x += 48) {
      g.lineTo(x, seaY + k * h * 0.4 + Math.sin(x / 210 + i * 1.4) * 10);
    }
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fillStyle = col;
    g.fill();
  });
  // 浪线
  for (let i = 0; i < 26; i++) {
    const y = seaY + 24 + r() * (h - seaY - 40);
    g.strokeStyle = `rgba(242,233,218,${0.1 + r() * 0.24})`;
    g.lineWidth = 1.6 + r() * 2.4;
    g.beginPath();
    for (let x = -20; x <= w + 20; x += 34) g.lineTo(x, y + Math.sin(x / 70 + i) * 3.5);
    g.stroke();
  }
  // 远岸沙丘
  g.beginPath();
  g.moveTo(0, seaY + 4);
  for (let x = 0; x <= w; x += 40) g.lineTo(x, seaY + 4 - Math.abs(Math.sin(x / 330 + 0.7)) * h * 0.1);
  g.lineTo(w, seaY + 4);
  g.fillStyle = "#d9c8a4";
  g.fill();
  // 灯塔
  const lx = w * 0.13, ly = seaY - h * 0.02;
  g.fillStyle = PAL.ink;
  g.beginPath();
  poly(g, [[lx - w * 0.012, ly], [lx - w * 0.007, ly - h * 0.17], [lx + w * 0.007, ly - h * 0.17], [lx + w * 0.012, ly]]);
  g.fill();
  g.beginPath();
  g.rect(lx - w * 0.013, ly - h * 0.205, w * 0.026, h * 0.04);
  g.fillStyle = PAL.red;
  g.fill();
  // 纸纹
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
  return c;
}

function drawWaves(w = 2048, h = 260) {
  const [c, g] = cv(w, h);
  const r = stream(1311);
  const colors = ["#3f7d79", "#57a09a", "#7fbdb4"];
  colors.forEach((col, i) => {
    const build = (gg) => {
      gg.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        const y = h * (0.42 + i * 0.14) + Math.sin(x / 150 + i * 2) * 14 + Math.sin(x / 47 + i) * 4;
        gg.lineTo(x, y);
      }
      gg.lineTo(w, h);
      gg.closePath();
    };
    g.save();
    g.shadowColor = "rgba(18,10,4,0.3)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 3;
    g.fillStyle = col;
    g.beginPath();
    build(g);
    g.fill();
    g.restore();
    g.save();
    g.beginPath();
    build(g);
    g.clip();
    for (let k = 0; k < 120; k++) {
      g.strokeStyle = `rgba(242,233,218,${0.06 + r() * 0.14})`;
      g.lineWidth = 1.5;
      g.beginPath();
      for (let x = 0; x <= w; x += 60) g.lineTo(x, h * (0.5 + i * 0.14) + Math.sin(x / 120 + k) * 5);
      g.stroke();
    }
    g.restore();
  });
  return c;
}

function drawDunes(w = 2048, h = 190) {
  const [c, g] = cv(w, h);
  const r = stream(1321);
  [
    ["#cbbb96", 0.16],
    ["#b9a67f", 0.3],
  ].forEach(([col, k], i) => {
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 30) g.lineTo(x, h * k + Math.sin(x / 260 + i * 1.9) * 22 + Math.sin(x / 88) * 6);
    g.lineTo(w, h);
    g.closePath();
    g.save();
    g.shadowColor = "rgba(18,10,4,0.28)";
    g.shadowBlur = 7;
    g.shadowOffsetY = 2;
    g.fillStyle = col;
    g.fill();
    g.restore();
  });
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1, 1);
  }
  return c;
}

function drawGirl(w = 256, h = 512) {
  const [c, g] = cv(w, h);
  const s = w / 256;
  const build = (g2) => {
    // 裙摆
    g2.beginPath();
    poly(g2, [[128, 210], [92, 300], [78, 470], [178, 470], [164, 300], [128, 210]]);
  };
  const head = (g2) => {
    g2.beginPath();
    g2.arc(128, 176, 34, 0, 6.283);
  };
  const arm = (g2) => {
    g2.beginPath();
    poly(g2, [[96, 246], [78, 250], [56, 322], [74, 330]]);
  };
  const lantern = (g2) => {
    g2.beginPath();
    g2.rect(44, 332, 34, 44);
  };
  const builds = [build, head, arm, lantern];
  g.save();
    g.scale(1, 1);
  g.restore();
  stickerMargin(g, builds, 9 * s);
  g.fillStyle = PAL.ink;
  g.beginPath(); head(g); g.fill();
  g.fillStyle = PAL.era;
  g.beginPath(); build(g); g.fill();
  g.fillStyle = PAL.ink;
  g.beginPath(); poly(g, [[120, 210], [128, 210], [134, 300], [130, 470], [126, 470], [122, 300]]); g.fill();
  g.fillStyle = PAL.ink;
  g.beginPath(); arm(g); g.fill();
  g.fillStyle = PAL.gold;
  g.beginPath(); lantern(g); g.fill();
  g.strokeStyle = "rgba(30,26,22,0.55)";
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(61, 332); g.lineTo(28, 300); g.stroke();
  return c;
}

// ---------------------------------------------------------------- 镜头层：四格胶片 + 时代 + 画风
function eraShapes(i) {
  // 每个时代一组城市剪影（x,y,w,h 以 0–1 归一）
  const base = [
    { t: "poly", pts: [[0.02, 0.92], [0.1, 0.92], [0.1, 0.62], [0.16, 0.62], [0.16, 0.92]], l: 0 },
    { t: "poly", pts: [[0.18, 0.92], [0.3, 0.92], [0.3, 0.5], [0.24, 0.44], [0.18, 0.5]], l: 0 },
    { t: "rect", x: 0.34, y: 0.72, w: 0.1, h: 0.2, l: 0 },
    { t: "rect", x: 0.07, y: 0.92, w: 0.86, h: 0.08, l: 0 },
    { t: "circle", x: 0.66, y: 0.3, r: 0.05, l: 1 },
  ];
  if (i === 0) {
    base.push(
      { t: "poly", pts: [[0.46, 0.92], [0.62, 0.92], [0.62, 0.66], [0.58, 0.66], [0.58, 0.72], [0.5, 0.72], [0.5, 0.66], [0.46, 0.66]], l: 1 },
      { t: "rect", x: 0.3, y: 0.84, w: 0.2, h: 0.08, l: 1 },
      { t: "circle", x: 0.62, y: 0.9, r: 0.035, l: 1 },
      { t: "circle", x: 0.66, y: 0.9, r: 0.035, l: 1 }
    );
  } else if (i === 1) {
    base.push(
      { t: "rect", x: 0.42, y: 0.62, w: 0.04, h: 0.3, l: 1 },
      { t: "rect", x: 0.4, y: 0.56, w: 0.08, h: 0.08, l: 1 },
      { t: "rect", x: 0.72, y: 0.8, w: 0.18, h: 0.12, l: 1 },
      { t: "rect", x: 0.76, y: 0.74, w: 0.1, h: 0.07, l: 1 }
    );
  } else if (i === 2) {
    base.push(
      { t: "rect", x: 0.44, y: 0.6, w: 0.2, h: 0.16, l: 1 },
      { t: "rect", x: 0.48, y: 0.76, w: 0.12, h: 0.05, l: 1 },
      { t: "rect", x: 0.22, y: 0.34, w: 0.07, h: 0.14, l: 1 },
      { t: "circle", x: 0.75, y: 0.7, r: 0.035, l: 1 }
    );
  } else {
    base.push(
      { t: "rect", x: 0.44, y: 0.18, w: 0.12, h: 0.34, l: 1 },
      { t: "rect", x: 0.46, y: 0.14, w: 0.08, h: 0.05, l: 1 },
      { t: "rect", x: 0.7, y: 0.74, w: 0.16, h: 0.05, l: 1 },
      { t: "circle", x: 0.78, y: 0.24, r: 0.03, l: 1 },
      { t: "circle", x: 0.62, y: 0.16, r: 0.025, l: 1 }
    );
  }
  return base;
}

function fillShapes(g, shapes, w, h, colorFor, layerFilter) {
  shapes.forEach((s) => {
    if (layerFilter != null && s.l !== layerFilter) return;
    g.fillStyle = colorFor(s);
    g.beginPath();
    if (s.t === "rect") g.rect(s.x * w, s.y * h, s.w * w, s.h * h);
    else if (s.t === "circle") g.arc(s.x * w, s.y * h, s.r * w, 0, 6.283);
    else poly(g, s.pts.map(([x, y]) => [x * w, y * h]));
    g.fill();
  });
}

function drawShot(eraIdx, styleKey, w = 908, h = 525) {
  const [c, g] = cv(w, h);
  const r = stream(2000 + eraIdx * 31 + STYLE_KEYS.indexOf(styleKey));
  const shapes = eraShapes(eraIdx);
  const horizon = h * 0.66;

  if (styleKey === "silhouette") {
    g.fillStyle = PAL.cream;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(216,178,94,0.5)";
    g.beginPath();
    g.arc(w * 0.66, h * 0.3, w * 0.06, 0, 6.283);
    g.fill();
    g.fillStyle = "#cfc3a8";
    g.fillRect(0, horizon, w, h - horizon);
    fillShapes(g, shapes, w, h, () => PAL.ink, 0);
    fillShapes(g, shapes, w, h, () => PAL.ink, 1);
  } else if (styleKey === "halftone") {
    g.fillStyle = PAL.cream;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#8d8877";
    g.fillRect(0, horizon, w, h - horizon);
    const dot = (col) => {
      const step = 9;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          g.fillStyle = col;
          g.beginPath();
          g.arc(x + (y / step) % 2 * 4.5, y, 2.6, 0, 6.283);
          g.fill();
        }
      }
    };
    g.save();
    g.globalAlpha = 0.75;
    dot(PAL.ink);
    g.restore();
    g.save();
    g.globalCompositeOperation = "destination-in";
    g.beginPath();
    g.rect(0, 0, w, h);
    g.fill();
    g.restore();
    // 主体重新压深
    g.save();
    g.globalAlpha = 0.9;
    fillShapes(g, shapes, w, h, () => PAL.ink, 0);
    fillShapes(g, shapes, w, h, () => PAL.ink, 1);
    g.restore();
  } else if (styleKey === "pixel") {
    g.fillStyle = "#2a3330";
    g.fillRect(0, 0, w, h);
    const px = 14;
    const block = (s) => {
      if (s.t === "rect") {
        for (let x = 0; x < s.w * w; x += px) for (let y = 0; y < s.h * h; y += px) {
          g.fillStyle = s.l === 0 ? "#e7dcc4" : PAL.time;
          g.fillRect(Math.round((s.x * w + x) / px) * px, Math.round((s.y * h + y) / px) * px, px - 1, px - 1);
        }
      } else if (s.t === "circle") {
        for (let a = 0; a < 6.283; a += 0.12) for (let rr2 = 0; rr2 < s.r * w; rr2 += px) {
          g.fillStyle = "#e7dcc4";
          g.fillRect(Math.round((s.x * w + Math.cos(a) * rr2) / px) * px, Math.round((s.y * h + Math.sin(a) * rr2) / px) * px, px - 1, px - 1);
        }
      } else {
        const bb = s.pts.reduce((acc, [x, y]) => [Math.min(acc[0], x), Math.min(acc[1], y), Math.max(acc[2], x), Math.max(acc[3], y)], [9, 9, -9, -9]);
        for (let x = bb[0]; x < bb[2]; x += px / w) for (let y = bb[1]; y < bb[3]; y += px / h) {
          g.fillStyle = s.l === 0 ? "#e7dcc4" : PAL.time;
          g.fillRect(Math.round(x * w / px) * px, Math.round(y * h / px) * px, px - 1, px - 1);
        }
      }
    };
    shapes.forEach(block);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = "rgba(255,255,255,0.4)";
      g.fillRect(Math.floor(r() * w / px) * px, Math.floor(r() * h / px) * px, px - 1, 2);
    }
  } else {
    g.fillStyle = "#1b1a24";
    g.fillRect(0, 0, w, h);
    g.save();
    g.lineWidth = 3;
    g.strokeStyle = PAL.style;
    g.shadowColor = PAL.style;
    g.shadowBlur = 16;
    shapes.forEach((s) => {
      g.beginPath();
      if (s.t === "rect") g.rect(s.x * w, s.y * h, s.w * w, s.h * h);
      else if (s.t === "circle") g.arc(s.x * w, s.y * h, s.r * w, 0, 6.283);
      else poly(g, s.pts.map(([x, y]) => [x * w, y * h]));
      g.stroke();
    });
    g.restore();
    g.strokeStyle = "rgba(216,178,94,0.9)";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, horizon);
    g.lineTo(w, horizon);
    g.stroke();
  }

  // 胶片颗粒
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.06})`;
    g.fillRect(r() * w, r() * h, 1, 1);
  }
  return c;
}

function drawGrille(i, w = 40, h = 40) {
  const [c, g] = cv(w, h);
  g.fillStyle = PAL.ink;
  g.fillRect(0, 0, w, h);
  g.fillStyle = PAL.sticker;
  g.beginPath();
  rr(g, w * 0.22, h * 0.08, w * 0.56, h * 0.7, 3);
  g.fill();
  return c;
}

function drawShotHole(w = 40, h = 44) {
  const [c, g] = cv(w, h);
  g.fillStyle = PAL.ink;
  g.fillRect(0, 0, w, h);
  return c;
}

function drawProp(i, w = 512, h = 410) {
  const [c, g] = cv(w, h);
  const ink = PAL.ink;
  const builds = [];
  if (i === 0) {
    builds.push((gg) => { gg.beginPath(); gg.moveTo(w * 0.5, h * 0.1); gg.lineTo(w * 0.5, h * 0.06); gg.lineTo(w * 0.6, h * 0.06); gg.lineTo(w * 0.6, h * 0.12); gg.lineTo(w * 0.5, h * 0.12); gg.closePath(); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.44, h * 0.1, w * 0.12, h * 0.3); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.4, h * 0.36, w * 0.2, h * 0.5); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.3, h * 0.84, w * 0.4, h * 0.08); });
  } else if (i === 1) {
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.28, h * 0.42, w * 0.44, h * 0.38); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.16, h * 0.8, w * 0.68, h * 0.1); });
    builds.push((gg) => { gg.beginPath(); gg.moveTo(w * 0.5, h * 0.02); gg.lineTo(w * 0.5, h * 0.16); gg.closePath(); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.34, h * 0.18, w * 0.32, h * 0.24); });
  } else if (i === 2) {
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.24, h * 0.28, w * 0.52, h * 0.42); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.3, h * 0.34, w * 0.4, h * 0.26); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.36, h * 0.7, w * 0.07, h * 0.16); gg.rect(w * 0.57, h * 0.7, w * 0.07, h * 0.16); });
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.28, h * 0.86, w * 0.44, h * 0.06); });
  } else {
    builds.push((gg) => { gg.beginPath(); gg.rect(w * 0.34, h * 0.34, w * 0.32, h * 0.1); });
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      builds.push((gg) => {
        gg.beginPath();
        gg.moveTo(w * 0.5 + dx * w * 0.16, h * 0.39);
        gg.lineTo(w * 0.5 + dx * w * 0.3, h * 0.39 + dy * h * 0.06);
      });
      builds.push((gg) => {
        gg.beginPath();
        gg.arc(w * 0.5 + dx * w * 0.3, h * 0.39 + dy * h * 0.06, w * 0.055, 0, 6.283);
      });
    }
  }
  stickerMargin(g, builds, 8);
  g.fillStyle = ink;
  builds.forEach((b, k) => {
    if (k === 2 && i !== 2 && i !== 1) return;
    g.beginPath();
    b(g);
    g.fill();
  });
  const tint = KEYS[i] || PAL.gold;
  g.fillStyle = tint;
  if (i === 0) { g.beginPath(); g.rect(w * 0.44, h * 0.16, w * 0.12, h * 0.16); g.fill(); }
  if (i === 1) { g.beginPath(); g.rect(w * 0.34, h * 0.22, w * 0.32, h * 0.16); g.fill(); }
  if (i === 2) { g.beginPath(); g.rect(w * 0.33, h * 0.37, w * 0.34, h * 0.18); g.fill(); }
  if (i === 3) {
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.beginPath();
      g.arc(w * 0.5 + dx * w * 0.3, h * 0.39 + dy * h * 0.06, w * 0.05, 0, 6.283);
      g.fill();
    }
  }
  return c;
}

function drawHornPaper(w = 512, h = 512) {
  const [c, g] = cv(w, h);
  paper(g, w, h, PAL.time, 3001);
  for (let i = 0; i < 8; i++) {
    g.strokeStyle = "rgba(30,26,22,0.18)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, (i / 8) * h);
    g.lineTo(w, (i / 8) * h + 12);
    g.stroke();
  }
  return c;
}

function drawWaveform(w = 1024, h = 320) {
  const [c, g] = cv(w, h);
  const r = stream(3101);
  const bars = 46;
  for (let i = 0; i < bars; i++) {
    const bw = w / bars;
    const hh = (0.18 + r() * 0.62) * h;
    const x = i * bw + bw * 0.22;
    g.fillStyle = i % 3 === 0 ? PAL.sound : PAL.ink;
    g.fillRect(x, h * 0.5 - hh / 2, bw * 0.56, hh);
  }
  g.strokeStyle = "rgba(30,26,22,0.4)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, h * 0.5);
  g.lineTo(w, h * 0.5);
  g.stroke();
  return c;
}

// 胶片框：约束色边框 + 两侧齿孔 + 画面开窗（透明区域留给画面贴图）
function drawPanelFrame(i, w = 1024, h = 860) {
  const [c, g] = cv(w, h);
  const col = KEYS[i];
  g.save();
  g.shadowColor = "rgba(18,10,4,0.34)";
  g.shadowBlur = 12;
  g.shadowOffsetY = 5;
  g.fillStyle = col;
  g.fillRect(0, 0, w, h);
  g.restore();
  // 内圈米白
  g.fillStyle = PAL.cream;
  g.fillRect(24, 24, w - 48, h - 48);
  // 齿孔
  g.fillStyle = PAL.ink;
  for (let y = 60; y < h - 60; y += 96) {
    g.beginPath();
    rr(g, 34, y, 22, 52, 6);
    g.fill();
    g.beginPath();
    rr(g, w - 56, y, 22, 52, 6);
    g.fill();
  }
  // 编号与约束色块
  label(g, String(i + 1).padStart(2, "0"), w - 96, 74, { font: SANS, size: 44, color: col, spacing: 4, weight: "bold" });
  g.fillStyle = col;
  g.fillRect(96, 62, 6, 40);
  return c;
}

function drawFlagTexture(w = 256, h = 256) {
  const [c, g] = cv(w, h);
  g.beginPath();
  poly(g, [[0, 0], [w, h * 0.12], [w * 0.86, h * 0.5], [w, h * 0.88], [0, h]]);
  g.fillStyle = PAL.ink;
  g.fill();
  g.fillStyle = PAL.sound;
  g.beginPath();
  poly(g, [[0, h * 0.32], [w * 0.7, h * 0.4], [w * 0.62, h * 0.6], [w * 0.7, h * 0.7], [0, h * 0.78]]);
  g.fill();
  return c;
}

// ---------------------------------------------------------------- 拉条 / 标签 / 勾选
function drawTab(i, w = 128, h = 512) {
  const [c, g] = cv(w, h);
  paper(g, w, h, KEYS[i], 4000 + i, 1.4);
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.fillRect(0, h * 0.86, w, h * 0.14);
  label(g, String(i + 1), w / 2, h * 0.12, { size: w * 0.4, color: PAL.sticker, spacing: 0, weight: "bold" });
  for (let k = 0; k < 6; k++) {
    g.fillStyle = "rgba(0,0,0,0.05)";
    g.fillRect(0, h * (0.3 + k * 0.09), w, 2);
  }
  return c;
}

function drawTag(i, w = 1024, h = 400) {
  const [c, g] = cv(w, h);
  const r = stream(4100 + i);
  const build = (gg) => {
    gg.beginPath();
    poly(gg, [[54, 12], [w - 12 + (r() - 0.5) * 6, 10], [w - 10, h - 12], [56, h - 10 + (r() - 0.5) * 6], [10, h / 2 + (r() - 0.5) * 8]]);
  };
  cutFill(g, build, PAL.cream, 4200 + i);
  g.beginPath();
  g.arc(52, h / 2, 15, 0, 6.283);
  g.fillStyle = KEYS[i];
  g.fill();
  g.fillStyle = KEYS[i];
  g.beginPath();
  rr(g, 16, 16, 8, h - 32, 3);
  g.fill();
  label(g, KEY_LABELS[i], w * 0.5 + 24, h * 0.46, { size: h * 0.3, color: PAL.ink, spacing: h * 0.011, weight: "bold" });
  g.strokeStyle = "rgba(30,26,22,0.22)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(w * 0.14, h * 0.76);
  g.lineTo(w * 0.86, h * 0.76);
  g.stroke();
  return c;
}

function drawCheck(w = 256, h = 256) {
  const [c, g] = cv(w, h);
  g.beginPath();
  g.arc(w / 2, h / 2, w * 0.42, 0, 6.283);
  g.fillStyle = PAL.ink;
  g.fill();
  g.strokeStyle = PAL.sticker;
  g.lineWidth = w * 0.11;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(w * 0.28, h * 0.52);
  g.lineTo(w * 0.44, h * 0.68);
  g.lineTo(w * 0.74, h * 0.32);
  g.stroke();
  return c;
}

// ---------------------------------------------------------------- 机器 / 提示词页 / 灰页 / 印章
function cardboard(g, w, h, seed, base = "#9c9a94") {
  const r = stream(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 12) {
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.03})`;
    g.fillRect(x, 0, 4, h);
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1);
  }
}

function drawMachineFront(w = 1024, h = 800) {
  const [c, g] = cv(w, h);
  cardboard(g, w, h, 31);
  // 中文在上、英文在下，中间留至少 0.6 倍英文行高的空隙，避免任何重叠
  label(g, "一句话", w / 2, h * 0.27, { size: w * 0.17, color: PAL.ink, spacing: w * 0.022, weight: "bold" });
  g.strokeStyle = "rgba(30,26,22,0.45)";
  g.lineWidth = w * 0.006;
  g.beginPath();
  g.moveTo(w * 0.5 - w * 0.14, h * 0.375);
  g.lineTo(w * 0.5 + w * 0.14, h * 0.375);
  g.stroke();
  label(g, "ONE LINE IN", w / 2, h * 0.445, { font: SANS, size: w * 0.048, color: "#3d3833", spacing: w * 0.01 });
  g.fillStyle = "#191512";
  g.beginPath();
  rr(g, w * 0.16, h * 0.68, w * 0.68, h * 0.08, 10);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.14)";
  g.fillRect(w * 0.17, h * 0.77, w * 0.66, 4);
  for (const [x, y] of [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]]) {
    g.beginPath();
    g.arc(w * x, h * y, w * 0.014, 0, 6.283);
    g.fillStyle = "#67645f";
    g.fill();
  }
  distress(g, 0, 0, w, h, 33, 0.4);
  return c;
}

function drawMachineTop(w = 1024, h = 740) {
  const [c, g] = cv(w, h);
  cardboard(g, w, h, 41);
  g.fillStyle = "#191512";
  g.beginPath();
  rr(g, w * 0.1, h / 2 - h * 0.05, w * 0.8, h * 0.1, 10);
  g.fill();
  label(g, "提示词入口", w / 2, h * 0.74, { font: SANS, size: w * 0.062, color: "#3d3833", spacing: w * 0.008 });
  return c;
}

function drawMachineSide(w = 740, h = 800) {
  const [c, g] = cv(w, h);
  cardboard(g, w, h, 51);
  return c;
}

function drawDial(w = 256) {
  const [c, g] = cv(w, w);
  g.beginPath();
  g.arc(w / 2, w / 2, w / 2 - 5, 0, 6.283);
  g.fillStyle = PAL.cream;
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = "#2a2622";
  g.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.8 + (1.4 * i) / 8);
    g.beginPath();
    g.moveTo(w / 2 + Math.cos(a) * w * 0.31, w / 2 + Math.sin(a) * w * 0.31);
    g.lineTo(w / 2 + Math.cos(a) * w * 0.4, w / 2 + Math.sin(a) * w * 0.4);
    g.lineWidth = 5;
    g.stroke();
  }
  return c;
}

function drawPromptSheet(w = 900, h = 560) {
  const [c, g] = cv(w, h);
  cutFill(g, (gg) => { cutRect(gg, 8, 8, w - 16, h - 16, 21, 2.4); }, "#f6f0e4", 22);
  label(g, "一句话", w * 0.09, h * 0.17, { font: HAND, size: h * 0.11, color: "#6d655c", align: "left" });
  g.strokeStyle = "rgba(109,101,92,0.4)";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(w * 0.09, h * 0.24);
  g.lineTo(w * 0.91, h * 0.24);
  g.stroke();
  label(g, "海边，女孩，电影感", w / 2, h * 0.53, { font: HAND, size: h * 0.17, color: PAL.ink });
  g.strokeStyle = "#4b4640";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(w * 0.12, h * 0.68);
  g.bezierCurveTo(w * 0.3, h * 0.72, w * 0.62, h * 0.66, w * 0.88, h * 0.7);
  g.stroke();
  return c;
}

function drawAveragePage(w = 768, h = 540, seed = 61) {
  const [c, g] = cv(w, h);
  const r = stream(seed);
  cutFill(g, (gg) => { cutRect(gg, 6, 6, w - 12, h - 12, seed, 1.2); }, "#bcbab4", seed + 1);
  const px = w * 0.09, py = h * 0.1, pw = w * 0.82, ph = h * 0.55;
  g.fillStyle = "#a9a7a1";
  g.fillRect(px, py, pw, ph);
  g.fillStyle = "#9d9b96";
  g.fillRect(px, py + ph * 0.6, pw, ph * 0.4);
  g.fillStyle = "#b3b1ab";
  g.beginPath();
  g.arc(px + pw * 0.72, py + ph * 0.3, w * 0.045, 0, 6.283);
  g.fill();
  g.fillStyle = "#8f8d88";
  const gx = px + pw * 0.36, gy = py + ph * 0.9;
  g.beginPath();
  g.arc(gx, gy - ph * 0.4, w * 0.021, 0, 6.283);
  g.fill();
  g.beginPath();
  poly(g, [[gx - w * 0.03, gy - ph * 0.33], [gx + w * 0.03, gy - ph * 0.33], [gx + w * 0.04, gy - ph * 0.1], [gx - w * 0.04, gy - ph * 0.1]]);
  g.fill();
  g.fillStyle = "#a3a19b";
  for (let i = 0; i < 3; i++) g.fillRect(px, py + ph + h * 0.09 + i * h * 0.08, pw * (0.9 - i * 0.22), h * 0.034);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 1, 1);
  }
  return c;
}

function drawStampMark(w = 512) {
  const [c, g] = cv(w, w);
  g.strokeStyle = PAL.red;
  g.lineCap = "round";
  g.lineWidth = w * 0.066;
  g.beginPath();
  g.arc(w / 2, w / 2, w / 2 - w * 0.08, 0, 6.283);
  g.stroke();
  g.lineWidth = w * 0.1;
  g.beginPath();
  g.moveTo(w * 0.3, w * 0.3);
  g.lineTo(w * 0.7, w * 0.7);
  g.moveTo(w * 0.7, w * 0.3);
  g.lineTo(w * 0.3, w * 0.7);
  g.stroke();
  distress(g, 0, 0, w, w, 12, 1.2);
  return c;
}

function drawAvgTag(w = 640, h = 260) {
  const [c, g] = cv(w, h);
  cutFill(g, (gg) => { poly(gg, [[70, 10], [w - 10, 10], [w - 10, h - 10], [70, h - 10], [10, h / 2]]); }, "#e9e4da", 72);
  g.beginPath();
  g.arc(58, h / 2, w * 0.028, 0, 6.283);
  g.fillStyle = "#5a5550";
  g.fill();
  label(g, "平均水平", w * 0.56, h / 2 + 4, { size: h * 0.4, color: "#3b3834", spacing: h * 0.018, weight: "bold" });
  return c;
}

function drawNeq(w = 512, h = 512) {
  const [c, g] = cv(w, h);
  g.save();
  g.translate(w * 0.5, h * 0.5);
  g.rotate(-0.17);
  g.fillStyle = PAL.red;
  g.beginPath();
  rr(g, -w * 0.34, -h * 0.13, w * 0.68, h * 0.055, h * 0.027);
  g.fill();
  g.beginPath();
  rr(g, -w * 0.34, h * 0.075, w * 0.68, h * 0.055, h * 0.027);
  g.fill();
  g.lineCap = "round";
  g.strokeStyle = PAL.red;
  g.lineWidth = h * 0.055;
  g.beginPath();
  g.moveTo(-w * 0.27, h * 0.24);
  g.lineTo(w * 0.27, -h * 0.24);
  g.stroke();
  g.restore();
  return c;
}

// ---------------------------------------------------------------- 对话道具
function drawTentCard(which, w = 640, h = 400) {
  const [c, g] = cv(w, h);
  cutFill(g, (gg) => { poly(gg, [[w * 0.06, h * 0.96], [w * 0.06, h * 0.2], [w / 2, h * 0.04], [w * 0.94, h * 0.2], [w * 0.94, h * 0.96]]); }, which === "me" ? "#e6dcc8" : PAL.cream, which === "me" ? 81 : 82);
  g.fillStyle = which === "me" ? "#8d8778" : PAL.gold;
  g.beginPath();
  rr(g, w * 0.08, h * 0.2, w * 0.84, h * 0.06, 4);
  g.fill();
  label(g, which === "me" ? "我" : "豆包", w / 2, h * 0.56, { size: h * 0.34, color: PAL.ink, spacing: h * 0.03, weight: "bold" });
  label(g, which === "me" ? "ME" : "DOUBAO", w / 2, h * 0.82, { font: SANS, size: h * 0.07, color: "#4a4540", spacing: h * 0.01 });
  return c;
}

const BUBBLE_TEXT = [
  "先定世界观：海边、灯塔、1980 年代",
  "时间跨度拉长到四十年",
  "四个镜头，四个时代",
  "画面风格按镜头换：剪影／网点／像素／霓虹",
  "剪辑跟着八音盒的拍子走",
];

function drawBubble(k, w = 700, h = 520) {
  const [c, g] = cv(w, h);
  const me = k % 2 === 0;
  const build = (gg) => {
    gg.beginPath();
    rr(gg, w * 0.05, h * 0.08, w * 0.9, h * 0.62, 26);
    if (me) poly(gg, [[w * 0.16, h * 0.7], [w * 0.12, h * 0.86], [w * 0.3, h * 0.7]]);
    else poly(gg, [[w * 0.84, h * 0.7], [w * 0.88, h * 0.86], [w * 0.7, h * 0.7]]);
  };
  cutFill(g, build, me ? "#ece3d1" : PAL.sticker, 500 + k);
  g.fillStyle = me ? "#b9b3a4" : PAL.gold;
  g.beginPath();
  rr(g, w * 0.09, h * 0.15, w * 0.06, h * 0.05, 3);
  g.fill();
  const text = BUBBLE_TEXT[k];
  const size = Math.min(h * 0.13, (w * 0.78) / Math.max(6, text.length * 0.92));
  label(g, text.length > 13 ? text.slice(0, 12) : text, w / 2, h * 0.42, { font: HAND, size, color: PAL.ink });
  if (text.length > 13) label(g, text.slice(12), w / 2, h * 0.56, { font: HAND, size, color: PAL.ink });
  label(g, me ? "我" : "豆包", me ? w * 0.14 : w * 0.86, h * 0.15 + h * 0.026, { font: SANS, size: h * 0.06, color: "#5a5550" });
  return c;
}

// 一笔一笔写出来的「正」：五轮对话，五笔写完一个字。画在一张小纸片上，避免像浮在桌上的划痕
function drawTally(n, w = 512, h = 512) {
  const [c, g] = cv(w, h);
  const r = stream(9091);
  g.save();
  g.translate(w * 0.5, h * 0.5);
  g.rotate(-0.03);
  g.fillStyle = "#efe6d6";
  g.beginPath();
  g.moveTo(-w * 0.30, -h * 0.28);
  g.lineTo(w * 0.30, -h * 0.29);
  g.lineTo(w * 0.295, h * 0.29);
  g.lineTo(-w * 0.30, h * 0.28);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(30,26,22,0.28)";
  g.lineWidth = 2;
  g.stroke();
  g.restore();

  const strokes = Math.max(0, Math.min(5, n));
  // 全部笔画必须落在纸片范围内（纸片占 0.22–0.79 高度），否则笔划会飘在纸外
  const bx = 0.265, by = 0.30, bw = 0.465, bh = 0.40;
  g.lineCap = "round";
  g.strokeStyle = "#241f1a";
  g.lineWidth = w * 0.036;
  // 正：一（上横）、丨（中竖）、一（左短横）、丨（左短竖）、一（下横）
  const segs = [
    [[bx, by], [bx + bw, by]],
    [[bx + bw * 0.5, by - 0.01], [bx + bw * 0.5, by + bh]],
    [[bx, by + bh * 0.52], [bx + bw * 0.5, by + bh * 0.52]],
    [[bx + bw * 0.06, by + bh * 0.52], [bx + bw * 0.06, by + bh]],
    [[bx - 0.02, by + bh], [bx + bw + 0.02, by + bh]],
  ];
  for (let i = 0; i < strokes; i++) {
    const [a, b] = segs[i];
    g.beginPath();
    g.moveTo(w * a[0] + (r() - 0.5) * 5, h * a[1] + (r() - 0.5) * 5);
    g.lineTo(w * b[0] + (r() - 0.5) * 5, h * b[1] + (r() - 0.5) * 5);
    g.stroke();
  }
  return c;
}

function drawCaptionStrip(w = 1600, h = 200) {
  const [c, g] = cv(w, h);
  const r = stream(6001);
  const pts = [];
  for (let x = 0; x <= w; x += 120) pts.push([x, 8 + r() * 6]);
  pts.push([w, 8]);
  for (let y = 0; y <= h; y += 40) pts.push([w - 4, y]);
  for (let x = w; x >= 0; x -= 120) pts.push([x, h - 8 - r() * 6]);
  pts.push([0, h - 8]);
  for (let y = h; y >= 0; y -= 40) pts.push([4, y]);
  g.beginPath();
  poly(g, pts);
  g.fillStyle = PAL.cream;
  g.fill();
  return c;
}

// 经典脚本挂载（file:// 直接打开也能用）
window.PaperArt = {
  PAL, KEYS, KEY_LABELS, STYLE_NAMES, ERAS,
  drawAveragePage,
  drawAvgTag,
  drawBubble,
  drawCaptionStrip,
  drawCheck,
  drawCloth,
  drawDial,
  drawDunes,
  drawFlagTexture,
  drawGirl,
  drawGrille,
  drawHornPaper,
  drawMachineFront,
  drawMachineSide,
  drawMachineTop,
  drawNeq,
  drawPanelFrame,
  drawPaper,
  drawPromptSheet,
  drawProp,
  drawShot,
  drawShotHole,
  drawStampMark,
  drawTab,
  drawTable,
  drawTag,
  drawTally,
  drawTentCard,
  drawWaveform,
  drawWaves,
  drawWorld,
};

