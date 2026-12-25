/* ============================================================================
   Minest 宝石库 · 藍猫屋 (@ainekoya) Fantasy Gem & Artifact Vault
   8 handcrafted interactive 3D-tilted optical jewelry collections (25 pieces):
     1. earhook   — 星月水晶耳挂 (4 colorways)
     2. necklace  — 银丝晶柱项链 (4 colorways)
     3. brocade   — 提花天鹅绒领结 (3 colorways)
     4. grimoire  — 巴洛克星云魔导盒 (2 colorways)
     5. hairpin   — 星月圣剑发簪 (2 colorways)
     6. sword     — 月相星芒圣剑坠 (2 colorways)
     7. bolo      — 星钥星云波洛领带 (3 colorways)
     8. ribbontie — 星辰缎带领结 (5 actual delivered colorways)
   Zero-WebGL-limit high-craft real-time optical renderer:
   - True 3D perspective tilt + spring pendulum physics for chains/moons/keys
   - Faceted crystal obelisks with caustic glow & angle-dependent specular fire
   - Multi-layer parallax nebula cabochons with dichroic shimmer & stardust
   ============================================================================ */

const GEM_COLLECTIONS = [
  {
    id: 'zodiaccompact',
    name: '十二星宫钥匙星镜',
    tag: 'Honey Sugar · 2色 镜+秘钥',
    badge: '2 款',
    metal: 'gold',
    variants: [
      { id: 'gold-starlight', name: '鎏金星海秘镜·金钥', swatch: '#d4af37', metal: 'gold', gem: ['#081e78', '#0b38b4', '#1298b8', '#9beeff'], keyGem: ['#0a3f68', '#1f88c9', '#7be2ff', '#eefcff'], fire: '#7ef3ff', accent: '#f7de8c', glow: 'rgba(26,158,214,.38)' },
      { id: 'silver-starlight', name: '月银星海秘镜·银钥', swatch: '#cbd5e1', metal: 'silver', gem: ['#081a6e', '#1144be', '#129cb8', '#b8f4ff'], keyGem: ['#131868', '#293cd6', '#726bff', '#e2dcff'], fire: '#a5b4fc', accent: '#f1f5f9', glow: 'rgba(99,138,248,.38)' }
    ]
  },
  {
    id: 'earhook',
    name: '星月水晶耳挂',
    tag: '4色 · 水晶耳挂',
    badge: '4 款',
    metal: 'gold',
    variants: [
      { id: 'emerald', name: '祖母绿翡翠', swatch: '#0e9e7e', metal: 'gold', gem: ['#042f2a', '#0c7c66', '#2de0b0', '#c8fff0'], fire: '#56ffd8', accent: '#12a886', glow: 'rgba(28,220,170,.34)' },
      { id: 'ruby', name: '绯红宝石', swatch: '#c9184a', metal: 'gold', gem: ['#3a0415', '#9e113d', '#ef2d76', '#ffc2de'], fire: '#ff6ba9', accent: '#d11b52', glow: 'rgba(239,45,118,.34)' },
      { id: 'sapphire', name: '皇家蓝宝石', swatch: '#1d4ed8', metal: 'gold', gem: ['#081442', '#173bb0', '#3b82f6', '#dbeafe'], fire: '#7dd3fc', accent: '#2563eb', glow: 'rgba(59,130,246,.34)' },
      { id: 'quartz', name: '冰晶白水晶', swatch: '#dbe4f0', metal: 'gold', gem: ['#283242', '#708299', '#cbd5e1', '#ffffff'], fire: '#f0f9ff', accent: '#e2e8f0', glow: 'rgba(226,232,240,.28)' }
    ]
  },
  {
    id: 'necklace',
    name: '银丝晶柱项链',
    tag: '4色 · 维多利亚晶柱',
    badge: '4 款',
    metal: 'silver',
    variants: [
      { id: 'glacier', name: '冰川天蓝', swatch: '#38bdf8', metal: 'silver', gem: ['#0c2742', '#1877b8', '#56ccf2', '#e0faff'], fire: '#7ef3ff', accent: '#67d8f7', glow: 'rgba(86,204,242,.36)' },
      { id: 'amethyst', name: '薰衣草紫晶', swatch: '#a855f7', metal: 'silver', gem: ['#260d44', '#6d28d9', '#c084fc', '#f5e8ff'], fire: '#e879f9', accent: '#b77af7', glow: 'rgba(192,132,252,.36)' },
      { id: 'sapphire', name: '深海蓝宝石', swatch: '#1e40af', metal: 'silver', gem: ['#060f33', '#153494', '#3b82f6', '#cde6ff'], fire: '#60a5fa', accent: '#2563eb', glow: 'rgba(59,130,246,.38)' },
      { id: 'aurora', name: '极光双色晶', swatch: '#8b5cf6', metal: 'silver', gem: ['#2e0e47', '#9333ea', '#22d3ee', '#d9fff8'], fire: '#34d399', accent: '#e879f9', dichroic: true, glow: 'rgba(45,212,191,.36)' }
    ]
  },
  {
    id: 'brocade',
    name: '提花天鹅绒领结',
    tag: '3色 · 巴洛克织锦',
    badge: '3 款',
    metal: 'gold',
    variants: [
      { id: 'crimson', name: '绯红金织红宝', swatch: '#991b1b', metal: 'gold', ribbon: ['#450a0a', '#7f1d1d', '#991b1b'], trim: '#d9a441', gem: ['#3b040c', '#991124', '#ef233c', '#ffccd5'], fire: '#ff8fa3', nebula: false, glow: 'rgba(239,35,60,.32)' },
      { id: 'royalblue', name: '皇家蓝银织欧泊', swatch: '#1d4ed8', metal: 'silver', ribbon: ['#0b1947', '#16328a', '#1e40af'], trim: '#cbd5e1', gem: ['#071238', '#1542b8', '#38bdf8', '#e0f7ff'], fire: '#67e8f9', nebula: true, glow: 'rgba(56,189,248,.34)' },
      { id: 'purple', name: '皇家紫银织双色', swatch: '#6b21a8', metal: 'silver', ribbon: ['#260a3d', '#4c1478', '#6b21a8'], trim: '#d8cfe8', gem: ['#1c093d', '#4f46e5', '#a855f7', '#e9d5ff'], fire: '#67e8f9', nebula: true, dichroic: true, glow: 'rgba(168,85,247,.34)' }
    ]
  },
  {
    id: 'grimoire',
    name: '巴洛克星云魔导盒',
    tag: '2色 · 浮雕秘典盒',
    badge: '2 款',
    metal: 'bronze',
    variants: [
      { id: 'bronze', name: '古铜巴洛克星云', swatch: '#926c3b', metal: 'bronze', gem: ['#070b2b', '#1b2d8a', '#3b6ef5', '#a5d8ff'], fire: '#7dd3fc', nebula: true, glow: 'rgba(59,110,245,.34)' },
      { id: 'silver', name: '古银巴洛克星云', swatch: '#9ca3af', metal: 'silver', gem: ['#110c38', '#3730a3', '#818cf8', '#e0e7ff'], fire: '#c4b5fd', nebula: true, glow: 'rgba(129,140,248,.34)' }
    ]
  },
  {
    id: 'hairpin',
    name: '星月圣剑发簪',
    tag: '2色 · 古银星云簪',
    badge: '2 款',
    metal: 'silver',
    variants: [
      { id: 'sapphire', name: '蓝星云圣剑簪', swatch: '#2563eb', metal: 'silver', gem: ['#061038', '#1438a8', '#38bdf8', '#dbeafe'], fire: '#7dd3fc', nebula: true, glow: 'rgba(56,189,248,.36)' },
      { id: 'amethyst', name: '紫星云圣剑簪', swatch: '#9333ea', metal: 'silver', gem: ['#210938', '#6b21a8', '#d946ef', '#fae8ff'], fire: '#f0abfc', nebula: true, glow: 'rgba(217,70,239,.34)' }
    ]
  },
  {
    id: 'sword',
    name: '月相星芒圣剑坠',
    tag: '2色 · 七月相镶嵌',
    badge: '2 款',
    metal: 'silver',
    variants: [
      { id: 'cobalt', name: '钴蓝月相圣剑', swatch: '#1d4ed8', metal: 'silver', gem: ['#060d2e', '#17369c', '#3b82f6', '#bae6fd'], fire: '#60a5fa', inlays: ['#0f256e', '#17389e', '#1d4ed8', '#2563eb', '#3b82f6', '#38bdf8', '#60a5fa'], nebula: true, glow: 'rgba(59,130,246,.36)' },
      { id: 'violet', name: '紫晶月相圣剑', swatch: '#7e22ce', metal: 'silver', gem: ['#1c0736', '#581c87', '#a855f7', '#f3e8ff'], fire: '#e879f9', inlays: ['#2e1065', '#4c1d95', '#6b21a8', '#7e22ce', '#9333ea', '#a855f7', '#c084fc'], nebula: true, glow: 'rgba(168,85,247,.36)' }
    ]
  },
  {
    id: 'bolo',
    name: '星钥星云波洛领带',
    tag: '3色 · 秘钥编织绳',
    badge: '3 款',
    metal: 'silver',
    variants: [
      { id: 'rose', name: '玫瑰金紫星云', swatch: '#c026d3', metal: 'bronze', gem: ['#2d0a2e', '#9d174d', '#d946ef', '#fde68a'], fire: '#fbbf24', nebula: true, dichroic: true, glow: 'rgba(217,70,239,.34)' },
      { id: 'cobalt', name: '钴蓝星河', swatch: '#2563eb', metal: 'silver', gem: ['#050c33', '#1534a6', '#3b82f6', '#93c5fd'], fire: '#38bdf8', nebula: true, glow: 'rgba(59,130,246,.38)' },
      { id: 'obsidian', name: '午夜星尘', swatch: '#334155', metal: 'silver', gem: ['#060812', '#131b33', '#334155', '#cbd5e1'], fire: '#93c5fd', nebula: true, glow: 'rgba(148,163,184,.28)' }
    ]
  },
  {
    id: 'ribbontie',
    name: '星辰缎带领结',
    tag: '5色 · 实装全色系',
    badge: '5 款',
    metal: 'gold',
    variants: [
      { id: 'aurora-green', name: '森绿极光欧泊', swatch: '#14532d', metal: 'gold', ribbon: ['#0b2e21', '#144734', '#1d5e46'], stitch: '#d4af37', gem: ['#103b38', '#0d9488', '#c084fc', '#fef08a'], fire: '#5eead4', nebula: true, dichroic: true, glow: 'rgba(45,212,191,.34)' },
      { id: 'charcoal-rose', name: '炭黑玫瑰紫晶', swatch: '#374151', metal: 'gold', ribbon: ['#16191f', '#252932', '#333845'], stitch: '#d4af37', gem: ['#310a33', '#a21caf', '#ec4899', '#fde68a'], fire: '#f472b6', nebula: true, dichroic: true, glow: 'rgba(236,72,153,.34)' },
      { id: 'navy-sapphire', name: '午夜蓝星河', swatch: '#1e3a8a', metal: 'silver', ribbon: ['#0c1733', '#162854', '#1e3a73'], stitch: '#cbd5e1', gem: ['#061038', '#1d4ed8', '#38bdf8', '#e0f2fe'], fire: '#7dd3fc', nebula: true, glow: 'rgba(56,189,248,.38)' },
      { id: 'plum-garnet', name: '酒红石榴石', swatch: '#701a45', metal: 'silver', ribbon: ['#2e0b1f', '#4f1435', '#6b1d47'], stitch: '#d6d3d1', gem: ['#2b030c', '#7f1d1d', '#dc2626', '#fecaca'], fire: '#f87171', nebula: false, glow: 'rgba(220,38,38,.32)' },
      { id: 'forest-lagoon', name: '森绿翡翠星湖', swatch: '#0f766e', metal: 'silver', ribbon: ['#0b2e26', '#13473b', '#1c6152'], stitch: '#d1d5db', gem: ['#052e2b', '#0d9488', '#34d399', '#d1fae5'], fire: '#6ee7b7', nebula: true, glow: 'rgba(52,211,153,.36)' }
    ]
  }
];

