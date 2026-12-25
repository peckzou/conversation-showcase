/* ============================================================================
   3DGS Bubble Portals · 高斯溅射气泡传送门 (@lyzzz97 / Gaussian Splat Lite 2.0)
   Replicates William Liu's 3DGS Bubble Portals with 5 seamless parallax worlds:
     1. Hotel Old Mill (sunlit European ochre courtyard)
     2. Stone Alleyway (narrow weathered stone masonry alley + sky slit)
     3. Mossy Stone Rotunda (dim sanctuary, arched columns, mossy ring, fireflies)
     4. Shoji Tea Room (bright Japanese tatami room, backlit shoji grid, lantern)
     5. Hillside Pavilion (sunny green grassy slope, wooden fence, white gazebo)
   Features undulating iridescent soap-bubble portals with live 3D parallax view
   into the destination world, procedural Gaussian splat clouds & floating
   sparkle particles, seamless walk-through transitions, and Gaussian Splat Lite
   2.0 dark glass UI (`#cfff55` electric lime accent, Streaming Splat Budget
   slider, Sound toggle, Reset View).
   ============================================================================ */

window.mountBubblePortals = function mountBubblePortals(host, opts) {
  opts = opts || {};
  const isFull = !!(opts.fullscreen || opts.full);

  const WORLDS = [
    { id: 'oldmill',  name: 'Hotel Old Mill',       zh: '老磨坊庭院' },
    { id: 'alley',    name: 'Stone Alleyway',       zh: '古石小巷' },
    { id: 'rotunda',  name: 'Mossy Stone Rotunda',  zh: '苔藓石穹殿' },
    { id: 'shoji',    name: 'Shoji Tea Room',       zh: '障子茶室' },
    { id: 'pavilion', name: 'Hillside Pavilion',    zh: '晴坡亭台' }
  ];

  host.innerHTML = `
    <div class="bp-root ${isFull ? 'bp-full' : 'bp-card'}">
      <canvas class="bp-canvas"></canvas>
      <div class="bp-reticle" aria-hidden="true"></div>
      ${isFull ? `
        <div class="bp-top-bar">
          <div class="bp-perf">
            <span><b data-fps>60</b> FPS</span>
            <i></i>
            <span><b data-splats>2.5M</b> SPLATS</span>
          </div>
          <button type="button" class="bp-btn" data-act="reset">Reset view</button>
          <button type="button" class="bp-btn bp-btn-ctrl" data-act="toggle-ctrl">Controls</button>
        </div>

        <div class="bp-popover" hidden>
          <div class="bp-pop-head">
            <div>
              <div class="bp-eyebrow">BUBBLE PORTALS</div>
              <div class="bp-pop-title">Controls</div>
            </div>
            <button type="button" class="bp-pop-close" data-act="close-ctrl">×</button>
          </div>
          <div class="bp-sec">
            <div class="bp-sec-lbl">RENDERING</div>
            <div class="bp-slider-head">
              <span>Streaming splat budget</span>
              <em data-budget-val>2.5M</em>
            </div>
            <input class="bp-range" type="range" data-k="budget" min="0.5" max="5.0" step="0.1" value="2.5" />
            <div class="bp-desc">Adjusts procedural 3DGS splat density in real time without reloading.</div>
          </div>
          <div class="bp-sec">
            <div class="bp-sec-lbl">SOUND</div>
            <div class="bp-toggle-row">
              <div>
                <div class="bp-toggle-lbl">Sound</div>
                <div class="bp-desc">Portal shimmer &amp; transition chime.</div>
              </div>
              <button type="button" class="bp-switch is-on" data-act="sound" aria-pressed="true"></button>
            </div>
          </div>
          <div class="bp-pop-foot">
            <span>Changes apply immediately</span>
            <button type="button" class="bp-link-btn" data-act="reset-defaults">Reset defaults</button>
          </div>
        </div>

        <div class="bp-bottom">
          <div class="bp-worlds">
            ${WORLDS.map((w, i) => `<button type="button" class="bp-wbtn ${i === 0 ? 'is-on' : ''}" data-w="${i}">${w.zh}</button>`).join('')}
          </div>
          <button type="button" class="bp-enter-btn" data-act="enter">穿过气泡传送门 →</button>
        </div>
        <div class="bp-meta">
          <span data-scene-meta>Hotel Old Mill → Stone Alleyway · 拖曳环视 · 点击气泡穿行</span>
        </div>
      ` : `
        <div class="bp-card-badge">
          <span class="bp-dot"></span>
          <span data-card-lbl>Hotel Old Mill → Stone Alleyway</span>
        </div>
      `}
    </div>
  `;

  const root = host.querySelector('.bp-root');
  const canvas = host.querySelector('.bp-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  // Pre-bake a soft Gaussian splat sprite (64x64) for crisp painterly 3DGS clouds without shadowBlur
  const splatSprite = document.createElement('canvas');
  splatSprite.width = 64;
  splatSprite.height = 64;
  const sctx = splatSprite.getContext('2d');
  const sg = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sg.addColorStop(0, 'rgba(255,255,255,0.95)');
  sg.addColorStop(0.35, 'rgba(255,255,255,0.52)');
  sg.addColorStop(0.7, 'rgba(255,255,255,0.14)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 64, 64);

  // Deterministic per-world Gaussian splat textures & ambient floating particles
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function genSplats(seed, count, palette) {
    const r = makeRng(seed);
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push({
        u: r(), // normalized horizontal [-0.1..1.1]
        v: r(), // normalized vertical
        rx: 10 + r() * 34,
        ry: 6 + r() * 20,
        rot: (r() - 0.5) * 1.4,
        col: palette[Math.floor(r() * palette.length)],
        a: 0.14 + r() * 0.24,
        depth: 0.3 + r() * 0.9,
        phase: r() * 6.28
      });
    }
    return out;
  }

  function genFireflies(seed, count, colors) {
    const r = makeRng(seed);
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push({
        x: r(), y: r(),
        sp: 0.25 + r() * 0.65,
        ph: r() * 6.28,
        sz: 1.5 + r() * 3.0,
        col: colors[Math.floor(r() * colors.length)]
      });
    }
    return out;
  }

  const WORLD_SPLATS = [
    genSplats(101, 95, ['#d5a66a', '#c1894b', '#8d5b34', '#e8cfa4', '#7e8c68', '#a38972']),
    genSplats(202, 105, ['#7a7670', '#5e5a54', '#948f87', '#44413c', '#6a746c', '#b4afa4']),
    genSplats(303, 95, ['#39423e', '#262d2b', '#4d6146', '#67844d', '#586464', '#98b490']),
    genSplats(404, 85, ['#f3ebd8', '#e5d8b8', '#c6a572', '#8f6942', '#faf5e8', '#d2c29d']),
    genSplats(505, 95, ['#5c8c42', '#7ab14e', '#416c2f', '#a7d274', '#8b6844', '#dcebf6'])
  ];

  const WORLD_DUST = [
    genFireflies(11, 26, ['#ffe7a8', '#fff4d4', '#ffd08a']),
    genFireflies(22, 24, ['#d8f4ff', '#ffe2b8', '#ffffff']),
    genFireflies(33, 52, ['#d8fff5', '#ffffff', '#b8f0c8', '#e4ffe8']),
    genFireflies(44, 28, ['#fff4d2', '#ffdf9e', '#ffffff']),
    genFireflies(55, 26, ['#ffffff', '#eef8c8', '#d2f0ff'])
  ];

  const RIM_SPARKLES = genFireflies(909, 44, ['#ffe39e', '#b6fff2', '#ffd2ef', '#ffffff']);

  // State
  const state = {
    worldIdx: 0,
    nextIdx: 1,
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    budget: 2.5,
    sound: true,
    transitioning: false,
    transT: 0,
    autoTimer: 0
  };

  // Optional gentle WebAudio chime when stepping through a portal
  let audioCtx = null;
  function playPortalChime() {
    if (!state.sound || !isFull) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.0001, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.032, now + i * 0.055 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.55);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.6);
      });
    } catch (_) {}
  }

  function syncLabels() {
    const cur = WORLDS[state.worldIdx];
    const nxt = WORLDS[state.nextIdx];
    const meta = host.querySelector('[data-scene-meta]');
    if (meta) meta.textContent = `${cur.name} → ${nxt.name} · 拖曳环视 · 点击气泡穿行`;
    const clbl = host.querySelector('[data-card-lbl]');
    if (clbl) clbl.textContent = `${cur.name} → ${nxt.name}`;
    host.querySelectorAll('.bp-wbtn').forEach((b) => {
      b.classList.toggle('is-on', Number(b.dataset.w) === state.worldIdx);
    });
  }

  function startPortalTransition(destOverride) {
    if (state.transitioning) return;
    if (typeof destOverride === 'number') {
      if (destOverride === state.worldIdx) return;
      state.nextIdx = destOverride;
      syncLabels();
    }
    state.transitioning = true;
    state.transT = 0;
    state.autoTimer = 0;
    playPortalChime();
  }

  // Wire full UI controls
  if (isFull) {
    const popover = host.querySelector('.bp-popover');
    const budgetVal = host.querySelector('[data-budget-val]');
    const splatsEl = host.querySelector('[data-splats]');
    const rangeEl = host.querySelector('.bp-range');
    const soundBtn = host.querySelector('[data-act="sound"]');

    root.addEventListener('click', (e) => {
      const wbtn = e.target.closest('.bp-wbtn');
      if (wbtn) {
        startPortalTransition(Number(wbtn.dataset.w));
        return;
      }
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'toggle-ctrl') {
        if (popover.hasAttribute('hidden')) popover.removeAttribute('hidden');
        else popover.setAttribute('hidden', '');
      } else if (act === 'close-ctrl') {
        popover.setAttribute('hidden', '');
      } else if (act === 'reset') {
        state.targetYaw = 0;
        state.targetPitch = 0;
      } else if (act === 'enter') {
        startPortalTransition();
      } else if (act === 'sound') {
        state.sound = !state.sound;
        soundBtn.classList.toggle('is-on', state.sound);
        soundBtn.setAttribute('aria-pressed', String(state.sound));
      } else if (act === 'reset-defaults') {
        state.budget = 2.5;
        state.sound = true;
        rangeEl.value = '2.5';
        budgetVal.textContent = '2.5M';
        splatsEl.textContent = '2.5M';
        soundBtn.classList.add('is-on');
      }
    });

    rangeEl.addEventListener('input', () => {
      state.budget = parseFloat(rangeEl.value);
      const txt = state.budget.toFixed(1) + 'M';
      budgetVal.textContent = txt;
      splatsEl.textContent = txt;
    });
  }

  // Pointer drag look-around + click portal to step through
  let dragging = false, moved = false, lx = 0, ly = 0;
  function onDown(e) {
    if (e.target.closest('.bp-top-bar,.bp-popover,.bp-bottom')) return;
    dragging = true; moved = false;
    lx = e.clientX; ly = e.clientY;
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    if (Math.hypot(dx, dy) > 4) moved = true;
    lx = e.clientX; ly = e.clientY;
    state.targetYaw = Math.max(-0.55, Math.min(0.55, state.targetYaw + dx * 0.0022));
    state.targetPitch = Math.max(-0.32, Math.min(0.32, state.targetPitch + dy * 0.0022));
  }
  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    if (!moved && isFull && !e.target.closest('.bp-top-bar,.bp-popover,.bp-bottom')) {
      startPortalTransition();
    }
  }
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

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

  // Draw feathered radial Gaussian Splat puffs on top of each world's 3D perspective architecture
  function drawSplatCloud(wIdx, ox, oy, zoom, t) {
    const list = WORLD_SPLATS[wIdx];
    const count = Math.max(20, Math.min(list.length, Math.round(list.length * (state.budget / 3.4))));
    for (let i = 0; i < count; i++) {
      const s = list[i];
      const px = ((s.u - 0.5) * zoom + 0.5) * W + ox * s.depth;
      const py = ((s.v - 0.5) * zoom + 0.5) * H + oy * s.depth;
      const pulse = 1 + 0.05 * Math.sin(t * 1.4 + s.phase);
      const rx = s.rx * (W / 720) * zoom * pulse;
      const ry = s.ry * (W / 720) * zoom * pulse;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.rot);
      ctx.scale(1, ry / Math.max(1, rx));
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, s.col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = s.a * 0.45;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawDust(wIdx, ox, oy, t) {
    const list = WORLD_DUST[wIdx];
    const count = isFull ? list.length : Math.ceil(list.length * 0.65);
    for (let i = 0; i < count; i++) {
      const d = list[i];
      const px = ((d.x * W + ox * 0.5 + Math.sin(t * d.sp + d.ph) * 18) % W + W) % W;
      const py = ((d.y * H + oy * 0.4 - t * d.sp * 11 + Math.cos(t * 0.9 + d.ph) * 10) % H + H) % H;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.5 + d.ph));
      ctx.globalAlpha = tw * (wIdx === 2 ? 0.9 : 0.62);
      ctx.fillStyle = d.col;
      ctx.beginPath();
      ctx.arc(px, py, d.sz * (isFull ? 1.0 : 0.8), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Render each of the 5 iconic worlds from @lyzzz97's video in 3D perspective
  function renderWorld(wIdx, yaw, pitch, zoom, t) {
    const ox = -yaw * W * 0.42;
    const oy = -pitch * H * 0.36;
    const vpX = W * 0.52 + ox;
    const vpY = H * 0.48 + oy;

    ctx.save();
    if (zoom !== 1) {
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-W * 0.5, -H * 0.5);
    }

    if (wIdx === 0) {
      // WORLD 0: Hotel Old Mill (Sunlit European ochre courtyard)
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
      sky.addColorStop(0, '#5a8dc8');
      sky.addColorStop(0.6, '#99bfe2');
      sky.addColorStop(1, '#dce7ef');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Cobblestone courtyard ground
      const ground = ctx.createLinearGradient(0, vpY, 0, H);
      ground.addColorStop(0, '#a69682');
      ground.addColorStop(0.45, '#8e7d69');
      ground.addColorStop(1, '#6a5b4a');
      ctx.fillStyle = ground;
      ctx.fillRect(0, vpY, W, H - vpY);

      // Perspective stone lines on courtyard
      ctx.strokeStyle = 'rgba(54,42,30,0.25)';
      ctx.lineWidth = 1;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(vpX + i * 28, vpY);
        ctx.lineTo(vpX + i * W * 0.24, H);
        ctx.stroke();
      }
      for (let r = 1; r <= 7; r++) {
        const y = vpY + Math.pow(r / 7, 1.7) * (H - vpY);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Left sunlit ochre stucco building + wooden awning
      ctx.fillStyle = '#c4904d';
      ctx.beginPath();
      ctx.moveTo(ox - W * 0.2, H * 0.08);
      ctx.lineTo(vpX - W * 0.08, vpY - H * 0.24);
      ctx.lineTo(vpX - W * 0.08, vpY + H * 0.14);
      ctx.lineTo(ox - W * 0.2, H * 0.88);
      ctx.closePath();
      ctx.fill();

      // Terracotta roof eaves
      ctx.fillStyle = '#8b4528';
      ctx.beginPath();
      ctx.moveTo(ox - W * 0.2, H * 0.02);
      ctx.lineTo(vpX - W * 0.06, vpY - H * 0.27);
      ctx.lineTo(vpX - W * 0.08, vpY - H * 0.21);
      ctx.lineTo(ox - W * 0.2, H * 0.14);
      ctx.closePath();
      ctx.fill();

      // Wooden courtyard porch awning
      ctx.fillStyle = '#623a22';
      ctx.beginPath();
      ctx.moveTo(ox - W * 0.15, H * 0.32);
      ctx.lineTo(vpX - W * 0.14, vpY - H * 0.02);
      ctx.lineTo(vpX - W * 0.24, vpY + H * 0.02);
      ctx.lineTo(ox - W * 0.18, H * 0.44);
      ctx.closePath();
      ctx.fill();

      // Right sunlit cream/ochre mill tower & wooden gate
      ctx.fillStyle = '#d8b47c';
      ctx.beginPath();
      ctx.moveTo(vpX + W * 0.12, vpY - H * 0.26);
      ctx.lineTo(W + ox + W * 0.25, H * 0.06);
      ctx.lineTo(W + ox + W * 0.25, H * 0.86);
      ctx.lineTo(vpX + W * 0.12, vpY + H * 0.12);
      ctx.closePath();
      ctx.fill();

      // Warm dark rustic wooden double gate in background
      ctx.fillStyle = '#533520';
      ctx.fillRect(vpX - W * 0.06, vpY - H * 0.08, W * 0.16, H * 0.18);
      ctx.strokeStyle = '#382213';
      ctx.lineWidth = 2;
      ctx.strokeRect(vpX - W * 0.06, vpY - H * 0.08, W * 0.16, H * 0.18);

      // Sunlit foliage cluster on upper right
      ctx.fillStyle = '#4e6c36';
      ctx.beginPath();
      ctx.arc(vpX + W * 0.22, vpY - H * 0.26, W * 0.11, 0, Math.PI * 2);
      ctx.arc(vpX + W * 0.30, vpY - H * 0.22, W * 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else if (wIdx === 1) {
      // WORLD 1: Narrow Stone Alleyway
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.48);
      sky.addColorStop(0, '#78b4e8');
      sky.addColorStop(1, '#d8ecf8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Cobblestone alley floor
      const flr = ctx.createLinearGradient(0, vpY, 0, H);
      flr.addColorStop(0, '#6a655e');
      flr.addColorStop(1, '#433f3a');
      ctx.fillStyle = flr;
      ctx.fillRect(0, vpY, W, H - vpY);

      // Left masonry stone wall (tall, warm gray-tan)
      const lw = ctx.createLinearGradient(0, 0, vpX, 0);
      lw.addColorStop(0, '#756e66');
      lw.addColorStop(1, '#4c4843');
      ctx.fillStyle = lw;
      ctx.beginPath();
      ctx.moveTo(ox - W * 0.15, -H * 0.1);
      ctx.lineTo(vpX - W * 0.06, vpY - H * 0.38);
      ctx.lineTo(vpX - W * 0.06, vpY + H * 0.16);
      ctx.lineTo(ox - W * 0.15, H * 1.05);
      ctx.closePath();
      ctx.fill();

      // Right masonry stone wall (cooler shadowed stone)
      const rw = ctx.createLinearGradient(vpX, 0, W, 0);
      rw.addColorStop(0, '#444542');
      rw.addColorStop(1, '#5d5a54');
      ctx.fillStyle = rw;
      ctx.beginPath();
      ctx.moveTo(vpX + W * 0.09, vpY - H * 0.38);
      ctx.lineTo(W + ox + W * 0.15, -H * 0.1);
      ctx.lineTo(W + ox + W * 0.15, H * 1.05);
      ctx.lineTo(vpX + W * 0.09, vpY + H * 0.16);
      ctx.closePath();
      ctx.fill();

      // Iron-barred window on left wall
      ctx.fillStyle = '#252628';
      ctx.beginPath();
      ctx.moveTo(ox + W * 0.08, H * 0.25);
      ctx.lineTo(ox + W * 0.21, H * 0.31);
      ctx.lineTo(ox + W * 0.21, H * 0.56);
      ctx.lineTo(ox + W * 0.08, H * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9b968e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Dark wooden doorway on right wall
      ctx.fillStyle = '#2c221b';
      ctx.beginPath();
      ctx.moveTo(vpX + W * 0.16, vpY - H * 0.08);
      ctx.lineTo(vpX + W * 0.27, vpY - H * 0.14);
      ctx.lineTo(vpX + W * 0.27, vpY + H * 0.30);
      ctx.lineTo(vpX + W * 0.16, vpY + H * 0.21);
      ctx.closePath();
      ctx.fill();

      // Stone masonry courses
      ctx.strokeStyle = 'rgba(26,24,22,0.34)';
      ctx.lineWidth = 1.2;
      for (let k = -4; k <= 5; k++) {
        ctx.beginPath();
        ctx.moveTo(ox - W * 0.1, H * 0.5 + k * H * 0.12);
        ctx.lineTo(vpX - W * 0.06, vpY + k * H * 0.04);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(W + ox + W * 0.1, H * 0.5 + k * H * 0.12);
        ctx.lineTo(vpX + W * 0.09, vpY + k * H * 0.04);
        ctx.stroke();
      }
    } else if (wIdx === 2) {
      // WORLD 2: Mossy Stone Rotunda / Sanctuary (iconic dim vaulted hall with mossy green floor ring)
      const bg = ctx.createRadialGradient(vpX, H * 0.12, 10, vpX, H * 0.5, Math.max(W, H) * 0.85);
      bg.addColorStop(0, '#465458');
      bg.addColorStop(0.35, '#252c2d');
      bg.addColorStop(1, '#111516');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Overhead cool skylight shaft beam
      const beam = ctx.createLinearGradient(vpX, 0, vpX, H * 0.85);
      beam.addColorStop(0, 'rgba(182, 224, 218, 0.24)');
      beam.addColorStop(0.6, 'rgba(142, 198, 174, 0.08)');
      beam.addColorStop(1, 'rgba(142, 198, 174, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(vpX - W * 0.16, 0);
      ctx.lineTo(vpX + W * 0.16, 0);
      ctx.lineTo(vpX + W * 0.34, H * 0.88);
      ctx.lineTo(vpX - W * 0.34, H * 0.88);
      ctx.closePath();
      ctx.fill();

      // Rotunda stone floor
      const flr = ctx.createLinearGradient(0, vpY + H * 0.12, 0, H);
      flr.addColorStop(0, '#2a302d');
      flr.addColorStop(1, '#171b19');
      ctx.fillStyle = flr;
      ctx.fillRect(0, vpY + H * 0.12, W, H);

      // Iconic circular mossy green grass ring in the center of the rotunda floor!
      ctx.save();
      ctx.translate(vpX, vpY + H * 0.30);
      ctx.scale(1, 0.28);
      ctx.strokeStyle = '#5e8842';
      ctx.lineWidth = W * 0.055;
      ctx.beginPath();
      ctx.arc(0, 0, W * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#84b45e';
      ctx.lineWidth = W * 0.018;
      ctx.beginPath();
      ctx.arc(0, 0, W * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#48504b';
      ctx.lineWidth = W * 0.02;
      ctx.beginPath();
      ctx.arc(0, 0, W * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Heavy stone rotunda columns & clerestory arches
      const colPositions = [-0.42, -0.22, -0.05, 0.14, 0.34];
      colPositions.forEach((cp, idx) => {
        const cx = vpX + cp * W;
        const cw = W * (idx === 0 || idx === 4 ? 0.11 : 0.062);
        const cg = ctx.createLinearGradient(cx - cw * 0.5, 0, cx + cw * 0.5, 0);
        cg.addColorStop(0, '#161a1b');
        cg.addColorStop(0.55, '#343b3c');
        cg.addColorStop(1, '#191d1e');
        ctx.fillStyle = cg;
        ctx.fillRect(cx - cw * 0.5, 0, cw, vpY + H * 0.22);
      });
    } else if (wIdx === 3) {
      // WORLD 3: Japanese Tatami / Shoji Tea Room (bright backlit shoji doors, paper lantern, warm scallops)
      ctx.fillStyle = '#ece6d8';
      ctx.fillRect(0, 0, W, H);

      // Ceiling with timber beams
      ctx.fillStyle = '#d4c6ae';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, 0);
      ctx.lineTo(vpX + W * 0.24, vpY - H * 0.28);
      ctx.lineTo(vpX - W * 0.26, vpY - H * 0.28);
      ctx.closePath();
      ctx.fill();

      // Tatami mat floor
      const tat = ctx.createLinearGradient(0, vpY + H * 0.14, 0, H);
      tat.addColorStop(0, '#c8be98');
      tat.addColorStop(1, '#a99d76');
      ctx.fillStyle = tat;
      ctx.fillRect(0, vpY + H * 0.14, W, H);

      // Tatami borders
      ctx.strokeStyle = '#5d5440';
      ctx.lineWidth = 2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(vpX + i * W * 0.14, vpY + H * 0.14);
        ctx.lineTo(vpX + i * W * 0.34, H);
        ctx.stroke();
      }

      // Left backlit Shoji sliding grid doors (warm luminous paper glow!)
      const shojiG = ctx.createLinearGradient(0, H * 0.15, vpX, H * 0.72);
      shojiG.addColorStop(0, '#fffcf2');
      shojiG.addColorStop(1, '#f4ebd4');
      ctx.fillStyle = shojiG;
      ctx.beginPath();
      ctx.moveTo(ox - W * 0.05, H * 0.04);
      ctx.lineTo(vpX - W * 0.06, vpY - H * 0.24);
      ctx.lineTo(vpX - W * 0.06, vpY + H * 0.16);
      ctx.lineTo(ox - W * 0.05, H * 0.90);
      ctx.closePath();
      ctx.fill();

      // Dark wood shoji kumiko lattice lines
      ctx.strokeStyle = '#755336';
      ctx.lineWidth = 2;
      for (let c = 0; c <= 6; c++) {
        const frac = c / 6;
        const x = (ox - W * 0.05) + frac * ((vpX - W * 0.06) - (ox - W * 0.05));
        const yTop = H * 0.04 + frac * ((vpY - H * 0.24) - H * 0.04);
        const yBot = H * 0.90 + frac * ((vpY + H * 0.16) - H * 0.90);
        ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yBot); ctx.stroke();
      }
      for (let r = 0; r <= 5; r++) {
        const f = r / 5;
        ctx.beginPath();
        ctx.moveTo(ox - W * 0.05, H * 0.04 + f * H * 0.86);
        ctx.lineTo(vpX - W * 0.06, (vpY - H * 0.24) + f * H * 0.40);
        ctx.stroke();
      }

      // Back white plaster wall with 3 warm recessed wall-wash light scallops
      ctx.fillStyle = '#ebe4d6';
      ctx.fillRect(vpX - W * 0.06, vpY - H * 0.24, W * 0.56, H * 0.40);
      for (let s = 0; s < 3; s++) {
        const sx = vpX + W * (0.04 + s * 0.15);
        const sc = ctx.createRadialGradient(sx, vpY - H * 0.22, 4, sx, vpY - H * 0.05, W * 0.11);
        sc.addColorStop(0, 'rgba(255, 224, 158, 0.55)');
        sc.addColorStop(1, 'rgba(255, 224, 158, 0)');
        ctx.fillStyle = sc;
        ctx.fillRect(sx - W * 0.12, vpY - H * 0.24, W * 0.24, H * 0.34);
      }

      // Framed calligraphy scroll & floating wood shelf
      ctx.fillStyle = '#3b2e24';
      ctx.fillRect(vpX + W * 0.15, vpY - H * 0.14, W * 0.08, H * 0.16);
      ctx.fillStyle = '#f8f2e4';
      ctx.fillRect(vpX + W * 0.156, vpY - H * 0.13, W * 0.068, H * 0.14);

      // Hanging spherical akari white paper lantern
      const lx = vpX + W * 0.03, ly = vpY - H * 0.14;
      ctx.strokeStyle = '#4c3f34';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 18); ctx.stroke();
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, W * 0.05);
      lg.addColorStop(0, '#fffef7');
      lg.addColorStop(0.7, '#f7e6c4');
      lg.addColorStop(1, '#dfd0b4');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, W * 0.042, 0, Math.PI * 2);
      ctx.fill();

      // Low wooden tea table
      ctx.fillStyle = '#6d4c30';
      ctx.fillRect(vpX - W * 0.02, vpY + H * 0.19, W * 0.22, H * 0.038);
      ctx.fillStyle = '#4a321d';
      ctx.fillRect(vpX + W * 0.01, vpY + H * 0.228, W * 0.018, H * 0.07);
      ctx.fillRect(vpX + W * 0.16, vpY + H * 0.228, W * 0.018, H * 0.07);
    } else {
      // WORLD 4: Sunny Hillside Pavilion (bright green grassy slope, wooden fence, white gazebo)
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.56);
      sky.addColorStop(0, '#4d92dc');
      sky.addColorStop(0.65, '#97c7f0');
      sky.addColorStop(1, '#dceef9');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Distant soft rolling hills
      ctx.fillStyle = '#69945a';
      ctx.beginPath();
      ctx.moveTo(0, vpY + H * 0.05);
      ctx.quadraticCurveTo(W * 0.3 + ox * 0.5, vpY - H * 0.14, W * 0.65 + ox * 0.5, vpY - H * 0.02);
      ctx.quadraticCurveTo(W * 0.88 + ox * 0.5, vpY + H * 0.04, W, vpY - H * 0.04);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fill();

      // Foreground sunlit green grassy slope
      const hill = ctx.createLinearGradient(0, vpY, 0, H);
      hill.addColorStop(0, '#78ab4a');
      hill.addColorStop(0.5, '#598834');
      hill.addColorStop(1, '#3c6222');
      ctx.fillStyle = hill;
      ctx.beginPath();
      ctx.moveTo(0, vpY + H * 0.12);
      ctx.quadraticCurveTo(vpX, vpY - H * 0.05, W, vpY + H * 0.16);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fill();

      // White hillside gazebo / pavilion
      const gx = vpX + W * 0.02, gy = vpY - H * 0.02;
      ctx.fillStyle = '#f4f5f2';
      ctx.beginPath();
      ctx.moveTo(gx - W * 0.11, gy - H * 0.08);
      ctx.lineTo(gx, gy - H * 0.19);
      ctx.lineTo(gx + W * 0.11, gy - H * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dde2dc';
      [-0.08, -0.025, 0.025, 0.08].forEach((off) => {
        ctx.fillRect(gx + off * W - 3, gy - H * 0.08, 6, H * 0.14);
      });
      ctx.fillStyle = '#eceee8';
      ctx.fillRect(gx - W * 0.095, gy + H * 0.02, W * 0.19, H * 0.04);

      // Rustic wooden post-and-rail fence in foreground
      ctx.strokeStyle = '#6d4b2d';
      ctx.lineWidth = Math.max(3, W * 0.008);
      ctx.beginPath();
      ctx.moveTo(ox - W * 0.05, vpY + H * 0.24);
      ctx.lineTo(W + ox + W * 0.05, vpY + H * 0.16);
      ctx.moveTo(ox - W * 0.05, vpY + H * 0.34);
      ctx.lineTo(W + ox + W * 0.05, vpY + H * 0.25);
      ctx.stroke();
      ctx.fillStyle = '#5a3b21';
      for (let p = -1; p <= 5; p++) {
        const px = ox + p * W * 0.22;
        ctx.fillRect(px, vpY + H * 0.16, W * 0.022, H * 0.28);
      }
    }

    // Painterly 3DGS Gaussian Splat puffs + floating dust/fireflies
    drawSplatCloud(wIdx, ox, oy, zoom, t);
    drawDust(wIdx, ox, oy, t);
    ctx.restore();
  }

  // Generate organic wobbling soap-bubble portal contour (Fourier harmonics matching @lyzzz97 keyframes)
  function buildBubblePoints(cx, cy, rx, ry, t, steps) {
    const pts = new Array(steps);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wobble =
        1.0 +
        0.105 * Math.sin(a * 2 + t * 1.15) +
        0.072 * Math.cos(a * 3 - t * 1.48) +
        0.036 * Math.sin(a * 4 + t * 1.95) +
        0.022 * Math.cos(a * 5 - t * 2.3);
      pts[i] = [
        cx + Math.cos(a) * rx * wobble,
        cy + Math.sin(a) * ry * wobble,
        a
      ];
    }
    return pts;
  }

  function traceClosedSmooth(pts) {
    const n = pts.length;
    ctx.beginPath();
    const pLast = pts[n - 1];
    const p0 = pts[0];
    ctx.moveTo((pLast[0] + p0[0]) * 0.5, (pLast[1] + p0[1]) * 0.5);
    for (let i = 0; i < n; i++) {
      const cur = pts[i];
      const nxt = pts[(i + 1) % n];
      ctx.quadraticCurveTo(cur[0], cur[1], (cur[0] + nxt[0]) * 0.5, (cur[1] + nxt[1]) * 0.5);
    }
    ctx.closePath();
  }

  let rafId = 0, dead = false;
  let lastTs = performance.now();
  let lastDraw = 0;
  let simTime = 0;
  let fpsAcc = 0, fpsFrames = 0;
  const fpsEl = host.querySelector('[data-fps]');
  const frameInterval = isFull ? 16 : 38;

  syncLabels();

  function frame(now) {
    if (dead) return;
    rafId = requestAnimationFrame(frame);
    if (now - lastDraw < frameInterval) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    lastDraw = now;
    simTime += dt;

    // Live FPS display in fullscreen
    if (fpsEl) {
      fpsAcc += dt; fpsFrames++;
      if (fpsAcc >= 0.6) {
        fpsEl.textContent = String(Math.min(60, Math.round(fpsFrames / fpsAcc)));
        fpsAcc = 0; fpsFrames = 0;
      }
    }

    // Subtle organic camera breathing when not dragging
    if (!dragging) {
      const idleYaw = Math.sin(simTime * 0.42) * (isFull ? 0.06 : 0.14);
      const idlePitch = Math.cos(simTime * 0.35) * (isFull ? 0.03 : 0.06);
      state.yaw += (state.targetYaw + idleYaw - state.yaw) * 0.08;
      state.pitch += (state.targetPitch + idlePitch - state.pitch) * 0.08;
    } else {
      state.yaw += (state.targetYaw - state.yaw) * 0.16;
      state.pitch += (state.targetPitch - state.pitch) * 0.16;
    }

    // Card preview auto-glides through portals every 7.5s so the showcase stays mesmerizing
    if (!isFull && !state.transitioning) {
      state.autoTimer += dt;
      if (state.autoTimer > 7.5) {
        startPortalTransition();
      }
    }

    // Seamless portal walk-through transition
    let portalScale = 1.0;
    let worldZoom = 1.0;
    if (state.transitioning) {
      state.transT += dt * 1.15;
      const e = state.transT < 0.5
        ? 2 * state.transT * state.transT
        : 1 - Math.pow(-2 * state.transT + 2, 2) / 2;
      portalScale = 1.0 + Math.pow(e, 1.55) * 4.4;
      worldZoom = 1.0 + e * 0.42;
      if (state.transT >= 1.0) {
        state.worldIdx = state.nextIdx;
        state.nextIdx = (state.worldIdx + 1) % WORLDS.length;
        state.transitioning = false;
        state.transT = 0;
        portalScale = 1.0;
        worldZoom = 1.0;
        syncLabels();
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Render outer current world
    renderWorld(state.worldIdx, state.yaw, state.pitch, worldZoom, simTime);

    // 2. Compute floating 3D Bubble Portal screen center & organic wobbling contour
    const pCx = W * 0.54 - state.yaw * W * 0.24 + Math.sin(simTime * 0.7) * W * 0.012;
    const pCy = H * 0.52 - state.pitch * H * 0.20 + Math.cos(simTime * 0.85) * H * 0.014;
    const baseRx = Math.min(W, H) * (isFull ? 0.20 : 0.24) * portalScale;
    const baseRy = Math.min(W, H) * (isFull ? 0.27 : 0.30) * portalScale;
    const pts = buildBubblePoints(pCx, pCy, baseRx, baseRy, simTime, 40);

    // 3. Clip to organic bubble silhouette & render live parallax DESTINATION world inside!
    ctx.save();
    traceClosedSmooth(pts);
    ctx.clip();
    renderWorld(state.nextIdx, state.yaw * 1.15, state.pitch * 1.15, 1.04 + (worldZoom - 1) * 0.35, simTime + 1.7);

    // Subtle soap-bubble interior Fresnel glow around inner rim
    const innerG = ctx.createRadialGradient(pCx, pCy, Math.min(baseRx, baseRy) * 0.52, pCx, pCy, Math.max(baseRx, baseRy) * 1.15);
    innerG.addColorStop(0, 'rgba(255,255,255,0)');
    innerG.addColorStop(0.76, 'rgba(218,242,255,0.06)');
    innerG.addColorStop(0.92, 'rgba(245,198,240,0.22)');
    innerG.addColorStop(1, 'rgba(255,255,255,0.48)');
    ctx.fillStyle = innerG;
    ctx.fillRect(pCx - baseRx * 1.35, pCy - baseRy * 1.35, baseRx * 2.7, baseRy * 2.7);
    ctx.restore();

    // 4. Multi-layer iridescent thin-film soap-bubble rim (pink/lavender -> mint/cyan -> warm peach -> crisp white)
    if (portalScale < 3.6) {
      const rimAlpha = Math.max(0, 1 - (portalScale - 1) / 2.6);
      const irid = ctx.createLinearGradient(
        pCx - baseRx * Math.cos(simTime * 0.5),
        pCy - baseRy * Math.sin(simTime * 0.5),
        pCx + baseRx * Math.cos(simTime * 0.5),
        pCy + baseRy * Math.sin(simTime * 0.5)
      );
      irid.addColorStop(0, `rgba(246, 166, 224, ${0.85 * rimAlpha})`);
      irid.addColorStop(0.32, `rgba(154, 245, 232, ${0.88 * rimAlpha})`);
      irid.addColorStop(0.66, `rgba(255, 226, 168, ${0.86 * rimAlpha})`);
      irid.addColorStop(1, `rgba(214, 186, 255, ${0.88 * rimAlpha})`);

      ctx.save();
      traceClosedSmooth(pts);
      ctx.strokeStyle = irid;
      ctx.lineWidth = (isFull ? 11 : 8) * Math.min(1.4, portalScale);
      ctx.globalAlpha = 0.28 * rimAlpha;
      ctx.stroke();

      ctx.lineWidth = (isFull ? 4.8 : 3.6) * Math.min(1.3, portalScale);
      ctx.globalAlpha = 0.72 * rimAlpha;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${0.92 * rimAlpha})`;
      ctx.lineWidth = isFull ? 1.8 : 1.4;
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.restore();

      // 5. Procedural orbiting sparkle splats around the bubble perimeter
      const spCount = isFull ? RIM_SPARKLES.length : 22;
      for (let i = 0; i < spCount; i++) {
        const sp = RIM_SPARKLES[i];
        const idxFloat = ((sp.x + simTime * 0.045 * sp.sp) % 1) * pts.length;
        const pIdx = Math.floor(idxFloat) % pts.length;
        const pt = pts[pIdx];
        const radialOff = (sp.y - 0.42) * (isFull ? 34 : 20);
        const sx = pt[0] + Math.cos(pt[2]) * radialOff;
        const sy = pt[1] + Math.sin(pt[2]) * radialOff;
        const tw = (0.35 + 0.65 * Math.sin(simTime * 3.1 + sp.ph)) * rimAlpha;
        if (tw <= 0.05) continue;
        ctx.globalAlpha = tw;
        ctx.fillStyle = sp.col;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.sz * (isFull ? 0.95 : 0.75), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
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
      if (audioCtx) { try { audioCtx.close(); } catch (_) {} }
      root.remove();
    }
  };
};
