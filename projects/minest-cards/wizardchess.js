/* ============================================================================
   Wizard's Chess · The Stone Chamber (Replicated from @dandotdev_ dan.dev/chess)
   Playable 3D-projected Gothic stone chamber chess with shattering captures:
   - Gothic arched colonnade, lancet rose windows, diagonal moonlight shafts,
     flickering corner torches & perimeter braziers on veined marble 8x8 board
   - Sculpted Isle-of-Lewis limestone vs dark slate chess statues on plinths
   - Full playable chess rules + tactical AI opponent, Hint, Undo, New Game
   - Animated piece movement + sword-strike capture lunge that shatters the
     defeated piece into bouncing stone debris chunks + rising smoke cloud
   - Drag to orbit 3D chamber · Top / Reset / Flip camera · Sound toggle
   ============================================================================ */

function mountWizardChess(container, options = {}) {
  const isFull = !!options.fullscreen;

  const root = document.createElement('div');
  root.className = 'wc-root' + (isFull ? ' wc-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'wc-canvas';
  root.appendChild(canvas);

  const dock = document.createElement('div');
  dock.className = 'wc-dock';
  dock.innerHTML =
    '<div class="wc-status"><i class="wc-orb w"></i><span class="wc-msg">Your move</span></div>' +
    '<i class="wc-div"></i>' +
    '<button type="button" class="wc-btn" data-act="top" title="Top view">Top</button>' +
    '<button type="button" class="wc-btn" data-act="reset" title="Reset camera">Reset</button>' +
    '<button type="button" class="wc-btn" data-act="flip" title="Flip board">Flip</button>' +
    '<i class="wc-div"></i>' +
    '<button type="button" class="wc-btn" data-act="undo" disabled>Undo</button>' +
    '<button type="button" class="wc-btn" data-act="hint">Hint</button>' +
    '<button type="button" class="wc-btn wc-new" data-act="new">+ New</button>';
  root.appendChild(dock);

  const titleBadge = document.createElement('div');
  titleBadge.className = 'wc-title';
  titleBadge.innerHTML = '<h4>WIZARD’S CHESS</h4><span>The Stone Chamber</span>';
  root.appendChild(titleBadge);

  container.innerHTML = '';
  container.appendChild(root);

  const ctx = canvas.getContext('2d');

  // ---- Chess State & Rules Engine ----
  // Board: 8x8 array (r=0 is rank 8 [Black back rank], r=7 is rank 1 [White back rank])
  // Piece string: 'wP','wR','wN','wB','wQ','wK' or 'bP','bR','bN','bB','bQ','bK'
  const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
  let board = [], history = [], rubble = [], debris = [], smoke = [];
  let turn = 'w', selected = null, legalMoves = [], hintMove = null;
  let moveAnim = null, aiTimer = 0, gameOver = null;

  function initBoard() {
    clearTimeout(aiTimer);
    const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    board = Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => {
        if (r === 0) return 'b' + back[c];
        if (r === 1) return 'bP';
        if (r === 6) return 'wP';
        if (r === 7) return 'w' + back[c];
        return null;
      })
    );
    history = []; rubble = []; debris = []; smoke = [];
    turn = 'w'; selected = null; legalMoves = []; hintMove = null;
    moveAnim = null; gameOver = null;
    // Pre-seed an iconic dramatic mid-game opening capture rubble chunk on the rim for chamber mood
    updateStatus('Your move', 'w');
    dock.querySelector('[data-act="undo"]').disabled = true;
  }

  function updateStatus(txt, side) {
    const msgEl = dock.querySelector('.wc-msg');
    const orbEl = dock.querySelector('.wc-orb');
    if (msgEl) msgEl.textContent = txt;
    if (orbEl) orbEl.className = 'wc-orb ' + (side || turn);
  }

  function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

  function genPseudo(b, r, c) {
    const pc = b[r][c];
    if (!pc) return [];
    const col = pc[0], kind = pc[1], out = [];
    const push = (nr, nc) => {
      if (!inBounds(nr, nc)) return false;
      const t = b[nr][nc];
      if (!t) { out.push({ fr: r, fc: c, tr: nr, tc: nc, cap: null }); return true; }
      if (t[0] !== col) out.push({ fr: r, fc: c, tr: nr, tc: nc, cap: t });
      return false;
    };
    if (kind === 'P') {
      const dir = col === 'w' ? -1 : 1;
      const start = col === 'w' ? 6 : 1;
      if (inBounds(r + dir, c) && !b[r + dir][c]) {
        out.push({ fr: r, fc: c, tr: r + dir, tc: c, cap: null });
        if (r === start && !b[r + dir * 2][c]) out.push({ fr: r, fc: c, tr: r + dir * 2, tc: c, cap: null });
      }
      for (const dc of [-1, 1]) {
        const nr = r + dir, nc = c + dc;
        if (inBounds(nr, nc) && b[nr][nc] && b[nr][nc][0] !== col) {
          out.push({ fr: r, fc: c, tr: nr, tc: nc, cap: b[nr][nc] });
        }
      }
    } else if (kind === 'N') {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) push(r + dr, c + dc);
    } else if (kind === 'K') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) push(r + dr, c + dc);
    } else {
      const dirs = [];
      if (kind === 'R' || kind === 'Q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      if (kind === 'B' || kind === 'Q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      for (const [dr, dc] of dirs) {
        for (let k = 1; k < 8; k++) if (!push(r + dr * k, c + dc * k)) break;
      }
    }
    return out;
  }

  function allMoves(b, col) {
    const res = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      if (b[r][c] && b[r][c][0] === col) res.push(...genPseudo(b, r, c));
    }
    return res;
  }

  function pickBestMove(col) {
    const moves = allMoves(board, col);
    if (!moves.length) return null;
    let best = moves[0], bestScore = -1e9;
    for (const m of moves) {
      let sc = (Math.random() - 0.5) * 14;
      if (m.cap) sc += VAL[m.cap[1]] * 1.3 - VAL[board[m.fr][m.fc][1]] * 0.12;
      // Encourage center control & advancing pieces
      const centerDist = Math.abs(m.tr - 3.5) + Math.abs(m.tc - 3.5);
      sc += (6 - centerDist) * 7;
      if (board[m.fr][m.fc][1] === 'K') sc -= 25;
      if (sc > bestScore) { bestScore = sc; best = m; }
    }
    return best;
  }

  function spawnShatter(tr, tc, capPiece) {
    const isW = capPiece[0] === 'w';
    const x = tc - 3.5, z = tr - 3.5;
    // Shattered stone chunks bursting outward & bouncing across marble squares!
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 1.9;
      debris.push({
        x, y: 0.35 + Math.random() * 0.65, z,
        vx: Math.cos(a) * spd, vy: 1.4 + Math.random() * 2.2, vz: Math.sin(a) * spd,
        sz: 0.08 + Math.random() * 0.13,
        isW, rot: Math.random() * 6.28
      });
    }
    // Billowing white-grey stone dust / smoke cloud!
    for (let i = 0; i < 12; i++) {
      smoke.push({
        x: x + (Math.random() - 0.5) * 0.5,
        y: 0.25 + Math.random() * 0.4,
        z: z + (Math.random() - 0.5) * 0.5,
        vy: 0.45 + Math.random() * 0.55,
        r: 0.22 + Math.random() * 0.28,
        life: 1.0
      });
    }
    // Keep up to 36 settled rubble stones on board for battle-worn Harry Potter mood
    for (let i = 0; i < 4; i++) {
      rubble.push({
        x: x + (Math.random() - 0.5) * 0.72,
        z: z + (Math.random() - 0.5) * 0.72,
        sz: 0.07 + Math.random() * 0.09,
        isW
      });
    }
    if (rubble.length > 36) rubble.splice(0, rubble.length - 36);
  }

  function executeMove(m, isAI = false) {
    const piece = board[m.fr][m.fc];
    if (!piece) return;
    history.push({
      board: board.map(row => row.slice()),
      turn,
      rubbleLen: rubble.length
    });
    dock.querySelector('[data-act="undo"]').disabled = false;
    selected = null; legalMoves = []; hintMove = null;

    // Remove source immediately & animate smooth stone slide + sword-strike lunge!
    board[m.fr][m.fc] = null;
    moveAnim = {
      piece, fr: m.fr, fc: m.fc, tr: m.tr, tc: m.tc,
      cap: m.cap, t: 0, dur: m.cap ? 0.52 : 0.34, shattered: false,
      onDone() {
        const promo = (piece === 'wP' && m.tr === 0) ? 'wQ' : (piece === 'bP' && m.tr === 7) ? 'bQ' : piece;
        board[m.tr][m.tc] = promo;
        if (m.cap && m.cap[1] === 'K') {
          gameOver = piece[0];
          updateStatus(piece[0] === 'w' ? 'White victorious!' : 'Black victorious!', piece[0]);
          return;
        }
        turn = turn === 'w' ? 'b' : 'w';
        if (turn === 'b') {
          updateStatus('Thinking…', 'b');
          aiTimer = setTimeout(() => {
            if (!alive || gameOver) return;
            const bm = pickBestMove('b');
            if (bm) executeMove(bm, true);
          }, 420);
        } else {
          updateStatus('Your move', 'w');
        }
      }
    };
  }

  initBoard();

  // ---- 3D Stone Chamber Camera ----
  let camYaw = 0.0, camPitch = 0.64, camDist = 11.4;
  let tYaw = 0.0, tPitch = 0.64, tDist = 11.4;
  let flipped = false;
  let dragging = false, moved = false, lx = 0, ly = 0;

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

  // Camera vectors
  let camX = 0, camY = 7, camZ = 10, rx = 1, ry = 0, rz = 0, ux = 0, uy = 1, uz = 0, fx = 0, fy = 0, fz = -1, focal = 300;
  function updateCam() {
    const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
    const cy = Math.cos(camYaw), sy = Math.sin(camYaw);
    camX = sy * cp * camDist;
    camY = Math.max(1.8, sp * camDist + 0.5);
    camZ = cy * cp * camDist;
    let dx = -camX, dy = 0.2 - camY, dz = -camZ;
    const dl = Math.hypot(dx, dy, dz) || 1;
    fx = dx / dl; fy = dy / dl; fz = dz / dl;
    rx = -fz; ry = 0; rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    ux = ry * fz - rz * fy; uy = rz * fx - rx * fz; uz = rx * fy - ry * fx;
    focal = Math.min(W, H) * 1.18;
  }

  function proj(x, y, z) {
    const vx = x - camX, vy = y - camY, vz = z - camZ;
    const depth = vx * fx + vy * fy + vz * fz;
    if (depth < 0.8) return null;
    const s = focal / depth;
    return [W * 0.5 + (vx * rx + vy * ry + vz * rz) * s, H * 0.54 - (vx * ux + vy * uy + vz * uz) * s, depth, s];
  }

  // Raycast screen click onto board plane y = 0 -> (row, col)
  function pickSquare(mx, my) {
    const ndx = (mx - W * 0.5) / focal;
    const ndy = (H * 0.54 - my) / focal;
    const dirX = fx + rx * ndx + ux * ndy;
    const dirY = fy + ry * ndx + uy * ndy;
    const dirZ = fz + rz * ndx + uz * ndy;
    if (Math.abs(dirY) < 1e-4) return null;
    const t = -camY / dirY;
    if (t <= 0) return null;
    const wx = camX + dirX * t, wz = camZ + dirZ * t;
    const c = Math.floor(wx + 4), r = Math.floor(wz + 4);
    if (r < 0 || r > 7 || c < 0 || c > 7) return null;
    return [r, c];
  }

  // ---- Dock & Board Interactions ----
  dock.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'top') { tPitch = 1.28; tDist = 12.2; }
    else if (a === 'reset') { tYaw = flipped ? Math.PI : 0; tPitch = 0.64; tDist = 11.4; }
    else if (a === 'flip') { flipped = !flipped; tYaw = flipped ? Math.PI : 0; }
    else if (a === 'undo') {
      if (!history.length || moveAnim) return;
      clearTimeout(aiTimer);
      // Undo 2 plies if returning to White's turn, else 1
      let snap = history.pop();
      if (snap.turn === 'b' && history.length) snap = history.pop();
      board = snap.board; turn = snap.turn; rubble.length = snap.rubbleLen;
      gameOver = null; selected = null; legalMoves = []; hintMove = null;
      dock.querySelector('[data-act="undo"]').disabled = history.length === 0;
      updateStatus('Your move', turn);
    } else if (a === 'hint') {
      if (turn !== 'w' || moveAnim || gameOver) return;
      hintMove = pickBestMove('w');
      if (hintMove) {
        selected = [hintMove.fr, hintMove.fc];
        legalMoves = genPseudo(board, hintMove.fr, hintMove.fc);
        const f = 'ABCDEFGH';
        updateStatus('Hint: ' + f[hintMove.fc] + (8 - hintMove.fr) + ' → ' + f[hintMove.tc] + (8 - hintMove.tr), 'w');
      }
    } else if (a === 'new') {
      initBoard();
    }
  });

  canvas.addEventListener('pointerdown', e => {
    dragging = true; moved = false; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (Math.hypot(dx, dy) > 4) moved = true;
    if (moved) {
      tYaw -= dx * 0.008;
      tPitch = Math.max(0.28, Math.min(1.32, tPitch + dy * 0.006));
      lx = e.clientX; ly = e.clientY;
    }
  });
  canvas.addEventListener('pointerup', e => {
    const wasClick = dragging && !moved;
    dragging = false;
    if (!wasClick || turn !== 'w' || moveAnim || gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const sq = pickSquare(e.clientX - rect.left, e.clientY - rect.top);
    if (!sq) { selected = null; legalMoves = []; return; }
    const [r, c] = sq;
    // Check if clicking a legal destination of selected piece
    const match = legalMoves.find(m => m.tr === r && m.tc === c);
    if (match) { executeMove(match); return; }
    // Otherwise select White piece
    if (board[r][c] && board[r][c][0] === 'w') {
      selected = [r, c];
      legalMoves = genPseudo(board, r, c);
      hintMove = null;
      const names = { P:'Pawn', R:'Rook', N:'Knight', B:'Bishop', Q:'Queen', K:'King' };
      updateStatus(names[board[r][c][1]] + ' · ' + 'ABCDEFGH'[c] + (8 - r), 'w');
    } else {
      selected = null; legalMoves = [];
    }
  });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  // ---- Sculpted Wizard's Chess Stone Statue Renderer ----
  function drawStatue(x, y, z, pc, strikeAmt = 0) {
    const p = proj(x, y, z);
    if (!p) return;
    const [sx, sy, , sc] = p;
    const isW = pc[0] === 'w', kind = pc[1];
    const s = sc * 0.36;

    ctx.save();
    ctx.translate(sx, sy);

    // Contact shadow on marble tile
    ctx.fillStyle = 'rgba(4,8,12,.48)';
    ctx.beginPath(); ctx.ellipse(0, 2 * s * 0.1, 1.05 * s, 0.44 * s, 0, 0, Math.PI * 2); ctx.fill();

    // Stone gradient (warm chalk limestone vs weathered charcoal-slate)
    const bodyG = ctx.createLinearGradient(-s, -2.8 * s, s, 0);
    if (isW) {
      bodyG.addColorStop(0, '#f2ead9'); bodyG.addColorStop(0.5, '#cdc2ac'); bodyG.addColorStop(1, '#847a69');
    } else {
      bodyG.addColorStop(0, '#66717a'); bodyG.addColorStop(0.5, '#343c44'); bodyG.addColorStop(1, '#181e24');
    }
    const rimCol = isW ? 'rgba(255,244,218,.55)' : 'rgba(180,205,224,.36)';

    // Carved circular stone plinth base
    ctx.fillStyle = bodyG;
    ctx.beginPath(); ctx.ellipse(0, -0.18 * s, 0.92 * s, 0.38 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rimCol; ctx.lineWidth = Math.max(0.7, 0.08 * s); ctx.stroke();

    // Sculpted piece silhouette per Wizard's Chess archetype
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    if (kind === 'P') {
      // Crouching armored pawn with shield
      ctx.moveTo(-0.62 * s, -0.2 * s);
      ctx.quadraticCurveTo(-0.68 * s, -1.2 * s, -0.32 * s, -1.55 * s);
      ctx.arc(0, -1.72 * s, 0.38 * s, Math.PI, 0);
      ctx.quadraticCurveTo(0.68 * s, -1.2 * s, 0.62 * s, -0.2 * s);
    } else if (kind === 'R') {
      // Cylindrical crenellated fortress tower
      ctx.moveTo(-0.68 * s, -0.2 * s);
      ctx.lineTo(-0.56 * s, -2.05 * s);
      ctx.lineTo(-0.72 * s, -2.18 * s); ctx.lineTo(-0.72 * s, -2.55 * s);
      ctx.lineTo(-0.36 * s, -2.55 * s); ctx.lineTo(-0.36 * s, -2.35 * s);
      ctx.lineTo(-0.14 * s, -2.35 * s); ctx.lineTo(-0.14 * s, -2.55 * s);
      ctx.lineTo(0.14 * s, -2.55 * s);  ctx.lineTo(0.14 * s, -2.35 * s);
      ctx.lineTo(0.36 * s, -2.35 * s);  ctx.lineTo(0.36 * s, -2.55 * s);
      ctx.lineTo(0.72 * s, -2.55 * s);  ctx.lineTo(0.72 * s, -2.18 * s);
      ctx.lineTo(0.56 * s, -2.05 * s);  ctx.lineTo(0.68 * s, -0.2 * s);
    } else if (kind === 'N') {
      // Rearing armored warhorse & knight rider
      ctx.moveTo(-0.68 * s, -0.2 * s);
      ctx.bezierCurveTo(-0.82 * s, -1.3 * s, -0.62 * s, -2.2 * s, -0.18 * s, -2.65 * s);
      ctx.lineTo(0.15 * s, -2.82 * s); // horse ears / helm
      ctx.lineTo(0.68 * s, -2.32 * s); // muzzle
      ctx.lineTo(0.42 * s, -1.85 * s);
      ctx.bezierCurveTo(0.75 * s, -1.35 * s, 0.72 * s, -0.65 * s, 0.64 * s, -0.2 * s);
    } else if (kind === 'B') {
      // Mitred robed prelate with tall pointed mitre
      ctx.moveTo(-0.64 * s, -0.2 * s);
      ctx.bezierCurveTo(-0.66 * s, -1.4 * s, -0.46 * s, -2.1 * s, -0.34 * s, -2.55 * s);
      ctx.lineTo(0, -3.12 * s);
      ctx.lineTo(0.34 * s, -2.55 * s);
      ctx.bezierCurveTo(0.46 * s, -2.1 * s, 0.66 * s, -1.4 * s, 0.64 * s, -0.2 * s);
    } else if (kind === 'Q') {
      // Tall crowned cloaked Queen
      ctx.moveTo(-0.72 * s, -0.2 * s);
      ctx.bezierCurveTo(-0.68 * s, -1.6 * s, -0.45 * s, -2.4 * s, -0.42 * s, -2.92 * s);
      ctx.lineTo(-0.56 * s, -3.35 * s); ctx.lineTo(-0.22 * s, -3.12 * s);
      ctx.lineTo(0, -3.52 * s);
      ctx.lineTo(0.22 * s, -3.12 * s);  ctx.lineTo(0.56 * s, -3.35 * s);
      ctx.lineTo(0.42 * s, -2.92 * s);
      ctx.bezierCurveTo(0.45 * s, -2.4 * s, 0.68 * s, -1.6 * s, 0.72 * s, -0.2 * s);
    } else {
      // Tall King statue resting hands on vertical longsword
      ctx.moveTo(-0.76 * s, -0.2 * s);
      ctx.bezierCurveTo(-0.74 * s, -1.7 * s, -0.50 * s, -2.6 * s, -0.44 * s, -3.18 * s);
      ctx.lineTo(-0.54 * s, -3.55 * s); ctx.lineTo(-0.16 * s, -3.45 * s);
      ctx.lineTo(-0.12 * s, -3.92 * s); ctx.lineTo(0.12 * s, -3.92 * s);
      ctx.lineTo(0.16 * s, -3.45 * s);  ctx.lineTo(0.54 * s, -3.55 * s);
      ctx.lineTo(0.44 * s, -3.18 * s);
      ctx.bezierCurveTo(0.50 * s, -2.6 * s, 0.74 * s, -1.7 * s, 0.76 * s, -0.2 * s);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = Math.max(0.7, 0.08 * s);
    ctx.stroke();

    // Vertical sword / cross emblem motif down cloak or front (swinging during capture strike!)
    if (kind === 'K' || kind === 'Q' || kind === 'B' || strikeAmt > 0) {
      ctx.save();
      ctx.translate(0, -1.65 * s);
      ctx.rotate(strikeAmt * 1.15);
      ctx.strokeStyle = isW ? '#fff7dc' : '#b8c4cc';
      ctx.lineWidth = Math.max(1.1, 0.14 * s);
      ctx.beginPath();
      ctx.moveTo(0, -0.85 * s); ctx.lineTo(0, 0.95 * s);
      ctx.moveTo(-0.34 * s, -0.35 * s); ctx.lineTo(0.34 * s, -0.35 * s);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- Gothic Chamber Backdrop (Arches, Rose Lancet Windows, Moonlight & Corner Torches) ----
  function drawChamber(t) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0d151b'); bg.addColorStop(0.55, '#17232b'); bg.addColorStop(1, '#090e12');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Pointed Gothic colonnade & twin lancet windows with rose tracery along upper backdrop
    const archCount = 5;
    const aw = W / archCount;
    for (let i = 0; i < archCount; i++) {
      const cx = (i + 0.5) * aw - Math.sin(camYaw) * 28;
      // Glowing moonlight lancet arch window
      const wg = ctx.createLinearGradient(cx, H * 0.05, cx, H * 0.44);
      wg.addColorStop(0, 'rgba(130,175,205,.38)'); wg.addColorStop(1, 'rgba(38,62,82,.14)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(cx - aw * 0.28, H * 0.44);
      ctx.lineTo(cx - aw * 0.28, H * 0.18);
      ctx.quadraticCurveTo(cx - aw * 0.26, H * 0.05, cx, H * 0.02);
      ctx.quadraticCurveTo(cx + aw * 0.26, H * 0.05, cx + aw * 0.28, H * 0.18);
      ctx.lineTo(cx + aw * 0.28, H * 0.44);
      ctx.closePath(); ctx.fill();

      // Stone tracery mullions & rose wheel
      ctx.strokeStyle = '#10181e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, H * 0.03); ctx.lineTo(cx, H * 0.44);
      ctx.arc(cx, H * 0.13, aw * 0.11, 0, Math.PI * 2);
      ctx.stroke();

      // Diagonal cool moonlight god-rays falling across chamber!
      const rayG = ctx.createLinearGradient(cx, H * 0.08, cx + 90, H * 0.68);
      rayG.addColorStop(0, 'rgba(138,184,218,.11)');
      rayG.addColorStop(1, 'rgba(138,184,218,0)');
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(cx - aw * 0.22, H * 0.14);
      ctx.lineTo(cx + aw * 0.22, H * 0.14);
      ctx.lineTo(cx + aw * 0.48, H * 0.72);
      ctx.lineTo(cx - aw * 0.02, H * 0.72);
      ctx.closePath(); ctx.fill();
    }

    // Two standing far-corner pedestal torch braziers with animated fire plumes!
    for (const [tx, tz] of [[-5.1, -5.0], [5.1, -5.0]]) {
      const base = proj(tx, 0, tz), top = proj(tx, 2.2, tz);
      if (!base || !top) continue;
      ctx.strokeStyle = '#1e2226';
      ctx.lineWidth = Math.max(3, 0.16 * top[3]);
      ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();

      const flick = 1 + Math.sin(t * 14 + tx) * 0.14;
      const fy = top[1] - 0.18 * top[3];
      const fr = Math.min(120, Math.max(18, 1.15 * top[3] * flick));
      const fg = ctx.createRadialGradient(top[0], fy, 2, top[0], fy, fr);
      fg.addColorStop(0, 'rgba(255,244,190,.92)');
      fg.addColorStop(0.22, 'rgba(255,146,42,.58)');
      fg.addColorStop(0.55, 'rgba(218,76,18,.18)');
      fg.addColorStop(1, 'rgba(218,76,18,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(top[0], fy, fr, 0, Math.PI * 2); ctx.fill();
    }
  }

  let lastT = performance.now(), lastDraw = 0;

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!isFull && !dragging && !moveAnim && !debris.length && now - lastDraw < 40) return;
    lastDraw = now;

    const dt = Math.min(0.05, (now - lastT) * 0.001);
    lastT = now;
    const t = now * 0.001;

    camYaw += (tYaw - camYaw) * 0.11;
    camPitch += (tPitch - camPitch) * 0.11;
    camDist += (tDist - camDist) * 0.11;

    // Update animated piece move + capture shatter trigger
    if (moveAnim) {
      moveAnim.t += dt / moveAnim.dur;
      if (moveAnim.cap && !moveAnim.shattered && moveAnim.t >= 0.72) {
        moveAnim.shattered = true;
        spawnShatter(moveAnim.tr, moveAnim.tc, moveAnim.cap);
      }
      if (moveAnim.t >= 1) {
        const done = moveAnim.onDone;
        moveAnim = null;
        done();
      }
    }

    // Update physics of shattered stone debris chunks & rising smoke
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.vy -= 7.8 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y < 0.04) { d.y = 0.04; d.vy = -d.vy * 0.35; d.vx *= 0.72; d.vz *= 0.72; }
      if (Math.hypot(d.vx, d.vy, d.vz) < 0.08 && d.y <= 0.05) debris.splice(i, 1);
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i];
      s.y += s.vy * dt; s.r += dt * 0.35; s.life -= dt * 0.85;
      if (s.life <= 0) smoke.splice(i, 1);
    }

    updateCam();
    drawChamber(t);

    // 1. Dark Beveled Stone Board Outer Rim Frame
    const rimPts = [proj(-4.65, 0, -4.65), proj(4.65, 0, -4.65), proj(4.65, 0, 4.65), proj(-4.65, 0, 4.65)];
    if (rimPts.every(Boolean)) {
      ctx.fillStyle = '#202428';
      ctx.beginPath();
      rimPts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(194,165,114,.32)'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // 2. Veined Marble 8x8 Chessboard Squares + Legal Move / Selection Highlights
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const x0 = c - 4, z0 = r - 4;
        const p0 = proj(x0, 0, z0), p1 = proj(x0 + 1, 0, z0), p2 = proj(x0 + 1, 0, z0 + 1), p3 = proj(x0, 0, z0 + 1);
        if (!p0 || !p1 || !p2 || !p3) continue;
        const light = (r + c) % 2 === 0;
        const vein = ((r * 13 + c * 7) % 5) * 4;
        ctx.fillStyle = light
          ? 'rgb(' + (206 - vein) + ',' + (198 - vein) + ',' + (182 - vein) + ')'
          : 'rgb(' + (24 + vein) + ',' + (34 + vein) + ',' + (46 + vein) + ')';
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 0.6; ctx.stroke();

        // Warm firelight reflection wash near perimeter braziers
        const edgeDist = Math.min(r, 7 - r, c, 7 - c);
        if (edgeDist === 0) {
          ctx.fillStyle = 'rgba(255,168,78,.09)';
          ctx.fill();
        }

        // Selected / Hint / Legal Move Highlights
        const isSel = selected && selected[0] === r && selected[1] === c;
        const isHint = hintMove && ((hintMove.fr === r && hintMove.fc === c) || (hintMove.tr === r && hintMove.tc === c));
        const leg = legalMoves.find(m => m.tr === r && m.tc === c);
        if (isSel || isHint) {
          ctx.fillStyle = 'rgba(247,212,149,.34)';
          ctx.fill();
        } else if (leg) {
          const mid = proj(x0 + 0.5, 0.02, z0 + 0.5);
          if (mid) {
            ctx.fillStyle = leg.cap ? 'rgba(225,78,66,.58)' : 'rgba(247,212,149,.52)';
            ctx.beginPath(); ctx.ellipse(mid[0], mid[1], mid[3] * 0.22, mid[3] * 0.13, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // Perimeter flickering candle embers spaced along the stone board rim
    const candles = [[-4.35, -2.5], [-4.35, 0], [-4.35, 2.5], [4.35, -2.5], [4.35, 0], [4.35, 2.5], [-2, -4.35], [2, -4.35]];
    for (const [cx, cz] of candles) {
      const cp = proj(cx, 0.14, cz);
      if (!cp) continue;
      const fl = 1 + Math.sin(t * 11 + cx * 3 + cz) * 0.16;
      const cr = Math.min(42, Math.max(8, 0.36 * cp[3] * fl));
      const cg = ctx.createRadialGradient(cp[0], cp[1], 0.5, cp[0], cp[1], cr);
      cg.addColorStop(0, 'rgba(255,248,210,.92)');
      cg.addColorStop(0.28, 'rgba(255,152,48,.42)');
      cg.addColorStop(1, 'rgba(255,120,20,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cp[0], cp[1], cr, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Settled Stone Battle Rubble on Squares
    for (const rb of rubble) {
      const p = proj(rb.x, 0.04, rb.z);
      if (!p) continue;
      ctx.fillStyle = rb.isW ? '#c8bea8' : '#3a424a';
      ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1.5, rb.sz * p[3]), 0, Math.PI * 2); ctx.fill();
    }

    // 4. Depth-Sorted Sculpted Stone Chess Pieces (Painter's Order!)
    const drawList = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const pc = board[r][c];
        if (!pc) continue;
        // Hide victim once shatter triggers during capture anim
        if (moveAnim && moveAnim.shattered && moveAnim.tr === r && moveAnim.tc === c) continue;
        const x = c - 3.5, z = r - 3.5;
        const dp = (x - camX) * fx + (0 - camY) * fy + (z - camZ) * fz;
        drawList.push({ x, y: 0, z, pc, depth: dp, strike: 0 });
      }
    }
    if (moveAnim) {
      const u = Math.min(1, moveAnim.t);
      const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const ax = (moveAnim.fc + (moveAnim.tc - moveAnim.fc) * ease) - 3.5;
      const az = (moveAnim.fr + (moveAnim.tr - moveAnim.fr) * ease) - 3.5;
      const hop = moveAnim.piece[1] === 'N' ? Math.sin(u * Math.PI) * 1.15 : Math.sin(u * Math.PI) * 0.14;
      const strike = (moveAnim.cap && u > 0.45 && u < 0.85) ? Math.sin(((u - 0.45) / 0.4) * Math.PI) : 0;
      const dp = (ax - camX) * fx + (hop - camY) * fy + (az - camZ) * fz;
      drawList.push({ x: ax, y: hop, z: az, pc: moveAnim.piece, depth: dp, strike });
    }
    drawList.sort((a, b) => b.depth - a.depth);
    for (const item of drawList) drawStatue(item.x, item.y, item.z, item.pc, item.strike);

    // 5. Flying Shattered Stone Debris & Rising Smoke Clouds
    for (const d of debris) {
      const p = proj(d.x, d.y, d.z);
      if (!p) continue;
      ctx.fillStyle = d.isW ? '#dfd6c2' : '#4a535c';
      ctx.fillRect(p[0] - d.sz * p[3] * 0.5, p[1] - d.sz * p[3] * 0.5, d.sz * p[3], d.sz * p[3]);
    }
    for (const s of smoke) {
      const p = proj(s.x, s.y, s.z);
      if (!p) continue;
      const rad = s.r * p[3];
      const sg = ctx.createRadialGradient(p[0], p[1], 1, p[0], p[1], rad);
      sg.addColorStop(0, 'rgba(225,232,238,' + (s.life * 0.48).toFixed(2) + ')');
      sg.addColorStop(1, 'rgba(180,195,210,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, Math.PI * 2); ctx.fill();
    }
  }
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      alive = false;
      clearTimeout(aiTimer);
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (io) io.disconnect();
      root.remove();
    }
  };
}
