/* ============================================================================
   Glass Optics & Caustics Bench (Replicated from @measure_plan)
   Real-time glass shape refraction, spectral dispersion & volumetric caustics:
   - Tactile dark fibrous PAPER substrate (toggleable PAPER / VOID)
   - 9 faceted 3D pyramidal glass forms: TRI, SQR, PEN, HEX, OCT, DISC, OVAL, MOON, STAR
   - Draggable multi-beam volumetric light emitters with RGB edge FRINGE & bloom
   - Real-time refracted & dispersed rainbow caustic shafts exiting prism facets
   - Collapsible monospace technical GLASS inspector (FORM, SIZE, POINTS, SHARPNESS,
     AUTO-ROTATE, DISPERSION, EDGE) + live FPS badge
   ============================================================================ */

function mountPrismBench(container, options = {}) {
  const isFull = !!options.fullscreen;

  const FORMS = ['TRI', 'SQR', 'PEN', 'HEX', 'OCT', 'DISC', 'OVAL', 'MOON', 'STAR'];

  const root = document.createElement('div');
  root.className = 'pb-root' + (isFull ? ' pb-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'pb-canvas';
  root.appendChild(canvas);

  // Corner technical HUD badges matching @measure_plan's video
  const hud = document.createElement('div');
  hud.className = 'pb-hud';
  hud.innerHTML =
    '<button type="button" class="pb-badge pb-paper" data-act="paper">PAPER</button>' +
    '<div class="pb-fps">60 FPS</div>' +
    '<button type="button" class="pb-badge pb-toggle-panel" data-act="toggle-panel">GLASS ' + (isFull ? '−' : '+') + '</button>' +
    '<div class="pb-panel"' + (isFull ? '' : ' hidden') + '>' +
      '<div class="pb-phead"><span>GLASS</span><button type="button" data-act="toggle-panel">−</button></div>' +
      '<div class="pb-lbl">FORM</div>' +
      '<div class="pb-forms">' +
        FORMS.map(f => '<button type="button" class="pb-fbtn' + (f === 'STAR' ? ' on' : '') + '" data-form="' + f + '">' + f + '</button>').join('') +
      '</div>' +
      '<label class="pb-row"><span>SIZE</span><input type="range" data-k="size" min="16" max="44" value="30"><b data-v="size">0.30</b></label>' +
      '<label class="pb-row"><span>POINTS</span><input type="range" data-k="points" min="5" max="10" value="7"><b data-v="points">7</b></label>' +
      '<label class="pb-row"><span>SHARPNESS</span><input type="range" data-k="sharp" min="35" max="82" value="69"><b data-v="sharp">0.69</b></label>' +
      '<button type="button" class="pb-auto on" data-act="auto">AUTO-ROTATE</button>' +
      '<label class="pb-row"><span>DISPERSION</span><input type="range" data-k="disp" min="0" max="150" value="105"><b data-v="disp">1.05</b></label>' +
      '<label class="pb-row"><span>EDGE</span><input type="range" data-k="edge" min="10" max="100" value="65"><b data-v="edge">0.65</b></label>' +
      '<button type="button" class="pb-add-light" data-act="cycle-lights">LIGHTS: 3 BEAMS</button>' +
    '</div>';
  root.appendChild(hud);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');
  let W = 400, H = 260, dpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.5) : 1.0;
  let alive = true, visible = true, raf = 0;

  // ---- Pre-baked Dark Fibrous Paper Bump Texture ----
  const paperC = document.createElement('canvas');
  paperC.width = 256; paperC.height = 256;
  const pctx = paperC.getContext('2d');
  {
    const id = pctx.createImageData(256, 256);
    const d = id.data;
    let s = 123457;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4;
        // Organic horizontal/diagonal crease & paper fiber micro-bump
        const crease = Math.sin(x * 0.08 + Math.sin(y * 0.05) * 2.2) * 5 + Math.cos(y * 0.14 - x * 0.04) * 3.5;
        const grain = (rnd() - 0.5) * 16;
        const v = Math.max(0, Math.min(255, 22 + crease + grain));
        d[i] = v * 0.94; d[i + 1] = v * 1.02; d[i + 2] = v * 0.90; d[i + 3] = 255;
      }
    }
    pctx.putImageData(id, 0, 0);
  }
  const paperPat = ctx.createPattern(paperC, 'repeat');

  // ---- Glass & Multi-Beam Lighting State ----
  let form = 'STAR';
  let sizeParam = 0.30;
  let starPoints = 7;
  let sharpness = 0.69;
  let rotation = 0.42;
  let autoRotate = true;
  let dispersion = 1.05;
  let edgeStrength = 0.65;
  let paperMode = true;

  // Default 3 crossing volumetric beams (matching @measure_plan's final 4/3-beam star showcase!)
  const ALL_LIGHTS = [
    { x: 0.14, y: 0.18, spread: 0.34, col: [255, 194, 152], hex: '#FFC298', inten: 1.05 }, // warm peach top-left
    { x: 0.84, y: 0.22, spread: 0.32, col: [216, 238, 255], hex: '#D8EEFF', inten: 1.00 }, // cool ice-white top-right
    { x: 0.78, y: 0.80, spread: 0.30, col: [198, 138, 255], hex: '#C68AFF', inten: 0.92 }, // violet bottom-right
    { x: 0.20, y: 0.82, spread: 0.28, col: [132, 232, 210], hex: '#84E8D2', inten: 0.88 }  // emerald-aqua bottom-left
  ];
  let activeLightCount = 3;
  let dragLight = -1;

  function resize() {
    const r = root.getBoundingClientRect();
    W = Math.max(120, Math.round(r.width));
    H = Math.max(100, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  let io = null;
  if ('IntersectionObserver' in window && !isFull) {
    io = new IntersectionObserver(e => { visible = e[0]?.isIntersecting !== false; }, { threshold: 0.02 });
    io.observe(root);
  }

  // ---- HUD Event Wiring ----
  const panel = hud.querySelector('.pb-panel');
  const toggleBtn = hud.querySelector('.pb-toggle-panel');
  const paperBtn = hud.querySelector('.pb-paper');
  const lightBtn = hud.querySelector('.pb-add-light');
  const fpsEl = hud.querySelector('.pb-fps');

  hud.addEventListener('click', e => {
    e.stopPropagation();
    const fb = e.target.closest('.pb-fbtn');
    if (fb) {
      form = fb.dataset.form;
      hud.querySelectorAll('.pb-fbtn').forEach(b => b.classList.toggle('on', b === fb));
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'toggle-panel') {
      panel.hidden = !panel.hidden;
      toggleBtn.textContent = 'GLASS ' + (panel.hidden ? '+' : '−');
    } else if (a === 'paper') {
      paperMode = !paperMode;
      paperBtn.textContent = paperMode ? 'PAPER' : 'VOID';
    } else if (a === 'auto') {
      autoRotate = !autoRotate;
      act.classList.toggle('on', autoRotate);
    } else if (a === 'cycle-lights') {
      activeLightCount = (activeLightCount % 4) + 1;
      lightBtn.textContent = 'LIGHTS: ' + activeLightCount + (activeLightCount === 1 ? ' BEAM' : ' BEAMS');
    }
  });
  hud.addEventListener('input', e => {
    e.stopPropagation();
    const inp = e.target;
    const k = inp.dataset.k;
    const val = Number(inp.value);
    const out = hud.querySelector('[data-v="' + k + '"]');
    if (k === 'size') { sizeParam = val / 100; if (out) out.textContent = sizeParam.toFixed(2); }
    else if (k === 'points') { starPoints = val; if (out) out.textContent = String(val); }
    else if (k === 'sharp') { sharpness = val / 100; if (out) out.textContent = sharpness.toFixed(2); }
    else if (k === 'disp') { dispersion = val / 100; if (out) out.textContent = dispersion.toFixed(2); }
    else if (k === 'edge') { edgeStrength = val / 100; if (out) out.textContent = edgeStrength.toFixed(2); }
  });

  // ---- Drag Light Emitters Directly on Canvas ----
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    let best = -1, bestD = 0.14;
    for (let i = 0; i < activeLightCount; i++) {
      const d = Math.hypot(nx - ALL_LIGHTS[i].x, ny - ALL_LIGHTS[i].y);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) {
      dragLight = best;
    } else {
      // Clicking empty dark stage repositions the closest beam cleanly
      let closest = 0, cd = 99;
      for (let i = 0; i < activeLightCount; i++) {
        const d = Math.hypot(nx - ALL_LIGHTS[i].x, ny - ALL_LIGHTS[i].y);
        if (d < cd) { cd = d; closest = i; }
      }
      dragLight = closest;
      ALL_LIGHTS[dragLight].x = Math.max(0.05, Math.min(0.95, nx));
      ALL_LIGHTS[dragLight].y = Math.max(0.05, Math.min(0.95, ny));
    }
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (dragLight < 0) return;
    const r = canvas.getBoundingClientRect();
    ALL_LIGHTS[dragLight].x = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width));
    ALL_LIGHTS[dragLight].y = Math.max(0.05, Math.min(0.95, (e.clientY - r.top) / r.height));
  });
  canvas.addEventListener('pointerup', () => { dragLight = -1; });
  canvas.addEventListener('pointercancel', () => { dragLight = -1; });

  // ---- Generate 2D Polygon Vertices for All 9 Glass Forms ----
  function buildPrismVertices(cx, cy, R, rot) {
    const pts = [];
    if (form === 'STAR') {
      const n = starPoints * 2;
      const rIn = R * (1 - sharpness * 0.82);
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? R : rIn;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
      }
    } else if (form === 'MOON') {
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const a = rot - 1.2 + (i / steps) * 2.4 * Math.PI * 0.72;
        pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
      }
      for (let i = steps; i >= 0; i--) {
        const a = rot - 1.0 + (i / steps) * 2.0 * Math.PI * 0.72;
        pts.push([cx + Math.cos(a) * R * 0.62 + Math.cos(rot + 0.5) * R * 0.34,
                  cy + Math.sin(a) * R * 0.62 + Math.sin(rot + 0.5) * R * 0.34]);
      }
    } else {
      const sides = form === 'TRI' ? 3 : form === 'SQR' ? 4 : form === 'PEN' ? 5
                  : form === 'HEX' ? 6 : form === 'OCT' ? 8 : 28;
      const rx = form === 'OVAL' ? R * 1.18 : R;
      const ry = form === 'OVAL' ? R * 0.74 : R;
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
        const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
        const cr = Math.cos(rot), sr = Math.sin(rot);
        pts.push([cx + lx * cr - ly * sr, cy + lx * sr + ly * cr]);
      }
    }
    return pts;
  }

  // ---- Volumetric Beam Cone with RGB Chromatic Edge Fringe ----
  function drawDispersedBeam(ox, oy, ang, spread, reach, col, alphaScale, disp) {
    const layers = [
      { dAng: -disp * 0.055, rgb: [255, 110, 62],  w: 0.42 }, // warm red-amber caustic edge
      { dAng: 0,             rgb: col,             w: 0.85 }, // main luminous beam core
      { dAng:  disp * 0.055, rgb: [72, 185, 255],  w: 0.46 }  // cool cyan-cobalt edge
    ];
    for (const ly of layers) {
      const a0 = ang + ly.dAng - spread;
      const a1 = ang + ly.dAng + spread;
      const ex = ox + Math.cos(ang + ly.dAng) * reach;
      const ey = oy + Math.sin(ang + ly.dAng) * reach;
      const g = ctx.createLinearGradient(ox, oy, ex, ey);
      const a = alphaScale * ly.w;
      g.addColorStop(0, 'rgba(' + ly.rgb[0] + ',' + ly.rgb[1] + ',' + ly.rgb[2] + ',' + Math.min(0.82, a).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(' + ly.rgb[0] + ',' + ly.rgb[1] + ',' + ly.rgb[2] + ',' + (a * 0.34).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + ly.rgb[0] + ',' + ly.rgb[1] + ',' + ly.rgb[2] + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a0) * reach, oy + Math.sin(a0) * reach);
      ctx.lineTo(ox + Math.cos(a1) * reach, oy + Math.sin(a1) * reach);
      ctx.closePath();
      ctx.fill();
    }
  }

  let lastT = performance.now(), lastDraw = 0, fpsFrames = 0, fpsAcc = 0;

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!isFull && dragLight < 0 && now - lastDraw < 50) return;
    lastDraw = now;

    const dt = Math.min(0.06, (now - lastT) * 0.001);
    lastT = now;
    fpsFrames++; fpsAcc += dt;
    if (fpsAcc > 0.6) {
      if (fpsEl) fpsEl.textContent = Math.min(60, Math.round(fpsFrames / fpsAcc)) + ' FPS';
      fpsFrames = 0; fpsAcc = 0;
    }

    if (autoRotate) rotation += dt * 0.36;

    // 1. Dark studio void + fast fibrous matte PAPER substrate
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#030404';
    ctx.fillRect(0, 0, W, H);
    if (paperMode && paperPat) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = paperPat;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    const cx = W * 0.5, cy = H * 0.5;
    const R = Math.min(W, H) * sizeParam * 1.18;
    const pts = buildPrismVertices(cx, cy, R, rotation);

    // 2. Additive Volumetric Light Beams & Refracted Rainbow Caustic Fan Shafts!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < activeLightCount; i++) {
      const L = ALL_LIGHTS[i];
      const lx = L.x * W, ly = L.y * H;
      const aimAng = Math.atan2(cy - ly, cx - lx);
      const reach = Math.hypot(W, H) * 0.82;

      drawDispersedBeam(lx, ly, aimAng, L.spread, reach, L.col, 0.42 * L.inten, dispersion);

      const exitReach = Math.hypot(W, H) * 0.52;
      const bendA = Math.sin(rotation * 2.0 + i * 1.4) * 0.34 * dispersion;
      const bendB = Math.cos(rotation * 1.5 - i * 0.9) * 0.28 * dispersion;
      drawDispersedBeam(cx, cy, aimAng + bendA, 0.14 + dispersion * 0.08, exitReach, [255, 175, 110], 0.26 * L.inten, dispersion * 1.45);
      drawDispersedBeam(cx, cy, aimAng - bendB + 0.22, 0.12 + dispersion * 0.07, exitReach * 0.85, [110, 210, 255], 0.24 * L.inten, dispersion * 1.35);

      const bloom = ctx.createRadialGradient(lx, ly, 1, lx, ly, 34);
      bloom.addColorStop(0, 'rgba(255,255,255,.95)');
      bloom.addColorStop(0.28, 'rgba(' + L.col[0] + ',' + L.col[1] + ',' + L.col[2] + ',.48)');
      bloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.beginPath(); ctx.arc(lx, ly, 34, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3. Faceted 3D Pyramidal Glass Prism Rendering
    ctx.save();
    ctx.beginPath();
    pts.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = 'rgba(18,28,34,.58)';
    ctx.fill();

    // Individual faceted pyramidal faces radiating from center apex -> perimeter edges
    const apexX = cx + Math.cos(rotation * 0.7) * R * 0.04;
    const apexY = cy + Math.sin(rotation * 0.7) * R * 0.04;
    for (let k = 0; k < pts.length; k++) {
      const p0 = pts[k], p1 = pts[(k + 1) % pts.length];
      const mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5;
      const fnx = mx - apexX, fny = my - apexY;
      const fl = Math.hypot(fnx, fny) || 1;
      const nx = fnx / fl, ny = fny / fl;

      // Accumulate light hitting this 3D crystal facet from every active emitter!
      let lr = 24, lg = 32, lb = 36;
      for (let i = 0; i < activeLightCount; i++) {
        const L = ALL_LIGHTS[i];
        const ldx = L.x * W - mx, ldy = L.y * H - my;
        const ll = Math.hypot(ldx, ldy) || 1;
        const ndl = Math.max(0, (nx * ldx + ny * ldy) / ll);
        const spec = Math.pow(ndl, 3.2);
        // Spectral dispersion tint per facet angle
        const prismR = 1 + Math.sin(k * 1.1 + rotation) * 0.35 * dispersion;
        const prismB = 1 - Math.sin(k * 1.1 + rotation) * 0.35 * dispersion;
        lr += L.col[0] * (0.16 + ndl * 0.45 + spec * 0.65) * prismR;
        lg += L.col[1] * (0.18 + ndl * 0.48 + spec * 0.62);
        lb += L.col[2] * (0.20 + ndl * 0.50 + spec * 0.68) * prismB;
      }

      const fg = ctx.createLinearGradient(apexX, apexY, mx, my);
      fg.addColorStop(0, 'rgba(' + Math.min(255, lr * 1.25 | 0) + ',' + Math.min(255, lg * 1.25 | 0) + ',' + Math.min(255, lb * 1.28 | 0) + ',.82)');
      fg.addColorStop(0.55, 'rgba(' + Math.min(255, lr * 0.72 | 0) + ',' + Math.min(255, lg * 0.78 | 0) + ',' + Math.min(255, lb * 0.85 | 0) + ',.58)');
      fg.addColorStop(1, 'rgba(224,244,255,.32)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(apexX, apexY); ctx.lineTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
      ctx.closePath();
      ctx.fill();

      // Internal facet ridge glint
      ctx.strokeStyle = 'rgba(224,244,255,' + (0.18 + edgeStrength * 0.35).toFixed(2) + ')';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(apexX, apexY); ctx.lineTo(p0[0], p0[1]); ctx.stroke();
    }

    // Crisp luminous outer glass Fresnel EDGE highlight
    ctx.strokeStyle = 'rgba(232,248,255,' + (0.35 + edgeStrength * 0.62).toFixed(2) + ')';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.stroke();

    // Bright center apex specular diamond gleam
    const apexG = ctx.createRadialGradient(apexX, apexY, 0.5, apexX, apexY, R * 0.24);
    apexG.addColorStop(0, 'rgba(255,255,255,.92)');
    apexG.addColorStop(0.45, 'rgba(224,244,255,.32)');
    apexG.addColorStop(1, 'rgba(224,244,255,0)');
    ctx.fillStyle = apexG;
    ctx.beginPath(); ctx.arc(apexX, apexY, R * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 4. Crisp White Square Light Gizmos (draggable!)
    for (let i = 0; i < activeLightCount; i++) {
      const L = ALL_LIGHTS[i];
      const lx = L.x * W, ly = L.y * H;
      ctx.strokeStyle = dragLight === i ? '#ffffff' : 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - 5, ly - 5, 10, 10);
    }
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
