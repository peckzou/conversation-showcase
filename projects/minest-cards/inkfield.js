/* ============================================================================
   INK FIELD — Flowing Ink Study (Replicated from @fMinZhou)
   Real-time Eulerian 2D fluid dynamics + capillary paper-grain ink diffusion:
   - Warm cream rice-paper surface (#efeae0) with subtle fibrous paper grain
   - Low-turbulence Navier-Stokes velocity field + gentle vorticity curl
   - 5 low-saturation traditional pigments (Sumi Black, Ash Gray, Indigo, Cinnabar, Sage Green)
   - Soft liquid mixing, capillary feathered edges, circular ring brush cursor
   - Minimal bottom frosted-glass pill dock: 5 swatches, 3 sliders (Diffusion / Flow / Size),
     AUTOPLAY toggle, and gradual fade-out CLEAR
   ============================================================================ */

function mountInkField(container, options = {}) {
  const isFull = !!options.fullscreen;

  const SWATCHES = [
    { id: 'sumi',     name: '墨黑 Sumi',     hex: '#1c1d22', rgb: [24, 26, 33] },
    { id: 'ash',      name: '烟灰 Ash',      hex: '#6d7076', rgb: [108, 112, 118] },
    { id: 'indigo',   name: '靛蓝 Indigo',   hex: '#1d4478', rgb: [28, 66, 120] },
    { id: 'cinnabar', name: '朱砂 Cinnabar', hex: '#b63c32', rgb: [184, 58, 48] },
    { id: 'sage',     name: '松绿 Sage',     hex: '#2e6b54', rgb: [44, 108, 84] }
  ];

  const root = document.createElement('div');
  root.className = 'if-root' + (isFull ? ' if-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'if-canvas';
  root.appendChild(canvas);

  // Subtle circular ring cursor
  const ring = document.createElement('div');
  ring.className = 'if-cursor';
  root.appendChild(ring);

  // Top-left minimal editorial title matching @fMinZhou's INK FIELD
  const head = document.createElement('div');
  head.className = 'if-head';
  head.innerHTML = '<h4>I N K &nbsp; F I E L D</h4><span>Flowing ink study</span>';
  root.appendChild(head);

  // Bottom frosted-glass pill toolbar
  const dock = document.createElement('div');
  dock.className = 'if-dock';
  dock.innerHTML =
    '<div class="if-swatches">' +
      SWATCHES.map((s, i) => '<button type="button" class="if-sw' + (i === 2 ? ' on' : '') + '" data-i="' + i + '" title="' + s.name + '" aria-label="' + s.name + '"><i style="background:' + s.hex + '"></i></button>').join('') +
    '</div>' +
    '<i class="if-sep"></i>' +
    '<div class="if-sliders">' +
      '<label class="if-sl"><span>DIFF</span><input type="range" data-k="diff" min="15" max="100" value="58"></label>' +
      '<label class="if-sl"><span>FLOW</span><input type="range" data-k="flow" min="20" max="100" value="56"></label>' +
      '<label class="if-sl"><span>SIZE</span><input type="range" data-k="size" min="20" max="100" value="54"></label>' +
    '</div>' +
    '<i class="if-sep"></i>' +
    '<button type="button" class="if-pill on" data-act="auto">AUTOPLAY</button>' +
    '<button type="button" class="if-pill" data-act="clear">CLEAR</button>';
  root.appendChild(dock);

  container.innerHTML = '';
  container.appendChild(root);

  // ---- Fluid Grid Solver (Stable Fluids on 156 x 98 grid, bilinear upsampled) ----
  const NX = isFull ? 148 : 96;
  const NY = isFull ? 94 : 60;
  const N = NX * NY;

  let u = new Float32Array(N), u0 = new Float32Array(N);
  let v = new Float32Array(N), v0 = new Float32Array(N);
  let div = new Float32Array(N), p = new Float32Array(N);
  // Pigment density fields stored as subtractive absorption (amount of R, G, B ink on warm paper)
  // Storing premultiplied ink color (ir, ig, ib) + ink alpha (ia) gives true translucent water mixing!
  let ir = new Float32Array(N), ir0 = new Float32Array(N);
  let ig = new Float32Array(N), ig0 = new Float32Array(N);
  let ib = new Float32Array(N), ib0 = new Float32Array(N);
  let ia = new Float32Array(N), ia0 = new Float32Array(N);

  // Static organic paper grain & capillary fiber field for feathered ink edges
  const paperNoise = new Float32Array(N);
  const fiberX = new Float32Array(N);
  const fiberY = new Float32Array(N);
  let seed = 48271;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < N; i++) {
    paperNoise[i] = (rnd() - 0.5) * 2;
    const ang = rnd() * Math.PI * 2;
    fiberX[i] = Math.cos(ang);
    fiberY[i] = Math.sin(ang);
  }

  // Offscreen sim image for smooth bilinear upscaling onto display canvas
  const simC = document.createElement('canvas');
  simC.width = NX; simC.height = NY;
  const simCtx = simC.getContext('2d');
  const imgData = simCtx.createImageData(NX, NY);
  const px = imgData.data;

  // Warm rice paper base RGB (#efeae0)
  const PAPER_R = 239, PAPER_G = 234, PAPER_B = 224;

  // State
  let colorIdx = 2; // Indigo default (as in reference video opening)
  let diffStrength = 0.58;
  let flowSpeed = 0.56;
  let brushScale = 0.54;
  let autoplay = true;
  let clearing = false;

  const ctx = canvas.getContext('2d');
  let W = 400, H = 260, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let alive = true, visible = true, raf = 0;

  function resize() {
    const r = root.getBoundingClientRect();
    W = Math.max(120, Math.round(r.width));
    H = Math.max(100, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  let io = null;
  if ('IntersectionObserver' in window && !isFull) {
    io = new IntersectionObserver(e => { visible = e[0]?.isIntersecting !== false; }, { threshold: 0.02 });
    io.observe(root);
  }

  const idx = (x, y) => x + y * NX;

  function addSplat(gx, gy, vx, vy, rgb, radius, amount) {
    const r2 = radius * radius;
    const x0 = Math.max(1, Math.floor(gx - radius * 2.2));
    const x1 = Math.min(NX - 2, Math.ceil(gx + radius * 2.2));
    const y0 = Math.max(1, Math.floor(gy - radius * 2.2));
    const y1 = Math.min(NY - 2, Math.ceil(gy + radius * 2.2));
    const cr = rgb[0] / 255, cg = rgb[1] / 255, cb = rgb[2] / 255;
    for (let y = y0; y <= y1; y++) {
      const dy = y - gy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx;
        const d2 = dx * dx + dy * dy;
        const w = Math.exp(-d2 / (r2 * 1.1));
        if (w < 0.01) continue;
        const i = x + y * NX;
        const feather = 0.85 + 0.3 * paperNoise[i];
        const a = w * amount * feather;
        u[i] += vx * w * 0.9;
        v[i] += vy * w * 0.9;
        // Blend pigment smoothly like watercolor in shallow water
        const newA = Math.min(1.0, ia[i] + a * (1 - ia[i] * 0.45));
        const mixW = Math.min(0.85, a / (newA + 0.001));
        ir[i] = ir[i] * (1 - mixW) + cr * mixW;
        ig[i] = ig[i] * (1 - mixW) + cg * mixW;
        ib[i] = ib[i] * (1 - mixW) + cb * mixW;
        ia[i] = newA;
      }
    }
  }

  // Seed initial poetic composition (matching @fMinZhou opening: cinnabar bottom-left, indigo center curl, sage right)
  function seedOpening() {
    for (let k = 0; k < 14; k++) {
      const t = k / 13;
      addSplat(NX * (0.14 + t * 0.09), NY * (0.76 - t * 0.14), 0.42, -0.38, SWATCHES[3].rgb, 4.4, 0.44);
      addSplat(NX * (0.82 - Math.sin(t * 2.5) * 0.06), NY * (0.34 + t * 0.38), -0.36, 0.32, SWATCHES[4].rgb, 4.6, 0.42);
    }
    for (let k = 0; k < 18; k++) {
      const a = k * 0.28;
      const sx = NX * (0.32 + k * 0.019) + Math.cos(a) * 3.5;
      const sy = NY * 0.48 + Math.sin(a) * 6.5;
      addSplat(sx, sy, Math.cos(a + 1.2) * 1.4, Math.sin(a + 1.2) * 1.2, SWATCHES[2].rgb, 3.6, 0.52);
    }
  }
  seedOpening();

  // ---- Navier-Stokes Fluid Step ----
  function advect(src, dst, velX, velY, dt, decay) {
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const i = x + y * NX;
        let bx = x - dt * velX[i];
        let by = y - dt * velY[i];
        if (bx < 0.5) bx = 0.5; else if (bx > NX - 1.5) bx = NX - 1.5;
        if (by < 0.5) by = 0.5; else if (by > NY - 1.5) by = NY - 1.5;
        const x0 = bx | 0, x1 = x0 + 1;
        const y0 = by | 0, y1 = y0 + 1;
        const sx = bx - x0, sy = by - y0;
        const i00 = x0 + y0 * NX, i10 = x1 + y0 * NX, i01 = x0 + y1 * NX, i11 = x1 + y1 * NX;
        const val = (1 - sx) * ((1 - sy) * src[i00] + sy * src[i01])
                  + sx * ((1 - sy) * src[i10] + sy * src[i11]);
        dst[i] = val * decay;
      }
    }
  }

  function diffuseField(src, dst, rate) {
    const inv = 1 / (1 + 4 * rate);
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const i = x + y * NX;
        dst[i] = (src[i] + rate * (src[i - 1] + src[i + 1] + src[i - NX] + src[i + NX])) * inv;
      }
    }
  }

  function project() {
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const i = x + y * NX;
        div[i] = -0.5 * (u[i + 1] - u[i - 1] + v[i + NX] - v[i - NX]);
        p[i] = 0;
      }
    }
    for (let k = 0; k < 8; k++) {
      for (let y = 1; y < NY - 1; y++) {
        for (let x = 1; x < NX - 1; x++) {
          const i = x + y * NX;
          p[i] = (div[i] + p[i - 1] + p[i + 1] + p[i - NX] + p[i + NX]) * 0.25;
        }
      }
    }
    for (let y = 1; y < NY - 1; y++) {
      for (let x = 1; x < NX - 1; x++) {
        const i = x + y * NX;
        u[i] -= 0.5 * (p[i + 1] - p[i - 1]);
        v[i] -= 0.5 * (p[i + NX] - p[i - NX]);
      }
    }
  }

  function addVorticity(dt) {
    // Gentle low-turbulence curl creates those unmistakable smooth spiral eddies!
    const eps = 0.085 * flowSpeed;
    for (let y = 2; y < NY - 2; y++) {
      for (let x = 2; x < NX - 2; x++) {
        const i = x + y * NX;
        const c = (v[i + 1] - v[i - 1] - (u[i + NX] - u[i - NX])) * 0.5;
        div[i] = Math.abs(c);
      }
    }
    for (let y = 2; y < NY - 2; y++) {
      for (let x = 2; x < NX - 2; x++) {
        const i = x + y * NX;
        let dx = (div[i + 1] - div[i - 1]) * 0.5;
        let dy = (div[i + NX] - div[i - NX]) * 0.5;
        const len = Math.hypot(dx, dy) + 1e-4;
        dx /= len; dy /= len;
        const curl = (v[i + 1] - v[i - 1] - (u[i + NX] - u[i - NX])) * 0.5;
        u[i] += dy * curl * eps * dt + fiberX[i] * 0.008 * diffStrength;
        v[i] -= dx * curl * eps * dt - fiberY[i] * 0.008 * diffStrength;
      }
    }
  }

  // ---- Controls & Pointer Ink Injection ----
  dock.addEventListener('click', e => {
    e.stopPropagation();
    const sw = e.target.closest('.if-sw');
    if (sw) {
      colorIdx = Number(sw.dataset.i);
      dock.querySelectorAll('.if-sw').forEach((b, j) => b.classList.toggle('on', j === colorIdx));
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'auto') {
      autoplay = !autoplay;
      act.classList.toggle('on', autoplay);
    } else if (act.dataset.act === 'clear') {
      clearing = true;
    }
  });
  dock.addEventListener('input', e => {
    e.stopPropagation();
    const inp = e.target;
    const val = Number(inp.value) / 100;
    if (inp.dataset.k === 'diff') diffStrength = val;
    else if (inp.dataset.k === 'flow') flowSpeed = val;
    else if (inp.dataset.k === 'size') brushScale = val;
  });

  let drawing = false, prevGX = 0, prevGY = 0;
  function toGrid(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * NX, ((e.clientY - r.top) / r.height) * NY, e.clientX - r.left, e.clientY - r.top];
  }
  canvas.addEventListener('pointerdown', e => {
    drawing = true;
    clearing = false;
    const [gx, gy, lx, ly] = toGrid(e);
    prevGX = gx; prevGY = gy;
    ring.style.opacity = '1';
    ring.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
    addSplat(gx, gy, 0, 0, SWATCHES[colorIdx].rgb, 2.5 + brushScale * 3.8, 0.55);
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const [gx, gy, lx, ly] = toGrid(e);
    ring.style.opacity = '1';
    ring.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
    if (!drawing) return;
    const dx = gx - prevGX, dy = gy - prevGY;
    const steps = Math.max(1, Math.min(8, Math.ceil(Math.hypot(dx, dy))));
    const rad = 2.2 + brushScale * 3.8;
    for (let s = 1; s <= steps; s++) {
      const f = s / steps;
      addSplat(prevGX + dx * f, prevGY + dy * f, dx * 0.55, dy * 0.55, SWATCHES[colorIdx].rgb, rad, 0.36);
    }
    prevGX = gx; prevGY = gy;
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });
  canvas.addEventListener('pointercancel', () => { drawing = false; });
  canvas.addEventListener('pointerleave', () => { drawing = false; ring.style.opacity = '0'; });

  // ---- Main Simulation & Render Loop ----
  let autoPhase = 0, autoTimer = 0, autoCol = 0;
  let lastT = performance.now();

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;

    const dt = Math.min(0.04, (now - lastT) * 0.001);
    lastT = now;

    // Autoplay gentle drifting ink traces
    if (autoplay && !clearing && !drawing) {
      autoPhase += dt * (0.45 + flowSpeed * 0.6);
      autoTimer += dt;
      if (autoTimer > 4.2) { autoTimer = 0; autoCol = (autoCol + 1) % SWATCHES.length; }
      const ax = NX * (0.5 + 0.32 * Math.sin(autoPhase * 0.85) * Math.cos(autoPhase * 0.37));
      const ay = NY * (0.5 + 0.28 * Math.cos(autoPhase * 0.72));
      const avx = Math.cos(autoPhase * 0.9) * 0.95;
      const avy = -Math.sin(autoPhase * 0.75) * 0.85;
      addSplat(ax, ay, avx, avy, SWATCHES[autoCol].rgb, 2.8 + brushScale * 2.4, 0.14);
    }

    const simDt = (0.38 + flowSpeed * 0.85);
    addVorticity(simDt);
    project();

    advect(u, u0, u, v, simDt, 0.986);
    advect(v, v0, u, v, simDt, 0.986);
    let tmp = u; u = u0; u0 = tmp;
    tmp = v; v = v0; v0 = tmp;
    project();

    const fade = clearing ? 0.91 : (0.9965 - diffStrength * 0.0025);
    advect(ir, ir0, u, v, simDt, 0.999);
    advect(ig, ig0, u, v, simDt, 0.999);
    advect(ib, ib0, u, v, simDt, 0.999);
    advect(ia, ia0, u, v, simDt, fade);

    // Capillary diffusion for smoky feathered ink borders
    const dRate = 0.025 + diffStrength * 0.09;
    diffuseField(ir0, ir, dRate * 0.65);
    diffuseField(ig0, ig, dRate * 0.65);
    diffuseField(ib0, ib, dRate * 0.65);
    diffuseField(ia0, ia, dRate);

    // Check if gradual clear has finished
    let maxA = 0;
    for (let i = 0; i < N; i++) {
      const a = ia[i];
      if (a > maxA) maxA = a;
      // Paper grain micro-texture + soft capillary alpha feathering
      const grain = paperNoise[i] * 4.2;
      const effA = Math.min(1, a * (0.94 + 0.14 * paperNoise[i]));
      const r = (PAPER_R + grain) * (1 - effA) + ir[i] * 255 * effA;
      const g = (PAPER_G + grain) * (1 - effA) + ig[i] * 255 * effA;
      const b = (PAPER_B + grain) * (1 - effA) + ib[i] * 255 * effA;
      const o = i * 4;
      px[o]     = r < 0 ? 0 : r > 255 ? 255 : r;
      px[o + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      px[o + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
      px[o + 3] = 255;
    }
    if (clearing && maxA < 0.015) {
      clearing = false;
      ia.fill(0); u.fill(0); v.fill(0);
    }

    simCtx.putImageData(imgData, 0, 0);
    ctx.drawImage(simC, 0, 0, W, H);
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
