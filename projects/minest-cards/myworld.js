/* ============================================================================
   Minest · My World — Storybook 3D Miniature World Builder (@gin1910410)
   Cozy Tiny-Glade / Ghibli-inspired 3D diorama world & house authoring tool:
   - Torn-parchment & walnut-brass skeuomorphic UI (exact palette & layout)
   - Parametric 3D procedural house:
     * 1F..4F stories (かいすう)
     * 7 roof shapes (三角屋根 / まるい屋根 / ふっくら屋根 / よせむね / とんがり /
       屋上テラス / ガラスの丸屋根 Victorian greenhouse dome!)
     * 7 wall materials (しっくい / 木組み / 板ばり / レンガ / 石づみ / ログ / ガラス)
     * Roof pitch & house rotation sliders + width/depth resize gizmos
     * 5 door awnings (なし / 柱つきの屋根 / 瓦のひさし / しましま / お店の日よけ)
   - Seamless Interior Cutaway Mode (中に入る / 外へ出る, 1F..4F switcher,
     hardwood planks, sunlit window beams, fireplace, bed, table, cat companion)
   - Interactive Exterior tools: plant cherry/apple/autumn trees, toggle fences/
     well/trellis/beehive, day-night time-of-day dial (15:01), Undo/Redo, Grid,
     and lightweight tilt-shift Depth-of-Field blur toggle!
   - Pure Canvas2D 3D projection for 60fps desktop/mobile performance.
   ============================================================================ */

