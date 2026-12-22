(function (global) {
  'use strict';

  // Visibility helper so off-screen animated canvases pause cleanly at 0% CPU/GPU
  function observeVisibility(el, onChange) {
    if (typeof IntersectionObserver !== 'function') {
      onChange(true);
      return { disconnect() {} };
    }
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) onChange(e.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(el);
    return io;
  }

  // =========================================================================
  // 01. VINYL TURNTABLE & LIVE AUDIO SPECTRUM CARD (黑胶声波唱片卡)
  // =========================================================================
  const VINYL_TRACKS = [
    {
      id: 'midnight',
      title: 'Midnight Drizzle',
      artist: 'Minest Press · Side A',
      bpm: 74,
      color: '#c95c3f',
      accent: '#f3d7b4',
      chords: [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0]
      ]
    },
    {
      id: 'kyoto',
      title: 'Kyoto Tram 23:10',
      artist: 'Minest Press · Side B',
      bpm: 82,
      color: '#2c6e5a',
      accent: '#d9ece2',
      chords: [
        [293.66, 349.23, 440.0, 523.25],
        [246.94, 293.66, 392.0, 493.88],
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 277.18, 329.63, 440.0]
      ]
    },
    {
      id: 'fjord',
      title: 'Fjord Morning Mist',
      artist: 'Minest Press · Bonus',
      bpm: 66,
      color: '#385888',
      accent: '#dbe6f7',
      chords: [
        [233.08, 293.66, 349.23, 440.0],
        [196.0, 233.08, 293.66, 349.23],
        [174.61, 220.0, 261.63, 349.23],
        [207.65, 261.63, 311.13, 392.0]
      ]
    }
  ];

  class VinylEngine {
    constructor() {
      this.playing = false;
      this.trackIdx = 0;
      this.rpm = 33;
      this.angle = 0.4;
      this.angVel = 0;
      this.armMix = 0; // 0 = parked, 1 = on vinyl
      this.progress = 0.18;
      this.scratching = false;
      this.ctx = null;
      this.master = null;
      this.crackle = null;
      this.chordTimer = null;
      this.chordStep = 0;
      this.bars = new Float32Array(28);
    }
    get track() {
      return VINYL_TRACKS[this.trackIdx];
    }
    ensureAudio() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;
        this.master.connect(this.ctx.destination);

        // Subtle warm vinyl dust crackle loop
        const len = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const pop = Math.random() < 0.0014 ? (Math.random() * 2 - 1) * 0.55 : 0;
          d[i] = (Math.random() * 2 - 1) * 0.015 + pop;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 2400;
        const cg = this.ctx.createGain();
        cg.gain.value = 0.22;
        src.connect(hp);
        hp.connect(cg);
        cg.connect(this.master);
        src.start();
        this.crackle = src;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    triggerChord() {
      if (!this.playing || !this.ctx) return;
      const now = this.ctx.currentTime;
      const tr = this.track;
      const notes = tr.chords[this.chordStep % tr.chords.length];
      this.chordStep++;
      const pitchScale = this.rpm === 45 ? 1.18 : 1.0;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        sub.type = 'sine';
        osc.frequency.setValueAtTime(freq * pitchScale, now + idx * 0.03);
        sub.frequency.setValueAtTime(freq * pitchScale * 0.5, now + idx * 0.03);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1100, now);
        lp.frequency.exponentialRampToValueAtTime(420, now + 2.1);

        g.gain.setValueAtTime(0.0001, now + idx * 0.03);
        g.gain.linearRampToValueAtTime(0.052, now + idx * 0.03 + 0.09);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.35);

        osc.connect(lp);
        sub.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now + idx * 0.03);
        sub.start(now + idx * 0.03);
        osc.stop(now + 2.45);
        sub.stop(now + 2.45);
      });
    }
    playScratchSound(speed) {
      const ctx = this.ensureAudio();
      if (!ctx || !this.master) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150 + Math.min(480, Math.abs(speed) * 42), now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 900;
      g.gain.setValueAtTime(0.04, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    setPlaying(on) {
      this.playing = on;
      clearInterval(this.chordTimer);
      if (on) {
        const ctx = this.ensureAudio();
        if (ctx && this.master) {
          const now = ctx.currentTime;
          this.master.gain.cancelScheduledValues(now);
          this.master.gain.setTargetAtTime(0.65, now, 0.14);
        }
        this.triggerChord();
        const intervalMs = Math.round((60 / this.track.bpm) * 3000 * (this.rpm === 45 ? 0.82 : 1));
        this.chordTimer = setInterval(() => this.triggerChord(), intervalMs);
      } else if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }
    step(dt) {
      const targetVel = this.playing && !this.scratching ? (this.rpm === 45 ? 2.55 : 1.85) : 0;
      this.angVel += (targetVel - this.angVel) * Math.min(1, dt * 6);
      if (!this.scratching) this.angle += this.angVel * dt;
      const targetArm = this.playing ? 1 : 0;
      this.armMix += (targetArm - this.armMix) * Math.min(1, dt * 5.5);
      if (this.playing && !this.scratching) {
        this.progress = (this.progress + dt * 0.012 * (this.rpm === 45 ? 1.35 : 1)) % 1;
      }
      const t = performance.now() * 0.004;
      for (let i = 0; i < this.bars.length; i++) {
        const base = this.playing
          ? 0.22 +
            0.34 * Math.abs(Math.sin(t * (0.9 + (i % 5) * 0.21) + i * 0.65)) +
            0.26 * Math.abs(Math.cos(t * 1.45 - i * 0.37))
          : 0.06;
        const env = Math.sin(((i + 0.5) / this.bars.length) * Math.PI);
        const target = base * (0.45 + 0.55 * env) + (this.scratching ? 0.35 * Math.random() : 0);
        this.bars[i] += (target - this.bars[i]) * Math.min(1, dt * 14);
      }
    }
  }

  const sharedVinyl = new VinylEngine();

  function mountVinyl(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-vinyl' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<div class="vn-shell">' +
        '<div class="vn-deck">' +
          '<canvas class="vn-canvas" aria-label="互动黑胶唱片：拖拽搓盘，点击播放"></canvas>' +
          '<div class="vn-hint">拖拽唱片可搓盘 · 点击开关唱针</div>' +
        '</div>' +
        '<div class="vn-panel">' +
          '<div class="vn-meta">' +
            '<span class="vn-tag">ANALOG PRESSING</span>' +
            '<strong class="vn-title"></strong>' +
            '<span class="vn-artist"></span>' +
          '</div>' +
          '<canvas class="vn-spec" width="280" height="44" aria-hidden="true"></canvas>' +
          '<div class="vn-controls">' +
            '<button type="button" class="vn-play" aria-label="播放或暂停"></button>' +
            '<button type="button" class="vn-btn vn-prev" aria-label="上一首">‹</button>' +
            '<button type="button" class="vn-btn vn-next" aria-label="下一首">›</button>' +
            '<button type="button" class="vn-rpm"></button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const canvas = container.querySelector('.vn-canvas');
    const specCanvas = container.querySelector('.vn-spec');
    const ctx = canvas.getContext('2d');
    const sctx = specCanvas.getContext('2d');
    const titleEl = container.querySelector('.vn-title');
    const artistEl = container.querySelector('.vn-artist');
    const playBtn = container.querySelector('.vn-play');
    const rpmBtn = container.querySelector('.vn-rpm');
    const hintEl = container.querySelector('.vn-hint');

    function syncUI() {
      const tr = sharedVinyl.track;
      titleEl.textContent = tr.title;
      artistEl.textContent = tr.artist;
      playBtn.textContent = sharedVinyl.playing ? '暂停唱针' : '放下唱针';
      playBtn.classList.toggle('on', sharedVinyl.playing);
      rpmBtn.textContent = sharedVinyl.rpm + ' RPM';
      rpmBtn.classList.toggle('on', sharedVinyl.rpm === 45);
    }
    syncUI();

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const w = Math.max(180, Math.round((r.width || 240) * dpr));
      const h = Math.max(180, Math.round((r.height || 240) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Interactive platter scratching
    let lastAng = 0;
    let lastScratchSfx = 0;
    function pointerAngle(e) {
      const r = canvas.getBoundingClientRect();
      const cx = r.left + r.width * 0.45;
      const cy = r.top + r.height * 0.5;
      return Math.atan2(e.clientY - cy, e.clientX - cx);
    }
    canvas.addEventListener('pointerdown', e => {
      e.stopPropagation();
      hintEl.hidden = true;
      canvas.setPointerCapture(e.pointerId);
      sharedVinyl.scratching = true;
      lastAng = pointerAngle(e);
    });
    canvas.addEventListener('pointermove', e => {
      if (!sharedVinyl.scratching) return;
      const a = pointerAngle(e);
      let da = a - lastAng;
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      sharedVinyl.angle += da;
      lastAng = a;
      const now = performance.now();
      if (Math.abs(da) > 0.04 && now - lastScratchSfx > 60) {
        lastScratchSfx = now;
        sharedVinyl.playScratchSound(da * 60);
      }
    });
    const endScratch = () => { sharedVinyl.scratching = false; };
    canvas.addEventListener('pointerup', endScratch);
    canvas.addEventListener('pointercancel', endScratch);

    container.querySelector('.vn-controls').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      hintEl.hidden = true;
      if (b === playBtn) {
        sharedVinyl.setPlaying(!sharedVinyl.playing);
      } else if (b.classList.contains('vn-prev')) {
        sharedVinyl.trackIdx = (sharedVinyl.trackIdx + VINYL_TRACKS.length - 1) % VINYL_TRACKS.length;
        if (sharedVinyl.playing) sharedVinyl.setPlaying(true);
      } else if (b.classList.contains('vn-next')) {
        sharedVinyl.trackIdx = (sharedVinyl.trackIdx + 1) % VINYL_TRACKS.length;
        if (sharedVinyl.playing) sharedVinyl.setPlaying(true);
      } else if (b === rpmBtn) {
        sharedVinyl.rpm = sharedVinyl.rpm === 33 ? 45 : 33;
        if (sharedVinyl.playing) sharedVinyl.setPlaying(true);
      }
      syncUI();
    });

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.44, cy = H * 0.5;
      const R = Math.min(W * 0.41, H * 0.45);
      const tr = sharedVinyl.track;

      // Platter rim & drop shadow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy + R * 0.04, R * 1.03, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fill();

      // Brushed aluminum platter bezel
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.02, 0, Math.PI * 2);
      ctx.fillStyle = '#31343a';
      ctx.fill();

      // Vinyl disc body
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sharedVinyl.angle);

      const discGrad = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
      discGrad.addColorStop(0, '#17171a');
      discGrad.addColorStop(0.7, '#0d0d10');
      discGrad.addColorStop(1, '#1a1b1f');
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.97, 0, Math.PI * 2);
      ctx.fillStyle = discGrad;
      ctx.fill();

      // Concentric micro-grooves
      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = Math.max(1, R * 0.005);
      for (let r = R * 0.40; r < R * 0.94; r += R * 0.032) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Center label
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = tr.color;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, R * 0.29, 0, Math.PI * 2);
      ctx.strokeStyle = tr.accent;
      ctx.lineWidth = Math.max(1, R * 0.012);
      ctx.stroke();

      // Label marker notch so rotation is unmistakably clear
      ctx.fillStyle = tr.accent;
      ctx.fillRect(-R * 0.02, -R * 0.26, R * 0.04, R * 0.12);
      ctx.beginPath();
      ctx.arc(0, R * 0.16, R * 0.045, 0, Math.PI * 2);
      ctx.fill();

      // Spindle hole
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.048, 0, Math.PI * 2);
      ctx.fillStyle = '#e5e7eb';
      ctx.fill();
      ctx.restore();

      // Anisotropic static light reflection wedges across vinyl grooves
      ctx.save();
      ctx.translate(cx, cy);
      const sheen = ctx.createLinearGradient(-R, -R, R, R);
      sheen.addColorStop(0.0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.42, 'rgba(255,255,255,0.11)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0.01)');
      sheen.addColorStop(0.58, 'rgba(255,255,255,0.09)');
      sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.96, 0, Math.PI * 2);
      ctx.fillStyle = sheen;
      ctx.fill();
      ctx.restore();

      // Tonearm pivot & sweeping brushed aluminum arm
      const px = cx + R * 1.05;
      const py = cy - R * 0.68;
      ctx.beginPath();
      ctx.arc(px, py, R * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#25272c';
      ctx.fill();
      ctx.strokeStyle = '#6c727f';
      ctx.lineWidth = Math.max(1.5, R * 0.02);
      ctx.stroke();

      const armAngle = 0.08 + sharedVinyl.armMix * (0.36 + sharedVinyl.progress * 0.18);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(armAngle);
      // Arm shadow
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = Math.max(3, R * 0.048);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, 6);
      ctx.lineTo(4, R * 1.18);
      ctx.lineTo(-R * 0.18 + 4, R * 1.38 + 6);
      ctx.stroke();

      // Brushed metal arm rod
      ctx.strokeStyle = '#d3d7df';
      ctx.lineWidth = Math.max(2.5, R * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.16);
      ctx.lineTo(0, R * 1.16);
      ctx.lineTo(-R * 0.18, R * 1.36);
      ctx.stroke();

      // Cartridge head
      ctx.fillStyle = '#18191d';
      ctx.fillRect(-R * 0.25, R * 1.30, R * 0.14, R * 0.20);
      ctx.fillStyle = tr.color;
      ctx.fillRect(-R * 0.23, R * 1.44, R * 0.10, R * 0.045);
      ctx.restore();
      ctx.restore();

      // Spectrum bar visualizer
      sctx.clearRect(0, 0, specCanvas.width, specCanvas.height);
      const n = sharedVinyl.bars.length;
      const bw = specCanvas.width / n;
      for (let i = 0; i < n; i++) {
        const v = sharedVinyl.bars[i];
        const bh = Math.max(3, v * (specCanvas.height - 6));
        sctx.fillStyle = sharedVinyl.playing ? tr.color : 'rgba(255,255,255,0.22)';
        sctx.fillRect(i * bw + 1.5, specCanvas.height - bh, Math.max(2, bw - 3), bh);
      }
    }

    let visible = true;
    const io = observeVisibility(container, v => { visible = v; });
    let lastT = performance.now(), rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (visible) {
        sharedVinyl.step(dt);
        draw();
      }
      rafId = requestAnimationFrame(loop);
    }
    draw();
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
  // 02. 3D HOLOGRAPHIC FOIL COLLECTOR CARD (3D 光学全息收藏卡)
  // =========================================================================
  const HOLO_THEMES = [
    { id: 'prism', name: '彩虹全息', serial: 'NO. 042 / 100', title: 'SOLARIS PRISM', sub: 'OPTICAL FOIL ARCHIVE · 2026' },
    { id: 'titanium', name: '钛金拉丝', serial: 'NO. 007 / 050', title: 'TITANIUM MONOLITH', sub: 'ANODIZED ALLOY SERIES · TI-64' },
    { id: 'aurora', name: '极光液态', serial: 'NO. 089 / 100', title: 'BOREALIS VEIL', sub: 'DIFFRACTION EDITION · 68°N' }
  ];

  const sharedHolo = { themeIdx: 0, flipped: false };

  function mountHolo(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-holo' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<div class="hl-scene">' +
        '<div class="hl-card" role="button" tabindex="0" aria-label="3D 全息卡片：移动指针倾斜反光，点击翻转背面">' +
          '<div class="hl-face hl-front">' +
            '<div class="hl-pattern"></div>' +
            '<div class="hl-foil"></div>' +
            '<div class="hl-glare"></div>' +
            '<div class="hl-content">' +
              '<div class="hl-row"><span>MINEST ARCHIVE</span><span class="hl-serial"></span></div>' +
              '<div class="hl-emblem">' +
                '<svg viewBox="0 0 120 120" fill="none" aria-hidden="true">' +
                  '<circle cx="60" cy="60" r="46" stroke="currentColor" stroke-width="1.2" opacity=".55"/>' +
                  '<circle cx="60" cy="60" r="34" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>' +
                  '<polygon points="60,16 74,46 104,60 74,74 60,104 46,74 16,60 46,46" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity=".14"/>' +
                  '<circle cx="60" cy="60" r="7" fill="currentColor"/>' +
                '</svg>' +
              '</div>' +
              '<div class="hl-foot"><strong class="hl-title"></strong><span class="hl-sub"></span></div>' +
            '</div>' +
          '</div>' +
          '<div class="hl-face hl-back">' +
            '<div class="hl-foil"></div>' +
            '<div class="hl-back-inner">' +
              '<div class="hl-row"><span>AUTHENTICITY SEAL</span><span>VERIFIED</span></div>' +
              '<p class="hl-quote">“每一道入射角，都会折出不同的光谱记忆。”</p>' +
              '<div class="hl-barcode" aria-hidden="true"></div>' +
              '<div class="hl-row"><span>CRAFTED IN MINEST</span><span>TAP TO FLIP</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="hl-controls">' +
        HOLO_THEMES.map((t, i) => '<button type="button" class="rg-pill" data-theme="' + i + '">' + t.name + '</button>').join('') +
        '<button type="button" class="rg-pill hl-flip-btn">翻转背面</button>' +
      '</div>';

    const card = container.querySelector('.hl-card');
    const scene = container.querySelector('.hl-scene');
    const serialEl = container.querySelector('.hl-serial');
    const titleEl = container.querySelector('.hl-title');
    const subEl = container.querySelector('.hl-sub');
    const flipBtn = container.querySelector('.hl-flip-btn');
    const themeBtns = [...container.querySelectorAll('[data-theme]')];

    function syncUI() {
      const th = HOLO_THEMES[sharedHolo.themeIdx];
      card.dataset.theme = th.id;
      card.classList.toggle('is-flipped', sharedHolo.flipped);
      serialEl.textContent = th.serial;
      titleEl.textContent = th.title;
      subEl.textContent = th.sub;
      flipBtn.textContent = sharedHolo.flipped ? '翻回正面' : '翻转背面';
      themeBtns.forEach((b, i) => b.classList.toggle('on', i === sharedHolo.themeIdx));
    }
    syncUI();

    // Smooth spring-interpolated tilt physics
    let tx = 0, ty = 0, rx = 0, ry = 0, px = 50, py = 50, hovered = false;
    let visible = true;
    const io = observeVisibility(container, v => { visible = v; });

    scene.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      hovered = true;
      tx = -ny * 18;
      ty = nx * 22;
      px = (nx * 0.5 + 0.5) * 100;
      py = (ny * 0.5 + 0.5) * 100;
    });
    scene.addEventListener('pointerleave', () => {
      hovered = false;
      tx = 0;
      ty = 0;
    });
    card.addEventListener('click', e => {
      e.stopPropagation();
      sharedHolo.flipped = !sharedHolo.flipped;
      syncUI();
    });

    container.querySelector('.hl-controls').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.theme !== undefined) {
        sharedHolo.themeIdx = Number(b.dataset.theme);
      } else if (b === flipBtn) {
        sharedHolo.flipped = !sharedHolo.flipped;
      }
      syncUI();
    });

    let rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      if (visible) {
        if (!hovered) {
          const t = now * 0.0012;
          tx = Math.sin(t) * 6.5;
          ty = Math.cos(t * 0.85) * 9.5;
          px = 50 + Math.cos(t * 0.85) * 28;
          py = 50 + Math.sin(t) * 24;
        }
        rx += (tx - rx) * 0.14;
        ry += (ty - ry) * 0.14;
        const baseY = sharedHolo.flipped ? 180 : 0;
        card.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + (baseY + ry).toFixed(2) + 'deg)';
        card.style.setProperty('--mx', px.toFixed(1) + '%');
        card.style.setProperty('--my', py.toFixed(1) + '%');
        card.style.setProperty('--ang', (115 + ry * 3.2).toFixed(1) + 'deg');
      }
      rafId = requestAnimationFrame(loop);
    }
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
  // 03. POLAROID SHAKE-TO-DEVELOP INSTANT FILM CARD (拍立得摇晃显影卡)
  // =========================================================================
  const POLAROID_SHOTS = [
    { imgIdx: 1, caption: 'Braies · 06:12 AM', date: 'DEC 22' },
    { imgIdx: 2, caption: 'Yosemite Valley', date: 'DEC 19' },
    { imgIdx: 0, caption: 'Isle of Skye · Mist', date: 'DEC 14' }
  ];

  const sharedPolaroid = {
    shotIdx: 0,
    dev: 0.22, // 0 = dark unexposed, 1 = fully developed
    lightLeak: true,
    caption: POLAROID_SHOTS[0].caption
  };

  function playShutterAudio() {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const now = ctx.currentTime;
      // Mechanical shutter click
      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = 0.28;
      src.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      // Film ejection motor whir
      const osc = ctx.createOscillator();
      const mg = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(170, now + 0.05);
      osc.frequency.linearRampToValueAtTime(130, now + 0.42);
      mg.gain.setValueAtTime(0.001, now);
      mg.gain.linearRampToValueAtTime(0.035, now + 0.07);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 600;
      osc.connect(lp);
      lp.connect(mg);
      mg.connect(ctx.destination);
      osc.start(now + 0.05);
      osc.stop(now + 0.46);
      setTimeout(() => ctx.close().catch(() => {}), 700);
    } catch {}
  }

  function mountPolaroid(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-polaroid' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<div class="pl-flash"></div>' +
      '<div class="pl-wrap">' +
        '<div class="pl-print">' +
          '<div class="pl-photo-box">' +
            '<img class="pl-img" draggable="false" alt="拍立得显影照片">' +
            '<div class="pl-chem"></div>' +
            '<div class="pl-leak"></div>' +
            '<div class="pl-grain"></div>' +
          '</div>' +
          '<div class="pl-chin">' +
            '<input class="pl-caption" maxlength="28" aria-label="编辑拍立得手写备注">' +
            '<span class="pl-date"></span>' +
          '</div>' +
        '</div>' +
        '<div class="pl-meter"><span>显影进度</span><div class="pl-bar"><i></i></div><b class="pl-pct"></b></div>' +
      '</div>' +
      '<div class="pl-controls">' +
        '<button type="button" class="rg-pill pl-shoot on">按下快门重拍</button>' +
        '<button type="button" class="rg-pill pl-shake">晃动加速显影</button>' +
        '<button type="button" class="rg-pill pl-leak-btn">暖光漏光</button>' +
        '<button type="button" class="rg-pill pl-save">保存相纸</button>' +
      '</div>';

    const printEl = container.querySelector('.pl-print');
    const imgEl = container.querySelector('.pl-img');
    const chemEl = container.querySelector('.pl-chem');
    const leakEl = container.querySelector('.pl-leak');
    const capEl = container.querySelector('.pl-caption');
    const dateEl = container.querySelector('.pl-date');
    const barFill = container.querySelector('.pl-bar i');
    const pctEl = container.querySelector('.pl-pct');
    const flashEl = container.querySelector('.pl-flash');
    const leakBtn = container.querySelector('.pl-leak-btn');

    function applyVisual() {
      const shot = POLAROID_SHOTS[sharedPolaroid.shotIdx];
      const pool = options.images || global.images;
      const src = (pool && pool[shot.imgIdx]) || '';
      if (src && imgEl.getAttribute('src') !== src) imgEl.src = src;
      dateEl.textContent = shot.date;
      if (document.activeElement !== capEl) capEl.value = sharedPolaroid.caption;

      const d = Math.max(0, Math.min(1, sharedPolaroid.dev));
      // Chemical transition from dark blue-brown latent print -> rich warm instant film
      const bright = 0.14 + d * 0.88;
      const sat = 0.08 + Math.pow(d, 1.3) * 1.04;
      const sepia = (1 - d) * 0.55 + 0.08;
      const blur = (1 - d) * 4.5;
      imgEl.style.filter =
        'brightness(' + bright.toFixed(2) + ') saturate(' + sat.toFixed(2) + ') sepia(' + sepia.toFixed(2) + ') contrast(' + (0.78 + d * 0.28).toFixed(2) + ') blur(' + blur.toFixed(2) + 'px)';
      chemEl.style.opacity = ((1 - d) * 0.84).toFixed(2);
      leakEl.style.opacity = sharedPolaroid.lightLeak ? (0.28 + d * 0.42).toFixed(2) : '0';
      barFill.style.width = Math.round(d * 100) + '%';
      pctEl.textContent = d >= 0.99 ? '显影完成' : Math.round(d * 100) + '% · 划动相纸摇晃';
      leakBtn.classList.toggle('on', sharedPolaroid.lightLeak);
    }
    applyVisual();

    // Shake by moving cursor across the print
    let lastX = null, tilt = 0;
    printEl.addEventListener('pointermove', e => {
      if (lastX !== null) {
        const dx = e.clientX - lastX;
        const speed = Math.min(35, Math.abs(dx));
        if (speed > 3 && sharedPolaroid.dev < 1) {
          sharedPolaroid.dev = Math.min(1, sharedPolaroid.dev + speed * 0.0028);
          tilt = Math.max(-7, Math.min(7, dx * 0.35));
          printEl.style.transform = 'rotate(' + tilt.toFixed(1) + 'deg) scale(1.015)';
          applyVisual();
        }
      }
      lastX = e.clientX;
    });
    printEl.addEventListener('pointerleave', () => {
      lastX = null;
      printEl.style.transform = '';
    });

    capEl.addEventListener('click', e => e.stopPropagation());
    capEl.addEventListener('input', e => {
      e.stopPropagation();
      sharedPolaroid.caption = e.target.value;
    });

    function savePolaroidPNG() {
      const out = document.createElement('canvas');
      out.width = 720;
      out.height = 860;
      const c = out.getContext('2d');
      c.fillStyle = '#faf7f1';
      c.fillRect(0, 0, out.width, out.height);
      c.save();
      c.beginPath();
      c.rect(48, 48, 624, 624);
      c.clip();
      const iw = imgEl.naturalWidth || 624, ih = imgEl.naturalHeight || 624;
      const scale = Math.max(624 / iw, 624 / ih);
      const dw = iw * scale, dh = ih * scale;
      c.filter = imgEl.style.filter || 'none';
      c.drawImage(imgEl, 48 + (624 - dw) / 2, 48 + (624 - dh) / 2, dw, dh);
      c.filter = 'none';
      if (sharedPolaroid.lightLeak) {
        const lg = c.createLinearGradient(48, 48, 360, 420);
        lg.addColorStop(0, 'rgba(255,142,74,0.34)');
        lg.addColorStop(0.5, 'rgba(255,90,60,0.10)');
        lg.addColorStop(1, 'rgba(255,142,74,0)');
        c.fillStyle = lg;
        c.fillRect(48, 48, 624, 624);
      }
      c.restore();
      c.fillStyle = '#332e28';
      c.font = 'italic 30px Georgia, "Songti SC", serif';
      c.fillText(sharedPolaroid.caption || 'Minest Instant', 54, 772);
      c.fillStyle = '#8b8378';
      c.font = '600 18px ui-monospace, monospace';
      c.fillText(POLAROID_SHOTS[sharedPolaroid.shotIdx].date, 588, 772);
      const a = document.createElement('a');
      a.href = out.toDataURL('image/png');
      a.download = 'minest-polaroid-' + Date.now() + '.png';
      a.click();
    }

    container.querySelector('.pl-controls').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('pl-shoot')) {
        sharedPolaroid.shotIdx = (sharedPolaroid.shotIdx + 1) % POLAROID_SHOTS.length;
        sharedPolaroid.caption = POLAROID_SHOTS[sharedPolaroid.shotIdx].caption;
        sharedPolaroid.dev = 0.04;
        playShutterAudio();
        flashEl.classList.remove('go');
        void flashEl.offsetWidth;
        flashEl.classList.add('go');
        printEl.classList.remove('eject');
        void printEl.offsetWidth;
        printEl.classList.add('eject');
        applyVisual();
      } else if (b.classList.contains('pl-shake')) {
        sharedPolaroid.dev = Math.min(1, sharedPolaroid.dev + 0.24);
        printEl.classList.remove('wiggle');
        void printEl.offsetWidth;
        printEl.classList.add('wiggle');
        applyVisual();
      } else if (b === leakBtn) {
        sharedPolaroid.lightLeak = !sharedPolaroid.lightLeak;
        applyVisual();
      } else if (b.classList.contains('pl-save')) {
        savePolaroidPNG();
      }
    });

    // Gentle natural chemical developing over time while visible
    let visible = true;
    const io = observeVisibility(container, v => { visible = v; });
    const tick = setInterval(() => {
      if (visible && sharedPolaroid.dev < 1) {
        sharedPolaroid.dev = Math.min(1, sharedPolaroid.dev + 0.009);
        applyVisual();
      }
    }, 260);

    return {
      destroy() {
        clearInterval(tick);
        io.disconnect();
      }
    };
  }

  // =========================================================================
  // 04. LIQUID MARBLE & INK FLOW SIMULATION (液态墨韵流沙卡)
  // =========================================================================
  const FLUID_PALETTES = [
    { id: 'jade', name: '翠玉松烟', bg: '#0c1614', colors: ['#155e4a', '#2ea884', '#c9e6d8', '#d9a452', '#10352c'] },
    { id: 'amber', name: '落日熔金', bg: '#1a110d', colors: ['#b84220', '#e37b3b', '#f5cb78', '#5e2318', '#f6ead4'] },
    { id: 'abyss', name: '深海极光', bg: '#08121f', colors: ['#143b6b', '#1e7ba6', '#67d4c8', '#b8e8f2', '#0b2242'] },
    { id: 'sakura', name: '樱雾奶霜', bg: '#1e161a', colors: ['#c86b82', '#e8a2b2', '#f7e5dc', '#7e485d', '#e4b88c'] }
  ];

  const FLUID_S = 220;
  class FluidState {
    constructor() {
      this.paletteIdx = 0;
      this.paused = false;
      this.drops = [];
      this.swirls = [];
      this.seed();
    }
    get palette() {
      return FLUID_PALETTES[this.paletteIdx];
    }
    seed() {
      this.drops = [];
      this.swirls = [];
      const cols = this.palette.colors;
      for (let i = 0; i < 24; i++) {
        this.drops.push({
          x: 0.14 + Math.random() * 0.72,
          y: 0.14 + Math.random() * 0.72,
          r: 0.09 + Math.random() * 0.16,
          col: cols[i % cols.length],
          vx: (Math.random() - 0.5) * 0.04,
          vy: (Math.random() - 0.5) * 0.04,
          phase: Math.random() * Math.PI * 2,
          seed: Math.random() * 10
        });
      }
    }
    addBloom(nx, ny) {
      const cols = this.palette.colors;
      const col = cols[Math.floor(Math.random() * cols.length)];
      this.drops.push({
        x: nx,
        y: ny,
        r: 0.04,
        targetR: 0.13 + Math.random() * 0.09,
        col,
        vx: (Math.random() - 0.5) * 0.05,
        vy: (Math.random() - 0.5) * 0.05,
        phase: Math.random() * Math.PI * 2,
        seed: Math.random() * 10
      });
      if (this.drops.length > 42) this.drops.shift();
    }
    stir(nx, ny, dx, dy) {
      for (const d of this.drops) {
        const rx = d.x - nx, ry = d.y - ny;
        const dist2 = rx * rx + ry * ry + 0.014;
        const inf = Math.min(1, 0.022 / dist2);
        d.vx += dx * inf * 0.9;
        d.vy += dy * inf * 0.9;
      }
      this.swirls.push({ x: nx, y: ny, dx: dx * 3.5, dy: dy * 3.5, life: 1.0 });
      if (this.swirls.length > 28) this.swirls.shift();
    }
    step(dt) {
      if (this.paused) return;
      const t = performance.now() * 0.00055;
      for (const d of this.drops) {
        if (d.targetR && d.r < d.targetR) d.r += (d.targetR - d.r) * Math.min(1, dt * 5);
        // Smooth curl-like ambient flow field
        const fx = Math.sin(d.y * 5.2 + t + d.phase) * 0.045;
        const fy = Math.cos(d.x * 4.8 - t * 1.1 + d.phase) * 0.045;
        d.vx = d.vx * 0.965 + fx * dt;
        d.vy = d.vy * 0.965 + fy * dt;
        d.x += d.vx * dt * 2.4;
        d.y += d.vy * dt * 2.4;
        if (d.x < -0.1) d.x = 1.1;
        if (d.x > 1.1) d.x = -0.1;
        if (d.y < -0.1) d.y = 1.1;
        if (d.y > 1.1) d.y = -0.1;
      }
      for (const s of this.swirls) s.life -= dt * 0.65;
      this.swirls = this.swirls.filter(s => s.life > 0);
    }
  }

  const sharedFluid = new FluidState();

  function mountFluid(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-fluid' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<canvas class="fl-canvas" aria-label="液态墨韵互动画布：拖拽搅动流墨，轻点滴入颜料"></canvas>' +
      '<div class="fl-hint">拖拽搅动墨韵 · 轻点滴入新色</div>' +
      '<div class="fl-controls">' +
        FLUID_PALETTES.map((p, i) => '<button type="button" class="rg-pill" data-pal="' + i + '">' + p.name + '</button>').join('') +
        '<button type="button" class="rg-pill fl-pause">定格</button>' +
        '<button type="button" class="rg-pill fl-save">保存画作</button>' +
      '</div>';

    const canvas = container.querySelector('.fl-canvas');
    const ctx = canvas.getContext('2d');
    const hintEl = container.querySelector('.fl-hint');
    const pauseBtn = container.querySelector('.fl-pause');
    const palBtns = [...container.querySelectorAll('[data-pal]')];

    // Offscreen trail buffer for silky liquid marbling veins
    const buf = document.createElement('canvas');
    buf.width = 480;
    buf.height = 300;
    const bctx = buf.getContext('2d');

    function syncUI() {
      palBtns.forEach((b, i) => b.classList.toggle('on', i === sharedFluid.paletteIdx));
      pauseBtn.textContent = sharedFluid.paused ? '继续流动' : '定格';
      pauseBtn.classList.toggle('on', sharedFluid.paused);
    }
    syncUI();

    function resize() {
      const r = container.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const w = Math.max(240, Math.round((r.width || 620) * dpr));
      const h = Math.max(180, Math.round((r.height || 380) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        buf.width = Math.max(240, Math.round(w * 0.65));
        buf.height = Math.max(180, Math.round(h * 0.65));
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let down = false, moved = false, lastPt = null;
    function normPt(e) {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    }
    canvas.addEventListener('pointerdown', e => {
      e.stopPropagation();
      hintEl.hidden = true;
      canvas.setPointerCapture(e.pointerId);
      down = true;
      moved = false;
      lastPt = normPt(e);
    });
    canvas.addEventListener('pointermove', e => {
      if (!down || !lastPt) return;
      const pt = normPt(e);
      const dx = pt[0] - lastPt[0], dy = pt[1] - lastPt[1];
      if (Math.hypot(dx, dy) > 0.004) {
        moved = true;
        sharedFluid.stir(pt[0], pt[1], dx * 12, dy * 12);
        lastPt = pt;
      }
    });
    const endStir = () => {
      if (down && !moved && lastPt) sharedFluid.addBloom(lastPt[0], lastPt[1]);
      down = false;
      lastPt = null;
    };
    canvas.addEventListener('pointerup', endStir);
    canvas.addEventListener('pointercancel', () => { down = false; lastPt = null; });

    container.querySelector('.fl-controls').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      hintEl.hidden = true;
      if (b.dataset.pal !== undefined) {
        sharedFluid.paletteIdx = Number(b.dataset.pal);
        sharedFluid.seed();
        syncUI();
      } else if (b === pauseBtn) {
        sharedFluid.paused = !sharedFluid.paused;
        syncUI();
      } else if (b.classList.contains('fl-save')) {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'minest-fluid-' + sharedFluid.palette.id + '.png';
        a.click();
      }
    });

    function render(now) {
      const W = buf.width, H = buf.height;
      const pal = sharedFluid.palette;
      bctx.globalCompositeOperation = 'source-over';
      bctx.fillStyle = pal.bg;
      bctx.fillRect(0, 0, W, H);

      const t = now * 0.0008;
      // Layered metaball-like organic liquid silk blobs with screen/lighter blend for luminous marble ribbons
      for (let i = 0; i < sharedFluid.drops.length; i++) {
        const d = sharedFluid.drops[i];
        const x = d.x * W, y = d.y * H;
        const rx = d.r * Math.max(W, H) * (1.0 + 0.16 * Math.sin(t + d.phase));
        const ry = rx * (0.76 + 0.24 * Math.cos(t * 0.8 + d.seed));
        const ang = Math.atan2(d.vy, d.vx) + Math.sin(t * 0.6 + d.phase) * 0.4;

        bctx.save();
        bctx.translate(x, y);
        bctx.rotate(ang);
        bctx.scale(1.22, 0.82);
        const g = bctx.createRadialGradient(0, 0, rx * 0.06, 0, 0, rx);
        g.addColorStop(0.0, d.col);
        g.addColorStop(0.55, d.col + 'cc');
        g.addColorStop(1.0, d.col + '00');
        bctx.fillStyle = g;
        bctx.globalCompositeOperation = i % 3 === 0 ? 'screen' : 'source-over';
        bctx.beginPath();
        bctx.arc(0, 0, rx, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }

      // Luminous gilded silk veins tracing active stir currents
      bctx.save();
      bctx.globalCompositeOperation = 'lighter';
      for (const s of sharedFluid.swirls) {
        const gx = s.x * W, gy = s.y * H;
        const r = (24 + (1 - s.life) * 60);
        const g = bctx.createRadialGradient(gx, gy, 1, gx, gy, r);
        g.addColorStop(0, 'rgba(255,255,255,' + (s.life * 0.28).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        bctx.fillStyle = g;
        bctx.beginPath();
        bctx.arc(gx, gy, r, 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.restore();

      // Composite smoothly onto main display canvas with subtle glass contour lines
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(buf, 0, 0, canvas.width, canvas.height);

      // Fine liquid contour ripples for Suminagashi marbling elegance
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = Math.max(1, canvas.width * 0.0018);
      for (let i = 0; i < 6; i++) {
        const d = sharedFluid.drops[i * 3 % sharedFluid.drops.length];
        if (!d) continue;
        ctx.beginPath();
        ctx.ellipse(
          d.x * canvas.width,
          d.y * canvas.height,
          d.r * canvas.width * 0.62,
          d.r * canvas.height * 0.48,
          Math.sin(t + i) * 0.8,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    let visible = true;
    const io = observeVisibility(container, v => { visible = v; });
    let lastT = performance.now(), rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (visible) {
        sharedFluid.step(dt);
        render(now);
      }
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
  // 05. ARCHITECTURAL SUNDIAL & LIVE CAST-SHADOW CARD (光影建筑日晷卡)
  // =========================================================================
  const sharedSundial = { hour: 16.4, auto: false };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpRGB(c1, c2, t) {
    return 'rgb(' +
      Math.round(lerp(c1[0], c2[0], t)) + ',' +
      Math.round(lerp(c1[1], c2[1], t)) + ',' +
      Math.round(lerp(c1[2], c2[2], t)) + ')';
  }
  function sampleSkyPalette(h) {
    // Keyframes across 24h cycle: [hour, topRGB, botRGB, sunRGB, wallRGB, shadeRGB, nightAmt]
    const keys = [
      [0,  [14, 20, 38],   [28, 38, 66],    [205, 218, 248], [62, 68, 86],    [20, 26, 44],   1.0],
      [5.5,[42, 48, 82],   [198, 126, 112], [255, 178, 126], [176, 134, 122], [68, 64, 92],   0.45],
      [8.5,[96, 152, 212], [216, 232, 245], [255, 246, 224], [242, 233, 218], [134, 146, 168],0.0],
      [12.5,[68, 134, 206],[198, 226, 246], [255, 253, 242], [248, 244, 236], [128, 145, 172],0.0],
      [17.2,[82, 102, 152],[242, 158, 102], [255, 184, 98],  [238, 176, 132], [88, 72, 98],   0.18],
      [19.8,[26, 32, 62],  [92, 68, 96],    [224, 170, 154], [108, 94, 112],  [34, 34, 58],   0.82],
      [24, [14, 20, 38],   [28, 38, 66],    [205, 218, 248], [62, 68, 86],    [20, 26, 44],   1.0]
    ];
    let i = 0;
    while (i < keys.length - 2 && h > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1];
    const t = Math.max(0, Math.min(1, (h - a[0]) / Math.max(0.001, b[0] - a[0])));
    return {
      top: lerpRGB(a[1], b[1], t),
      bot: lerpRGB(a[2], b[2], t),
      sun: lerpRGB(a[3], b[3], t),
      wall: lerpRGB(a[4], b[4], t),
      shade: lerpRGB(a[5], b[5], t),
      night: lerp(a[6], b[6], t)
    };
  }

  function formatHour(h) {
    const hh = Math.floor(h) % 24;
    const mm = Math.floor((h - Math.floor(h)) * 60);
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  function phaseLabel(h) {
    if (h < 5.2 || h >= 20.5) return '静夜月影';
    if (h < 7.5) return '破晓微光';
    if (h < 11.2) return '晨间斜阳';
    if (h < 14.5) return '正午晴影';
    if (h < 18.2) return '黄金时刻';
    return '暮色蓝调';
  }

  function mountSundial(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-sundial' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<canvas class="sd-canvas" aria-label="光影建筑日晷：横向拖动天空调整太阳高度与光影"></canvas>' +
      '<div class="sd-hud">' +
        '<div class="sd-time-wrap"><strong class="sd-time"></strong><span class="sd-phase"></span></div>' +
        '<div class="sd-presets">' +
          '<button type="button" class="rg-pill" data-h="6.2">破晓</button>' +
          '<button type="button" class="rg-pill" data-h="12.2">正午</button>' +
          '<button type="button" class="rg-pill" data-h="16.8">黄金</button>' +
          '<button type="button" class="rg-pill" data-h="21.5">月夜</button>' +
          '<button type="button" class="rg-pill sd-auto">流逝</button>' +
        '</div>' +
      '</div>' +
      '<div class="sd-slider-row">' +
        '<input type="range" class="sd-range" min="0" max="23.95" step="0.05" aria-label="调节时间">' +
      '</div>';

    const canvas = container.querySelector('.sd-canvas');
    const ctx = canvas.getContext('2d');
    const timeEl = container.querySelector('.sd-time');
    const phaseEl = container.querySelector('.sd-phase');
    const rangeEl = container.querySelector('.sd-range');
    const autoBtn = container.querySelector('.sd-auto');

    function syncUI() {
      timeEl.textContent = formatHour(sharedSundial.hour);
      phaseEl.textContent = phaseLabel(sharedSundial.hour);
      rangeEl.value = sharedSundial.hour.toFixed(2);
      autoBtn.classList.toggle('on', sharedSundial.auto);
    }
    syncUI();

    function resize() {
      const r = container.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const w = Math.max(240, Math.round((r.width || 620) * dpr));
      const h = Math.max(180, Math.round((r.height || 380) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Drag directly across sky to scrub sun position!
    let dragging = false;
    function setFromPointer(e) {
      const r = canvas.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      sharedSundial.hour = t * 23.95;
      sharedSundial.auto = false;
      syncUI();
    }
    canvas.addEventListener('pointerdown', e => {
      e.stopPropagation();
      canvas.setPointerCapture(e.pointerId);
      dragging = true;
      setFromPointer(e);
    });
    canvas.addEventListener('pointermove', e => { if (dragging) setFromPointer(e); });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    rangeEl.addEventListener('click', e => e.stopPropagation());
    rangeEl.addEventListener('input', e => {
      e.stopPropagation();
      sharedSundial.hour = Number(e.target.value);
      sharedSundial.auto = false;
      syncUI();
    });
    container.querySelector('.sd-presets').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b === autoBtn) {
        sharedSundial.auto = !sharedSundial.auto;
      } else if (b.dataset.h !== undefined) {
        sharedSundial.hour = Number(b.dataset.h);
        sharedSundial.auto = false;
      }
      syncUI();
    });

    // Stars & fireflies
    const stars = Array.from({ length: 46 }, () => ({
      x: Math.random(), y: Math.random() * 0.56, r: 0.7 + Math.random() * 1.4, p: Math.random() * 6.28
    }));

    function draw(now) {
      const W = canvas.width, H = canvas.height;
      const h = sharedSundial.hour;
      const pal = sampleSkyPalette(h);

      // 1. Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.68);
      sky.addColorStop(0, pal.top);
      sky.addColorStop(1, pal.bot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 2. Stars at night/twilight
      if (pal.night > 0.12) {
        ctx.fillStyle = '#f3f6ff';
        for (const s of stars) {
          const tw = 0.45 + 0.55 * Math.sin(now * 0.002 + s.p);
          ctx.globalAlpha = pal.night * tw * 0.85;
          ctx.beginPath();
          ctx.arc(s.x * W, s.y * H, s.r * (W / 640), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // 3. Solar / Lunar Arc & Orb
      const dayProg = (h - 5.5) / 13.5; // 0 = sunrise, 0.5 = noon, 1 = sunset
      const isDay = dayProg > -0.08 && dayProg < 1.08;
      const orbT = isDay ? Math.max(0, Math.min(1, dayProg)) : ((h + 5.5) % 24) / 11.0;
      const sunX = W * (0.12 + orbT * 0.76);
      const sunY = H * (0.58 - Math.sin(Math.max(0, Math.min(1, orbT)) * Math.PI) * 0.44);

      // Subtle dashed solar arc guide
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = Math.max(1, W * 0.0018);
      ctx.beginPath();
      for (let k = 0; k <= 24; k++) {
        const kt = k / 24;
        const ax = W * (0.12 + kt * 0.76);
        const ay = H * (0.58 - Math.sin(kt * Math.PI) * 0.44);
        if (k === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
      }
      ctx.stroke();
      ctx.restore();

      // Sun / Moon glow & disc
      const orbR = Math.min(W, H) * 0.055;
      const glow = ctx.createRadialGradient(sunX, sunY, orbR * 0.2, sunX, sunY, orbR * 4.2);
      glow.addColorStop(0, pal.sun);
      glow.addColorStop(0.35, pal.night > 0.6 ? 'rgba(195,212,248,0.28)' : 'rgba(255,218,150,0.34)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, orbR * 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.sun;
      ctx.beginPath();
      ctx.arc(sunX, sunY, orbR, 0, Math.PI * 2);
      ctx.fill();

      // 4. Courtyard Ground Plane (warm travertine terrace)
      const horizonY = H * 0.60;
      const ground = ctx.createLinearGradient(0, horizonY, 0, H);
      ground.addColorStop(0, pal.wall);
      ground.addColorStop(1, pal.shade);
      ctx.fillStyle = ground;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Reflection pool in lower courtyard
      const poolX = W * 0.14, poolY = H * 0.72, poolW = W * 0.40, poolH = H * 0.16;
      const poolGrad = ctx.createLinearGradient(poolX, poolY, poolX, poolY + poolH);
      poolGrad.addColorStop(0, pal.top);
      poolGrad.addColorStop(1, pal.bot);
      ctx.fillStyle = poolGrad;
      ctx.fillRect(poolX, poolY, poolW, poolH);
      // Shimmering water ripples reflecting sun/moon
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = Math.max(1, H * 0.003);
      for (let r = 0; r < 5; r++) {
        const ry = poolY + (r + 0.7) * (poolH / 5.5);
        const shift = Math.sin(now * 0.002 + r * 1.4) * 8;
        ctx.beginPath();
        ctx.moveTo(poolX + 18 + shift, ry);
        ctx.lineTo(poolX + poolW - 22 + shift, ry);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Real-Time Dynamic Cast Shadow Vector from Sun Position
      const shadowDX = ((W * 0.5 - sunX) / (W * 0.45)) * W * 0.24;
      const elev = Math.max(0.18, (horizonY - sunY) / (H * 0.45));
      const shadowLen = Math.min(1.65, 0.55 / elev);
      const sdx = shadowDX * shadowLen;
      const sdy = H * 0.11 * shadowLen;

      // Cast shadows of the architectural pavilion & sundial obelisk
      const bx = W * 0.56, by = horizonY + H * 0.03, bw = W * 0.26, bh = H * 0.28;
      const ox = W * 0.34, oy = horizonY + H * 0.06, ow = W * 0.032, oh = H * 0.22;

      ctx.save();
      ctx.fillStyle = pal.night > 0.65 ? 'rgba(8,12,24,0.44)' : 'rgba(28,34,54,0.34)';

      // Pavilion shadow polygon
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw + sdx, by + sdy);
      ctx.lineTo(bx + sdx, by + sdy);
      ctx.closePath();
      ctx.fill();

      // Sundial obelisk sharp pointer shadow
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + ow, oy);
      ctx.lineTo(ox + ow * 0.5 + sdx * 0.85, oy + sdy * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 6. Architectural Minimalist Pavilion (Luis Barragán / Tadao Ando inspired)
      // Main travertine facade
      ctx.fillStyle = pal.wall;
      ctx.fillRect(bx, by - bh, bw, bh);

      // Side shaded return wall (flips shading smoothly depending on sun X)
      const sideW = W * 0.055;
      const sunOnLeft = sunX < bx + bw * 0.5;
      ctx.fillStyle = sunOnLeft ? pal.shade : pal.wall;
      ctx.beginPath();
      ctx.moveTo(bx + bw, by - bh);
      ctx.lineTo(bx + bw + sideW, by - bh + H * 0.03);
      ctx.lineTo(bx + bw + sideW, by - H * 0.01);
      ctx.lineTo(bx + bw, by);
      ctx.closePath();
      ctx.fill();

      // Arched doorway + warm interior lantern glow at dusk/night!
      const ax = bx + bw * 0.36, ay = by, aw = bw * 0.28, ah = bh * 0.52;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax, ay - ah * 0.65);
      ctx.arc(ax + aw * 0.5, ay - ah * 0.65, aw * 0.5, Math.PI, 0, false);
      ctx.lineTo(ax + aw, ay);
      ctx.closePath();
      if (pal.night > 0.28) {
        const wg = ctx.createRadialGradient(ax + aw * 0.5, ay - ah * 0.3, 2, ax + aw * 0.5, ay - ah * 0.3, aw * 1.1);
        wg.addColorStop(0, 'rgba(255,214,138,' + (0.3 + pal.night * 0.68).toFixed(2) + ')');
        wg.addColorStop(1, 'rgba(130,68,36,' + (0.4 + pal.night * 0.5).toFixed(2) + ')');
        ctx.fillStyle = wg;
      } else {
        ctx.fillStyle = pal.shade;
      }
      ctx.fill();
      ctx.restore();

      // Upper minimalist louver slit window
      ctx.fillStyle = pal.night > 0.32 ? 'rgba(255,208,128,' + (pal.night * 0.85).toFixed(2) + ')' : pal.shade;
      ctx.fillRect(bx + bw * 0.14, by - bh * 0.78, bw * 0.72, bh * 0.09);

      // 7. Sundial Obelisk Pillar
      ctx.fillStyle = pal.wall;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + ow * 0.5, oy - oh);
      ctx.lineTo(ox + ow, oy);
      ctx.closePath();
      ctx.fill();
      // Shaded facet of obelisk
      ctx.fillStyle = pal.shade;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(sunOnLeft ? ox + ow * 0.5 : ox, oy);
      ctx.lineTo(ox + ow * 0.5, oy - oh);
      ctx.lineTo(sunOnLeft ? ox + ow : ox + ow * 0.5, oy);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    let visible = true;
    const io = observeVisibility(container, v => { visible = v; });
    let lastT = performance.now(), rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (visible) {
        if (sharedSundial.auto) {
          sharedSundial.hour = (sharedSundial.hour + dt * 1.6) % 24;
          syncUI();
        }
        draw(now);
      }
      rafId = requestAnimationFrame(loop);
    }
    draw(performance.now());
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

  global.mountVinyl = mountVinyl;
  global.mountHolo = mountHolo;
  global.mountPolaroid = mountPolaroid;
  global.mountFluid = mountFluid;
  global.mountSundial = mountSundial;
})(window);
