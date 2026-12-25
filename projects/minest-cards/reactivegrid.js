/* ============================================================================
   Reactive Images Grid — Cursor Force-Field Canvas (Replicated from @byfranbeltra)
   Exact 20 x 18 tile matrix on pure #000000 with 3D perspective Z-bulge:
   - p = pow(1 - min(dist / RADIUS, 1), 1.9)
   - scale = 0.18 + p * 1.6  |  opacity = 0.15 + p * 1.0  |  z = p * CURVE_FORCE
   - Back-to-front Z-sorted perspective projection so center tiles bloom forward
   - Pointer hover force-field + drag to pan + wheel to zoom (0.12 smooth lerp)
   - Uses bundled photos + procedurally generated dark editorial cinema tiles
   ============================================================================ */

function mountReactiveGrid(container, options = {}) {
  const isFull = !!options.fullscreen;
  const srcImages = options.images || (typeof images !== 'undefined' ? images : []);

  const root = document.createElement('div');
  root.className = 'rg2-root' + (isFull ? ' rg2-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'rg2-canvas';
  root.appendChild(canvas);

  const hud = document.createElement('div');
  hud.className = 'rg2-hud';
  hud.innerHTML =
    '<div class="rg2-top"><span>Reactive Images Grid</span></div>' +
    '<div class="rg2-bot">' +
      '<button type="button" class="rg2-pill on" data-mode="field">Force Field</button>' +
      '<button type="button" class="rg2-pill" data-mode="wide">Wide Lens</button>' +
      '<button type="button" class="rg2-pill" data-mode="reset">Reset View</button>' +
    '</div>';
  root.appendChild(hud);

  container.innerHTML = '';
  container.appendChild(root);

  // ---- Build rich 16-tile curated dark editorial texture pool (square object-fit: cover) ----
  const tileTextures = [];
  const TSIZE = 128;

  function makeArtTile(idx) {
    const c = document.createElement('canvas');
    c.width = TSIZE; c.height = TSIZE;
    const g = c.getContext('2d');
    const palettes = [
      ['#081826', '#16526b', '#56d1e0'], // teal cinema silhouette
      ['#1a0b2e', '#7c3aed', '#f0abfc'], // neon backlit violet portrait
      ['#18110c', '#7c4a1d', '#f6c373'], // warm tungsten studio
      ['#0a0b0e', '#2f3542', '#f1f5f9'], // monochrome spotlight beam
      ['#0c1e1b', '#1b5e4a', '#6ee7b7'], // emerald mist
      ['#240b15', '#881337', '#fb7185'], // crimson velvet light
      ['#0f172a', '#1d4ed8', '#93c5fd'], // cobalt night architecture
      ['#1c1917', '#57534e', '#e7e5e4']  // architectural stone shadow
    ];
    const p = palettes[idx % palettes.length];
    const bg = g.createLinearGradient(0, 0, TSIZE, TSIZE);
    bg.addColorStop(0, p[0]); bg.addColorStop(0.58, p[1]); bg.addColorStop(1, p[2]);
    g.fillStyle = bg; g.fillRect(0, 0, TSIZE, TSIZE);

    if (idx % 4 === 0) {
      // Backlit glow + dark silhouette portrait
      const rg = g.createRadialGradient(TSIZE * 0.56, TSIZE * 0.44, 6, TSIZE * 0.52, TSIZE * 0.48, TSIZE * 0.56);
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, p[2]); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(0, 0, TSIZE, TSIZE);
      g.fillStyle = 'rgba(10,12,18,.68)';
      g.beginPath(); g.arc(TSIZE * 0.48, TSIZE * 0.36, 18, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(TSIZE * 0.48, TSIZE * 0.92, 34, 46, 0, 0, Math.PI * 2); g.fill();
    } else if (idx % 4 === 1) {
      // Diagonal spotlight cone in dark room
      g.fillStyle = '#06070a'; g.fillRect(0, 0, TSIZE, TSIZE);
      const beam = g.createLinearGradient(TSIZE * 0.85, 0, TSIZE * 0.15, TSIZE);
      beam.addColorStop(0, 'rgba(255,255,255,.95)'); beam.addColorStop(0.6, p[2] + '66'); beam.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = beam;
      g.beginPath(); g.moveTo(TSIZE * 0.78, 0); g.lineTo(TSIZE * 0.92, 0); g.lineTo(TSIZE * 0.42, TSIZE); g.lineTo(TSIZE * 0.12, TSIZE); g.closePath();
      g.fill();
    } else if (idx % 4 === 2) {
      // Architectural light bars
      for (let k = 0; k < 5; k++) {
        g.fillStyle = 'rgba(255,255,255,' + (0.06 + k * 0.05) + ')';
        g.fillRect(12 + k * 21, 14, 10, TSIZE - 28);
      }
      const orb = g.createRadialGradient(TSIZE * 0.68, TSIZE * 0.32, 2, TSIZE * 0.68, TSIZE * 0.32, 36);
      orb.addColorStop(0, '#fff7ed'); orb.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = orb; g.fillRect(0, 0, TSIZE, TSIZE);
    } else {
      // Moody cinema horizon glow
      const glow = g.createRadialGradient(TSIZE * 0.5, TSIZE * 0.68, 4, TSIZE * 0.5, TSIZE * 0.68, 62);
      glow.addColorStop(0, p[2]); glow.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = glow; g.fillRect(0, 0, TSIZE, TSIZE);
      g.fillStyle = 'rgba(6,8,12,.72)';
      g.fillRect(0, TSIZE * 0.68, TSIZE, TSIZE * 0.32);
    }
    return c;
  }

  for (let i = 0; i < 8; i++) tileTextures.push(makeArtTile(i));
  srcImages.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = TSIZE; c.height = TSIZE;
      const g = c.getContext('2d');
      // Exact object-fit: cover crop
      const s = Math.min(img.width, img.height);
      const sx = (img.width - s) * 0.5, sy = (img.height - s) * 0.5;
      g.drawImage(img, sx, sy, s, s, 0, 0, TSIZE, TSIZE);
      // Subtle dark editorial contrast grade
      g.fillStyle = 'rgba(6,10,16,.12)';
      g.fillRect(0, 0, TSIZE, TSIZE);
      tileTextures[8 + i] = c;
    };
    img.src = src;
  });

  // ---- Build exact 20 x 18 tile grid ----
  const COLS = 20, ROWS = 18;
  const SPACING = 1.15; // TILE_SIZE (1) + TILE_GAP (0.15)
  const tiles = [];
  let seed = 91823;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      tiles.push({
        gx: (c - (COLS - 1) * 0.5) * SPACING,
        gy: (r - (ROWS - 1) * 0.5) * SPACING,
        texIdx: Math.floor(rnd() * 16),
        p: 0,
        z: 0,
        scale: 0.18,
        opacity: 0.15
      });
    }
  }

  // Camera & Force Field Parameters
  let camX = 0, camY = 0, camZ = 15.5;
  let targetX = 0, targetY = 0, targetZ = 15.5;
  let radius = 4.6, curveForce = 2.6;
  let mx = 0, my = 0, hovering = false;
  let dragging = false, lx = 0, ly = 0;

  const ctx = canvas.getContext('2d');
  let W = 400, H = 260, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let alive = true, visible = true, raf = 0;
  let t0 = performance.now();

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

  function screenToWorld(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const nx = ((clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((clientY - r.top) / r.height - 0.5) * 2;
    const focal = Math.min(W, H) * 0.92;
    const worldX = camX + (nx * W * 0.5 * camZ) / focal;
    const worldY = camY + (ny * H * 0.5 * camZ) / focal;
    return [worldX, worldY];
  }

  canvas.addEventListener('pointerdown', e => {
    dragging = true; hovering = true;
    lx = e.clientX; ly = e.clientY;
    const [wx, wy] = screenToWorld(e.clientX, e.clientY);
    mx = wx; my = wy;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    hovering = true;
    if (dragging) {
      const dx = (e.clientX - lx) * (camZ / Math.min(W, H)) * 1.1;
      const dy = (e.clientY - ly) * (camZ / Math.min(W, H)) * 1.1;
      targetX = Math.max(-9, Math.min(9, targetX - dx));
      targetY = Math.max(-7, Math.min(7, targetY - dy));
      lx = e.clientX; ly = e.clientY;
    }
    const [wx, wy] = screenToWorld(e.clientX, e.clientY);
    mx = wx; my = wy;
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('pointerleave', () => { dragging = false; hovering = false; });
  canvas.addEventListener('wheel', e => {
    if (!isFull && !hovering) return;
    e.preventDefault();
    targetZ = Math.max(8.5, Math.min(24.0, targetZ + Math.sign(e.deltaY) * 1.35));
  }, { passive: false });

  hud.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    const m = b.dataset.mode;
    if (m === 'reset') {
      targetX = 0; targetY = 0; targetZ = 15.5;
      return;
    }
    hud.querySelectorAll('[data-mode="field"],[data-mode="wide"]').forEach(x => x.classList.toggle('on', x === b));
    if (m === 'wide') { radius = 7.0; curveForce = 3.4; }
    else { radius = 4.6; curveForce = 2.6; }
  });

  // Render list sorted by Z so hovered tiles overlap neighbors cleanly
  const renderOrder = tiles.slice();

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;

    const t = (now - t0) * 0.001;

    // Smooth camera lerp (0.12 matching Franco's Three.js camera.position.lerp)
    camX += (targetX - camX) * 0.12;
    camY += (targetY - camY) * 0.12;
    camZ += (targetZ - camZ) * 0.12;

    // Gentle living figure-8 cursor sweep when idle so the living canvas breathes on load
    if (!hovering) {
      const idleX = Math.sin(t * 0.55) * 4.8;
      const idleY = Math.sin(t * 1.1) * 2.2;
      mx += (idleX - mx) * 0.08;
      my += (idleY - my) * 0.08;
    }

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const focal = Math.min(W, H) * 0.92;
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const dx = tile.gx - mx;
      const dy = tile.gy - my;
      const dist = Math.hypot(dx, dy);
      const targetP = Math.pow(1 - Math.min(dist / radius, 1), 1.9);
      tile.p += (targetP - tile.p) * 0.16;
      tile.scale = 0.18 + tile.p * 1.60;
      tile.opacity = Math.min(1, 0.15 + tile.p * 1.0);
      tile.z = tile.p * curveForce;
    }

    renderOrder.sort((a, b) => a.z - b.z);

    for (let i = 0; i < renderOrder.length; i++) {
      const tile = renderOrder[i];
      const dz = camZ - tile.z;
      if (dz < 1.2) continue;
      const persp = focal / dz;
      const sx = W * 0.5 + (tile.gx - camX) * persp;
      const sy = H * 0.5 + (tile.gy - camY) * persp;
      const sz = tile.scale * persp;
      if (sx + sz < -20 || sx - sz > W + 20 || sy + sz < -20 || sy - sz > H + 20) continue;

      const tex = tileTextures[tile.texIdx % tileTextures.length];
      ctx.globalAlpha = tile.opacity;
      if (tex) {
        ctx.drawImage(tex, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
      }
      if (tile.p > 0.35) {
        ctx.strokeStyle = 'rgba(255,255,255,' + ((tile.p - 0.35) * 0.32).toFixed(2) + ')';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - sz * 0.5, sy - sz * 0.5, sz, sz);
      }
    }
    ctx.globalAlpha = 1;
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
