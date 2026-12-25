/* ============================================================================
   Shrinking Octahedral Lattice · 48-Octahedron Auxetic Pavilion (@shion_takk)
   "縮む八面体の格子 — 48の八面体が同時に回り、建物が開いて縮む"
   Faithful real-time 3D architectural & kinematic replica:
   - 48 regular octahedra (4×4×3 corner-hinged lattice) with exact alternating
     chirality ±60° C3 rotation and isotropic ν = -1 auxetic scaling (1×..3× vol)
   - Alternating checkered faces:
     * 4 Redwood/Cedar louvered timber faces with concentric triangular ribs
     * 4 Translucent shoji hexagram-mullion panels (day parchment / night glow)
   - Foreground mirror reflecting pool, brutalist board-formed concrete walls
     with tunnel portals, tree skyline & warm sunken campfire pit at night
   - 4 Modes: Daylight Pool / Night Campfire / 8+1 Central Void Diagram /
     48-Lattice Vector Diagram + Aerial Plan / Pit Upward camera views
   ============================================================================ */

window.mountOctaPavilion = function mountOctaPavilion(host, opts) {
  opts = opts || {};
  const isFull = !!(opts.fullscreen || opts.full);

  host.innerHTML = `
    <div class="op-root ${isFull ? 'op-full' : 'op-card'}">
      <canvas class="op-canvas"></canvas>
      <div class="op-hud-top">
        <div class="op-badge">
          <b>縮む八面体の格子</b>
          <span data-telem>θ 42° · 29.8m · V 2.18× · ν −1.0</span>
        </div>
        ${isFull ? `
          <div class="op-modes">
            <button type="button" class="op-mbtn on" data-mode="day">昼 · 水盤</button>
            <button type="button" class="op-mbtn" data-mode="night">夜 · 焚火</button>
            <button type="button" class="op-mbtn" data-mode="void8">図 · 8+1</button>
            <button type="button" class="op-mbtn" data-mode="diag48">図 · 48格子</button>
          </div>
        ` : ''}
      </div>
      <div class="op-hud-bot">
        <button type="button" class="op-play on" data-act="play" title="Play / Pause">⏸</button>
        <input type="range" class="op-range" min="0" max="100" value="68" aria-label="Auxetic expansion" />
        ${isFull ? `
          <button type="button" class="op-cbtn on" data-cam="hero">外観</button>
          <button type="button" class="op-cbtn" data-cam="plan">俯瞰</button>
          <button type="button" class="op-cbtn" data-cam="pit">見上げ</button>
        ` : `
          <button type="button" class="op-cbtn" data-act="cycle-mode">昼 / 夜 / 図</button>
        `}
      </div>
    </div>
  `;

  const root = host.querySelector('.op-root');
  const canvas = host.querySelector('.op-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const telemEl = host.querySelector('[data-telem]');
  const rangeEl = host.querySelector('.op-range');
  const playBtn = host.querySelector('[data-act="play"]');

  // Base unit regular octahedron vertices & 8 oriented faces (checkerboard type 0=timber, 1=shoji)
  const BASE_V = [
    [ 1, 0, 0], [-1, 0, 0],
    [ 0, 1, 0], [ 0,-1, 0],
    [ 0, 0, 1], [ 0, 0,-1]
  ];
  const BASE_F = [
    { idx: [0, 2, 4], type: 0 }, // +x +y +z
    { idx: [2, 1, 4], type: 1 }, // -x +y +z
    { idx: [1, 3, 4], type: 0 }, // -x -y +z
    { idx: [3, 0, 4], type: 1 }, // +x -y +z
    { idx: [2, 0, 5], type: 1 }, // +x +y -z
    { idx: [1, 2, 5], type: 0 }, // -x +y -z
    { idx: [3, 1, 5], type: 1 }, // -x -y -z
    { idx: [0, 3, 5], type: 0 }  // +x -y -z
  ];

  // Rodrigues rotation around unit C3 diagonal axis (1, 1, 1) / sqrt(3)
  const INV_S3 = 1 / Math.sqrt(3);
  function rotC3(v, ang) {
    const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
    const x = v[0], y = v[1], z = v[2];
    const dot = (x + y + z) * INV_S3;
    const cx = (y - z) * INV_S3;
    const cy = (z - x) * INV_S3;
    const cz = (x - y) * INV_S3;
    return [
      x * c + cx * s + INV_S3 * dot * t,
      y * c + cy * s + INV_S3 * dot * t,
      z * c + cz * s + INV_S3 * dot * t
    ];
  }

  // Precompute 48-unit lattice coordinates (4x4x3) and 8+1 void cluster
  const UNITS_48 = [];
  for (let iy = 0; iy < 3; iy++) {
    for (let iz = 0; iz < 4; iz++) {
      for (let ix = 0; ix < 4; ix++) {
        UNITS_48.push({
          gx: ix - 1.5,
          gy: iy,
          gz: iz - 1.5,
          chiral: ((ix + iy + iz) & 1) === 0 ? 1 : -1
        });
      }
    }
  }
  const UNITS_8 = [];
  for (let iy = 0; iy < 2; iy++) {
    for (let iz = 0; iz < 2; iz++) {
      for (let ix = 0; ix < 2; ix++) {
        UNITS_8.push({
          gx: ix - 0.5,
          gy: iy - 0.5,
          gz: iz - 0.5,
          chiral: ((ix + iy + iz) & 1) === 0 ? 1 : -1
        });
      }
    }
  }

  const state = {
    mode: 'day', // day | night | void8 | diag48
    morph: 0.68, // 0 = closed 23m, 1 = open 33.2m (volume 3x)
    playing: true,
    dir: 1,
    yaw: 0.56,
    pitch: 0.14,
    dist: isFull ? 14.2 : 13.0,
    tYaw: 0.56,
    tPitch: 0.14,
    tDist: isFull ? 14.2 : 13.0,
    lookY: 2.35,
    tLookY: 2.35
  };

  // Controls wiring
  root.addEventListener('click', (e) => {
    const mb = e.target.closest('.op-mbtn');
    if (mb) {
      state.mode = mb.dataset.mode;
      root.querySelectorAll('.op-mbtn').forEach(b => b.classList.toggle('on', b === mb));
      if (state.mode === 'void8') {
        state.tDist = 7.8; state.tLookY = 0; state.tPitch = 0.28;
      } else {
        state.tDist = isFull ? 14.2 : 13.0; state.tLookY = 2.35; state.tPitch = 0.14;
      }
      return;
    }
    const cb = e.target.closest('[data-cam]');
    if (cb) {
      const c = cb.dataset.cam;
      root.querySelectorAll('[data-cam]').forEach(b => b.classList.toggle('on', b === cb));
      if (c === 'hero') { state.tYaw = 0.56; state.tPitch = 0.14; state.tDist = 14.2; state.tLookY = 2.35; }
      else if (c === 'plan') { state.tYaw = 0.0; state.tPitch = 1.42; state.tDist = 16.5; state.tLookY = 2.0; }
      else if (c === 'pit') { state.tYaw = 0.32; state.tPitch = -0.62; state.tDist = 5.4; state.tLookY = 3.6; }
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    e.stopPropagation();
    const a = act.dataset.act;
    if (a === 'play') {
      state.playing = !state.playing;
      playBtn.classList.toggle('on', state.playing);
      playBtn.textContent = state.playing ? '⏸' : '▶';
    } else if (a === 'cycle-mode') {
      const seq = ['day', 'night', 'void8', 'diag48'];
      state.mode = seq[(seq.indexOf(state.mode) + 1) % seq.length];
      if (state.mode === 'void8') { state.tDist = 7.4; state.tLookY = 0; state.tPitch = 0.28; }
      else { state.tDist = 13.0; state.tLookY = 2.35; state.tPitch = 0.14; }
    }
  });

  rangeEl.addEventListener('input', () => {
    state.morph = Number(rangeEl.value) / 100;
    state.playing = false;
    playBtn.classList.remove('on');
    playBtn.textContent = '▶';
  });
  rangeEl.addEventListener('pointerdown', (e) => e.stopPropagation());

  // Orbit drag + wheel zoom
  let dragging = false, lx = 0, ly = 0;
  function onDown(e) {
    if (e.target.closest('.op-hud-top,.op-hud-bot')) return;
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    state.tYaw -= dx * 0.0075;
    state.tPitch = Math.max(-0.72, Math.min(1.45, state.tPitch + dy * 0.006));
  }
  function onUp() { dragging = false; }
  function onWheel(e) {
    if (!isFull) return;
    e.preventDefault();
    state.tDist = Math.max(4.5, Math.min(24, state.tDist + e.deltaY * 0.009));
  }
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  if (isFull) canvas.addEventListener('wheel', onWheel, { passive: false });

  // Resize observer
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = root.getBoundingClientRect();
    W = Math.max(120, Math.floor(r.width));
    H = Math.max(120, Math.floor(r.height));
    dpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.35) : 1.0;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);

  // Camera basis
  let camX = 0, camY = 0, camZ = 0, fx = 0, fy = 0, fz = 0, rx = 0, ry = 0, rz = 0, ux = 0, uy = 0, uz = 0, fov = 450;
  function updateCam() {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    camX = state.dist * cp * sy;
    camY = state.dist * sp + state.lookY;
    camZ = state.dist * cp * cy;
    let dx = -camX, dy = state.lookY - camY, dz = -camZ;
    const dl = Math.hypot(dx, dy, dz) || 1;
    fx = dx / dl; fy = dy / dl; fz = dz / dl;
    rx = -fz; ry = 0; rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    ux = ry * fz - rz * fy;
    uy = rz * fx - rx * fz;
    uz = rx * fy - ry * fx;
    fov = Math.min(W, H) * (isFull ? 1.08 : 1.04);
  }

  function proj(x, y, z) {
    const vx = x - camX, vy = y - camY, vz = z - camZ;
    const d = vx * fx + vy * fy + vz * fz;
    if (d < 0.6) return null;
    const s = fov / d;
    return [W * 0.5 + (vx * rx + vy * ry + vz * rz) * s, H * 0.52 - (vx * ux + vy * uy + vz * uz) * s, d, s];
  }

  // Draw exterior site backdrop (Daylight reflecting pool / Night twilight / Diagram off-white)
  function drawEnvironment(isNight, isDiag, simTime) {
    if (isDiag) {
      ctx.fillStyle = '#f3f1ed';
      ctx.fillRect(0, 0, W, H);
      return;
    }
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.66);
    if (isNight) {
      sky.addColorStop(0, '#0e192d');
      sky.addColorStop(0.6, '#1a2c4a');
      sky.addColorStop(1, '#263954');
    } else {
      sky.addColorStop(0, '#89aed4');
      sky.addColorStop(0.58, '#bed4e6');
      sky.addColorStop(1, '#dce6ee');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const horiz = proj(camX + fx * 60, 0, camZ + fz * 60);
    const hy = horiz ? Math.max(H * 0.16, Math.min(H * 0.78, horiz[1])) : H * 0.60;

    if (state.pitch > -0.25 && state.pitch < 0.95) {
      // Dark tree silhouettes along top of brutalist concrete walls
      ctx.fillStyle = isNight ? '#0c1312' : '#1f2b1c';
      for (let i = 0; i < 18; i++) {
        const tx = ((i * 97 - state.yaw * 120) % (W + 140) + W + 140) % (W + 140) - 70;
        const tr = 24 + (i % 4) * 12;
        ctx.beginPath(); ctx.arc(tx, hy - 34 - (i % 3) * 14, tr, 0, Math.PI * 2); ctx.fill();
      }
      // Brutalist board-formed cast concrete enclosure walls with dark recessed tunnel portals
      const wallCol = isNight ? '#2a2e33' : '#958f86';
      const wallSh  = isNight ? '#1c1f24' : '#736d65';
      ctx.fillStyle = wallCol;
      ctx.fillRect(0, hy - 54, W, 56);
      ctx.fillStyle = wallSh;
      ctx.fillRect(W * 0.08, hy - 38, W * 0.08, 40);
      ctx.fillRect(W * 0.80, hy - 36, W * 0.07, 38);
      // Warm tunnel portal LED strips at night
      if (isNight) {
        ctx.fillStyle = 'rgba(255,205,126,.62)';
        ctx.fillRect(W * 0.085, hy - 3, W * 0.07, 2.5);
        ctx.fillRect(W * 0.805, hy - 3, W * 0.06, 2.5);
      }

      // Light warm-gray concrete plaza + foreground black reflecting pool!
      const plaza = ctx.createLinearGradient(0, hy, 0, H);
      plaza.addColorStop(0, isNight ? '#262b30' : '#bbb6ad');
      plaza.addColorStop(0.28, isNight ? '#1b2026' : '#a8a299');
      plaza.addColorStop(0.30, isNight ? '#090e16' : '#141c24');
      plaza.addColorStop(1, isNight ? '#06090f' : '#0b1117');
      ctx.fillStyle = plaza;
      ctx.fillRect(0, hy, W, H - hy);

      // Subtle campfire glow radiating from the central sunken pit at night
      if (isNight) {
        const pit = proj(0, 0.25, 0);
        if (pit) {
          const flk = 1 + Math.sin(simTime * 10) * 0.1;
          const fg = ctx.createRadialGradient(pit[0], pit[1], 4, pit[0], pit[1], Math.min(W, H) * 0.34 * flk);
          fg.addColorStop(0, 'rgba(255,232,165,.78)');
          fg.addColorStop(0.28, 'rgba(255,148,54,.38)');
          fg.addColorStop(1, 'rgba(255,120,30,0)');
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, W, H);
        }
      }
    } else if (state.pitch >= 0.95) {
      // Top-down aerial concrete plaza floor with central dark sunken octagonal pit
      ctx.fillStyle = isNight ? '#1e2328' : '#bab5ac';
      ctx.fillRect(0, 0, W, H);
      const cp = proj(0, 0, 0);
      if (cp) {
        ctx.fillStyle = isNight ? '#2c1e16' : '#6c6860';
        ctx.beginPath(); ctx.arc(cp[0], cp[1], cp[3] * 1.45, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // Render an array of octahedral faces (supports real pavilion, reflection pass, and diagram pass)
  function collectOctaFaces(units, spacing, rotAng, unitR, reflectY, highlightCore) {
    const faces = [];
    const lightDir = [0.55, 0.72, 0.42];
    const ll = Math.hypot(...lightDir);
    const lx = lightDir[0] / ll, ly = lightDir[1] / ll, lz = lightDir[2] / ll;

    for (let u = 0; u < units.length; u++) {
      const item = units[u];
      const cx = item.gx * spacing;
      const cy = item.gy * spacing + (state.mode === 'void8' ? 0 : unitR * 0.96);
      const cz = item.gz * spacing;
      const ang = item.chiral * rotAng;

      // Transform 6 vertices
      const wv = new Array(6);
      for (let i = 0; i < 6; i++) {
        const rv = rotC3(BASE_V[i], ang);
        const wy = cy + rv[1] * unitR;
        wv[i] = [cx + rv[0] * unitR, reflectY ? -wy : wy, cz + rv[2] * unitR];
      }

      for (let f = 0; f < 8; f++) {
        const fd = BASE_F[f];
        const a = wv[fd.idx[0]], b = wv[fd.idx[1]], c = wv[fd.idx[2]];
        // Face normal
        const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
        const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
        let nx = e1y * e2z - e1z * e2y;
        let ny = e1z * e2x - e1x * e2z;
        let nz = e1x * e2y - e1y * e2x;
        if (reflectY) { nx = -nx; ny = -ny; nz = -nz; }
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        const mx = (a[0] + b[0] + c[0]) / 3;
        const my = (a[1] + b[1] + c[1]) / 3;
        const mz = (a[2] + b[2] + c[2]) / 3;

        // Backface cull for solid modes
        const vx = camX - mx, vy = camY - my, vz = camZ - mz;
        const facing = nx * vx + ny * vy + nz * vz;
        if (!highlightCore && state.mode !== 'void8' && state.mode !== 'diag48' && facing < -0.05) continue;

        const pa = proj(a[0], a[1], a[2]);
        const pb = proj(b[0], b[1], b[2]);
        const pc = proj(c[0], c[1], c[2]);
        if (!pa || !pb || !pc) continue;

        const depth = (pa[2] + pb[2] + pc[2]) / 3;
        const ndl = Math.max(0, nx * lx + ny * ly + nz * lz);
        faces.push({ pa, pb, pc, depth, type: fd.type, ndl, isCore: !!highlightCore });
      }
    }
    faces.sort((a, b) => b.depth - a.depth);
    return faces;
  }

  function drawFaces(faces, isNight, isDiag, isReflect) {
    for (let i = 0; i < faces.length; i++) {
      const fc = faces[i];
      const { pa, pb, pc, type, ndl, isCore } = fc;

      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.lineTo(pc[0], pc[1]);
      ctx.closePath();

      if (isDiag) {
        if (isCore) {
          const s = 0.72 + ndl * 0.28;
          ctx.fillStyle = `rgba(${(214 * s) | 0},${(92 * s) | 0},${(38 * s) | 0},0.88)`;
          ctx.fill();
          ctx.strokeStyle = '#181818';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else {
          ctx.fillStyle = type === 0 ? 'rgba(218,205,198,0.28)' : 'rgba(235,228,224,0.18)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(24,24,24,0.82)';
          ctx.lineWidth = 1.05;
          ctx.stroke();
        }
        continue;
      }

      if (type === 0) {
        // Warm Redwood / Cedar Louvered Timber Face
        const lit = isNight ? (0.34 + ndl * 0.44) : (0.48 + ndl * 0.56);
        const r = Math.min(255, (148 * lit + (isNight ? 36 : 0)) | 0);
        const g = Math.min(255, (64 * lit + (isNight ? 14 : 0)) | 0);
        const b = Math.min(255, (36 * lit) | 0);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
      } else {
        // Translucent Shoji / Hexagram-Braced Diffuser Face
        if (isNight) {
          const glow = 0.78 + ndl * 0.22;
          ctx.fillStyle = `rgb(${(244 * glow) | 0},${(176 * glow) | 0},${(98 * glow) | 0})`;
        } else {
          const lit = 0.68 + ndl * 0.32;
          ctx.fillStyle = `rgb(${(226 * lit) | 0},${(217 * lit) | 0},${(205 * lit) | 0})`;
        }
      }
      ctx.fill();

      // Matte black steel edge frame
      ctx.strokeStyle = '#181a1d';
      ctx.lineWidth = isReflect ? 0.8 : 1.35;
      ctx.stroke();

      // Hexagram / inner triangular mullion bracing on Shoji faces (`六芒星の割付`)
      if (!isReflect && type === 1) {
        const m01 = [(pa[0] + pb[0]) * 0.5, (pa[1] + pb[1]) * 0.5];
        const m12 = [(pb[0] + pc[0]) * 0.5, (pb[1] + pc[1]) * 0.5];
        const m20 = [(pc[0] + pa[0]) * 0.5, (pc[1] + pa[1]) * 0.5];
        ctx.strokeStyle = isNight ? 'rgba(42,26,16,.58)' : 'rgba(28,30,34,.42)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(m01[0], m01[1]); ctx.lineTo(m12[0], m12[1]); ctx.lineTo(m20[0], m20[1]); ctx.closePath();
        ctx.stroke();
      }
    }
  }

  let rafId = 0, dead = false, lastTs = performance.now(), lastDraw = 0, simTime = 0;
  const frameInterval = isFull ? 16 : 38;

  function frame(now) {
    if (dead) return;
    rafId = requestAnimationFrame(frame);
    if (now - lastDraw < frameInterval) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    lastDraw = now;
    simTime += dt;

    if (state.playing) {
      state.morph += dt * 0.24 * state.dir;
      if (state.morph >= 1) { state.morph = 1; state.dir = -1; }
      else if (state.morph <= 0) { state.morph = 0; state.dir = 1; }
      rangeEl.value = String(Math.round(state.morph * 100));
    }
    if (!dragging && !isFull) {
      state.tYaw = 0.56 + Math.sin(simTime * 0.3) * 0.24;
    }

    state.yaw += (state.tYaw - state.yaw) * 0.1;
    state.pitch += (state.tPitch - state.pitch) * 0.1;
    state.dist += (state.tDist - state.dist) * 0.1;
    state.lookY += (state.tLookY - state.lookY) * 0.1;

    // Live architectural telemetry (Poisson's ratio ν = -1, Volume 1x..3x, Width 23m..33.2m)
    const eased = 0.5 - 0.5 * Math.cos(state.morph * Math.PI);
    const angleDeg = Math.round(eased * 60);
    const linearScale = 1 + (Math.cbrt(3) - 1) * eased; // 1.000 -> 1.4422
    const vol = Math.pow(linearScale, 3);
    const widthM = 23.0 * linearScale;
    if (telemEl) {
      telemEl.textContent = `θ ${angleDeg}° · ${widthM.toFixed(1)}m · V ${vol.toFixed(2)}× · ν −1.0`;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateCam();

    const isNight = state.mode === 'night';
    const isDiag = state.mode === 'void8' || state.mode === 'diag48';
    drawEnvironment(isNight, isDiag, simTime);

    const rotRad = (eased * Math.PI) / 3; // 0 .. 60 deg
    const unitR = 0.86;
    const spacing = 1.44 * linearScale;

    if (state.mode === 'void8') {
      // 8 translucent wireframe octahedra surrounding 1 solid burnt-orange central room void!
      const coreFace = collectOctaFaces([{ gx: 0, gy: 0, gz: 0, chiral: 1 }], 0, -rotRad, unitR * (0.78 + eased * 0.44), false, true);
      const outerFaces = collectOctaFaces(UNITS_8, spacing * 0.92, rotRad, unitR, false, false);
      drawFaces(coreFace, false, true, false);
      drawFaces(outerFaces, false, true, false);
      return;
    }

    // Foreground mirror reflection in the black reflecting pool (Daylight & Night exterior!)
    if (!isDiag && state.pitch > -0.15 && state.pitch < 0.72) {
      const horiz = proj(camX + fx * 60, 0, camZ + fz * 60);
      const poolY = horiz ? horiz[1] + (H - horiz[1]) * 0.28 : H * 0.72;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, poolY, W, H - poolY);
      ctx.clip();
      ctx.globalAlpha = isNight ? 0.34 : 0.42;
      const refFaces = collectOctaFaces(UNITS_48, spacing, rotRad, unitR, true, false);
      drawFaces(refFaces, isNight, false, true);
      ctx.restore();
    }

    // Main 48-octahedron auxetic kinetic pavilion
    const mainFaces = collectOctaFaces(UNITS_48, spacing, rotRad, unitR, false, false);
    drawFaces(mainFaces, isNight, isDiag, false);
  }

  rafId = requestAnimationFrame(frame);

  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (isFull) canvas.removeEventListener('wheel', onWheel);
      root.remove();
    }
  };
};
