(function (global) {
  'use strict';

  function observeVis(el, fn) {
    if (typeof IntersectionObserver !== 'function') { fn(true); return { disconnect() {} }; }
    const io = new IntersectionObserver(es => { for (const e of es) fn(e.isIntersecting); }, { rootMargin: '140px 0px' });
    io.observe(el);
    return io;
  }

  // Exact pastel palette matching reference photo: Holographic Silver F, Blush Pink L, Sky Blue O, Butter Yellow A, Mint Green T
  const BALLOON_PALETTE = [
    { base: [0.88, 0.90, 0.94], ribbon: '#c7ccd4', ribbonShade: '#9aa0ab', holo: 1.0 }, // Iridescent silver-pearl (F)
    { base: [0.97, 0.67, 0.65], ribbon: '#e8a19c', ribbonShade: '#c77a74', holo: 0.14 }, // Blush coral-pink (L)
    { base: [0.60, 0.80, 0.95], ribbon: '#8abce3', ribbonShade: '#6298c4', holo: 0.16 }, // Pastel sky blue (O)
    { base: [0.97, 0.85, 0.56], ribbon: '#ebd083', ribbonShade: '#c8a956', holo: 0.14 }, // Butter cream yellow (A)
    { base: [0.66, 0.88, 0.77], ribbon: '#93cfb2', ribbonShade: '#6aa98b', holo: 0.16 }, // Mint sage green (T)
    { base: [0.80, 0.73, 0.95], ribbon: '#b8a5e0', ribbonShade: '#8f7ac0', holo: 0.24 }, // Pastel lavender (extra)
    { base: [0.98, 0.77, 0.62], ribbon: '#efb18a', ribbonShade: '#ca8961', holo: 0.15 }  // Warm peach (extra)
  ];

  const MATERIALS = [
    { id: 'foil',   label: 'Foil',   code: 0 },
    { id: 'latex',  label: 'Latex',  code: 1 },
    { id: 'chrome', label: 'Chrome', code: 2 },
    { id: 'pearl',  label: 'Pearl',  code: 3 }
  ];

  const MAT_ICONS = {
    foil: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hbF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8eff8"/><stop offset="0.5" stop-color="#d8c8ee"/><stop offset="1" stop-color="#b9dbe8"/></linearGradient></defs><polygon points="12,3 21,9 12,21 3,9" fill="url(#hbF)" stroke="#8b95a5" stroke-width="1.2" stroke-linejoin="round"/><polyline points="3,9 21,9" stroke="#fff" stroke-width="1"/><polyline points="12,3 8.5,9 12,21 15.5,9 12,3" fill="none" stroke="#9aa4b4" stroke-width="0.9"/></svg>',
    latex: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-4.1 0-6.8 3.1-6.8 7 0 3.7 2.8 6.8 6.8 7.5 4-.7 6.8-3.8 6.8-7.5 0-3.9-2.7-7-6.8-7Z" fill="none" stroke="#6f6a64" stroke-width="1.5"/><path d="M12 18.2l-1.4 2.1h2.8L12 18.2Z" fill="#6f6a64"/></svg>',
    chrome: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="hbC" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.38" stop-color="#c9cdd4"/><stop offset="0.72" stop-color="#5a606a"/><stop offset="1" stop-color="#b8bec8"/></radialGradient></defs><circle cx="12" cy="12" r="8.5" fill="url(#hbC)" stroke="#7a808a" stroke-width="0.9"/></svg>',
    pearl: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="hbP" cx="34%" cy="30%" r="72%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#efe8df"/><stop offset="0.85" stop-color="#d6cfc6"/><stop offset="1" stop-color="#f6f1eb"/></radialGradient></defs><circle cx="12" cy="12" r="8.5" fill="url(#hbP)" stroke="#c5bdb3" stroke-width="1"/><circle cx="9.2" cy="8.8" r="2.2" fill="#fff" opacity=".85"/></svg>'
  };

  // Subtle tactile balloon boop / foil crinkle Web Audio
  function playBalloonBoop(pitch = 1.0) {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(240 * pitch, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(118 * pitch, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      setTimeout(() => ctx.close().catch(() => {}), 260);
    } catch {}
  }

  // --- O(N) Felzenszwalb-Huttenlocher Exact 2D Euclidean Distance Transform ---
  const INF = 1e12;
  function edt1d(f, n, out) {
    const v = new Int32Array(n);
    const z = new Float32Array(n + 1);
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const dx = q - v[k];
      out[q] = dx * dx + f[v[k]];
    }
  }

  function computeEDT(binaryMask, size, inside) {
    const f = new Float32Array(size);
    const d = new Float32Array(size);
    const grid = new Float32Array(size * size);
    // Pass 1: columns
    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        const isIn = binaryMask[y * size + x] > 0;
        f[y] = (inside ? !isIn : isIn) ? 0 : INF;
      }
      edt1d(f, size, d);
      for (let y = 0; y < size; y++) grid[y * size + x] = d[y];
    }
    // Pass 2: rows
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) f[x] = grid[y * size + x];
      edt1d(f, size, d);
      for (let x = 0; x < size; x++) grid[y * size + x] = Math.sqrt(d[x]);
    }
    return grid;
  }

  // Generate a 128x128 SDF + smooth pillow-height RGBA texture for ANY typed character!
  const GLYPH_S = 128;
  const glyphCache = new Map();

  function buildGlyphField(ch) {
    if (glyphCache.has(ch)) return glyphCache.get(ch);

    const c = document.createElement('canvas');
    c.width = GLYPH_S;
    c.height = GLYPH_S;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, GLYPH_S, GLYPH_S);

    const isCJK = /[\u4e00-\u9fff]/.test(ch);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.font = (isCJK ? '900 76px ' : '900 90px ') + '"Arial Rounded MT Bold","SF Pro Rounded","Helvetica Neue","PingFang SC",system-ui,sans-serif';

    // Thick rounded silhouette so balloon limbs inflate into plump tubes
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = isCJK ? 7 : 13;
    ctx.strokeText(ch, GLYPH_S / 2, GLYPH_S / 2 + 3);
    ctx.fillText(ch, GLYPH_S / 2, GLYPH_S / 2 + 3);

    const raw = ctx.getImageData(0, 0, GLYPH_S, GLYPH_S).data;
    const mask = new Uint8Array(GLYPH_S * GLYPH_S);
    let minX = GLYPH_S, maxX = 0, minY = GLYPH_S, maxY = 0;
    for (let y = 0; y < GLYPH_S; y++) {
      for (let x = 0; x < GLYPH_S; x++) {
        const a = raw[(y * GLYPH_S + x) * 4 + 3];
        if (a > 120) {
          mask[y * GLYPH_S + x] = 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const inDist = computeEDT(mask, GLYPH_S, true);
    const outDist = computeEDT(mask, GLYPH_S, false);

    // Find max interior stroke thickness for smooth uniform pillow dome
    let maxIn = 1;
    for (let i = 0; i < inDist.length; i++) if (inDist[i] > maxIn) maxIn = inDist[i];
    const normR = Math.max(8, maxIn * 0.96);

    // Light 3x3 smoothing pass on interior distance to remove sharp medial-axis ridges
    const smoothIn = new Float32Array(GLYPH_S * GLYPH_S);
    for (let y = 1; y < GLYPH_S - 1; y++) {
      for (let x = 1; x < GLYPH_S - 1; x++) {
        const idx = y * GLYPH_S + x;
        smoothIn[idx] =
          (inDist[idx] * 4 +
            inDist[idx - 1] + inDist[idx + 1] +
            inDist[idx - GLYPH_S] + inDist[idx + GLYPH_S] +
            (inDist[idx - GLYPH_S - 1] + inDist[idx - GLYPH_S + 1] +
              inDist[idx + GLYPH_S - 1] + inDist[idx + GLYPH_S + 1]) * 0.5) / 10;
      }
    }

    // Find bottom-most anchor point for the balloon tie-knot & curly ribbon!
    let tieX = 0.5, tieY = Math.min(0.92, (maxY + 2) / GLYPH_S);
    let sumX = 0, cntX = 0;
    const scanY = Math.max(0, maxY - 3);
    for (let x = 0; x < GLYPH_S; x++) {
      if (mask[scanY * GLYPH_S + x]) { sumX += x; cntX++; }
    }
    if (cntX > 0) tieX = (sumX / cntX) / GLYPH_S;

    // Pack RGBA8:
    // R = normalized distance inside inflated body (0..1)
    // G = smooth hemispherical pillow height (0..1)
    // B = narrow crimped heat-seal perimeter lip mask (0..1)
    // A = crisp anti-aliased total silhouette mask (body + thin lip)
    const rgba = new Uint8Array(GLYPH_S * GLYPH_S * 4);
    for (let i = 0; i < GLYPH_S * GLYPH_S; i++) {
      const di = smoothIn[i];
      const dout = outDist[i];
      const nd = Math.min(1, di / normR);
      // Soft pillow profile: sqrt(1 - (1 - nd)^2)
      const pillow = nd > 0 ? Math.sqrt(Math.max(0, 1 - (1 - nd) * (1 - nd))) : 0;
      // Thin crimped Mylar heat-seal lip (~2.6px outside body)
      const lip = dout > 0 && dout < 3.4 ? Math.max(0, 1 - Math.abs(dout - 1.3) / 1.9) : 0;
      const bodyAlpha = mask[i] ? 1.0 : Math.max(0, 1 - dout * 0.9);
      const totalAlpha = Math.max(bodyAlpha, lip * 0.96);

      const o = i * 4;
      rgba[o]     = Math.round(nd * 255);
      rgba[o + 1] = Math.round(pillow * 255);
      rgba[o + 2] = Math.round(lip * 255);
      rgba[o + 3] = Math.round(Math.min(1, totalAlpha) * 255);
    }

    const entry = {
      rgba,
      tieX,
      tieY,
      widthRatio: Math.max(0.55, Math.min(1.0, (maxX - minX + 16) / GLYPH_S))
    };
    glyphCache.set(ch, entry);
    return entry;
  }

  // --- WebGL Balloon Inflation + 4-Material Studio Shader ---
  const HB_VS = `
    attribute vec2 aPos;
    varying vec2 vUV;
    void main() {
      vUV = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const HB_FS = `
    precision mediump float;
    varying vec2 vUV;
    uniform sampler2D uGlyph;
    uniform vec3 uBaseColor;
    uniform float uHoloAmt;
    uniform float uInflation;
    uniform int uMaterial; // 0=Foil, 1=Latex, 2=Chrome, 3=Pearl
    uniform vec2 uTilt;
    uniform float uTime;

    // Procedural Studio Softbox Environment Reflection
    vec3 studioEnv(vec3 R, float crisp) {
      // Warm alabaster studio dome
      vec3 sky = mix(vec3(0.95, 0.93, 0.90), vec3(0.99, 0.98, 0.97), smoothstep(-0.2, 0.9, R.y));
      vec3 floorBounce = vec3(0.91, 0.87, 0.82);
      vec3 env = mix(floorBounce, sky, smoothstep(-0.45, 0.25, R.y));

      // Subtle dark studio contrast horizon band (gives chrome & foil realistic depth!)
      float horizonDark = exp(-pow((R.y + 0.08) * 4.2, 2.0));
      env = mix(env, vec3(0.24, 0.27, 0.32), horizonDark * (0.24 + crisp * 0.56));

      // Oblique curved overhead-left & right-shoulder studio softbox reflections (hugs balloon shoulders!)
      float sb1 = smoothstep(0.68, 0.96, dot(R, normalize(vec3(-0.64, 0.62, 0.45))));
      float sb2 = smoothstep(0.70, 0.96, dot(R, normalize(vec3(0.68, 0.38, 0.62))));
      float sb3 = smoothstep(0.72, 0.96, dot(R, normalize(vec3(0.10, -0.68, 0.72))));

      env += vec3(1.0, 0.995, 0.985) * (sb1 * (0.78 + crisp * 0.48) + sb2 * (0.55 + crisp * 0.32) + sb3 * 0.20);
      return env;
    }

    vec3 iridescence(float phase) {
      return 0.55 + 0.45 * cos(6.28318 * (phase + vec3(0.0, 0.33, 0.67)));
    }

    float heightAt(vec2 uv, out vec4 raw) {
      raw = texture2D(uGlyph, uv);
      float nd = raw.r;
      float pillow = raw.g;
      float lip = raw.b;

      // Inflation controls how taut and bulbous the pillow cross-section is
      float pExp = mix(1.45, 0.58, clamp(uInflation, 0.15, 1.2));
      float h = pow(max(pillow, 0.0001), pExp) * (0.42 + uInflation * 0.68);

      // Authentic radial Mylar foil tension puckers near the outer seam & inner corners!
      float crinkleMask = smoothstep(0.56, 0.08, nd) * smoothstep(0.01, 0.14, nd);
      if (uMaterial != 1) {
        vec2 c = uv - 0.5;
        float ang = atan(c.y, c.x);
        float w1 = sin(ang * 28.0 + nd * 14.0) * 0.5 + 0.5;
        float w2 = sin(ang * 47.0 - nd * 9.0 + uv.x * 16.0) * 0.5 + 0.5;
        float slack = mix(1.30, 0.62, clamp(uInflation, 0.2, 1.15));
        float matScale = (uMaterial == 0) ? 0.92 : (uMaterial == 2 ? 0.62 : 0.32);
        h += (w1 * 0.65 + w2 * 0.35 - 0.5) * 0.072 * crinkleMask * slack * matScale;
      }

      // Narrow crimped flat heat-seal seam around perimeter
      if (lip > 0.05 && nd < 0.08) {
        float crimp = sin((uv.x + uv.y) * 210.0) * 0.018;
        h = max(h, 0.03 + crimp * lip);
      }
      return h;
    }

    void main() {
      vec2 uv = vUV;
      vec4 rawC;
      float hC = heightAt(uv, rawC);
      float alpha = rawC.a;
      if (alpha < 0.04) discard;

      float texel = 1.65 / 128.0;
      vec4 tL, tR, tU, tD;
      float hL = heightAt(uv - vec2(texel, 0.0), tL);
      float hR = heightAt(uv + vec2(texel, 0.0), tR);
      float hU = heightAt(uv - vec2(0.0, texel), tU);
      float hD = heightAt(uv + vec2(0.0, texel), tD);

      float slope = mix(3.4, 5.2, clamp(uInflation, 0.2, 1.15));
      vec3 N = normalize(vec3((hL - hR) * slope + uTilt.x * 0.25, (hD - hU) * slope - uTilt.y * 0.25, 1.0));
      vec3 V = normalize(vec3(uTilt.x * 0.12, -uTilt.y * 0.12, 1.0));
      vec3 R = reflect(-V, N);

      float ndv = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - ndv, 2.6);

      vec3 L1 = normalize(vec3(-0.62, 0.62, 0.48));
      vec3 L2 = normalize(vec3(0.66, 0.36, 0.66));
      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      vec3 col = uBaseColor;

      if (uMaterial == 0) {
        // FOIL: Rich pastel Mylar + shoulder specular ribbons + iridescent rainbow Fresnel
        vec3 env = studioEnv(R, 0.55);
        vec3 irid = iridescence(fresnel * 1.5 + N.x * 0.48 - N.y * 0.30 + sin(uTime * 0.4) * 0.05);
        vec3 foilBase = mix(uBaseColor, mix(uBaseColor, irid, 0.62), uHoloAmt * (0.42 + 0.58 * fresnel));
        vec3 lit = foilBase * (0.68 + diff1 * 0.30 + diff2 * 0.14);
        col = mix(lit, env * mix(vec3(1.0), foilBase * 1.12, 0.58), 0.14 + fresnel * 0.56);
        float spec = pow(max(dot(N, H1), 0.0), 54.0) * 0.82 + pow(max(dot(N, H2), 0.0), 38.0) * 0.46;
        col += vec3(1.0, 0.995, 0.99) * spec;
      } else if (uMaterial == 1) {
        // LATEX: Velvety pastel rubber with warm subsurface rim glow
        vec3 env = studioEnv(R, 0.10);
        vec3 sss = mix(uBaseColor, vec3(1.0, 0.98, 0.95), 0.32);
        col = uBaseColor * (0.66 + diff1 * 0.34 + diff2 * 0.16);
        col = mix(col, sss, pow(1.0 - ndv, 2.2) * 0.30);
        col = mix(col, env, 0.06 + fresnel * 0.15);
        float spec = pow(max(dot(N, H1), 0.0), 18.0) * 0.28 + pow(max(dot(N, H2), 0.0), 14.0) * 0.14;
        col += vec3(1.0) * spec;
      } else if (uMaterial == 2) {
        // CHROME: Liquid mirror metallic studio reflection with crisp dark horizon wrap
        vec3 env = studioEnv(R, 1.0);
        vec3 tint = mix(vec3(0.92, 0.94, 0.97), uBaseColor * 1.04, 0.30);
        col = env * tint * (0.76 + fresnel * 0.32);
        float spec = pow(max(dot(N, H1), 0.0), 72.0) * 0.95 + pow(max(dot(N, H2), 0.0), 48.0) * 0.55;
        col += vec3(1.0) * spec;
      } else {
        // PEARL: Creamy lustrous mother-of-pearl sheen
        vec3 env = studioEnv(R, 0.34);
        vec3 nacre = iridescence(ndv * 0.85 + N.x * 0.32 + 0.18);
        vec3 pearlBase = mix(uBaseColor, vec3(0.97, 0.95, 0.92), 0.34);
        pearlBase = mix(pearlBase, nacre, 0.16 + fresnel * 0.24);
        col = pearlBase * (0.72 + diff1 * 0.26 + diff2 * 0.12);
        col = mix(col, env, 0.12 + fresnel * 0.40);
        float spec = pow(max(dot(N, H1), 0.0), 32.0) * 0.56 + pow(max(dot(N, H2), 0.0), 22.0) * 0.28;
        col += vec3(1.0, 0.99, 0.97) * spec;
      }

      // Soft highlight rolloff so curved specular ribbons gleam silky white without blowing out centers
      col = col / (1.0 + max(col - 0.85, 0.0) * 0.55);

      // Subtle rim darkening on crimped flat heat-seal flange so outline reads crisp against alabaster studio
      if (rawC.b > 0.15 && rawC.r < 0.08) {
        col = mix(col, col * 0.84 + vec3(0.06), rawC.b * 0.58);
      }

      col *= 0.92 + 0.08 * smoothstep(0.0, 0.35, ndv);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), smoothstep(0.05, 0.55, alpha));
    }
  `;

  function compileHBProg(gl) {
    const comp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('HB shader:', gl.getShaderInfoLog(sh));
      return sh;
    };
    const p = gl.createProgram();
    gl.attachShader(p, comp(gl.VERTEX_SHADER, HB_VS));
    gl.attachShader(p, comp(gl.FRAGMENT_SHADER, HB_FS));
    gl.linkProgram(p);
    return p;
  }

  // Shared 3D Type Helium Balloon State (synced seamlessly between inline tile & fullscreen)
  const sharedBalloon = {
    text: 'FLOAT',
    material: 'foil',
    inflation: 0.78,
    wind: false
  };

  function mountHeliumBalloon(container, options = {}) {
    const isFull = !!options.fullscreen;
    container.innerHTML = '';
    container.className = 'dy-stage dy-balloon' + (isFull ? ' dy-full' : '');

    container.innerHTML =
      '<canvas class="hb-canvas" aria-label="Helium Balloon 3D 气球字体：可输入任意文字、拖拽戳动气球、切换材质充气与微风"></canvas>' +
      '<div class="hb-type-bar">' +
        '<span class="hb-type-badge">3D TYPE</span>' +
        '<input class="hb-input" maxlength="8" aria-label="输入 3D 气球文字" placeholder="FLOAT" spellcheck="false">' +
        '<button type="button" class="hb-preset" data-word="FLOAT">FLOAT</button>' +
        '<button type="button" class="hb-preset" data-word="MINEST">MINEST</button>' +
        '<button type="button" class="hb-preset" data-word="2026">2026</button>' +
      '</div>' +
      '<div class="hb-dock">' +
        '<div class="hb-sec">' +
          '<span class="hb-lbl">MATERIAL</span>' +
          '<div class="hb-mats">' +
            MATERIALS.map(m =>
              '<button type="button" class="hb-mat" data-mat="' + m.id + '">' +
                '<span class="hb-mat-ico">' + MAT_ICONS[m.id] + '</span>' +
                '<span>' + m.label + '</span>' +
              '</button>'
            ).join('') +
          '</div>' +
        '</div>' +
        '<div class="hb-div"></div>' +
        '<div class="hb-sec hb-sec-inf">' +
          '<span class="hb-lbl">INFLATION</span>' +
          '<div class="hb-slider-wrap">' +
            '<span class="hb-sign">−</span>' +
            '<input type="range" class="hb-inf-range" min="0.24" max="1.15" step="0.02" aria-label="充气程度">' +
            '<span class="hb-sign">+</span>' +
          '</div>' +
        '</div>' +
        '<div class="hb-div"></div>' +
        '<div class="hb-sec hb-sec-wind">' +
          '<span class="hb-lbl">WIND</span>' +
          '<div class="hb-wind-row">' +
            '<svg class="hb-wind-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h8a2 2 0 1 1-2 2"/></svg>' +
            '<button type="button" class="hb-toggle" role="switch" aria-label="开启或关闭微风"><i></i></button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const displayCanvas = container.querySelector('.hb-canvas');
    const dctx = displayCanvas.getContext('2d');
    const inputEl = container.querySelector('.hb-input');
    const matBtns = [...container.querySelectorAll('.hb-mat')];
    const infRange = container.querySelector('.hb-inf-range');
    const windBtn = container.querySelector('.hb-toggle');

    // Dedicated offscreen WebGL glyph renderer (192x192 per balloon letter)
    const glCanvas = document.createElement('canvas');
    glCanvas.width = 192;
    glCanvas.height = 192;
    const gl = glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
    let prog = null, quadBuf = null, glyphTex = null;
    if (gl) {
      prog = compileHBProg(gl);
      quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
      glyphTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, glyphTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    // Per-letter spring physics array
    let letters = [];
    function rebuildLetters() {
      const chars = [...(sharedBalloon.text.trim() || 'FLOAT')].slice(0, 8);
      letters = chars.map((ch, idx) => {
        const pal = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];
        const field = buildGlyphField(ch);
        // Subtle natural float height & playful initial tilt matching photo-1.jpg
        const initTilts = [-0.05, 0.03, -0.015, 0.035, -0.04, 0.025, -0.03, 0.02];
        const initLift = [-0.02, 0.01, -0.01, 0.015, -0.025, 0.01, -0.015, 0.01];
        return {
          ch,
          field,
          pal,
          ox: 0,
          oy: initLift[idx % initLift.length] * 120,
          vx: 0,
          vy: 0,
          rot: initTilts[idx % initTilts.length],
          vrot: 0,
          phase: idx * 1.15 + 0.4,
          screenX: 0,
          screenY: 0,
          screenSize: 100
        };
      });
    }
    rebuildLetters();

    function syncUI() {
      if (document.activeElement !== inputEl) inputEl.value = sharedBalloon.text;
      matBtns.forEach(b => b.classList.toggle('on', b.dataset.mat === sharedBalloon.material));
      infRange.value = String(sharedBalloon.inflation);
      windBtn.classList.toggle('on', sharedBalloon.wind);
      windBtn.setAttribute('aria-checked', String(sharedBalloon.wind));
    }
    syncUI();

    function resize() {
      const r = container.getBoundingClientRect();
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const w = Math.max(260, Math.round((r.width || 620) * dpr));
      const h = Math.max(180, Math.round((r.height || 380) * dpr));
      if (displayCanvas.width !== w || displayCanvas.height !== h) {
        displayCanvas.width = w;
        displayCanvas.height = h;
      }
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Interactive Drag / Poke / Bounce Physics on Individual Balloon Letters!
    let dragIdx = -1, dragOffX = 0, dragOffY = 0;
    function canvasPt(e) {
      const r = displayCanvas.getBoundingClientRect();
      return [
        ((e.clientX - r.left) / r.width) * displayCanvas.width,
        ((e.clientY - r.top) / r.height) * displayCanvas.height
      ];
    }

    displayCanvas.addEventListener('pointerdown', e => {
      e.stopPropagation();
      const [px, py] = canvasPt(e);
      let best = -1, bestD = 1e9;
      for (let i = 0; i < letters.length; i++) {
        const L = letters[i];
        const d = Math.hypot(px - L.screenX, py - L.screenY);
        if (d < L.screenSize * 0.56 && d < bestD) { best = i; bestD = d; }
      }
      if (best >= 0) {
        displayCanvas.setPointerCapture(e.pointerId);
        dragIdx = best;
        const L = letters[best];
        dragOffX = px - L.screenX;
        dragOffY = py - L.screenY;
        L.vy -= 120;
        L.vrot += (Math.random() - 0.5) * 1.4;
        playBalloonBoop(0.92 + best * 0.08);
      }
    });
    displayCanvas.addEventListener('pointermove', e => {
      if (dragIdx < 0 || !letters[dragIdx]) return;
      const [px, py] = canvasPt(e);
      const L = letters[dragIdx];
      const targetOx = (px - dragOffX) - (L.screenX - L.ox);
      const targetOy = (py - dragOffY) - (L.screenY - L.oy);
      L.vx = (targetOx - L.ox) * 14;
      L.vy = (targetOy - L.oy) * 14;
      L.ox = targetOx;
      L.oy = targetOy;
    });
    const endDrag = () => { dragIdx = -1; };
    displayCanvas.addEventListener('pointerup', endDrag);
    displayCanvas.addEventListener('pointercancel', endDrag);

    // UI Controls Wiring
    inputEl.addEventListener('click', e => e.stopPropagation());
    inputEl.addEventListener('pointerdown', e => e.stopPropagation());
    inputEl.addEventListener('input', e => {
      e.stopPropagation();
      const val = e.target.value.toUpperCase();
      sharedBalloon.text = val;
      rebuildLetters();
    });
    container.querySelector('.hb-type-bar').addEventListener('click', e => {
      e.stopPropagation();
      const p = e.target.closest('[data-word]');
      if (!p) return;
      sharedBalloon.text = p.dataset.word;
      rebuildLetters();
      syncUI();
      playBalloonBoop(1.1);
    });
    container.querySelector('.hb-dock').addEventListener('click', e => {
      e.stopPropagation();
      const mb = e.target.closest('.hb-mat');
      if (mb) {
        sharedBalloon.material = mb.dataset.mat;
        syncUI();
        playBalloonBoop(1.05);
        return;
      }
      if (e.target.closest('.hb-toggle')) {
        sharedBalloon.wind = !sharedBalloon.wind;
        syncUI();
        if (sharedBalloon.wind) {
          for (const L of letters) { L.vx += 95 + Math.random() * 65; L.vrot += 0.45; }
        }
      }
    });
    infRange.addEventListener('pointerdown', e => e.stopPropagation());
    infRange.addEventListener('input', e => {
      e.stopPropagation();
      sharedBalloon.inflation = Number(e.target.value);
    });

    // Draw 3D shaded curly helical satin ribbon + balloon tie knot
    function drawCurlyRibbon(ctx, topX, topY, floorY, pal, sway, t, phase, scale) {
      const span = Math.max(24, floorY - topY);
      const segs = 26;
      const amp = 8.5 * scale;
      const ribW = 5.2 * scale;

      // Tiny balloon tie neck knot at topX, topY
      ctx.save();
      ctx.fillStyle = pal.ribbonShade;
      ctx.beginPath();
      ctx.moveTo(topX - 3.5 * scale, topY - 1);
      ctx.lineTo(topX + 3.5 * scale, topY - 1);
      ctx.lineTo(topX + 5.5 * scale, topY + 6.5 * scale);
      ctx.lineTo(topX - 5.5 * scale, topY + 6.5 * scale);
      ctx.closePath();
      ctx.fill();

      // Helical ribbon strip shaded front/back like curled gift satin!
      for (let i = 0; i < segs; i++) {
        const f0 = i / segs;
        const f1 = (i + 1) / segs;
        const twist0 = f0 * Math.PI * 5.2 + phase * 0.4;
        const twist1 = f1 * Math.PI * 5.2 + phase * 0.4;
        const breeze0 = sway * Math.pow(f0, 1.35) + Math.sin(t * 2.1 + f0 * 4 + phase) * (sharedBalloon.wind ? 9 : 2.2) * scale * f0;
        const breeze1 = sway * Math.pow(f1, 1.35) + Math.sin(t * 2.1 + f1 * 4 + phase) * (sharedBalloon.wind ? 9 : 2.2) * scale * f1;

        const x0 = topX + Math.sin(twist0) * amp + breeze0;
        const y0 = topY + 4 * scale + f0 * span;
        const x1 = topX + Math.sin(twist1) * amp + breeze1;
        const y1 = topY + 4 * scale + f1 * span;

        const facing = Math.cos((twist0 + twist1) * 0.5);
        const w = Math.max(1.4 * scale, Math.abs(facing) * ribW);

        ctx.strokeStyle = facing >= 0 ? pal.ribbon : pal.ribbonShade;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Render one inflated 3D balloon glyph via WebGL onto glCanvas
    function renderGlyphWebGL(L, matCode, now) {
      if (!gl || !prog) return false;
      gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glyphTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GLYPH_S, GLYPH_S, 0, gl.RGBA, gl.UNSIGNED_BYTE, L.field.rgba);

      gl.useProgram(prog);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1i(gl.getUniformLocation(prog, 'uGlyph'), 0);
      gl.uniform3fv(gl.getUniformLocation(prog, 'uBaseColor'), L.pal.base);
      gl.uniform1f(gl.getUniformLocation(prog, 'uHoloAmt'), L.pal.holo);
      gl.uniform1f(gl.getUniformLocation(prog, 'uInflation'), sharedBalloon.inflation);
      gl.uniform1i(gl.getUniformLocation(prog, 'uMaterial'), matCode);
      gl.uniform2f(gl.getUniformLocation(prog, 'uTilt'), L.rot * 1.4, L.vy * 0.002);
      gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), now * 0.001);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(aPos);
      return true;
    }

    function stepAndDraw(dt, now) {
      const W = displayCanvas.width, H = displayCanvas.height;
      const t = now * 0.001;

      // 1. Warm alabaster studio backdrop + soft studio floor (matching photo-1.jpg!)
      const bg = dctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0.0, '#f4f0ea');
      bg.addColorStop(0.72, '#f1ece4');
      bg.addColorStop(0.84, '#ebe5dc');
      bg.addColorStop(1.0, '#f5f1eb');
      dctx.fillStyle = bg;
      dctx.fillRect(0, 0, W, H);

      const n = letters.length;
      if (!n) return;

      // Responsive layout spacing for 1..8 letters above the studio dock
      const dockH = isFull ? 105 * (W / (container.clientWidth || W)) : 74 * (W / (container.clientWidth || W));
      const topPad = isFull ? 66 * (W / (container.clientWidth || W)) : 46 * (W / (container.clientWidth || W));
      const usableH = Math.max(100, H - dockH - topPad);
      const letterSize = Math.min(usableH * 0.68, (W * 0.80) / Math.max(2.6, n * 0.82));
      const spacing = letterSize * 0.78;
      const totalW = spacing * (n - 1);
      const startX = W * 0.5 - totalW * 0.5;
      const baseY = topPad + usableH * 0.41;
      const floorY = topPad + usableH * 0.94;
      const scale = letterSize / 150;

      // 2. Helium Buoyancy, Wind Gusts & Soft Elastic Letter Collisions
      const windGust = sharedBalloon.wind ? (Math.sin(t * 2.4) * 18 + 16) * scale : 0;
      for (let i = 0; i < n; i++) {
        const L = letters[i];
        const bob = Math.sin(t * 1.65 + L.phase) * 7.5 * scale;
        const windX = windGust * (0.85 + 0.3 * Math.sin(t * 1.7 + L.phase));
        if (i !== dragIdx) {
          // Spring return toward buoyant rest position
          const targetOx = windX;
          const targetOy = bob;
          L.vx += (targetOx - L.ox) * 18 * dt;
          L.vy += (targetOy - L.oy) * 16 * dt;
          L.vx *= Math.pow(0.08, dt);
          L.vy *= Math.pow(0.08, dt);
          L.ox += L.vx * dt;
          L.oy += L.vy * dt;
        }
        const targetRot = (sharedBalloon.wind ? 0.14 : 0) + L.vx * 0.0006 + Math.sin(t * 1.15 + L.phase) * 0.038;
        L.vrot += (targetRot - L.rot) * 22 * dt;
        L.vrot *= Math.pow(0.06, dt);
        L.rot += L.vrot * dt;

        L.screenX = startX + i * spacing + L.ox;
        L.screenY = baseY + L.oy;
        L.screenSize = letterSize * (0.90 + sharedBalloon.inflation * 0.14);
      }

      // Soft neighbor bounce when dragging/wind pushes balloons together
      for (let i = 0; i < n - 1; i++) {
        const a = letters[i], b = letters[i + 1];
        const minGap = spacing * 0.72;
        const dx = b.screenX - a.screenX;
        if (dx < minGap) {
          const push = (minGap - dx) * 6;
          if (i !== dragIdx) a.vx -= push * dt * 10;
          if (i + 1 !== dragIdx) b.vx += push * dt * 10;
        }
      }

      const matObj = MATERIALS.find(m => m.id === sharedBalloon.material) || MATERIALS[0];

      // 3. Soft diffused floor contact shadows & curly ribbons
      for (let i = 0; i < n; i++) {
        const L = letters[i];
        const liftFactor = Math.max(0.45, Math.min(1.2, 1 - (baseY - L.screenY) / (letterSize * 2)));
        // Floor contact shadow ellipse
        dctx.save();
        const sg = dctx.createRadialGradient(L.screenX, floorY, 2, L.screenX, floorY, L.screenSize * 0.34 * liftFactor);
        sg.addColorStop(0, 'rgba(130, 118, 104, 0.22)');
        sg.addColorStop(1, 'rgba(130, 118, 104, 0)');
        dctx.fillStyle = sg;
        dctx.beginPath();
        dctx.ellipse(L.screenX, floorY, L.screenSize * 0.34 * liftFactor, L.screenSize * 0.065 * liftFactor, 0, 0, Math.PI * 2);
        dctx.fill();
        dctx.restore();

        // Attach curly ribbon to bottom valve of balloon letter
        const tieLocalX = (L.field.tieX - 0.5) * L.screenSize;
        const tieLocalY = (L.field.tieY - 0.5) * L.screenSize;
        const cs = Math.cos(L.rot), sn = Math.sin(L.rot);
        const rx = L.screenX + tieLocalX * cs - tieLocalY * sn;
        const ry = L.screenY + tieLocalX * sn + tieLocalY * cs;
        drawCurlyRibbon(dctx, rx, ry, floorY, L.pal, -L.ox * 0.45 + (sharedBalloon.wind ? 26 * scale : 0), t, L.phase, scale);
      }

      // 4. Draw each WebGL-inflated 3D Balloon Letter
      for (let i = 0; i < n; i++) {
        const L = letters[i];
        renderGlyphWebGL(L, matObj.code, now);
        dctx.save();
        dctx.translate(L.screenX, L.screenY);
        dctx.rotate(L.rot);
        dctx.drawImage(glCanvas, -L.screenSize * 0.5, -L.screenSize * 0.5, L.screenSize, L.screenSize);
        dctx.restore();
      }
    }

    let visible = true;
    const io = observeVis(container, v => { visible = v; });
    let lastT = performance.now(), rafId = 0, alive = true;
    function loop(now) {
      if (!alive) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (visible) stepAndDraw(dt, now);
      rafId = requestAnimationFrame(loop);
    }
    stepAndDraw(0.016, performance.now());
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

  global.mountHeliumBalloon = mountHeliumBalloon;
})(window);
