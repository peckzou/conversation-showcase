/* ============================================================================
   Infinite Liquid Glass — Refracted Glass Carousel (@shadersweden)
   Ultra-fast zero-WebGL-contention Canvas2D spherical-dome glass renderer:
   - Infinite brick-staggered 4:3 rounded glass slabs on deep midnight (#05070e)
   - Spherical convex dome curvature + velocity-driven elastic warp & shear
   - Authentic thick glass bevel rim: zoomed refracted border ring, per-edge
     RGB chromatic dispersion fringes, dark internal-reflection outer lip,
     and crisp diagonal white studio specular reflections on upper shoulders
   - 12 curated ILG—XX editorial project cards with Geist-style typography
   - Smooth drag-to-pan with inertia & 2D wheel scrolling
   ============================================================================ */

function mountLiquidGlass(container, options = {}) {
  const isFull = !!options.fullscreen;
  const srcImages = options.images || (typeof images !== 'undefined' ? images : []);

  const CARDS = [
    { code: 'ILG—55', cat: 'SPECULATIVE DESIGN', title: 'Infinite City',  sub: 'A city, endlessly becoming.',      accent: '#a88fff', img: 0, tint: ['#0d243b', '#4d7393', '#d4d8dc'] },
    { code: 'ILG—56', cat: 'ARCHITECTURE',       title: 'Glass House',    sub: 'Transparency as a way of living.', accent: '#7fffd4', img: 1, tint: ['#0c2f3a', '#2c6d75', '#d9f2f2'] },
    { code: 'ILG—57', cat: 'SPATIAL AUDIO',      title: 'Echo Chamber',   sub: 'Rooms that remember every note.',  accent: '#ffb380', img: 5, tint: ['#1a0e0a', '#7c3f1c', '#f5b041'] },
    { code: 'ILG—65', cat: 'SPATIAL IDENTITY',   title: 'Elsewhere',      sub: 'A place just beyond the familiar.',accent: '#b9a7ff', img: 2, tint: ['#22182d', '#b86b82', '#f2b8a2'] },
    { code: 'ILG—66', cat: 'CULTURAL PLATFORM',  title: 'Common Sky',     sub: 'One horizon, many points of view.',accent: '#a8ffcf', img: 6, tint: ['#070b14', '#2c3d59', '#e2b87b'] },
    { code: 'ILG—45', cat: 'DIGITAL PRODUCT',    title: 'Slow Signal',    sub: 'Clarity found in quiet pacing.',   accent: '#9ff0ff', img: 3, tint: ['#081928', '#1d5678', '#8ad6ee'] },
    { code: 'ILG—46', cat: 'EDITORIAL',          title: 'Field Notes',    sub: 'Observations from the edge.',      accent: '#dfff9f', img: 4, tint: ['#0f2419', '#2f6d4c', '#c3e89c'] },
    { code: 'ILG—47', cat: 'IDENTITY',           title: 'No Fixed Form',  sub: 'Fluid systems in constant motion.',accent: '#ff9f9f', img: 7, tint: ['#280e1c', '#9c3259', '#f7b2c4'] },
    { code: 'ILG—54', cat: 'CAMPAIGN',           title: 'Free State',     sub: 'Open space, unfiltered light.',    accent: '#ffe07f', img: 0, tint: ['#122238', '#3c6e9c', '#f5d896'] },
    { code: 'ILG—67', cat: 'EDITORIAL',          title: 'Future Folklore',sub: 'Old stories in uncharted light.',  accent: '#ffad8f', img: 5, tint: ['#0a1026', '#273a75', '#a5c0f5'] },
    { code: 'ILG—68', cat: 'EXHIBITION',         title: 'Deep Surface',   sub: 'Refraction beneath stillness.',    accent: '#8cf4ff', img: 1, tint: ['#061c26', '#165f75', '#8de8f5'] },
    { code: 'ILG—69', cat: 'ART DIRECTION',      title: 'Soft Power',     sub: 'Weightless form, quiet tension.',  accent: '#e2b3ff', img: 2, tint: ['#1d1129', '#6e3a8c', '#e6b8f5'] }
  ];

  const root = document.createElement('div');
  root.className = 'lg-root' + (isFull ? ' lg-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'lg-canvas';
  root.appendChild(canvas);

  const foot = document.createElement('div');
  foot.className = 'lg-foot';
  foot.innerHTML =
    '<span class="lg-credit">Infinite Liquid Glass · Drag / Scroll</span>' +
    '<button type="button" class="lg-pill" data-act="disp">Dispersion: High</button>';
  root.appendChild(foot);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');

  // ---- Pre-bake 12 crisp 280x210 rounded liquid-glass card sprites ----
  const CW = 280, CH = 210, CR = 34;
  const loadedImgs = [];
  const cardSprites = CARDS.map(() => {
    const c = document.createElement('canvas');
    c.width = CW; c.height = CH;
    return c;
  });

  function paintCardSprite(i) {
    const card = CARDS[i];
    const c = cardSprites[i];
    const g = c.getContext('2d');
    g.clearRect(0, 0, CW, CH);

    g.save();
    g.beginPath();
    g.roundRect(2, 2, CW - 4, CH - 4, CR);
    g.clip();

    // 1. Background editorial photography or moody gradient
    const img = loadedImgs[card.img];
    if (img && img.complete && img.naturalWidth > 0) {
      const sc = Math.max(CW / img.naturalWidth, CH / img.naturalHeight);
      const dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
      // Outer zoomed/refracted bevel background layer (creates authentic caustic edge stretching!)
      g.drawImage(img, (CW - dw * 1.18) * 0.5, (CH - dh * 1.18) * 0.5, dw * 1.18, dh * 1.18);

      // Inner un-refracted flat glass center
      g.save();
      g.beginPath();
      g.roundRect(14, 14, CW - 28, CH - 28, CR - 10);
      g.clip();
      g.drawImage(img, (CW - dw) * 0.5, (CH - dh) * 0.5, dw, dh);
      g.restore();

      const wash = g.createLinearGradient(0, 0, 0, CH);
      wash.addColorStop(0, card.tint[0] + '48');
      wash.addColorStop(0.55, card.tint[1] + '18');
      wash.addColorStop(1, 'rgba(4,6,12,.76)');
      g.fillStyle = wash;
      g.fillRect(0, 0, CW, CH);
    } else {
      const bg = g.createLinearGradient(0, 0, CW, CH);
      bg.addColorStop(0, card.tint[0]); bg.addColorStop(0.55, card.tint[1]); bg.addColorStop(1, card.tint[2]);
      g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
    }

    // 2. Crisp Geist-style metadata & display typography
    const pad = 20;
    g.font = '600 8px ui-monospace,SFMono-Regular,Menlo,monospace';
    g.textBaseline = 'top';
    g.fillStyle = card.accent;
    g.fillText(card.code, pad, pad);
    g.fillStyle = 'rgba(255,255,255,.78)';
    g.fillText(card.cat, pad + 42, pad);
    g.textAlign = 'right';
    g.fillStyle = 'rgba(255,255,255,.64)';
    g.fillText('SELECTED WORK · 2026', CW - pad, pad);
    g.textAlign = 'left';

    g.fillStyle = 'rgba(255,255,255,.55)';
    g.fillRect(pad, CH - 72, CW - pad * 2, 1);

    g.fillStyle = '#ffffff';
    g.font = '650 31px -apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif';
    g.textBaseline = 'alphabetic';
    g.fillText(card.title, pad - 1, CH - 37);

    g.fillStyle = 'rgba(255,255,255,.84)';
    g.font = '500 10.5px -apple-system,BlinkMacSystemFont,sans-serif';
    g.fillText(card.sub, pad, CH - 18);

    // 3. Convex Liquid Glass Bevel Rim: dark internal-reflection edge + diagonal white studio shoulder reflections!
    const topGlow = g.createLinearGradient(0, 0, 0, CH * 0.45);
    topGlow.addColorStop(0, 'rgba(255,255,255,.28)');
    topGlow.addColorStop(0.28, 'rgba(255,255,255,.04)');
    topGlow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = topGlow;
    g.fillRect(0, 0, CW, CH * 0.45);

    // Crisp left & right curved specular glass highlights
    const leftSpec = g.createLinearGradient(0, 0, 26, 0);
    leftSpec.addColorStop(0, 'rgba(255,255,255,.46)');
    leftSpec.addColorStop(0.5, 'rgba(255,255,255,.12)');
    leftSpec.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = leftSpec; g.fillRect(0, 0, 26, CH);

    const rightSpec = g.createLinearGradient(CW - 24, 0, CW, 0);
    rightSpec.addColorStop(0, 'rgba(255,255,255,0)');
    rightSpec.addColorStop(0.6, 'rgba(255,255,255,.14)');
    rightSpec.addColorStop(1, 'rgba(255,255,255,.42)');
    g.fillStyle = rightSpec; g.fillRect(CW - 24, 0, 24, CH);

    // Dark TIR glass bevel lip
    g.strokeStyle = 'rgba(0,0,0,.48)';
    g.lineWidth = 10;
    g.beginPath(); g.roundRect(2, 2, CW - 4, CH - 4, CR); g.stroke();

    // Inner bright refractive glass rim
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 2.2;
    g.beginPath(); g.roundRect(3, 3, CW - 6, CH - 6, CR - 1); g.stroke();

    g.restore();
  }

  for (let i = 0; i < CARDS.length; i++) paintCardSprite(i);
  srcImages.forEach((src, i) => {
    const im = new Image();
    im.onload = () => {
      loadedImgs[i] = im;
      if (!alive) return;
      for (let k = 0; k < CARDS.length; k++) if (CARDS[k].img === i) paintCardSprite(k);
    };
    im.src = src;
  });

  // ---- Interactive Infinite Drag & Wheel Pan with Inertia ----
  let panX = 0.2, panY = 0.12;
  let velX = 0, velY = 0;
  let dispLevel = 1.0;
  let dragging = false, lx = 0, ly = 0;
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

  canvas.addEventListener('pointerdown', e => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    velX = dx * 0.0055;
    velY = dy * 0.0055;
    panX += velX;
    panY += velY;
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('wheel', e => {
    if (!isFull && !dragging) return;
    e.preventDefault();
    velX -= e.deltaX * 0.0008;
    velY -= e.deltaY * 0.0008;
  }, { passive: false });

  const dispBtn = foot.querySelector('[data-act="disp"]');
  dispBtn.addEventListener('click', e => {
    e.stopPropagation();
    dispLevel = dispLevel > 1.2 ? 0.5 : (dispLevel > 0.8 ? 1.6 : 1.0);
    dispBtn.textContent = 'Dispersion: ' + (dispLevel > 1.2 ? 'Ultra' : dispLevel > 0.8 ? 'High' : 'Soft');
  });

  let t0 = performance.now(), lastDraw = 0;

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!isFull && !dragging && now - lastDraw < 34) return;
    lastDraw = now;
    const t = (now - t0) * 0.001;

    if (!dragging) {
      panX -= 0.0018 - velX;
      panY += Math.sin(t * 0.38) * 0.0006 + velY;
      velX *= 0.91;
      velY *= 0.91;
    }

    // Deep midnight navy-black studio backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 16, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#0a1020'); bg.addColorStop(1, '#03050a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Infinite brick-staggered spherical dome tile projection
    const cardW = isFull ? Math.min(350, W * 0.30) : Math.max(152, W * 0.36);
    const cardH = cardW * 0.75;
    const stepX = cardW * 1.06;
    const stepY = cardH * 1.08;

    const baseCol = Math.floor(-panX);
    const baseRow = Math.floor(-panY);
    const fracX = panX + baseCol;
    const fracY = panY + baseRow;

    const velMag = Math.min(1, Math.hypot(velX, velY) * 14);
    const dispPx = (2.2 + velMag * 5.2) * dispLevel;

    for (let r = -2; r <= 2; r++) {
      const worldRow = baseRow + r;
      const stagger = ((worldRow & 1) !== 0) ? 0.5 : 0;
      for (let c = -3; c <= 3; c++) {
        const worldCol = baseCol + c;
        const rx = (c + fracX + stagger) * stepX;
        const ry = (r + fracY) * stepY;

        // Spherical convex dome curvature & perspective taper toward edges
        const nx = rx / Math.max(1, W * 0.65);
        const ny = ry / Math.max(1, H * 0.65);
        const r2 = nx * nx + ny * ny;
        if (r2 > 2.4) continue;

        const domeScale = Math.max(0.62, 1.0 - r2 * 0.13);
        const sx = W * 0.5 + rx * (1.0 - r2 * 0.055);
        const sy = H * 0.5 + ry * (1.0 - r2 * 0.055);
        const dw = cardW * domeScale;
        const dh = cardH * domeScale;
        if (sx + dw < -20 || sx - dw > W + 20 || sy + dh < -20 || sy - dh > H + 20) continue;

        const idx = (((worldCol * 5 + worldRow * 7) % CARDS.length) + CARDS.length) % CARDS.length;
        const sprite = cardSprites[idx];
        const rad = CR * (dw / CW);

        ctx.save();
        ctx.translate(sx, sy);
        // Dynamic liquid warp shear during drag/flick + subtle dome perspective angle!
        const shearX = -ny * 0.06 + velX * 1.15;
        const shearY = -nx * 0.04 + velY * 0.85;
        ctx.transform(1, shearY, shearX, 1, 0, 0);

        // Per-edge RGB chromatic dispersion halo along the curved glass rim!
        ctx.globalAlpha = 0.58 * Math.max(0.35, 1 - r2 * 0.35);
        ctx.strokeStyle = 'rgba(255,68,118,.78)';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(-dw * 0.5 - dispPx, -dh * 0.5, dw, dh, rad); ctx.stroke();

        ctx.strokeStyle = 'rgba(66,232,255,.78)';
        ctx.beginPath(); ctx.roundRect(-dw * 0.5 + dispPx, -dh * 0.5, dw, dh, rad); ctx.stroke();

        // Main refracted liquid-glass slab sprite
        ctx.globalAlpha = Math.max(0.45, 1.0 - r2 * 0.28);
        ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      }
    }

    // Bottom dark vignette matching Shader Studio footer
    const vig = ctx.createLinearGradient(0, H * 0.72, 0, H);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);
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
