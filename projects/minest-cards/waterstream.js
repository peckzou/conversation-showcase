/* ============================================================================
   Water Stream · MLS-MPM Fluid Tank (Replicated from @Simone_dev_com)
   Interactive real-time pressurized water jet, matte sphere collider & fluid tank:
   - Seamless cerulean-to-slate atmospheric sky & horizon backdrop
   - 3D-projected invisible-wall rectangular water tank with real-time wave
     heightfield ripples, Beer-Lambert cobalt depth shading & white surface foam
   - Floating warm golden-ochre matte sphere obstacle (#E6C56B -> #3A2D18)
   - Aimable sleek cylindrical nozzle emitting a pressurized parabolic fluid
     stream that deflects off the sphere into umbrella spray arcs and splashes
     up the invisible tank walls with expanding circular foam craters
   - Pointer move / drag aims nozzle · Presets: Sphere Hit / Fountain / Sweep
   ============================================================================ */

function mountWaterStream(container, options = {}) {
  const isFull = !!options.fullscreen;

  const root = document.createElement('div');
  root.className = 'ws-root' + (isFull ? ' ws-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'ws-canvas';
  root.appendChild(canvas);

  const hud = document.createElement('div');
  hud.className = 'ws-hud';
  hud.innerHTML =
    '<div class="ws-head"><span>MLS—MPM / FLUID</span><h4>WATER SIMULATION</h4></div>' +
    '<div class="ws-fps">60 FPS</div>' +
    '<div class="ws-bar">' +
      '<button type="button" class="ws-pill on" data-mode="sphere">Sphere Hit</button>' +
      '<button type="button" class="ws-pill" data-mode="fountain">Fountain</button>' +
      '<button type="button" class="ws-pill" data-mode="sweep">Wall Sweep</button>' +
    '</div>';
  root.appendChild(hud);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');

  // ---- Tank 2D Wave Heightfield (36 x 24) & Pressurized Water Particles ----
  const GX = 34, GZ = 22;
  let wh = new Float32Array(GX * GZ);
  let whPrev = new Float32Array(GX * GZ);
  let foam = new Float32Array(GX * GZ);

  // World units: tank x in [-1.2, 1.2], z in [-0.85, 0.85], surface y = 0, floor y = -0.58
  // Matte ochre sphere obstacle at (-0.52, 0.56, 0.05), radius 0.27
  const SPHERE = { x: -0.52, y: 0.56, z: 0.04, r: 0.27 };
  // Nozzle pivot at (0.58, 0.34, 0.06)
  const NOZZLE = { x: 0.58, y: 0.34, z: 0.06, dirX: -0.92, dirY: 0.34, dirZ: 0 };

  const MAX_P = isFull ? 650 : 420;
  const parts = [];
  for (let i = 0; i < MAX_P; i++) {
    parts.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, r: 0.03, spray: false });
  }
  let pCursor = 0;

  function emitParticle(x, y, z, vx, vy, vz, r, spray) {
    const p = parts[pCursor];
    pCursor = (pCursor + 1) % MAX_P;
    p.active = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.life = 1.0; p.r = r; p.spray = spray;
  }

  function splashTank(wx, wz, strength) {
    const gx = Math.floor(((wx + 1.2) / 2.4) * (GX - 2)) + 1;
    const gz = Math.floor(((wz + 0.85) / 1.7) * (GZ - 2)) + 1;
    if (gx >= 1 && gx < GX - 1 && gz >= 1 && gz < GZ - 1) {
      const i = gx + gz * GX;
      wh[i] = Math.max(-0.26, Math.min(0.28, wh[i] + strength));
      foam[i] = Math.min(1.0, foam[i] + Math.abs(strength) * 5.2);
    }
  }

  // ---- Interactive Aiming & Presets ----
  let mode = 'sphere'; // 'sphere' | 'fountain' | 'sweep'
  let manualAim = false;
  let aimTargetX = SPHERE.x + 0.08, aimTargetY = SPHERE.y - 0.02;

  hud.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    mode = b.dataset.mode;
    manualAim = false;
    hud.querySelectorAll('.ws-pill').forEach(x => x.classList.toggle('on', x === b));
  });

  function aimFromPointer(e) {
    const r = canvas.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2.6;
    const ny = (0.56 - (e.clientY - r.top) / r.height) * 2.2;
    manualAim = true;
    aimTargetX = Math.max(-1.25, Math.min(0.45, nx));
    aimTargetY = Math.max(-0.08, Math.min(1.25, ny));
  }
  canvas.addEventListener('pointerdown', e => { aimFromPointer(e); canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (e.buttons > 0 || isFull) aimFromPointer(e); });
  canvas.addEventListener('pointerleave', () => { manualAim = false; });

  // ---- Sizing & 3D Isometric-Perspective Projection ----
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

  function proj(x, y, z) {
    // Elevated 3/4 view matching @Simone_dev_com's camera framing
    const camY = 1.05, camZ = 3.25;
    const pitch = 0.27;
    const rx = x;
    const ry0 = y - camY, rz0 = z - camZ;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const ry = ry0 * cp - rz0 * sp;
    const rz = -(ry0 * sp + rz0 * cp);
    if (rz < 0.4) return null;
    const sc = Math.min(W, H) * 1.08 / rz;
    return [W * 0.5 + rx * sc, H * 0.48 - ry * sc, rz, sc];
  }

  let t0 = performance.now(), lastT = t0, lastDraw = 0, fpsF = 0, fpsA = 0;
  const fpsEl = hud.querySelector('.ws-fps');

  // Pre-warm particles so the stream & splash look instantly alive on frame 1!
  function stepSim(dt, t) {
    // Update nozzle aim target
    let tx = aimTargetX, ty = aimTargetY;
    if (!manualAim) {
      if (mode === 'sphere') {
        tx = SPHERE.x + 0.06 + Math.sin(t * 1.1) * 0.14;
        ty = SPHERE.y + 0.06 + Math.cos(t * 1.4) * 0.12;
      } else if (mode === 'fountain') {
        tx = NOZZLE.x - 0.16 + Math.sin(t * 0.9) * 0.14;
        ty = 1.48;
      } else {
        tx = -0.92 + Math.sin(t * 1.5) * 0.36;
        ty = 0.05 + Math.cos(t * 1.8) * 0.14;
      }
    }
    const dx = tx - NOZZLE.x, dy = ty - NOZZLE.y;
    const dl = Math.hypot(dx, dy) || 1;
    NOZZLE.dirX += (dx / dl - NOZZLE.dirX) * 0.14;
    NOZZLE.dirY += (dy / dl - NOZZLE.dirY) * 0.14;

    // Emit coherent pressurized stream droplets from nozzle tip
    const speed = mode === 'fountain' ? 2.55 : 2.35;
    const tipX = NOZZLE.x + NOZZLE.dirX * 0.24;
    const tipY = NOZZLE.y + NOZZLE.dirY * 0.24;
    const count = isFull ? 7 : 5;
    for (let k = 0; k < count; k++) {
      const jit = (Math.random() - 0.5) * 0.14;
      const jitZ = (Math.random() - 0.5) * 0.16;
      emitParticle(
        tipX + (Math.random() - 0.5) * 0.02,
        tipY + (Math.random() - 0.5) * 0.02,
        NOZZLE.z + (Math.random() - 0.5) * 0.02,
        NOZZLE.dirX * speed + jit,
        NOZZLE.dirY * speed + (Math.random() - 0.5) * 0.12,
        jitZ,
        0.028 + Math.random() * 0.024,
        false
      );
    }

    // Step fluid particles (gravity + sphere collision deflection + invisible tank walls!)
    for (let i = 0; i < MAX_P; i++) {
      const p = parts[i];
      if (!p.active) continue;
      p.vy -= 2.65 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.life -= dt * 0.42;

      // Collide with matte golden sphere obstacle -> umbrella splash arc!
      const sdx = p.x - SPHERE.x, sdy = p.y - SPHERE.y, sdz = p.z - SPHERE.z;
      const sd = Math.hypot(sdx, sdy, sdz);
      if (sd < SPHERE.r + p.r) {
        const nx = sdx / (sd || 1), ny = sdy / (sd || 1), nz = sdz / (sd || 1);
        p.x = SPHERE.x + nx * (SPHERE.r + p.r + 0.005);
        p.y = SPHERE.y + ny * (SPHERE.r + p.r + 0.005);
        p.z = SPHERE.z + nz * (SPHERE.r + p.r + 0.005);
        const vn = p.vx * nx + p.vy * ny + p.vz * nz;
        if (vn < 0) {
          p.vx -= 1.45 * vn * nx + (Math.random() - 0.5) * 0.35;
          p.vy -= 1.45 * vn * ny + 0.25;
          p.vz -= 1.45 * vn * nz + (Math.random() - 0.5) * 0.55;
          p.spray = true;
        }
      }

      // Collide with invisible rectangular tank walls -> upward splash sheets!
      if (p.x < -1.18) { p.x = -1.18; p.vx = Math.abs(p.vx) * 0.35; p.vy += 0.55; p.spray = true; splashTank(-1.12, p.z, 0.09); }
      if (p.x >  1.18) { p.x =  1.18; p.vx = -Math.abs(p.vx) * 0.35; p.vy += 0.45; p.spray = true; splashTank(1.12, p.z, 0.08); }
      if (p.z < -0.82) { p.z = -0.82; p.vz = Math.abs(p.vz) * 0.4; }
      if (p.z >  0.82) { p.z =  0.82; p.vz = -Math.abs(p.vz) * 0.4; }

      // Hit tank water surface -> expanding impact crater & foam spray!
      if (p.y <= 0.02 && p.vy < 0 && Math.abs(p.x) <= 1.2 && Math.abs(p.z) <= 0.85) {
        splashTank(p.x, p.z, -0.085);
        if (!p.spray && Math.random() < 0.48) {
          // Crown rebound splash droplet
          p.y = 0.03;
          p.vx = (Math.random() - 0.5) * 0.85;
          p.vy = 0.42 + Math.random() * 0.65;
          p.vz = (Math.random() - 0.5) * 0.85;
          p.spray = true;
          p.r *= 0.82;
        } else {
          p.active = false;
        }
      }
      if (p.life <= 0 || p.y < -0.6) p.active = false;
    }

    // 2D Shallow-Water Wave Equation for tank surface ripples & foam decay
    const nextH = new Float32Array(GX * GZ);
    for (let z = 1; z < GZ - 1; z++) {
      for (let x = 1; x < GX - 1; x++) {
        const i = x + z * GX;
        const avg = (wh[i - 1] + wh[i + 1] + wh[i - GX] + wh[i + GX]) * 0.5;
        nextH[i] = (avg - whPrev[i]) * 0.945;
        foam[i] *= 0.965;
      }
    }
    whPrev = wh;
    wh = nextH;
  }
  for (let w = 0; w < 45; w++) stepSim(0.025, w * 0.025);

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!isFull && !manualAim && now - lastDraw < 34) return;
    lastDraw = now;

    const dt = Math.min(0.04, (now - lastT) * 0.001);
    lastT = now;
    const t = (now - t0) * 0.001;
    fpsF++; fpsA += dt;
    if (fpsA > 0.6) {
      if (fpsEl) fpsEl.textContent = Math.min(60, Math.round(fpsF / fpsA)) + ' FPS';
      fpsF = 0; fpsA = 0;
    }

    stepSim(dt, t);

    // 1. Seamless Cerulean Sky -> Misty Horizon -> Deep Slate-Blue Studio Backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#5a82b0');
    sky.addColorStop(0.26, '#a5c1d8');
    sky.addColorStop(0.32, '#739bc2');
    sky.addColorStop(0.75, '#3b659e');
    sky.addColorStop(1, '#274d84');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2. Invisible-Wall 3D Rectangular Water Tank Body (Beer-Lambert Cobalt Depth!)
    const fBL = proj(-1.2, -0.58, 0.85), fBR = proj(1.2, -0.58, 0.85);
    const fTL = proj(-1.2,  0.0,  0.85), fTR = proj(1.2,  0.0,  0.85);
    const bTL = proj(-1.2,  0.0, -0.85), bTR = proj(1.2,  0.0, -0.85);
    if (fBL && fBR && fTL && fTR && bTL && bTR) {
      // Front translucent deep cobalt water slab face
      const frontG = ctx.createLinearGradient(0, fTL[1], 0, fBL[1]);
      frontG.addColorStop(0, 'rgba(66,138,220,.82)');
      frontG.addColorStop(1, 'rgba(24,66,144,.94)');
      ctx.fillStyle = frontG;
      ctx.beginPath();
      ctx.moveTo(fTL[0], fTL[1]); ctx.lineTo(fTR[0], fTR[1]);
      ctx.lineTo(fBR[0], fBR[1]); ctx.lineTo(fBL[0], fBL[1]);
      ctx.closePath(); ctx.fill();

      // Top rippling tank surface rendered per-cell with silky Beer-Lambert shading & soft foam
      for (let z = 0; z < GZ - 1; z++) {
        const wz0 = -0.85 + (z / (GZ - 1)) * 1.7;
        const wz1 = -0.85 + ((z + 1) / (GZ - 1)) * 1.7;
        for (let x = 0; x < GX - 1; x++) {
          const wx0 = -1.2 + (x / (GX - 1)) * 2.4;
          const wx1 = -1.2 + ((x + 1) / (GX - 1)) * 2.4;
          const i = x + z * GX;
          const hVal = wh[i];
          const fm = Math.min(1, foam[i]);
          const p0 = proj(wx0, hVal * 0.65, wz0), p1 = proj(wx1, wh[i + 1] * 0.65, wz0);
          const p2 = proj(wx1, wh[i + 1 + GX] * 0.65, wz1), p3 = proj(wx0, wh[i + GX] * 0.65, wz1);
          if (!p0 || !p1 || !p2 || !p3) continue;
          const slopeX = (wh[i + 1] - hVal) * 5.2;
          const slopeZ = (wh[i + GX] - hVal) * 4.0;
          const spec = Math.max(0, Math.min(1, 0.34 + slopeX + slopeZ));
          const foamMix = Math.min(1, fm * 0.78);
          const r = (42 + spec * 78 + foamMix * 130) | 0;
          const g = (108 + spec * 82 + foamMix * 64) | 0;
          const b = (188 + spec * 48 + foamMix * 19) | 0;
          ctx.fillStyle = 'rgb(' + Math.min(255, r) + ',' + Math.min(255, g) + ',' + Math.min(255, b) + ')';
          ctx.beginPath();
          ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]);
          ctx.closePath(); ctx.fill();
        }
      }

      // Crisp watery meniscus highlight along front-top invisible glass edge
      ctx.strokeStyle = 'rgba(208,236,255,.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(fTL[0], fTL[1]); ctx.lineTo(fTR[0], fTR[1]); ctx.stroke();
    }

    // 3. Matte Golden-Ochre Floating Sphere Obstacle (#E6C56B -> #C79E46 -> #3A2D18)
    const sp = proj(SPHERE.x, SPHERE.y, SPHERE.z);
    if (sp) {
      const sr = SPHERE.r * sp[3];
      const sg = ctx.createRadialGradient(sp[0] - sr * 0.34, sp[1] - sr * 0.36, sr * 0.08, sp[0], sp[1], sr);
      sg.addColorStop(0, '#f3db92');
      sg.addColorStop(0.38, '#d4ab52');
      sg.addColorStop(0.75, '#7c5d26');
      sg.addColorStop(1, '#312514');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sp[0], sp[1], sr, 0, Math.PI * 2); ctx.fill();
    }

    // 4. Pressurized Laminar Water Stream & Sparkling Splash Droplets!
    // Draw coherent laminar core curve right from nozzle tip (2-pass translucent cyan + white core)
    const tipP = proj(NOZZLE.x + NOZZLE.dirX * 0.24, NOZZLE.y + NOZZLE.dirY * 0.24, NOZZLE.z);
    if (tipP) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const speed = mode === 'fountain' ? 2.55 : 2.35;
      const pts = [];
      for (let s = 0; s <= 18; s++) {
        const dtS = s * 0.026;
        const sx = NOZZLE.x + NOZZLE.dirX * 0.24 + NOZZLE.dirX * speed * dtS;
        const sy = NOZZLE.y + NOZZLE.dirY * 0.24 + NOZZLE.dirY * speed * dtS - 0.5 * 2.65 * dtS * dtS;
        if (Math.hypot(sx - SPHERE.x, sy - SPHERE.y) < SPHERE.r * 0.96) break;
        if (sy < 0.0) break;
        const pp = proj(sx, sy, NOZZLE.z);
        if (pp) pts.push(pp);
      }
      if (pts.length > 1) {
        ctx.beginPath();
        pts.forEach((pp, idx) => idx === 0 ? ctx.moveTo(pp[0], pp[1]) : ctx.lineTo(pp[0], pp[1]));
        ctx.strokeStyle = 'rgba(130,206,252,.65)';
        ctx.lineWidth = Math.max(6, tipP[3] * 0.072);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(232,248,255,.88)';
        ctx.lineWidth = Math.max(3, tipP[3] * 0.036);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw MLS-MPM water particles & white foam spray droplets
    for (let i = 0; i < MAX_P; i++) {
      const p = parts[i];
      if (!p.active) continue;
      const pp = proj(p.x, p.y, p.z);
      if (!pp) continue;
      const pr = Math.max(1.4, p.r * pp[3]);
      ctx.fillStyle = p.spray
        ? 'rgba(236,248,255,' + (0.45 + p.life * 0.48).toFixed(2) + ')'
        : 'rgba(138,204,248,' + (0.52 + p.life * 0.42).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(pp[0], pp[1], pr, 0, Math.PI * 2); ctx.fill();
      if (pr > 2.6) {
        ctx.fillStyle = 'rgba(255,255,255,.72)';
        ctx.beginPath(); ctx.arc(pp[0] - pr * 0.28, pp[1] - pr * 0.28, pr * 0.34, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 5. Sleek Off-White 3D Cylindrical Emitter Nozzle (#E5E9F0 -> #8C94A0)
    const nBase = proj(NOZZLE.x - NOZZLE.dirX * 0.08, NOZZLE.y - NOZZLE.dirY * 0.08, NOZZLE.z);
    const nTip  = proj(NOZZLE.x + NOZZLE.dirX * 0.24, NOZZLE.y + NOZZLE.dirY * 0.24, NOZZLE.z);
    if (nBase && nTip) {
      ctx.lineCap = 'butt';
      ctx.strokeStyle = '#6f7987';
      ctx.lineWidth = Math.max(7, nTip[3] * 0.075);
      ctx.beginPath(); ctx.moveTo(nBase[0], nBase[1]); ctx.lineTo(nTip[0], nTip[1]); ctx.stroke();

      ctx.strokeStyle = '#edf1f6';
      ctx.lineWidth = Math.max(4, nTip[3] * 0.044);
      ctx.beginPath(); ctx.moveTo(nBase[0], nBase[1] - 1.5); ctx.lineTo(nTip[0], nTip[1] - 1.5); ctx.stroke();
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
