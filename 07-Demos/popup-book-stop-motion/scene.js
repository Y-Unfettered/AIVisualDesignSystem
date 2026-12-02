// AI署名: 豆包 | 2026-12-02 | 立体书定格场景：纸艺布景、五维手作参数、12 段节拍与后处理
(function () {
  "use strict";

  const THREE = window.THREE;
  const A = window.PaperArt;
  const W = 1920, H = 1080, HP = Math.PI / 2, DEG = Math.PI / 180;
  const DURATION = 38.2;

  // ---------------------------------------------------------------- 时间码
  const T = {
    sheetMove: 0.42, sheetOver: 0.78, sheetAbove: 1.12, sheetIn: 1.52,
    omniRumble: [1.48, 2.32],
    pageOut: 1.86, pageFlop: 2.16, pageLand: 2.38,
    stampIn: 2.4, stampHit: 2.66, stampOut: 2.92,
    cardUp: [3.95, 4.1],
    bubble: [4.4, 4.82, 5.24, 5.66, 6.08],
    bubbleFly: 6.42, flyStep: 0.12, flyDur: 0.3,
    coverClose: 7.36, tabsOut: 7.98, tabStep: 0.07, cardsDown: 8.25,
    bookOpen: 9.3, fan: 9.85, tagsUp: 10.02, tagStep: 0.1,
    pull: [11.65, 14.25, 16.25, 19.3, 22.45],
    scroll: [11.85, 12.8], waves: 12.45, dunes: 12.62, girl: 12.95,
    accRise: 14.38, accOpen: [14.55, 15.4], girlHop: [14.5, 15.5],
    eraIn: 16.5, eraStep: 0.55,
    slats: 19.55, slatStep: 0.5, slatLag: 0.045, slatDur: 0.22,
    horn: 22.65, wave: 22.9,
    play: 23.2, play2: 26.35, dwell: [0.7, 0.35, 0.35, 0.9],
    checks: 24.75, checkStep: 0.14,
    avgCard: 28.6, neq: 29.25,
    spit: 30.85, spitStep: 0.05, spitCount: 34,
    labelsDown: 30.78, layersDown: 31.08, tabsIn: 31.22, coverDown: 31.38,
    poke: 33.1, pokeStep: 0.42,
    tremble: [34.85, 35.74], burst: 35.75, spot: [36.05, 36.85],
  };

  const SHOTS = [
    { t: 0.0, tgt: [-7.7, 0.95, 1.9], dist: 7.4, elev: 24, azim: 12 },
    { t: 1.6, tgt: [-7.9, 0.7, 2.2], dist: 6.8, elev: 22, azim: 10 },
    { t: 3.45, tgt: [-7.9, 0.7, 2.2], dist: 6.8, elev: 22, azim: 10 },
    { t: 4.3, tgt: [0, 0.85, 1.5], dist: 11.6, elev: 26, azim: 0 },
    { t: 8.2, tgt: [0, 0.85, 1.5], dist: 11.6, elev: 26, azim: 0 },
    { t: 9.4, tgt: [0, 1.0, 1.7], dist: 11.4, elev: 24, azim: -12 },
    { t: 11.2, tgt: [0, 1.0, 1.7], dist: 11.0, elev: 24.5, azim: 3 },
    { t: 16.15, tgt: [0, 1.0, 1.7], dist: 11.0, elev: 24.5, azim: 3 },
    { t: 17.1, tgt: [0, 0.75, 2.0], dist: 9.6, elev: 21, azim: 2 },
    { t: 22.2, tgt: [0, 0.75, 2.0], dist: 9.6, elev: 21, azim: 2 },
    { t: 23.0, tgt: [0, 0.9, 1.9], dist: 10.2, elev: 23, azim: 2 },
    { t: 25.9, tgt: [0, 0.9, 1.9], dist: 10.2, elev: 23, azim: 2 },
    { t: 27.35, tgt: [-3.2, 0.75, 1.9], dist: 15.5, elev: 27, azim: 4 },
    { t: 28.9, tgt: [-5.2, 0.62, 2.0], dist: 11.4, elev: 25, azim: 8 },
    { t: 30.75, tgt: [-5.2, 0.62, 2.0], dist: 11.4, elev: 25, azim: 8 },
    { t: 31.7, tgt: [-3.4, 0.55, 1.8], dist: 15.0, elev: 32, azim: 3 },
    { t: 32.85, tgt: [-3.4, 0.55, 1.8], dist: 15.0, elev: 32, azim: 3 },
    { t: 34.0, tgt: [0.0, 0.45, 1.9], dist: 11.5, elev: 30, azim: 2 },
    { t: 35.9, tgt: [0.0, 0.45, 1.9], dist: 11.5, elev: 30, azim: 2 },
    { t: 37.9, tgt: [0, 1.0, 1.7], dist: 10.0, elev: 22.5, azim: 2 },
  ];

  // ---------------------------------------------------------------- 手作（五维）
  const CADENCES = {
    8: [3, 3, 4, 2, 3, 4, 3, 2],
    12: [2, 2, 3, 1, 2, 2, 2, 3, 1, 2, 2, 2],
    24: new Array(24).fill(1),
  };
  function makeClock(fps) {
    const holds = CADENCES[fps] || CADENCES[12];
    const u = 1 / 24;
    return function frameAt(t) {
      const cycle = Math.floor(t);
      const rem = t - cycle;
      let acc = 0;
      for (let i = 0; i < holds.length; i++) {
        const end = (acc + holds[i]) * u;
        if (rem < end - 1e-9) return { frame: cycle * holds.length + i, t: cycle + acc * u };
        acc += holds[i];
      }
      return { frame: cycle * holds.length + holds.length - 1, t: cycle + (acc - holds[holds.length - 1]) * u };
    };
  }
  function h32(n) {
    n |= 0;
    n ^= n >>> 16; n = Math.imul(n, 0x7feb352d);
    n ^= n >>> 15; n = Math.imul(n, 0x846ca68b);
    n ^= n >>> 16;
    return n >>> 0;
  }
  function rnd() {
    let h = 0x9e3779b1;
    for (let i = 0; i < arguments.length; i++) h = h32(h ^ Math.imul((arguments[i] | 0) + 0x632be5ab, 0x85ebca6b));
    return h / 4294967296;
  }
  const srnd = function () { return rnd.apply(null, arguments) * 2 - 1; };
  function stream(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const E = {
    lin: (u) => u,
    out: (u) => 1 - Math.pow(1 - u, 3),
    in: (u) => u * u * u,
    inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    sine: (u) => -(Math.cos(Math.PI * u) - 1) / 2,
    back: (u) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2),
  };
  function tr(keys) {
    const isArr = Array.isArray(keys[0][1]);
    return (t) => {
      if (t <= keys[0][0]) return keys[0][1];
      for (let i = 1; i < keys.length; i++) {
        if (t < keys[i][0]) {
          const t0 = keys[i - 1][0], v0 = keys[i - 1][1], t1 = keys[i][0], v1 = keys[i][1], e = keys[i][2];
          const u = t1 > t0 ? (e || E.inOut)((t - t0) / (t1 - t0)) : 1;
          return isArr ? v0.map((a, k) => a + (v1[k] - a) * u) : v0 + (v1 - v0) * u;
        }
      }
      return keys[keys.length - 1][1];
    };
  }
  const within = (t, a, b) => t >= a && t < b;

  // ---------------------------------------------------------------- 渲染器与后处理
  const cnv = document.getElementById("stage");
  const renderer = new THREE.WebGLRenderer({ canvas: cnv, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x120c08);
  scene.fog = new THREE.Fog(0x120c08, 22, 46);
  const camera = new THREE.PerspectiveCamera(28, W / H, 0.5, 90);

  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: THREE.UnsignedByteType });
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rt.texture },
      resolution: { value: new THREE.Vector2(W, H) },
      seed: { value: 0 },
      boil: { value: 0.55 },
      grain: { value: 0.034 },
      flicker: { value: 1 },
      exposure: { value: 0.88 },
      vignette: { value: 0.62 },
      warmth: { value: 0.35 },
      spot: { value: new THREE.Vector3(0.5, 0.5, 0) },
    },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: [
      "precision highp float;",
      "uniform sampler2D tColor; uniform vec2 resolution;",
      "uniform float seed, boil, grain, flicker, exposure, vignette, warmth;",
      "uniform vec3 spot; varying vec2 vUv;",
      "float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }",
      "float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);",
      "  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x), f.y); }",
      "void main(){",
      "  vec2 dn = vec2(vnoise(vUv*vec2(7.0,4.0)+seed*3.17), vnoise(vUv*vec2(7.0,4.0)+seed*5.71+17.0)) - 0.5;",
      "  vec2 uv = vUv + dn * 2.2 * boil / resolution;",
      "  vec3 col = texture2D(tColor, uv).rgb;",
      "  col *= exposure * flicker;",
      "  col = mix(col, col*vec3(1.06,1.0,0.92), warmth);",
      "  vec2 q = vUv - 0.5; q.x *= 1.25;",
      "  col *= 1.0 - vignette * dot(q,q) * 1.35;",
      "  if (spot.z > 0.0) {",
      "    vec2 s = (vUv - spot.xy) * vec2(1.7778, 1.0);",
      "    float m = smoothstep(0.62, 0.16, length(s));",
      "    col *= mix(1.0, mix(0.38, 1.10, m), spot.z);",
      "  }",
      "  col += (hash(vUv*resolution + seed*13.7) - 0.5) * grain;",
      "  gl_FragColor = vec4(col, 1.0);",
      "}",
    ].join("\n"),
    depthTest: false,
    depthWrite: false,
  });
  const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
  postQuad.frustumCulled = false;
  postScene.add(postQuad);

  // ---------------------------------------------------------------- 变量与工具
  function readVars() {
    const q = new URLSearchParams(location.search);
    const num = (k, d) => {
      const v = q.get(k);
      return v === null || v === "" || Number.isNaN(Number(v)) ? d : Number(v);
    };
    return {
      fps: num("fps", 12),
      jitter: num("jitter", 1),
      boil: num("boil", 1),
      matter: num("matter", 1),
      flicker: num("flicker", 1),
      captions: q.get("captions") === "0" ? false : true,
    };
  }
  let VARS = readVars();
  let frameAt = makeClock(VARS.fps);

  const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();
  function tex(canvas, repeat) {
    const t = new THREE.CanvasTexture(canvas);
    t.anisotropy = Math.min(8, MAX_ANISO);
    if (repeat) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    t.needsUpdate = true;
    return t;
  }
  function paperMat(map, opt) {
    opt = opt || {};
    return new THREE.MeshStandardMaterial({
      map: map,
      color: opt.color === undefined ? 0xffffff : opt.color,
      roughness: opt.rough === undefined ? 0.94 : opt.rough,
      metalness: 0,
      side: opt.side === undefined ? THREE.DoubleSide : opt.side,
      alphaTest: opt.alpha ? 0.5 : 0,
      transparent: false,
    });
  }
  function geoPlane(w, h, anchor) {
    const g = new THREE.PlaneGeometry(w, h);
    if (anchor === "bottom") g.translate(0, h / 2, 0);
    else if (anchor === "top") g.translate(0, -h / 2, 0);
    else if (anchor === "leftBottom") g.translate(w / 2, h / 2, 0);
    else if (anchor === "left") g.translate(w / 2, 0, 0);
    return g;
  }
  function flatGeo(w, h) { return new THREE.PlaneGeometry(w, h).rotateX(-HP); }
  function mk(geo, mat, opt) {
    opt = opt || {};
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = opt.cast === undefined ? true : opt.cast;
    m.receiveShadow = opt.receive === undefined ? true : opt.receive;
    return m;
  }
  function group(parent) { const g = new THREE.Group(); (parent || scene).add(g); return g; }
  function jit(o, id, fr, amt, rotAmt) {
    const j = VARS.jitter;
    if (j <= 0 || amt <= 0) return;
    o.position.x += srnd(id, fr, 1) * amt * j;
    o.position.z += srnd(id, fr, 2) * amt * j;
    o.position.y += srnd(id, fr, 3) * amt * 0.3 * j;
    const ra = (rotAmt == null ? amt * 0.9 : rotAmt) * j;
    o.rotation.y += srnd(id, fr, 4) * ra;
    o.rotation.z += srnd(id, fr, 5) * ra * 0.6;
  }

  // ---------------------------------------------------------------- 布景尺寸
  const BW = 6.4, BD = 3.0, FLOOR_Y = 0.062, PIV_Y = 0.135;
  const L = 1.3, PH = (L * 860) / 1024, PIC_W = (L * 908) / 1024, PIC_H = (PH * 525) / 860;
  const PIC_X = (L * (58 + 454)) / 1024, PIC_Y = PH - (PH * (176 + 262.5)) / 860;
  const ACC_X0 = -2.55, ACC_Z0 = 1.45, ALPHA_OPEN = 12 * DEG;
  const STYLE_AFTER_KEY = ["halftone", "pixel", "neon", "silhouette"];
  const STYLE_AFTER_NAME = ["网点", "像素", "霓虹", "剪影"];
  const OMNI = { x: -8.4, z: 0.9, w: 2.3, h: 1.75, d: 1.65 };
  const TAB_X = [-2.6, -1.3, 0, 1.3, 2.6], TAB_LEN = 1.0, FAN = 0.19, TAB_Z = 2.45, PULL = 0.25, TAG_TILT = -0.12;

  function chain(alpha) {
    const pts = [[ACC_X0, 0]], yaws = [];
    for (let i = 0; i < 4; i++) {
      const s = i % 2 === 0 ? 1 : -1, prev = pts[i];
      pts.push([prev[0] + L * Math.cos(alpha), prev[1] + s * L * Math.sin(alpha)]);
      yaws.push(-s * alpha);
    }
    return { pts: pts, yaws: yaws };
  }
  const OPEN_CHAIN = chain(ALPHA_OPEN);
  const PANEL_CX = [0, 1, 2, 3].map((i) => (OPEN_CHAIN.pts[i][0] + OPEN_CHAIN.pts[i + 1][0]) / 2);

  // ---------------------------------------------------------------- 布景装配
  const O = {};

  function build() {
    // 灯光：暖阳主光 + 冷边光 + 暖反弹 + 环境补光
    const key = new THREE.SpotLight(0xffe1bb, 2.15, 52, 0.88, 1.0, 1.85);
    key.position.set(-5.6, 13.0, 8.4);
    key.target.position.set(-1.4, 0, 1.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 6;
    key.shadow.camera.far = 42;
    key.shadow.bias = -0.0002;
    key.shadow.normalBias = 0.014;
    key.shadow.radius = 2.5;
    scene.add(key, key.target);
    O.key = key;
    O.keyBase = key.intensity;

    const rim = new THREE.DirectionalLight(0xdfe4f5, 0.30);
    rim.position.set(6, 7, -9);
    const bounce = new THREE.DirectionalLight(0xffd4a8, 0.22);
    bounce.position.set(9, 4, 7);
    const fill = new THREE.DirectionalLight(0xfff1de, 0.40);
    fill.position.set(4.2, 5.6, 8.4);
    scene.add(rim, bounce, fill);
    scene.add(new THREE.HemisphereLight(0xffeedd, 0x2c2019, 0.40));

    // 桌面
    const tableTex = tex(A.drawTable(1024), [7, 7]);
    const table = mk(new THREE.PlaneGeometry(56, 56).rotateX(-HP), new THREE.MeshStandardMaterial({ map: tableTex, color: 0xd9c8b0, roughness: 0.82, metalness: 0 }), { cast: false });
    table.position.set(-2, 0, 0);
    scene.add(table);

    // 书
    const book = group();
    O.book = book;
    const navyTex = tex(A.drawCloth(false, 1024, 512), [3, 2]);
    const navy = new THREE.MeshStandardMaterial({ map: navyTex, roughness: 0.86 });
    const bottomBoard = mk(new THREE.BoxGeometry(6.6, 0.05, 3.18), navy);
    bottomBoard.position.set(0, 0.025, 1.52);
    book.add(bottomBoard);
    const sheetTex = tex(A.drawPaper(2048, 960, A.PAL.cream, 801));
    const floorPage = mk(flatGeo(BW, BD), paperMat(sheetTex));
    floorPage.position.set(0, FLOOR_Y, 1.5);
    book.add(floorPage);
    const spine = mk(new THREE.BoxGeometry(6.4, 0.11, 0.14), navy);
    spine.position.set(0, 0.09, 0.02);
    book.add(spine);

    // 封面：翻开时立成背景板，合上时平铺在书上
    const cover = group(book);
    cover.position.set(0, PIV_Y, 0);
    O.cover = cover;
    const bf = group(cover);
    O.bf = bf;
    const board = mk(new THREE.BoxGeometry(BW + 0.12, BD + 0.02, 0.05), navy);
    board.position.set(0, BD / 2, 0);
    bf.add(board);
    const innerPage = mk(geoPlane(BW, BD, "bottom"), paperMat(sheetTex), { cast: false });
    innerPage.position.set(0, 0, 0.028);
    bf.add(innerPage);
    const titleTex = tex(A.drawCloth(true, 2048, 980));
    titleTex.repeat.x = -1;
    titleTex.offset.x = 1;
    titleTex.repeat.y = -1;
    titleTex.offset.y = 1;
    const title = mk(new THREE.PlaneGeometry(BW + 0.1, BD + 0.02).rotateY(Math.PI), new THREE.MeshStandardMaterial({ map: titleTex, roughness: 0.7, metalness: 0.04 }), { cast: false });
    title.position.set(0, BD / 2, -0.028);
    bf.add(title);

    // 世界观卷轴（从背景板上方下滚）
    const worldTex = tex(A.drawWorld(2048, 960));
    const scroll = mk(geoPlane(BW + 0.02, BD, "top"), paperMat(worldTex), { cast: false });
    scroll.position.set(0, BD, 0.033);
    bf.add(scroll);
    O.scroll = scroll;
    O.worldTex = worldTex;
    const roller = mk(new THREE.CylinderGeometry(0.07, 0.07, 6.5, 20).rotateZ(HP), paperMat(tex(A.drawPaper(512, 256, "#efe6d4", 802))));
    roller.position.z = 0.07;
    bf.add(roller);
    O.roller = roller;

    // 五页约束（对话产物飞进来叠成书芯）
    O.pages = A.KEYS.map((col, i) => {
      const d = 2.9 - i * 0.17;
      const m = mk(flatGeo(6.2, d), paperMat(tex(A.drawPaper(1024, 480, i % 2 ? "#f6efe1" : A.PAL.cream, 820 + i))));
      m.userData.z = 0.05 + d / 2;
      book.add(m);
      return m;
    });

    // 立牌
    function standee(w, h, map, parent) {
      const pivot = group(parent || book);
      const m = mk(geoPlane(w, h, "bottom"), paperMat(map, { alpha: true }));
      pivot.add(m);
      return pivot;
    }
    O.waves = standee(BW, (BW * 260) / 2048, tex(A.drawWaves()));
    O.waves.position.set(0, FLOOR_Y, 0.3);
    O.dunes = standee(BW, (BW * 190) / 2048, tex(A.drawDunes()));
    O.dunes.position.set(0, FLOOR_Y, 0.66);
    O.girl = standee(0.54, 1.08, tex(A.drawGirl()));

    // 手风琴胶片（时间跨度）
    const acc = group(book);
    acc.position.set(0, FLOOR_Y, ACC_Z0);
    O.acc = acc;
    O.panels = [];
    for (let i = 0; i < 4; i++) {
      const hinge = group(acc);
      const body = group(hinge);
      const frame = mk(geoPlane(L, PH, "leftBottom"), paperMat(tex(A.drawPanelFrame(i)), { alpha: true }));
      body.add(frame);
      const eraTex = tex(A.drawShot(i, "silhouette"));
      const styleTex = tex(A.drawShot(i, STYLE_AFTER_KEY[i]));
      const card = mk(geoPlane(PIC_W, PIC_H), paperMat(eraTex), { cast: false });
      card.position.set(PIC_X, PIC_Y, 0.006);
      body.add(card);
      const slats = [];
      const SW = PIC_W / 6;
      for (let k = 0; k < 6; k++) {
        const s = group(body);
        s.position.set(PIC_X - PIC_W / 2 + SW * (k + 0.5), PIC_Y, 0.009);
        const face = (map, back) => {
          const g = new THREE.PlaneGeometry(SW, PIC_H);
          const uv = g.attributes.uv;
          for (let q = 0; q < uv.count; q++) uv.setX(q, (k + uv.getX(q)) / 6);
          if (back) g.rotateY(Math.PI);
          return mk(g, new THREE.MeshStandardMaterial({ map: map, roughness: 0.92, side: THREE.FrontSide }), { cast: false });
        };
        s.add(face(eraTex, false), face(styleTex, true));
        slats.push(s);
      }
      const styleLabel = mk(geoPlane(0.66, 0.2, "bottom"), paperMat(tex(drawStyleLabel(STYLE_AFTER_NAME[i])), { alpha: true }));
      styleLabel.position.set(PIC_X, PH - 0.03, 0.014);
      body.add(styleLabel);
      O.panels.push({ hinge: hinge, body: body, frame: frame, card: card, slats: slats, styleLabel: styleLabel });
    }

    // 时代道具
    O.props = [0, 1, 2, 3].map((i) => {
      const p = standee(0.86, 0.69, tex(A.drawProp(i)));
      p.position.set(PANEL_CX[i], FLOOR_Y, 2.34 + (i % 2 ? -0.06 : 0.04));
      return p;
    });

    // 留声机与波形、拍点旗
    const horn = group(book);
    horn.position.set(-2.92, FLOOR_Y, 2.72);
    const hornBase = mk(new THREE.BoxGeometry(0.34, 0.12, 0.3), new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.8 }));
    hornBase.position.y = 0.06;
    const cone = mk(new THREE.CylinderGeometry(0.3, 0.035, 0.62, 26, 1, true), paperMat(tex(A.drawHornPaper())));
    cone.position.set(0.1, 0.42, 0.03);
    cone.rotation.set(0.35, 0, -0.62);
    const neck = mk(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0xd9b460, roughness: 0.4, metalness: 0.6 }));
    neck.position.set(-0.02, 0.2, 0);
    horn.add(hornBase, cone, neck);
    O.horn = horn;
    O.wave = standee(0.95, 0.3, tex(A.drawWaveform()));
    O.wave.position.set(-2.72, FLOOR_Y + 0.72, 2.84);

    const flag = group(book);
    const stick = mk(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 8), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.6 }));
    stick.position.y = 0.23;
    const pennant = mk(geoPlane(0.36, 0.36, "leftBottom"), paperMat(tex(A.drawFlagTexture()), { alpha: true }));
    pennant.position.set(0.014, 0.16, 0);
    flag.add(stick, pennant);
    O.flag = flag;

    // 五根拉条与标签
    const checkTex = tex(A.drawCheck());
    O.tabs = A.KEYS.map((col, i) => {
      const pivot = group(book);
      const slide = group(pivot);
      const strip = mk(new THREE.PlaneGeometry(0.34, TAB_LEN).rotateX(-HP).translate(0, 0, TAB_LEN / 2), paperMat(tex(A.drawTab(i))));
      slide.add(strip);
      const tagPivot = group(slide);
      tagPivot.position.z = TAB_LEN - 0.02;
      const tag = mk(geoPlane(1.08, 0.42, "bottom"), paperMat(tex(A.drawTag(i)), { alpha: true }));
      tagPivot.add(tag);
      const check = mk(geoPlane(0.26, 0.26), paperMat(checkTex, { alpha: true }), { cast: false });
      check.position.set(0.44, 0.4, 0.012);
      tagPivot.add(check);
      return { pivot: pivot, slide: slide, tagPivot: tagPivot, check: check };
    });

    // 一句话机器
    const omni = group();
    omni.position.set(OMNI.x, 0, OMNI.z);
    const side = new THREE.MeshStandardMaterial({ map: tex(A.drawMachineSide()), roughness: 0.95 });
    const omniMats = [side, side, new THREE.MeshStandardMaterial({ map: tex(A.drawMachineTop()), roughness: 0.95 }), side, new THREE.MeshStandardMaterial({ map: tex(A.drawMachineFront()), roughness: 0.95 }), side];
    const box = mk(new THREE.BoxGeometry(OMNI.w, OMNI.h, OMNI.d).translate(0, OMNI.h / 2, 0), omniMats);
    omni.add(box);
    const gauge = group(omni);
    gauge.position.set(OMNI.w / 2 + 0.004, 1.36, -0.32);
    gauge.rotation.y = HP;
    const dial = mk(new THREE.CircleGeometry(0.2, 36), paperMat(tex(A.drawDial())), { cast: false });
    const needle = mk(new THREE.BoxGeometry(0.02, 0.16, 0.01).translate(0, 0.07, 0), new THREE.MeshStandardMaterial({ color: 0xc8302a }), { cast: false });
    needle.position.z = 0.006;
    gauge.add(dial, needle);
    const crank = group(omni);
    crank.position.set(OMNI.w / 2 + 0.02, 0.9, 0.1);
    const brass = new THREE.MeshStandardMaterial({ color: 0xb89048, roughness: 0.45, metalness: 0.6 });
    const axle = mk(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12).rotateZ(HP).translate(0.07, 0, 0), brass);
    const arm = mk(new THREE.BoxGeometry(0.05, 0.42, 0.06).translate(0, 0.18, 0), brass);
    arm.position.x = 0.15;
    const knob = mk(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12).rotateZ(HP), new THREE.MeshStandardMaterial({ color: 0x7a2c20, roughness: 0.6 }));
    knob.position.set(0.23, 0.38, 0);
    const crankArm = group(crank);
    crankArm.add(arm, knob);
    crank.add(axle);
    O.omni = omni;
    O.needle = needle;
    O.crankArm = crankArm;

    // 提示词纸、灰页、印章
    O.sheet = mk(new THREE.PlaneGeometry(1.7, 1.06), paperMat(tex(A.drawPromptSheet())));
    scene.add(O.sheet);
    const avgTex = tex(A.drawAveragePage());
    O.grayPage = mk(flatGeo(1.5, 1.055), paperMat(avgTex, { color: 0x9aa6b4 }));
    scene.add(O.grayPage);
    O.mark = mk(flatGeo(0.56, 0.56), paperMat(tex(A.drawStampMark()), { alpha: true }), { cast: false });
    O.mark.position.set(-8.02, 0.0088, 2.7);
    O.mark.rotation.y = -0.18;
    scene.add(O.mark);
    const stamp = group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.7 });
    const rubber = mk(new THREE.BoxGeometry(0.56, 0.035, 0.56), new THREE.MeshStandardMaterial({ color: 0xc13a2e, roughness: 0.8 }));
    rubber.position.y = 0.0175;
    const sBase = mk(new THREE.BoxGeometry(0.62, 0.14, 0.62), wood);
    sBase.position.y = 0.105;
    const handle = mk(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 16), wood);
    handle.position.y = 0.425;
    const sKnob = mk(new THREE.SphereGeometry(0.15, 18, 12), wood);
    sKnob.position.y = 0.72;
    stamp.add(rubber, sBase, handle, sKnob);
    O.stamp = stamp;

    // 对话：帐篷卡、气泡、正字计数
    function tent(which, x, yaw) {
      const pivot = group();
      pivot.position.set(x, 0, 2.95);
      pivot.rotation.y = yaw;
      const leaf = group(pivot);
      leaf.add(mk(geoPlane(1.25, 0.78, "bottom"), paperMat(tex(A.drawTentCard(which)))));
      return { pivot: pivot, leaf: leaf };
    }
    O.cardMe = tent("me", -4.35, 0.3);
    O.cardGem = tent("doubao", 4.35, -0.3);
    O.bubbles = [0, 1, 2, 3, 4].map((k) => {
      const me = k % 2 === 0, row = Math.floor(k / 2);
      const m = mk(geoPlane(1.3, 1.07), paperMat(tex(A.drawBubble(k)), { alpha: true }));
      m.userData.home = [me ? -3.9 + (row % 2) * 0.2 : 3.9 - row * 0.14, 1.65 + row * 0.84, 2.62 - row * 0.05];
      m.userData.yaw = me ? 0.24 : -0.24;
      m.userData.roll = srnd(k, 77) * 0.1;
      scene.add(m);
      return m;
    });
    O.tallyTex = [0, 1, 2, 3, 4, 5].map((n) => tex(A.drawTally(n)));
    O.tally = mk(flatGeo(0.8, 0.8), paperMat(O.tallyTex[0], { alpha: true }), { cast: false });
    O.tally.position.set(0, 0.0032, 3.6);
    scene.add(O.tally);

    // 平均水平吊牌与不等号
    O.avgCard = standee(1.9, (1.9 * 260) / 640, tex(A.drawAvgTag()), scene);
    O.avgCard.position.set(-8.4, 0, 2.05);
    O.neq = standee(1.0, 1.0, tex(A.drawNeq()), scene);
    O.neq.position.set(-5.5, 0, 3.05);

    // 灰纸洪流
    const floodMat = paperMat(tex(A.drawAveragePage(768, 540, 64)), { color: 0x9aa6b4 });
    const floodGeo = flatGeo(1.5, 1.055);
    O.flood = [];
    for (let i = 0; i < T.spitCount; i++) {
      const m = mk(floodGeo, floodMat, { receive: false });
      scene.add(m);
      const t0 = T.spit + i * T.spitStep, dur = 0.42 + rnd(i, 3) * 0.14, tLand = t0 + dur;
      let x, z, onBook = false;
      if (t0 > T.coverDown + 0.14 && rnd(i, 9) < 0.55) {
        onBook = true;
        x = -2.55 + rnd(i, 5) * 5.1;
        z = 0.4 + rnd(i, 7) * 2.35;
      } else {
        for (let k = 0; k < 24; k++) {
          x = -10.9 + rnd(i, 11, k) * 16.4;
          z = -1.2 + rnd(i, 13, k) * 6.0;
          const inBook = Math.abs(x) < 3.6 && z > -0.4 && z < 3.3 && tLand < T.coverDown + 0.44;
          const inOmni = x > OMNI.x - 1.5 && x < OMNI.x + 1.5 && z > -0.1 && z < 1.95;
          const crossesBackdrop = x > -3.6 && z < 0.42;
          if (!inBook && !inOmni && !crossesBackdrop) break;
        }
      }
      const yRest = onBook ? 0.134 + i * 0.0022 : 0.005 + i * 0.0022;
      const yaw = rnd(i, 17) * Math.PI * 2;
      const out = onBook ? [Math.sign(x || 1) * (3.9 + rnd(i, 19) * 1.7), z + srnd(i, 23) * 0.9] : null;
      O.flood.push({ m: m, t0: t0, dur: dur, tLand: tLand, x: x, z: z, onBook: onBook, yRest: yRest, yaw: yaw, out: out, peak: 1.0 + rnd(i, 29) * 1.1, spin: [srnd(i, 31) * 7, srnd(i, 37) * 5] });
    }
  }

  function drawStyleLabel(name) {
    const c = document.createElement("canvas");
    c.width = 340; c.height = 104;
    const g = c.getContext("2d");
    g.fillStyle = A.PAL.ink;
    g.beginPath();
    g.moveTo(8, 6); g.lineTo(332, 8); g.lineTo(330, 98); g.lineTo(10, 96);
    g.closePath();
    g.fill();
    g.fillStyle = A.PAL.sticker;
    g.fillRect(8, 6, 10, 90);
    g.save();
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = A.PAL.sticker;
    g.font = 'bold 46px "STSong","SimSun",serif';
    g.fillText(name, 176, 54);
    g.restore();
    return c;
  }

  // ---------------------------------------------------------------- 轨道
  const TR = {};
  function buildTracks() {
    const bu = T.burst, cd = T.coverDown;
    TR.cover = tr([
      [0, 0], [T.bookOpen, 0], [T.bookOpen + 0.6, 1.07, E.out], [T.bookOpen + 0.82, 1],
      [cd, 1], [cd + 0.3, 0, E.in], [cd + 0.37, 0.05, E.out], [cd + 0.46, 0, E.in],
      [bu, 0], [bu + 0.34, 1.1, E.out], [bu + 0.56, 0.97], [bu + 0.72, 1],
    ]);
    TR.scroll = tr([[T.scroll[0], 0], [T.scroll[1], 1, E.out]]);
    const layer = (up, down, again, dur) => tr([[up, 0], [up + (dur || 0.3), 1, E.back], [down, 1], [down + 0.17, 0, E.in], [again, 0], [again + (dur || 0.3), 1, E.back]]);
    TR.waves = layer(T.waves, T.layersDown + 0.14, bu + 0.22);
    TR.dunes = layer(T.dunes, T.layersDown + 0.1, bu + 0.26);
    TR.girlRise = layer(T.girl, T.layersDown + 0.02, bu + 0.4);
    TR.girlPos = tr([[T.girlHop[0], [0.95, 1.02]], [T.girlHop[1], [2.9, 2.72], E.lin]]);
    TR.accRise = tr([[T.accRise, 0], [T.accRise + 0.2, 1, E.out], [T.layersDown + 0.06, 1], [T.layersDown + 0.24, 0, E.in], [bu + 0.2, 0], [bu + 0.4, 1, E.back]]);
    TR.alpha = tr([[T.accOpen[0], 2 * DEG], [T.accOpen[1], ALPHA_OPEN, E.inOut], [T.layersDown, ALPHA_OPEN], [T.layersDown + 0.16, 2 * DEG, E.in], [bu + 0.3, 2 * DEG], [bu + 0.62, ALPHA_OPEN, E.out]]);
    TR.props = [0, 1, 2, 3].map((i) => layer(T.eraIn + i * T.eraStep + 0.08, T.layersDown + 0.03 * i, bu + 0.5 + 0.06 * i));
    TR.eraCard = [0, 1, 2, 3].map((i) => {
      const t0 = T.eraIn + i * T.eraStep;
      return tr([[t0, 1.0], [t0 + 0.2, 0, E.in], [t0 + 0.25, 0.035, E.out], [t0 + 0.3, 0, E.in]]);
    });
    TR.slat = [0, 1, 2, 3].map((i) => [0, 1, 2, 3, 4, 5].map((k) => {
      const t0 = T.slats + i * T.slatStep + k * T.slatLag;
      return tr([[t0, 0], [t0 + T.slatDur, Math.PI, E.inOut]]);
    }));
    TR.styleLabel = [0, 1, 2, 3].map((i) => {
      const t0 = T.slats + i * T.slatStep + 0.32;
      return tr([[t0, 0], [t0 + 0.22, 1, E.back]]);
    });
    TR.horn = layer(T.horn, T.layersDown, bu + 0.6, 0.32);
    TR.wave = layer(T.wave, T.layersDown, bu + 0.72, 0.26);
    TR.tabs = [0, 1, 2, 3, 4].map((i) => {
      const o = T.tabsOut + i * T.tabStep, p = T.poke + i * T.pokeStep;
      return {
        slide: tr([[0, -1.05], [o, -1.05], [o + 0.28, 0, E.out], [T.pull[i], 0], [T.pull[i] + 0.22, PULL, E.out], [T.tabsIn, PULL], [T.tabsIn + 0.26, -1.05, E.in], [p, -1.05], [p + 0.26, 0.1, E.back]]),
        yaw: tr([[T.fan + i * 0.04, 0], [T.fan + i * 0.04 + 0.4, (i - 2) * FAN, E.back], [T.tabsIn, (i - 2) * FAN], [T.tabsIn + 0.2, 0], [p, 0], [p + 0.3, (i - 2) * FAN * 0.8, E.out]]),
        y: tr([[0, 0.18], [T.bookOpen, 0.18], [T.bookOpen + 0.15, 0.066], [T.tabsIn + 0.26, 0.066], [T.tabsIn + 0.3, 0.18]]),
        tilt: tr([[0, -HP], [T.tagsUp + i * T.tagStep, -HP], [T.tagsUp + i * T.tagStep + 0.26, TAG_TILT, E.back], [T.labelsDown, TAG_TILT], [T.labelsDown + 0.14, -HP, E.in], [p + 0.1, -HP], [p + 0.36, TAG_TILT, E.back]]),
        check: tr([[T.checks + i * T.checkStep, 0], [T.checks + i * T.checkStep + 0.2, 1, E.back]]),
      };
    });
    TR.pull = T.pull.map((tp) => tr([[tp, 0], [tp + 0.22, 1, E.out]]));
    TR.sheetPos = tr([[T.sheetMove, [-6.6, 0.5, 2.6]], [T.sheetOver, [-7.35, 1.45, 2.1], E.out], [T.sheetAbove, [-8.4, 2.45, 0.9]], [T.sheetIn, [-8.4, 1.0, 0.9], E.in]]);
    TR.sheetRx = tr([[T.sheetMove, -0.78], [T.sheetOver, -0.42, E.out], [T.sheetAbove, 0]]);
    TR.sheetRy = tr([[T.sheetMove, -0.14], [T.sheetOver, -0.05], [T.sheetAbove, 0]]);
    TR.pagePos = tr([[T.pageOut, [-8.4, 0.45, 1.3]], [T.pageFlop, [-8.4, 0.45, 2.42], E.out], [T.pageLand, [-8.35, 0.006, 2.75], E.in]]);
    TR.pageTilt = tr([[T.pageFlop, 0], [T.pageFlop + 0.1, -0.3], [T.pageLand, 0, E.in]]);
    TR.stampPos = tr([[T.stampIn, [-7.5, 3.3, 3.5]], [T.stampHit, [-8.02, 0.01, 2.7], E.in], [T.stampOut, [-8.02, 0.01, 2.7]], [T.stampOut + 0.34, [-7.1, 3.4, 3.6], E.out]]);
    TR.card = [T.cardUp[0], T.cardUp[1]].map((t0) => tr([[t0, 0], [t0 + 0.28, 1, E.back], [T.cardsDown, 1], [T.cardsDown + 0.24, 0, E.in]]));
    TR.bubblePop = T.bubble.map((t0) => tr([[t0, 0], [t0 + 0.24, 1, E.back]]));
    TR.avgCard = tr([[T.avgCard, 0], [T.avgCard + 0.3, 1, E.back], [T.labelsDown, 1], [T.labelsDown + 0.2, 0, E.in]]);
    TR.neq = tr([[T.neq, 0], [T.neq + 0.3, 1, E.back], [T.labelsDown + 0.05, 1], [T.labelsDown + 0.25, 0, E.in]]);
    TR.spot = tr([[T.spot[0], 0], [T.spot[1], 1]]);
    const hits = (t0) => {
      const out = [];
      let t = t0;
      for (const d of T.dwell) { out.push(t); t += d; }
      return out;
    };
    TR.hits = hits(T.play).concat(hits(T.play2));
    TR.hitEnd = [T.play + T.dwell.reduce((a, b) => a + b, 0), T.play2 + T.dwell.reduce((a, b) => a + b, 0)];
  }

  function rise(pivot, v) {
    pivot.rotation.set(-HP * (1 - v), 0, 0);
    pivot.visible = v > 0.004;
  }
  function hitEnvelope(t) {
    let e = 0;
    for (let i = 0; i < TR.hits.length; i++) if (t >= TR.hits[i]) e = Math.max(e, Math.exp(-(t - TR.hits[i]) / 0.2));
    return e;
  }

  // ---------------------------------------------------------------- 逐帧摆位
  const _v = new THREE.Vector3();
  function update(t, fr) {
    const aRaw = TR.cover(t);
    let a = clamp(aRaw, 0, 1.12);
    if (within(t, T.tremble[0], T.tremble[1])) {
      const r = (t - T.tremble[0]) / (T.tremble[1] - T.tremble[0]);
      a += Math.max(0, srnd(900, fr)) * 0.05 * r * r;
    }
    O.cover.position.set(0, PIV_Y, 0);
    O.cover.rotation.set(HP * (1 - a), 0, 0);
    jit(O.cover, 901, fr, a > 0.02 && a < 0.98 ? 0.004 : 0.0008, 0.002);
    const open = a > 0.55;

    O.pages.forEach((m, i) => {
      const arr = T.bubbleFly + i * T.flyStep + T.flyDur;
      m.visible = t >= arr && t < T.coverClose + 0.56;
      const u = clamp((t - arr) / 0.14, 0, 1);
      const eu = E.in(u);
      m.position.set(srnd(i, 41) * 0.05, lerp(0.34, 0.064 + i * 0.0017, eu), m.userData.z + srnd(i, 43) * 0.02);
      m.rotation.set(-0.42 * (1 - eu), srnd(i, 47) * 0.32 * (1 - eu), srnd(i, 49) * 0.16 * (1 - eu));
      m.scale.setScalar(lerp(0.45, 1, eu));
    });

    const h = TR.scroll(t);
    O.scroll.visible = h > 0.002;
    O.scroll.scale.y = Math.max(0.002, h);
    O.worldTex.repeat.set(1, Math.max(0.002, h));
    O.worldTex.offset.set(0, 1 - Math.max(0.002, h));
    O.roller.visible = h > 0.002;
    O.roller.position.set(0, BD * (1 - h) + 0.02, 0.075);
    O.roller.rotation.x = (BD * h) / 0.07;

    rise(O.waves, TR.waves(t) * (open ? 1 : 0));
    rise(O.dunes, TR.dunes(t) * (open ? 1 : 0));
    const gp = TR.girlPos(t), hop = clamp((t - T.girlHop[0]) / (T.girlHop[1] - T.girlHop[0]), 0, 1);
    const hopY = hop > 0 && hop < 1 ? 0.22 * Math.abs(Math.sin(hop * Math.PI * 3)) : 0;
    O.girl.position.set(gp[0], FLOOR_Y + hopY, gp[1]);
    rise(O.girl, TR.girlRise(t) * (open ? 1 : 0));
    jit(O.girl, 903, fr, hop > 0 && hop < 1 ? 0.012 : 0.0015);

    const accR = TR.accRise(t) * (open ? 1 : 0);
    O.acc.visible = t >= T.accRise && accR > 0.004;
    O.acc.rotation.x = -HP * (1 - accR);
    const ch = chain(TR.alpha(t));
    const env = hitEnvelope(t);
    O.panels.forEach((p, i) => {
      p.hinge.position.set(ch.pts[i][0], 0, ch.pts[i][1]);
      p.hinge.rotation.set(0, ch.yaws[i], 0);
      jit(p.hinge, 910 + i, fr, 0.002, 0.004);
      let punch = 0;
      TR.hits.forEach((ht, k) => {
        if (k % 4 === i && t >= ht) punch = Math.max(punch, Math.exp(-(t - ht) / 0.12) * (t - ht < 0.4 ? 1 : 0));
      });
      p.body.position.z = 0.07 * punch;
      p.body.scale.setScalar(1 + 0.05 * punch);
      const t0 = T.eraIn + i * T.eraStep;
      p.card.visible = within(t, t0, t0 + 0.3);
      p.card.position.y = PIC_Y + TR.eraCard[i](t);
      const showSlats = t >= t0 + 0.3;
      p.slats.forEach((s, k) => {
        s.visible = showSlats;
        s.rotation.y = TR.slat[i][k](t);
      });
      const sl = TR.styleLabel[i](t);
      p.styleLabel.visible = sl > 0.01;
      p.styleLabel.scale.setScalar(Math.max(0.001, sl));
    });

    O.props.forEach((p, i) => {
      p.position.set(PANEL_CX[i], FLOOR_Y, 2.34 + (i % 2 ? -0.06 : 0.04));
      rise(p, TR.props[i](t) * (open ? 1 : 0));
      jit(p, 920 + i, fr, 0.0015);
    });

    const hs = TR.horn(t) * (open ? 1 : 0);
    O.horn.visible = hs > 0.01;
    O.horn.position.set(-2.92, FLOOR_Y, 2.72);
    O.horn.scale.setScalar(Math.max(0.001, hs));
    jit(O.horn, 930, fr, 0.0015);
    const ws = TR.wave(t) * (open ? 1 : 0);
    rise(O.wave, ws > 0.01 ? 1 : 0);
    O.wave.scale.set(1, Math.max(0.001, ws * (0.55 + 0.5 * env + 0.1 * srnd(931, fr))), 1);

    const passIdx = TR.hitEnd.findIndex((end, k) => t >= [T.play, T.play2][k] - 0.3 && t < end + 0.25);
    O.flag.visible = passIdx >= 0 && open;
    if (O.flag.visible) {
      let j = 0, since = 1;
      TR.hits.forEach((ht, k) => { if (t >= ht) { j = k % 4; since = t - ht; } });
      const from = (j + 3) % 4, u = clamp(since / 0.12, 0, 1);
      O.flag.position.set(lerp(PANEL_CX[from], PANEL_CX[j], E.out(u)) - 0.05, FLOOR_Y + PH + 0.26 + 0.22 * Math.sin(Math.PI * u), ACC_Z0 + 0.32);
      O.flag.rotation.set(0, 0, 0);
      jit(O.flag, 932, fr, 0.004);
    }

    O.tabs.forEach((tb, i) => {
      const Ti = TR.tabs[i];
      const s = Ti.slide(t);
      tb.pivot.visible = s > -1.0 && t >= T.tabsOut - 0.06;
      tb.pivot.position.set(TAB_X[i], Ti.y(t), TAB_Z);
      tb.pivot.rotation.set(0, Ti.yaw(t), 0);
      tb.slide.position.set(0, 0, s);
      const tilt = Ti.tilt(t);
      tb.tagPivot.visible = tilt > -HP + 0.02;
      tb.tagPivot.rotation.x = tilt;
      const c = Ti.check(t);
      tb.check.visible = c > 0.01;
      tb.check.scale.setScalar(Math.max(0.001, c));
      const pulling = T.pull.some((tp) => within(t, tp - 0.02, tp + 0.3)) || within(t, T.poke + i * T.pokeStep, T.poke + i * T.pokeStep + 0.4);
      jit(tb.slide, 940 + i, fr, pulling ? 0.01 : 0.001, pulling ? 0.01 : 0.001);
    });

    const rumble = within(t, T.omniRumble[0], T.omniRumble[1]) || within(t, T.spit - 0.1, T.spit + T.spitCount * T.spitStep + 0.1);
    O.omni.position.set(OMNI.x, 0, OMNI.z);
    O.omni.rotation.set(0, 0, 0);
    O.omni.scale.set(1, 1, 1);
    if (rumble) {
      jit(O.omni, 950, fr, 0.022, 0.012);
      O.omni.scale.y = 1 + srnd(951, fr) * 0.018;
    } else jit(O.omni, 950, fr, 0.0008);
    O.needle.rotation.z = rumble ? -1.2 + srnd(952, fr) * 1.1 : -1.9;
    O.crankArm.rotation.x = rumble ? (fr % 8) * (Math.PI / 4) : 0;

    O.sheet.visible = t < T.sheetIn + 0.02;
    const sp = TR.sheetPos(t);
    O.sheet.position.set(sp[0], sp[1], sp[2]);
    O.sheet.rotation.set(TR.sheetRx(t), TR.sheetRy(t), 0);
    jit(O.sheet, 953, fr, within(t, T.sheetMove, T.sheetIn) ? 0.01 : 0.001);

    O.grayPage.visible = t >= T.pageOut;
    const pp = TR.pagePos(t);
    O.grayPage.position.set(pp[0], pp[1], pp[2]);
    O.grayPage.rotation.set(TR.pageTilt(t), -0.05, 0);
    jit(O.grayPage, 954, fr, within(t, T.pageOut, T.pageLand + 0.05) ? 0.01 : 0.0006);

    O.mark.visible = t >= T.stampHit + 0.02;
    O.stamp.visible = within(t, T.stampIn, T.stampOut + 0.36);
    const st = TR.stampPos(t);
    O.stamp.position.set(st[0], st[1], st[2]);
    O.stamp.scale.set(1, within(t, T.stampHit, T.stampHit + 0.1) ? 0.92 : 1, 1);
    O.stamp.rotation.set(0, -0.18, 0);
    jit(O.stamp, 955, fr, 0.008);

    [O.cardMe, O.cardGem].forEach((c, k) => {
      const v = TR.card[k](t);
      c.pivot.visible = v > 0.004;
      c.leaf.rotation.set(-HP * (1 - v) - 0.3 * v, 0, 0);
      jit(c.leaf, 960 + k, fr, 0.0015);
    });

    O.bubbles.forEach((b, k) => {
      const fly0 = T.bubbleFly + k * T.flyStep, arr = fly0 + T.flyDur;
      b.visible = t >= T.bubble[k] && t < arr;
      if (!b.visible) return;
      const pop = TR.bubblePop[k](t), u = clamp((t - fly0) / T.flyDur, 0, 1), eu = E.inOut(u);
      const home = b.userData.home;
      b.position.set(lerp(home[0], 0, eu), lerp(home[1], 0.9, eu) + 0.8 * Math.sin(Math.PI * u), lerp(home[2], 1.5, eu));
      b.rotation.set(0, b.userData.yaw * (1 - eu), b.userData.roll + u * 2.4);
      b.scale.setScalar(Math.max(0.001, pop * lerp(1, 0.3, eu)));
      jit(b, 965 + k, fr, 0.006);
    });
    const strokes = T.bubble.filter((tb) => t >= tb + 0.12).length;
    O.tally.material.map = O.tallyTex[strokes];
    O.tally.visible = within(t, T.bubble[0] + 0.1, T.cardsDown + 0.3);

    rise(O.avgCard, TR.avgCard(t) * 0.92);
    O.avgCard.rotation.set(-HP * (1 - TR.avgCard(t) * 0.92), 0.03, 0);
    rise(O.neq, TR.neq(t));
    O.neq.rotation.set(-HP * (1 - TR.neq(t)), 0.14, 0);

    O.flood.forEach((f, i) => {
      const m = f.m;
      m.visible = t >= f.t0;
      if (!m.visible) return;
      if (t < f.tLand) {
        const u = (t - f.t0) / f.dur;
        m.position.set(lerp(OMNI.x + srnd(i, 51) * 0.4, f.x, u), lerp(0.45, f.yRest, u) + f.peak * 4 * u * (1 - u), lerp(OMNI.z + OMNI.d / 2 + 0.1, f.z, u));
        m.rotation.set(f.spin[0] * (1 - u), lerp(0, f.yaw, u), f.spin[1] * (1 - u) * 0.6);
        jit(m, 1000 + i, fr, 0.02);
        return;
      }
      let x = f.x, y = f.yRest, z = f.z, rx = 0, rz = 0, yaw = f.yaw;
      if (f.onBook && t >= T.burst) {
        const u = clamp((t - T.burst - (i % 5) * 0.02) / 0.46, 0, 1);
        x = lerp(f.x, f.out[0], E.out(u));
        z = lerp(f.z, f.out[1], E.out(u));
        y = lerp(f.yRest, 0.005 + (T.spitCount + i) * 0.0022, u) + 0.9 * Math.sin(Math.PI * u);
        rx = Math.sin(Math.PI * u) * srnd(i, 57) * 2.2;
        rz = Math.sin(Math.PI * u) * srnd(i, 59) * 1.4;
        yaw = f.yaw + u * srnd(i, 61) * 2;
      }
      m.position.set(x, y, z);
      m.rotation.set(rx, yaw, rz);
      if (f.onBook && within(t, T.tremble[0], T.burst)) {
        const r = clamp((t - T.tremble[0]) / (T.tremble[1] - T.tremble[0]), 0, 1);
        m.position.y += Math.max(0, srnd(i, fr, 63)) * 0.02 * r;
        m.rotation.x += srnd(i, fr, 65) * 0.03 * r;
      }
      jit(m, 1000 + i, fr, t > T.burst && t < T.burst + 0.5 ? 0.015 : 0.0006);
    });

    // 相机：在关键机位之间缓动，自带定格抖动
    let k = 1;
    while (k < SHOTS.length - 1 && t >= SHOTS[k].t) k++;
    const s0 = SHOTS[k - 1], s1 = SHOTS[k];
    const u = E.sine(clamp((t - s0.t) / Math.max(1e-6, s1.t - s0.t), 0, 1));
    const tgt = s0.tgt.map((v, i) => lerp(v, s1.tgt[i], u));
    const dist = lerp(s0.dist, s1.dist, u);
    const el = lerp(s0.elev, s1.elev, u) * DEG, az = lerp(s0.azim, s1.azim, u) * DEG;
    camera.position.set(tgt[0] + dist * Math.cos(el) * Math.sin(az), tgt[1] + dist * Math.sin(el), tgt[2] + dist * Math.cos(el) * Math.cos(az));
    camera.position.x += srnd(970, fr) * 0.006 * VARS.jitter;
    camera.position.y += srnd(971, fr) * 0.004 * VARS.jitter;
    camera.lookAt(tgt[0], tgt[1], tgt[2]);
    camera.updateMatrixWorld();

    const U = postMat.uniforms;
    U.seed.value = fr % 113;
    U.boil.value = 0.55 * VARS.boil;
    U.grain.value = 0.034 * VARS.matter;
    U.flicker.value = 1 + srnd(972, fr) * 0.014 * VARS.flicker;
    U.vignette.value = 0.62;
    U.warmth.value = 0.35;
    O.key.intensity = O.keyBase * (1 + srnd(973, fr) * 0.02 * VARS.flicker);
    const spot = TR.spot(t);
    if (spot > 0) {
      _v.set(0, 1.0, 1.4).project(camera);
      U.spot.value.set((_v.x + 1) / 2, (_v.y + 1) / 2, spot);
    } else U.spot.value.set(0.5, 0.5, 0);
  }

  // ---------------------------------------------------------------- 渲染与播放
  let ready = false, lastFrame = -1000, playing = true, now = 0, frozen = false;

  function renderAt(time) {
    if (!ready) return;
    const step = frameAt(Math.max(0, time));
    if (step.frame === lastFrame && !frozen) return;
    lastFrame = step.frame;
    update(step.t, step.frame);
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    if (window.__onFrame) window.__onFrame(Math.max(0, time));
    updateCaption(Math.max(0, time));
  }

  function updateCaption(t) {
    const el = document.getElementById("caption");
    if (!el) return;
    const idx = CUES.findIndex((c) => t >= c[0] && t < c[1]);
    if (idx < 0) {
      el.style.opacity = "0";
      return;
    }
    if (el.dataset.idx !== String(idx)) {
      el.dataset.idx = String(idx);
      el.textContent = CUES_TEXT[idx];
      el.style.transform = "rotate(" + CUES_ROT[idx % CUES_ROT.length] + "deg)";
    }
    const c = CUES[idx];
    const inU = (t - c[0]) / 0.22;
    const outU = (c[1] - t) / 0.12;
    const steps = Math.min(3, Math.floor(inU * 3 + 0.001));
    el.style.opacity = t > c[0] + 0.02 && outU > 0.06 ? "1" : "0";
    el.style.setProperty("--in-top", (3 - steps) * 5 + "px");
    el.style.setProperty("--in-scale", 0.97 + 0.01 * steps);
  }

  const CUES = [
    [0.0, 1.9], [1.9, 3.5], [3.6, 5.4], [5.4, 7.2], [7.9, 9.3], [9.6, 11.4],
    [11.5, 14.0], [14.1, 16.0], [16.1, 19.0], [19.1, 22.2], [22.3, 25.4],
    [26.0, 28.4], [28.4, 30.6], [30.8, 33.0], [33.1, 35.5], [35.6, 38.2],
  ];
  const CUES_TEXT = [
    "我一般不会只甩给豆包一句话",
    "出来的东西，长得都差不多",
    "我会和它来回聊上几轮",
    "一轮一轮，聊出一整套约束",
    "把每一条约束，都钉进这本书",
    "五个角度，一条一条拉出来",
    "第一条：世界观和故事背景",
    "第二条：这条片子的时间跨度",
    "第三条：每个镜头所处的时代",
    "第四条：用什么样的画面风格",
    "第五条：剪辑节奏和声音设计",
    "约束越多，出来的东西",
    "越不像那个「平均水平」",
    "可内容，早就随手就能生成了",
    "足够多的约束，就是独特性",
    "也是它被记住的理由",
  ];
  const CUES_ROT = [-0.7, -0.2, 0.4, -0.5, 0.1, 0.6, -0.4, 0.2, 0.7, -0.3, 0.3, -0.6, -0.1, 0.5, -0.5, 0.1];

  function loop() {
    if (!playing || frozen) return;
    now = (now + (performance.now() - loopLast) / 1000) % DURATION;
    loopLast = performance.now();
    renderAt(now);
    requestAnimationFrame(loop);
  }
  let loopLast = performance.now();

  function seek(t) {
    frozen = true;
    playing = false;
    now = clamp(t, 0, DURATION);
    lastFrame = -1000;
    renderAt(now);
  }
  function play() {
    if (!frozen && playing) return;
    frozen = false;
    playing = true;
    loopLast = performance.now();
    requestAnimationFrame(loop);
  }
  function pause() {
    playing = false;
    frozen = true;
    renderAt(now);
  }

  window.__popupBook = {
    duration: DURATION,
    cues: CUES.map(function (c, i) { return [c[0], c[1], CUES_TEXT[i]]; }),
    seek: function (t) { seek(t); },
    play: play,
    pause: pause,
    isPlaying: function () { return playing && !frozen; },
    setVars: function (patch) {
      VARS = Object.assign({}, VARS, patch);
      frameAt = makeClock(VARS.fps);
      lastFrame = -1000;
      if (!playing) renderAt(now);
    },
    getVars: function () { return Object.assign({}, VARS); },
    renderAtTime: function (t) {
      const step = frameAt(clamp(t, 0, DURATION));
      update(step.t, step.frame);
      renderer.setRenderTarget(rt);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
      updateCaption(clamp(t, 0, DURATION));
    },
  };

  build();
  buildTracks();
  ready = true;

  const q = new URLSearchParams(location.search);
  const still = q.get("t");
  if (still !== null && still !== "") {
    seek(Number(still));
  } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    seek(37.6);
  } else {
    loopLast = performance.now();
    requestAnimationFrame(loop);
  }
})();






