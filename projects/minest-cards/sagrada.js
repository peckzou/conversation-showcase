/* ============================================================================
   Basílica de la Sagrada Família — Interactive 3D WebGL Walkthrough
   Faithful procedural replication of OpenSpires (@MaxXWilliamson):
   - Forest of fluted stone/porphyry/basalt columns with Evangelist knots & branches
   - Hyperboloid starburst vault canopy & golden crossing oculus
   - Nativity (cool emerald/cobalt) & Passion (fiery crimson/amber) stained glass
   - Real-time stained-glass light shaft projection across columns, pews & floor
   - Stepped presbytery, marble altar, twin pipe organs & heptagonal baldacchino
   - 7 viewpoints + Floor Plan modal + Daylight/Golden hour/Evening + High detail
   - Drag to look · WASD / Arrows to walk · Shift faster · Wheel glide · Save PNG
   ============================================================================ */

function mountSagrada(container, options = {}) {
  const isFull = !!options.fullscreen;

  const VIEWPOINTS = [
    { id: 'nave',     label: 'Nave',     pos: [0.3, 2.1, 37.5],  look: [0, 11.5, -14],   fov: 68 },
    { id: 'altar',    label: 'Altar',    pos: [0.2, 2.2, 4.5],   look: [0, 8.8, -16],    fov: 66 },
    { id: 'vault',    label: 'Vault',    pos: [0.2, 2.2, 13.5],  look: [0.2, 46, 2.0],   fov: 82 },
    { id: 'nativity', label: 'Nativity', pos: [-5.5, 2.2, 16.0], look: [24, 15.0, 14.0], fov: 70 },
    { id: 'passion',  label: 'Passion',  pos: [5.5, 2.2, 16.0],  look: [-24, 15.0, 14.0],fov: 70 },
    { id: 'windows',  label: 'Windows',  pos: [-3.5, 2.4, 30.0], look: [22, 14.5, 26.0], fov: 72 },
    { id: 'entrance', label: 'Entrance', pos: [0.0, 2.2, 8.0],   look: [0, 14.0, 48.0],  fov: 68 }
  ];

  const LIGHT_MODES = [
    { id: 'daylight', label: 'Daylight',    icon: '☀' },
    { id: 'golden',   label: 'Golden hour', icon: '◐' },
    { id: 'evening',  label: 'Evening',     icon: '☾' }
  ];

  // ---- Build DOM HUD (matching OpenSpires pine/ivory/glass aesthetic) ----
  const root = document.createElement('div');
  root.className = 'sg-root' + (isFull ? ' sg-full' : '');

  const canvas = document.createElement('canvas');
  canvas.className = 'sg-canvas';
  canvas.tabIndex = 0;
  root.appendChild(canvas);

  const hud = document.createElement('div');
  hud.className = 'sg-hud';
  hud.innerHTML =
    '<div class="sg-top">' +
      '<div class="sg-title">' +
        '<h3>Basílica de la Sagrada Família</h3>' +
        '<span>Barcelona, Spain</span>' +
      '</div>' +
      '<div class="sg-tools">' +
        '<button type="button" class="sg-hd on" role="switch" aria-checked="true" title="High detail reflections & bloom">' +
          '<span class="sg-spark">✦</span><span class="sg-hd-txt">High detail</span><i class="sg-sw"></i>' +
        '</button>' +
        '<div class="sg-pill-grp">' +
          '<button type="button" class="sg-light-btn" title="Switch lighting">☀ <span>Daylight</span> ▾</button>' +
          '<button type="button" class="sg-snap-btn" title="Save image" aria-label="Save image">📷</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="sg-bot">' +
      '<div class="sg-hint">Drag to look around · WASD or arrows to walk · Shift to move faster</div>' +
      '<div class="sg-nav" role="group" aria-label="Viewpoints">' +
        '<button type="button" class="sg-map-btn" title="Floor plan" aria-label="Floor plan">🗺</button>' +
        VIEWPOINTS.map((v, i) => '<button type="button" class="sg-vp' + (i === 0 ? ' on' : '') + '" data-vp="' + i + '">' + v.label + '</button>').join('') +
      '</div>' +
    '</div>';
  root.appendChild(hud);

  // Interactive SVG Floor Plan Modal
  const mapOverlay = document.createElement('div');
  mapOverlay.className = 'sg-map-modal';
  mapOverlay.hidden = true;
  mapOverlay.innerHTML =
    '<div class="sg-map-card">' +
      '<div class="sg-map-head"><h4>Floor plan</h4><button type="button" class="sg-map-x" aria-label="Close">✕</button></div>' +
      '<div class="sg-map-body">' +
        '<svg class="sg-map-svg" viewBox="-32 -28 64 78">' +
          '<path d="M-12,-24 L12,-24 L25,-12 L25,22 L17,22 L17,44 L-17,44 L-17,22 L-25,22 L-25,-12 Z" fill="#f2eee5" stroke="#89785f" stroke-width="1.1"/>' +
          '<g fill="#8a7159" opacity=".68">' +
            '<rect x="-6.4" y="9" width="4.8" height="10" rx=".6"/><rect x="1.6" y="9" width="4.8" height="10" rx=".6"/>' +
            '<rect x="-6.4" y="21" width="4.8" height="14" rx=".6"/><rect x="1.6" y="21" width="4.8" height="14" rx=".6"/>' +
          '</g>' +
          '<circle cx="0" cy="-14" r="3.4" fill="#d4aa5a" opacity=".55"/>' +
          '<g class="sg-cam-pin"><path d="M0,0 L-5,-11 A12,12 0 0,1 5,-11 Z" fill="#996728" opacity=".42"/><circle r="2.1" fill="#996728" stroke="#fffefb" stroke-width=".9"/></g>' +
        '</svg>' +
        '<div class="sg-map-list">' +
          VIEWPOINTS.map((v, i) => '<button type="button" class="sg-map-item' + (i === 0 ? ' on' : '') + '" data-vp="' + i + '"><i>' + (i + 1) + '</i><span>' + v.label + '</span></button>').join('') +
        '</div>' +
      '</div>' +
    '</div>';
  root.appendChild(mapOverlay);

  container.innerHTML = '';
  container.appendChild(root);

  // ---- WebGL Context & Procedural Geometry Builder ----
  const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
          || canvas.getContext('experimental-webgl', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) {
    container.innerHTML = '<div style="display:grid;place-items:center;height:100%;color:#ccc;font-size:13px">WebGL unavailable</div>';
    return { destroy() {} };
  }

  // Vertex layout: pos(3), norm(3), col(3), mat(2) => 11 floats per vertex
  // mat.x = material type:
  //   0 = stone/plaster/columns (receives stained-glass sun shafts + AO)
  //   1 = stained glass (emissive vivid jewel panels, reacts to lighting mode)
  //   2 = polished marble/stone floor (receives stained-glass reflections + sun pools)
  //   3 = gilded gold / lamps / vault starburst (warm metallic/emissive)
  //   4 = wood pews / dark iron
  // mat.y = roughness / emissive intensity
  const verts = [];
  function pushTri(a, b, c, cr, cg, cb, matType, matParam, customN) {
    let nx, ny, nz;
    if (customN) {
      nx = customN[0]; ny = customN[1]; nz = customN[2];
    } else {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      nx = uy * vz - uz * vy;
      ny = uz * vx - ux * vz;
      nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    }
    verts.push(
      a[0], a[1], a[2], nx, ny, nz, cr, cg, cb, matType, matParam,
      b[0], b[1], b[2], nx, ny, nz, cr, cg, cb, matType, matParam,
      c[0], c[1], c[2], nx, ny, nz, cr, cg, cb, matType, matParam
    );
  }
  function pushQuad(a, b, c, d, col, matType = 0, matParam = 0.5) {
    pushTri(a, b, c, col[0], col[1], col[2], matType, matParam);
    pushTri(a, c, d, col[0], col[1], col[2], matType, matParam);
  }
  function addBox(cx, cy, cz, sx, sy, sz, col, matType = 0, matParam = 0.5) {
    const x0 = cx - sx * 0.5, x1 = cx + sx * 0.5;
    const y0 = cy - sy * 0.5, y1 = cy + sy * 0.5;
    const z0 = cz - sz * 0.5, z1 = cz + sz * 0.5;
    pushQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, matType, matParam);
    pushQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, matType, matParam);
    pushQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, matType, matParam);
    pushQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, matType, matParam);
    pushQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, matType, matParam);
    pushQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, matType, matParam);
  }

  // Fluted cylinder/tapered strut between two 3D points p0 -> p1
  function addStrut(p0, p1, r0, r1, segs, col, matType = 0, matParam = 0.5, fluted = 0) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / len, uy = dy / len, uz = dz / len;
    let rx = 1, ry = 0, rz = 0;
    if (Math.abs(ux) > 0.85) { rx = 0; ry = 0; rz = 1; }
    // Gram-Schmidt basis (bx, by, bz) and (tx, ty, tz)
    const dot = rx * ux + ry * uy + rz * uz;
    rx -= dot * ux; ry -= dot * uy; rz -= dot * uz;
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl; ry /= rl; rz /= rl;
    const tx = uy * rz - uz * ry, ty = uz * rx - ux * rz, tz = ux * ry - uy * rx;

    const ring0 = [], ring1 = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const flute = fluted ? (1 + fluted * Math.cos(a * (segs * 0.5))) : 1;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = rx * ca + tx * sa, ny = ry * ca + ty * sa, nz = rz * ca + tz * sa;
      ring0.push([p0[0] + nx * r0 * flute, p0[1] + ny * r0 * flute, p0[2] + nz * r0 * flute, nx, ny, nz]);
      ring1.push([p1[0] + nx * r1 * flute, p1[1] + ny * r1 * flute, p1[2] + nz * r1 * flute, nx, ny, nz]);
    }
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const a = ring0[i], b = ring0[j], c = ring1[j], d = ring1[i];
      // Slight color shade alternation for crisp architectural fluting
      const fShade = fluted ? (i % 2 === 0 ? 1.03 : 0.93) : 1.0;
      const cR = col[0] * fShade, cG = col[1] * fShade, cB = col[2] * fShade;
      pushTri(a, b, c, cR, cG, cB, matType, matParam);
      pushTri(a, c, d, cR, cG, cB, matType, matParam);
    }
  }

  // Ellipsoid / Column Knot / Medallion
  function addEllipsoid(cx, cy, cz, rx, ry, rz, uSeg, vSeg, col, matType = 0, matParam = 0.5) {
    const pts = [];
    for (let iv = 0; iv <= vSeg; iv++) {
      const phi = (iv / vSeg) * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const row = [];
      for (let iu = 0; iu <= uSeg; iu++) {
        const th = (iu / uSeg) * Math.PI * 2;
        row.push([cx + rx * sp * Math.cos(th), cy + ry * cp, cz + rz * sp * Math.sin(th)]);
      }
      pts.push(row);
    }
    for (let iv = 0; iv < vSeg; iv++) {
      for (let iu = 0; iu < uSeg; iu++) {
        const a = pts[iv][iu], b = pts[iv + 1][iu], c = pts[iv + 1][iu + 1], d = pts[iv][iu + 1];
        if (iv > 0) pushTri(a, b, d, col[0], col[1], col[2], matType, matParam);
        if (iv < vSeg - 1) pushTri(b, c, d, col[0], col[1], col[2], matType, matParam);
      }
    }
  }

  // Radial hyperboloid starburst vault rosette facing downward at y = vy
  function addVaultRosette(cx, vy, cz, outerR, innerR, rays, petalCol, coreCol) {
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const aMid = ((i + 0.5) / rays) * Math.PI * 2;
      const a1 = ((i + 1) / rays) * Math.PI * 2;
      const p0 = [cx + Math.cos(a0) * innerR, vy - 0.35, cz + Math.sin(a0) * innerR];
      const p1 = [cx + Math.cos(a1) * innerR, vy - 0.35, cz + Math.sin(a1) * innerR];
      const pTip = [cx + Math.cos(aMid) * outerR, vy - 1.1, cz + Math.sin(aMid) * outerR];
      const pMid = [cx + Math.cos(aMid) * innerR * 0.45, vy + 0.5, cz + Math.sin(aMid) * innerR * 0.45];
      pushTri(p0, pTip, p1, petalCol[0], petalCol[1], petalCol[2], 0, 0.45, [0, -1, 0]);
      pushTri([cx, vy + 0.7, cz], p1, p0, coreCol[0], coreCol[1], coreCol[2], 3, 0.85, [0, -1, 0]);
      // Subtle relief rib
      pushTri(pMid, pTip, p0, petalCol[0] * 0.92, petalCol[1] * 0.92, petalCol[2] * 0.92, 0, 0.4);
    }
  }

  // =========================================================================
  // BUILD SAGRADA FAMÍLIA PROCEDURAL ARCHITECTURE
  // =========================================================================
  const STONE_WARM   = [0.85, 0.80, 0.72];
  const STONE_PALE   = [0.90, 0.88, 0.84];
  const STONE_GRANITE= [0.58, 0.55, 0.51];
  const STONE_BASALT = [0.34, 0.37, 0.38];
  const STONE_PORPH  = [0.47, 0.36, 0.33];
  const GOLD_BRIGHT  = [0.98, 0.80, 0.38];
  const WOOD_OAK     = [0.64, 0.44, 0.21];
  const IRON_DARK    = [0.14, 0.14, 0.15];

  // 1. Polished Inlaid Cathedral Floor (y = 0)
  pushQuad([-28, 0, -28], [28, 0, -28], [28, 0, 48], [-28, 0, 48], [0.76, 0.70, 0.61], 2, 0.75);
  // Central dark porphyry aisle runner & geometric diamond inlays
  pushQuad([-1.45, 0.015, -6], [1.45, 0.015, -6], [1.45, 0.015, 45], [-1.45, 0.015, 45], [0.44, 0.36, 0.32], 2, 0.95);
  for (let z = 0; z <= 42; z += 6) {
    const d = 1.9;
    pushTri([0, 0.02, z - d], [d, 0.02, z], [0, 0.02, z + d], 0.56, 0.48, 0.42, 2, 0.9);
    pushTri([0, 0.02, z - d], [0, 0.02, z + d], [-d, 0.02, z], 0.56, 0.48, 0.42, 2, 0.9);
  }

  // 2. Forest of Gaudí Branching Columns
  function buildTreeColumn(x, z, hTrunk, hVault, rBase, shaftCol, isCrossing) {
    // Fluted tapered double-helical shaft
    addStrut([x, 0, z], [x, hTrunk, z], rBase, rBase * 0.82, 16, shaftCol, 0, 0.52, 0.055);
    // Base plinth ring
    addStrut([x, 0, z], [x, 0.45, z], rBase * 1.18, rBase * 1.05, 14, STONE_WARM, 0, 0.6, 0);
    // Sculptural Ellipsoidal Column Knot at top of trunk
    addEllipsoid(x, hTrunk + 0.8, z, rBase * 1.38, rBase * 1.75, rBase * 1.38, 12, 8, STONE_PALE, 0, 0.42);
    // Glowing Evangelist / Apostle Medallion facing central nave
    const dirX = x === 0 ? 0 : (x > 0 ? -1 : 1);
    const medCol = isCrossing ? [0.98, 0.82, 0.40] : (x > 0 ? [0.52, 0.88, 0.78] : [0.95, 0.58, 0.42]);
    addEllipsoid(x + dirX * rBase * 1.28, hTrunk + 0.8, z, rBase * 0.36, rBase * 0.88, rBase * 0.72, 10, 6, medCol, 3, 0.9);

    // 5 upward-spreading tree branches supporting the hyperboloid vault canopy!
    const bCount = isCrossing ? 6 : 4;
    const spread = isCrossing ? 4.4 : 3.4;
    for (let i = 0; i < bCount; i++) {
      const a = (i / bCount) * Math.PI * 2 + 0.4;
      const bx = x + Math.cos(a) * spread;
      const bz = z + Math.sin(a) * spread;
      addStrut([x, hTrunk + 1.2, z], [bx, hVault - 1.2, bz], rBase * 0.46, rBase * 0.32, 10, STONE_PALE, 0, 0.4, 0.03);
      // Secondary sub-twig rib
      const bx2 = x + Math.cos(a + 0.45) * (spread * 1.35);
      const bz2 = z + Math.sin(a + 0.45) * (spread * 1.35);
      addStrut([x + Math.cos(a) * spread * 0.55, (hTrunk + hVault) * 0.52, z + Math.sin(a) * spread * 0.55],
               [bx2, hVault - 0.8, bz2], rBase * 0.25, rBase * 0.18, 8, STONE_PALE, 0, 0.38, 0);
    }
  }

  // 4 Hero Crossing Columns (porphyry & dark basalt, tallest)
  buildTreeColumn(-7.2,  4.0, 22.5, 45.0, 1.12, STONE_PORPH, true);
  buildTreeColumn( 7.2,  4.0, 22.5, 45.0, 1.12, STONE_PORPH, true);
  buildTreeColumn(-7.2, -5.5, 22.5, 45.0, 1.12, STONE_BASALT, true);
  buildTreeColumn( 7.2, -5.5, 22.5, 45.0, 1.12, STONE_BASALT, true);

  // Main Nave Column Forest (alternating dark basalt, granite, warm Montjuïc limestone)
  const naveZs = [36, 28, 20, 12];
  naveZs.forEach((z, idx) => {
    const col = idx === 1 ? STONE_BASALT : (idx === 2 ? STONE_GRANITE : STONE_WARM);
    buildTreeColumn(-7.4, z, 21.0, 44.0, 0.96, col, false);
    buildTreeColumn( 7.4, z, 21.0, 44.0, 0.96, col, false);
  });

  // Outer Side-Aisle Columns (lighter limestone, lower vault canopy)
  const aisleZs = [38, 30, 22, 14, 6];
  aisleZs.forEach((z, idx) => {
    const col = idx % 2 === 0 ? STONE_WARM : STONE_GRANITE;
    buildTreeColumn(-14.8, z, 15.5, 31.0, 0.72, col, false);
    buildTreeColumn( 14.8, z, 15.5, 31.0, 0.72, col, false);
  });

  // Apse Sanctuary Ring Columns (semicircle behind the altar)
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const ax = Math.cos(a) * 11.2;
    const az = -11.5 + Math.sin(a) * 10.5;
    buildTreeColumn(ax, az, 19.5, 43.0, 0.68, STONE_PALE, false);
  }

  // 3. Vault Ceiling Canopy & Starburst Hyperboloid Rosettes
  // Nave ceiling slab + Side aisle ceilings
  pushQuad([-10, 45.2, -23], [10, 45.2, -23], [10, 45.2, 46], [-10, 45.2, 46], [0.89, 0.87, 0.82], 0, 0.35);
  pushQuad([-24, 31.4, -14], [-9, 31.4, -14], [-9, 31.4, 46], [-24, 31.4, 46], [0.83, 0.81, 0.76], 0, 0.4);
  pushQuad([9, 31.4, -14], [24, 31.4, -14], [24, 31.4, 46], [9, 31.4, 46], [0.83, 0.81, 0.76], 0, 0.4);
  // Clerestory vertical connector walls between nave & side aisles
  pushQuad([-10, 31.2, -14], [-10, 45.2, -14], [-10, 45.2, 46], [-10, 31.2, 46], [0.86, 0.83, 0.78], 0, 0.42);
  pushQuad([10, 31.2, 46], [10, 45.2, 46], [10, 45.2, -14], [10, 31.2, -14], [0.86, 0.83, 0.78], 0, 0.42);

  // Iconic Golden Crossing Starburst Oculus (seen looking up in Vault viewpoint!)
  addVaultRosette(0, 44.8, -0.8, 7.6, 2.5, 16, [0.96, 0.74, 0.34], [1.0, 0.90, 0.56]);
  addVaultRosette(0, 44.4, -9.5, 5.2, 1.8, 12, [0.94, 0.78, 0.42], [1.0, 0.92, 0.64]);
  // Central nave white hyperboloid starburst rosettes
  for (let z = 8; z <= 40; z += 7.5) {
    addVaultRosette(0, 44.6, z, 4.4, 1.25, 12, STONE_PALE, [1.0, 0.95, 0.78]);
    addVaultRosette(-5.2, 44.3, z, 2.7, 0.75, 10, STONE_PALE, [1.0, 0.94, 0.80]);
    addVaultRosette( 5.2, 44.3, z, 2.7, 0.75, 10, STONE_PALE, [1.0, 0.94, 0.80]);
  }
  // Side aisle rosettes (tinted subtly by Nativity green & Passion warm amber)
  for (let z = 6; z <= 40; z += 8) {
    addVaultRosette(-15.5, 31.0, z, 3.8, 1.0, 10, [0.90, 0.84, 0.78], [1.0, 0.90, 0.70]);
    addVaultRosette( 15.5, 31.0, z, 3.8, 1.0, 10, [0.84, 0.89, 0.83], [0.92, 0.98, 0.85]);
  }

  // 4. Stained-Glass Cathedral Walls (Nativity East = Cool Emerald/Blue, Passion West = Fiery Crimson/Amber)
  function buildStainedGlassWall(xWall, isNativity) {
    const faceSign = isNativity ? -1 : 1; // Normal faces inward toward x = 0
    // Stone lower dado wall + cantilevered singing gallery balcony
    const zMin = -12, zMax = 45;
    if (isNativity) {
      pushQuad([xWall, 0, zMax], [xWall, 0, zMin], [xWall, 31.5, zMin], [xWall, 31.5, zMax], [0.74, 0.72, 0.67], 0, 0.55);
    } else {
      pushQuad([xWall, 0, zMin], [xWall, 0, zMax], [xWall, 31.5, zMax], [xWall, 31.5, zMin], [0.74, 0.72, 0.67], 0, 0.55);
    }
    // Cantilevered choir gallery ledge at y = 7.4m
    addBox(xWall + faceSign * 1.4, 7.3, 16.5, 2.8, 0.85, 56, STONE_WARM, 0, 0.5);
    addBox(xWall + faceSign * 2.7, 8.2, 16.5, 0.14, 0.9, 56, IRON_DARK, 4, 0.4);

    // 7 tall geometric stained-glass lancet bays + upper rose rosettes
    const coolPalette = [
      [0.08, 0.36, 0.95], [0.06, 0.68, 0.86], [0.14, 0.84, 0.48],
      [0.48, 0.92, 0.24], [0.92, 0.86, 0.16], [0.10, 0.58, 0.92]
    ];
    const warmPalette = [
      [0.92, 0.14, 0.12], [0.98, 0.36, 0.08], [0.98, 0.66, 0.10],
      [0.95, 0.86, 0.18], [0.36, 0.84, 0.32], [0.88, 0.20, 0.22]
    ];
    const pal = isNativity ? coolPalette : warmPalette;

    const xGlass = xWall + faceSign * 0.22;
    for (let bay = 0; bay < 6; bay++) {
      const zCenter = -5 + bay * 8.6;
      // 3 vertical lancet strips per bay, each split into 4 glowing stained-glass segments
      for (let colI = -1; colI <= 1; colI++) {
        const z0 = zCenter + colI * 1.95 - 0.72;
        const z1 = zCenter + colI * 1.95 + 0.72;
        for (let row = 0; row < 4; row++) {
          const y0 = 9.2 + row * 3.85;
          const y1 = y0 + 3.25;
          const c = pal[(row + bay + (colI + 1)) % pal.length];
          if (isNativity) {
            pushQuad([xGlass, y0, z1], [xGlass, y0, z0], [xGlass, y1, z0], [xGlass, y1, z1], c, 1, 1.0);
          } else {
            pushQuad([xGlass, y0, z0], [xGlass, y0, z1], [xGlass, y1, z1], [xGlass, y1, z0], c, 1, 1.0);
          }
        }
      }
      // Large upper stained-glass circular Rose Window at y = 26.8m
      const rRose = 2.45;
      const roseY = 26.8;
      const segs = 12;
      for (let s = 0; s < segs; s++) {
        const a0 = (s / segs) * Math.PI * 2;
        const a1 = ((s + 1) / segs) * Math.PI * 2;
        const c = pal[(s + bay) % pal.length];
        const pC = [xGlass, roseY, zCenter];
        const p0 = [xGlass, roseY + Math.sin(a0) * rRose, zCenter + Math.cos(a0) * rRose];
        const p1 = [xGlass, roseY + Math.sin(a1) * rRose, zCenter + Math.cos(a1) * rRose];
        if (isNativity) pushTri(pC, p1, p0, c[0], c[1], c[2], 1, 1.15);
        else pushTri(pC, p0, p1, c[0], c[1], c[2], 1, 1.15);
      }
      // Stone mullion pillar between bays
      addBox(xWall + faceSign * 0.4, 19.5, zCenter + 4.3, 1.1, 23, 0.9, STONE_WARM, 0, 0.55);
    }
  }
  buildStainedGlassWall( 21.5, true);   // East: Nativity (cool emerald/cyan/blue)
  buildStainedGlassWall(-21.5, false);  // West: Passion (warm crimson/orange/gold)

  // 5. Semicircular Apse Wall & Tall Jewel Stained-Glass Windows behind the Altar
  const apseN = 10;
  const apseCols = [[0.92, 0.25, 0.20], [0.96, 0.65, 0.16], [0.22, 0.82, 0.44], [0.16, 0.56, 0.95], [0.64, 0.35, 0.92]];
  for (let i = 0; i < apseN; i++) {
    const a0 = Math.PI + (i / apseN) * Math.PI;
    const a1 = Math.PI + ((i + 1) / apseN) * Math.PI;
    const R = 14.5;
    const x0 = Math.cos(a0) * R, z0 = -10.5 + Math.sin(a0) * R;
    const x1 = Math.cos(a1) * R, z1 = -10.5 + Math.sin(a1) * R;
    // Stone apse backdrop
    pushQuad([x0, 0, z0], [x1, 0, z1], [x1, 44, z1], [x0, 44, z0], [0.76, 0.72, 0.66], 0, 0.52);
    // Tall stained-glass lancet inside each apse bay
    const xm = (x0 + x1) * 0.5 * 0.97, zm = -10.5 + ((z0 + z1) * 0.5 + 10.5) * 0.97;
    const dx = (x1 - x0) * 0.26, dz = (z1 - z0) * 0.26;
    for (let tier = 0; tier < 3; tier++) {
      const y0 = 6.5 + tier * 9.5, y1 = y0 + 7.2;
      const c = apseCols[(i + tier) % apseCols.length];
      pushQuad([xm - dx, y0, zm - dz], [xm + dx, y0, zm + dz], [xm + dx, y1, zm + dz], [xm - dx, y1, zm - dz], c, 1, 1.05);
    }
  }

  // Watertight stone wing walls connecting semicircular apse (x=±14.5) to side walls (x=±21.5) at z=-12
  pushQuad([-21.5, 0, -12], [-14.2, 0, -12], [-14.2, 44, -12], [-21.5, 44, -12], [0.74, 0.70, 0.65], 0, 0.55);
  pushQuad([14.2, 0, -12], [21.5, 0, -12], [21.5, 44, -12], [14.2, 44, -12], [0.74, 0.70, 0.65], 0, 0.55);

  // 6. Glory Entrance Back Wall (z = +45.5) with Triple Glass Portal & Upper Rose Window
  pushQuad([22, 0, 45.5], [-22, 0, 45.5], [-22, 45, 45.5], [22, 45, 45.5], [0.78, 0.74, 0.68], 0, 0.52);
  // Bronze entrance doors
  addBox(-2.8, 3.2, 45.1, 3.4, 6.4, 0.4, [0.36, 0.26, 0.18], 4, 0.5);
  addBox( 2.8, 3.2, 45.1, 3.4, 6.4, 0.4, [0.36, 0.26, 0.18], 4, 0.5);
  // Entrance rose stained glass
  for (let s = 0; s < 14; s++) {
    const a0 = (s / 14) * Math.PI * 2, a1 = ((s + 1) / 14) * Math.PI * 2;
    const c = s % 2 === 0 ? [0.96, 0.74, 0.22] : [0.22, 0.62, 0.96];
    pushTri([0, 22, 45.1], [Math.cos(a1) * 5.2, 22 + Math.sin(a1) * 5.2, 45.1], [Math.cos(a0) * 5.2, 22 + Math.sin(a0) * 5.2, 45.1], c[0], c[1], c[2], 1, 1.1);
  }

  // 7. Stepped Presbytery Sanctuary, Altar, Twin Pipe Organs & Heptagonal Gilded Baldacchino!
  // 7 rising sandstone steps
  for (let step = 0; step < 7; step++) {
    const w = 13.8 - step * 0.55;
    const d = 11.0 - step * 0.45;
    addBox(0, step * 0.22 + 0.11, -10.8 - step * 0.22, w, 0.22, d, [0.64 - step * 0.015, 0.50 - step * 0.012, 0.40 - step * 0.01], 0, 0.6);
  }
  const altarY = 7 * 0.22;
  // Pale marble Altar table
  addBox(0, altarY + 0.65, -10.6, 3.4, 1.3, 1.5, [0.94, 0.91, 0.86], 0, 0.35);
  addBox(0, altarY + 1.34, -10.6, 3.7, 0.12, 1.7, [0.98, 0.96, 0.92], 0, 0.25);

  // Twin Pipe Organ Banks behind altar
  for (const side of [-1, 1]) {
    const ox = side * 3.1;
    addBox(ox, altarY + 1.2, -15.2, 3.6, 2.4, 1.4, [0.42, 0.31, 0.22], 4, 0.55);
    for (let p = 0; p < 11; p++) {
      const t = p / 10;
      const px = ox + (t - 0.5) * 3.1;
      const ph = 2.6 + (1 - Math.abs(t - 0.5) * 1.65) * 4.4;
      addStrut([px, altarY + 2.3, -14.7], [px, altarY + 2.3 + ph, -14.7], 0.10, 0.09, 6, [0.80, 0.83, 0.86], 3, 0.45);
    }
  }

  // Suspended Heptagonal (7-sided) Gilded Baldacchino Canopy over the Altar!
  const bY = 10.6, bZ = -10.6, bR = 3.25;
  for (let i = 0; i < 7; i++) {
    const a0 = (i / 7) * Math.PI * 2;
    const a1 = ((i + 1) / 7) * Math.PI * 2;
    const x0 = Math.cos(a0) * bR, z0 = bZ + Math.sin(a0) * bR;
    const x1 = Math.cos(a1) * bR, z1 = bZ + Math.sin(a1) * bR;
    // Pleated radial golden underside & pitched roof
    pushTri([0, bY + 1.4, bZ], [x0, bY, z0], [x1, bY, z1], 0.95, 0.84, 0.56, 3, 0.72);
    pushTri([0, bY + 0.1, bZ], [x1, bY, z1], [x0, bY, z0], 0.98, 0.80, 0.42, 3, 0.85);
    // Gilded cornice edge
    addStrut([x0, bY, z0], [x1, bY, z1], 0.14, 0.14, 6, GOLD_BRIGHT, 3, 0.9);
    // Hanging warm perimeter lantern globes (3 per edge!)
    for (let k = 0; k < 2; k++) {
      const f = (k + 0.5) / 2;
      const lx = x0 + (x1 - x0) * f, lz = z0 + (z1 - z0) * f;
      addEllipsoid(lx, bY - 0.85, lz, 0.14, 0.18, 0.14, 6, 4, [1.0, 0.92, 0.62], 3, 1.35);
    }
    // Suspension cables rising to vault
    if (i % 2 === 0) addStrut([x0 * 0.95, bY + 0.2, z0], [x0 * 1.1, 44.0, z0], 0.03, 0.03, 4, IRON_DARK, 4, 0.5);
  }
  // Suspended Golden Crucifix beneath the Baldacchino
  addBox(0, bY - 2.3, bZ, 0.18, 2.5, 0.16, GOLD_BRIGHT, 3, 0.95);
  addBox(0, bY - 1.85, bZ, 1.55, 0.18, 0.16, GOLD_BRIGHT, 3, 0.95);

  // 8. Rows of Warm Oak Pews with Black Iron Frames along the Central Nave
  for (let row = 0; row < 12; row++) {
    const z = 8.5 + row * 2.15;
    for (const side of [-1, 1]) {
      const px = side * 3.85;
      // Oak seat plank + angled backrest
      addBox(px, 0.48, z, 4.4, 0.07, 0.44, WOOD_OAK, 4, 0.45);
      addBox(px, 0.86, z + 0.22, 4.4, 0.36, 0.06, [0.70, 0.50, 0.24], 4, 0.48);
      // Black iron leg frames
      addBox(px - 1.9, 0.24, z, 0.08, 0.48, 0.42, IRON_DARK, 4, 0.6);
      addBox(px + 1.9, 0.24, z, 0.08, 0.48, 0.42, IRON_DARK, 4, 0.6);
    }
  }

  // ---- Compile Custom Cathedral & Stained-Glass Sun-Projection Shaders ----
  const VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec3 aCol;
    attribute vec2 aMat;
    uniform mat4 uProj;
    uniform mat4 uView;
    varying vec3 vPos;
    varying vec3 vNorm;
    varying vec3 vCol;
    varying vec2 vMat;
    void main() {
      vPos = aPos;
      vNorm = aNorm;
      vCol = aCol;
      vMat = aMat;
      gl_Position = uProj * uView * vec4(aPos, 1.0);
    }
  `;

  const FS = `
    precision highp float;
    varying vec3 vPos;
    varying vec3 vNorm;
    varying vec3 vCol;
    varying vec2 vMat;
    uniform vec3 uCamPos;
    uniform int uLightMode; // 0 = Daylight, 1 = Golden hour, 2 = Evening
    uniform float uHighDetail;
    uniform float uTime;

    // Procedural stained-glass rainbow shaft projection (mimics OpenSpires sunMap)
    vec3 projectStainedGlass(vec3 p, vec3 n) {
      // Nativity cool shafts (from +X: vivid emerald, cyan, cobalt blue)
      float zBandN = sin(p.z * 0.36 + p.y * 0.12) * 0.5 + 0.5;
      float yBandN = sin(p.y * 0.24 - p.x * 0.14) * 0.5 + 0.5;
      vec3 natCol = mix(vec3(0.05, 0.38, 1.0), vec3(0.10, 0.96, 0.36), zBandN);
      natCol = mix(natCol, vec3(0.08, 0.88, 0.95), yBandN * 0.45);
      float beamN = pow(max(0.0, sin(p.z * 0.64 + p.y * 0.19 + 0.4)), 2.2)
                  * smoothstep(-6.0, 13.0, p.x) * smoothstep(34.0, 0.0, p.y);
      float faceN = max(0.32, abs(dot(n, normalize(vec3(0.86, 0.42, -0.18)))));

      // Passion warm shafts (from -X: fiery crimson, orange, amber-gold)
      float zBandP = sin(p.z * 0.34 - p.y * 0.11 + 1.2) * 0.5 + 0.5;
      vec3 pasCol = mix(vec3(1.0, 0.14, 0.06), vec3(1.0, 0.72, 0.08), zBandP);
      float beamP = pow(max(0.0, sin(p.z * 0.60 - p.y * 0.18 + 1.9)), 2.2)
                  * smoothstep(6.0, -13.0, p.x) * smoothstep(34.0, 0.0, p.y);
      float faceP = max(0.32, abs(dot(n, normalize(vec3(-0.86, 0.42, 0.15)))));

      return natCol * beamN * faceN + pasCol * beamP * faceP;
    }

    vec3 aces(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    void main() {
      vec3 N = normalize(vNorm);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vPos);
      float mType = vMat.x;
      float mPar = vMat.y;

      // Rich high-contrast cathedral lighting modes
      vec3 sunDir = (uLightMode == 1) ? normalize(vec3(-0.78, 0.34, -0.22)) : normalize(vec3(0.45, 0.82, -0.34));
      vec3 sunCol = (uLightMode == 0) ? vec3(1.12, 1.02, 0.90)
                  : (uLightMode == 1) ? vec3(1.55, 0.84, 0.34)
                  : vec3(0.24, 0.32, 0.54);
      vec3 ambTop = (uLightMode == 0) ? vec3(0.40, 0.42, 0.46)
                  : (uLightMode == 1) ? vec3(0.46, 0.31, 0.20)
                  : vec3(0.11, 0.11, 0.16);
      vec3 ambBot = (uLightMode == 0) ? vec3(0.28, 0.23, 0.18)
                  : (uLightMode == 1) ? vec3(0.38, 0.23, 0.12)
                  : vec3(0.20, 0.13, 0.07);
      float glassBoost = (uLightMode == 0) ? 1.85 : (uLightMode == 1 ? 1.72 : 0.68);
      float shaftStr   = (uLightMode == 0) ? 0.92 : (uLightMode == 1 ? 1.05 : 0.14);
      float lampStr    = (uLightMode == 2) ? 1.95 : (uLightMode == 1 ? 1.15 : 0.85);

      vec3 col = vCol;

      // Material 1: Deep Jewel-Toned Glowing Stained Glass Windows
      if (mType > 0.5 && mType < 1.5) {
        float lead = smoothstep(0.05, 0.13, abs(fract(vPos.y * 0.92) - 0.5))
                   * smoothstep(0.05, 0.13, abs(fract((vPos.z + vPos.x) * 0.88) - 0.5));
        // Push jewel saturation so ACES keeps crimson, emerald, cobalt & gold rich
        vec3 jewel = pow(max(vCol, vec3(0.02)), vec3(1.38));
        vec3 glass = jewel * glassBoost * (0.18 + 0.82 * lead);
        glass += jewel * (uHighDetail * 0.35 * glassBoost);
        col = glass;
      } else {
        // Architectural limestone texture & dramatic crevice ambient occlusion
        float grain = 0.94 + 0.06 * sin(vPos.x * 3.9 + vPos.z * 3.1) * cos(vPos.y * 4.5);
        float ao = mix(0.58, 1.0, smoothstep(0.0, 2.8, vPos.y))
                 * mix(0.68, 1.0, smoothstep(23.0, 7.0, abs(vPos.x)))
                 * mix(0.76, 1.0, smoothstep(46.0, 32.0, vPos.y));
        vec3 hemi = mix(ambBot, ambTop, N.y * 0.5 + 0.5);
        float ndl = max(0.0, dot(N, sunDir));
        vec3 baseCol = pow(max(vCol, vec3(0.01)), vec3(1.18));
        vec3 lit = baseCol * grain * (hemi * 0.72 + sunCol * ndl * 0.76) * ao;

        // Warm sanctuary baldacchino & golden crossing vault light pools
        vec3 dAltar = vec3(0.0, 9.6, -10.6) - vPos;
        float distA = length(dAltar);
        float attA = 1.0 / (1.0 + 0.009 * distA * distA);
        lit += baseCol * vec3(1.0, 0.68, 0.28) * attA * lampStr * 2.2 * max(0.28, dot(N, normalize(dAltar)));

        vec3 dCross = vec3(0.0, 41.0, -0.8) - vPos;
        float distC = length(dCross);
        float attC = 1.0 / (1.0 + 0.0024 * distC * distC);
        lit += baseCol * vec3(1.0, 0.78, 0.40) * attC * lampStr * 1.4;

        // Evening warm uplights along nave columns
        if (uLightMode == 2) {
          float colGlow = exp(-pow(abs(abs(vPos.x) - 7.4), 2.0) * 0.16) * smoothstep(28.0, 0.5, vPos.y);
          lit += baseCol * vec3(1.0, 0.68, 0.30) * colGlow * 0.85;
        }

        // Vivid stained-glass projected sun shafts across columns, pews & floor!
        vec3 shafts = projectStainedGlass(vPos, N);
        lit += (baseCol * 0.75 + vec3(0.22)) * shafts * shaftStr * (1.0 + uHighDetail * 0.3);

        // Material 2: Polished Cathedral Floor reflections & geometric stone inlay
        if (mType > 1.5 && mType < 2.5) {
          float diagA = fract((vPos.x + vPos.z) * 0.14);
          float diagB = fract((vPos.x - vPos.z) * 0.14);
          float seam = step(0.025, diagA) * step(0.025, diagB);
          float checker = (step(0.5, diagA) == step(0.5, diagB)) ? 1.04 : 0.93;
          lit *= (0.86 + 0.14 * seam) * checker;
          float fres = pow(1.0 - max(0.0, dot(N, V)), 2.8);
          vec3 reflTint = mix(vec3(0.95, 0.36, 0.16), vec3(0.14, 0.84, 0.58), smoothstep(-15.0, 15.0, vPos.x));
          float altarRefl = exp(-pow(vPos.x * 0.42, 2.0)) * smoothstep(28.0, -8.0, vPos.z);
          reflTint = mix(reflTint, vec3(1.0, 0.82, 0.40), altarRefl * 0.78);
          lit += reflTint * (0.12 + fres * 0.44) * (0.55 + uHighDetail * 0.75) * (uLightMode == 2 ? 0.55 : 1.0);
        }

        // Material 3: Gilded Gold, Lanterns & Crossing Starburst Emissive
        if (mType > 2.5 && mType < 3.5) {
          vec3 H = normalize(sunDir + V);
          float spec = pow(max(0.0, dot(N, H)), 32.0);
          lit = baseCol * (0.55 + mPar * 0.65 * lampStr) + vec3(1.0, 0.90, 0.62) * spec * 0.65;
        }

        col = lit;
      }

      // Subtle warm atmospheric depth perspective (never washes out contrast!)
      float dist = length(uCamPos - vPos);
      vec3 fogCol = (uLightMode == 0) ? vec3(0.28, 0.25, 0.22)
                  : (uLightMode == 1) ? vec3(0.32, 0.19, 0.10)
                  : vec3(0.06, 0.05, 0.06);
      float fog = 1.0 - exp(-dist * 0.0052);
      col = mix(col, fogCol, fog * 0.18);

      // Exposure + ACES Filmic Tone Mapping
      float expScale = (uLightMode == 1) ? 1.12 : (uLightMode == 2 ? 1.16 : 1.06);
      col = aces(col * expScale);
      col = pow(col, vec3(1.0 / 2.15));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Sagrada shader error:', gl.getShaderInfoLog(s));
    }
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const vbuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const vertCount = verts.length / 11;

  const stride = 11 * 4;
  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aNorm = gl.getAttribLocation(prog, 'aNorm');
  const aCol = gl.getAttribLocation(prog, 'aCol');
  const aMat = gl.getAttribLocation(prog, 'aMat');
  gl.enableVertexAttribArray(aPos);  gl.vertexAttribPointer(aPos,  3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(aNorm); gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(aCol);  gl.vertexAttribPointer(aCol,  3, gl.FLOAT, false, stride, 24);
  gl.enableVertexAttribArray(aMat);  gl.vertexAttribPointer(aMat,  2, gl.FLOAT, false, stride, 36);

  const uProj = gl.getUniformLocation(prog, 'uProj');
  const uView = gl.getUniformLocation(prog, 'uView');
  const uCamPos = gl.getUniformLocation(prog, 'uCamPos');
  const uLightMode = gl.getUniformLocation(prog, 'uLightMode');
  const uHighDetail = gl.getUniformLocation(prog, 'uHighDetail');
  const uTime = gl.getUniformLocation(prog, 'uTime');

  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);

  // ---- Camera & Walkthrough State ----
  let activeVP = 0;
  let lightIdx = 0;
  let highDetail = true;
  let camX = 0.3, camY = 2.1, camZ = 37.5;
  let yaw = 0, pitch = 0.18, fov = 68;
  let anim = null; // smooth camera transition between viewpoints
  const keys = new Set();
  let wheelVel = 0;

  function computeAngles(from, look) {
    const dx = look[0] - from[0], dy = look[1] - from[1], dz = look[2] - from[2];
    const horiz = Math.hypot(dx, dz) || 0.001;
    return {
      yaw: Math.atan2(dx, -dz),
      pitch: Math.max(-1.42, Math.min(1.42, Math.atan2(dy, horiz)))
    };
  }
  {
    const a = computeAngles(VIEWPOINTS[0].pos, VIEWPOINTS[0].look);
    yaw = a.yaw; pitch = a.pitch; fov = VIEWPOINTS[0].fov;
  }

  function goToViewpoint(idx, instant = false) {
    activeVP = idx;
    const vp = VIEWPOINTS[idx];
    const ang = computeAngles(vp.pos, vp.look);
    root.querySelectorAll('.sg-vp, .sg-map-item').forEach(b => b.classList.toggle('on', Number(b.dataset.vp) === idx));
    if (instant) {
      camX = vp.pos[0]; camY = vp.pos[1]; camZ = vp.pos[2];
      yaw = ang.yaw; pitch = ang.pitch; fov = vp.fov;
      anim = null;
      return;
    }
    // Shortest angular delta for yaw
    let dyaw = ang.yaw - yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    anim = {
      t: 0, dur: 0.72,
      sPos: [camX, camY, camZ], ePos: vp.pos,
      sYaw: yaw, eYaw: yaw + dyaw,
      sPitch: pitch, ePitch: ang.pitch,
      sFov: fov, eFov: vp.fov
    };
  }

  // ---- Matrix math helpers ----
  function makePerspective(fovDeg, aspect, near, far) {
    const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }
  function makeView(x, y, z, yw, pt) {
    const cy = Math.cos(yw), sy = Math.sin(yw);
    const cp = Math.cos(pt), sp = Math.sin(pt);
    // Forward direction in world space
    const fx = sy * cp, fy = sp, fz = -cy * cp;
    // Right vector = normalize(cross(forward, worldUp))
    let rx = -fz, ry = 0, rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    // Camera up = cross(right, forward)
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;
    return new Float32Array([
      rx, ux, -fx, 0,
      ry, uy, -fy, 0,
      rz, uz, -fz, 0,
      -(rx * x + ry * y + rz * z),
      -(ux * x + uy * y + uz * z),
      (fx * x + fy * y + fz * z),
      1
    ]);
  }

  // ---- HUD Interactions ----
  const hdBtn = root.querySelector('.sg-hd');
  const lightBtn = root.querySelector('.sg-light-btn');
  const snapBtn = root.querySelector('.sg-snap-btn');
  const mapBtn = root.querySelector('.sg-map-btn');
  const mapClose = root.querySelector('.sg-map-x');
  const camPin = root.querySelector('.sg-cam-pin');

  hdBtn.addEventListener('click', e => {
    e.stopPropagation();
    highDetail = !highDetail;
    hdBtn.classList.toggle('on', highDetail);
    hdBtn.setAttribute('aria-checked', String(highDetail));
    resize();
  });

  lightBtn.addEventListener('click', e => {
    e.stopPropagation();
    lightIdx = (lightIdx + 1) % LIGHT_MODES.length;
    const m = LIGHT_MODES[lightIdx];
    lightBtn.innerHTML = m.icon + ' <span>' + m.label + '</span> ▾';
  });

  snapBtn.addEventListener('click', e => {
    e.stopPropagation();
    renderFrame(performance.now());
    try {
      const a = document.createElement('a');
      a.download = 'sagrada-' + LIGHT_MODES[lightIdx].id + '.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch {}
  });

  mapBtn.addEventListener('click', e => {
    e.stopPropagation();
    mapOverlay.hidden = !mapOverlay.hidden;
    updateMapPin();
  });
  mapClose.addEventListener('click', e => { e.stopPropagation(); mapOverlay.hidden = true; });
  mapOverlay.addEventListener('click', e => {
    if (e.target === mapOverlay) mapOverlay.hidden = true;
  });

  root.querySelectorAll('.sg-vp, .sg-map-item').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      goToViewpoint(Number(btn.dataset.vp));
      if (btn.classList.contains('sg-map-item')) mapOverlay.hidden = true;
    });
  });

  function updateMapPin() {
    if (!camPin) return;
    const deg = (yaw * 180) / Math.PI;
    camPin.setAttribute('transform', 'translate(' + camX.toFixed(2) + ',' + camZ.toFixed(2) + ') rotate(' + deg.toFixed(1) + ')');
  }

  // ---- Pointer Drag Look + Wheel Glide + WASD Walkthrough ----
  let dragging = false, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    anim = null;
    canvas.focus?.({ preventScroll: true });
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    yaw -= dx * 0.0044;
    pitch = Math.max(-1.42, Math.min(1.42, pitch + dy * 0.004));
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('wheel', e => {
    if (!isFull && !dragging) return;
    e.preventDefault();
    anim = null;
    wheelVel = Math.max(-0.55, Math.min(0.55, wheelVel - e.deltaY * 0.0012));
  }, { passive: false });

  function onKeyDown(e) {
    if (!isFull && document.activeElement !== canvas) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
      keys.add(k);
      if (k.startsWith('arrow')) e.preventDefault();
      anim = null;
    }
  }
  function onKeyUp(e) { keys.delete(e.key.toLowerCase()); }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // ---- Sizing & Visibility ----
  let W = 400, H = 260, alive = true, visible = true, raf = 0;
  function resize() {
    const rect = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, highDetail ? 1.75 : 1.0);
    W = Math.max(160, Math.round(rect.width * dpr));
    H = Math.max(120, Math.round(rect.height * dpr));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  let io = null;
  if ('IntersectionObserver' in window && !isFull) {
    io = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting !== false;
    }, { threshold: 0.02 });
    io.observe(root);
  }

  let lastT = performance.now();
  function renderFrame(now) {
    const dt = Math.min(0.05, (now - lastT) * 0.001);
    lastT = now;

    // Smooth viewpoint glide
    if (anim) {
      anim.t += dt / anim.dur;
      const u = Math.min(1, anim.t);
      const e = 1 - Math.pow(1 - u, 3);
      camX = anim.sPos[0] + (anim.ePos[0] - anim.sPos[0]) * e;
      camY = anim.sPos[1] + (anim.ePos[1] - anim.sPos[1]) * e;
      camZ = anim.sPos[2] + (anim.ePos[2] - anim.sPos[2]) * e;
      yaw = anim.sYaw + (anim.eYaw - anim.sYaw) * e;
      pitch = anim.sPitch + (anim.ePitch - anim.sPitch) * e;
      fov = anim.sFov + (anim.eFov - anim.sFov) * e;
      if (u >= 1) anim = null;
    } else {
      // WASD / Arrow / Wheel movement
      const speed = (keys.has('shift') ? 13 : 6.8) * dt;
      const fwd = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
      const str = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
      if (fwd || str || Math.abs(wheelVel) > 0.002) {
        const moveF = fwd * speed + wheelVel;
        const moveR = str * speed;
        camX = Math.max(-19.5, Math.min(19.5, camX + sinY * moveF + cosY * moveR));
        camZ = Math.max(-18.5, Math.min(43.0, camZ - cosY * moveF + sinY * moveR));
        wheelVel *= 0.86;
      }
      // Subtle ambient breathing camera sway when idle on card preview
      if (!isFull && !dragging && !fwd && !str) {
        yaw += Math.sin(now * 0.00028) * 0.00022;
      }
    }

    // Smooth floor step rise up the sanctuary stairs
    const stepRise = camZ < -5.5 ? Math.min(1.54, (-5.5 - camZ) * 0.24) : 0;
    const targetEyeY = 2.1 + stepRise;
    if (!anim) camY += (targetEyeY - camY) * 0.14;

    if (!mapOverlay.hidden) updateMapPin();

    gl.viewport(0, 0, W, H);
    if (lightIdx === 0) gl.clearColor(0.64, 0.62, 0.58, 1);
    else if (lightIdx === 1) gl.clearColor(0.56, 0.38, 0.24, 1);
    else gl.clearColor(0.09, 0.08, 0.09, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const aspect = W / Math.max(1, H);
    const effFov = aspect < 0.85 ? fov + 12 : fov;
    gl.uniformMatrix4fv(uProj, false, makePerspective(effFov, aspect, 0.15, 160));
    gl.uniformMatrix4fv(uView, false, makeView(camX, camY, camZ, yaw, pitch));
    gl.uniform3f(uCamPos, camX, camY, camZ);
    gl.uniform1i(uLightMode, lightIdx);
    gl.uniform1f(uHighDetail, highDetail ? 1.0 : 0.0);
    gl.uniform1f(uTime, now * 0.001);

    gl.drawArrays(gl.TRIANGLES, 0, vertCount);
  }

  function loop(now) {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    renderFrame(now);
  }
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (io) io.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
      root.remove();
    }
  };
}
