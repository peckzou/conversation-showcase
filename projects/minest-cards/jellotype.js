/* ============================================================================
   Jello Caustics · 3D Type (Replicated from @Cora_Mat "PLAY NICE")
   Ultra-fast zero-contention hybrid EDT + Canvas2D gelatinous 3D type engine:
   - Exact O(N) Felzenszwalb-Huttenlocher Euclidean Distance Transform (EDT)
     bakes plump, rounded, translucent pastel-rainbow 3D gelatinous letters
     with Beer-Lambert absorption, thin-film rainbow iridescence, RGB edge
     dispersion, and glossy wet pill specular highlights (editable live!)
   - 60fps Canvas2D stage renders:
     * Warm blush/coral-peach studio cyclorama (#F4B7B0 -> #F6C3BC floor)
     * Real-time shimmering refracted golden/peach/magenta wall & floor caustics
     * Per-letter elastic soft-body jello squash/stretch/shear spring wobble
     * 8 bouncing translucent pastel jelly droplets with gravity, rebound & gloss
   ============================================================================ */

function mountJelloType(container, options = {}) {
  const isFull = !!options.fullscreen;

  const root = document.createElement('div');
  root.className = 'jt-root' + (isFull ? ' jt-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'jt-canvas';
  root.appendChild(canvas);

  const bar = document.createElement('div');
  bar.className = 'jt-bar';
  bar.innerHTML =
    '<span class="jt-badge">3D TYPE</span>' +
    '<input type="text" class="jt-input" maxlength="10" value="PLAY NICE" aria-label="3D Jello text">' +
    '<button type="button" class="jt-preset" data-txt="PLAY NICE">PLAY NICE</button>' +
    '<button type="button" class="jt-preset" data-txt="BE KIND">BE KIND</button>' +
    '<button type="button" class="jt-preset" data-txt="HAVE FUN">HAVE FUN</button>' +
    '<button type="button" class="jt-bounce" title="Squish & bounce droplets">✨ Bounce</button>';
  root.appendChild(bar);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');

  // Pastel rainbow progression matching @Cora_Mat PLAY / NICE
  const PAL = [
    [245, 126, 131], // P: strawberry coral-pink
    [247, 160, 114], // L: apricot peach
    [238, 210, 123], // A: warm lemon buttercup
    [163, 200, 151], // Y: sage mint
    [165, 201, 212], // N: icy sky-cyan
    [159, 136, 199], // I: periwinkle lilac
    [214, 124, 209], // C: orchid lavender
    [242, 121, 186]  // E: bubblegum flamingo
  ];

  // ---- O(N) Felzenszwalb-Huttenlocher Exact 2D EDT ----
  const GS = 112;
  const INF = 1e12;
  const vArr = new Int32Array(GS);
  const zArr = new Float64Array(GS + 1);
  const fBuf = new Float64Array(GS);
  const dBuf = new Float64Array(GS);
  const grid = new Float64Array(GS * GS);

  function edt1d(f, n, out) {
    let k = 0;
    vArr[0] = 0; zArr[0] = -INF; zArr[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[vArr[k]] + vArr[k] * vArr[k])) / (2 * q - 2 * vArr[k]);
      while (k > 0 && s <= zArr[k]) {
        k--;
        s = ((f[q] + q * q) - (f[vArr[k]] + vArr[k] * vArr[k])) / (2 * q - 2 * vArr[k]);
      }
      k++; vArr[k] = q; zArr[k] = s; zArr[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (k < n - 1 && zArr[k + 1] < q) k++;
      const dx = q - vArr[k];
      out[q] = dx * dx + f[vArr[k]];
    }
  }

  // Bake each character ONCE into a lush glossy translucent 3D jelly sprite + caustic sprite!
  const spriteCache = new Map();
  function bakeJellyGlyph(ch, rgb) {
    const key = ch + ':' + rgb.join(',');
    if (spriteCache.has(key)) return spriteCache.get(key);

    const mc = document.createElement('canvas');
    mc.width = GS; mc.height = GS;
    const g = mc.getContext('2d');
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 72px "Arial Rounded MT Bold","SF Pro Rounded",-apple-system,BlinkMacSystemFont,sans-serif';
    g.strokeStyle = '#fff'; g.fillStyle = '#fff';
    g.lineWidth = 12;
    g.strokeText(ch, GS * 0.5, GS * 0.52);
    g.fillText(ch, GS * 0.5, GS * 0.52);

    const alphaData = g.getImageData(0, 0, GS, GS).data;
    for (let x = 0; x < GS; x++) {
      for (let y = 0; y < GS; y++) fBuf[y] = alphaData[(y * GS + x) * 4 + 3] > 90 ? INF : 0;
      edt1d(fBuf, GS, dBuf);
      for (let y = 0; y < GS; y++) grid[y * GS + x] = dBuf[y];
    }
    let maxD = 1;
    for (let y = 0; y < GS; y++) {
      for (let x = 0; x < GS; x++) fBuf[x] = grid[y * GS + x];
      edt1d(fBuf, GS, dBuf);
      for (let x = 0; x < GS; x++) {
        const d = Math.sqrt(dBuf[x]);
        grid[y * GS + x] = d;
        if (d > maxD) maxD = d;
      }
    }

    const normMax = Math.max(9, Math.min(18, maxD * 0.92));
    const outC = document.createElement('canvas');
    outC.width = GS; outC.height = GS;
    const octx = outC.getContext('2d');
    const outImg = octx.createImageData(GS, GS);
    const px = outImg.data;

    // Caustic glow sprite (concentrated luminous shoulders!)
    const caustC = document.createElement('canvas');
    caustC.width = GS; caustC.height = GS;
    const cctx = caustC.getContext('2d');
    const cImg = cctx.createImageData(GS, GS);
    const cpx = cImg.data;

    const br = rgb[0] / 255, bg = rgb[1] / 255, bb = rgb[2] / 255;
    for (let y = 1; y < GS - 1; y++) {
      for (let x = 1; x < GS - 1; x++) {
        const i = y * GS + x;
        const d = grid[i];
        if (d <= 0) continue;
        const u = Math.min(1, d / normMax);
        const h = Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));

        const hL = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, grid[i - 1] / normMax), 2)));
        const hR = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, grid[i + 1] / normMax), 2)));
        const hU = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, grid[i - GS] / normMax), 2)));
        const hD = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, grid[i + GS] / normMax), 2)));

        let nx = (hL - hR) * 2.2, ny = (hU - hD) * 2.2, nz = 0.62;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        const ndv = Math.max(0, nz);
        const fres = Math.pow(1 - ndv, 2.4);

        // Beer-Lambert translucent jelly absorption over warm peach studio bounce
        const ar = Math.exp(-(1 - br) * (1.1 + h * 1.25));
        const ag = Math.exp(-(1 - bg) * (1.1 + h * 1.25));
        const ab = Math.exp(-(1 - bb) * (1.1 + h * 1.25));

        const innerGlow = Math.pow(0.5 + 0.5 * Math.sin(nx * 4.5 + ny * 3.8), 2.6) * 0.28;
        let R = 0.98 * ar + br * (0.28 + innerGlow);
        let G = 0.78 * ag + bg * (0.28 + innerGlow);
        let B = 0.74 * ab + bb * (0.28 + innerGlow);

        // Thin-film rainbow iridescence + spectral edge dispersion
        const ph = ndv * 6.2 + nx * 2.5 - ny * 1.8;
        const irR = 0.5 + 0.5 * Math.cos(ph);
        const irG = 0.5 + 0.5 * Math.cos(ph + 2.094);
        const irB = 0.5 + 0.5 * Math.cos(ph + 4.188);
        const irMix = 0.16 + fres * 0.44;
        R += irR * irMix * 0.52;
        G += irG * irMix * 0.52;
        B += irB * irMix * 0.52;

        // Dual wet glossy specular highlights (upper-left key + bottom-right fill)
        const hx1 = -0.42, hy1 = -0.52, hz1 = 0.74;
        const spec1 = Math.pow(Math.max(0, nx * hx1 + ny * hy1 + nz * hz1), 36);
        const hx2 = 0.48, hy2 = 0.36, hz2 = 0.80;
        const spec2 = Math.pow(Math.max(0, nx * hx2 + ny * hy2 + nz * hz2), 18);
        const rim = Math.pow(1 - ndv, 3.2) * 0.55;
        const sp = spec1 * 1.15 + spec2 * 0.28 + rim;
        R += sp; G += sp * 0.99; B += sp * 0.98;

        const o = i * 4;
        px[o]     = Math.min(255, R * 255);
        px[o + 1] = Math.min(255, G * 255);
        px[o + 2] = Math.min(255, B * 255);
        px[o + 3] = Math.min(255, Math.round(Math.min(1, d / 2.2) * 246));

        // Caustic focus on steep curved shoulders (warm golden-peach & letter tint)
        const slope = Math.hypot(nx, ny);
        const cFocus = Math.max(0, Math.min(1, (slope - 0.32) * 1.9)) * Math.min(1, h * 1.5);
        if (cFocus > 0.04) {
          cpx[o]     = Math.min(255, (0.95 + br * 0.3) * 255);
          cpx[o + 1] = Math.min(255, (0.72 + bg * 0.35) * 255);
          cpx[o + 2] = Math.min(255, (0.58 + bb * 0.42) * 255);
          cpx[o + 3] = Math.min(255, Math.round(cFocus * 185));
        }
      }
    }
    octx.putImageData(outImg, 0, 0);
    cctx.putImageData(cImg, 0, 0);
    const res = { jelly: outC, caustic: caustC };
    spriteCache.set(key, res);
    return res;
  }

  // ---- Per-Letter Soft-Body Jello Physics State ----
  let letters = [];
  function rebuildText(rawText) {
    const clean = (rawText || 'PLAY NICE').trim().toUpperCase().slice(0, 10) || 'PLAY NICE';
    let line1, line2;
    if (clean.includes(' ')) {
      const parts = clean.split(/\s+/);
      line1 = parts[0].slice(0, 5);
      line2 = parts.slice(1).join('').slice(0, 5);
    } else if (clean.length > 4) {
      const mid = Math.ceil(clean.length / 2);
      line1 = clean.slice(0, mid);
      line2 = clean.slice(mid);
    } else {
      line1 = clean; line2 = '';
    }

    const rows = line2 ? [line1, line2] : [line1];
    letters = [];
    let ci = 0;
    rows.forEach((rowStr, rIdx) => {
      const chars = [...rowStr];
      chars.forEach((ch, cIdx) => {
        const rgb = PAL[ci % PAL.length];
        const spr = bakeJellyGlyph(ch, rgb);
        letters.push({
          ch, rgb, spr,
          row: rIdx, rows: rows.length,
          col: cIdx, cols: chars.length,
          phase: ci * 0.85,
          sx: 1, sy: 1, vsx: 0, vsy: 0,
          skew: 0, vskew: 0,
          ox: 0, oy: 0, vx: 0, vy: 0
        });
        ci++;
      });
    });
  }
  rebuildText('PLAY NICE');

  // ---- 8 Bouncing Translucent Pastel Jelly Droplets ----
  const drops = [
    { x: 0.46, y: 0.14, vx: 0.025, vy: -0.08, r: 0.036, c: 1 },
    { x: 0.77, y: 0.34, vx: 0.03,  vy: -0.05, r: 0.030, c: 7 },
    { x: 0.73, y: 0.44, vx: -0.02, vy: -0.04, r: 0.025, c: 3 },
    { x: 0.28, y: 0.48, vx: 0.015, vy: -0.06, r: 0.028, c: 0 },
    { x: 0.42, y: 0.47, vx: -0.02, vy: -0.09, r: 0.030, c: 4 },
    { x: 0.54, y: 0.46, vx: 0.02,  vy: -0.08, r: 0.028, c: 6 },
    { x: 0.62, y: 0.49, vx: -0.01, vy: -0.05, r: 0.024, c: 2 },
    { x: 0.35, y: 0.80, vx: 0.02,  vy: -0.09, r: 0.026, c: 5 }
  ];

  function triggerBounce(nx = 0.5, ny = 0.5) {
    letters.forEach(L => {
      L.vsx += (Math.random() - 0.5) * 2.2;
      L.vsy -= 1.8 + Math.random() * 1.4;
      L.vskew += (Math.random() - 0.5) * 2.4;
    });
    drops.forEach(d => {
      const dx = d.x - nx, dy = d.y - ny;
      const l = Math.hypot(dx, dy) || 0.1;
      d.vx += (dx / l) * 0.15 + (Math.random() - 0.5) * 0.08;
      d.vy -= 0.22 + Math.random() * 0.18;
    });
  }

  // ---- Controls & Interactive Poke ----
  const inp = bar.querySelector('.jt-input');
  inp.addEventListener('input', e => {
    e.stopPropagation();
    rebuildText(inp.value);
    triggerBounce(0.5, 0.5);
  });
  inp.addEventListener('pointerdown', e => e.stopPropagation());
  bar.addEventListener('click', e => {
    e.stopPropagation();
    const pr = e.target.closest('.jt-preset');
    if (pr) {
      inp.value = pr.dataset.txt;
      rebuildText(pr.dataset.txt);
      triggerBounce(0.5, 0.5);
      return;
    }
    if (e.target.closest('.jt-bounce')) triggerBounce(0.5, 0.5);
  });
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    triggerBounce((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });

  // ---- Resize & Loop ----
  let W = 400, H = 260, dpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.5) : 1.0;
  let alive = true, visible = true, raf = 0;

  function resize() {
    const r = root.getBoundingClientRect();
    W = Math.max(160, Math.round(r.width));
    H = Math.max(120, Math.round(r.height));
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

  function drawDroplet(cx, cy, rad, rgb, squash) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1 / squash, squash);

    // Caustic glow behind droplet
    const cg = ctx.createRadialGradient(rad * 0.5, rad * 0.65, 1, rad * 0.5, rad * 0.65, rad * 1.9);
    cg.addColorStop(0, 'rgba(255,235,190,.65)');
    cg.addColorStop(0.5, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',.32)');
    cg.addColorStop(1, 'rgba(244,183,176,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(rad * 0.5, rad * 0.65, rad * 1.9, 0, Math.PI * 2); ctx.fill();

    // Translucent glossy jelly sphere
    const g = ctx.createRadialGradient(-rad * 0.3, -rad * 0.32, rad * 0.1, 0, 0, rad);
    g.addColorStop(0, 'rgba(255,255,255,.94)');
    g.addColorStop(0.28, 'rgba(' + Math.min(255, rgb[0] + 45) + ',' + Math.min(255, rgb[1] + 45) + ',' + Math.min(255, rgb[2] + 45) + ',.88)');
    g.addColorStop(0.75, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',.78)');
    g.addColorStop(1, 'rgba(' + (rgb[0] * 0.72 | 0) + ',' + (rgb[1] * 0.72 | 0) + ',' + (rgb[2] * 0.72 | 0) + ',.84)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();

    // Wet specular pill highlight
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.beginPath(); ctx.ellipse(-rad * 0.32, -rad * 0.34, rad * 0.32, rad * 0.17, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  let t0 = performance.now(), lastT = t0, lastDraw = 0;

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!isFull && now - lastDraw < 34) return;
    lastDraw = now;

    const dt = Math.min(0.05, (now - lastT) * 0.001);
    lastT = now;
    const t = (now - t0) * 0.001;

    // 1. Warm blush/coral-peach studio cyclorama backdrop (#F4B7B0 -> #F6C3BC floor)
    const wallG = ctx.createLinearGradient(0, 0, 0, H);
    wallG.addColorStop(0, '#f5bcb4');
    wallG.addColorStop(0.72, '#efa59e');
    wallG.addColorStop(0.76, '#f6c5be');
    wallG.addColorStop(1, '#f3b7b0');
    ctx.fillStyle = wallG;
    ctx.fillRect(0, 0, W, H);

    // Soft upper-left studio key light bloom
    const keyG = ctx.createRadialGradient(W * 0.25, H * 0.22, 10, W * 0.32, H * 0.32, Math.max(W, H) * 0.78);
    keyG.addColorStop(0, 'rgba(255,244,238,.32)');
    keyG.addColorStop(1, 'rgba(255,220,210,0)');
    ctx.fillStyle = keyG;
    ctx.fillRect(0, 0, W, H);

    // Compute letter layout
    const S = Math.min(W * 0.92, H * 1.18);
    const cellSize = S * (letters[0]?.rows === 2 ? 0.34 : 0.44);

    // 2. Render shimmering refracted wall & floor caustics + translucent shadows behind letters
    for (let i = 0; i < letters.length; i++) {
      const L = letters[i];
      // Damped harmonic jello spring physics
      const ambSX = 1 + Math.sin(t * 2.6 + L.phase) * 0.045;
      const ambSY = 1 - Math.sin(t * 2.6 + L.phase) * 0.05;
      const ambSkew = Math.cos(t * 2.1 + L.phase * 1.3) * 0.065;
      L.vsx += ((ambSX - L.sx) * 42 - L.vsx * 5.2) * dt;
      L.vsy += ((ambSY - L.sy) * 42 - L.vsy * 5.2) * dt;
      L.vskew += ((ambSkew - L.skew) * 36 - L.vskew * 4.8) * dt;
      L.sx += L.vsx * dt; L.sy += L.vsy * dt; L.skew += L.vskew * dt;

      const stepX = Math.min(cellSize * 0.68, (W * 0.80) / Math.max(1, L.cols));
      L.cx = W * 0.5 + (L.col - (L.cols - 1) * 0.5) * stepX;
      L.cy = L.rows === 2 ? (L.row === 0 ? H * 0.36 : H * 0.69) : H * 0.54;

      // Soft tinted drop shadow
      ctx.save();
      ctx.translate(L.cx + cellSize * 0.09, L.cy + cellSize * 0.11);
      ctx.transform(L.sx, 0, L.skew, L.sy, 0, 0);
      ctx.globalAlpha = 0.24;
      ctx.drawImage(L.spr.jelly, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);
      ctx.restore();

      // Glowing refracted caustic hotspot ribbon on peach wall/floor!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(L.cx + cellSize * 0.11 + Math.sin(t * 2.4 + L.phase) * 4, L.cy + cellSize * 0.13);
      ctx.transform(L.sx * 1.06, 0, L.skew * 1.2, L.sy * 1.04, 0, 0);
      ctx.globalAlpha = 0.65 + 0.22 * Math.sin(t * 3.1 + L.phase);
      ctx.drawImage(L.spr.caustic, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);
      ctx.restore();
    }

    // 3. Back droplets (tucked in gap between PLAY and NICE)
    const minDim = Math.min(W, H);
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.vy += 0.42 * dt; // gravity downward
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > 0.84) {
        d.y = 0.84;
        d.vy = -Math.abs(d.vy) * 0.72 - 0.14 - (i % 3) * 0.04;
      }
      if (d.y < 0.12) { d.y = 0.12; d.vy = Math.abs(d.vy) * 0.6; }
      if (d.x < 0.14 || d.x > 0.86) { d.vx = -d.vx * 0.8; d.x = Math.max(0.14, Math.min(0.86, d.x)); }
      d.vx *= 0.992;
      if (i < 4) drawDroplet(d.x * W, d.y * H, d.r * minDim, PAL[d.c], 1 + Math.min(0.18, Math.abs(d.vy) * 0.4));
    }

    // 4. Main plump 3D Gelatinous Letters with elastic jello wobble!
    for (let i = 0; i < letters.length; i++) {
      const L = letters[i];
      ctx.save();
      ctx.translate(L.cx, L.cy);
      ctx.transform(L.sx, 0, L.skew, L.sy, 0, 0);
      ctx.drawImage(L.spr.jelly, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);
      ctx.restore();
    }

    // 5. Foreground bouncing jelly droplets
    for (let i = 4; i < drops.length; i++) {
      const d = drops[i];
      drawDroplet(d.x * W, d.y * H, d.r * minDim, PAL[d.c], 1 + Math.min(0.18, Math.abs(d.vy) * 0.4));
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
