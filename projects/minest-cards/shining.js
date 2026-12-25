/* ============================================================================
   SHINING — 3D Interactive Picture Book (Replicated from @302chanwoo)
   8 poetic interactive chapters shaped by light, parallax depth & typography:
     0. Cover & Book Opening (espresso hardcover, brass corners, white halo, cat)
     1. Enchanted Misty Forest (magenta-purple to olive fog, tall trunks, cyan orb)
     2. Golden Stillness Ruins (ochre mist, ruined arches & tilted monument)
     3. Moonlit Ocean Waves (slate-teal layered cel waves, pink star orb)
     4. Ink-Brush Mountain & Rain (monochrome woodcut peaks, rain, golden orb)
     5. Balloon Bouquet Horizon (twilight sky, faceted pastel balloons)
     6. Sunlit Watercolor Blobs (warm butter yellow + drifting frosted color fields)
     7. Chromatic Concentric Arcs & SHINING Finale
   Includes EN / KO bilingual spatial typography & pulsing golden ripple button.
   ============================================================================ */

function mountShining(container, options = {}) {
  const isFull = !!options.fullscreen;

  const CHAPTERS = [
    {
      id: 'cover',
      en: ['SHINING', 'Tap the star to open the storybook'],
      ko: ['SHINING', '별빛을 눌러 동화책을 열어보세요'],
      orb: '#fff6dc', darkText: true
    },
    {
      id: 'forest',
      en: ['I gave the small star a name.', 'It felt as if the forest listened.'],
      ko: ['작은 별에게 이름을 지어주었다.', '숲이 조용히 귀 기울이는 것 같았다.'],
      orb: '#9fffe8', darkText: false
    },
    {
      id: 'ruins',
      en: ['The next day, and the day after,', 'everything seemed to stop. Only stillness.'],
      ko: ['다음 날도, 그다음 날도,', '모든 것이 멈춘 듯했다. 오직 고요뿐.'],
      orb: '#ffeab8', darkText: true
    },
    {
      id: 'ocean',
      en: ['The darkness of that day,', 'one small breath that never faded.'],
      ko: ['그날의 어둠, 그날의 공기,', '지워지지 않은 작은 숨결 하나.'],
      orb: '#ffd4e5', darkText: false
    },
    {
      id: 'mountain',
      en: ["The small star's delicate breath", 'continued somewhere inside me.'],
      ko: ['그 작은 떨림은 숨결처럼 조용히', '내 안에 스며들었다.'],
      orb: '#fff2c2', darkText: false
    },
    {
      id: 'balloons',
      en: ['Each day, I offered the small star', 'words that floated into the night.'],
      ko: ['매일 나는 작은 별에게', '밤하늘로 떠오르는 말들을 건넸다.'],
      orb: '#fff6dc', darkText: false
    },
    {
      id: 'blobs',
      en: ['A small world was growing inside,', 'opening with a light of its own.'],
      ko: ['작은 세계가 속에서 자라고 있었다.', '자기만의 빛으로 열리고 있었다.'],
      orb: '#ffffff', darkText: true
    },
    {
      id: 'rings',
      en: ['SHINING', 'A quiet light stays with you'],
      ko: ['SHINING', '작지만 분명한 빛이 여기에'],
      orb: '#fff6dc', darkText: true
    }
  ];

  const root = document.createElement('div');
  root.className = 'sh-root' + (isFull ? ' sh-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'sh-canvas';
  root.appendChild(canvas);

  // Top-right bilingual language pill matching shining.302chanwoo.com
  const langBar = document.createElement('div');
  langBar.className = 'sh-lang';
  langBar.innerHTML =
    '<button type="button" class="on" data-lang="en">EN</button>' +
    '<span>/</span>' +
    '<button type="button" data-lang="ko">KO</button>';
  root.appendChild(langBar);

  // Pulsing golden-ripple progression button (.story-next-button)
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'sh-next';
  nextBtn.setAttribute('aria-label', 'Next chapter');
  nextBtn.innerHTML =
    '<i class="sh-rip r1"></i><i class="sh-rip r2"></i><i class="sh-ring"></i><i class="sh-dot"></i>';
  root.appendChild(nextBtn);

  // Chapter progress dots
  const dots = document.createElement('div');
  dots.className = 'sh-dots';
  dots.innerHTML = CHAPTERS.map((_, i) => '<button type="button" data-ch="' + i + '" class="' + (i === 0 ? 'on' : '') + '" aria-label="Scene ' + (i + 1) + '"></button>').join('');
  root.appendChild(dots);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');
  let W = 400, H = 260, dpr = isFull ? Math.min(window.devicePixelRatio || 1, 1.25) : 1.0;
  let alive = true, visible = true, raf = 0;

  let chIdx = 0;
  let lang = 'en';
  let fade = 1.0; // scene transition blend
  let px = 0, py = 0, tpx = 0, tpy = 0; // smooth 3D parallax
  let t0 = performance.now();

  // Deterministic scene particles / rain / balloons
  const motes = [];
  const balloons = [];
  const balCols = ['#f6df6e', '#a9df70', '#f47b7b', '#7ec8f4', '#b794f4', '#fbd38d', '#f687b3'];
  let seed = 30207;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 42; i++) {
    motes.push({ x: rnd(), y: rnd(), s: 1.5 + rnd() * 3, sp: 0.15 + rnd() * 0.45, ph: rnd() * 6.28 });
  }
  for (let i = 0; i < 18; i++) {
    balloons.push({
      x: 0.34 + (rnd() - 0.5) * 0.46,
      y: 0.20 + rnd() * 0.52,
      r: 14 + rnd() * 22,
      col: balCols[i % balCols.length],
      ph: rnd() * 6.28,
      z: 0.5 + rnd() * 0.7
    });
  }
  balloons.sort((a, b) => a.z - b.z);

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

  function setChapter(i) {
    chIdx = (i + CHAPTERS.length) % CHAPTERS.length;
    fade = 0.0;
    dots.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === chIdx));
  }

  nextBtn.addEventListener('click', e => { e.stopPropagation(); setChapter(chIdx + 1); });
  canvas.addEventListener('click', () => setChapter(chIdx + 1));
  dots.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button[data-ch]');
    if (b) setChapter(Number(b.dataset.ch));
  });
  langBar.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button[data-lang]');
    if (!b) return;
    lang = b.dataset.lang;
    langBar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.lang === lang));
  });
  root.addEventListener('pointermove', e => {
    const r = root.getBoundingClientRect();
    tpx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    tpy = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  root.addEventListener('pointerleave', () => { tpx = 0; tpy = 0; });

  // ---- Iconic Matte-Black Cat Character with Oversized White-Ringed Eyes ----
  function drawCat(cx, cy, s, t, tilt = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Subtle ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,.24)';
    ctx.beginPath(); ctx.ellipse(0, 15 * s, 9 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();

    // Tiny tapered body & stubby legs
    ctx.fillStyle = '#0f1014';
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 6.2 * s, 8.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4.2 * s, 11 * s, 2.4 * s, 5 * s);
    ctx.fillRect(1.8 * s, 11 * s, 2.4 * s, 5 * s);

    // Pointed triangular ears
    ctx.beginPath();
    ctx.moveTo(-10 * s, -8 * s); ctx.lineTo(-11 * s, -22 * s); ctx.lineTo(-2 * s, -13 * s);
    ctx.moveTo(10 * s, -8 * s);  ctx.lineTo(11 * s, -22 * s);  ctx.lineTo(2 * s, -13 * s);
    ctx.fill();

    // Spherical head
    ctx.beginPath();
    ctx.arc(0, -6 * s, 11.2 * s, 0, Math.PI * 2);
    ctx.fill();

    // Oversized expressive white-ringed circular eyes (with gentle blink!)
    const blink = Math.sin(t * 1.9) > 0.96 ? 0.14 : 1.0;
    const lookX = px * 1.4 * s, lookY = py * 1.0 * s;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 4.7 * s, -4.6 * s);
      ctx.scale(1, blink);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, 0, 3.6 * s, 4.1 * s, dir * 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0b0c10';
      ctx.beginPath(); ctx.ellipse(lookX * 0.45, lookY * 0.45, 2.2 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- Glowing Floating Star Orb ----
  function drawOrb(cx, cy, r, col, t) {
    const pulse = 1 + 0.08 * Math.sin(t * 2.8);
    const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 3.4 * pulse);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, col);
    g.addColorStop(0.65, col + '55');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r * 3.4 * pulse, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#fffef8';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.72 * pulse, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Spatial Story Typography ----
  function drawStoryText(lines, yRatio, dark, alpha) {
    if (!lines || !lines.length) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const baseSize = isFull ? 22 : 13.5;
    lines.forEach((line, idx) => {
      const isTitle = line === 'SHINING';
      ctx.font = isTitle
        ? '700 ' + (isFull ? 32 : 20) + 'px Georgia,"Noto Serif KR",serif'
        : (idx === 0 ? 'italic ' : '') + '500 ' + baseSize + 'px Georgia,"Noto Serif KR","Songti SC",serif';
      ctx.fillStyle = dark ? 'rgba(22,26,30,.86)' : 'rgba(255,252,245,.90)';
      ctx.shadowColor = dark ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.45)';
      ctx.shadowBlur = 10;
      ctx.fillText(line, W * 0.5 - px * 10, H * yRatio + idx * (baseSize * 1.48) - py * 6);
    });
    ctx.restore();
  }

  // =========================================================================
  // 8 SCENE RENDERERS
  // =========================================================================

  function renderCover(t, S) {
    // Misty teal-cyan radial backdrop matching social.png
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 16, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#8db8bf'); bg.addColorStop(0.55, '#b8d5da'); bg.addColorStop(1, '#eef5f7');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Expanding concentric translucent white ripple rings
    const cx = W * 0.5 - px * 14, cy = H * 0.52 - py * 10;
    for (let i = 0; i < 3; i++) {
      const rp = ((t * 0.25 + i / 3) % 1);
      ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - rp) * 0.55).toFixed(2) + ')';
      ctx.lineWidth = 5 * S;
      ctx.beginPath();
      ctx.ellipse(cx, cy, (58 + rp * 115) * S, (42 + rp * 82) * S, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stylized 3D Hardcover SHINING Book with white sticker outline & brass L-corners
    ctx.save();
    ctx.translate(cx - 12 * S, cy + Math.sin(t * 1.5) * 3 * S);
    ctx.rotate(-0.22 + px * 0.05);

    const bw = 96 * S, bh = 114 * S;
    // White sticker halo contour
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 - 7 * S, -bh * 0.5 - 7 * S, bw + 14 * S, bh + 22 * S, 16 * S);
    ctx.fill();

    // Thick 3D page-block bottom edge
    ctx.fillStyle = '#22130c';
    ctx.beginPath(); ctx.roundRect(-bw * 0.5, -bh * 0.5 + 10 * S, bw, bh, 11 * S); ctx.fill();
    ctx.fillStyle = '#e8e2d5';
    ctx.fillRect(-bw * 0.44, bh * 0.5 - 2 * S, bw * 0.88, 7 * S);

    // Main dark espresso hardcover + recessed panel
    ctx.fillStyle = '#331d12';
    ctx.beginPath(); ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 11 * S); ctx.fill();
    ctx.fillStyle = '#4c2f1e';
    ctx.strokeStyle = '#24140c';
    ctx.lineWidth = 2 * S;
    ctx.beginPath(); ctx.roundRect(-bw * 0.34, -bh * 0.42, bw * 0.74, bh * 0.84, 5 * S); ctx.fill(); ctx.stroke();

    // Brass / gold L-shaped corner brackets
    ctx.fillStyle = '#c8a858';
    ctx.beginPath();
    ctx.moveTo(bw * 0.16, -bh * 0.5); ctx.lineTo(bw * 0.5, -bh * 0.5); ctx.lineTo(bw * 0.5, -bh * 0.24);
    ctx.lineTo(bw * 0.32, -bh * 0.24); ctx.lineTo(bw * 0.32, -bh * 0.36); ctx.lineTo(bw * 0.16, -bh * 0.36); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bw * 0.14, bh * 0.5 + 9 * S); ctx.lineTo(bw * 0.5, bh * 0.5 + 9 * S); ctx.lineTo(bw * 0.5, bh * 0.22);
    ctx.lineTo(bw * 0.30, bh * 0.22); ctx.lineTo(bw * 0.30, bh * 0.36); ctx.lineTo(bw * 0.14, bh * 0.36); ctx.closePath();
    ctx.fill();

    // Cover title + golden orb ring emblem
    ctx.fillStyle = '#f8f4ea';
    ctx.font = '700 ' + (11 * S) + 'px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHINING', 4 * S, -bh * 0.24);
    ctx.strokeStyle = '#fff0b3'; ctx.lineWidth = 2.2 * S;
    ctx.beginPath(); ctx.ellipse(4 * S, 6 * S, 18 * S, 14 * S, 0, 0, Math.PI * 2); ctx.stroke();
    drawOrb(4 * S, 6 * S, 11 * S, '#ffe89c', t);
    ctx.restore();

    // Little black cat peeking beside the book
    drawCat(cx + 68 * S, cy - 32 * S + Math.sin(t * 2.1) * 2.5 * S, S * 1.12, t, 0.08);
  }

  function renderForest(t, S) {
    // Deep magenta-purple bottom to olive-sage misty forest canopy
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#7c8256'); bg.addColorStop(0.45, '#59425a'); bg.addColorStop(1, '#311a36');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Layered dark silhouetted low-poly tree trunks with 3D parallax
    const trees = [
      { x: 0.08, w: 32, z: 1.2 }, { x: 0.21, w: 22, z: 0.8 }, { x: 0.33, w: 14, z: 0.5 },
      { x: 0.67, w: 16, z: 0.55 }, { x: 0.78, w: 26, z: 0.85 }, { x: 0.91, w: 36, z: 1.25 }
    ];
    for (const tr of trees) {
      const tx = W * tr.x - px * 32 * tr.z;
      ctx.fillStyle = tr.z > 0.9 ? '#221526' : (tr.z > 0.65 ? '#3b283f' : '#534354');
      ctx.fillRect(tx - tr.w * S * 0.5, 0, tr.w * S, H);
    }

    // Floating square dust motes
    for (const m of motes) {
      const mx = (m.x * W + Math.sin(t * m.sp + m.ph) * 18) % W;
      const my = (m.y * H - t * 10 * m.sp + H * 10) % H;
      ctx.fillStyle = 'rgba(220,255,235,.45)';
      ctx.fillRect(mx, my, m.s * S * 0.9, m.s * S * 0.9);
    }

    drawOrb(W * 0.5 - px * 10, H * 0.60 + Math.sin(t * 2) * 5, 11 * S, '#9fffe8', t);
    drawCat(W * 0.5 - px * 14, H * 0.78, S * 1.05, t);
    drawStoryText(CHAPTERS[1][lang], 0.34, false, fade);
  }

  function renderRuins(t, S) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#eee0bc'); bg.addColorStop(0.6, '#d6bc8e'); bg.addColorStop(1, '#a98a60');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Distant ruined arches & conical tower
    ctx.fillStyle = 'rgba(138,110,76,.45)';
    const shift = -px * 16;
    ctx.fillRect(W * 0.14 + shift, H * 0.42, 18 * S, H * 0.58);
    ctx.fillRect(W * 0.25 + shift, H * 0.48, 16 * S, H * 0.52);
    ctx.beginPath();
    ctx.moveTo(W * 0.78 + shift, H * 0.34);
    ctx.lineTo(W * 0.72 + shift, H * 0.50);
    ctx.lineTo(W * 0.84 + shift, H * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(W * 0.74 + shift, H * 0.50, 32 * S, H * 0.50);

    // Tilted segmented stone pillar with cat perched atop
    ctx.save();
    ctx.translate(W * 0.5 - px * 22, H * 0.95);
    ctx.rotate(0.14);
    ctx.fillStyle = '#7e6547';
    ctx.fillRect(-18 * S, -110 * S, 36 * S, 120 * S);
    ctx.fillStyle = '#9c7f5a';
    ctx.fillRect(-18 * S, -110 * S, 16 * S, 120 * S);
    drawCat(0, -124 * S, S * 0.95, t, -0.14);
    drawOrb(18 * S, -152 * S + Math.sin(t * 2) * 4, 9 * S, '#fff6dc', t);
    ctx.restore();

    drawStoryText(CHAPTERS[2][lang], 0.24, true, fade);
  }

  function renderOcean(t, S) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2c4157'); bg.addColorStop(0.55, '#46697d'); bg.addColorStop(1, '#1e3345');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Layered stylized cel-shaded ocean wave ribbons
    const cols = ['#38586d', '#497288', '#2c5168', '#1d3b50'];
    for (let layer = 0; layer < 4; layer++) {
      ctx.fillStyle = cols[layer];
      ctx.beginPath();
      const baseY = H * (0.56 + layer * 0.11) - py * (4 + layer * 3);
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 14) {
        const y = baseY + Math.sin(x * 0.014 + t * (0.9 + layer * 0.25) + layer * 1.6) * (9 + layer * 2.5);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      if (layer === 1) {
        drawOrb(W * 0.5 - px * 10, baseY - 38 * S + Math.sin(t * 2) * 4, 11 * S, '#ffd4e5', t);
        drawCat(W * 0.5 - px * 12, baseY - 4 * S, S * 0.96, t);
      }
    }
    drawStoryText(CHAPTERS[3][lang], 0.25, false, fade);
  }

  function renderMountain(t, S) {
    // High-contrast monochrome charcoal fog + woodcut ink-brush peaks + rain!
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.58, 12, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#5a5c60'); bg.addColorStop(0.65, '#34363a'); bg.addColorStop(1, '#1b1c1f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Falling vertical dark rain streaks
    ctx.strokeStyle = 'rgba(18,18,22,.45)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 73 + 19) % 100) / 100 * W;
      const ry = ((t * 220 + i * 97) % (H + 90)) - 90;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 54); ctx.stroke();
    }

    // Faceted low-poly ink-brush striped mountain island
    const cx = W * 0.5 - px * 16, baseY = H * 0.86;
    const peaks = [
      [-120, 0], [-85, -36], [-48, -22], [-18, -58], [10, -40], [42, -52], [86, -28], [122, 0]
    ];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + peaks[0][0] * S, baseY);
    for (const [mx, my] of peaks) ctx.lineTo(cx + mx * S, baseY + my * S);
    ctx.lineTo(cx + 85 * S, baseY + 26 * S);
    ctx.lineTo(cx - 85 * S, baseY + 26 * S);
    ctx.closePath();
    ctx.fillStyle = '#e7e7e4';
    ctx.fill();
    ctx.clip();

    // Bold organic ink-brush woodcut contour stripes
    ctx.strokeStyle = '#18191d';
    for (let i = -8; i <= 8; i++) {
      ctx.lineWidth = (i % 2 === 0 ? 5.5 : 3.2) * S;
      ctx.beginPath();
      ctx.moveTo(cx + i * 18 * S - 30 * S, baseY - 65 * S);
      ctx.quadraticCurveTo(cx + i * 16 * S + 14 * S, baseY - 22 * S, cx + i * 20 * S - 12 * S, baseY + 30 * S);
      ctx.stroke();
    }
    ctx.restore();

    // Cat perched on summit + sole warm golden star orb!
    drawOrb(cx - 8 * S, baseY - 76 * S + Math.sin(t * 2.2) * 3, 12 * S, '#fff0b3', t);
    drawCat(cx - 12 * S, baseY - 62 * S, S * 0.82, t);
    drawStoryText(CHAPTERS[4][lang], 0.24, false, fade);
  }

  function renderBalloons(t, S) {
    // Deep twilight navy sky + curved dark-teal horizon
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#222b44'); bg.addColorStop(0.75, '#344160'); bg.addColorStop(1, '#1a243a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Curved dark-teal planet/hill horizon
    ctx.fillStyle = '#244b54';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 1.48, W * 0.88, H * 0.72, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Cluster of large faceted pastel balloons on curved strings
    const originX = W * 0.5 - px * 14, originY = H * 0.82;
    for (const b of balloons) {
      const bx = W * b.x + Math.sin(t * 0.8 + b.ph) * 8 * b.z - px * 24 * b.z;
      const by = H * b.y + Math.cos(t * 0.9 + b.ph) * 6 * b.z - py * 14 * b.z;
      // Curved string
      ctx.strokeStyle = 'rgba(210,230,245,.32)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.quadraticCurveTo((originX + bx) * 0.5 + Math.sin(t + b.ph) * 10, (originY + by) * 0.5 + 14, bx, by + b.r * S * 0.7);
      ctx.stroke();

      // Low-poly faceted octagon balloon
      const r = b.r * S;
      ctx.fillStyle = b.col;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.2;
        const px2 = bx + Math.cos(a) * r, py2 = by + Math.sin(a) * r * 1.08;
        if (k === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
      }
      ctx.closePath();
      ctx.fill();
      // Subtle specular facet highlight
      ctx.fillStyle = 'rgba(255,255,255,.26)';
      ctx.beginPath(); ctx.arc(bx - r * 0.26, by - r * 0.28, r * 0.34, 0, Math.PI * 2); ctx.fill();
    }

    drawCat(originX, originY + 2 * S, S * 0.88, t);
    drawStoryText(CHAPTERS[5][lang], 0.62, false, fade);
  }

  function renderBlobs(t, S) {
    // Bright warm butter-yellow canvas with blurred organic watercolor fields
    ctx.fillStyle = '#f6dc6b';
    ctx.fillRect(0, 0, W, H);

    const blobs = [
      { x: 0.26, y: 0.38, r: 120, col: 'rgba(242,102,94,.62)', sp: 0.5 },
      { x: 0.74, y: 0.42, r: 135, col: 'rgba(98,198,236,.58)', sp: 0.42 },
      { x: 0.52, y: 0.68, r: 115, col: 'rgba(255,248,225,.72)', sp: 0.62 },
      { x: 0.38, y: 0.72, r: 95,  col: 'rgba(246,162,112,.52)', sp: 0.48 }
    ];
    for (const bl of blobs) {
      const bx = W * bl.x + Math.sin(t * bl.sp + bl.r) * 28 - px * 18;
      const by = H * bl.y + Math.cos(t * bl.sp * 0.8) * 22 - py * 14;
      const g = ctx.createRadialGradient(bx, by, 8, bx, by, bl.r * S * 1.25);
      g.addColorStop(0, bl.col);
      g.addColorStop(1, 'rgba(246,220,107,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bx, by, bl.r * S * 1.25, 0, Math.PI * 2); ctx.fill();
    }
    drawStoryText(CHAPTERS[6][lang], 0.46, true, fade);
  }

  function renderRings(t, S) {
    // Glowing cyan-to-cream center framed by spinning bold flat-shaded chromatic arcs!
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, Math.max(W, H) * 0.65);
    bg.addColorStop(0, '#fffef2'); bg.addColorStop(0.45, '#b8f0ea'); bg.addColorStop(1, '#58b4c4');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const cx = W * 0.5 - px * 12, cy = H * 0.5 - py * 8;
    const rings = [
      { r: 136, w: 24, col: '#ec4899', sp: 0.25, segs: 5 },
      { r: 108, w: 22, col: '#f97316', sp: -0.32, segs: 4 },
      { r: 82,  w: 18, col: '#0ea5e9', sp: 0.40, segs: 6 },
      { r: 58,  w: 14, col: '#22c55e', sp: -0.48, segs: 4 }
    ];
    for (const rg of rings) {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.w * S;
      ctx.lineCap = 'butt';
      const step = (Math.PI * 2) / rg.segs;
      for (let k = 0; k < rg.segs; k++) {
        const a0 = k * step + t * rg.sp;
        ctx.beginPath();
        ctx.arc(cx, cy, rg.r * S, a0, a0 + step * 0.62);
        ctx.stroke();
      }
    }
    drawOrb(cx, cy - 18 * S + Math.sin(t * 2.5) * 3, 12 * S, '#fff6dc', t);
    drawCat(cx, cy + 12 * S, S * 0.92, t);
    drawStoryText(CHAPTERS[7][lang], 0.16, true, fade);
  }

  let lastDraw = 0;
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (now - lastDraw < 33) return;
    lastDraw = now;

    const t = (now - t0) * 0.001;
    fade = Math.min(1, fade + 0.045);
    px += (tpx - px) * 0.08;
    py += (tpy - py) * 0.08;

    const S = Math.min(W, H) / 260;
    ctx.clearRect(0, 0, W, H);

    const id = CHAPTERS[chIdx].id;
    if (id === 'cover') renderCover(t, S);
    else if (id === 'forest') renderForest(t, S);
    else if (id === 'ruins') renderRuins(t, S);
    else if (id === 'ocean') renderOcean(t, S);
    else if (id === 'mountain') renderMountain(t, S);
    else if (id === 'balloons') renderBalloons(t, S);
    else if (id === 'blobs') renderBlobs(t, S);
    else renderRings(t, S);

    // Subtle white book-page transition flash
    if (fade < 1) {
      ctx.fillStyle = 'rgba(255,253,248,' + ((1 - fade) * 0.72).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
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
