/* ============================================================================
   GPGPU Flow Field Particle Boat (@mihemantsable / Three.js Journey style)
   Pitch-black #000000 canvas, 3D wooden fishing trawler rendered purely as
   thousands of colored surface particles with Simplex-style 3D flow field
   advection, emit + decay comet trails, 360° OrbitControls, and collapsible
   top-right `> Controls` panel. Pure Canvas2D 3D projection for zero WebGL
   contention and 60fps desktop/mobile performance.
   ============================================================================ */

window.mountFlowBoat = function mountFlowBoat(host, opts) {
  opts = opts || {};
  const isFull = !!(opts.fullscreen || opts.full);

  host.innerHTML = `
    <div class="fb-root ${isFull ? 'fb-full' : 'fb-card'}">
      <canvas class="fb-canvas"></canvas>
      ${isFull ? `
        <div class="fb-hud-top">
          <button class="fb-ctrl-toggle" type="button" aria-expanded="false">
            <span class="fb-chev">›</span> Controls
          </button>
          <div class="fb-panel" hidden>
            <div class="fb-panel-head">GPGPU Flow Field</div>
            <label class="fb-row">
              <span>Strength</span>
              <input type="range" data-k="strength" min="0.1" max="2.4" step="0.05" value="1.05" />
              <em data-v="strength">1.05</em>
            </label>
            <label class="fb-row">
              <span>Frequency</span>
              <input type="range" data-k="freq" min="0.2" max="2.2" step="0.05" value="0.85" />
              <em data-v="freq">0.85</em>
            </label>
            <label class="fb-row">
              <span>Decay</span>
              <input type="range" data-k="decay" min="0.15" max="1.2" step="0.05" value="0.48" />
              <em data-v="decay">0.48</em>
            </label>
            <label class="fb-row">
              <span>Point Size</span>
              <input type="range" data-k="size" min="0.6" max="2.2" step="0.05" value="1.15" />
              <em data-v="size">1.15</em>
            </label>
            <div class="fb-btn-row">
              <button type="button" class="fb-mini-btn is-on" data-act="orbit">Auto-Orbit</button>
              <button type="button" class="fb-mini-btn" data-act="burst">Burst</button>
              <button type="button" class="fb-mini-btn" data-act="reset">Reset</button>
            </div>
          </div>
        </div>
        <div class="fb-hud-bot">
          <span>GPGPU FLOW FIELD · 拖曳 360° 旋转 · 滚轮缩放</span>
        </div>
      ` : `
        <div class="fb-card-pill">› Controls</div>
      `}
    </div>
  `;

  const root = host.querySelector('.fb-root');
  const canvas = host.querySelector('.fb-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  // Deterministic PRNG so the fishing boat mesh distribution is rich and balanced
  let seed = 4109273;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Fast smooth 3D trigonometric Simplex-like curl/flow noise (zero allocations)
  function flowNoise(x, y, z, freq, t) {
    const px = x * freq + t * 0.32;
    const py = y * freq - t * 0.21;
    const pz = z * freq + t * 0.27;
    const vx = Math.sin(py * 1.37 + Math.cos(pz * 1.13 + t * 0.4)) + 0.55 * Math.cos(pz * 2.11 - px * 0.89);
    const vy = Math.cos(pz * 1.29 + Math.sin(px * 1.17 - t * 0.35)) + 0.55 * Math.sin(px * 1.93 + py * 0.97) + 0.28;
    const vz = Math.sin(px * 1.41 - Math.cos(py * 1.09 + t * 0.3)) + 0.55 * Math.cos(py * 2.03 + pz * 0.83);
    return [vx, vy, vz];
  }

  // Color helper with slight weathered timber / sea-spray jitter
  function jitterColor(r, g, b, amt) {
    const j = (rand() - 0.5) * amt;
    const cr = Math.max(20, Math.min(255, Math.round(r + j)));
    const cg = Math.max(18, Math.min(255, Math.round(g + j * 0.85)));
    const cb = Math.max(18, Math.min(255, Math.round(b + j * 0.8)));
    return `rgb(${cr},${cg},${cb})`;
  }

  // Build dense 3D surface point cloud of the wooden fishing trawler
  // Coordinate system: X along boat length (-2.6 bow .. +2.5 stern),
  // Y vertical (-0.65 keel .. +1.65 mast/wheelhouse), Z beam width (-0.95 .. +0.95)
  const COUNT = isFull ? 3800 : 2200;
  const particles = new Array(COUNT);

  function sampleBoatPoint(idx) {
    const u = rand();
    let bx = 0, by = 0, bz = 0;
    let color = '#d43f33';
    let baseSize = 1.0;
    let influence = 0.45 + rand() * 0.55;

    // 1. Curved Hull Planks (52% of particles): flared bow, crimson lower hull + weathered gray/amber upper planks
    if (u < 0.52) {
      const s = rand(); // 0 = bow tip (-2.65), 1 = stern (+2.35)
      const x = -2.65 + s * 5.0;
      // Half-beam profile: sharp prow tapering smoothly to wide midship and squared stern
      const bowFactor = Math.pow(Math.min(1, s / 0.42), 0.62);
      const sternFactor = s > 0.72 ? 1 - 0.24 * Math.pow((s - 0.72) / 0.28, 1.6) : 1;
      const maxBeam = 0.88 * bowFactor * sternFactor;

      // Sheer line rises dramatically at the bow, dips slightly midship, rises gently at stern
      const sheerY = 0.22 + 0.58 * Math.pow(Math.max(0, 1 - s * 2.1), 1.75) + 0.12 * Math.pow(Math.max(0, (s - 0.6) / 0.4), 1.5);
      const keelY = -0.58 + 0.34 * Math.pow(Math.max(0, 1 - s * 3.1), 1.9) + 0.14 * Math.pow(Math.max(0, (s - 0.78) / 0.22), 1.4);

      const v = rand(); // 0 = keel, 1 = gunwale top
      const y = keelY + v * (sheerY - keelY);
      const side = rand() < 0.5 ? -1 : 1;
      // Hull cross-section bulge + bow flare
      const flare = Math.pow(v, 0.52) * (1 + 0.18 * (1 - s) * v);
      const z = side * maxBeam * flare * (0.94 + rand() * 0.12);

      bx = x; by = y; bz = z;

      // Authentic palette from @mihemantsable video:
      // Lower hull crimson/rust red (#B83028 / #D43F33), waterline salt-gray band, upper timber ochre-brown
      if (v < 0.54) {
        if (rand() < 0.14) {
          color = jitterColor(168, 162, 154, 34); // weathered salt crust
        } else {
          color = jitterColor(196, 54, 44, 42); // crimson red lower hull
        }
      } else if (v < 0.76) {
        // Weathered dark slate-wood / gray strake band with red undertones
        color = rand() < 0.45 ? jitterColor(138, 134, 128, 36) : jitterColor(156, 86, 62, 34);
      } else {
        // Upper bulwarks & timber rail: warm amber-gold (#C89242 / #D6A654) + light gray trim
        color = rand() < 0.68 ? jitterColor(206, 152, 74, 36) : jitterColor(194, 192, 186, 30);
      }
      baseSize = 0.85 + rand() * 0.75;
    }
    // 2. Stern Transom & Deck Planking (14%)
    else if (u < 0.66) {
      if (rand() < 0.35) {
        // Stern transom wall at x ≈ +2.35
        const tz = (rand() - 0.5) * 1.28;
        const ty = -0.36 + rand() * 0.72;
        bx = 2.35 + (rand() - 0.5) * 0.08;
        by = ty;
        bz = tz;
        color = ty < -0.02 ? jitterColor(186, 52, 42, 36) : jitterColor(172, 140, 92, 32);
      } else {
        // Main timber deck planks
        const s = 0.08 + rand() * 0.88;
        const x = -2.65 + s * 5.0;
        const bowFactor = Math.pow(Math.min(1, s / 0.42), 0.62);
        const sternFactor = s > 0.72 ? 1 - 0.24 * Math.pow((s - 0.72) / 0.28, 1.6) : 1;
        const maxBeam = 0.80 * bowFactor * sternFactor;
        const deckY = 0.06 + 0.38 * Math.pow(Math.max(0, 1 - s * 2.3), 1.8);
        bx = x;
        by = deckY + (rand() - 0.5) * 0.05;
        bz = (rand() - 0.5) * 2 * maxBeam;
        color = jitterColor(198, 148, 72, 34);
      }
      baseSize = 0.8 + rand() * 0.65;
    }
    // 3. Aft Wheelhouse / Cabin (19%): off-white / weathered gray boxy cabin with roof & windows
    else if (u < 0.85) {
      const cx0 = 0.55, cx1 = 1.92;
      const cy0 = 0.12, cy1 = 1.18;
      const czMax = 0.54;
      const face = rand();
      if (face < 0.30) {
        // Front / back cabin walls
        bx = rand() < 0.55 ? cx0 : cx1;
        by = cy0 + rand() * (cy1 - cy0);
        bz = (rand() - 0.5) * 2 * czMax;
      } else if (face < 0.74) {
        // Port / starboard cabin walls
        bx = cx0 + rand() * (cx1 - cx0);
        by = cy0 + rand() * (cy1 - cy0);
        bz = (rand() < 0.5 ? -1 : 1) * czMax;
      } else {
        // Cabin roof + slightly wider eaves
        bx = cx0 - 0.08 + rand() * (cx1 - cx0 + 0.16);
        by = cy1 + (rand() - 0.5) * 0.04;
        bz = (rand() - 0.5) * 2 * (czMax + 0.08);
      }
      // Subtle dark recessed wheelhouse windows
      const isWin = by > 0.62 && by < 0.96 && (
        (Math.abs(bx - cx0) < 0.08 && Math.abs(bz) < 0.42) ||
        (Math.abs(bz) > czMax - 0.05 && bx > 0.72 && bx < 1.56)
      );
      if (isWin && rand() < 0.65) {
        color = jitterColor(78, 86, 94, 24);
      } else if (by > 1.08) {
        color = jitterColor(212, 210, 204, 28);
      } else {
        color = rand() < 0.72 ? jitterColor(190, 190, 184, 34) : jitterColor(142, 142, 136, 30);
      }
      baseSize = 0.85 + rand() * 0.7;
    }
    // 4. Diagonal Wooden Bow Spar / Boom, Aft Mast & Deck Gear (15%): iconic golden spar seen in video!
    else {
      const sub = rand();
      if (sub < 0.52) {
        // Long diagonal amber-gold spar rising from mid-bow deck (-1.25, 0.25, 0) up toward cabin mast (+0.85, 1.48, 0)
        const t = rand();
        const r = 0.055 * (1 - 0.35 * t);
        const ang = rand() * Math.PI * 2;
        bx = -1.25 + t * 2.10;
        by = 0.26 + t * 1.24 + Math.sin(ang) * r;
        bz = Math.cos(ang) * r;
        color = jitterColor(218, 168, 84, 32);
        baseSize = 0.95 + rand() * 0.75;
      } else if (sub < 0.74) {
        // Aft vertical mast / derrick post & antenna above wheelhouse
        const t = rand();
        const ang = rand() * Math.PI * 2;
        const r = 0.04;
        bx = 0.78 + Math.cos(ang) * r;
        by = 0.25 + t * 1.65;
        bz = Math.sin(ang) * r;
        color = t > 0.7 ? jitterColor(208, 208, 204, 26) : jitterColor(204, 152, 74, 30);
        baseSize = 0.9 + rand() * 0.6;
      } else if (sub < 0.88) {
        // Rigging cables & circular lifebuoy ring on cabin side
        if (rand() < 0.45) {
          // Circular orange-red/white lifebuoy ring on starboard/port cabin
          const ang = rand() * Math.PI * 2;
          const side = rand() < 0.5 ? -1 : 1;
          bx = 1.24 + Math.cos(ang) * 0.16;
          by = 0.44 + Math.sin(ang) * 0.16;
          bz = side * 0.58;
          color = Math.sin(ang * 4) > 0 ? jitterColor(220, 74, 52, 24) : jitterColor(232, 230, 224, 20);
        } else {
          // Stay cable from bow tip to mast top
          const t = rand();
          bx = -2.42 + t * 3.20;
          by = 0.72 + t * 1.05;
          bz = (rand() - 0.5) * 0.04;
          color = jitterColor(175, 168, 155, 26);
        }
        baseSize = 0.8 + rand() * 0.55;
      } else {
        // Ambient keel/waterline mist & spray particles around hull perimeter
        const s = rand();
        bx = -2.85 + s * 5.4;
        by = -0.68 + (rand() - 0.5) * 0.28;
        bz = (rand() - 0.5) * 2.1;
        color = rand() < 0.45 ? jitterColor(175, 184, 194, 34) : jitterColor(196, 72, 58, 36);
        baseSize = 0.7 + rand() * 0.6;
        influence = 0.85 + rand() * 0.5;
      }
    }

    return {
      bx, by, bz,
      x: bx, y: by, z: bz,
      life: rand(),
      speed: 0.22 + rand() * 0.42,
      color,
      baseSize,
      influence,
      isHull: rand() < 0.66,
      seed: rand() * 6.283
    };
  }

  for (let i = 0; i < COUNT; i++) {
    particles[i] = sampleBoatPoint(i);
  }

  // Camera orbit state (matches iconic 3/4 bow-port view from @mihemantsable video)
  const state = {
    yaw: 0.50,
    pitch: 0.16,
    dist: isFull ? 4.85 : 4.55,
    targetYaw: 0.50,
    targetPitch: 0.16,
    targetDist: isFull ? 4.85 : 4.55,
    strength: 1.05,
    freq: 0.85,
    decay: 0.48,
    size: 1.35,
    autoOrbit: true,
    burstAmt: 0
  };

  // Pre-warm particle positions along the flow field so frame 0 immediately has crisp boat + organic wispy trails!
  for (let i = 0; i < COUNT; i++) {
    const p = particles[i];
    if (!p.isHull && p.life > 0.18) {
      const drift = (p.life - 0.18) * p.influence * state.strength * 0.85;
      const fn = flowNoise(p.bx, p.by, p.bz, state.freq, 1.2 + p.seed * 0.1);
      p.x = p.bx + fn[0] * drift;
      p.y = p.by + fn[1] * drift;
      p.z = p.bz + fn[2] * drift;
    }
  }

  // Controls UI wiring
  if (isFull) {
    const toggleBtn = host.querySelector('.fb-ctrl-toggle');
    const panel = host.querySelector('.fb-panel');
    const chev = host.querySelector('.fb-chev');
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = panel.hasAttribute('hidden');
      if (open) {
        panel.removeAttribute('hidden');
        toggleBtn.setAttribute('aria-expanded', 'true');
        chev.style.transform = 'rotate(90deg)';
      } else {
        panel.setAttribute('hidden', '');
        toggleBtn.setAttribute('aria-expanded', 'false');
        chev.style.transform = '';
      }
    });

    panel.addEventListener('input', (e) => {
      const inp = e.target;
      const k = inp.dataset.k;
      if (!k) return;
      const v = parseFloat(inp.value);
      state[k] = v;
      const em = panel.querySelector(`em[data-v="${k}"]`);
      if (em) em.textContent = v.toFixed(2);
    });

    panel.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'orbit') {
        state.autoOrbit = !state.autoOrbit;
        btn.classList.toggle('is-on', state.autoOrbit);
      } else if (act === 'burst') {
        state.burstAmt = 1.8;
      } else if (act === 'reset') {
        state.strength = 1.05; state.freq = 0.85; state.decay = 0.48; state.size = 1.15;
        state.targetYaw = 0.62; state.targetPitch = 0.24; state.targetDist = 6.1;
        state.autoOrbit = true;
        panel.querySelector('[data-act="orbit"]').classList.add('is-on');
        ['strength', 'freq', 'decay', 'size'].forEach((k) => {
          const inp = panel.querySelector(`input[data-k="${k}"]`);
          const em = panel.querySelector(`em[data-v="${k}"]`);
          if (inp) inp.value = String(state[k]);
          if (em) em.textContent = state[k].toFixed(2);
        });
      }
    });
  }

  // Orbit drag + wheel zoom
  let dragging = false, lx = 0, ly = 0;
  function onDown(e) {
    if (e.target.closest('.fb-hud-top')) return;
    dragging = true;
    lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    state.targetYaw -= dx * 0.0075;
    state.targetPitch = Math.max(-0.55, Math.min(1.05, state.targetPitch + dy * 0.0065));
  }
  function onUp() { dragging = false; }
  function onWheel(e) {
    if (!isFull) return;
    e.preventDefault();
    state.targetDist = Math.max(3.4, Math.min(10.5, state.targetDist + e.deltaY * 0.0035));
  }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  if (isFull) canvas.addEventListener('wheel', onWheel, { passive: false });

  // Resize observer
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = root.getBoundingClientRect();
    W = Math.max(100, Math.floor(r.width));
    H = Math.max(100, Math.floor(r.height));
    dpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.35) : 1.0;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);

  let rafId = 0, dead = false;
  let lastTs = performance.now();
  let lastDraw = 0;
  let simTime = 0;
  const frameInterval = isFull ? 16 : 36;

  function frame(now) {
    if (dead) return;
    rafId = requestAnimationFrame(frame);
    if (now - lastDraw < frameInterval) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    lastDraw = now;
    simTime += dt;

    if (state.autoOrbit && !dragging) {
      state.targetYaw += dt * (isFull ? 0.16 : 0.22);
    }
    state.yaw += (state.targetYaw - state.yaw) * 0.09;
    state.pitch += (state.targetPitch - state.pitch) * 0.09;
    state.dist += (state.targetDist - state.dist) * 0.09;
    if (state.burstAmt > 0.01) state.burstAmt *= 0.92;
    else state.burstAmt = 0;

    // Pure #000000 black background
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Camera basis
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const camX = state.dist * cp * sy;
    const camY = state.dist * sp + 0.12;
    const camZ = state.dist * cp * cy;

    // Look at (0.05, 0.12, 0)
    const tx = 0.05, ty = 0.12, tz = 0;
    let fx = tx - camX, fy = ty - camY, fz = tz - camZ;
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;

    // Right vector = normalize(cross(forward, up(0,1,0)))
    let rx = -fz, ry = 0, rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;

    // Up vector = cross(right, forward)
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;

    const fovScale = Math.min(W, H) * (isFull ? 1.02 : 1.08);
    const cx = W * 0.5;
    const cyScr = H * 0.53;

    const effStrength = (state.strength + state.burstAmt) * 0.85;
    const effFreq = state.freq;
    const effDecay = state.decay;
    const sizeMul = state.size * (isFull ? 1.05 : 0.88);

    // Update particles & draw in single ultra-fast pass (near-zero allocation)
    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      p.life += dt * p.speed * effDecay;
      if (p.life >= 1) {
        p.life -= 1;
        p.x = p.bx;
        p.y = p.by;
        p.z = p.bz;
      }

      // Hull-anchored particles breathe smoothly over the 3D boat surface so the trawler silhouette
      // stays unmistakably dense & recognizable; stream particles emit and advect into wispy trails!
      if (p.isHull) {
        const fn = flowNoise(p.bx, p.by, p.bz, effFreq * 0.7, simTime * 0.8);
        const ripple = (0.04 + 0.08 * p.life) * Math.min(1.6, effStrength) + state.burstAmt * 0.35;
        p.x = p.bx + fn[0] * ripple;
        p.y = p.by + fn[1] * ripple;
        p.z = p.bz + fn[2] * ripple;
      } else if (p.life > 0.16) {
        const fn = flowNoise(p.x, p.y, p.z, effFreq, simTime);
        const step = dt * effStrength * p.influence * (0.42 + p.life * 0.85);
        p.x += fn[0] * step;
        p.y += fn[1] * step;
        p.z += fn[2] * step;
      } else {
        p.x = p.bx;
        p.y = p.by;
        p.z = p.bz;
      }

      // Project to camera space
      const dx = p.x - camX;
      const dy = p.y - camY;
      const dz = p.z - camZ;
      const vz = dx * fx + dy * fy + dz * fz;
      if (vz < 0.45) continue;

      const vx = dx * rx + dy * ry + dz * rz;
      const vy = dx * ux + dy * uy + dz * uz;
      const invZ = fovScale / vz;
      const sx = cx + vx * invZ;
      const sy = cyScr - vy * invZ;

      if (sx < -6 || sx > W + 6 || sy < -6 || sy > H + 6) continue;

      // Smooth fade-in and fade-out lifecycle curve (hull stays luminous, emitted trails decay cleanly)
      let lifeCurve;
      if (p.isHull) {
        lifeCurve = 0.72 + 0.28 * Math.sin(p.life * Math.PI);
      } else if (p.life < 0.10) {
        lifeCurve = p.life / 0.10;
      } else if (p.life < 0.28) {
        lifeCurve = 1.0;
      } else {
        lifeCurve = Math.max(0, 1 - (p.life - 0.28) / 0.72);
      }

      const alpha = Math.min(1, lifeCurve * Math.min(1, 5.8 / vz));
      if (alpha < 0.05) continue;

      const ptSize = Math.max(1.4, p.baseSize * sizeMul * (4.1 / vz) * (p.isHull ? 1.0 : (0.5 + 0.65 * lifeCurve)));

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (ptSize <= 2.4) {
        ctx.fillRect(sx - ptSize * 0.5, sy - ptSize * 0.5, ptSize, ptSize);
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, ptSize * 0.54, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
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
