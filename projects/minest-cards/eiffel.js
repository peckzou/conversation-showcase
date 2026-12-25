/* ============================================================================
   Eiffel Tower · 73,000 Pieces 3D Construction Timelapse (@PaulHonestly)
   Real-time 3D perspective wrought-iron lattice construction engine:
   - True Gustave Eiffel exponential leg curve: 4 limestone plinths, 4 box-lattice
     legs with dense X-bracing, 4 semicircular decorative filigree arches, 1st & 2nd
     decks, tapered upper shaft, 3rd observation cupola, spire & fluttering tricolor
   - Piece-by-piece drop-in assembly animation (beams fly downward and snap into
     place along the active construction front with live piece counter 0..73,000)
   - Champ de Mars esplanade, tree avenues, Haussmann Paris blocks & sky time-of-day
     progression (Morning Backlit -> Crisp Paris Day -> Golden-Hour Sunset)
   - Drag to orbit 360° · Play/Pause · Timeline Scrubber · 4 Camera Angles
   ============================================================================ */

function mountEiffelTower(container, options = {}) {
  const isFull = !!options.fullscreen;

  const root = document.createElement('div');
  root.className = 'ef-root' + (isFull ? ' ef-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'ef-canvas';
  root.appendChild(canvas);

  const hud = document.createElement('div');
  hud.className = 'ef-hud';
  hud.innerHTML =
    '<div class="ef-top">' +
      '<div class="ef-badge">' +
        '<b class="ef-year">1889 · SUMMIT</b>' +
        '<span class="ef-count">73,000 / 73,000 pieces</span>' +
      '</div>' +
      '<div class="ef-cams">' +
        '<button type="button" class="ef-cbtn on" data-cam="hero">Vista</button>' +
        '<button type="button" class="ef-cbtn" data-cam="aerial">Aerial</button>' +
        '<button type="button" class="ef-cbtn" data-cam="nadir">Under</button>' +
        '<button type="button" class="ef-cbtn" data-cam="summit">Summit</button>' +
      '</div>' +
    '</div>' +
    '<div class="ef-dock">' +
      '<button type="button" class="ef-play on" data-act="play" title="Play / Pause construction">⏸</button>' +
      '<input type="range" class="ef-scrub" min="0" max="1000" value="620" aria-label="Construction progress">' +
      '<button type="button" class="ef-replay" data-act="replay" title="Replay 1887–1889">↺ 1887</button>' +
    '</div>';
  root.appendChild(hud);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');

  // ---- Eiffel Tower Exponential Structural Geometry Generator ----
  // Coordinates: y in [0..324] meters, x/z centered at 0.
  function halfSpan(y) {
    // True curved Eiffel leg outer profile: 62.5m at base -> ~16m at 115m -> ~4.2m at 276m
    const t = Math.max(0, Math.min(1, y / 300));
    return 62.5 * Math.pow(1 - t * 0.88, 2.35) + 3.2;
  }
  function legInnerOffset(y) {
    // Inner chord of each leg merges cleanly into unified shaft above y = 115m
    if (y >= 116) return 0;
    const u = 1 - y / 116;
    return 18.5 * Math.pow(u, 1.38);
  }

  // Build sorted list of 3D iron beam segments: { a:[x,y,z], b:[x,y,z], w, tBuild, kind }
  // kind: 0 = dark wrought iron chord, 1 = X-brace lattice, 2 = filigree arch/deck, 3 = temporary scaffold
  const beams = [];
  function addBeam(ax, ay, az, bx, by, bz, w, tBuild, kind = 0) {
    beams.push({ a: [ax, ay, az], b: [bx, by, bz], w, t: tBuild, kind });
  }

  // 4 corner leg directions: (+1,+1), (-1,+1), (-1,-1), (+1,-1)
  const SIGNS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

  // Stage 1 & Stage 2: 4 curved inclined box-lattice legs (y = 0..115m)
  const legSteps = 18;
  for (let s = 0; s < legSteps; s++) {
    const y0 = (s / legSteps) * 115;
    const y1 = ((s + 1) / legSteps) * 115;
    const h0 = halfSpan(y0), h1 = halfSpan(y1);
    const in0 = legInnerOffset(y0), in1 = legInnerOffset(y1);
    const tB = 0.03 + (s / legSteps) * 0.50;

    for (let li = 0; li < 4; li++) {
      const [sx, sz] = SIGNS[li];
      // Each box leg has 4 corners: outer(h,h), sideA(h,h-in), sideB(h-in,h), inner(h-in,h-in)
      const c0 = [
        [sx * h0, y0, sz * h0],
        [sx * h0, y0, sz * Math.max(2.5, h0 - in0)],
        [sx * Math.max(2.5, h0 - in0), y0, sz * Math.max(2.5, h0 - in0)],
        [sx * Math.max(2.5, h0 - in0), y0, sz * h0]
      ];
      const c1 = [
        [sx * h1, y1, sz * h1],
        [sx * h1, y1, sz * Math.max(2.5, h1 - in1)],
        [sx * Math.max(2.5, h1 - in1), y1, sz * Math.max(2.5, h1 - in1)],
        [sx * Math.max(2.5, h1 - in1), y1, sz * h1]
      ];
      const legJitter = li * 0.008;
      // 4 longitudinal corner chords + horizontal ring + X-bracing on all 4 faces of each leg!
      for (let k = 0; k < 4; k++) {
        const nk = (k + 1) % 4;
        addBeam(c0[k][0], c0[k][1], c0[k][2], c1[k][0], c1[k][1], c1[k][2], 2.1, tB + legJitter, 0);
        addBeam(c1[k][0], c1[k][1], c1[k][2], c1[nk][0], c1[nk][1], c1[nk][2], 1.2, tB + 0.012 + legJitter, 1);
        // X-diagonal truss bracing
        addBeam(c0[k][0], c0[k][1], c0[k][2], c1[nk][0], c1[nk][1], c1[nk][2], 0.9, tB + 0.015 + legJitter, 1);
        addBeam(c0[nk][0], c0[nk][1], c0[nk][2], c1[k][0], c1[k][1], c1[k][2], 0.9, tB + 0.018 + legJitter, 1);
      }
    }
  }

  // Iconic 4 Semicircular Decorative Filigree Arches under 1st Platform (y = 14..54m)
  const archR = halfSpan(55) * 0.88;
  const archSegs = 14;
  for (let face = 0; face < 4; face++) {
    const tArch = 0.28 + face * 0.012;
    for (let i = 0; i < archSegs; i++) {
      const a0 = (i / archSegs) * Math.PI;
      const a1 = ((i + 1) / archSegs) * Math.PI;
      const u0 = -Math.cos(a0) * archR, v0 = 14 + Math.sin(a0) * 38;
      const u1 = -Math.cos(a1) * archR, v1 = 14 + Math.sin(a1) * 38;
      const rSpan0 = halfSpan(v0), rSpan1 = halfSpan(v1);
      let p0, p1, q0, q1;
      if (face === 0) { p0 = [u0, v0, rSpan0]; p1 = [u1, v1, rSpan1]; q0 = [u0, Math.min(56, v0 + 6), rSpan0 * 0.96]; q1 = [u1, Math.min(56, v1 + 6), rSpan1 * 0.96]; }
      else if (face === 1) { p0 = [u0, v0, -rSpan0]; p1 = [u1, v1, -rSpan1]; q0 = [u0, Math.min(56, v0 + 6), -rSpan0 * 0.96]; q1 = [u1, Math.min(56, v1 + 6), -rSpan1 * 0.96]; }
      else if (face === 2) { p0 = [rSpan0, v0, u0]; p1 = [rSpan1, v1, u1]; q0 = [rSpan0 * 0.96, Math.min(56, v0 + 6), u0]; q1 = [rSpan1 * 0.96, Math.min(56, v1 + 6), u1]; }
      else { p0 = [-rSpan0, v0, u0]; p1 = [-rSpan1, v1, u1]; q0 = [-rSpan0 * 0.96, Math.min(56, v0 + 6), u0]; q1 = [-rSpan1 * 0.96, Math.min(56, v1 + 6), u1]; }
      addBeam(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], 2.0, tArch + (i / archSegs) * 0.04, 2);
      addBeam(q0[0], q0[1], q0[2], q1[0], q1[1], q1[2], 1.3, tArch + (i / archSegs) * 0.04 + 0.01, 2);
      addBeam(p0[0], p0[1], p0[2], q0[0], q0[1], q0[2], 0.95, tArch + (i / archSegs) * 0.04 + 0.015, 2);
    }
  }

  // 1st Platform (y = 57m) & 2nd Platform (y = 115m) horizontal frieze decks & galleries
  function addDeck(y, wDeck, hDeck, tDeck) {
    const corners = [[wDeck, wDeck], [-wDeck, wDeck], [-wDeck, -wDeck], [wDeck, -wDeck]];
    for (let k = 0; k < 4; k++) {
      const a = corners[k], b = corners[(k + 1) % 4];
      addBeam(a[0], y, a[1], b[0], y, b[1], 3.2, tDeck, 2);
      addBeam(a[0], y + hDeck, a[1], b[0], y + hDeck, b[1], 2.4, tDeck + 0.012, 2);
      // Arcade vertical balusters along platform frieze
      for (let m = 0; m <= 8; m++) {
        const f = m / 8;
        const px = a[0] + (b[0] - a[0]) * f, pz = a[1] + (b[1] - a[1]) * f;
        addBeam(px, y, pz, px, y + hDeck, pz, 1.0, tDeck + 0.008 + f * 0.01, 2);
      }
    }
  }
  addDeck(57, halfSpan(57) + 2.8, 7.5, 0.34);
  addDeck(115, halfSpan(115) + 2.4, 6.2, 0.55);

  // Upper Tapered Shaft (y = 115..276m): unified 4-sided exponential lattice mast!
  const shaftSteps = 22;
  for (let s = 0; s < shaftSteps; s++) {
    const y0 = 115 + (s / shaftSteps) * 161;
    const y1 = 115 + ((s + 1) / shaftSteps) * 161;
    const r0 = halfSpan(y0), r1 = halfSpan(y1);
    const tB = 0.56 + (s / shaftSteps) * 0.34;
    const ring0 = [[r0, r0], [-r0, r0], [-r0, -r0], [r0, -r0]];
    const ring1 = [[r1, r1], [-r1, r1], [-r1, -r1], [r1, -r1]];
    for (let k = 0; k < 4; k++) {
      const nk = (k + 1) % 4;
      addBeam(ring0[k][0], y0, ring0[k][1], ring1[k][0], y1, ring1[k][1], 2.0, tB, 0);
      addBeam(ring1[k][0], y1, ring1[k][1], ring1[nk][0], y1, ring1[nk][1], 1.1, tB + 0.006, 1);
      addBeam(ring0[k][0], y0, ring0[k][1], ring1[nk][0], y1, ring1[nk][1], 0.95, tB + 0.009, 1);
      addBeam(ring0[nk][0], y0, ring0[nk][1], ring1[k][0], y1, ring1[k][1], 0.95, tB + 0.012, 1);
    }
  }

  // 3rd Level Summit Deck (y = 276m), Open-Lattice Domed Cupola (282..300m) & Spire (300..324m)
  addDeck(276, 8.8, 6.5, 0.90);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x0 = Math.cos(a) * 6.5, z0 = Math.sin(a) * 6.5;
    const x1 = Math.cos(a) * 3.2, z1 = Math.sin(a) * 3.2;
    addBeam(x0, 282.5, z0, x1, 294, z1, 1.4, 0.92 + i * 0.004, 2);
    addBeam(x1, 294, z1, 0, 303, 0, 1.3, 0.95 + i * 0.003, 2);
  }
  addBeam(0, 298, 0, 0, 324, 0, 2.2, 0.97, 0);

  // Temporary Stage-1 Construction Scaffolding Towers (visible during 0.05..0.44, dismantled after 1st deck!)
  const scaffolds = [];
  for (let li = 0; li < 4; li++) {
    const [sx, sz] = SIGNS[li];
    const bx = sx * 42, bz = sz * 42;
    for (let tier = 0; tier < 6; tier++) {
      const y0 = tier * 9, y1 = (tier + 1) * 9;
      scaffolds.push({ a: [bx - 4, y0, bz - 4], b: [bx - 4, y1, bz - 4], y: y0 });
      scaffolds.push({ a: [bx + 4, y0, bz + 4], b: [bx + 4, y1, bz + 4], y: y0 });
      scaffolds.push({ a: [bx - 4, y1, bz - 4], b: [bx + 4, y1, bz + 4], y: y0 });
      scaffolds.push({ a: [bx - 4, y0, bz - 4], b: [bx + 4, y1, bz + 4], y: y0 });
    }
  }

  // ---- Interactive Camera & Timeline State ----
  const CAMS = {
    hero:   { yaw: 0.42, pitch: 0.08, dist: 455, lookY: 142 },
    aerial: { yaw: 0.68, pitch: 0.44, dist: 380, lookY: 96 },
    nadir:  { yaw: 0.78, pitch: -0.92, dist: 92, lookY: 135 },
    summit: { yaw: 0.32, pitch: 0.14, dist: 128, lookY: 288 }
  };

  let camYaw = CAMS.hero.yaw, camPitch = CAMS.hero.pitch, camDist = CAMS.hero.dist, lookY = CAMS.hero.lookY;
  let tYaw = camYaw, tPitch = camPitch, tDist = camDist, tLookY = lookY;
  let progress = 0.62; // Start partway through impressive mid-build so first impression shows active assembly!
  let playing = true;
  let dragging = false, lx = 0, ly = 0;

  const yearEl = hud.querySelector('.ef-year');
  const countEl = hud.querySelector('.ef-count');
  const playBtn = hud.querySelector('.ef-play');
  const scrub = hud.querySelector('.ef-scrub');

  hud.addEventListener('click', e => {
    e.stopPropagation();
    const cb = e.target.closest('.ef-cbtn');
    if (cb) {
      const c = CAMS[cb.dataset.cam];
      if (!c) return;
      tYaw = c.yaw; tPitch = c.pitch; tDist = c.dist; tLookY = c.lookY;
      hud.querySelectorAll('.ef-cbtn').forEach(b => b.classList.toggle('on', b === cb));
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'play') {
      playing = !playing;
      playBtn.classList.toggle('on', playing);
      playBtn.textContent = playing ? '⏸' : '▶';
    } else if (act.dataset.act === 'replay') {
      progress = 0.01;
      playing = true;
      playBtn.classList.add('on');
      playBtn.textContent = '⏸';
    }
  });
  scrub.addEventListener('input', e => {
    e.stopPropagation();
    progress = Number(scrub.value) / 1000;
    playing = false;
    playBtn.classList.remove('on');
    playBtn.textContent = '▶';
  });
  scrub.addEventListener('pointerdown', e => e.stopPropagation());

  canvas.addEventListener('pointerdown', e => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    tYaw += (e.clientX - lx) * 0.008;
    tPitch = Math.max(-1.05, Math.min(0.85, tPitch + (e.clientY - ly) * 0.006));
    lx = e.clientX; ly = e.clientY;
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  // ---- Sizing & Visibility ----
  let W = 400, H = 260, dpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.35) : 1.0;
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

  // ---- 3D Perspective Camera Projection ----
  let camX = 0, camY = 0, camZ = 0;
  let rx = 1, ry = 0, rz = 0, ux = 0, uy = 1, uz = 0, fx = 0, fy = 0, fz = -1, focal = 300;

  function updateCamera() {
    const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
    const cy = Math.cos(camYaw), sy = Math.sin(camYaw);
    camX = sy * cp * camDist;
    camY = Math.max(4, lookY + sp * camDist);
    camZ = cy * cp * camDist;

    let dx = -camX, dy = lookY - camY, dz = -camZ;
    const dl = Math.hypot(dx, dy, dz) || 1;
    fx = dx / dl; fy = dy / dl; fz = dz / dl;
    // right = normalize(cross(forward, up(0,1,0)))
    rx = -fz; ry = 0; rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    // camUp = cross(right, forward)
    ux = ry * fz - rz * fy;
    uy = rz * fx - rx * fz;
    uz = rx * fy - ry * fx;
    focal = Math.min(W, H) * 0.98;
  }

  function proj(x, y, z) {
    const vx = x - camX, vy = y - camY, vz = z - camZ;
    const depth = vx * fx + vy * fy + vz * fz;
    if (depth < 4) return null;
    const s = focal / depth;
    return [W * 0.5 + (vx * rx + vy * ry + vz * rz) * s, H * 0.5 - (vx * ux + vy * uy + vz * uz) * s, depth, s];
  }

  // ---- Sky, Clouds, Champ de Mars & Haussmann Paris Horizon ----
  function drawAtmosphere(p, t) {
    // Smooth time-of-day shift: 0..0.38 Morning Backlit -> 0.38..0.72 Crisp Paris Day -> 0.72..1.0 Golden Sunset
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (p < 0.38) {
      sky.addColorStop(0, '#99b5cc'); sky.addColorStop(0.55, '#d6c9ba'); sky.addColorStop(1, '#f4dec2');
    } else if (p < 0.72) {
      sky.addColorStop(0, '#8fb4d4'); sky.addColorStop(0.58, '#c8d6e0'); sky.addColorStop(1, '#ded4c8');
    } else {
      sky.addColorStop(0, '#7895b4'); sky.addColorStop(0.50, '#c8a7a6'); sky.addColorStop(1, '#e8be9e');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Radiant low morning / golden sunset sun flare
    const sunX = W * (0.28 + p * 0.44);
    const sunY = H * (p < 0.4 ? 0.62 : (p < 0.72 ? 0.24 : 0.46));
    const sunG = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.max(W, H) * 0.52);
    sunG.addColorStop(0, 'rgba(255,250,235,.78)');
    sunG.addColorStop(0.24, p > 0.72 ? 'rgba(248,190,145,.36)' : 'rgba(253,230,192,.32)');
    sunG.addColorStop(1, 'rgba(255,240,220,0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, W, H);

    // Soft layered cumulus clouds with feathered edges
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 227 + t * 3.5) % (W + 280)) - 140;
      const cy = H * (0.14 + (i % 3) * 0.12);
      const rx = 95 + (i % 3) * 34;
      const ry = 22 + (i % 2) * 10;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const cg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      cg.addColorStop(0, p > 0.7 ? 'rgba(244,202,184,.42)' : 'rgba(255,252,246,.38)');
      cg.addColorStop(0.55, p > 0.7 ? 'rgba(232,184,166,.18)' : 'rgba(255,252,246,.14)');
      cg.addColorStop(1, 'rgba(255,252,246,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Horizon ground plane & Parisian Champ de Mars / Haussmann skyline
    const horiz = proj(camX + fx * 600, 0, camZ + fz * 600);
    const hy = horiz ? Math.max(H * 0.28, Math.min(H * 0.96, horiz[1])) : H * 0.78;
    if (camPitch > -0.45) {
      const gr = ctx.createLinearGradient(0, hy, 0, H);
      gr.addColorStop(0, '#c8bfb2'); gr.addColorStop(0.25, '#8c7e6e'); gr.addColorStop(1, '#4c443a');
      ctx.fillStyle = gr;
      ctx.fillRect(0, hy, W, H - hy);

      // Haussmann limestone cityscape blocks & Invalides dome on horizon
      ctx.fillStyle = p > 0.72 ? '#7b6c64' : '#9c9286';
      for (let i = 0; i < 24; i++) {
        const bx = (i / 24) * W;
        const bh = 8 + ((i * 37) % 14);
        ctx.fillRect(bx, hy - bh, W / 22, bh + 2);
      }
      // Manicured dark olive Champ de Mars tree avenues
      ctx.fillStyle = '#2d3924';
      ctx.fillRect(0, hy + 2, W, 14);
      // Central pale gravel promenade leading into the tower
      ctx.fillStyle = 'rgba(210,196,176,.55)';
      ctx.beginPath();
      ctx.moveTo(W * 0.44, hy + 2); ctx.lineTo(W * 0.56, hy + 2);
      ctx.lineTo(W * 0.72, H); ctx.lineTo(W * 0.28, H);
      ctx.closePath(); ctx.fill();
    }
  }

  let lastT = performance.now(), lastDraw = 0;

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!isFull && !dragging && now - lastDraw < 34) return;
    lastDraw = now;

    const dt = Math.min(0.05, (now - lastT) * 0.001);
    lastT = now;
    const t = now * 0.001;

    if (playing) {
      progress += dt * 0.048;
      if (progress > 1.16) progress = 0.01; // brief pause at 100% sunset reveal before replaying 1887!
      scrub.value = String(Math.min(1000, Math.round(progress * 1000)));
    }
    const pClamped = Math.min(1, Math.max(0, progress));

    // Gentle ambient turntable orbit when not dragging
    if (!dragging) tYaw += dt * 0.14;
    camYaw += (tYaw - camYaw) * 0.08;
    camPitch += (tPitch - camPitch) * 0.08;
    camDist += (tDist - camDist) * 0.08;
    lookY += (tLookY - lookY) * 0.08;

    // Update live historical year & 73,000-piece counter
    const pieces = Math.round(pClamped * 73000);
    if (countEl) countEl.textContent = pieces.toLocaleString() + ' / 73,000 pieces';
    if (yearEl) {
      yearEl.textContent = pClamped < 0.22 ? '1887 · FOUNDATION'
        : pClamped < 0.48 ? '1888 · 1ST ARCHES'
        : pClamped < 0.72 ? '1888 · 2ND DECK'
        : pClamped < 0.94 ? '1889 · UPPER SHAFT'
        : '1889 · SUMMIT COMPLETE';
    }

    updateCamera();
    drawAtmosphere(pClamped, t);

    // 1. 4 Battered Limestone Foundation Plinths (culées)
    for (const [sx, sz] of SIGNS) {
      const pBase = proj(sx * 52, 3, sz * 52);
      if (!pBase) continue;
      const pw = Math.max(6, 22 * pBase[3]), ph = Math.max(4, 11 * pBase[3]);
      ctx.fillStyle = '#c8bca9';
      ctx.beginPath();
      ctx.moveTo(pBase[0] - pw, pBase[1] + ph * 0.5);
      ctx.lineTo(pBase[0] + pw, pBase[1] + ph * 0.5);
      ctx.lineTo(pBase[0] + pw * 0.72, pBase[1] - ph * 0.6);
      ctx.lineTo(pBase[0] - pw * 0.72, pBase[1] - ph * 0.6);
      ctx.closePath(); ctx.fill();
    }

    // 2. Temporary Stage-1 Construction Scaffolding (visible during 0.04..0.44)
    if (pClamped > 0.04 && pClamped < 0.46) {
      const scAlpha = pClamped < 0.36 ? 0.55 : Math.max(0, (0.46 - pClamped) * 5.5);
      ctx.strokeStyle = 'rgba(130,104,80,' + scAlpha.toFixed(2) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const sc of scaffolds) {
        if (sc.y > pClamped * 180) continue;
        const p0 = proj(sc.a[0], sc.a[1], sc.a[2]);
        const p1 = proj(sc.b[0], sc.b[1], sc.b[2]);
        if (p0 && p1) { ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); }
      }
      ctx.stroke();
    }

    // 3. Piece-by-Piece 3D Wrought-Iron Lattice Assembly!
    const ironDark = pClamped > 0.72 ? '#34221a' : '#3d2a20';
    const ironMid  = pClamped > 0.72 ? '#6e4c38' : '#5e4335';
    const ironGold = pClamped > 0.72 ? '#d6a472' : '#b28860';

    ctx.lineCap = 'round';
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i];
      const delta = pClamped - b.t;
      if (delta < -0.055) continue; // not yet delivered

      // Pieces right at the active construction front fly downward & snap into place!
      let liftY = 0, alpha = 1;
      if (delta < 0) {
        const u = Math.max(0, Math.min(1, 1 + delta / 0.055)); // 0 -> 1 arriving
        const ease = Math.pow(1 - u, 3);
        liftY = ease * 48;
        alpha = Math.min(1, u * 1.4);
      }

      const p0 = proj(b.a[0], b.a[1] + liftY, b.a[2]);
      const p1 = proj(b.b[0], b.b[1] + liftY, b.b[2]);
      if (!p0 || !p1) continue;

      const avgScale = (p0[3] + p1[3]) * 0.5;
      ctx.lineWidth = Math.max(0.7, b.w * avgScale * 1.05);
      ctx.globalAlpha = alpha;
      // Golden highlight on freshly snapping pieces & sunlit structural chords!
      ctx.strokeStyle = delta < 0.01 ? ironGold : (b.kind === 0 ? ironDark : (b.kind === 2 ? ironMid : '#4f382c'));
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 4. Fluttering French Tricolor Flag at Apex (y = 324m, once progress >= 0.97)
    if (pClamped >= 0.96) {
      const topP = proj(0, 323, 0);
      if (topP) {
        const fw = Math.max(10, 14 * topP[3]), fh = Math.max(6, 9 * topP[3]);
        const wave = Math.sin(t * 7) * 2.2;
        const stripes = ['#1d4ed8', '#ffffff', '#dc2626'];
        stripes.forEach((col, si) => {
          ctx.fillStyle = col;
          ctx.fillRect(topP[0] + si * (fw / 3), topP[1] - fh + wave * (si * 0.35), fw / 3 + 0.6, fh);
        });
      }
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