window.mountMyWorld = function mountMyWorld(host, opts) {
  opts = opts || {};
  const isFull = !!(opts.fullscreen || opts.full || opts.studio);
  const isStudio = !!opts.studio;

  const ROOFS = [
    { id: 'gable',      label: '三角屋根' },
    { id: 'barrel',     label: 'まるい屋根' },
    { id: 'puffy',      label: 'ふっくら屋根' },
    { id: 'hip',        label: 'よせむね' },
    { id: 'spire',      label: 'とんがり' },
    { id: 'terrace',    label: '屋上テラス' },
    { id: 'greenhouse', label: 'ガラスの丸屋根' }
  ];
  const WALLS = [
    { id: 'plaster', label: 'しっくい' },
    { id: 'timber',  label: '木組み' },
    { id: 'clap',    label: '板ばり' },
    { id: 'brick',   label: 'レンガ' },
    { id: 'stone',   label: '石づみ' },
    { id: 'log',     label: 'ログ' },
    { id: 'glass',   label: 'ガラス' }
  ];
  const AWNINGS = [
    { id: 'none',    label: 'なし' },
    { id: 'porch',   label: '柱つきの屋根' },
    { id: 'tile',    label: '瓦のひさし' },
    { id: 'stripe',  label: 'しましま' },
    { id: 'canopy',  label: 'お店の日よけ' }
  ];
  const FLOOR_STYLES = [
    { id: 'oak',    label: 'オーク材', col: '#9c7148', line: '#7c5634' },
    { id: 'walnut', label: 'くるみ材', col: '#6e4c32', line: '#4e331f' },
    { id: 'stone',  label: '石タイル', col: '#a8a296', line: '#868074' }
  ];

  // State + Undo/Redo stack
  const state = {
    floors: 1,
    roof: 'gable',
    wall: 'timber',
    pitch: 42,
    houseRot: 6,
    houseW: 2.5,
    houseD: 1.9,
    awning: 'stripe',
    shutterStyle: 0, // 0 teal, 1 navy, 2 terracotta
    inside: false,
    activeFloor: 1,
    floorStyle: 0,
    furnitureLevel: 3, // 1..4 toggles bed/table/hearth/rug
    hasCat: true,
    hasExtraProps: true,
    drawerOpen: isFull,
    drawerMin: false,
    activeTool: 'house',
    showGrid: false,
    dofOn: false,
    hideUI: false,
    timeHours: 15.02, // 15:01 warm afternoon!
    timePlaying: false,
    trees: [
      { x: -3.2, z: -1.8, kind: 'apple',  s: 1.15 },
      { x: -1.6, z:  2.2, kind: 'apple',  s: 1.05 },
      { x: -0.4, z:  2.7, kind: 'apple',  s: 0.95 },
      { x:  2.8, z:  2.3, kind: 'apple',  s: 0.92 },
      { x:  2.5, z: -1.5, kind: 'cherry', s: 1.22 },
      { x:  3.6, z: -1.9, kind: 'cherry', s: 1.05 },
      { x: -0.6, z:  3.4, kind: 'autumn', s: 1.08 },
      { x:  3.4, z: -3.4, kind: 'pine',   s: 1.25 },
      { x: -3.6, z: -3.1, kind: 'pine',   s: 1.18 }
    ]
  };
  const undoStack = [];
  const redoStack = [];
  function snapshot() {
    return JSON.stringify({
      floors: state.floors, roof: state.roof, wall: state.wall, pitch: state.pitch,
      houseRot: state.houseRot, houseW: state.houseW, houseD: state.houseD,
      awning: state.awning, shutterStyle: state.shutterStyle, floorStyle: state.floorStyle,
      furnitureLevel: state.furnitureLevel, hasCat: state.hasCat, hasExtraProps: state.hasExtraProps,
      trees: state.trees
    });
  }
  function pushUndo() {
    undoStack.push(snapshot());
    if (undoStack.length > 30) undoStack.shift();
    redoStack.length = 0;
  }
  function applySnap(str) {
    try {
      const o = JSON.parse(str);
      Object.assign(state, o);
      syncUI();
    } catch (_) {}
  }

  host.innerHTML = `
    <div class="mw-root ${isFull ? 'mw-full' : 'mw-card'} ${isStudio ? 'mw-studio' : ''}">
      <canvas class="mw-canvas"></canvas>
      <div class="mw-dof-top" hidden></div>
      <div class="mw-dof-bot" hidden></div>

      ${isFull ? `
        <div class="mw-top-left">
          <button type="button" class="mw-wood-btn" data-act="toggle-drawer" title="建物パネル">☰</button>
          <button type="button" class="mw-wood-btn" data-act="undo" title="もどす">↶</button>
          <button type="button" class="mw-wood-btn" data-act="redo" title="やりなおす">↷</button>
        </div>

        <div class="mw-top-right">
          <div class="mw-clock-pill">
            <button type="button" class="mw-clock-play" data-act="time-play" title="時間再生/停止">▶</button>
            <span class="mw-clock-txt" data-clock>15:01</span>
            <button type="button" class="mw-celestial" data-act="time-step" title="時間帯を切替">☀</button>
          </div>
        </div>

        <div class="mw-floor-bar" hidden>
          <button type="button" class="mw-exit-btn" data-act="exit">🚪 外へ出る</button>
          <div class="mw-floor-nums"></div>
        </div>

        <div class="mw-left-rail">
          <button type="button" class="mw-wood-btn" data-act="toggle-ui" title="UI表示切替">👁</button>
          <button type="button" class="mw-wood-btn" data-act="preset-manor" title="3階ガラス温室プリセット">📷</button>
          <button type="button" class="mw-wood-btn" data-act="grid" title="グリッド">⊞</button>
          <button type="button" class="mw-wood-btn" data-act="dof" title="ボケ(被写界深度)">☀</button>
        </div>

        <div class="mw-gizmos">
          <button type="button" class="mw-gizmo" data-act="w-minus" title="幅をせまく">↔−</button>
          <button type="button" class="mw-gizmo" data-act="w-plus" title="幅をひろく">↔+</button>
          <button type="button" class="mw-gizmo" data-act="d-plus" title="奥行をひろく">↖↘</button>
        </div>

        <div class="mw-drawer">
          <button type="button" class="mw-fold-tab" data-act="fold-drawer" title="折りたたむ">⌄</button>
          <div class="mw-parchment">
            <div class="mw-ribbon"><span data-ribbon>木組みの家</span></div>
            <div class="mw-scroll">
              <div class="mw-sec">
                <div class="mw-sec-h">かいすう</div>
                <div class="mw-pills" data-group="floors">
                  ${[1,2,3,4].map(n => `<button type="button" class="mw-pill ${n === 1 ? 'on' : ''}" data-floors="${n}">${n}階</button>`).join('')}
                </div>
              </div>
              <div class="mw-sec">
                <div class="mw-sec-h">屋根のかたち</div>
                <div class="mw-pills" data-group="roof">
                  ${ROOFS.map(r => `<button type="button" class="mw-pill ${r.id === 'gable' ? 'on' : ''}" data-roof="${r.id}">${r.label}</button>`).join('')}
                </div>
              </div>
              <div class="mw-sec">
                <div class="mw-sec-h">かべのざいりょう</div>
                <div class="mw-pills" data-group="wall">
                  ${WALLS.map(w => `<button type="button" class="mw-pill ${w.id === 'timber' ? 'on' : ''}" data-wall="${w.id}">${w.label}</button>`).join('')}
                </div>
              </div>
              <div class="mw-sec">
                <div class="mw-sec-h">かたむきとむき</div>
                <label class="mw-srow">
                  <span>屋根のかたむき</span>
                  <input type="range" data-k="pitch" min="22" max="62" value="42" />
                  <em data-v="pitch">42</em>
                </label>
                <label class="mw-srow">
                  <span>家のむき</span>
                  <input type="range" data-k="houseRot" min="-180" max="180" value="6" />
                  <em data-v="houseRot">6</em>
                </label>
              </div>
              <div class="mw-sec">
                <div class="mw-sec-h">ドアの上</div>
                <div class="mw-pills" data-group="awning">
                  ${AWNINGS.map(a => `<button type="button" class="mw-pill ${a.id === 'stripe' ? 'on' : ''}" data-awning="${a.id}">${a.label}</button>`).join('')}
                </div>
              </div>
            </div>
            <div class="mw-drawer-foot">
              <button type="button" class="mw-enter-btn" data-act="enter">🏠 中に入る</button>
              <button type="button" class="mw-wood-btn mw-close-d" data-act="close-drawer">×</button>
            </div>
          </div>
        </div>

        <div class="mw-dock" data-dock></div>
      ` : `
        <div class="mw-card-top">
          <span class="mw-card-clock">▶ 15:01</span>
          <span class="mw-card-tag">My World · 3D 造景</span>
        </div>
        <div class="mw-card-bot">
          <button type="button" class="mw-cpill" data-act="card-mode">🏠 1階 / 3階温室 / 室内切替</button>
        </div>
      `}
    </div>
  `;

  const root = host.querySelector('.mw-root');
  const canvas = host.querySelector('.mw-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const dofTop = host.querySelector('.mw-dof-top');
  const dofBot = host.querySelector('.mw-dof-bot');

  function formatClock(h) {
    const wrapped = ((h % 24) + 24) % 24;
    const hh = Math.floor(wrapped);
    const mm = Math.floor((wrapped - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  function renderDock() {
    const dock = host.querySelector('[data-dock]');
    if (!dock) return;
    const items = state.inside
      ? [
          { id: 'touch',   ico: '👆', lbl: 'さわる' },
          { id: 'floor',   ico: '🖌', lbl: 'かべ・ゆか' },
          { id: 'window',  ico: '🪟', lbl: '窓・ドア' },
          { id: 'furn',    ico: '🛋', lbl: 'かぐ' },
          { id: 'decor',   ico: '☕', lbl: 'こもの' },
          { id: 'pet',     ico: '🐱', lbl: 'なかま' }
        ]
      : [
          { id: 'touch',   ico: '👆', lbl: 'さわる' },
          { id: 'house',   ico: '🏠', lbl: '家をたてる' },
          { id: 'window',  ico: '🪟', lbl: '窓・ドア' },
          { id: 'ground',  ico: '⛏', lbl: '地盤' },
          { id: 'nature',  ico: '🌳', lbl: 'しぜん' },
          { id: 'outdoor', ico: '🪴', lbl: 'おそと' }
        ];
    dock.innerHTML = items.map(it =>
      `<button type="button" class="mw-dbtn ${state.activeTool === it.id ? 'on' : ''}" data-tool="${it.id}">
        <span class="mw-dico">${it.ico}</span><b>${it.lbl}</b>
      </button>`
    ).join('');
  }

  function syncUI() {
    if (!isFull) return;
    const drawer = host.querySelector('.mw-drawer');
    const floorBar = host.querySelector('.mw-floor-bar');
    const floorNums = host.querySelector('.mw-floor-nums');
    const gizmos = host.querySelector('.mw-gizmos');
    const ribbon = host.querySelector('[data-ribbon]');
    const clockEl = host.querySelector('[data-clock]');
    const playEl = host.querySelector('[data-act="time-play"]');
    const gridBtn = host.querySelector('[data-act="grid"]');
    const dofBtn = host.querySelector('[data-act="dof"]');

    const wName = (WALLS.find(w => w.id === state.wall) || WALLS[0]).label;
    if (ribbon) ribbon.textContent = `${wName}の家`;
    if (clockEl) clockEl.textContent = formatClock(state.timeHours);
    if (playEl) playEl.textContent = state.timePlaying ? '⏸' : '▶';
    if (gridBtn) gridBtn.classList.toggle('on', state.showGrid);
    if (dofBtn) dofBtn.classList.toggle('on', state.dofOn);
    dofTop.hidden = !state.dofOn;
    dofBot.hidden = !state.dofOn;

    root.classList.toggle('mw-inside', state.inside);
    if (drawer) {
      drawer.hidden = state.inside || !state.drawerOpen || state.hideUI;
      drawer.classList.toggle('is-min', state.drawerMin);
    }
    if (gizmos) gizmos.hidden = state.inside || !state.drawerOpen || state.drawerMin || state.hideUI;
    if (floorBar) {
      floorBar.hidden = !state.inside || state.hideUI;
      if (state.inside && floorNums) {
        floorNums.innerHTML = Array.from({ length: state.floors }, (_, i) => i + 1)
          .map(n => `<button type="button" class="mw-fnum ${state.activeFloor === n ? 'on' : ''}" data-fnum="${n}">${n}</button>`)
          .join('');
      }
    }

    host.querySelectorAll('[data-floors]').forEach(b => b.classList.toggle('on', Number(b.dataset.floors) === state.floors));
    host.querySelectorAll('[data-roof]').forEach(b => b.classList.toggle('on', b.dataset.roof === state.roof));
    host.querySelectorAll('[data-wall]').forEach(b => b.classList.toggle('on', b.dataset.wall === state.wall));
    host.querySelectorAll('[data-awning]').forEach(b => b.classList.toggle('on', b.dataset.awning === state.awning));
    ['pitch', 'houseRot'].forEach(k => {
      const inp = host.querySelector(`input[data-k="${k}"]`);
      const em = host.querySelector(`em[data-v="${k}"]`);
      if (inp) inp.value = String(state[k]);
      if (em) em.textContent = String(state[k]);
    });

    renderDock();
  }

  // Interactive Event Wiring
  let cardDemoStep = 0;
  root.addEventListener('click', (e) => {
    const fnum = e.target.closest('[data-fnum]');
    if (fnum) {
      state.activeFloor = Number(fnum.dataset.fnum);
      syncUI();
      return;
    }
    const fl = e.target.closest('[data-floors]');
    if (fl) {
      pushUndo();
      state.floors = Number(fl.dataset.floors);
      state.activeFloor = Math.min(state.activeFloor, state.floors);
      syncUI();
      return;
    }
    const rf = e.target.closest('[data-roof]');
    if (rf) {
      pushUndo();
      state.roof = rf.dataset.roof;
      syncUI();
      return;
    }
    const wl = e.target.closest('[data-wall]');
    if (wl) {
      pushUndo();
      state.wall = wl.dataset.wall;
      syncUI();
      return;
    }
    const aw = e.target.closest('[data-awning]');
    if (aw) {
      pushUndo();
      state.awning = aw.dataset.awning;
      syncUI();
      return;
    }
    const tool = e.target.closest('[data-tool]');
    if (tool) {
      const id = tool.dataset.tool;
      state.activeTool = id;
      if (id === 'house') {
        state.inside = false;
        state.drawerOpen = true;
        state.drawerMin = false;
      } else if (id === 'window') {
        pushUndo();
        state.shutterStyle = (state.shutterStyle + 1) % 3;
      } else if (id === 'nature') {
        pushUndo();
        const kinds = ['cherry', 'apple', 'autumn', 'pine'];
        const ang = Math.random() * Math.PI * 2;
        const rr = 2.4 + Math.random() * 1.9;
        state.trees.push({
          x: Math.cos(ang) * rr,
          z: Math.sin(ang) * rr,
          kind: kinds[state.trees.length % kinds.length],
          s: 0.88 + Math.random() * 0.32
        });
        if (state.trees.length > 20) state.trees.shift();
      } else if (id === 'outdoor' || id === 'ground') {
        pushUndo();
        state.hasExtraProps = !state.hasExtraProps;
      } else if (id === 'floor') {
        pushUndo();
        state.floorStyle = (state.floorStyle + 1) % FLOOR_STYLES.length;
      } else if (id === 'furn' || id === 'decor') {
        pushUndo();
        state.furnitureLevel = (state.furnitureLevel % 4) + 1;
      } else if (id === 'pet') {
        pushUndo();
        state.hasCat = !state.hasCat;
      }
      syncUI();
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    e.stopPropagation();
    const act = btn.dataset.act;
    if (act === 'enter') {
      state.inside = true;
      state.activeFloor = 1;
      state.activeTool = 'furn';
      cam.tPitch = 0.68;
      cam.tDist = 7.4;
      syncUI();
    } else if (act === 'exit') {
      state.inside = false;
      state.activeTool = 'house';
      cam.tPitch = 0.42;
      cam.tDist = 9.6;
      syncUI();
    } else if (act === 'toggle-drawer') {
      state.drawerOpen = !state.drawerOpen;
      state.drawerMin = false;
      syncUI();
    } else if (act === 'close-drawer') {
      state.drawerOpen = false;
      syncUI();
    } else if (act === 'fold-drawer') {
      state.drawerMin = !state.drawerMin;
      syncUI();
    } else if (act === 'undo' && undoStack.length) {
      redoStack.push(snapshot());
      applySnap(undoStack.pop());
    } else if (act === 'redo' && redoStack.length) {
      undoStack.push(snapshot());
      applySnap(redoStack.pop());
    } else if (act === 'time-play') {
      state.timePlaying = !state.timePlaying;
      syncUI();
    } else if (act === 'time-step') {
      const slots = [7.5, 11.5, 15.02, 18.2, 21.8];
      const next = slots.find(s => s > state.timeHours + 0.5) || slots[0];
      state.timeHours = next;
      syncUI();
    } else if (act === 'grid') {
      state.showGrid = !state.showGrid;
      syncUI();
    } else if (act === 'dof') {
      state.dofOn = !state.dofOn;
      syncUI();
    } else if (act === 'toggle-ui') {
      state.hideUI = !state.hideUI;
      syncUI();
    } else if (act === 'preset-manor') {
      pushUndo();
      if (state.floors === 3 && state.roof === 'greenhouse') {
        state.floors = 1; state.roof = 'gable'; state.wall = 'timber'; state.inside = false;
      } else {
        state.floors = 3; state.roof = 'greenhouse'; state.wall = 'plaster'; state.inside = false;
      }
      syncUI();
    } else if (act === 'w-minus') {
      pushUndo();
      state.houseW = Math.max(1.8, +(state.houseW - 0.35).toFixed(2));
    } else if (act === 'w-plus') {
      pushUndo();
      state.houseW = Math.min(3.5, +(state.houseW + 0.35).toFixed(2));
    } else if (act === 'd-plus') {
      pushUndo();
      state.houseD = state.houseD > 2.4 ? 1.7 : +(state.houseD + 0.35).toFixed(2);
    } else if (act === 'card-mode') {
      cardDemoStep = (cardDemoStep + 1) % 3;
      if (cardDemoStep === 0) {
        state.inside = false; state.floors = 1; state.roof = 'gable'; state.wall = 'timber';
      } else if (cardDemoStep === 1) {
        state.inside = false; state.floors = 3; state.roof = 'greenhouse'; state.wall = 'plaster';
      } else {
        state.inside = true; state.floors = 2; state.activeFloor = 1;
      }
    }
  });

  root.addEventListener('input', (e) => {
    const inp = e.target;
    const k = inp.dataset.k;
    if (!k) return;
    state[k] = Number(inp.value);
    const em = host.querySelector(`em[data-v="${k}"]`);
    if (em) em.textContent = String(state[k]);
  });

  // Camera orbit & zoom
  const cam = {
    yaw: 0.46, pitch: 0.44, dist: isFull ? 9.6 : 8.6,
    tYaw: 0.46, tPitch: 0.44, tDist: isFull ? 9.6 : 8.6
  };
  let dragging = false, lx = 0, ly = 0;
  function onDown(e) {
    if (e.target.closest('.mw-drawer,.mw-dock,.mw-top-left,.mw-top-right,.mw-left-rail,.mw-floor-bar,.mw-gizmos,.mw-card-bot')) return;
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    cam.tYaw -= dx * 0.0075;
    cam.tPitch = Math.max(0.22, Math.min(1.05, cam.tPitch + dy * 0.006));
  }
  function onUp() { dragging = false; }
  function onWheel(e) {
    if (!isFull) return;
    if (e.target.closest('.mw-drawer')) return;
    e.preventDefault();
    cam.tDist = Math.max(5.8, Math.min(14.5, cam.tDist + e.deltaY * 0.005));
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

  // 3D Camera projection helper
  let camX = 0, camY = 0, camZ = 0, fx = 0, fy = 0, fz = 0, rx = 0, ry = 0, rz = 0, ux = 0, uy = 0, uz = 0, fov = 400, cyOff = 0;
  function updateCam() {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const lookY = state.inside ? (state.activeFloor - 1) * 0.95 + 0.45 : (state.floors * 0.45 + 0.25);
    camX = cam.dist * cp * sy;
    camY = cam.dist * sp + lookY;
    camZ = cam.dist * cp * cy;
    let dx = -camX, dy = lookY - camY, dz = -camZ;
    const dl = Math.hypot(dx, dy, dz) || 1;
    fx = dx / dl; fy = dy / dl; fz = dz / dl;
    rx = -fz; ry = 0; rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    ux = ry * fz - rz * fy;
    uy = rz * fx - rx * fz;
    uz = rx * fy - ry * fx;
    fov = Math.min(W, H) * (isFull ? 1.15 : 1.12);
    cyOff = (isFull && state.drawerOpen && !state.drawerMin && !state.inside && !state.hideUI) ? -H * 0.14 : 0;
  }

  function proj(x, y, z) {
    const vx = x - camX, vy = y - camY, vz = z - camZ;
    const d = vx * fx + vy * fy + vz * fz;
    if (d < 0.8) return null;
    const sc = fov / d;
    return [W * 0.5 + (vx * rx + vy * ry + vz * rz) * sc, H * 0.56 + cyOff - (vx * ux + vy * uy + vz * uz) * sc, d, sc];
  }

  function poly(pts, fill, stroke, lw) {
    const ps = pts.map(p => proj(p[0], p[1], p[2]));
    if (ps.some(p => !p)) return null;
    ctx.beginPath();
    ps.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
    return ps;
  }

  // Rotate local house point by state.houseRot
  function hPt(lx, y, lz) {
    const a = (state.houseRot * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    return [lx * ca - lz * sa, y, lx * sa + lz * ca];
  }

  // Chimney smoke puffs
  const smoke = Array.from({ length: 14 }, (_, i) => ({
    age: i / 14, ox: (Math.random() - 0.5) * 0.14, oz: (Math.random() - 0.5) * 0.14
  }));

  // Wildflowers on sunlit meadow
  const flowers = Array.from({ length: 65 }, (_, i) => {
    const a = i * 2.39996;
    const r = 1.9 + Math.sqrt((i + 1) / 65) * 2.7;
    return {
      x: Math.cos(a) * r,
      z: Math.sin(a) * r,
      col: ['#fffdf5', '#ffe77a', '#f6b8d0', '#c8b8f8'][i % 4]
    };
  });

  function drawSkyAndBackdrop(h) {
    const isNight = h >= 20 || h < 5.5;
    const isSunset = (h >= 17 && h < 20) || (h >= 5.5 && h < 7.5);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (isNight) {
      sky.addColorStop(0, '#131d36');
      sky.addColorStop(0.55, '#25365a');
      sky.addColorStop(1, '#394b6e');
    } else if (isSunset) {
      sky.addColorStop(0, '#6c88ae');
      sky.addColorStop(0.5, '#d9a482');
      sky.addColorStop(1, '#f0cc9c');
    } else {
      sky.addColorStop(0, '#96b1c7');
      sky.addColorStop(0.52, '#c8c8be');
      sky.addColorStop(1, '#e1cba8');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Distant warm ochre countryside hills behind diorama
    const horiz = proj(camX + fx * 40, 0, camZ + fz * 40);
    const hy = horiz ? Math.max(H * 0.18, Math.min(H * 0.72, horiz[1])) : H * 0.36;
    const hillG = ctx.createLinearGradient(0, hy - 14, 0, H);
    hillG.addColorStop(0, isNight ? '#26344a' : (isSunset ? '#c69367' : '#d6b282'));
    hillG.addColorStop(1, isNight ? '#1b2638' : '#b89468');
    ctx.fillStyle = hillG;
    ctx.fillRect(0, hy, W, H - hy);
  }

  function drawIslandTerrain(t, isNight) {
    const R = 4.6;
    const soilD = -1.25;

    // Cross-section tilled dark garden soil skirt (iconic foreground detail in @gin1910410 video!)
    const corners = [[-R, 0, -R], [R, 0, -R], [R, 0, R], [-R, 0, R]];
    const faces = [
      [corners[3], corners[2], [R, soilD, R], [-R, soilD, R], '#5b4432'],
      [corners[2], corners[1], [R, soilD, -R], [R, soilD, R], '#4b3728'],
      [corners[0], corners[3], [-R, soilD, R], [-R, soilD, -R], '#4f3a2a'],
      [corners[1], corners[0], [-R, soilD, -R], [R, soilD, -R], '#463324']
    ];
    faces.forEach(([a, b, c, d, col]) => {
      const mx = (a[0] + b[0]) * 0.5, mz = (a[2] + b[2]) * 0.5;
      // Draw only front-facing soil walls
      if ((mx - camX) * mx + (mz - camZ) * mz < 0) {
        poly([a, b, c, d], col, '#3a291d', 1);
      }
    });

    // Top sunlit chartreuse-emerald meadow grass pad
    const grassCol = isNight ? '#345228' : '#8cb43e';
    poly(corners, grassCol, '#6b8f2e', 1.2);

    // Shaded meadow gradient patches for painterly depth
    poly([[-R, 0.01, -R], [0, 0.01, -R], [0, 0.01, 0], [-R, 0.01, 0]], isNight ? 'rgba(20,38,24,.35)' : 'rgba(92,132,42,.26)');
    poly([[0, 0.01, 0], [R, 0.01, 0], [R, 0.01, R], [0, 0.01, R]], isNight ? 'rgba(20,38,24,.25)' : 'rgba(176,208,74,.26)');

    // Optional snap grid overlay
    if (state.showGrid) {
      ctx.strokeStyle = 'rgba(255,250,232,.32)';
      ctx.lineWidth = 1;
      for (let g = -4; g <= 4; g++) {
        const a = proj(g, 0.02, -R), b = proj(g, 0.02, R);
        if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        const c = proj(-R, 0.02, g), d = proj(R, 0.02, g);
        if (c && d) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke(); }
      }
    }

    // Clear teal creek / pond in back-right corner + wooden plank footbridge
    poly([[1.2, 0.02, -4.4], [4.4, 0.02, -4.4], [4.4, 0.02, -0.4], [2.2, 0.02, -0.9], [1.6, 0.02, -2.4]], isNight ? '#244b59' : '#4a909b', '#87b8a8', 1.5);
    // Wooden footbridge over creek
    poly([[2.1, 0.14, -2.5], [3.5, 0.14, -2.1], [3.3, 0.14, -1.5], [1.9, 0.14, -1.9]], '#966b43', '#5c3f24', 1);

    // Tilled foreground vegetable garden plot with leafy crops & orange pumpkins
    poly([[-4.1, 0.02, 1.4], [-1.7, 0.02, 1.4], [-1.7, 0.02, 3.6], [-4.1, 0.02, 3.6]], '#6b513b', '#4d3928', 1);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const px = -3.7 + c * 0.55, pz = 1.85 + r * 0.65;
        const p = proj(px, 0.14, pz);
        if (!p) continue;
        const rad = Math.max(3, p[3] * 0.16);
        ctx.fillStyle = (r === 2 && c % 2 === 0) ? '#df7426' : '#528232';
        ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Cobblestone garden pathway leading from front door
    for (let i = 0; i < 9; i++) {
      const sx = 0.2 + i * 0.26 + Math.sin(i * 0.8) * 0.18;
      const sz = 1.2 + i * 0.30;
      const sp = proj(sx, 0.03, sz);
      if (!sp) continue;
      ctx.fillStyle = i % 2 === 0 ? '#9c988e' : '#b2ab9b';
      ctx.beginPath();
      ctx.ellipse(sp[0], sp[1], Math.max(3, sp[3] * 0.16), Math.max(2, sp[3] * 0.1), 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // White picket fence stretches
    if (state.hasExtraProps) {
      const fenceLine = (x0, z0, x1, z1, n) => {
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
          const b = proj(x, 0.02, z), top = proj(x, 0.44, z);
          if (b && top) {
            ctx.strokeStyle = isNight ? '#a8b0b8' : '#ece9e0';
            ctx.lineWidth = Math.max(2, top[3] * 0.055);
            ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
          }
        }
      };
      fenceLine(-3.2, 0.9, -1.6, 0.9, 7);
      fenceLine(1.9, 0.8, 3.8, 0.8, 8);
    }

    // Scattered meadow wildflowers
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      const fp = proj(f.x, 0.04, f.z);
      if (!fp) continue;
      ctx.fillStyle = f.col;
      ctx.beginPath();
      ctx.arc(fp[0], fp[1], Math.max(1.4, fp[3] * 0.038), 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft cast shadow beneath house
    const hw = state.houseW * 0.56, hd = state.houseD * 0.56;
    poly([
      hPt(-hw + 0.35, 0.03, -hd + 0.25),
      hPt( hw + 0.55, 0.03, -hd + 0.25),
      hPt( hw + 0.55, 0.03,  hd + 0.45),
      hPt(-hw + 0.35, 0.03,  hd + 0.45)
    ], 'rgba(30,44,18,.30)');
  }

  function wallColors(isNight) {
    const dim = isNight ? 0.68 : 1.0;
    const tone = (r, g, b) => `rgb(${(r * dim) | 0},${(g * dim) | 0},${(b * dim) | 0})`;
    if (state.wall === 'brick') return { lit: tone(186, 108, 84), sh: tone(152, 84, 66), line: '#6e3a2c' };
    if (state.wall === 'stone') return { lit: tone(176, 174, 164), sh: tone(142, 140, 132), line: '#6e6c64' };
    if (state.wall === 'log')   return { lit: tone(166, 118, 74), sh: tone(132, 92, 56), line: '#5d3e24' };
    if (state.wall === 'clap')  return { lit: tone(206, 188, 158), sh: tone(172, 154, 126), line: '#8d795b' };
    if (state.wall === 'glass') return { lit: 'rgba(182,226,238,.58)', sh: 'rgba(138,188,210,.52)', line: '#f0f6fa' };
    return { lit: tone(236, 229, 214), sh: tone(208, 198, 182), line: '#5a402c' }; // plaster & timber
  }

  function drawWallDetails(p0, p1, p2, p3, floorIdx, isFront, isNight) {
    const shutterCols = ['#366a63', '#2e4d78', '#a24a38'];
    const sCol = shutterCols[state.shutterStyle];
    const winGlow = isNight ? '#ffd97a' : '#7ba6ba';

    // Half-timbered oak beams or horizontal log lines
    if (state.wall === 'timber') {
      ctx.strokeStyle = '#563c28';
      ctx.lineWidth = 2.6;
      const midL = [(p0[0] + p3[0]) * 0.5, (p0[1] + p3[1]) * 0.5];
      const midR = [(p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5];
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
      ctx.moveTo(p3[0], p3[1]); ctx.lineTo(p2[0], p2[1]);
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p3[0], p3[1]);
      ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
      ctx.moveTo(midL[0], midL[1]); ctx.lineTo(midR[0], midR[1]);
      ctx.stroke();
    } else if (state.wall === 'log' || state.wall === 'clap') {
      ctx.strokeStyle = 'rgba(72,46,24,.35)';
      ctx.lineWidth = 1.2;
      for (let k = 1; k <= 4; k++) {
        const u = k / 5;
        ctx.beginPath();
        ctx.moveTo(p0[0] + (p3[0] - p0[0]) * u, p0[1] + (p3[1] - p0[1]) * u);
        ctx.lineTo(p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u);
        ctx.stroke();
      }
    }

    // Helper: bilinear point on wall quad
    const bilerp = (u, v) => [
      (1 - v) * ((1 - u) * p0[0] + u * p1[0]) + v * ((1 - u) * p3[0] + u * p2[0]),
      (1 - v) * ((1 - u) * p0[1] + u * p1[1]) + v * ((1 - u) * p3[1] + u * p2[1])
    ];

    const drawQuad2D = (u0, v0, u1, v1, fill, stroke) => {
      const a = bilerp(u0, v0), b = bilerp(u1, v0), c = bilerp(u1, v1), d = bilerp(u0, v1);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
    };

    // Windows with teal shutters & flowerboxes + arched front door on 1F
    const cols = isFront ? [0.22, 0.50, 0.78] : [0.34, 0.68];
    cols.forEach((cu, ci) => {
      if (isFront && floorIdx === 0 && ci === 1) {
        // Arched teal front door
        drawQuad2D(cu - 0.08, 0.24, cu + 0.08, 0.98, sCol, '#244540');
        // Door awning (ドアの上)
        if (state.awning !== 'none') {
          const awCol = state.awning === 'stripe' ? '#c84b38' : (state.awning === 'tile' ? '#9c4330' : '#7b5838');
          drawQuad2D(cu - 0.13, 0.12, cu + 0.13, 0.28, awCol, '#4a2e1d');
          if (state.awning === 'stripe') {
            drawQuad2D(cu - 0.06, 0.13, cu - 0.01, 0.27, '#f7f1e3');
            drawQuad2D(cu + 0.03, 0.13, cu + 0.08, 0.27, '#f7f1e3');
          }
        }
      } else {
        // Multi-pane window + shutters + flowerbox
        drawQuad2D(cu - 0.065, 0.26, cu + 0.065, 0.66, winGlow, '#f4f0e4');
        drawQuad2D(cu - 0.115, 0.26, cu - 0.072, 0.66, sCol);
        drawQuad2D(cu + 0.072, 0.26, cu + 0.115, 0.66, sCol);
        drawQuad2D(cu - 0.075, 0.67, cu + 0.075, 0.76, '#875c3a'); // wooden flowerbox
        const fb = bilerp(cu, 0.68);
        ctx.fillStyle = '#e86a7a';
        ctx.beginPath(); ctx.arc(fb[0] - 3, fb[1], 2.2, 0, Math.PI * 2); ctx.arc(fb[0] + 3, fb[1], 2.2, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  function drawExteriorHouse(t, isNight) {
    const hw = state.houseW * 0.5, hd = state.houseD * 0.5;
    const fh = 0.95;
    const totalH = state.floors * fh;
    const wc = wallColors(isNight);

    // 4 vertical wall faces per story, depth-sorted back-to-front
    const wallDefs = [
      { pts: (y0, y1) => [hPt(-hw, y1,  hd), hPt( hw, y1,  hd), hPt( hw, y0,  hd), hPt(-hw, y0,  hd)], col: wc.lit, front: true,  nx: 0, nz: 1 },
      { pts: (y0, y1) => [hPt( hw, y1, -hd), hPt(-hw, y1, -hd), hPt(-hw, y0, -hd), hPt( hw, y0, -hd)], col: wc.sh,  front: false, nx: 0, nz: -1 },
      { pts: (y0, y1) => [hPt( hw, y1,  hd), hPt( hw, y1, -hd), hPt( hw, y0, -hd), hPt( hw, y0,  hd)], col: wc.sh,  front: false, nx: 1, nz: 0 },
      { pts: (y0, y1) => [hPt(-hw, y1, -hd), hPt(-hw, y1,  hd), hPt(-hw, y0,  hd), hPt(-hw, y0, -hd)], col: wc.lit, front: false, nx: -1, nz: 0 }
    ];

    // Sort walls by camera depth
    const sortedWalls = wallDefs.map(w => {
      const c = hPt(w.nx * hw, totalH * 0.5, w.nz * hd);
      const dp = (c[0] - camX) * fx + (c[1] - camY) * fy + (c[2] - camZ) * fz;
      return { w, dp };
    }).sort((a, b) => b.dp - a.dp);

    for (let fl = 0; fl < state.floors; fl++) {
      const y0 = fl * fh, y1 = (fl + 1) * fh;
      sortedWalls.forEach(({ w }) => {
        const ps = poly(w.pts(y0, y1), w.col, wc.line, 1.1);
        if (ps) drawWallDetails(ps[0], ps[1], ps[2], ps[3], fl, w.front, isNight);
      });
    }

    // ---- Roof Architecture (7 shapes!) ----
    const rh = (state.pitch / 42) * 1.12;
    const ow = hw + 0.16, od = hd + 0.16;
    const rLit = isNight ? '#6e3428' : '#b24b36';
    const rSh  = isNight ? '#52261d' : '#8d3927';

    if (state.roof === 'terrace') {
      // Rooftop terrace deck with wooden railing & planter pots
      poly([hPt(-ow, totalH, -od), hPt(ow, totalH, -od), hPt(ow, totalH, od), hPt(-ow, totalH, od)], '#c8b496', '#6e5238', 1.4);
      const railH = totalH + 0.28;
      [[[-hw, -hd], [hw, -hd]], [[hw, -hd], [hw, hd]], [[hw, hd], [-hw, hd]], [[-hw, hd], [-hw, -hd]]].forEach(([a, b]) => {
        const pa = proj(...hPt(a[0], railH, a[1])), pb = proj(...hPt(b[0], railH, b[1]));
        if (pa && pb) {
          ctx.strokeStyle = '#ece6d8'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
        }
      });
    } else if (state.roof === 'greenhouse') {
      // Iconic Victorian Glass Greenhouse Barrel Vault Roof (`ガラスの丸屋根`)!
      poly([hPt(-hw, totalH, -hd), hPt(hw, totalH, -hd), hPt(hw, totalH, hd), hPt(-hw, totalH, hd)], 'rgba(130,152,146,.55)', '#d8e4e8', 1);
      const archSegs = 8;
      const ribs = 6;
      // Translucent curved glass shell
      for (let s = 0; s < archSegs; s++) {
        const a0 = (s / archSegs) * Math.PI, a1 = ((s + 1) / archSegs) * Math.PI;
        const z0 = Math.cos(a0) * hd, y0 = totalH + Math.sin(a0) * rh * 0.92;
        const z1 = Math.cos(a1) * hd, y1 = totalH + Math.sin(a1) * rh * 0.92;
        poly(
          [hPt(-hw, y0, z0), hPt(hw, y0, z0), hPt(hw, y1, z1), hPt(-hw, y1, z1)],
          'rgba(214,238,248,.34)', 'rgba(246,250,252,.78)', 1.1
        );
      }
      // White wrought-iron curved arch ribs
      ctx.strokeStyle = '#f2f5f8';
      ctx.lineWidth = 1.6;
      for (let r = 0; r <= ribs; r++) {
        const rxL = -hw + (r / ribs) * (hw * 2);
        ctx.beginPath();
        for (let s = 0; s <= archSegs; s++) {
          const a = (s / archSegs) * Math.PI;
          const p = proj(...hPt(rxL, totalH + Math.sin(a) * rh * 0.92, Math.cos(a) * hd));
          if (p) s === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
        }
        ctx.stroke();
      }
      // Ornate Victorian finial spire on top!
      const fb = proj(...hPt(0, totalH + rh * 0.92, 0)), ft = proj(...hPt(0, totalH + rh * 0.92 + 0.42, 0));
      if (fb && ft) {
        ctx.strokeStyle = '#eae6dc'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(fb[0], fb[1]); ctx.lineTo(ft[0], ft[1]); ctx.stroke();
        ctx.fillStyle = '#f5f2ea';
        ctx.beginPath(); ctx.arc(ft[0], ft[1] + 5, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (state.roof === 'spire' || state.roof === 'hip') {
      const topW = state.roof === 'spire' ? 0 : hw * 0.45;
      const apexH = totalH + rh * (state.roof === 'spire' ? 1.45 : 1.0);
      const roofFaces = [
        { pts: [hPt(-ow, totalH, od), hPt(ow, totalH, od), hPt(topW, apexH, 0), hPt(-topW, apexH, 0)], col: rLit },
        { pts: [hPt(ow, totalH, -od), hPt(-ow, totalH, -od), hPt(-topW, apexH, 0), hPt(topW, apexH, 0)], col: rSh },
        { pts: [hPt(ow, totalH, od), hPt(ow, totalH, -od), hPt(topW, apexH, 0)], col: rSh },
        { pts: [hPt(-ow, totalH, -od), hPt(-ow, totalH, od), hPt(-topW, apexH, 0)], col: rLit }
      ];
      roofFaces.forEach(rf => poly(rf.pts, rf.col, '#5e2418', 1.1));
    } else if (state.roof === 'barrel' || state.roof === 'puffy') {
      const segs = 7;
      const mult = state.roof === 'puffy' ? 1.18 : 0.95;
      for (let s = 0; s < segs; s++) {
        const a0 = (s / segs) * Math.PI, a1 = ((s + 1) / segs) * Math.PI;
        const z0 = Math.cos(a0) * od, y0 = totalH + Math.sin(a0) * rh * mult;
        const z1 = Math.cos(a1) * od, y1 = totalH + Math.sin(a1) * rh * mult;
        poly([hPt(-ow, y0, z0), hPt(ow, y0, z0), hPt(ow, y1, z1), hPt(-ow, y1, z1)], s < segs * 0.5 ? rLit : rSh, '#63281b', 0.9);
      }
    } else {
      // Classic Gable Roof (`三角屋根`) with gable timber walls + brick chimney & smoke!
      const apex = totalH + rh;
      poly([hPt(-hw, totalH, -hd), hPt(-hw, totalH, hd), hPt(-hw, apex, 0)], wc.lit, wc.line, 1);
      poly([hPt( hw, totalH,  hd), hPt( hw, totalH, -hd), hPt( hw, apex, 0)], wc.sh, wc.line, 1);
      poly([hPt(-ow, totalH, -od), hPt(ow, totalH, -od), hPt(ow, apex, 0), hPt(-ow, apex, 0)], rSh, '#5c2418', 1.1);
      poly([hPt(-ow, totalH,  od), hPt(ow, totalH,  od), hPt(ow, apex, 0), hPt(-ow, apex, 0)], rLit, '#5c2418', 1.1);
      // Brick chimney + animated drifting white smoke puffs!
      const chX = hw * 0.32, chZ = -0.18;
      poly([hPt(chX - 0.14, apex - 0.1, chZ + 0.14), hPt(chX + 0.14, apex - 0.1, chZ + 0.14), hPt(chX + 0.14, apex + 0.42, chZ + 0.14), hPt(chX - 0.14, apex + 0.42, chZ + 0.14)], '#8c4b3c', '#4a261d', 1);
      smoke.forEach(sm => {
        const a = (sm.age + t * 0.16) % 1;
        const sp = proj(...hPt(chX + sm.ox + a * 0.35, apex + 0.46 + a * 1.65, chZ + sm.oz - a * 0.2));
        if (!sp) return;
        ctx.fillStyle = `rgba(255,252,246,${((1 - a) * 0.42).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp[0], sp[1], Math.max(3, sp[3] * (0.08 + a * 0.24)), 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function drawInteriorCutaway(t, isNight) {
    const hw = state.houseW * 0.56, hd = state.houseD * 0.56;
    const baseY = (state.activeFloor - 1) * 0.95;
    const wallH = baseY + 1.05;
    const fs = FLOOR_STYLES[state.floorStyle];

    // Cutaway hardwood plank floor
    const flPts = poly([hPt(-hw, baseY + 0.04, -hd), hPt(hw, baseY + 0.04, -hd), hPt(hw, baseY + 0.04, hd), hPt(-hw, baseY + 0.04, hd)], fs.col, '#523822', 1.4);
    if (flPts) {
      ctx.strokeStyle = fs.line;
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const u = i / 8;
        const a = proj(...hPt(-hw, baseY + 0.05, -hd + u * hd * 2));
        const b = proj(...hPt( hw, baseY + 0.05, -hd + u * hd * 2));
        if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      }
    }

    // Warm diagonal sunlit window light patches streaming across floorboards!
    if (!isNight) {
      poly([hPt(-hw * 0.6, baseY + 0.06, -hd * 0.6), hPt(-hw * 0.1, baseY + 0.06, -hd * 0.6), hPt(hw * 0.15, baseY + 0.06, hd * 0.1), hPt(-hw * 0.35, baseY + 0.06, hd * 0.1)], 'rgba(255,244,200,.24)');
    }

    // Back two interior cream plaster walls with sunny multi-pane windows
    poly([hPt(-hw, baseY, -hd), hPt(hw, baseY, -hd), hPt(hw, wallH, -hd), hPt(-hw, wallH, -hd)], '#efe8d8', '#b8ab94', 1.2);
    poly([hPt(-hw, baseY, -hd), hPt(-hw, baseY, hd), hPt(-hw, wallH, hd), hPt(-hw, wallH, -hd)], '#e3dac6', '#b8ab94', 1.2);
    // Back window
    poly([hPt(-0.35, baseY + 0.38, -hd + 0.02), hPt(0.45, baseY + 0.38, -hd + 0.02), hPt(0.45, baseY + 0.86, -hd + 0.02), hPt(-0.35, baseY + 0.86, -hd + 0.02)], isNight ? '#243456' : '#cbe8f6', '#ffffff', 1.8);

    // Cozy 1F/upper-floor furniture (`かぐ` / `こもの` / `なかま`)
    // Blue woven area rug
    poly([hPt(-0.55, baseY + 0.06, -0.35), hPt(0.65, baseY + 0.06, -0.35), hPt(0.65, baseY + 0.06, 0.55), hPt(-0.55, baseY + 0.06, 0.55)], '#557d9c', '#3c5d78', 1);

    if (state.furnitureLevel >= 1) {
      // Cozy brick fireplace hearth with animated warm fire!
      poly([hPt(-hw + 0.05, baseY + 0.05, -0.55), hPt(-hw + 0.38, baseY + 0.05, -0.55), hPt(-hw + 0.38, baseY + 0.72, -0.55), hPt(-hw + 0.05, baseY + 0.72, -0.55)], '#9e543e', '#5e2e20', 1);
      const fireP = proj(...hPt(-hw + 0.25, baseY + 0.22, -0.25));
      if (fireP) {
        const flk = 1 + Math.sin(t * 12) * 0.16;
        ctx.fillStyle = '#ff9832';
        ctx.beginPath(); ctx.arc(fireP[0], fireP[1], Math.max(4, fireP[3] * 0.12 * flk), 0, Math.PI * 2); ctx.fill();
      }
    }
    if (state.furnitureLevel >= 2) {
      // Cozy wooden bed with soft slate-blue blanket & white pillow
      poly([hPt(0.15, baseY + 0.24, -hd + 0.14), hPt(hw - 0.14, baseY + 0.24, -hd + 0.14), hPt(hw - 0.14, baseY + 0.24, -0.05), hPt(0.15, baseY + 0.24, -0.05)], '#4c76a8', '#2e4c70', 1);
      poly([hPt(0.22, baseY + 0.28, -hd + 0.18), hPt(0.75, baseY + 0.28, -hd + 0.18), hPt(0.75, baseY + 0.28, -hd + 0.45), hPt(0.22, baseY + 0.28, -hd + 0.45)], '#f8f5ec', '#cfc8b8', 1);
    }
    if (state.furnitureLevel >= 3) {
      // Round wooden dining table + warm tea cup
      const tp = proj(...hPt(-0.05, baseY + 0.38, 0.22));
      if (tp) {
        ctx.fillStyle = '#8b5e36';
        ctx.beginPath(); ctx.ellipse(tp[0], tp[1], Math.max(8, tp[3] * 0.32), Math.max(5, tp[3] * 0.18), 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#5c3c20'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#f8f4e8';
        ctx.beginPath(); ctx.arc(tp[0] + 3, tp[1] - 2, Math.max(2, tp[3] * 0.05), 0, Math.PI * 2); ctx.fill();
      }
    }
    if (state.hasCat) {
      // Cute calico/white cat companion (`なかま`) lounging on the sunlit rug!
      const cp = proj(...hPt(0.42, baseY + 0.14, 0.32));
      if (cp) {
        const r = Math.max(3.5, cp[3] * 0.09);
        ctx.fillStyle = '#f6efe4';
        ctx.beginPath(); ctx.ellipse(cp[0], cp[1], r * 1.3, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cp[0] - r * 0.9, cp[1] - r * 0.4, r * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d98a4a';
        ctx.beginPath(); ctx.arc(cp[0] + r * 0.3, cp[1] - r * 0.1, r * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawTree(tr, t, isNight) {
    const base = proj(tr.x, 0, tr.z);
    const top = proj(tr.x, 1.05 * tr.s, tr.z);
    if (!base || !top) return;
    const sc = top[3] * tr.s;
    const sway = Math.sin(t * 1.4 + tr.x * 2 + tr.z) * sc * 0.025;

    // Contact shadow
    ctx.fillStyle = 'rgba(26,42,14,.30)';
    ctx.beginPath(); ctx.ellipse(base[0] + sc * 0.1, base[1], Math.max(4, sc * 0.45), Math.max(2, sc * 0.2), 0, 0, Math.PI * 2); ctx.fill();

    // Trunk
    ctx.strokeStyle = isNight ? '#3c2c1f' : '#6b4a2e';
    ctx.lineWidth = Math.max(2.5, sc * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0] + sway * 0.5, top[1]); ctx.stroke();

    // Foliage canopy
    const dim = isNight ? 0.62 : 1;
    if (tr.kind === 'pine') {
      const col = isNight ? '#213a26' : '#3a6234';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(top[0] + sway, top[1] - sc * 0.72);
      ctx.lineTo(top[0] - sc * 0.42, top[1] + sc * 0.24);
      ctx.lineTo(top[0] + sc * 0.42, top[1] + sc * 0.24);
      ctx.closePath();
      ctx.fill();
      return;
    }

    let c1 = '#4b862c', c2 = '#6faa3c', c3 = '#95c956';
    if (tr.kind === 'cherry') { c1 = '#d18ca6'; c2 = '#e8aec2'; c3 = '#f8d2df'; }
    else if (tr.kind === 'autumn') { c1 = '#b8421c'; c2 = '#df6824'; c3 = '#f4a22c'; }
    if (dim < 1) {
      c1 = '#2a4236'; c2 = '#395748'; c3 = '#4e7160';
    }
    const puffs = [[-0.24, 0.06, 0.32, c1], [0.24, 0.08, 0.3, c1], [0, -0.14, 0.36, c2], [-0.14, -0.22, 0.24, c3], [0.16, -0.18, 0.22, c3]];
    puffs.forEach(([ox, oy, rr, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(top[0] + sway + ox * sc, top[1] + oy * sc, Math.max(3, rr * sc), 0, Math.PI * 2);
      ctx.fill();
    });
    if (tr.kind === 'apple' && !isNight) {
      ctx.fillStyle = '#d93832';
      [[-0.18, 0.02], [0.12, -0.08], [0.02, 0.14], [0.22, 0.08]].forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.arc(top[0] + sway + ox * sc, top[1] + oy * sc, Math.max(1.5, sc * 0.048), 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function drawProps(isNight) {
    if (!state.hasExtraProps) return;
    // Stone wishing well with pitched roof near left-front of house
    const wb = proj(-1.95, 0.04, 0.72), wt = proj(-1.95, 0.72, 0.72);
    if (wb && wt) {
      const s = wt[3];
      ctx.fillStyle = isNight ? '#585c62' : '#8b8d8e';
      ctx.beginPath(); ctx.ellipse(wb[0], wb[1], Math.max(4, s * 0.22), Math.max(2.5, s * 0.12), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9c4330';
      ctx.beginPath();
      ctx.moveTo(wt[0] - s * 0.30, wt[1] + s * 0.12);
      ctx.lineTo(wt[0], wt[1] - s * 0.16);
      ctx.lineTo(wt[0] + s * 0.30, wt[1] + s * 0.12);
      ctx.closePath(); ctx.fill();
    }
    // Red mailbox on wooden post by path
    const mb = proj(1.45, 0, 1.35), mt = proj(1.45, 0.52, 1.35);
    if (mb && mt) {
      ctx.strokeStyle = '#6b4b30'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(mb[0], mb[1]); ctx.lineTo(mt[0], mt[1]); ctx.stroke();
      ctx.fillStyle = '#cc3e32';
      ctx.fillRect(mt[0] - 5, mt[1] - 4, 10, 7);
    }
    // Wooden beehive on meadow
    const bh = proj(1.55, 0.16, 2.55);
    if (bh) {
      ctx.fillStyle = '#e8d08e';
      ctx.fillRect(bh[0] - 5, bh[1] - 7, 10, 12);
      ctx.fillStyle = '#9c7142';
      ctx.fillRect(bh[0] - 6, bh[1] - 9, 12, 3);
    }
  }

  syncUI();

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

    if (state.timePlaying) {
      state.timeHours = (state.timeHours + dt * 1.1) % 24;
      const clockEl = host.querySelector('[data-clock]');
      if (clockEl) clockEl.textContent = formatClock(state.timeHours);
    }
    if (!dragging && !isFull) {
      cam.tYaw = 0.46 + Math.sin(simTime * 0.35) * 0.22;
    }

    cam.yaw += (cam.tYaw - cam.yaw) * 0.10;
    cam.pitch += (cam.tPitch - cam.pitch) * 0.10;
    cam.dist += (cam.tDist - cam.dist) * 0.10;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateCam();

    const isNight = state.timeHours >= 20 || state.timeHours < 5.5;
    drawSkyAndBackdrop(state.timeHours);
    drawIslandTerrain(simTime, isNight);

    // Depth-sort trees + house so trees behind house render behind and foreground trees render in front!
    const houseDepth = (0 - camX) * fx + (0.6 - camY) * fy + (0 - camZ) * fz;
    const items = state.trees.map(tr => ({
      kind: 'tree', tr,
      d: (tr.x - camX) * fx + (0.5 - camY) * fy + (tr.z - camZ) * fz
    }));
    items.push({ kind: 'house', d: houseDepth });
    items.sort((a, b) => b.d - a.d);

    drawProps(isNight);
    items.forEach(it => {
      if (it.kind === 'tree') drawTree(it.tr, simTime, isNight);
      else if (state.inside) drawInteriorCutaway(simTime, isNight);
      else drawExteriorHouse(simTime, isNight);
    });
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
