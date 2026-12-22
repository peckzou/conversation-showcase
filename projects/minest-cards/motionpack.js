(function (global) {
  'use strict';

  function observeVis(el, fn) {
    if (typeof IntersectionObserver !== 'function') { fn(true); return { disconnect() {} }; }
    const io = new IntersectionObserver(es => { for (const e of es) fn(e.isIntersecting); }, { rootMargin: '120px 0px' });
    io.observe(el);
    return io;
  }

  // =========================================================================
  // 1. PREMOTIO 3D CARD MOTION ENGINE (Carousel 3D / Rings / Trails / Fields / Decks / Rolls / Gravity)
  // =========================================================================
  const PREMOTIO_MODES = [
    ['carousel', 'Carousel 3D'],
    ['rings', 'Rings'],
    ['trails', 'Trails'],
    ['fields', 'Fields'],
    ['decks', 'Decks'],
    ['rolls', 'Rolls'],
    ['gravity', 'Gravity']
  ];

  // Editorial poster palette cards matching Premotio's iconic NØR / Signal / Modern Essentials / Chrome Sphere look
  const POSTER_CARDS = [
    { bg: '#b91c1c', fg: '#ffffff', tag: 'SPHERE', title: 'Chrome & Obsidian', img: 1 },
    { bg: '#f3f2ee', fg: '#141414', tag: 'NØR', title: 'Modern Essentials', img: 0 },
    { bg: '#111317', fg: '#f45d31', tag: 'SIGNAL', title: 'Light Beam 04', img: 2 },
    { bg: '#dce3ec', fg: '#152238', tag: 'PAPER', title: 'Takes Flight', img: 5 },
    { bg: '#1c1816', fg: '#f5cb78', tag: 'UPWARD', title: 'Arch Study', img: 0 },
    { bg: '#e8e4da', fg: '#1a1a1a', tag: 'INDEX', title: 'Form 2026', img: 1 },
    { bg: '#0f273d', fg: '#7dd3fc', tag: 'ORBIT', title: 'Deep Field', img: 2 },
    { bg: '#2c171b', fg: '#fda4af', tag: 'FRAME', title: 'Motion 08', img: 5 },
    { bg: '#f6f5f1', fg: '#dc2626', tag: 'R-09', title: 'Editorial', img: 1 },
    { bg: '#141a18', fg: '#6ee7b7', tag: 'KINETIC', title: 'Loop 60fps', img: 0 }
  ];

  const sharedPremotio = { mode: 'carousel', spin: 0, spinVel: 0.45, deckTop: 0 };

  function mountPremotio(container, options = {}) {
    const isFull = !!options.fullscreen;
    const imgPool = options.images || global.images || [];
    container.innerHTML = '';
    container.className = 'dy-stage dy-premotio' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<div class="pm-ruler pm-r-l" aria-hidden="true"></div>' +
      '<div class="pm-ruler pm-r-r" aria-hidden="true"></div>' +
      '<canvas class="pm-canvas" aria-label="Premotio 3D 卡片动效舞台：拖拽旋转或点击投放"></canvas>' +
      '<div class="pm-modes">' +
        PREMOTIO_MODES.map(([id, label]) =>
          '<button type="button" class="rg-pill" data-pm="' + id + '">' + label + '</button>'
        ).join('') +
      '</div>';

    const canvas = container.querySelector('.pm-canvas');
    const ctx = canvas.getContext('2d');
    const modeBtns = [...container.querySelectorAll('[data-pm]')];

    // Preload editorial photos for crisp canvas drawing
    const loadedImgs = imgPool.map(src => {
      const im = new Image();
      im.src = src;
      return im;
    });

    // Gravity rigid-body cards state
    let gravBodies = [];
    function resetGravity(W, H) {
      gravBodies = [];
      for (let i = 0; i < 8; i++) {
        gravBodies.push({
          ci: i % POSTER_CARDS.length,
          x: W * (0.2 + (i % 4) * 0.2) + (Math.random() - 0.5) * 30,
          y: -40 - i * 58,
          vx: (Math.random() - 0.5) * 90,
          vy: 20 + Math.random() * 40,
          rot: (Math.random() - 0.5) * 0.45,
          vrot: (Math.random() - 0.5) * 1.6,
          w: Math.min(W, H) * 0.20,
          h: Math.min(W, H) * 0.26
        });
      }
    }

    function syncUI() {
      modeBtns.forEach(b => b.classList.toggle('on', b.dataset.pm === sharedPremotio.mode));
    }
    syncUI();

    function resize() {
      const r = container.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const w = Math.max(240, Math.round((r.width || 560) * dpr));
      const h = Math.max(180, Math.round((r.height || 340) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        if (!gravBodies.length) resetGravity(w, h);
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let drag = false, lastX = 0, ptrX = 0, ptrY = 0;
    canvas.addEventListener('pointerdown', e => {
      e.stopPropagation();
      canvas.setPointerCapture(e.pointerId);
      drag = true;
      lastX = e.clientX;
      if (sharedPremotio.mode === 'gravity') {
        const r = canvas.getBoundingClientRect();
        const sx = ((e.clientX - r.left) / r.width) * canvas.width;
        const sy = ((e.clientY - r.top) / r.height) * canvas.height;
        const s = Math.min(canvas.width, canvas.height);
        gravBodies.push({
          ci: Math.floor(Math.random() * POSTER_CARDS.length),
          x: sx, y: sy, vx: (Math.random() - 0.5) * 140, vy: -120,
          rot: (Math.random() - 0.5) * 0.5, vrot: (Math.random() - 0.5) * 3,
          w: s * 0.20, h: s * 0.26
        });
        if (gravBodies.length > 14) gravBodies.shift();
      } else if (sharedPremotio.mode === 'decks') {
        sharedPremotio.deckTop = (sharedPremotio.deckTop + 1) % POSTER_CARDS.length;
      }
    });
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      ptrX = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptrY = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!drag) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      sharedPremotio.spin += dx * 0.012;
      sharedPremotio.spinVel = dx * 0.08;
    });
    const endDrag = () => { drag = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    container.querySelector('.pm-modes').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('[data-pm]');
      if (!b) return;
      sharedPremotio.mode = b.dataset.pm;
      if (sharedPremotio.mode === 'gravity') resetGravity(canvas.width, canvas.height);
      syncUI();
    });

    function drawPoster(x, y, w, h, rot, skewX, scaleX, alpha, cardIdx) {
      const pc = POSTER_CARDS[cardIdx % POSTER_CARDS.length];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.transform(scaleX, skewX, 0, 1, 0, 0);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      // Crisp card shadow & frame
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = Math.max(6, w * 0.16);
      ctx.shadowOffsetY = Math.max(3, h * 0.05);

      const rad = Math.max(3, w * 0.06);
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, rad);
      ctx.fillStyle = pc.bg;
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Clip inside card for editorial photo + typography
      ctx.clip();
      const im = loadedImgs[pc.img];
      if (im && im.complete && im.naturalWidth > 0) {
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha)) * 0.72;
        ctx.drawImage(im, -w / 2, -h * 0.22, w, h * 0.72);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      }
      ctx.fillStyle = pc.fg;
      ctx.font = '700 ' + Math.max(7, Math.round(w * 0.13)) + 'px ui-monospace, monospace';
      ctx.fillText(pc.tag, -w * 0.42, -h * 0.31);
      ctx.font = '700 ' + Math.max(7, Math.round(w * 0.12)) + 'px -apple-system, sans-serif';
      ctx.fillText(pc.title, -w * 0.42, h * 0.41);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    function stepGravity(dt, W, H) {
      const floorY = H - 38;
      for (const b of gravBodies) {
        b.vy += 620 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        if (b.y + b.h * 0.5 > floorY) {
          b.y = floorY - b.h * 0.5;
          b.vy = -Math.abs(b.vy) * 0.48;
          b.vx *= 0.82;
          b.vrot *= 0.75;
        }
        if (b.x - b.w * 0.5 < 16) { b.x = 16 + b.w * 0.5; b.vx = Math.abs(b.vx) * 0.6; }
        if (b.x + b.w * 0.5 > W - 16) { b.x = W - 16 - b.w * 0.5; b.vx = -Math.abs(b.vx) * 0.6; }
      }
      // Simple pairwise soft repulsion so cards stack organically
      for (let i = 0; i < gravBodies.length; i++) {
        for (let j = i + 1; j < gravBodies.length; j++) {
          const a = gravBodies[i], b = gravBodies[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const minD = (a.w + b.w) * 0.44;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < minD) {
            const push = (minD - dist) * 0.45;
            const nx = dx / dist, ny = dy / dist;
            a.x -= nx * push; a.y -= ny * push;
            b.x += nx * push; b.y += ny * push;
          }
        }
      }
    }

    function render(dt, now) {
      const W = canvas.width, H = canvas.height;
      const cx = W * 0.5, cy = H * 0.46;
      const unit = Math.min(W, H);
      ctx.clearRect(0, 0, W, H);

      // Subtle Premotio dark studio backdrop
      const bg = ctx.createRadialGradient(cx, cy, unit * 0.05, cx, cy, unit * 0.85);
      bg.addColorStop(0, '#17191e');
      bg.addColorStop(1, '#090a0d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (!drag) {
        sharedPremotio.spinVel += (0.55 - sharedPremotio.spinVel) * Math.min(1, dt * 2.5);
        sharedPremotio.spin += sharedPremotio.spinVel * dt;
      }
      const sp = sharedPremotio.spin;
      const m = sharedPremotio.mode;
      const drawList = [];

      if (m === 'carousel') {
        // 12 radial rolodex blades spinning around central vertical spine (matching step_96_shot_2!)
        const N = 12;
        const cw = unit * 0.25, ch = unit * 0.34;
        for (let i = 0; i < N; i++) {
          const a = sp + (i / N) * Math.PI * 2;
          const z = Math.cos(a);
          const x = cx + Math.sin(a) * unit * 0.27;
          const y = cy + z * unit * 0.05;
          const scale = 0.68 + (z + 1) * 0.22;
          const sx = Math.max(0.14, Math.abs(Math.cos(a * 0.95)));
          drawList.push({ z, fn: () => drawPoster(x, y, cw * scale, ch * scale, Math.sin(a) * 0.14, Math.sin(a) * 0.24, sx, 0.35 + (z + 1) * 0.35, i) });
        }
      } else if (m === 'rings') {
        // Double concentric radial flower ring (matching step_72_shot_2!)
        const N = 10;
        const rx = W * 0.32, ry = H * 0.27;
        for (let i = 0; i < N; i++) {
          const a = sp * 0.7 + (i / N) * Math.PI * 2;
          const x = cx + Math.cos(a) * rx;
          const y = cy + Math.sin(a) * ry;
          const z = Math.sin(a);
          const s = 0.72 + (z + 1) * 0.22;
          drawList.push({ z, fn: () => drawPoster(x, y, unit * 0.20 * s, unit * 0.27 * s, a + Math.PI * 0.5, 0, 1, 0.45 + (z + 1) * 0.3, i) });
        }
      } else if (m === 'trails') {
        // Cascading overlapping 3D circular path ribbon (Trail 02)
        const N = 12;
        for (let i = 0; i < N; i++) {
          const t = ((sp * 0.32 + i / N) % 1 + 1) % 1;
          const a = t * Math.PI * 2;
          const x = cx + Math.cos(a) * W * 0.31;
          const y = cy + Math.sin(a) * H * 0.22;
          const z = Math.sin(a);
          const s = 0.45 + (z + 1) * 0.42;
          drawList.push({ z, fn: () => drawPoster(x, y, unit * 0.22 * s, unit * 0.29 * s, Math.cos(a) * 0.25, 0, 1, 0.28 + (z + 1) * 0.38, i) });
        }
      } else if (m === 'fields') {
        // 3D depth-space parallax cluster
        const N = 12;
        for (let i = 0; i < N; i++) {
          const seed = i * 2.39996;
          const z = ((i / N + sp * 0.08) % 1 + 1) % 1; // 0 far -> 1 near
          const spread = 0.24 + z * 0.42;
          const x = cx + Math.cos(seed) * W * spread - ptrX * z * 34;
          const y = cy + Math.sin(seed * 1.3) * H * spread * 0.75 - ptrY * z * 22;
          const s = 0.35 + z * 0.85;
          drawList.push({ z, fn: () => drawPoster(x, y, unit * 0.19 * s, unit * 0.25 * s, Math.sin(seed) * 0.12, 0, 1, Math.sin(z * Math.PI), i) });
        }
      } else if (m === 'decks') {
        // Overlapping 3D magazine shuffle deck
        const N = 7;
        for (let i = 0; i < N; i++) {
          const ci = (sharedPremotio.deckTop + i) % POSTER_CARDS.length;
          const off = i - (N - 1) / 2;
          const breathe = Math.sin(now * 0.002 + i * 0.4) * 5;
          const x = cx + off * unit * 0.085 + ptrX * off * 8;
          const y = cy + Math.abs(off) * unit * 0.02 + breathe;
          const z = -Math.abs(off);
          const s = 1 - Math.abs(off) * 0.07;
          drawList.push({ z, fn: () => drawPoster(x, y, unit * 0.28 * s, unit * 0.38 * s, off * 0.095, 0, 1, 1 - Math.abs(off) * 0.1, ci) });
        }
      } else if (m === 'rolls') {
        // Vertical bent filmstrip roll (3 scrolling columns)
        for (let col = -1; col <= 1; col++) {
          const dir = col === 0 ? 1 : -0.8;
          for (let row = 0; row < 5; row++) {
            const t = ((row / 5 + sp * 0.12 * dir) % 1 + 1) % 1;
            const y = (t - 0.1) * (H * 1.2);
            const curve = Math.sin(t * Math.PI);
            const x = cx + col * unit * 0.33;
            const s = 0.75 + curve * 0.28;
            drawList.push({ z: curve, fn: () => drawPoster(x, y, unit * 0.24 * s, unit * 0.24 * s, 0, 0, 1, 0.35 + curve * 0.65, row + (col + 1) * 3) });
          }
        }
      } else if (m === 'gravity') {
        stepGravity(dt, W, H);
        for (let i = 0; i < gravBodies.length; i++) {
          const b = gravBodies[i];
          drawList.push({ z: i, fn: () => drawPoster(b.x, b.y, b.w, b.h, b.rot, 0, 1, 1, b.ci) });
        }
      }

      drawList.sort((a, b) => a.z - b.z);
      for (const item of drawList) item.fn();
    }

    let visible = true;
    const io = observeVis(container, v => { visible = v; });
    let lastT = performance.now(), rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (visible) render(dt, now);
      rafId = requestAnimationFrame(loop);
    }
    render(0.016, performance.now());
    rafId = requestAnimationFrame(loop);

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
      }
    };
  }

  // =========================================================================
  // 2. DOTFORGE REAL-TIME BAYER DITHER SHADER (Metaballs / Swirl / Wave / Tunnel)
  // =========================================================================
  const DF_EFFECTS = [
    ['metaballs', 'Metaballs'],
    ['swirl', 'Swirl'],
    ['wave', 'Wave'],
    ['tunnel', 'Tunnel']
  ];
  const DF_PALETTES = [
    { id: 'sunset', name: 'Sunset', bg: [26, 8, 8], fg: [255, 136, 68], acc: [255, 204, 0] },
    { id: 'cyber', name: 'Cyber', bg: [10, 12, 24], fg: [0, 240, 196], acc: [244, 68, 220] },
    { id: 'print', name: 'Mono', bg: [14, 14, 15], fg: [242, 240, 234], acc: [160, 164, 172] },
    { id: 'blue', name: 'Blueprint', bg: [8, 24, 48], fg: [110, 186, 255], acc: [232, 244, 255] }
  ];

  // Classic 4x4 Bayer ordered dithering threshold matrix (0..15)
  const BAYER4 = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5
  ];

  const sharedDotForge = { effect: 'metaballs', palIdx: 0 };

  function mountDotForge(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-dotforge' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<canvas class="df-canvas" aria-label="DotForge 实时 Bayer 抖动着色器：移动指针吸引融球"></canvas>' +
      '<div class="df-controls">' +
        DF_EFFECTS.map(([id, l]) => '<button type="button" class="rg-pill" data-df="' + id + '">' + l + '</button>').join('') +
        DF_PALETTES.map((p, i) => '<button type="button" class="rg-pill df-pal-btn" data-dfp="' + i + '">' + p.name + '</button>').join('') +
      '</div>';

    const canvas = container.querySelector('.df-canvas');
    const ctx = canvas.getContext('2d');
    const fxBtns = [...container.querySelectorAll('[data-df]')];
    const palBtns = [...container.querySelectorAll('[data-dfp]')];

    // Internal crisp low-res dither buffer (scaled up with pixelated crispness!)
    const BW = 160, BH = 104;
    canvas.width = BW;
    canvas.height = BH;
    const imgData = ctx.createImageData(BW, BH);
    const px = imgData.data;

    function syncUI() {
      fxBtns.forEach(b => b.classList.toggle('on', b.dataset.df === sharedDotForge.effect));
      palBtns.forEach((b, i) => b.classList.toggle('on', i === sharedDotForge.palIdx));
    }
    syncUI();

    let mx = 0.5, my = 0.5, hasPtr = false;
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width;
      my = (e.clientY - r.top) / r.height;
      hasPtr = true;
    });
    canvas.addEventListener('pointerleave', () => { hasPtr = false; });

    container.querySelector('.df-controls').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.df) sharedDotForge.effect = b.dataset.df;
      if (b.dataset.dfp !== undefined) sharedDotForge.palIdx = Number(b.dataset.dfp);
      syncUI();
    });

    function render(now) {
      const t = now * 0.0014;
      const pal = DF_PALETTES[sharedDotForge.palIdx];
      const fx = sharedDotForge.effect;

      // Metaball centers (2 main glowing orbs + pointer interactive orb, matching step_105_shot_1!)
      const b1x = 0.34 + Math.sin(t * 0.9) * 0.14, b1y = 0.54 + Math.cos(t * 1.1) * 0.12;
      const b2x = 0.65 + Math.cos(t * 0.85) * 0.13, b2y = 0.50 + Math.sin(t * 1.05) * 0.14;
      const b3x = hasPtr ? mx : 0.50 + Math.sin(t * 1.35) * 0.18;
      const b3y = hasPtr ? my : 0.44 + Math.cos(t * 0.75) * 0.12;

      const aspect = BW / BH;
      let o = 0;
      for (let y = 0; y < BH; y++) {
        const v = y / BH;
        const by = (y & 3) * 4;
        for (let x = 0; x < BW; x++) {
          const u = x / BW;
          let val = 0;
          if (fx === 'metaballs') {
            const d1 = ((u - b1x) * aspect) ** 2 + (v - b1y) ** 2 + 0.003;
            const d2 = ((u - b2x) * aspect) ** 2 + (v - b2y) ** 2 + 0.003;
            const d3 = ((u - b3x) * aspect) ** 2 + (v - b3y) ** 2 + 0.003;
            const field = 0.028 / d1 + 0.032 / d2 + (hasPtr ? 0.022 : 0.016) / d3;
            val = Math.max(0, Math.min(1, (field - 0.52) * 0.72));
          } else if (fx === 'swirl') {
            const dx = (u - (hasPtr ? mx : 0.5)) * aspect, dy = v - (hasPtr ? my : 0.5);
            const r = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx) + r * 5.2 - t * 1.4;
            val = 0.5 + 0.5 * Math.sin(ang * 3.0) * Math.exp(-r * 1.2);
          } else if (fx === 'wave') {
            const w1 = Math.sin(u * 14 + t * 2.2) * Math.cos(v * 10 - t * 1.5);
            const w2 = Math.sin(Math.hypot((u - mx) * aspect, v - my) * 18 - t * 3.5);
            val = 0.5 + 0.32 * w1 + 0.25 * w2;
          } else {
            const dx = (u - 0.5) * aspect, dy = v - 0.5;
            const r = Math.hypot(dx, dy) + 0.04;
            const a = Math.atan2(dy, dx);
            val = 0.5 + 0.5 * Math.sin(3.5 / r - t * 3.0) * Math.cos(a * 4 + t);
          }

          const thresh = (BAYER4[by + (x & 3)] + 0.5) / 16.0;
          const col = val > thresh + 0.34 ? pal.acc : val > thresh ? pal.fg : pal.bg;
          px[o++] = col[0];
          px[o++] = col[1];
          px[o++] = col[2];
          px[o++] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    let visible = true;
    const io = observeVis(container, v => { visible = v; });
    let rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      if (visible) render(now);
      rafId = requestAnimationFrame(loop);
    }
    render(performance.now());
    rafId = requestAnimationFrame(loop);

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        io.disconnect();
      }
    };
  }

  // =========================================================================
  // 3. ASCII MAGIC HALFTONE & 3D ASCII ART PLAYER (Autumn Pagoda / 3D Torus / Heart)
  // =========================================================================
  const AM_LOOKS = [
    ['dots', 'Halftone'],
    ['ascii', 'ASCII'],
    ['blocks', 'Blocks'],
    ['binary', '01']
  ];
  const AM_SCENES = [
    ['pagoda', '秋枫五重塔'],
    ['torus', '3D 环面'],
    ['heart', '体素心']
  ];

  const sharedAscii = { look: 'dots', scene: 'pagoda' };

  function mountAsciiMagic(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-ascii' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<canvas class="am-canvas" aria-label="ASCII Magic 半调与字符动态画"></canvas>' +
      '<div class="am-controls">' +
        AM_SCENES.map(([id, l]) => '<button type="button" class="rg-pill" data-ams="' + id + '">' + l + '</button>').join('') +
        AM_LOOKS.map(([id, l]) => '<button type="button" class="rg-pill" data-aml="' + id + '">' + l + '</button>').join('') +
      '</div>';

    const canvas = container.querySelector('.am-canvas');
    const ctx = canvas.getContext('2d');
    const scBtns = [...container.querySelectorAll('[data-ams]')];
    const lkBtns = [...container.querySelectorAll('[data-aml]')];

    function syncUI() {
      scBtns.forEach(b => b.classList.toggle('on', b.dataset.ams === sharedAscii.scene));
      lkBtns.forEach(b => b.classList.toggle('on', b.dataset.aml === sharedAscii.look));
    }
    syncUI();

    function resize() {
      const r = container.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const w = Math.max(260, Math.round((r.width || 560) * dpr));
      const h = Math.max(180, Math.round((r.height || 340) * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    container.querySelector('.am-controls').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.ams) sharedAscii.scene = b.dataset.ams;
      if (b.dataset.aml) sharedAscii.look = b.dataset.aml;
      syncUI();
    });

    // Floating autumn maple leaves
    const leaves = Array.from({ length: 16 }, () => ({
      x: Math.random(), y: Math.random(), vx: 0.03 + Math.random() * 0.04, vy: 0.04 + Math.random() * 0.05, ph: Math.random() * 6.28
    }));

    const ASCII_RAMP = ' .:-=+*#%@';
    const BLOCK_RAMP = ' ░▒▓█';

    function samplePagoda(u, v, t) {
      // Sunset warm amber sky -> glowing sun -> dark 5-tier pagoda silhouette -> vermilion arched bridge & water reflections
      let r = 250, g = 186, b = 112, lum = 0.82 - v * 0.45;
      // Glowing sunset orb
      const sunD = Math.hypot((u - 0.30) * 1.6, v - 0.34);
      if (sunD < 0.09) { r = 255; g = 244; b = 225; lum = 1.0; }
      else if (sunD < 0.24) { r = 255; g = 205; b = 135; lum = Math.min(1, lum + 0.22); }

      // Distant autumn hills
      const hill = 0.46 + 0.05 * Math.sin(u * 7.2) + 0.025 * Math.cos(u * 14);
      if (v > hill && v < 0.68) { r = 74; g = 34; b = 46; lum = 0.16; }

      // Iconic 5-tier Japanese Pagoda on right (u ~ 0.72)
      const px = Math.abs(u - 0.72);
      if (v > 0.08 && v < 0.68 && px < 0.15) {
        const tier = (v - 0.10) / 0.11;
        const tierFrac = tier - Math.floor(tier);
        const roofW = 0.045 + Math.floor(tier) * 0.015 + (tierFrac > 0.55 ? 0.055 * (tierFrac - 0.55) * 2.2 : 0);
        if (px < roofW) {
          // Warm pagoda window lantern slits
          if (tierFrac > 0.25 && tierFrac < 0.42 && px < 0.028) { r = 255; g = 212; b = 128; lum = 0.92; }
          else { r = 20; g = 14; b = 18; lum = 0.04; }
        }
      }

      // Arched vermilion bridge over pond (u: 0.12..0.52, v ~ 0.60)
      if (u > 0.12 && u < 0.52) {
        const bt = (u - 0.32) / 0.20;
        const archY = 0.58 + bt * bt * 0.11;
        if (Math.abs(v - archY) < 0.024) { r = 235; g = 112; b = 62; lum = 0.78; }
        // Bridge lanterns
        if ((Math.abs(u - 0.22) < 0.014 || Math.abs(u - 0.32) < 0.014 || Math.abs(u - 0.42) < 0.014) && Math.abs(v - (archY - 0.03)) < 0.018) {
          r = 255; g = 235; b = 165; lum = 1.0;
        }
      }

      // Pond reflections below v = 0.68
      if (v >= 0.68) {
        const wave = Math.sin(v * 60 + t * 4.0) * 0.018;
        const refl = 0.14 + 0.32 * Math.max(0, Math.sin((u + wave) * 18) * 0.5 + 0.5) * (1 - (v - 0.68) * 2.4);
        const bridgeRefl = u > 0.14 && u < 0.50 && Math.abs(v - (0.76 - ((u - 0.32) / 0.20) ** 2 * 0.05)) < 0.03;
        if (bridgeRefl) { r = 224; g = 120; b = 66; lum = 0.55; }
        else { r = 185; g = 104; b = 88; lum = Math.max(0.06, refl); }
      }

      // Drifting maple leaves
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        const lx = (lf.x + t * lf.vx) % 1;
        const ly = (lf.y + t * lf.vy + Math.sin(t * 2 + lf.ph) * 0.03) % 0.92;
        if (Math.abs(u - lx) < 0.015 && Math.abs(v - ly) < 0.018) { r = 248; g = 98; b = 56; lum = 0.94; }
      }
      return [r, g, b, lum];
    }

    function sampleTorus(u, v, t) {
      // Real-time shaded 3D rotating torus projection (matching step_10_shot_16!)
      const x = (u - 0.5) * 2.6, y = (v - 0.5) * 1.8;
      const ca = Math.cos(t * 0.8), sa = Math.sin(t * 0.8);
      const rx = x * ca - y * sa * 0.35;
      const ry = x * sa * 0.35 + y * ca;
      const d = Math.hypot(rx, ry);
      const ring = Math.abs(d - 0.56);
      if (ring > 0.26) return [12, 12, 16, 0.03];
      const nz = Math.sqrt(Math.max(0, 1 - (ring / 0.26) ** 2));
      const ang = Math.atan2(ry, rx);
      const stripe = Math.sin(ang * 6 + t * 2.2) * 0.18;
      const lum = Math.max(0.08, Math.min(1, nz * 0.85 + Math.cos(ang + 0.8) * 0.35 + stripe));
      return [244, Math.round(90 + lum * 145), Math.round(96 + lum * 135), lum];
    }

    function sampleHeart(u, v, t) {
      const pulse = 1.0 + Math.sin(t * 3.8) * 0.08;
      const x = ((u - 0.5) * 2.8) / pulse;
      const y = -((v - 0.48) * 2.5) / pulse;
      const eq = Math.pow(x * x + y * y - 0.62, 3) - x * x * y * y * y * 1.4;
      if (eq > 0) return [10, 10, 14, 0.02];
      const depth = Math.min(1, Math.pow(-eq, 0.28) * 1.15);
      const hi = Math.max(0, 1 - Math.hypot(x + 0.24, y - 0.22) * 1.6);
      const lum = Math.min(1, 0.28 + depth * 0.62 + hi * 0.35);
      return [255, Math.round(58 + lum * 135), Math.round(98 + lum * 120), lum];
    }

    function render(now) {
      const W = canvas.width, H = canvas.height;
      const t = now * 0.001;
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, W, H);

      const cols = isFull ? 82 : 56;
      const cell = W / cols;
      const rows = Math.floor((H - 36) / cell);
      const lk = sharedAscii.look;
      const sc = sharedAscii.scene;

      if (lk !== 'dots') {
        ctx.font = '700 ' + Math.max(7, Math.round(cell * 0.96)) + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
      }

      for (let ry = 0; ry < rows; ry++) {
        const v = (ry + 0.5) / rows;
        const cy = (ry + 0.5) * cell;
        for (let rx = 0; rx < cols; rx++) {
          const u = (rx + 0.5) / cols;
          const [r, g, b, lum] = sc === 'pagoda' ? samplePagoda(u, v, t) : sc === 'torus' ? sampleTorus(u, v, t) : sampleHeart(u, v, t);
          if (lum < 0.055) continue;
          ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
          const cx = (rx + 0.5) * cell;
          if (lk === 'dots') {
            ctx.beginPath();
            ctx.arc(cx, cy, cell * 0.46 * Math.pow(lum, 0.85), 0, Math.PI * 2);
            ctx.fill();
          } else if (lk === 'ascii') {
            const ch = ASCII_RAMP[Math.min(ASCII_RAMP.length - 1, Math.floor(lum * ASCII_RAMP.length))];
            ctx.fillText(ch, cx, cy);
          } else if (lk === 'blocks') {
            const ch = BLOCK_RAMP[Math.min(BLOCK_RAMP.length - 1, Math.floor(lum * BLOCK_RAMP.length))];
            ctx.fillText(ch, cx, cy);
          } else {
            const ch = ((rx + ry + Math.floor(t * 6)) & 1) ? '1' : '0';
            ctx.globalAlpha = 0.25 + lum * 0.75;
            ctx.fillText(ch, cx, cy);
            ctx.globalAlpha = 1;
          }
        }
      }
    }

    let visible = true;
    const io = observeVis(container, v => { visible = v; });
    let rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      if (visible) render(now);
      rafId = requestAnimationFrame(loop);
    }
    render(performance.now());
    rafId = requestAnimationFrame(loop);

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
      }
    };
  }

  // =========================================================================
  // 4. DIALKIT BLOOM STACKED POSTER & LIVE TUNER (dialkit.dev)
  // =========================================================================
  const BLOOM_SEEDS = [
    { name: 'Solar', bg: '#f6d594', ink: '#17120c', hues: ['#ff4d00', '#ffb800', '#0077ff', '#ff2a85', '#15d19b'] },
    { name: 'Acid',  bg: '#d9f99d', ink: '#10180a', hues: ['#10b981', '#06b6d4', '#84cc16', '#facc15', '#14532d'] },
    { name: 'Vapor', bg: '#e0e7ff', ink: '#14132a', hues: ['#3b82f6', '#ec4899', '#06b6d4', '#f97316', '#6366f1'] }
  ];

  const sharedDial = { tilt: 9, layers: 4, spread: 18, seedIdx: 0 };

  function mountDialKit(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-dialkit' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<div class="dk-layout">' +
        '<div class="dk-stage"><div class="dk-stack"></div></div>' +
        '<div class="dk-panel">' +
          '<div class="dk-head"><span>Poster · V1</span><button type="button" class="dk-roll">Roll ✦</button></div>' +
          '<label class="dk-row"><span>Tilt</span><input type="range" data-dk="tilt" min="0" max="24" step="1"><b class="dk-v-tilt"></b></label>' +
          '<label class="dk-row"><span>Layers</span><input type="range" data-dk="layers" min="1" max="5" step="1"><b class="dk-v-layers"></b></label>' +
          '<label class="dk-row"><span>Spread</span><input type="range" data-dk="spread" min="4" max="34" step="1"><b class="dk-v-spread"></b></label>' +
        '</div>' +
      '</div>';

    const stackEl = container.querySelector('.dk-stack');
    const stageEl = container.querySelector('.dk-stage');

    function buildChromaticGrid(hues, salt) {
      let cells = '';
      for (let i = 0; i < 36; i++) {
        const c = hues[(i * 7 + salt * 3 + (i % 5)) % hues.length];
        const op = 0.55 + ((i * 13 + salt) % 5) * 0.1;
        cells += '<i style="background:' + c + ';opacity:' + op.toFixed(2) + '"></i>';
      }
      return cells;
    }

    let ptrX = 0, ptrY = 0;
    function renderStack() {
      const s = BLOOM_SEEDS[sharedDial.seedIdx];
      const n = sharedDial.layers;
      stackEl.innerHTML = '';
      for (let i = n - 1; i >= 0; i--) {
        const card = document.createElement('div');
        card.className = 'dk-poster';
        const ang = -i * (sharedDial.tilt * 0.65) + ptrX * (8 - i * 1.2);
        const tx = -i * (sharedDial.spread * 0.55) + ptrX * (i * 4);
        const ty = i * (sharedDial.spread * 0.25) + ptrY * (i * 3);
        const sc = 1 - i * 0.045;
        card.style.background = i === 0 ? s.bg : s.hues[i % s.hues.length];
        card.style.color = s.ink;
        card.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) rotate(' + ang.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
        card.style.zIndex = String(n - i);
        card.innerHTML =
          '<div class="dk-p-head"><strong>Bloom</strong><span>✳</span></div>' +
          '<div class="dk-p-grid">' + buildChromaticGrid(s.hues, sharedDial.seedIdx + i) + '</div>';
        stackEl.appendChild(card);
      }
      container.querySelector('[data-dk="tilt"]').value = sharedDial.tilt;
      container.querySelector('[data-dk="layers"]').value = sharedDial.layers;
      container.querySelector('[data-dk="spread"]').value = sharedDial.spread;
      container.querySelector('.dk-v-tilt').textContent = sharedDial.tilt + '°';
      container.querySelector('.dk-v-layers').textContent = String(sharedDial.layers);
      container.querySelector('.dk-v-spread').textContent = sharedDial.spread + 'px';
    }
    renderStack();

    stageEl.addEventListener('pointermove', e => {
      const r = stageEl.getBoundingClientRect();
      ptrX = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptrY = ((e.clientY - r.top) / r.height) * 2 - 1;
      renderStack();
    });
    stageEl.addEventListener('pointerleave', () => { ptrX = 0; ptrY = 0; renderStack(); });

    container.querySelector('.dk-panel').addEventListener('click', e => {
      e.stopPropagation();
      if (e.target.closest('.dk-roll')) {
        sharedDial.seedIdx = (sharedDial.seedIdx + 1) % BLOOM_SEEDS.length;
        renderStack();
      }
    });
    container.querySelector('.dk-panel').addEventListener('input', e => {
      e.stopPropagation();
      const k = e.target.dataset.dk;
      if (!k) return;
      sharedDial[k] = Number(e.target.value);
      renderStack();
    });

    return { destroy() {} };
  }

  global.mountPremotio = mountPremotio;
  global.mountDotForge = mountDotForge;
  global.mountAsciiMagic = mountAsciiMagic;
  global.mountDialKit = mountDialKit;
})(window);
