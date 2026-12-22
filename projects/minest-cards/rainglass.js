(function (global) {
  'use strict';

  const PRESETS = [
    { id: 'light',  label: '小雨', desc: 'Light rain',    temp: '14°', hl: 'H:16° L:9°',  rate: 1.0, runners: 9,  mistRate: 0.009 },
    { id: 'shower', label: '中雨', desc: 'Rain shower',   temp: '12°', hl: 'H:14° L:8°',  rate: 1.8, runners: 14, mistRate: 0.013 },
    { id: 'storm',  label: '骤雨', desc: 'Heavy rain',    temp: '10°', hl: 'H:12° L:7°',  rate: 2.9, runners: 20, mistRate: 0.017 }
  ];

  // Minimal Web Audio gentle rain-on-glass ambience (muted until user enables)
  class RainAudio {
    constructor() {
      this.enabled = false;
      this.ctx = null;
      this.master = null;
      this.src = null;
      this.dropTimer = null;
    }
    start() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) {
        this.ctx = new AC();
        // Smooth pink-ish rain bed noise
        const len = this.ctx.sampleRate * 3;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          d[i] = (b0 + b1 + b2 + w * 0.05) * 0.7;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1450;

        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 240;

        const master = this.ctx.createGain();
        master.gain.value = 0.0001;

        src.connect(lp);
        lp.connect(hp);
        hp.connect(master);
        master.connect(this.ctx.destination);
        src.start();
        this.src = src;
        this.master = master;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.18, now, 0.25);
      this.enabled = true;
      this.scheduleTap();
    }
    scheduleTap() {
      clearTimeout(this.dropTimer);
      if (!this.enabled || !this.ctx) return;
      this.dropTimer = setTimeout(() => {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const f = 520 + Math.random() * 680;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.035);
        g.gain.setValueAtTime(0.0005, now);
        g.gain.linearRampToValueAtTime(0.018 + Math.random() * 0.015, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0002, now + 0.04);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
        this.scheduleTap();
      }, 140 + Math.random() * 340);
    }
    stop() {
      this.enabled = false;
      clearTimeout(this.dropTimer);
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.0001, now, 0.15);
      }
    }
    toggle() {
      if (this.enabled) this.stop();
      else this.start();
      return this.enabled;
    }
  }

  // Pre-bake 48x48 hemispherical convex-lens normal sprite (R=nx, G=ny, B=height)
  function createNormalSprite() {
    const S = 48;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(S, S);
    const d = img.data;
    const half = S / 2;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        // Subtle gravity-pulled teardrop distortion (slightly fuller lower belly)
        let nx = (x + 0.5 - half) / (half - 2);
        let ny = (y + 0.5 - half) / (half - 2);
        // Slightly pinch upper half for natural hanging-drop feel
        if (ny < 0) nx *= 1.0 + (-ny) * 0.14;
        const r2 = nx * nx + ny * ny;
        const o = (y * S + x) * 4;
        if (r2 >= 1.0) {
          d[o] = 128; d[o + 1] = 128; d[o + 2] = 0; d[o + 3] = 0;
        } else {
          const r = Math.sqrt(r2);
          const nz = Math.sqrt(Math.max(0, 1.0 - r2));
          // Smooth anti-aliased edge alpha
          const edge = Math.min(1, (1.0 - r) * 6.5);
          d[o] = Math.round(128 + nx * 124);
          d[o + 1] = Math.round(128 + ny * 124);
          d[o + 2] = Math.round(nz * 255);
          d[o + 3] = Math.round(edge * 255);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // Shared Rain Simulation State (persisted between card & fullscreen)
  const SIM_S = 256;
  const normalSprite = createNormalSprite();
  const rainAudio = new RainAudio();

  class RainGlassState {
    constructor() {
      this.presetIdx = 0;
      this.drops = [];
      this.fogCanvas = document.createElement('canvas');
      this.fogCanvas.width = SIM_S;
      this.fogCanvas.height = SIM_S;
      this.fogCtx = this.fogCanvas.getContext('2d');

      this.mottleCanvas = document.createElement('canvas');
      this.mottleCanvas.width = SIM_S;
      this.mottleCanvas.height = SIM_S;
      this.buildMottle();

      this.dropCanvas = document.createElement('canvas');
      this.dropCanvas.width = SIM_S;
      this.dropCanvas.height = SIM_S;
      this.dropCtx = this.dropCanvas.getContext('2d');

      this.resetFog(true);
      this.seedDrops();
      // Pre-warm simulation so vertical clear rain trails are visible immediately on frame 1!
      for (let i = 0; i < 160; i++) this.step(0.032);
    }

    get preset() {
      return PRESETS[this.presetIdx];
    }

    buildMottle() {
      const ctx = this.mottleCanvas.getContext('2d');
      // Soft atmospheric mist: clearer in upper-center around the cumulus cloud, milkier along bottom/lower-right
      const g = ctx.createLinearGradient(0, 0, SIM_S * 0.45, SIM_S);
      g.addColorStop(0.0, 'rgb(118, 0, 0)');
      g.addColorStop(0.42, 'rgb(138, 0, 0)');
      g.addColorStop(0.75, 'rgb(198, 0, 0)');
      g.addColorStop(1.0, 'rgb(228, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, SIM_S, SIM_S);

      for (let i = 0; i < 28; i++) {
        const x = Math.random() * SIM_S;
        const y = Math.random() * SIM_S;
        const r = 28 + Math.random() * 62;
        const v = y > SIM_S * 0.55 ? 235 : 105;
        const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, 'rgba(' + v + ',0,0,0.20)');
        rg.addColorStop(1, 'rgba(' + v + ',0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }

    resetFog(hard = false) {
      this.fogCtx.globalCompositeOperation = 'source-over';
      this.fogCtx.globalAlpha = hard ? 1.0 : 0.85;
      this.fogCtx.drawImage(this.mottleCanvas, 0, 0);
      this.fogCtx.globalAlpha = 1.0;
    }

    seedDrops() {
      this.drops = [];
      // 118 varied static clinging droplets (smaller average so cumulus cloud stays the visual hero)
      for (let i = 0; i < 118; i++) {
        const r = 1.2 + Math.pow(Math.random(), 2.8) * 4.6;
        this.drops.push({
          x: Math.random() * SIM_S,
          y: Math.random() * SIM_S,
          r,
          vx: 0,
          vy: 0,
          runner: false,
          phase: Math.random() * Math.PI * 2,
          stick: Math.random() * 2.5,
          shedDist: 0
        });
      }
      // Initial sliding drops carving natural clear vertical streaks
      const lanes = [0.23, 0.41, 0.62, 0.78, 0.88, 0.14];
      for (let i = 0; i < lanes.length; i++) {
        this.spawnRunner(lanes[i] * SIM_S + (Math.random() - 0.5) * 14, Math.random() * SIM_S * 0.72, 4.4 + Math.random() * 3.0);
      }
    }

    spawnRunner(x, y, r = 4.5 + Math.random() * 3.2) {
      this.drops.push({
        x,
        y,
        r,
        vx: 0,
        vy: 14 + Math.random() * 16,
        runner: true,
        phase: Math.random() * Math.PI * 2,
        stick: Math.random() * 1.4,
        shedDist: 0
      });
    }

    wipeFog(x, y, radius, trailGlow = 140) {
      const ctx = this.fogCtx;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      const rg = ctx.createRadialGradient(x, y, radius * 0.12, x, y, radius * 1.25);
      rg.addColorStop(0.0, 'rgba(0, ' + trailGlow + ', 0, 0.88)');
      rg.addColorStop(0.58, 'rgba(18, ' + Math.round(trailGlow * 0.55) + ', 0, 0.52)');
      rg.addColorStop(1.0, 'rgba(40, 0, 0, 0.0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    wipeSegment(x0, y0, x1, y1, radius) {
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.ceil(dist / (radius * 0.38)));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        this.wipeFog(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, radius, 130);
      }
    }

    step(dt) {
      const pr = this.preset;
      const drops = this.drops;

      // 1. Gradual re-condensation back toward ambient mottle (and gentle G wet-sheen decay)
      this.fogCtx.globalCompositeOperation = 'source-over';
      this.fogCtx.globalAlpha = Math.min(0.08, pr.mistRate * dt * 1.15);
      this.fogCtx.drawImage(this.mottleCanvas, 0, 0);
      this.fogCtx.globalAlpha = 1.0;

      // 2. Ensure target count of active runners
      let runnerCount = 0;
      for (let i = 0; i < drops.length; i++) if (drops[i].runner) runnerCount++;
      if (runnerCount < pr.runners && Math.random() < dt * 1.6 * pr.rate) {
        this.spawnRunner(8 + Math.random() * (SIM_S - 16), -4 + Math.random() * 28, 4.8 + Math.random() * 3.4);
      }

      // Maintain rich field of static mist beads
      if (drops.length < 210 && Math.random() < dt * 18 * pr.rate) {
        drops.push({
          x: Math.random() * SIM_S,
          y: Math.random() * SIM_S,
          r: 1.4 + Math.random() * 3.0,
          vx: 0,
          vy: 0,
          runner: false,
          phase: Math.random() * Math.PI * 2,
          stick: Math.random() * 3,
          shedDist: 0
        });
      }

      // 3. Update droplets, gravity, stick-slip, coalescence & fog wiping
      const toRemove = new Set();
      for (let i = 0; i < drops.length; i++) {
        if (toRemove.has(i)) continue;
        const d = drops[i];

        if (!d.runner) {
          // Gently grow clinging droplets; heavy ones occasionally detach
          d.r += dt * (0.045 + Math.random() * 0.04) * pr.rate;
          if (d.r > 6.8 + (d.phase % 1.4)) {
            d.runner = true;
            d.vy = 10 + Math.random() * 14;
          }
          continue;
        }

        // Organic stick-slip motion + slight meandering wiggle
        d.stick += dt * (1.2 + Math.random() * 0.8);
        const pulse = 0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(d.stick * 2.1 + d.phase), 1.4);
        const massFactor = Math.max(0.55, (d.r - 3.0) * 0.28);
        const targetVy = (18 + massFactor * 26) * pulse * (0.75 + pr.rate * 0.25);
        d.vy += (targetVy - d.vy) * Math.min(1, dt * 6.0);

        const wiggle = Math.sin(d.y * 0.055 + d.phase) * 5.2 + Math.cos(d.y * 0.13 + d.phase * 2.0) * 2.2;
        const prevX = d.x, prevY = d.y;
        d.x += wiggle * dt * pulse;
        d.y += d.vy * dt;

        // Wipe crystal-clear trail behind moving runner
        this.wipeSegment(prevX, prevY, d.x, d.y, Math.max(3.2, d.r * 1.18));

        // Shed tiny trailing micro-beads occasionally
        d.shedDist += Math.hypot(d.x - prevX, d.y - prevY);
        if (d.shedDist > 16 + Math.random() * 18 && d.r > 4.6 && drops.length < 260) {
          d.shedDist = 0;
          const microR = 1.3 + Math.random() * 1.3;
          d.r = Math.max(3.6, Math.sqrt(Math.max(9, d.r * d.r - microR * microR * 0.35)));
          drops.push({
            x: prevX + (Math.random() - 0.5) * 2.4,
            y: prevY - d.r * 0.8,
            r: microR,
            vx: 0,
            vy: 0,
            runner: false,
            phase: Math.random() * Math.PI * 2,
            stick: 0,
            shedDist: 0
          });
        }

        // Coalesce with overlapping smaller droplets
        for (let j = 0; j < drops.length; j++) {
          if (i === j || toRemove.has(j)) continue;
          const o = drops[j];
          const dx = d.x - o.x, dy = d.y - o.y;
          const minDist = (d.r + o.r) * 0.82;
          if (dx * dx + dy * dy < minDist * minDist) {
            if (d.r >= o.r) {
              d.r = Math.min(11.2, Math.sqrt(d.r * d.r + o.r * o.r * 0.42));
              d.vy += 4.0;
              toRemove.add(j);
            }
          }
        }

        if (d.y - d.r > SIM_S + 8 || d.x < -12 || d.x > SIM_S + 12) {
          toRemove.add(i);
        }
      }

      if (toRemove.size) {
        this.drops = drops.filter((_, idx) => !toRemove.has(idx));
      }
    }

    renderDropMap() {
      const ctx = this.dropCtx;
      // Neutral flat normal (nx=0, ny=0, thickness=0)
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgb(128, 128, 0)';
      ctx.fillRect(0, 0, SIM_S, SIM_S);

      for (let i = 0; i < this.drops.length; i++) {
        const d = this.drops[i];
        const rx = d.r * 1.12;
        const ry = d.r * (d.runner ? 1.32 : 1.15);
        ctx.drawImage(normalSprite, d.x - rx, d.y - ry, rx * 2, ry * 2);
      }
    }
  }

  // --- WebGL Shaders for Rain Glass Optical Refraction ---
  const RG_VS = `
    attribute vec2 aPos;
    varying vec2 vUV;
    void main() {
      vUV = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const RG_FS = `
    precision mediump float;
    varying vec2 vUV;
    uniform sampler2D uSharp;
    uniform sampler2D uBlur;
    uniform sampler2D uFog;
    uniform sampler2D uDrop;

    vec3 sampleSoftBlur(vec2 uv) {
      float o = 0.0065;
      vec3 c = texture2D(uBlur, uv).rgb * 0.40;
      c += texture2D(uBlur, uv + vec2( o,  0.0)).rgb * 0.15;
      c += texture2D(uBlur, uv + vec2(-o,  0.0)).rgb * 0.15;
      c += texture2D(uBlur, uv + vec2(0.0,  o )).rgb * 0.15;
      c += texture2D(uBlur, uv + vec2(0.0, -o )).rgb * 0.15;
      return c;
    }

    void main() {
      vec2 fogData = texture2D(uFog, vUV).rg;
      float fog = clamp(fogData.r, 0.0, 1.0);
      float wet = clamp(fogData.g, 0.0, 1.0);

      vec3 sharpCol = texture2D(uSharp, vUV).rgb;
      vec3 blurCol  = sampleSoftBlur(vUV);

      // Soft cool frosted-condensation scattering
      vec3 mistTint = vec3(0.74, 0.81, 0.88);
      vec3 frosted = mix(blurCol, mistTint, 0.095 * fog);

      // Blend clear glass (wiped rain trails) vs frosted glass
      float mistMix = smoothstep(0.10, 0.92, fog);
      vec3 col = mix(sharpCol, frosted, mistMix);

      // Subtle glossy wetness along wiped vertical streaks
      float fogL = texture2D(uFog, vUV - vec2(0.005, 0.0)).r;
      float fogR = texture2D(uFog, vUV + vec2(0.005, 0.0)).r;
      float streakEdge = clamp(abs(fogR - fogL) * 1.6, 0.0, 1.0);
      col *= 1.0 - wet * 0.045 - streakEdge * 0.05;

      // Sample convex droplet normal & height map
      vec3 dropData = texture2D(uDrop, vUV).rgb;
      float h = dropData.b;
      vec2 nxy = (dropData.rg - 0.5) * 2.0;

      // Soft cast shadow slightly below each water drop
      float hAbove = texture2D(uDrop, clamp(vUV - vec2(0.003, 0.009), 0.0, 1.0)).b;
      float dropShadow = smoothstep(0.08, 0.55, hAbove) * (1.0 - smoothstep(0.05, 0.25, h));
      col *= (1.0 - dropShadow * 0.26);

      if (h > 0.04) {
        float mask = smoothstep(0.04, 0.24, h);
        float nz = sqrt(max(0.04, 1.0 - dot(nxy, nxy)));
        vec3 N = normalize(vec3(nxy.x, -nxy.y, nz));

        // Convex glass lens refraction (magnifies & inverts sky/cloud/grass inside the bead)
        vec2 refractOff = nxy * (0.092 + h * 0.045);
        vec2 rUV = clamp(vUV - refractOff * 1.04, 0.004, 0.996);
        vec2 gUV = clamp(vUV - refractOff,        0.004, 0.996);
        vec2 bUV = clamp(vUV - refractOff * 0.96, 0.004, 0.996);

        vec3 refracted = vec3(
          texture2D(uSharp, rUV).r,
          texture2D(uSharp, gUV).g,
          texture2D(uSharp, bUV).b
        );

        // Rich optical contrast inside water bead
        refracted = clamp((refracted - 0.5) * 1.14 + 0.52, 0.0, 1.0);

        // Directional specular highlight (upper-left sky light)
        vec3 L = normalize(vec3(-0.48, 0.68, 0.55));
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        float spec = pow(max(dot(N, H), 0.0), 34.0);
        float softSpec = pow(max(dot(N, H), 0.0), 8.0);

        // Crisp dark lower meniscus rim + subtle internal bottom caustic glow
        float rim = pow(1.0 - nz, 2.2);
        float lowerRim = smoothstep(0.15, 0.85, nxy.y) * rim;
        float upperRim = smoothstep(0.15, 0.85, -nxy.y) * rim;

        vec3 dropCol = refracted;
        dropCol *= 1.0 - rim * 0.28 - lowerRim * 0.24;
        dropCol += vec3(0.92, 0.96, 1.0) * (spec * 0.88 + softSpec * 0.14 + upperRim * 0.22);
        // Warm-cool caustic crescent near bottom interior
        float caustic = smoothstep(0.25, 0.72, nxy.y) * (1.0 - rim) * h;
        dropCol += vec3(0.18, 0.22, 0.24) * caustic * 0.35;

        col = mix(col, dropCol, mask * 0.96);
      }

      // Subtle atmospheric glass vignette around squircle corners
      vec2 vc = vUV - 0.5;
      float vig = 1.0 - dot(vc, vc) * 0.24;
      col *= vig;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function makeProg(gl, vs, fs) {
    const comp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('RG shader:', gl.getShaderInfoLog(sh));
      return sh;
    };
    const p = gl.createProgram();
    gl.attachShader(p, comp(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, comp(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return p;
  }

  function makeTex(gl) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  // Generate fallback procedural Windermere scene (in case background image is still loading)
  function createFallbackBg() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#274060');
    sky.addColorStop(0.55, '#597493');
    sky.addColorStop(1, '#3e5232');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);
    // Luminous cumulus cloud
    const puffs = [[250,210,95],[195,235,68],[305,235,72],[255,155,66],[220,265,64],[292,265,58]];
    for (const [x, y, r] of puffs) {
      const g = ctx.createRadialGradient(x - r*0.25, y - r*0.25, r*0.1, x, y, r);
      g.addColorStop(0, 'rgba(246,249,255,0.96)');
      g.addColorStop(0.65, 'rgba(196,210,228,0.85)');
      g.addColorStop(1, 'rgba(130,152,180,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rolling green hills
    ctx.fillStyle = '#3f5a30';
    ctx.beginPath();
    ctx.moveTo(0, 410);
    ctx.quadraticCurveTo(180, 320, 340, 380);
    ctx.quadraticCurveTo(440, 315, 512, 330);
    ctx.lineTo(512, 512);
    ctx.lineTo(0, 512);
    ctx.closePath();
    ctx.fill();
    return c;
  }

  function makeBlurredCanvas(sourceImg) {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 384;
    const ctx = c.getContext('2d');
    ctx.filter = 'blur(13px)';
    // Slight overscan so blur edges never pull transparent/black borders
    ctx.drawImage(sourceImg, -20, -20, 424, 424);
    ctx.filter = 'none';
    return c;
  }

  const sharedRainState = new RainGlassState();

  // Cached sharp & blurred textures from the Windermere image
  let cachedSharpSource = createFallbackBg();
  let cachedBlurSource = makeBlurredCanvas(cachedSharpSource);
  let bgLoaded = false;
  const bgListeners = new Set();

  function loadRainBackground(src) {
    if (!src || bgLoaded) return;
    const img = new Image();
    img.onload = () => {
      cachedSharpSource = img;
      cachedBlurSource = makeBlurredCanvas(img);
      bgLoaded = true;
      bgListeners.forEach(fn => fn());
    };
    img.src = src;
  }

  const LOC_ARROW_SVG =
    '<svg class="rg-arrow" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' +
    '<path d="M14.2 1.8 1.5 7.1c-.6.25-.55 1.12.08 1.3l4.9 1.35 1.35 4.9c.18.63 1.05.68 1.3.08l5.3-12.7c.2-.48-.28-.96-.76-.76Z"/>' +
    '</svg>';

  const RAIN_CLOUD_SVG =
    '<svg class="rg-cloud" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M8.5 18.5h11a4.2 4.2 0 0 0 .7-8.35A5.8 5.8 0 0 0 9 8.7a4.6 4.6 0 0 0-.5 9.8Z"/>' +
    '<path d="M10.5 21.8l-.9 2.4M14.5 21.8l-.9 2.4M18.5 21.8l-.9 2.4"/>' +
    '</svg>';

  function mountRainGlass(container, options = {}) {
    if (options.bgSrc) loadRainBackground(options.bgSrc);
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.classList.add('rg-stage');
    if (isFull) container.classList.add('rg-full');

    const card = document.createElement('div');
    card.className = 'rg-card';

    const canvas = document.createElement('canvas');
    canvas.className = 'rg-canvas';
    canvas.setAttribute('aria-label', 'Rain glass 实时雨雾玻璃天气卡片：滑动擦去雾气，点击添雨滴');
    card.appendChild(canvas);

    // Crisp Apple-Weather-style typography overlay
    const ui = document.createElement('div');
    ui.className = 'rg-ui';
    ui.innerHTML =
      '<div class="rg-top">' +
        '<div class="rg-city">Windermere' + LOC_ARROW_SVG + '</div>' +
        '<div class="rg-temp"></div>' +
      '</div>' +
      '<div class="rg-bottom">' +
        RAIN_CLOUD_SVG +
        '<div class="rg-desc"></div>' +
        '<div class="rg-hl"></div>' +
      '</div>';
    card.appendChild(ui);
    container.appendChild(card);

    // Minimal dark glass controls along stage bottom
    const bar = document.createElement('div');
    bar.className = 'rg-controls';
    bar.setAttribute('aria-label', '雨雾玻璃控制');

    const presetBtns = PRESETS.map((p, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rg-pill' + (sharedRainState.presetIdx === idx ? ' on' : '');
      b.dataset.preset = String(idx);
      b.textContent = p.label;
      bar.appendChild(b);
      return b;
    });

    const fogBtn = document.createElement('button');
    fogBtn.type = 'button';
    fogBtn.className = 'rg-pill rg-act';
    fogBtn.textContent = '重新起雾';
    bar.appendChild(fogBtn);

    const sndBtn = document.createElement('button');
    sndBtn.type = 'button';
    sndBtn.className = 'rg-pill rg-act' + (rainAudio.enabled ? ' on' : '');
    sndBtn.textContent = rainAudio.enabled ? '雨声 开' : '雨声 关';
    bar.appendChild(sndBtn);

    container.appendChild(bar);

    function syncOverlay() {
      const p = sharedRainState.preset;
      ui.querySelector('.rg-temp').textContent = p.temp;
      ui.querySelector('.rg-desc').textContent = p.desc;
      ui.querySelector('.rg-hl').textContent = p.hl;
      presetBtns.forEach((b, idx) => b.classList.toggle('on', idx === sharedRainState.presetIdx));
      sndBtn.classList.toggle('on', rainAudio.enabled);
      sndBtn.textContent = rainAudio.enabled ? '雨声 开' : '雨声 关';
    }
    syncOverlay();

    // --- WebGL Setup ---
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: true });
    if (!gl) return { destroy() {} };

    const prog = makeProg(gl, RG_VS, RG_FS);
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

    const sharpTex = makeTex(gl);
    const blurTex = makeTex(gl);
    const fogTex = makeTex(gl);
    const dropTex = makeTex(gl);

    function uploadBg() {
      gl.bindTexture(gl.TEXTURE_2D, sharpTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cachedSharpSource);
      gl.bindTexture(gl.TEXTURE_2D, blurTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cachedBlurSource);
    }
    uploadBg();
    bgListeners.add(uploadBg);

    function resize() {
      const r = card.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const s = Math.max(200, Math.round((r.width || 320) * dpr));
      if (canvas.width !== s || canvas.height !== s) {
        canvas.width = s;
        canvas.height = s;
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(card);

    // Interactive wiping & raindrop spawning directly on the squircle glass!
    let wiping = false;
    let lastPt = null;
    let moved = false;

    function ptInSim(clientX, clientY) {
      const r = card.getBoundingClientRect();
      return [
        ((clientX - r.left) / r.width) * SIM_S,
        ((clientY - r.top) / r.height) * SIM_S
      ];
    }

    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      canvas.setPointerCapture(e.pointerId);
      wiping = true;
      moved = false;
      lastPt = ptInSim(e.clientX, e.clientY);
      sharedRainState.wipeFog(lastPt[0], lastPt[1], 11, 150);
    });
    canvas.addEventListener('pointermove', e => {
      if (!wiping || !lastPt) return;
      const pt = ptInSim(e.clientX, e.clientY);
      if (Math.hypot(pt[0] - lastPt[0], pt[1] - lastPt[1]) > 2.5) {
        moved = true;
        sharedRainState.wipeSegment(lastPt[0], lastPt[1], pt[0], pt[1], 13);
        lastPt = pt;
      }
    });
    const endWipe = e => {
      if (wiping && !moved && lastPt) {
        // Quick tap spawns a fresh plump raindrop right under cursor!
        sharedRainState.spawnRunner(lastPt[0], lastPt[1], 6.8 + Math.random() * 2.2);
      }
      wiping = false;
      lastPt = null;
    };
    canvas.addEventListener('pointerup', endWipe);
    canvas.addEventListener('pointercancel', () => { wiping = false; lastPt = null; });

    // Controls click handler
    bar.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.preset !== undefined) {
        sharedRainState.presetIdx = Number(b.dataset.preset);
        syncOverlay();
      } else if (b === fogBtn) {
        sharedRainState.resetFog(false);
      } else if (b === sndBtn) {
        rainAudio.toggle();
        syncOverlay();
      }
    });

    // Render loop
    let lastT = performance.now();
    let rafId = 0;
    let alive = true;

    function frame(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      sharedRainState.step(dt);
      sharedRainState.renderDropMap();

      gl.viewport(0, 0, canvas.width, canvas.height);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sharpTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, blurTex);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, fogTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sharedRainState.fogCanvas);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, dropTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sharedRainState.dropCanvas);

      gl.useProgram(prog);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1i(gl.getUniformLocation(prog, 'uSharp'), 0);
      gl.uniform1i(gl.getUniformLocation(prog, 'uBlur'), 1);
      gl.uniform1i(gl.getUniformLocation(prog, 'uFog'), 2);
      gl.uniform1i(gl.getUniformLocation(prog, 'uDrop'), 3);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(aPos);

      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    return {
      syncUI: syncOverlay,
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        ro.disconnect();
        bgListeners.delete(uploadBg);
      }
    };
  }

  global.mountRainGlass = mountRainGlass;
})(window);