function mountGemPiece(container, collectionId, options = {}) {
  const col = GEM_COLLECTIONS.find(c => c.id === collectionId) || GEM_COLLECTIONS[0];
  const isFull = !!options.fullscreen;
  let variantIdx = Math.max(0, Math.min(col.variants.length - 1, options.variantIndex || 0));

  const root = document.createElement('div');
  root.className = 'gem-root' + (isFull ? ' gem-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'gem-canvas';
  root.appendChild(canvas);

  // Subtle swatch bar at bottom for switching authentic colorways
  const bar = document.createElement('div');
  bar.className = 'gem-bar';
  const swatchBtns = [];
  col.variants.forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gem-sw' + (i === variantIdx ? ' on' : '');
    b.title = v.name;
    b.setAttribute('aria-label', v.name);
    b.innerHTML = '<i style="background:' + v.swatch + '"></i>' + (isFull ? '<span>' + v.name + '</span>' : '');
    b.addEventListener('click', e => {
      e.stopPropagation();
      variantIdx = i;
      swatchBtns.forEach((btn, j) => btn.classList.toggle('on', j === i));
      if (labelEl) labelEl.textContent = v.name;
      // Give a tiny playful sway impulse on switch
      swayVel += (Math.random() > 0.5 ? 1 : -1) * 0.24;
    });
    swatchBtns.push(b);
    bar.appendChild(b);
  });
  root.appendChild(bar);

  let labelEl = null;
  if (isFull) {
    labelEl = document.createElement('div');
    labelEl.className = 'gem-vlabel';
    labelEl.textContent = col.variants[variantIdx].name;
    root.appendChild(labelEl);
  }

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');
  let W = 320, H = 220, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let alive = true, raf = 0, visible = true;

  // Interactive 3D tilt + spring pendulum physics
  let rotX = 0.04, rotY = -0.06, targetRX = 0.04, targetRY = -0.06;
  let sway = 0, swayVel = 0;
  let dragging = false, lastX = 0, lastY = 0;
  let t0 = performance.now();

  // Deterministic sparkle seeds per piece
  const sparks = [];
  let seed = 1337 + col.id.charCodeAt(0) * 97 + col.id.charCodeAt(1) * 31;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 64; i++) {
    sparks.push({
      x: (rand() - 0.5) * 1.8,
      y: (rand() - 0.5) * 1.8,
      z: 0.2 + rand() * 0.8,
      r: 0.5 + rand() * 1.7,
      phase: rand() * Math.PI * 2,
      hueShift: rand()
    });
  }

  function resize() {
    const rect = root.getBoundingClientRect();
    W = Math.max(120, Math.round(rect.width));
    H = Math.max(120, Math.round(rect.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  let io = null;
  if ('IntersectionObserver' in window && !isFull) {
    io = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting !== false;
    }, { threshold: 0.02 });
    io.observe(root);
  }

  function onDown(e) {
    if (e.target.closest('.gem-bar')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  }
  function onMove(e) {
    const rect = canvas.getBoundingClientRect();
    if (dragging) {
      const dx = (e.clientX - lastX) / Math.max(120, rect.width);
      const dy = (e.clientY - lastY) / Math.max(120, rect.height);
      targetRY = Math.max(-0.85, Math.min(0.85, targetRY + dx * 2.1));
      targetRX = Math.max(-0.55, Math.min(0.55, targetRX + dy * 1.6));
      swayVel += dx * 2.4;
      lastX = e.clientX;
      lastY = e.clientY;
    } else {
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRY = nx * 0.34;
      targetRX = ny * 0.22;
    }
  }
  function onUp() { dragging = false; }
  function onLeave() {
    if (!dragging) { targetRX = 0.04; targetRY = -0.06; }
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);

  // ---- Metal palettes ----
  function metalStops(kind) {
    if (kind === 'gold') return ['#543c12', '#b88a32', '#f7de8c', '#c89738', '#684a16'];
    if (kind === 'bronze') return ['#2b2016', '#7d5e3a', '#d4b589', '#8a6842', '#362719'];
    return ['#303642', '#8f99a8', '#f2f6fc', '#9aa4b2', '#3f4654']; // antique silver
  }
  function makeMetalGrad(x0, y0, x1, y1, kind, lightShift) {
    const s = metalStops(kind);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    const p = Math.max(0.18, Math.min(0.82, 0.48 + lightShift * 0.35));
    g.addColorStop(0, s[0]);
    g.addColorStop(Math.max(0.05, p - 0.24), s[1]);
    g.addColorStop(p, s[2]);
    g.addColorStop(Math.min(0.95, p + 0.24), s[3]);
    g.addColorStop(1, s[4]);
    return g;
  }

  // ---- Draw 4/8-point celestial star ----
  function drawStar(cx, cy, rOuter, rInner, points, fill) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points - Math.PI / 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  // ---- Draw crescent moon ----
  function drawCrescent(cx, cy, r, fill, angle = -0.35) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.35, Math.PI * 2 - 0.35, false);
    ctx.arc(r * 0.42, 0, r * 0.82, Math.PI * 2 - 0.52, 0.52, true);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  // ---- Draw delicate metallic chain ----
  function drawChain(x0, y0, x1, y1, sag, metal, light) {
    ctx.save();
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5 + sag;
    ctx.strokeStyle = makeMetalGrad(x0, y0, x1, y1, metal, light);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([2.4, 1.8]);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ---- Draw faceted translucent obelisk crystal point ----
  function drawObeliskCrystal(cx, topY, w, h, v, t, light) {
    ctx.save();
    const tipY = topY + h;
    const midY = topY + h * 0.62;
    const hw = w * 0.5;
    const ridgeX = cx + light * hw * 0.36;

    // Caustic glow on dark velvet beneath crystal
    const caustic = ctx.createRadialGradient(cx + light * 12, midY + h * 0.14, 2, cx, midY + h * 0.14, w * 1.65);
    caustic.addColorStop(0, v.glow);
    caustic.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = caustic;
    ctx.beginPath();
    ctx.ellipse(cx + light * 10, midY + h * 0.18, w * 1.45, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Base crystal silhouette
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.68, topY);
    ctx.lineTo(cx + hw * 0.68, topY);
    ctx.lineTo(cx + hw, midY);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(cx - hw, midY);
    ctx.closePath();

    const bodyG = ctx.createLinearGradient(cx - hw, topY, cx + hw, tipY);
    bodyG.addColorStop(0, v.gem[0]);
    bodyG.addColorStop(0.45, v.gem[1]);
    bodyG.addColorStop(0.78, v.gem[2]);
    bodyG.addColorStop(1, v.gem[3]);
    ctx.fillStyle = bodyG;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Facet 1: Left bevel
    const f1 = ctx.createLinearGradient(cx - hw, topY, ridgeX, tipY);
    f1.addColorStop(0, 'rgba(0,0,0,.38)');
    f1.addColorStop(0.55, v.gem[1]);
    f1.addColorStop(1, v.fire);
    ctx.fillStyle = f1;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.68, topY);
    ctx.lineTo(ridgeX - hw * 0.28, topY);
    ctx.lineTo(ridgeX - hw * 0.35, midY);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(cx - hw, midY);
    ctx.closePath();
    ctx.fill();

    // Facet 2: Center table (bright luminous refraction)
    const f2 = ctx.createLinearGradient(cx, topY, cx, tipY);
    f2.addColorStop(0, v.gem[1]);
    f2.addColorStop(0.42, v.gem[2]);
    f2.addColorStop(0.84, v.gem[3]);
    f2.addColorStop(1, '#ffffff');
    ctx.fillStyle = f2;
    ctx.globalAlpha = 0.68 + 0.16 * Math.sin(t * 1.4 + light * 2);
    ctx.beginPath();
    ctx.moveTo(ridgeX - hw * 0.28, topY);
    ctx.lineTo(ridgeX + hw * 0.32, topY);
    ctx.lineTo(ridgeX + hw * 0.42, midY);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(ridgeX - hw * 0.35, midY);
    ctx.closePath();
    ctx.fill();

    // Facet 3: Right specular shoulder
    const f3 = ctx.createLinearGradient(ridgeX + hw * 0.2, topY, cx + hw, midY);
    f3.addColorStop(0, v.dichroic ? v.fire : v.gem[2]);
    f3.addColorStop(0.6, v.gem[0]);
    f3.addColorStop(1, 'rgba(255,255,255,.45)');
    ctx.fillStyle = f3;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.moveTo(ridgeX + hw * 0.32, topY);
    ctx.lineTo(cx + hw * 0.68, topY);
    ctx.lineTo(cx + hw, midY);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(ridgeX + hw * 0.42, midY);
    ctx.closePath();
    ctx.fill();

    // Moving internal specular gleam band
    const gleamX = cx + (light * 0.9 + Math.sin(t * 0.9) * 0.18) * hw;
    const gleam = ctx.createLinearGradient(gleamX - hw * 0.5, topY, gleamX + hw * 0.5, tipY);
    gleam.addColorStop(0, 'rgba(255,255,255,0)');
    gleam.addColorStop(0.48, 'rgba(255,255,255,.55)');
    gleam.addColorStop(0.56, 'rgba(255,255,255,.08)');
    gleam.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = gleam;
    ctx.fillRect(cx - hw, topY, w, h);

    ctx.restore();

    // Crisp facet ridge lines
    ctx.strokeStyle = 'rgba(255,255,255,.52)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(ridgeX - hw * 0.28, topY);
    ctx.lineTo(ridgeX - hw * 0.35, midY);
    ctx.lineTo(cx, tipY);
    ctx.moveTo(ridgeX + hw * 0.32, topY);
    ctx.lineTo(ridgeX + hw * 0.42, midY);
    ctx.lineTo(cx, tipY);
    ctx.moveTo(cx - hw, midY);
    ctx.lineTo(ridgeX - hw * 0.35, midY);
    ctx.lineTo(ridgeX + hw * 0.42, midY);
    ctx.lineTo(cx + hw, midY);
    ctx.stroke();

    // Outer crystal edge rim
    ctx.strokeStyle = 'rgba(255,255,255,.38)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.68, topY);
    ctx.lineTo(cx + hw * 0.68, topY);
    ctx.lineTo(cx + hw, midY);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(cx - hw, midY);
    ctx.closePath();
    ctx.stroke();

    // Tiny star glint near tip
    const glintA = 0.55 + 0.45 * Math.sin(t * 2.6 + light * 4);
    ctx.globalAlpha = glintA;
    drawStar(ridgeX + hw * 0.28, midY + h * 0.08, w * 0.22, w * 0.04, 4, '#ffffff');
    ctx.restore();
  }

  // ---- Draw ornate Victorian filigree conical crystal cap ----
  function drawCrystalCap(cx, topY, w, h, metal, light) {
    ctx.save();
    const mg = makeMetalGrad(cx - w * 0.6, topY, cx + w * 0.6, topY + h, metal, light);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.quadraticCurveTo(cx + w * 0.24, topY + h * 0.55, cx + w * 0.52, topY + h);
    ctx.lineTo(cx + w * 0.26, topY + h * 0.84);
    ctx.lineTo(cx, topY + h * 1.12);
    ctx.lineTo(cx - w * 0.26, topY + h * 0.84);
    ctx.lineTo(cx - w * 0.52, topY + h);
    ctx.quadraticCurveTo(cx - w * 0.24, topY + h * 0.55, cx, topY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.32)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Filigree beads along cone
    for (let i = 0; i < 4; i++) {
      const py = topY + h * (0.28 + i * 0.2);
      ctx.beginPath();
      ctx.arc(cx, py, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- Draw domed oval nebula / faceted cabochon in ornate filigree bezel ----
  function drawOvalBezelGem(cx, cy, rx, ry, v, metal, t, light, prongs = true) {
    ctx.save();

    // Ambient gemstone aura
    const aura = ctx.createRadialGradient(cx, cy, rx * 0.2, cx, cy, rx * 2.2);
    aura.addColorStop(0, v.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 2.1, ry * 1.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ornate scalloped outer filigree frame
    const mg = makeMetalGrad(cx - rx * 1.4, cy - ry * 1.4, cx + rx * 1.4, cy + ry * 1.4, metal, light);
    const petalCount = 16;
    ctx.fillStyle = mg;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const px = cx + Math.cos(a) * (rx * 1.16);
      const py = cy + Math.sin(a) * (ry * 1.16);
      const pr = (i % 2 === 0 ? 0.22 : 0.14) * rx;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Outer bezel ring
    ctx.strokeStyle = mg;
    ctx.lineWidth = Math.max(2.6, rx * 0.18);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.07, ry * 1.07, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Gemstone interior
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    // Deep curved radial gradient shifted by 3D tilt (parallax depth!)
    const gx = cx - rx * 0.25 + rotY * rx * 0.48;
    const gy = cy - ry * 0.22 + rotX * ry * 0.45;
    const bg = ctx.createRadialGradient(gx, gy, rx * 0.08, cx, cy, ry * 1.25);
    bg.addColorStop(0, v.gem[3]);
    bg.addColorStop(0.28, v.gem[2]);
    bg.addColorStop(0.68, v.gem[1]);
    bg.addColorStop(1, v.gem[0]);
    ctx.fillStyle = bg;
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

    if (v.nebula) {
      // Swirling dichroic nebula clouds with parallax
      for (let layer = 0; layer < 3; layer++) {
        const px = cx + rotY * rx * (0.35 + layer * 0.25) + Math.sin(t * 0.6 + layer * 2.1) * rx * 0.14;
        const py = cy + rotX * ry * (0.35 + layer * 0.25) + Math.cos(t * 0.5 + layer * 1.7) * ry * 0.14;
        const ng = ctx.createRadialGradient(px, py, 1, px, py, ry * (0.65 - layer * 0.1));
        ng.addColorStop(0, layer === 1 ? v.fire : v.gem[2]);
        ng.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.52;
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.ellipse(px, py, rx * 0.85, ry * 0.52, layer * 0.9 + t * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      // Parallax micro-glitter stardust flecks
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        const sx = cx + sp.x * rx * 0.72 + rotY * rx * sp.z * 0.55;
        const sy = cy + sp.y * ry * 0.72 + rotX * ry * sp.z * 0.55;
        const tw = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + sp.phase + rotY * 5), 2);
        ctx.globalAlpha = tw * 0.95;
        ctx.fillStyle = sp.hueShift > 0.62 ? '#ffffff' : (sp.hueShift > 0.3 ? v.fire : v.gem[3]);
        ctx.beginPath();
        ctx.arc(sx, sy, sp.r * Math.max(0.65, rx / 22), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Faceted ruby/garnet crown facets
      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(cx + rotY * 4, cy + rotX * 4, rx * 0.52, ry * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rx * 0.52 + rotY * 4, cy + Math.sin(a) * ry * 0.52 + rotX * 4);
        ctx.lineTo(cx + Math.cos(a) * rx * 1.05, cy + Math.sin(a) * ry * 1.05);
        ctx.stroke();
      }
    }

    // Domed glass specular highlight
    ctx.globalAlpha = 0.78;
    const specX = cx - rx * 0.28 - rotY * rx * 0.32;
    const specY = cy - ry * 0.34 - rotX * ry * 0.28;
    const spec = ctx.createRadialGradient(specX, specY, 0.5, specX, specY, rx * 0.55);
    spec.addColorStop(0, 'rgba(255,255,255,.95)');
    spec.addColorStop(0.45, 'rgba(255,255,255,.28)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.ellipse(specX, specY, rx * 0.5, ry * 0.32, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Rim reflection on bottom opposite edge
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = v.fire;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, 0.2, Math.PI * 0.85);
    ctx.stroke();

    ctx.restore();

    // 4 filigree claw prongs gripping the cabochon
    if (prongs) {
      ctx.fillStyle = mg;
      const angles = [-0.72, 0.72, Math.PI - 0.72, Math.PI + 0.72];
      for (const a of angles) {
        const px = cx + Math.cos(a) * rx * 0.95;
        const py = cy + Math.sin(a) * ry * 0.95;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, rx * 0.12), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---- Draw luxury dark velvet display backdrop ----
  function drawBackdrop(v, light) {
    const bg = ctx.createRadialGradient(W * (0.5 - light * 0.16), H * 0.38, 12, W * 0.5, H * 0.52, Math.max(W, H) * 0.82);
    bg.addColorStop(0, '#191d27');
    bg.addColorStop(0.55, '#0e1118');
    bg.addColorStop(1, '#07090d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle colored velvet spotlight behind jewelry
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.48, 8, W * 0.5, H * 0.48, Math.min(W, H) * 0.56);
    glow.addColorStop(0, v.glow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Fine gold/silver celestial corner frame accent
    ctx.strokeStyle = 'rgba(212,181,137,.11)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, W - 20, H - 20);
  }

  // =========================================================================
  // 8 COLLECTION RENDERERS (Faithfully modeled from @ainekoya's 8 photos)
  // =========================================================================

  function renderEarhook(v, t, light, S) {
    const mg = makeMetalGrad(-50 * S, -75 * S, 55 * S, 65 * S, v.metal, light);
    // Large curved C-shaped ear hook wire
    ctx.save();
    ctx.strokeStyle = mg;
    ctx.lineWidth = 4.4 * S;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(4 * S, -34 * S, 42 * S, -Math.PI * 0.84, Math.PI * 0.52);
    ctx.stroke();

    // Inner specular wire highlight
    ctx.strokeStyle = 'rgba(255,248,220,.45)';
    ctx.lineWidth = 1.2 * S;
    ctx.beginPath();
    ctx.arc(4 * S, -34 * S, 42 * S, -Math.PI * 0.72, Math.PI * 0.2);
    ctx.stroke();

    // Upper kite/rhombus bezel gem
    ctx.save();
    ctx.translate(-30 * S, -42 * S);
    ctx.fillStyle = v.gem[2];
    ctx.beginPath();
    ctx.moveTo(0, -11 * S); ctx.lineTo(7 * S, 0); ctx.lineTo(0, 11 * S); ctx.lineTo(-7 * S, 0); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = mg; ctx.lineWidth = 1.8 * S; ctx.stroke();
    ctx.restore();

    // Pendulum-swinging chains & charms
    ctx.save();
    ctx.translate(4 * S, 8 * S);
    ctx.rotate(sway * 0.45);

    // Left chain -> crescent moon + faceted drop bead
    drawChain(-24 * S, -14 * S, -22 * S, 18 * S, 4 * S, v.metal, light);
    drawCrescent(-22 * S, 22 * S, 12 * S, mg, -0.25);
    drawChain(-22 * S, 33 * S, -20 * S, 52 * S, 2 * S, v.metal, light);
    ctx.fillStyle = v.gem[2];
    ctx.beginPath();
    ctx.moveTo(-20 * S, 48 * S); ctx.lineTo(-15 * S, 58 * S); ctx.lineTo(-20 * S, 65 * S); ctx.lineTo(-25 * S, 58 * S); ctx.closePath();
    ctx.fill();

    // Center fine chain -> tiny star + accent gem
    drawChain(-4 * S, -2 * S, -4 * S, 34 * S, 2 * S, v.metal, light);
    drawStar(-4 * S, 36 * S, 7 * S, 2.5 * S, 5, mg);
    ctx.fillStyle = v.gem[3];
    ctx.beginPath(); ctx.arc(-4 * S, 50 * S, 3.6 * S, 0, Math.PI * 2); ctx.fill();

    // Right main chain -> ornate gold cap + faceted obelisk crystal
    drawChain(16 * S, -6 * S, 18 * S, 16 * S, 2 * S, v.metal, light);
    drawObeliskCrystal(18 * S, 28 * S, 26 * S, 56 * S, v, t, light);
    drawCrystalCap(18 * S, 14 * S, 28 * S, 20 * S, v.metal, light);

    ctx.restore();
    ctx.restore();
  }

  function renderNecklace(v, t, light, S) {
    const mg = makeMetalGrad(-55 * S, -65 * S, 55 * S, 30 * S, v.metal, light);
    // Fine 60cm stainless chain rising upward
    drawChain(-56 * S, -88 * S, -34 * S, -56 * S, 6 * S, 'silver', light);
    drawChain(56 * S, -88 * S, 34 * S, -56 * S, 6 * S, 'silver', light);

    // Ornate horizontal Victorian filigree bar
    ctx.save();
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.roundRect(-38 * S, -60 * S, 76 * S, 11 * S, 5 * S);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 0.9 * S;
    ctx.stroke();
    // Scrollwork flourishes on bar ends
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * 34 * S, -54.5 * S, 6.5 * S, 0, Math.PI * 2);
      ctx.fillStyle = mg; ctx.fill();
      ctx.beginPath();
      ctx.arc(dir * 16 * S, -54.5 * S, 3 * S, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    }

    // Pendulum hanging assembly
    ctx.translate(0, -48 * S);
    ctx.rotate(sway * 0.42);

    // Round beaded-bezel accent stone
    drawChain(0, 0, 0, 14 * S, 0, 'silver', light);
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(0, 20 * S, 10.5 * S, 0, Math.PI * 2); ctx.fill();
    const ag = ctx.createRadialGradient(-2 * S, 18 * S, 1, 0, 20 * S, 8 * S);
    ag.addColorStop(0, v.gem[3]); ag.addColorStop(0.55, v.accent); ag.addColorStop(1, v.gem[0]);
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, 20 * S, 7.6 * S, 0, Math.PI * 2); ctx.fill();

    // Long Victorian conical filigree cap + faceted obelisk crystal
    drawChain(0, 30 * S, 0, 40 * S, 0, 'silver', light);
    drawObeliskCrystal(0, 58 * S, 34 * S, 78 * S, v, t, light);
    drawCrystalCap(0, 38 * S, 36 * S, 26 * S, 'silver', light);
    ctx.restore();
  }

  function drawRibbonBowBase(v, light, S, jacquard) {
    const r = v.ribbon;
    const mg = makeMetalGrad(-60 * S, -30 * S, 60 * S, 75 * S, v.metal, light);

    // Lower velvet/grosgrain trailing tails
    ctx.save();
    ctx.rotate(sway * 0.14);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * 0.24);
      const tg = ctx.createLinearGradient(-16 * S, 0, 16 * S, 88 * S);
      tg.addColorStop(0, r[0]); tg.addColorStop(0.5, r[2]); tg.addColorStop(1, r[0]);
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-13 * S, 0);
      ctx.lineTo(13 * S, 0);
      ctx.lineTo(17 * S, 82 * S);
      ctx.lineTo(0, jacquard ? 92 * S : 75 * S);
      ctx.lineTo(-17 * S, 82 * S);
      ctx.closePath();
      ctx.fill();

      // Contrast stitching or jacquard damask woven band
      if (jacquard) {
        ctx.fillStyle = v.trim;
        ctx.globalAlpha = 0.22;
        ctx.fillRect(-8 * S, 6 * S, 16 * S, 74 * S);
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = v.trim;
        ctx.lineWidth = 1.1 * S;
        ctx.beginPath();
        ctx.moveTo(-9 * S, 4 * S); ctx.lineTo(-11 * S, 80 * S);
        ctx.moveTo(9 * S, 4 * S); ctx.lineTo(11 * S, 80 * S);
        ctx.stroke();
        // Baroque diamond weave motif
        for (let y = 16; y < 74; y += 13) {
          ctx.beginPath();
          ctx.moveTo(0, (y - 5) * S); ctx.lineTo(5 * S, y * S); ctx.lineTo(0, (y + 5) * S); ctx.lineTo(-5 * S, y * S);
          ctx.closePath();
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // Pointed metallic finial charm
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.moveTo(0, 90 * S); ctx.lineTo(4 * S, 98 * S); ctx.lineTo(0, 106 * S); ctx.lineTo(-4 * S, 98 * S); ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = v.stitch || '#d4af37';
        ctx.lineWidth = 1.1 * S;
        ctx.setLineDash([3 * S, 2 * S]);
        ctx.beginPath();
        ctx.moveTo(-11 * S, 4 * S); ctx.lineTo(-14.5 * S, 76 * S);
        ctx.moveTo(11 * S, 4 * S); ctx.lineTo(14.5 * S, 76 * S);
        ctx.stroke();
        ctx.setLineDash([]);
        // Ornate filigree bar tail end-cap + dangling star/crescent
        ctx.fillStyle = mg;
        ctx.fillRect(-17 * S, 76 * S, 34 * S, 5.5 * S);
        if (dir < 0) drawStar(0, 91 * S, 6.5 * S, 2.2 * S, 4, mg);
        else drawCrescent(0, 91 * S, 5.5 * S, mg, 0.3);
      }
      ctx.restore();
    }

    // Center pointed brocade tab for velvet brocade ties
    if (jacquard) {
      ctx.fillStyle = r[1];
      ctx.beginPath();
      ctx.moveTo(-11 * S, 6 * S); ctx.lineTo(11 * S, 6 * S); ctx.lineTo(12 * S, 66 * S); ctx.lineTo(0, 78 * S); ctx.lineTo(-12 * S, 66 * S); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = v.trim; ctx.lineWidth = 1.1 * S; ctx.stroke();
    }
    ctx.restore();

    // Double-loop horizontal bow wings
    for (const layer of [0, 1]) {
      const wScale = layer === 0 ? 1.0 : 0.78;
      const hScale = layer === 0 ? 1.0 : 0.72;
      for (const dir of [-1, 1]) {
        const bg = ctx.createLinearGradient(0, -24 * S * hScale, dir * 68 * S * wScale, 24 * S * hScale);
        bg.addColorStop(0, r[0]); bg.addColorStop(0.45, r[2]); bg.addColorStop(0.85, r[1]); bg.addColorStop(1, r[0]);
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, -10 * S * hScale);
        ctx.bezierCurveTo(dir * 26 * S * wScale, -32 * S * hScale, dir * 68 * S * wScale, -28 * S * hScale, dir * 66 * S * wScale, 0);
        ctx.bezierCurveTo(dir * 68 * S * wScale, 28 * S * hScale, dir * 26 * S * wScale, 32 * S * hScale, 0, 10 * S * hScale);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = jacquard ? v.trim : (v.stitch || '#d4af37');
        ctx.globalAlpha = layer === 0 ? 0.55 : 0.75;
        ctx.lineWidth = 1.1 * S;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  function renderBrocade(v, t, light, S) {
    ctx.save();
    ctx.translate(0, -18 * S);
    drawRibbonBowBase(v, light, S * 0.96, true);
    const mg = makeMetalGrad(-25 * S, -25 * S, 25 * S, 45 * S, v.metal, light);
    // Draped celestial chain + cross star / moon under brooch
    ctx.save();
    ctx.rotate(sway * 0.35);
    drawChain(-14 * S, 16 * S, 0, 34 * S, 5 * S, v.metal, light);
    drawChain(14 * S, 16 * S, 0, 34 * S, 5 * S, v.metal, light);
    drawStar(0, 44 * S, 9 * S, 2.8 * S, 4, mg);
    ctx.restore();
    // Central filigree oval bezel gemstone
    drawOvalBezelGem(0, -2 * S, 16 * S, 21 * S, v, v.metal, t, light, true);
    ctx.restore();
  }

  function renderRibbonTie(v, t, light, S) {
    ctx.save();
    ctx.translate(0, -20 * S);
    drawRibbonBowBase(v, light, S * 0.96, false);
    const mg = makeMetalGrad(-25 * S, -25 * S, 25 * S, 55 * S, v.metal, light);
    ctx.save();
    ctx.rotate(sway * 0.38);
    drawChain(-16 * S, 14 * S, 0, 28 * S, 6 * S, v.metal, light);
    drawChain(16 * S, 14 * S, 0, 28 * S, 6 * S, v.metal, light);
    drawChain(0, 28 * S, 0, 42 * S, 0, v.metal, light);
    drawCrescent(0, 45 * S, 9.5 * S, mg, -0.35);
    // Faceted teardrop bead under crescent
    ctx.fillStyle = v.gem[2];
    ctx.beginPath();
    ctx.moveTo(0, 56 * S); ctx.lineTo(4.5 * S, 64 * S); ctx.lineTo(0, 69 * S); ctx.lineTo(-4.5 * S, 64 * S); ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawOvalBezelGem(0, -2 * S, 15.5 * S, 20.5 * S, v, v.metal, t, light, true);
    ctx.restore();
  }

  function renderGrimoire(v, t, light, S) {
    const cw = 98 * S, ch = 148 * S;
    const mg = makeMetalGrad(-cw * 0.5, -ch * 0.5, cw * 0.5, ch * 0.5, v.metal, light);

    // Drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.65)';
    ctx.shadowBlur = 24 * S;
    ctx.shadowOffsetY = 12 * S;

    // Pebbled matte-black hard compact case
    const cg = ctx.createLinearGradient(-cw * 0.5, -ch * 0.5, cw * 0.5, ch * 0.5);
    cg.addColorStop(0, '#222630'); cg.addColorStop(0.5, '#13161c'); cg.addColorStop(1, '#090b0f');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 14 * S);
    ctx.fill();
    ctx.restore();

    // Case rim bevel
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.lineWidth = 1.4 * S;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 14 * S);
    ctx.stroke();

    // Symmetrical baroque scrollwork filigree (4 quadrants mirrored)
    ctx.save();
    ctx.strokeStyle = mg;
    ctx.fillStyle = mg;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        ctx.save();
        ctx.scale(sx, sy);
        // Corner scroll flourishes
        ctx.lineWidth = 3.2 * S;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(12 * S, 62 * S);
        ctx.bezierCurveTo(34 * S, 62 * S, 40 * S, 44 * S, 36 * S, 24 * S);
        ctx.bezierCurveTo(32 * S, 14 * S, 24 * S, 18 * S, 26 * S, 26 * S);
        ctx.stroke();

        // Inner diamond cartouche scroll
        ctx.lineWidth = 2.4 * S;
        ctx.beginPath();
        ctx.moveTo(4 * S, 54 * S);
        ctx.quadraticCurveTo(28 * S, 34 * S, 34 * S, 6 * S);
        ctx.stroke();

        // Corner fleur-de-lis leaf buds
        ctx.beginPath(); ctx.arc(35 * S, 56 * S, 3.6 * S, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(21 * S, 44 * S, 2.8 * S, 0, Math.PI * 2); ctx.fill();

        // 4 tiny blue accent rhinestones
        ctx.fillStyle = v.gem[2];
        ctx.beginPath(); ctx.arc(24 * S, 26 * S, 2.8 * S, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(23.2 * S, 25.2 * S, 1.0 * S, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = mg;
        ctx.restore();
      }
    }
    // Top & bottom crown finials
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, sy * 64 * S);
      ctx.lineTo(7 * S, sy * 52 * S);
      ctx.lineTo(-7 * S, sy * 52 * S);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Central beaded-bezel nebula cabochon
    drawOvalBezelGem(0, 0, 19 * S, 26 * S, v, v.metal, t, light, true);
  }

  function renderHairpin(v, t, light, S) {
    const mg = makeMetalGrad(-35 * S, -75 * S, 35 * S, 85 * S, 'silver', light);

    // Long polished tapered silver kanzashi shaft
    ctx.save();
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(-4.2 * S, -16 * S);
    ctx.lineTo(4.2 * S, -16 * S);
    ctx.lineTo(1.6 * S, 86 * S);
    ctx.lineTo(0, 92 * S);
    ctx.lineTo(-1.6 * S, 86 * S);
    ctx.closePath();
    ctx.fill();

    // Specular ridge along hairpin shaft
    ctx.strokeStyle = 'rgba(255,255,255,.72)';
    ctx.lineWidth = 1 * S;
    ctx.beginPath();
    ctx.moveTo(-0.8 * S, -14 * S);
    ctx.lineTo(-0.4 * S, 86 * S);
    ctx.stroke();

    // Upper grip & crescent moon pommel
    ctx.fillStyle = mg;
    ctx.fillRect(-3.4 * S, -64 * S, 6.8 * S, 24 * S);
    drawCrescent(0, -73 * S, 10.5 * S, mg, -0.55);

    // Ornate baroque cross-guard wings
    for (const dir of [-1, 1]) {
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(0, -34 * S);
      ctx.bezierCurveTo(dir * 16 * S, -42 * S, dir * 32 * S, -36 * S, dir * 36 * S, -28 * S);
      ctx.bezierCurveTo(dir * 30 * S, -20 * S, dir * 16 * S, -22 * S, 0, -24 * S);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.8 * S; ctx.stroke();
      // Tiny accent stones on guard
      ctx.fillStyle = v.gem[2];
      ctx.beginPath(); ctx.arc(dir * 24 * S, -30 * S, 2.5 * S, 0, Math.PI * 2); ctx.fill();
    }

    // Draped silver chains with faceted beads
    ctx.save();
    ctx.rotate(sway * 0.25);
    drawChain(-28 * S, -25 * S, -14 * S, 10 * S, 8 * S, 'silver', light);
    drawChain(28 * S, -25 * S, 14 * S, 10 * S, 8 * S, 'silver', light);
    ctx.fillStyle = v.gem[3];
    ctx.beginPath(); ctx.arc(-14 * S, 12 * S, 3 * S, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14 * S, 12 * S, 3 * S, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Central 4-prong oval nebula gemstone
    drawOvalBezelGem(0, -30 * S, 14 * S, 18.5 * S, v, 'silver', t, light, true);
    ctx.restore();
  }

  function renderSword(v, t, light, S) {
    const mg = makeMetalGrad(-44 * S, -80 * S, 44 * S, 88 * S, 'silver', light);

    ctx.save();
    // Top circular keyring bail
    ctx.strokeStyle = mg;
    ctx.lineWidth = 3.2 * S;
    ctx.beginPath(); ctx.arc(0, -79 * S, 10 * S, 0, Math.PI * 2); ctx.stroke();

    // Hilt handle
    ctx.fillStyle = mg;
    ctx.fillRect(-4.5 * S, -69 * S, 9 * S, 28 * S);

    // Broad double-edged ceremonial blade
    const bladeG = ctx.createLinearGradient(-15 * S, -18 * S, 15 * S, 88 * S);
    bladeG.addColorStop(0, '#cfd8e3'); bladeG.addColorStop(0.5, '#7c8799'); bladeG.addColorStop(1, '#e6edf5');
    ctx.fillStyle = bladeG;
    ctx.beginPath();
    ctx.moveTo(-13 * S, -22 * S);
    ctx.lineTo(13 * S, -22 * S);
    ctx.lineTo(8.5 * S, 76 * S);
    ctx.lineTo(0, 92 * S);
    ctx.lineTo(-8.5 * S, 76 * S);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 1.1 * S;
    ctx.stroke();

    // 7 graduated circular moon-phase iridescent resin medallions inlaid down the blade!
    const inlays = v.inlays || ['#1d4ed8', '#2563eb', '#3b82f6', '#38bdf8', '#60a5fa', '#93c5fd', '#bae6fd'];
    let cy = -6 * S;
    for (let i = 0; i < 7; i++) {
      const r = (6.8 - i * 0.62) * S;
      const ig = ctx.createRadialGradient(-r * 0.3 + rotY * 2, cy - r * 0.3, 0.5, 0, cy, r);
      ig.addColorStop(0, '#ffffff');
      ig.addColorStop(0.35, inlays[i % inlays.length]);
      ig.addColorStop(1, v.gem[0]);
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.arc(0, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(220,235,255,.65)'; ctx.lineWidth = 0.8 * S; ctx.stroke();

      // Tiny inner crescent/full moon motif inside each medallion
      if (i !== 3) {
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.beginPath();
        ctx.arc((i < 3 ? -1 : 1) * r * 0.18, cy, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      cy += (r * 2.15 + 2.6 * S);
    }

    // Ornate baroque cross-guard
    for (const dir of [-1, 1]) {
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(0, -40 * S);
      ctx.bezierCurveTo(dir * 20 * S, -46 * S, dir * 40 * S, -42 * S, dir * 44 * S, -31 * S);
      ctx.bezierCurveTo(dir * 38 * S, -21 * S, dir * 20 * S, -24 * S, 0, -24 * S);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.9 * S; ctx.stroke();
    }

    // Upper crescent moon + prominent dangling 8-point Polaris star on right chain
    ctx.save();
    ctx.translate(28 * S, -30 * S);
    ctx.rotate(sway * 0.55);
    drawCrescent(-10 * S, -24 * S, 7.5 * S, mg, -0.4);
    drawChain(0, 0, 8 * S, 24 * S, 3 * S, 'silver', light);
    drawStar(8 * S, 32 * S, 15 * S, 3.6 * S, 8, mg);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(8 * S, 32 * S, 2.2 * S, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Central hilt nebula gem
    drawOvalBezelGem(0, -33 * S, 13.5 * S, 16 * S, v, 'silver', t, light, true);
    ctx.restore();
  }

  function renderBolo(v, t, light, S) {
    const mg = makeMetalGrad(-35 * S, -65 * S, 35 * S, 85 * S, v.metal, light);

    // Twin braided dark bronze-brown leather cords + ribbed metallic aglets
    ctx.save();
    for (const dir of [-1, 1]) {
      const cx = dir * 13 * S;
      ctx.save();
      ctx.translate(cx, -26 * S);
      ctx.rotate(sway * 0.18 + dir * 0.03);
      // Braided cord texture
      ctx.strokeStyle = '#3b2b20';
      ctx.lineWidth = 5.5 * S;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 96 * S); ctx.stroke();
      ctx.strokeStyle = '#755a44';
      ctx.lineWidth = 2.4 * S;
      ctx.setLineDash([3 * S, 3 * S]);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 96 * S); ctx.stroke();
      ctx.setLineDash([]);

      // Ribbed cylindrical metal aglet tip
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.roundRect(-4.2 * S, 92 * S, 8.4 * S, 22 * S, 3.5 * S);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 0.8 * S;
      ctx.stroke();
      ctx.restore();
    }

    // Central dangling antique skeleton key + 5-point star charm
    ctx.save();
    ctx.translate(0, -14 * S);
    ctx.rotate(sway * 0.45);
    drawChain(0, 0, 0, 12 * S, 0, v.metal, light);
    ctx.strokeStyle = mg;
    ctx.fillStyle = mg;
    ctx.lineWidth = 2.6 * S;
    // Key bow (ornate loop)
    ctx.beginPath(); ctx.arc(0, 18 * S, 6.5 * S, 0, Math.PI * 2); ctx.stroke();
    // Key shaft & teeth
    ctx.fillRect(-1.8 * S, 24 * S, 3.6 * S, 26 * S);
    ctx.fillRect(1.8 * S, 41 * S, 6 * S, 2.8 * S);
    ctx.fillRect(1.8 * S, 46 * S, 4.5 * S, 2.8 * S);
    // Dangling 5-point star beneath key
    drawStar(0, 58 * S, 6.5 * S, 2.5 * S, 5, mg);
    ctx.restore();

    // Top scalloped oval filigree slide bezel + domed galaxy cabochon
    drawOvalBezelGem(0, -40 * S, 21 * S, 28 * S, v, v.metal, t, light, true);
    ctx.restore();
  }

  /* ========================================================================
     9. HONEY SUGAR · 十二星宫钥匙星镜 & 秘钥坠 (@honeysugar_3232)
     ======================================================================== */
  const ZODIAC_SIGNS = [
    { name: 'Capricorn',   pts: [[-0.45,-0.25],[0,0.28],[0.45,-0.18],[0.15,-0.32],[-0.45,-0.25]] },
    { name: 'Sagittarius', pts: [[-0.4,0.35],[0.05,0.05],[0.42,-0.32],[0.08,-0.38],[0.05,0.05],[-0.35,-0.12]] },
    { name: 'Scorpio',     pts: [[-0.45,-0.3],[ -0.25,-0.12],[-0.05,-0.02],[0.12,0.18],[0.32,0.32],[0.46,0.12],[0.36,-0.06]] },
    { name: 'Libra',       pts: [[-0.42,0.12],[0,-0.35],[0.42,0.12],[-0.15,0.34],[0.26,0.34]] },
    { name: 'Virgo',       pts: [[-0.45,-0.28],[-0.12,-0.08],[0.25,-0.22],[0.44,0.12],[0.08,0.32],[-0.28,0.26]] },
    { name: 'Leo',         pts: [[-0.42,0.26],[-0.06,0.12],[0.16,-0.28],[0.38,-0.34],[0.42,-0.1],[0.18,0.02],[0.38,0.28]] },
    { name: 'Cancer',      pts: [[-0.32,-0.34],[0,-0.02],[0.34,-0.22],[0,-0.02],[-0.04,0.36]] },
    { name: 'Gemini',      pts: [[-0.36,-0.36],[-0.28,0.34],[0.18,0.36],[0.26,-0.34],[-0.36,-0.36]] },
    { name: 'Taurus',      pts: [[-0.42,-0.34],[-0.05,-0.02],[0.42,-0.28],[-0.05,-0.02],[0.18,0.34]] },
    { name: 'Aries',       pts: [[-0.44,-0.14],[-0.05,-0.18],[0.28,0.02],[0.42,0.28]] },
    { name: 'Pisces',      pts: [[-0.42,0.22],[-0.14,0.05],[0.16,0.16],[0.42,-0.22],[0.12,-0.34]] },
    { name: 'Aquarius',    pts: [[-0.44,-0.18],[-0.16,-0.3],[0.08,-0.05],[0.36,-0.22],[0.28,0.26],[-0.18,0.24]] }
  ];

  function renderZodiacCompact(v, t, light, S) {
    const isGold = v.metal === 'gold';
    const cx = 16 * S, cy = 2 * S, R = 74 * S;
    const mg = makeMetalGrad(cx - R, cy - R, cx + R, cy + R, v.metal, light);
    const brightStroke = isGold ? '#fff2bc' : '#f8fbff';
    const darkShadow = isGold ? '#422c09' : '#232936';

    ctx.save();

    // ---- A. Soft contact shadow behind compact mirror ----
    ctx.fillStyle = 'rgba(0,0,0,.44)';
    ctx.beginPath();
    ctx.arc(cx + 3 * S, cy + 7 * S, R * 1.03, 0, Math.PI * 2);
    ctx.fill();

    // ---- B. Top double-lug barrel hinge + bottom thumb push-clasp ----
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);
    // Top hinge bar
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.roundRect(-22 * S, -R - 7.5 * S, 44 * S, 9.5 * S, 3 * S);
    ctx.fill();
    ctx.strokeStyle = darkShadow;
    ctx.lineWidth = 0.9 * S;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10 * S, -R - 7.5 * S); ctx.lineTo(-10 * S, -R + 2 * S);
    ctx.moveTo(10 * S, -R - 7.5 * S); ctx.lineTo(10 * S, -R + 2 * S);
    ctx.stroke();
    // Bottom thumb push-clasp
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.roundRect(-14 * S, R - 2 * S, 28 * S, 8 * S, 3.2 * S);
    ctx.fill();
    ctx.strokeStyle = brightStroke;
    ctx.lineWidth = 0.7 * S;
    ctx.stroke();
    ctx.restore();

    // ---- C. Outer polished metal bezel ----
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = brightStroke;
    ctx.lineWidth = 1.2 * S;
    ctx.stroke();

    // ---- D. Midnight-navy translucent outer rim + ocean-to-sapphire domed resin base ----
    const rimR = R * 0.94;
    ctx.fillStyle = '#06112e';
    ctx.beginPath();
    ctx.arc(cx, cy, rimR, 0, Math.PI * 2);
    ctx.fill();

    const dialR = R * 0.895;
    const skyG = ctx.createLinearGradient(cx, cy - dialR, cx, cy + dialR);
    skyG.addColorStop(0, '#071c7c');
    skyG.addColorStop(0.38, '#1046c4');
    skyG.addColorStop(0.72, '#0d7fb4');
    skyG.addColorStop(1, '#12a3b8');
    ctx.fillStyle = skyG;
    ctx.beginPath();
    ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
    ctx.fill();

    // ---- E. Holographic rainbow prism foil halo (dynamic with tilt & time!) ----
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.89, 0, Math.PI * 2);
    ctx.arc(cx, cy, R * 0.74, 0, Math.PI * 2, true);
    ctx.clip('evenodd');
    for (let k = 0; k < 18; k++) {
      const a0 = (k / 18) * Math.PI * 2 + light * 0.9 + t * 0.18;
      const hue = (k * 38 + t * 28 + light * 90) % 360;
      ctx.fillStyle = `hsla(${hue}, 92%, 74%, 0.24)`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R * 0.9, a0, a0 + 0.36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // ---- F. Fine glitter & aurora flakes suspended inside resin dial ----
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 95; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const rr = Math.sqrt((i + 0.5) / 95) * dialR * 0.96;
      const gx = cx + Math.cos(a) * rr + light * 2.2 * S;
      const gy = cy + Math.sin(a) * rr;
      const tw = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.7 + light * 4), 2);
      ctx.globalAlpha = tw * 0.75;
      ctx.fillStyle = i % 5 === 0 ? '#a8f9ff' : (i % 7 === 0 ? '#ffd8f4' : '#ffffff');
      const sz = (0.55 + (i % 3) * 0.45) * S;
      ctx.fillRect(gx - sz * 0.5, gy - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // ---- G. Outer Baroque arabesque filigree ring + beaded milgrain ----
    ctx.strokeStyle = mg;
    ctx.lineWidth = 1.4 * S;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.915, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 0.95 * S;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.785, 0, Math.PI * 2); ctx.stroke();

    // Beaded milgrain dots
    ctx.fillStyle = brightStroke;
    for (let b = 0; b < 56; b++) {
      const a = (b / 56) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * R * 0.902, cy + Math.sin(a) * R * 0.902, 0.75 * S, 0, Math.PI * 2);
      ctx.fill();
    }
    // 24 Baroque scrollwork loops along outer filigree band
    ctx.strokeStyle = mg;
    ctx.lineWidth = 1.15 * S;
    for (let f = 0; f < 24; f++) {
      const a = (f / 24) * Math.PI * 2;
      const fx = cx + Math.cos(a) * R * 0.842;
      const fy = cy + Math.sin(a) * R * 0.842;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(-2.1 * S, 0, 2.5 * S, 3.6 * S, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -3.5 * S, 1.1 * S, 0, Math.PI * 2);
      ctx.fillStyle = brightStroke;
      ctx.fill();
      ctx.restore();
    }

    // ---- H. 12 Circular Zodiac Constellation Medallions ----
    const ringR = R * 0.615;
    const medR = R * 0.145;
    for (let i = 0; i < 12; i++) {
      const ang = -Math.PI / 2 + (i + 0.5) * (Math.PI * 2 / 12);
      const mx = cx + Math.cos(ang) * ringR;
      const my = cy + Math.sin(ang) * ringR;

      // Medallion deep translucent resin pool
      const mgPool = ctx.createRadialGradient(mx - medR * 0.25, my - medR * 0.25, medR * 0.1, mx, my, medR);
      const yFrac = (my - (cy - R)) / (2 * R);
      mgPool.addColorStop(0, yFrac < 0.45 ? '#1b5be0' : '#1eb4d0');
      mgPool.addColorStop(0.75, yFrac < 0.45 ? '#0a2b9a' : '#0b6ea4');
      mgPool.addColorStop(1, '#04144a');
      ctx.fillStyle = mgPool;
      ctx.beginPath();
      ctx.arc(mx, my, medR, 0, Math.PI * 2);
      ctx.fill();

      // Ornate metallic medallion frame
      ctx.strokeStyle = mg;
      ctx.lineWidth = 1.45 * S;
      ctx.stroke();
      ctx.strokeStyle = brightStroke;
      ctx.lineWidth = 0.5 * S;
      ctx.beginPath();
      ctx.arc(mx, my, medR * 0.87, 0, Math.PI * 2);
      ctx.stroke();

      // Constellation star lines & luminous nodes inside each medallion
      const pts = ZODIAC_SIGNS[i].pts;
      ctx.strokeStyle = isGold ? 'rgba(255,238,176,.9)' : 'rgba(240,248,255,.92)';
      ctx.lineWidth = 0.9 * S;
      ctx.beginPath();
      pts.forEach((p, pi) => {
        const px = mx + p[0] * medR * 1.15;
        const py = my + p[1] * medR * 1.15;
        if (pi === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(mx + p[0] * medR * 1.15, my + p[1] * medR * 1.15, 1.15 * S, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // ---- I. Inner Zodiac Name Ring ----
    const nameR = R * 0.43;
    ctx.strokeStyle = mg;
    ctx.lineWidth = 1.1 * S;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.465, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.39, 0, Math.PI * 2); ctx.stroke();

    ctx.save();
    ctx.font = `600 ${Math.max(4.5, 4.7 * S)}px Georgia, serif`;
    ctx.fillStyle = isGold ? '#fce8a8' : '#edf4ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const ang = -Math.PI / 2 + (i + 0.5) * (Math.PI * 2 / 12);
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * nameR, cy + Math.sin(ang) * nameR);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillText(ZODIAC_SIGNS[i].name.slice(0, 6), 0, 0);
      ctx.restore();
    }
    ctx.restore();

    // ---- J. Domed Resin Glass Specular Crescent Highlight ----
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
    ctx.clip();
    const domeG = ctx.createRadialGradient(
      cx - R * 0.34 + light * 12 * S, cy - R * 0.34, R * 0.05,
      cx - R * 0.12, cy - R * 0.12, R * 0.92
    );
    domeG.addColorStop(0, 'rgba(255,255,255,.36)');
    domeG.addColorStop(0.28, 'rgba(215,244,255,.10)');
    domeG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = domeG;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    // ---- K. High-Relief 3D Sculpted Dragon-Scroll Keyhole Centerpiece (above resin dome!) ----
    const kx = cx + light * 2.4 * S, ky = cy - 1 * S, kR = R * 0.365;
    // Cast parallax shadow onto resin surface
    ctx.fillStyle = 'rgba(2,8,28,.55)';
    ctx.beginPath();
    ctx.arc(kx + 2.5 * S, ky + 4.5 * S, kR * 1.02, 0, Math.PI * 2);
    ctx.fill();

    // Coiled Baroque dragon-wing scrollwork crest wrapping around central keyhole
    ctx.save();
    ctx.translate(kx, ky);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = mg;
      ctx.strokeStyle = darkShadow;
      ctx.lineWidth = 1.1 * S;
      ctx.beginPath();
      ctx.moveTo(0, -kR * 0.98);
      ctx.bezierCurveTo(kR * 0.78, -kR * 0.95, kR * 1.12, -kR * 0.25, kR * 0.94, kR * 0.48);
      ctx.bezierCurveTo(kR * 0.84, kR * 0.88, kR * 0.42, kR * 1.06, 0, kR * 0.96);
      ctx.bezierCurveTo(kR * 0.44, kR * 0.62, kR * 0.56, -kR * 0.42, 0, -kR * 0.98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Engraved scale/scroll ridges along dragon wings
      ctx.strokeStyle = brightStroke;
      ctx.lineWidth = 0.8 * S;
      ctx.beginPath();
      ctx.arc(kR * 0.64, -kR * 0.18, kR * 0.24, -1.2, 2.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(kR * 0.58, kR * 0.38, kR * 0.22, -0.8, 2.5);
      ctx.stroke();
      ctx.restore();
    }

    // Central beaded oval escutcheon frame
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(0, 0, kR * 0.54, kR * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darkShadow;
    ctx.lineWidth = 1.1 * S;
    ctx.stroke();
    ctx.strokeStyle = brightStroke;
    ctx.lineWidth = 0.7 * S;
    ctx.setLineDash([1.6 * S, 1.6 * S]);
    ctx.beginPath();
    ctx.ellipse(0, 0, kR * 0.44, kR * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Recessed dark keyhole cutout
    ctx.fillStyle = '#120f14';
    ctx.beginPath();
    ctx.arc(0, -kR * 0.14, kR * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-kR * 0.08, -kR * 0.06);
    ctx.lineTo(kR * 0.08, -kR * 0.06);
    ctx.lineTo(kR * 0.14, kR * 0.34);
    ctx.lineTo(-kR * 0.14, kR * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = brightStroke;
    ctx.lineWidth = 0.65 * S;
    ctx.stroke();
    ctx.restore();

    // ---- L. Paired Ornate Fantasy Key Pendant (Swinging on Spring Pendulum at Left!) ----
    ctx.save();
    ctx.translate(-68 * S, -48 * S);
    ctx.rotate(sway * 0.55 + 0.12);

    // Top fine chain / quatrefoil connector (Gold has quatrefoil link + chain; Silver has jump ring)
    if (isGold) {
      drawChain(0, -48 * S, 0, -14 * S, 0, 'gold', light);
      // Openwork quatrefoil filigree connector
      ctx.strokeStyle = mg;
      ctx.lineWidth = 2.0 * S;
      ctx.beginPath();
      ctx.moveTo(0, -14 * S);
      ctx.quadraticCurveTo(9 * S, -9 * S, 0, 0);
      ctx.quadraticCurveTo(-9 * S, -9 * S, 0, -14 * S);
      ctx.stroke();
    } else {
      ctx.strokeStyle = mg;
      ctx.lineWidth = 2.2 * S;
      ctx.beginPath();
      ctx.arc(0, -6 * S, 5.2 * S, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Key shadow
    ctx.fillStyle = 'rgba(0,0,0,.38)';
    ctx.beginPath();
    ctx.ellipse(2 * S, 24 * S, 16 * S, 18 * S, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wide ornate Baroque scrollwork key bow
    const bowY = 22 * S;
    ctx.fillStyle = mg;
    ctx.strokeStyle = darkShadow;
    ctx.lineWidth = 1.0 * S;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, bowY - 19 * S);
      ctx.bezierCurveTo(sgn * 20 * S, bowY - 18 * S, sgn * 24 * S, bowY + 4 * S, sgn * 14 * S, bowY + 14 * S);
      ctx.bezierCurveTo(sgn * 9 * S, bowY + 19 * S, sgn * 4 * S, bowY + 19 * S, 0, bowY + 18 * S);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cutout scroll hollow
      ctx.fillStyle = '#0d1018';
      ctx.beginPath();
      ctx.ellipse(sgn * 11 * S, bowY + 1 * S, 3.4 * S, 5.2 * S, sgn * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mg;
    }

    // Center faceted gemstone inside key bow!
    // Gold key = clear sky-blue oval aquamarine; Silver key = diamond royal sapphire-violet with 4-pt star!
    const kg = v.keyGem;
    ctx.save();
    ctx.translate(0, bowY);
    if (isGold) {
      const gg = ctx.createRadialGradient(-2 * S, -3 * S, 1 * S, 0, 0, 10 * S);
      gg.addColorStop(0, kg[3]); gg.addColorStop(0.38, kg[2]); gg.addColorStop(0.76, kg[1]); gg.addColorStop(1, kg[0]);
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.8 * S, 9.4 * S, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff5cc';
      ctx.lineWidth = 1.0 * S;
      ctx.stroke();
      // Facet glint
      drawStar(-2.2 * S, -3.4 * S, 4.5 * S, 1.1 * S, 4, 'rgba(255,255,255,.92)');
    } else {
      const gg = ctx.createRadialGradient(-1.5 * S, -2 * S, 1 * S, 0, 0, 11 * S);
      gg.addColorStop(0, kg[3]); gg.addColorStop(0.32, kg[2]); gg.addColorStop(0.7, kg[1]); gg.addColorStop(1, kg[0]);
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(0, -10.5 * S); ctx.lineTo(9.2 * S, 0); ctx.lineTo(0, 10.5 * S); ctx.lineTo(-9.2 * S, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#eef4ff';
      ctx.lineWidth = 1.0 * S;
      ctx.stroke();
      // Signature crisp 4-point star flare inside silver key sapphire
      drawStar(0, 0, 7.5 * S, 1.5 * S, 4, 'rgba(255,255,255,.95)');
    }
    ctx.restore();

    // Turned collar rings & tapered fluted shaft
    ctx.fillStyle = mg;
    ctx.strokeStyle = darkShadow;
    ctx.lineWidth = 0.8 * S;
    ctx.beginPath(); ctx.roundRect(-5.5 * S, bowY + 17 * S, 11 * S, 4.2 * S, 2 * S); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-2.6 * S, bowY + 21 * S, 5.2 * S, 54 * S, 2 * S); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-4.6 * S, bowY + 56 * S, 9.2 * S, 3.5 * S, 1.5 * S); ctx.fill(); ctx.stroke();
    // Pointed finial tip
    ctx.beginPath();
    ctx.moveTo(-2.6 * S, bowY + 75 * S); ctx.lineTo(0, bowY + 83 * S); ctx.lineTo(2.6 * S, bowY + 75 * S);
    ctx.closePath(); ctx.fill();

    // Key bit (Gold = intricate Victorian scrollwork; Silver = crisp geometric T-cutout fretwork!)
    if (isGold) {
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.roundRect(2.2 * S, bowY + 56 * S, 13 * S, 16 * S, 3 * S);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0d1018';
      ctx.beginPath();
      ctx.arc(7.5 * S, bowY + 61 * S, 2.2 * S, 0, Math.PI * 2);
      ctx.arc(10.5 * S, bowY + 67 * S, 2.0 * S, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.rect(2.4 * S, bowY + 57 * S, 14 * S, 15 * S);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0d1018';
      ctx.fillRect(6 * S, bowY + 60 * S, 3.2 * S, 9 * S);
      ctx.fillRect(11.5 * S, bowY + 60 * S, 2.8 * S, 6 * S);
    }

    ctx.restore();

    // Ambient twinkling prism glints on bezel & key
    const spPulse = 0.55 + 0.45 * Math.sin(t * 3.1 + light * 3);
    drawStar(cx - R * 0.62, cy - R * 0.56, 7.5 * S * spPulse, 1.4 * S, 4, '#ffffff');
    drawStar(cx + R * 0.68, cy + R * 0.44, 5.5 * S * (1.2 - spPulse * 0.4), 1.1 * S, 4, v.fire);

    ctx.restore();
  }

  // ---- Animation loop ----
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;

    const t = (now - t0) * 0.001;
    // Smooth 3D tilt damping + subtle ambient hover breathing
    const idleRY = !dragging ? Math.sin(t * 0.85) * 0.14 : 0;
    const idleRX = !dragging ? Math.cos(t * 0.65) * 0.07 : 0;
    rotY += (targetRY + idleRY - rotY) * 0.1;
    rotX += (targetRX + idleRX - rotX) * 0.1;

    // Spring pendulum physics
    swayVel += (-sway * 0.09 - swayVel * 0.07) + Math.sin(t * 1.1) * 0.0018;
    sway = Math.max(-0.55, Math.min(0.55, sway + swayVel));

    const v = col.variants[variantIdx];
    const light = rotY * 1.15;

    ctx.clearRect(0, 0, W, H);
    drawBackdrop(v, light);

    // 3D perspective skew/scale transform centered on stage
    const S = Math.min(W, H) / (isFull ? 255 : 225);
    ctx.save();
    ctx.translate(W * 0.5, H * (isFull ? 0.49 : 0.47));
    const cosY = Math.cos(rotY * 0.72);
    ctx.transform(cosY, rotX * 0.14, -rotY * 0.08, Math.cos(rotX * 0.55), 0, Math.sin(t * 1.3) * 2.5);

    if (col.id === 'zodiaccompact') renderZodiacCompact(v, t, light, S);
    else if (col.id === 'earhook') renderEarhook(v, t, light, S);
    else if (col.id === 'necklace') renderNecklace(v, t, light, S);
    else if (col.id === 'brocade') renderBrocade(v, t, light, S);
    else if (col.id === 'grimoire') renderGrimoire(v, t, light, S);
    else if (col.id === 'hairpin') renderHairpin(v, t, light, S);
    else if (col.id === 'sword') renderSword(v, t, light, S);
    else if (col.id === 'bolo') renderBolo(v, t, light, S);
    else renderRibbonTie(v, t, light, S);

    ctx.restore();
  }
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (io) io.disconnect();
      root.remove();
    }
  };
}

/* Featured interactive showcase card for the main "全部" / "动态插件" grid:
   cycles or lets user jump straight into any of the 9 Gem Vault collections */
function mountGemVaultPreview(container, options = {}) {
  const isFull = !!options.fullscreen;
  let activeIdx = 0;
  let innerInst = null;

  const wrap = document.createElement('div');
  wrap.className = 'gem-vault-wrap';

  const host = document.createElement('div');
  host.className = 'gem-vault-host';
  wrap.appendChild(host);

  const tabs = document.createElement('div');
  tabs.className = 'gem-vault-tabs';
  const shortNames = ['星镜', '耳挂', '晶柱', '绒结', '魔导', '剑簪', '圣剑', '波洛', '缎结'];
  const btns = GEM_COLLECTIONS.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gem-vtab' + (i === 0 ? ' on' : '');
    b.textContent = shortNames[i] || c.name.slice(0, 2);
    b.title = c.name;
    b.addEventListener('click', e => {
      e.stopPropagation();
      select(i);
    });
    tabs.appendChild(b);
    return b;
  });
  wrap.appendChild(tabs);

  container.innerHTML = '';
  container.appendChild(wrap);

  function select(i) {
    activeIdx = i;
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    if (innerInst) { try { innerInst.destroy(); } catch {} }
    innerInst = mountGemPiece(host, GEM_COLLECTIONS[i].id, { fullscreen: isFull });
  }
  select(0);

  return {
    destroy() {
      if (innerInst) { try { innerInst.destroy(); } catch {} }
      wrap.remove();
    }
  };
}
