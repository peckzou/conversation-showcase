/* ============================================================================
   Particles4All · Unified Fluid & Rigid Body Simulation (@dextune / matsuoka-601)
   Ported to Minest Plugin Center for universal 60fps desktop & mobile playback:
   - Bright cloudy quarry skybox, distant wooded hills & infinite perspective
     checkerboard grid floor with distance haze
   - 3D wireframe container tank with live sliding +X wall (`box size` slider)
     that compresses and launches sloshing waves in real time
   - Coupled shallow-water wave + splash particle solver with Beer-Lambert
     cobalt-to-cyan SSFR optical rendering (and Particles debug view!)
   - Buoyant rigid bodies in exact matsuoka-601 palette:
     * Mint-green Spheres (#99e0a8)
     * Coral-pink Toruses (#f5999e)
     * Powder-blue Cubes (#8cb8f2)
   - Interactive `Pour water` diagonal hose jet with live budget readout,
     pointer hover wave impulse, `small / medium / large` presets, and
     frosted light-glass monospace HUD (`rgba(238,243,250,.48)`).
   ============================================================================ */

window.mountParticles4All = function mountParticles4All(host, opts) {
  opts = opts || {};
  const isFull = !!(opts.fullscreen || opts.full);

  const PRESETS = {
    small:  { maxBoxX: 1.5, baseBudget: 30000,  bodyCount: 3, initScale: 1.0 },
    medium: { maxBoxX: 2.0, baseBudget: 100000, bodyCount: 6, initScale: 1.0 },
    large:  { maxBoxX: 3.0, baseBudget: 300000, bodyCount: 6, initScale: 1.2 }
  };

  host.innerHTML = `
    <div class="p4-root ${isFull ? 'p4-full' : 'p4-card'}">
      <canvas class="p4-canvas"></canvas>
      ${isFull ? `
        <div class="p4-sliders">
          <label class="p4-srow">
            <span>quality</span>
            <input type="range" data-k="quality" min="0.25" max="1.0" step="0.05" value="1.0" />
            <em data-v="quality">1.00 x</em>
          </label>
          <label class="p4-srow">
            <span>box size</span>
            <input type="range" data-k="boxScale" min="0.50" max="1.35" step="0.02" value="1.20" />
            <em data-v="boxScale">3.60 m</em>
          </label>
        </div>

        <div class="p4-controls">
          <div class="p4-crow">
            <span class="p4-lbl">Scene</span>
            <button type="button" class="p4-btn" data-preset="small">small</button>
            <button type="button" class="p4-btn" data-preset="medium">medium</button>
            <button type="button" class="p4-btn on" data-preset="large">large</button>
          </div>
          <div class="p4-crow">
            <button type="button" class="p4-btn" data-act="reset">Reset</button>
            <button type="button" class="p4-btn" data-act="pour">Pour water</button>
            <button type="button" class="p4-btn" data-act="view">SSFR</button>
            <span class="p4-left" data-left>300,000 of 300,000 left</span>
          </div>
        </div>
      ` : `
        <div class="p4-card-hud">
          <div class="p4-card-pill">Particles4All · PBF</div>
          <button type="button" class="p4-btn p4-card-pour" data-act="pour">Pour water</button>
        </div>
      `}
    </div>
  `;

  const root = host.querySelector('.p4-root');
  const canvas = host.querySelector('.p4-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  // Simulation state
  const NCOL = 46;
  const state = {
    preset: 'large',
    quality: 1.0,
    boxScale: 1.20,
    curBoxScale: 1.20,
    pouring: false,
    viewMode: 'ssfr', // 'ssfr' | 'particles'
    pourLeft: 300000,
    pourMax: 300000,
    waterLevel: 0.42,
    h: new Float32Array(NCOL),
    v: new Float32Array(NCOL),
    bodies: [],
    drops: [],
    hoverX: -1,
    hoverY: -1,
    hoverActive: false
  };

  function resetSim(presetName) {
    const pName = presetName || state.preset;
    state.preset = pName;
    const pr = PRESETS[pName];
    state.boxScale = pr.initScale;
    state.curBoxScale = pr.initScale;
    state.pouring = false;
    state.pourMax = pr.baseBudget;
    state.pourLeft = pr.baseBudget;
    state.waterLevel = 0.44;
    state.drops.length = 0;

    // Classic dam-break wave surging from left wall!
    for (let i = 0; i < NCOL; i++) {
      const u = i / (NCOL - 1);
      state.h[i] = u < 0.36 ? 0.96 - u * 0.45 : 0.14;
      state.v[i] = u < 0.36 ? 0.35 : -0.05;
    }

    // Spawn buoyant rigid bodies (exact mint sphere, coral torus, powder-blue box!)
    const kinds = ['sphere', 'torus', 'box', 'sphere', 'torus', 'box'];
    state.bodies = [];
    for (let i = 0; i < pr.bodyCount; i++) {
      const u = 0.18 + (i / pr.bodyCount) * 0.64;
      state.bodies.push({
        kind: kinds[i % kinds.length],
        u, // normalized tank X [0.08..0.92]
        y: 0.62 + (i % 3) * 0.16,
        z: -0.32 + ((i * 37) % 100) / 100 * 0.64,
        vx: (Math.random() - 0.35) * 0.32,
        vy: 0,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 1.4,
        r: pName === 'small' ? 0.085 : 0.072
      });
    }

    // Spawn initial energetic dam-break crest droplets
    for (let k = 0; k < 48; k++) {
      state.drops.push({
        u: 0.24 + Math.random() * 0.18,
        y: 0.72 + Math.random() * 0.35,
        z: (Math.random() - 0.5) * 0.75,
        vu: 0.28 + Math.random() * 0.48,
        vy: 0.35 + Math.random() * 0.65,
        sz: 2.5 + Math.random() * 4.5,
        life: 0.7 + Math.random() * 0.6
      });
    }

    syncHUD();
  }

  function syncHUD() {
    const pr = PRESETS[state.preset];
    const boxM = (pr.maxBoxX * state.boxScale).toFixed(2) + ' m';
    const bsInp = host.querySelector('input[data-k="boxScale"]');
    const bsEm = host.querySelector('em[data-v="boxScale"]');
    if (bsInp) bsInp.value = String(state.boxScale);
    if (bsEm) bsEm.textContent = boxM;
    const leftEl = host.querySelector('[data-left]');
    if (leftEl) leftEl.textContent = `${state.pourLeft.toLocaleString()} of ${state.pourMax.toLocaleString()} left`;
    const pourBtns = host.querySelectorAll('[data-act="pour"]');
    pourBtns.forEach(b => {
      b.classList.toggle('on', state.pouring);
      b.textContent = state.pouring ? 'Stop pouring' : 'Pour water';
    });
    const viewBtn = host.querySelector('[data-act="view"]');
    if (viewBtn) {
      viewBtn.textContent = state.viewMode === 'ssfr' ? 'SSFR' : 'Particles';
      viewBtn.classList.toggle('on', state.viewMode === 'particles');
    }
    host.querySelectorAll('[data-preset]').forEach(b => {
      b.classList.toggle('on', b.dataset.preset === state.preset);
    });
  }

  root.addEventListener('click', (e) => {
    const pb = e.target.closest('[data-preset]');
    if (pb) {
      e.stopPropagation();
      resetSim(pb.dataset.preset);
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    e.stopPropagation();
    const a = act.dataset.act;
    if (a === 'reset') resetSim(state.preset);
    else if (a === 'pour') {
      state.pouring = !state.pouring;
      syncHUD();
    } else if (a === 'view') {
      state.viewMode = state.viewMode === 'ssfr' ? 'particles' : 'ssfr';
      syncHUD();
    }
  });

  root.addEventListener('input', (e) => {
    const inp = e.target;
    const k = inp.dataset.k;
    if (!k) return;
    const v = parseFloat(inp.value);
    state[k] = v;
    if (k === 'quality') {
      const em = host.querySelector('em[data-v="quality"]');
      if (em) em.textContent = v.toFixed(2) + ' x';
      resize();
    } else if (k === 'boxScale') {
      syncHUD();
    }
  });

  // Pointer hover impulse over water + orbit slight tilt
  const cam = { yaw: 0.16, pitch: 0.25, tYaw: 0.16, tPitch: 0.25 };
  let dragging = false, lx = 0, ly = 0;
  function onDown(e) {
    if (e.target.closest('.p4-sliders,.p4-controls,.p4-card-hud')) return;
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    state.hoverX = (e.clientX - r.left) / Math.max(1, r.width);
    state.hoverY = (e.clientY - r.top) / Math.max(1, r.height);
    state.hoverActive = state.hoverX >= 0 && state.hoverX <= 1 && state.hoverY >= 0 && state.hoverY <= 1;
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    cam.tYaw = Math.max(-0.62, Math.min(0.62, cam.tYaw - dx * 0.006));
    cam.tPitch = Math.max(0.08, Math.min(0.62, cam.tPitch + dy * 0.005));
  }
  function onUp() { dragging = false; }
  function onLeave() { state.hoverActive = false; }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);

  // Resize observer
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = root.getBoundingClientRect();
    W = Math.max(120, Math.floor(r.width));
    H = Math.max(120, Math.floor(r.height));
    const maxDpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.35) * (0.65 + 0.35 * state.quality) : 1.0;
    dpr = Math.max(0.6, maxDpr);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);

  // Simple 3D perspective projector centered on container tank
  let camX = 0, camY = 0, camZ = 0, fx = 0, fy = 0, fz = 0, rx = 0, ry = 0, rz = 0, ux = 0, uy = 0, uz = 0, fov = 420;
  function updateCam() {
    const dist = isFull ? 4.35 : 4.05;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    camX = dist * cp * sy;
    camY = dist * sp + 0.62;
    camZ = dist * cp * cy;
    let dx = -camX, dy = 0.56 - camY, dz = -camZ;
    const dl = Math.hypot(dx, dy, dz) || 1;
    fx = dx / dl; fy = dy / dl; fz = dz / dl;
    rx = -fz; ry = 0; rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    ux = ry * fz - rz * fy;
    uy = rz * fx - rx * fz;
    uz = rx * fy - ry * fx;
    fov = Math.min(W, H) * (isFull ? 1.18 : 1.12);
  }
  function proj(x, y, z) {
    const vx = x - camX, vy = y - camY, vz = z - camZ;
    const d = vx * fx + vy * fy + vz * fz;
    if (d < 0.4) return null;
    const sc = fov / d;
    return [W * 0.5 + (vx * rx + vy * ry + vz * rz) * sc, H * 0.56 - (vx * ux + vy * uy + vz * uz) * sc, d, sc];
  }

  function stepPhysics(dt, simTime) {
    // Smoothly slide container +X wall toward boxScale (injecting compression slosh!)
    const prevScale = state.curBoxScale;
    const diff = state.boxScale - state.curBoxScale;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.85);
    state.curBoxScale += step;
    const wallVel = (state.curBoxScale - prevScale) / Math.max(0.005, dt);

    if (Math.abs(wallVel) > 0.02) {
      // Moving right wall pushes water strongly into a climbing wave!
      for (let i = NCOL - 7; i < NCOL; i++) {
        const w = (i - (NCOL - 8)) / 7;
        state.v[i] -= wallVel * 1.65 * w;
        state.h[i] = Math.min(1.55, state.h[i] - wallVel * dt * 1.15 * w);
      }
      if (wallVel < -0.08 && state.drops.length < 130) {
        state.drops.push({
          u: 0.88, y: state.h[NCOL - 2] + 0.05, z: (Math.random() - 0.5) * 0.7,
          vu: -0.45 - Math.random() * 0.4, vy: 0.55 + Math.random() * 0.55,
          sz: 2.5 + Math.random() * 4, life: 0.9
        });
      }
    }

    // Pour water hose from upper-right injecting fluid volume & droplets
    if (state.pouring && state.pourLeft > 0) {
      const used = Math.min(state.pourLeft, Math.round(dt * state.pourMax * 0.095));
      state.pourLeft -= used;
      state.waterLevel = Math.min(0.86, state.waterLevel + dt * 0.042);
      const impactIdx = Math.floor(NCOL * 0.64);
      state.v[impactIdx] -= 0.48 * dt * 12;
      state.v[impactIdx - 1] += 0.35 * dt * 12;
      state.v[impactIdx + 1] += 0.35 * dt * 12;
      if (state.drops.length < 150) {
        for (let k = 0; k < 2; k++) {
          state.drops.push({
            u: 0.64 + (Math.random() - 0.5) * 0.06,
            y: state.h[impactIdx] + 0.04,
            z: (Math.random() - 0.5) * 0.4,
            vu: (Math.random() - 0.6) * 0.65,
            vy: 0.45 + Math.random() * 0.55,
            sz: 2.2 + Math.random() * 3.8,
            life: 0.75
          });
        }
      }
      if (state.pourLeft <= 0) state.pouring = false;
      const leftEl = host.querySelector('[data-left]');
      if (leftEl) leftEl.textContent = `${state.pourLeft.toLocaleString()} of ${state.pourMax.toLocaleString()} left`;
    }

    // Pointer hover impulse pushing the water surface
    if (state.hoverActive && !dragging && state.hoverY > 0.32 && state.hoverY < 0.86) {
      const hu = Math.max(0.05, Math.min(0.95, (state.hoverX - 0.14) / 0.72));
      const idx = Math.floor(hu * (NCOL - 1));
      state.v[idx] += Math.sin(simTime * 16) * 0.28 + 0.18;
      if (Math.random() < 0.32 && state.drops.length < 140) {
        state.drops.push({
          u: hu, y: state.h[idx] + 0.05, z: (Math.random() - 0.5) * 0.6,
          vu: (Math.random() - 0.5) * 0.7, vy: 0.4 + Math.random() * 0.55,
          sz: 2 + Math.random() * 3.5, life: 0.7
        });
      }
    }

    // Periodic gentle autonomous slosh in card preview mode so waves keep rolling
    if (!isFull && Math.sin(simTime * 1.15) > 0.96) {
      state.v[4] += 0.22;
      state.v[5] += 0.18;
    }

    // 1D Shallow-Water Wave Equation with volume preservation
    const c2 = 42.0;
    const damp = Math.pow(0.58, dt);
    let sumH = 0;
    for (let i = 0; i < NCOL; i++) {
      const hL = i > 0 ? state.h[i - 1] : state.h[0];
      const hR = i < NCOL - 1 ? state.h[i + 1] : state.h[NCOL - 1];
      const lap = (hL + hR - 2 * state.h[i]);
      state.v[i] = (state.v[i] + lap * c2 * dt) * damp;
    }
    for (let i = 0; i < NCOL; i++) {
      state.h[i] = Math.max(0.06, Math.min(1.52, state.h[i] + state.v[i] * dt));
      sumH += state.h[i];
    }
    // Conserve fluid volume when box compresses
    const targetAvg = Math.min(1.15, state.waterLevel * (1.2 / Math.max(0.5, state.curBoxScale)));
    const avg = sumH / NCOL;
    const corr = (targetAvg - avg) * 0.12;
    for (let i = 0; i < NCOL; i++) state.h[i] = Math.max(0.06, state.h[i] + corr);

    // Buoyant rigid bodies coupled to local wave height & slope!
    for (let i = 0; i < state.bodies.length; i++) {
      const b = state.bodies[i];
      const fi = Math.max(0, Math.min(NCOL - 2, Math.floor(b.u * (NCOL - 1))));
      const surfY = state.h[fi];
      const slope = (state.h[Math.min(NCOL - 1, fi + 1)] - state.h[Math.max(0, fi - 1)]) * 0.5;

      // Buoyancy force (density = 0.5 -> floats half-submerged!)
      const submersion = Math.max(0, Math.min(1, (surfY - (b.y - b.r)) / (b.r * 2)));
      const buoyAcc = submersion * 18.5 - 8.2;
      b.vy = (b.vy + buoyAcc * dt) * Math.pow(0.18, dt);
      b.vx = (b.vx - slope * 5.2 * dt + state.v[fi] * 0.25 * dt) * Math.pow(0.45, dt);
      b.u += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += (b.vrot + b.vx * 2.5) * dt;
      b.vrot *= Math.pow(0.6, dt);

      if (b.u < 0.09) { b.u = 0.09; b.vx = Math.abs(b.vx) * 0.65; }
      if (b.u > 0.91) { b.u = 0.91; b.vx = -Math.abs(b.vx) * 0.65; }
      if (b.y < b.r + 0.02) { b.y = b.r + 0.02; b.vy = Math.abs(b.vy) * 0.35; }
    }
    // Pairwise soft separation between bodies
    for (let i = 0; i < state.bodies.length; i++) {
      for (let j = i + 1; j < state.bodies.length; j++) {
        const a = state.bodies[i], b = state.bodies[j];
        const du = b.u - a.u, dy = b.y - a.y;
        const dist = Math.hypot(du * 2.2, dy) || 0.001;
        const minD = (a.r + b.r) * 1.1;
        if (dist < minD) {
          const push = (minD - dist) * 0.35;
          a.u -= (du / dist) * push * 0.3;
          b.u += (du / dist) * push * 0.3;
        }
      }
    }

    // Splash droplets
    for (let i = state.drops.length - 1; i >= 0; i--) {
      const d = state.drops[i];
      d.vy -= 2.9 * dt;
      d.u += d.vu * dt;
      d.y += d.vy * dt;
      d.life -= dt * 0.72;
      if (d.u < 0.02) { d.u = 0.02; d.vu = Math.abs(d.vu) * 0.4; }
      if (d.u > 0.98) { d.u = 0.98; d.vu = -Math.abs(d.vu) * 0.4; }
      const ci = Math.max(0, Math.min(NCOL - 1, Math.floor(d.u * (NCOL - 1))));
      if (d.life <= 0 || d.y < state.h[ci] - 0.04) state.drops.splice(i, 1);
    }
  }

  function drawQuarryBackdrop() {
    const horiz = proj(camX + fx * 50, 0, camZ + fz * 50);
    const hy = horiz ? Math.max(H * 0.16, Math.min(H * 0.62, horiz[1])) : H * 0.34;

    // Bright cloudy Quarry skybox
    const sky = ctx.createLinearGradient(0, 0, 0, hy + 10);
    sky.addColorStop(0, '#8db5dc');
    sky.addColorStop(0.55, '#cad8e4');
    sky.addColorStop(1, '#e6ebee');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, hy + 10);

    // Soft sunlit clouds
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 230 + 60) % (W + 200)) - 100;
      const cy = hy * (0.28 + (i % 3) * 0.22);
      const rx = 120 + (i % 3) * 45;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - rx, cy - rx * 0.4, rx * 2, rx * 0.8);
    }

    // Distant dark olive quarry wooded hills along horizon
    ctx.fillStyle = '#475447';
    ctx.beginPath();
    ctx.moveTo(0, hy + 2);
    for (let x = 0; x <= W; x += 28) {
      const ridge = 14 + Math.sin(x * 0.012) * 10 + Math.cos(x * 0.029) * 6;
      ctx.lineTo(x, hy - ridge);
    }
    ctx.lineTo(W, hy + 4);
    ctx.closePath();
    ctx.fill();

    // Infinite 3D Perspective Checkerboard Grid Floor (exact matsuoka-601 studio floor!)
    const flr = ctx.createLinearGradient(0, hy, 0, H);
    flr.addColorStop(0, '#8d969c');
    flr.addColorStop(0.28, '#6a6f75');
    flr.addColorStop(1, '#4c5056');
    ctx.fillStyle = flr;
    ctx.fillRect(0, hy, W, H - hy);

    ctx.strokeStyle = 'rgba(205,212,220,.30)';
    ctx.lineWidth = 1;
    for (let gx = -8; gx <= 8; gx++) {
      const a = proj(gx * 0.65, 0, -5.5), b = proj(gx * 0.65, 0, 3.5);
      if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    }
    for (let gz = -8; gz <= 5; gz++) {
      const a = proj(-5.2, 0, gz * 0.65), b = proj(5.2, 0, gz * 0.65);
      if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    }
  }

  function drawRigidBody(b, x0, x1) {
    const wx = x0 + b.u * (x1 - x0);
    const p = proj(wx, b.y, b.z);
    if (!p) return;
    const rad = Math.max(7, b.r * p[3] * 1.65);

    ctx.save();
    ctx.translate(p[0], p[1]);

    if (state.viewMode === 'particles') {
      // Debug particle view: solid bodies rendered as orange particles (#ff8c1a)
      ctx.fillStyle = '#ff8c1a';
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + b.rot;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rad * 0.55, Math.sin(a) * rad * 0.55, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (b.kind === 'sphere') {
      // Mint-green Sphere (#99e0a8 -> #4ea363)
      const g = ctx.createRadialGradient(-rad * 0.34, -rad * 0.36, rad * 0.08, 0, 0, rad);
      g.addColorStop(0, '#dcfae2');
      g.addColorStop(0.38, '#99e0a8');
      g.addColorStop(0.82, '#519c64');
      g.addColorStop(1, '#2f633e');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
    } else if (b.kind === 'torus') {
      // Coral-pink Torus (#f5999e -> #b8585e)
      ctx.rotate(b.rot * 0.45);
      ctx.scale(1, 0.58);
      ctx.strokeStyle = '#c46268';
      ctx.lineWidth = rad * 0.56;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.78, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#f8a8ad';
      ctx.lineWidth = rad * 0.34;
      ctx.beginPath(); ctx.arc(0, -rad * 0.08, rad * 0.78, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,235,236,.7)';
      ctx.lineWidth = rad * 0.12;
      ctx.beginPath(); ctx.arc(0, -rad * 0.15, rad * 0.78, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
    } else {
      // Powder-blue Cube (#8cb8f2 -> #4e78b5)
      ctx.rotate(b.rot * 0.35);
      const s = rad * 0.92;
      ctx.fillStyle = '#8cb8f2';
      ctx.fillRect(-s, -s * 0.8, s * 2, s * 1.6);
      ctx.fillStyle = '#c6dffc';
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.8); ctx.lineTo(-s * 0.55, -s * 1.15);
      ctx.lineTo(s * 1.45, -s * 1.15); ctx.lineTo(s, -s * 0.8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a84be';
      ctx.beginPath();
      ctx.moveTo(s, -s * 0.8); ctx.lineTo(s * 1.45, -s * 1.15);
      ctx.lineTo(s * 1.45, s * 0.45); ctx.lineTo(s, s * 0.8);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawWireframeTank(x0, x1, by, bz) {
    const pts = [
      proj(x0, 0, -bz), proj(x1, 0, -bz), proj(x1, 0, bz), proj(x0, 0, bz),
      proj(x0, by, -bz), proj(x1, by, -bz), proj(x1, by, bz), proj(x0, by, bz)
    ];
    if (pts.some(p => !p)) return;
    const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    ctx.strokeStyle = 'rgba(170,180,196,.68)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    edges.forEach(([a, b]) => {
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
    });
    ctx.stroke();
  }

  resetSim('large');

  let rafId = 0, dead = false, lastTs = performance.now(), lastDraw = 0, simTime = 0;
  const frameInterval = isFull ? 16 : 38;

  function frame(now) {
    if (dead) return;
    rafId = requestAnimationFrame(frame);
    if (now - lastDraw < frameInterval) return;
    const dt = Math.min(0.04, (now - lastTs) / 1000);
    lastTs = now;
    lastDraw = now;
    simTime += dt;

    cam.yaw += (cam.tYaw - cam.yaw) * 0.09;
    cam.pitch += (cam.tPitch - cam.pitch) * 0.09;
    stepPhysics(dt, simTime);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateCam();
    drawQuarryBackdrop();

    const halfW = 1.45;
    const x0 = -halfW;
    const x1 = x0 + (halfW * 2) * (state.curBoxScale / 1.2);
    const by = 1.48;
    const bz = 0.72;

    // 1. Back half of tank & deep submerged fluid floor tint
    const b0 = proj(x0, 0, -bz), b1 = proj(x1, 0, -bz), f1 = proj(x1, 0, bz), f0 = proj(x0, 0, bz);
    if (b0 && b1 && f1 && f0) {
      ctx.fillStyle = 'rgba(18,74,158,.46)';
      ctx.beginPath();
      ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f0[0], f0[1]);
      ctx.closePath(); ctx.fill();
    }

    // 2. Back buoyant bodies
    state.bodies.filter(b => b.z < 0).forEach(b => drawRigidBody(b, x0, x1));

    // 3. Water Surface & Volume (SSFR optical Beer-Lambert vs Velocity-Colored Particles)
    if (state.viewMode === 'particles') {
      for (let i = 0; i < NCOL; i += 2) {
        const u = i / (NCOL - 1);
        const wx = x0 + u * (x1 - x0);
        const topH = state.h[i];
        const spd = Math.min(1, Math.abs(state.v[i]) * 0.8);
        for (let iz = -2; iz <= 2; iz++) {
          for (let iy = 0; iy < Math.max(2, Math.floor(topH * 6)); iy++) {
            const pp = proj(wx, 0.06 + iy * 0.14, iz * 0.28);
            if (!pp) continue;
            const r = (26 + spd * 165) | 0, g = (89 + spd * 145) | 0, b = (217 + spd * 38) | 0;
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.beginPath(); ctx.arc(pp[0], pp[1], 3.0, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    } else {
      // Back wave ribbon (translucent turquoise-cyan crest)
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < NCOL; i++) {
        const u = i / (NCOL - 1);
        const p = proj(x0 + u * (x1 - x0), state.h[i], -bz * 0.85);
        if (!p) continue;
        if (!started) { ctx.moveTo(p[0], p[1]); started = true; } else ctx.lineTo(p[0], p[1]);
      }
      for (let i = NCOL - 1; i >= 0; i--) {
        const u = i / (NCOL - 1);
        const p = proj(x0 + u * (x1 - x0), state.h[i] * 0.94 + Math.sin(u * 6 + simTime * 2) * 0.03, bz * 0.88);
        if (p) ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
      const topG = ctx.createLinearGradient(0, H * 0.34, 0, H * 0.72);
      topG.addColorStop(0, 'rgba(138,214,248,.82)');
      topG.addColorStop(0.55, 'rgba(54,142,216,.78)');
      topG.addColorStop(1, 'rgba(18,76,168,.84)');
      ctx.fillStyle = topG;
      ctx.fill();

      // Front glass cross-section wave face (deep Beer-Lambert cobalt absorption!)
      ctx.beginPath();
      started = false;
      for (let i = 0; i < NCOL; i++) {
        const u = i / (NCOL - 1);
        const p = proj(x0 + u * (x1 - x0), state.h[i] * 0.94, bz);
        if (!p) continue;
        if (!started) { ctx.moveTo(p[0], p[1]); started = true; } else ctx.lineTo(p[0], p[1]);
      }
      const fBR = proj(x1, 0, bz), fBL = proj(x0, 0, bz);
      if (fBR && fBL) {
        ctx.lineTo(fBR[0], fBR[1]);
        ctx.lineTo(fBL[0], fBL[1]);
      }
      ctx.closePath();
      const frontG = ctx.createLinearGradient(0, H * 0.42, 0, H * 0.82);
      frontG.addColorStop(0, 'rgba(56,144,218,.74)');
      frontG.addColorStop(0.45, 'rgba(16,66,154,.84)');
      frontG.addColorStop(1, 'rgba(10,42,112,.88)');
      ctx.fillStyle = frontG;
      ctx.fill();

      // Glossy Fresnel specular highlight ridge along curling crest
      ctx.strokeStyle = 'rgba(232,248,255,.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < NCOL; i++) {
        const u = i / (NCOL - 1);
        const p = proj(x0 + u * (x1 - x0), state.h[i] * 0.94, bz);
        if (p) i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
    }

    // 4. Diagonal translucent Pour Water hose jet when pouring!
    if (state.pouring) {
      const j0 = proj(x1 + 0.35, by + 0.15, 0);
      const j1 = proj(x0 + (x1 - x0) * 0.64, state.h[Math.floor(NCOL * 0.64)], 0);
      if (j0 && j1) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(72,162,226,.78)';
        ctx.lineWidth = isFull ? 16 : 11;
        ctx.beginPath(); ctx.moveTo(j0[0], j0[1]); ctx.lineTo(j1[0], j1[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(220,245,255,.85)';
        ctx.lineWidth = isFull ? 6 : 4;
        ctx.beginPath(); ctx.moveTo(j0[0], j0[1]); ctx.lineTo(j1[0], j1[1]); ctx.stroke();
      }
    }

    // 5. Front buoyant rigid bodies surfing the crest
    state.bodies.filter(b => b.z >= 0).forEach(b => drawRigidBody(b, x0, x1));

    // 6. Airborne surface-tension splash droplets & tendrils
    for (let i = 0; i < state.drops.length; i++) {
      const d = state.drops[i];
      const wx = x0 + d.u * (x1 - x0);
      const p = proj(wx, d.y, d.z);
      if (!p) continue;
      ctx.fillStyle = state.viewMode === 'particles'
        ? '#bfeaff'
        : `rgba(196,234,255,${Math.min(0.92, d.life).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p[0], p[1], Math.max(1.5, d.sz * (isFull ? 1 : 0.78)), 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Container wireframe box
    drawWireframeTank(x0, x1, by, bz);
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
      canvas.removeEventListener('pointerleave', onLeave);
      root.remove();
    }
  };
};
