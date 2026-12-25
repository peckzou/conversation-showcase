/* ============================================================================
   Stationery Shop · 7-Step Tactile Binder Creator (@AlexWeichart)
   "starting a new diary should feel like visiting a stationery shop"
   Faithful interactive skeuomorphic replica:
   - Warm sunlit cream desk (#F5F2EB) with gently drifting leaf-shadow gobos
   - Editorial serif step headings with pressed lavender & cornflower blooms
   - All 7 interactive customization steps:
     1. Choose a cover (Hibi Red / Mist / Linen / Plum Berry) carousel
     2. Choose your paper (Smooth / Vellum) open binder view
     3. Choose a paper color (Cream / Blush / Sage / Mist Blue) close-up
     4. Choose your pages (Plain / Dots / Grid / Ruled) open sheet view
     5. Pick a binding (Brass rings / Silver rings / Rose gold / Obsidian)
     6. How many pages? (- / + 24..144 pages with live 3D Y-rotation & thickening paper stack!)
     7. Name your binder (live nameplate typography input + Create binder CTA)
   - Animated Kraft Cardboard Packaging -> Crimson Wax Seal -> "My binders" Unboxing!
   ============================================================================ */

window.mountStationeryShop = function mountStationeryShop(host, opts) {
  opts = opts || {};
  const isFull = !!(opts.fullscreen || opts.full);

  const COVERS = [
    { id: 'plum',   name: 'Plum Berry', bg: '#4b1a34', dark: '#2d0d1f', edge: '#e85ca8', metal: 'silver', linen: false, lining: '#f4e6ef' },
    { id: 'hibi',   name: 'Hibi Red',   bg: '#b83b2e', dark: '#8d281e', edge: '#d35648', metal: 'silver', linen: false, lining: '#f6efe4' },
    { id: 'mist',   name: 'Mist',       bg: '#c5c2bc', dark: '#9e9b95', edge: '#d8d5cf', metal: 'silver', linen: false, lining: '#f4f2ec' },
    { id: 'linen',  name: 'Linen',      bg: '#cbbfa8', dark: '#a89b82', edge: '#dcd2be', metal: 'brass',  linen: true,  lining: '#f5efe2' }
  ];
  const PAPERS = [
    { id: 'smooth', name: 'Smooth', grain: 0.14, alpha: 1.0 },
    { id: 'vellum', name: 'Vellum', grain: 0.34, alpha: 0.88 }
  ];
  const COLORS = [
    { id: 'cream', name: 'Cream', hex: '#eae4d7', edge: '#d9d1c2' },
    { id: 'blush', name: 'Blush', hex: '#e7d9d9', edge: '#d7c3c4' },
    { id: 'sage',  name: 'Sage',  hex: '#dfe6dc', edge: '#cad5c6' },
    { id: 'sky',   name: 'Cloud', hex: '#dde5ec', edge: '#c6d3df' }
  ];
  const PAGES = [
    { id: 'plain', name: 'Plain' },
    { id: 'dots',  name: 'Dots' },
    { id: 'grid',  name: 'Grid' },
    { id: 'ruled', name: 'Ruled' }
  ];
  const RINGS = [
    { id: 'brass',  name: 'Brass rings',  grad: 'linear-gradient(180deg,#8c6a2b 0%,#f5dfa0 32%,#c8a252 65%,#6c4f1c 100%)', bar: 'linear-gradient(90deg,#7a5c24,#f2d896,#a68038)' },
    { id: 'silver', name: 'Silver rings', grad: 'linear-gradient(180deg,#6e747e 0%,#f7f9fc 32%,#aeb6c2 65%,#545a64 100%)', bar: 'linear-gradient(90deg,#646b75,#eef2f7,#8b93a0)' },
    { id: 'rose',   name: 'Rose gold',    grad: 'linear-gradient(180deg,#8c524b 0%,#fad4cb 32%,#cf8e84 65%,#6c3b35 100%)', bar: 'linear-gradient(90deg,#7d4943,#f7cbc0,#b3746b)' },
    { id: 'black',  name: 'Obsidian',     grad: 'linear-gradient(180deg,#18191c 0%,#636873 30%,#2c2f36 65%,#101114 100%)', bar: 'linear-gradient(90deg,#16171a,#4c515c,#212328)' }
  ];
  const PAGE_COUNTS = [24, 30, 48, 72, 108, 144];

  const STEPS = [
    { pre: 'Choose a ',       bold: 'cover' },
    { pre: 'Choose your ',    bold: 'paper' },
    { pre: 'Choose a paper ', bold: 'color' },
    { pre: 'Choose your ',    bold: 'pages' },
    { pre: 'Pick a ',         bold: 'binding' },
    { pre: 'How many ',       bold: 'pages?' },
    { pre: 'Name your ',      bold: 'binder' }
  ];

  // Delicate pressed wildflower SVG (lavender daisy-aster + periwinkle cornflower)
  const FLOWERS_SVG = `
    <svg class="st-flowers" viewBox="0 0 92 34" fill="none" aria-hidden="true">
      <path d="M22 32 C20 22, 18 16, 15 11" stroke="#6d8c5a" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M19 22 C14 20, 12 18, 10 17" stroke="#6d8c5a" stroke-width="1" stroke-linecap="round"/>
      <g transform="translate(15 10)">
        <ellipse cx="0" cy="-4.5" rx="1.7" ry="4" fill="#b497df" opacity=".9"/>
        <ellipse cx="4.2" cy="-1.4" rx="1.7" ry="4" transform="rotate(72)" fill="#a584d6" opacity=".9"/>
        <ellipse cx="2.6" cy="3.6" rx="1.7" ry="4" transform="rotate(144)" fill="#b99ce3" opacity=".9"/>
        <ellipse cx="-2.6" cy="3.6" rx="1.7" ry="4" transform="rotate(216)" fill="#a584d6" opacity=".9"/>
        <ellipse cx="-4.2" cy="-1.4" rx="1.7" ry="4" transform="rotate(288)" fill="#c2a9e8" opacity=".9"/>
        <circle cx="0" cy="0" r="2.1" fill="#e5bd52"/>
      </g>
      <path d="M68 32 C72 22, 75 16, 78 11" stroke="#6d8c5a" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M72 21 C76 19, 80 18, 82 17" stroke="#6d8c5a" stroke-width="1" stroke-linecap="round"/>
      <g transform="translate(78 10)">
        <ellipse cx="0" cy="-4.4" rx="1.6" ry="3.8" fill="#6b8ae2" opacity=".92"/>
        <ellipse cx="4" cy="-1.3" rx="1.6" ry="3.8" transform="rotate(60)" fill="#7d9aeb" opacity=".92"/>
        <ellipse cx="3" cy="3.3" rx="1.6" ry="3.8" transform="rotate(120)" fill="#5f7ed9" opacity=".92"/>
        <ellipse cx="-1.5" cy="4.1" rx="1.6" ry="3.8" transform="rotate(180)" fill="#7c98ea" opacity=".92"/>
        <ellipse cx="-4" cy="0.5" rx="1.6" ry="3.8" transform="rotate(240)" fill="#6b8ae2" opacity=".92"/>
        <ellipse cx="-2.6" cy="-3.4" rx="1.6" ry="3.8" transform="rotate(300)" fill="#89a5f0" opacity=".92"/>
        <circle cx="0" cy="0" r="1.8" fill="#3a4b88"/>
      </g>
    </svg>
  `;

  const state = {
    step: 0, // 0..6 wizard steps; 7 = packaging/unboxing; 8 = "My binders" shelf
    coverIdx: 1, // Hibi Red default (matches frame 00:00)
    paperIdx: 0,
    colorIdx: 0,
    pageIdx: 1,  // Dots
    ringIdx: 0,  // Brass rings
    countIdx: 4, // 108 pages
    name: 'sundays',
    packPhase: 0, // 0=open box, 1=flaps shut, 2=wax sealed, 3=shelf delivery, 4=unboxed
    shelf: [
      { name: 'tokyo notes', coverIdx: 0, colorIdx: 0, ringIdx: 1, countIdx: 2 },
      { name: 'sketchbook',  coverIdx: 2, colorIdx: 2, ringIdx: 0, countIdx: 3 }
    ],
    shelfIdx: 0
  };

  host.innerHTML = `
    <div class="st-root ${isFull ? 'st-full' : 'st-card'}">
      <div class="st-gobo" aria-hidden="true"></div>
      <div class="st-phone">
        <div class="st-top">
          <button type="button" class="st-circ st-back" data-act="back" aria-label="Back">×</button>
          <span class="st-nav-title">New binder</span>
          <button type="button" class="st-circ st-plus" data-act="new" aria-label="New binder" style="visibility:hidden">+</button>
        </div>

        <div class="st-head-wrap">
          <h3 class="st-heading"></h3>
        </div>

        <div class="st-stage"></div>

        <div class="st-controls">
          <div class="st-picker">
            <button type="button" class="st-circ" data-act="prev" aria-label="Previous">‹</button>
            <span class="st-val">Hibi Red</span>
            <button type="button" class="st-circ" data-act="next-opt" aria-label="Next">›</button>
          </div>
          <div class="st-name-box" hidden>
            <input type="text" class="st-name-inp" maxlength="16" value="sundays" placeholder="Name your binder..." />
          </div>
          <div class="st-dots"></div>
          <button type="button" class="st-cta" data-act="cta">Next</button>
        </div>
      </div>
    </div>
  `;

  const root = host.querySelector('.st-root');
  const backBtn = host.querySelector('.st-back');
  const navTitle = host.querySelector('.st-nav-title');
  const plusBtn = host.querySelector('.st-plus');
  const headingEl = host.querySelector('.st-heading');
  const stageEl = host.querySelector('.st-stage');
  const pickerEl = host.querySelector('.st-picker');
  const prevBtn = host.querySelector('[data-act="prev"]');
  const nextOptBtn = host.querySelector('[data-act="next-opt"]');
  const valEl = host.querySelector('.st-val');
  const nameBox = host.querySelector('.st-name-box');
  const nameInp = host.querySelector('.st-name-inp');
  const dotsEl = host.querySelector('.st-dots');
  const ctaBtn = host.querySelector('.st-cta');
  const controlsEl = host.querySelector('.st-controls');

  const timers = [];
  function schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function coverHTML(cov, extraCls, optsC) {
    optsC = optsC || {};
    const isBrass = cov.metal === 'brass';
    const metalCls = isBrass ? 'is-brass' : 'is-silver';
    const stackPx = optsC.stackPx || 0;
    const rotY = optsC.rotY || 0;
    const pageCol = optsC.pageCol || '#eae4d7';
    const labelText = optsC.labelText;
    return `
      <div class="st-binder ${extraCls || ''} ${cov.linen ? 'is-linen' : ''}"
           style="--cov:${cov.bg};--cov-d:${cov.dark};--cov-e:${cov.edge};--lining:${cov.lining};--pcol:${pageCol};--stack:${stackPx}px;transform:rotateY(${rotY}deg)">
        <div class="st-b-front">
          <span class="st-rivet r1 ${metalCls}"></span>
          <span class="st-rivet r2 ${metalCls}"></span>
          ${labelText !== undefined ? `<div class="st-nameplate">${labelText ? esc(labelText) : '<span class="st-np-ph">sundays</span>'}</div>` : ''}
          <div class="st-strap" style="width:${32 + Math.round(stackPx * 0.45)}px">
            <span class="st-clasp ${metalCls}"></span>
          </div>
        </div>
        <div class="st-b-edge" style="width:${Math.max(8, 10 + stackPx)}px"></div>
      </div>
    `;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function openBinderHTML(zoomMode) {
    const cov = COVERS[state.coverIdx];
    const pap = PAPERS[state.paperIdx];
    const col = COLORS[state.colorIdx];
    const pg  = PAGES[state.pageIdx];
    const rng = RINGS[state.ringIdx];
    return `
      <div class="st-open ${zoomMode || ''}" style="--cov:${cov.bg};--cov-d:${cov.dark};--lining:${cov.lining};--pcol:${col.hex};--pedge:${col.edge};--pgrain:${pap.grain};--palpha:${pap.alpha}">
        <div class="st-open-left">
          <div class="st-open-lining"></div>
        </div>
        <div class="st-spine-bar" style="background:${rng.bar}">
          <span class="st-ring" style="background:${rng.grad}"></span>
          <span class="st-ring" style="background:${rng.grad}"></span>
          <span class="st-ring" style="background:${rng.grad}"></span>
          <span class="st-ring" style="background:${rng.grad}"></span>
        </div>
        <div class="st-sheet is-${pg.id} is-${pap.id}">
          <div class="st-sheet-holes"><i></i><i></i><i></i><i></i></div>
          <div class="st-sheet-pattern"></div>
          <span class="st-page-num">2</span>
        </div>
      </div>
    `;
  }

  function render() {
    const cov = COVERS[state.coverIdx];
    const pap = PAPERS[state.paperIdx];
    const col = COLORS[state.colorIdx];
    const pg  = PAGES[state.pageIdx];
    const rng = RINGS[state.ringIdx];
    const cnt = PAGE_COUNTS[state.countIdx];

    // Packaging / Unboxing / Shelf mode
    if (state.step === 7 || state.step === 8) {
      const isShelf = state.step === 8;
      navTitle.textContent = isShelf ? 'My binders' : '';
      backBtn.textContent = isShelf ? '⚙' : '‹';
      backBtn.style.visibility = isShelf ? 'visible' : 'hidden';
      plusBtn.style.visibility = isShelf ? 'visible' : 'hidden';
      headingEl.innerHTML = '';
      controlsEl.style.display = isShelf ? 'flex' : 'none';

      if (state.step === 7) {
        const ph = state.packPhase; // 0=open, 1=closing, 2=sealed
        stageEl.innerHTML = `
          <div class="st-box-wrap ph-${ph}">
            <div class="st-box">
              <div class="st-box-inner">
                ${coverHTML(cov, 'in-box', { stackPx: Math.round((cnt - 24) * 0.14), pageCol: col.hex, labelText: state.name || 'sundays' })}
              </div>
              <div class="st-flap f-top"></div>
              <div class="st-flap f-bot"></div>
              <div class="st-flap f-left"></div>
              <div class="st-flap f-right"></div>
              <div class="st-tape"></div>
              <div class="st-wax"><span>✿</span></div>
            </div>
          </div>
        `;
      } else {
        // Step 8: "My binders" shelf showing unboxed new binder + previous binders!
        const cur = state.shelf[state.shelfIdx] || state.shelf[0];
        const prevB = state.shelf[(state.shelfIdx - 1 + state.shelf.length) % state.shelf.length];
        const nextB = state.shelf[(state.shelfIdx + 1) % state.shelf.length];
        const cCur = COVERS[cur.coverIdx];
        const cCol = COLORS[cur.colorIdx];
        const cCnt = PAGE_COUNTS[cur.countIdx];
        stageEl.innerHTML = `
          <div class="st-shelf-scene ${state.packPhase === 4 ? 'is-unboxed' : ''}">
            <div class="st-peek st-peek-l">${coverHTML(COVERS[prevB.coverIdx], 'is-side', { labelText: prevB.name })}</div>
            <div class="st-shelf-center">
              ${state.packPhase === 4 ? `
                <div class="st-box-wrap ph-unbox">
                  <div class="st-box">
                    <div class="st-box-inner">
                      ${coverHTML(cCur, 'in-box', { stackPx: Math.round((cCnt - 24) * 0.14), pageCol: cCol.hex, labelText: cur.name })}
                    </div>
                    <div class="st-flap f-top"></div>
                    <div class="st-flap f-bot"></div>
                    <div class="st-flap f-left"></div>
                    <div class="st-flap f-right"></div>
                  </div>
                </div>
              ` : coverHTML(cCur, 'is-hero', { stackPx: Math.round((cCnt - 24) * 0.14), pageCol: cCol.hex, labelText: cur.name })}
            </div>
            <div class="st-peek st-peek-r">${coverHTML(COVERS[nextB.coverIdx], 'is-side', { labelText: nextB.name })}</div>
          </div>
        `;
        pickerEl.hidden = false;
        nameBox.hidden = true;
        prevBtn.textContent = '‹';
        nextOptBtn.textContent = '›';
        valEl.textContent = cur.name;
        dotsEl.innerHTML = state.shelf.map((_, i) => `<i class="${i === state.shelfIdx ? 'on' : ''}"></i>`).join('');
        ctaBtn.textContent = '+ Craft another binder';
      }
      return;
    }

    // Wizard Steps 0..6
    controlsEl.style.display = 'flex';
    navTitle.textContent = 'New binder';
    backBtn.style.visibility = 'visible';
    backBtn.textContent = state.step === 0 ? '×' : '‹';
    plusBtn.style.visibility = 'hidden';

    const st = STEPS[state.step];
    headingEl.innerHTML = `${st.pre}<span class="st-bold-wrap">${FLOWERS_SVG}<b>${st.bold}</b></span>`;

    // 7-segment progress bar
    dotsEl.innerHTML = STEPS.map((_, i) => `<i class="${i <= state.step ? 'on' : ''} ${i === state.step ? 'cur' : ''}"></i>`).join('');

    // Controls visibility & value
    if (state.step === 6) {
      pickerEl.hidden = true;
      nameBox.hidden = false;
      ctaBtn.textContent = 'Create binder';
    } else {
      pickerEl.hidden = false;
      nameBox.hidden = true;
      ctaBtn.textContent = 'Next';
      prevBtn.textContent = state.step === 5 ? '−' : '‹';
      nextOptBtn.textContent = state.step === 5 ? '+' : '›';
      if (state.step === 0) valEl.textContent = cov.name;
      else if (state.step === 1) valEl.textContent = pap.name;
      else if (state.step === 2) valEl.textContent = col.name;
      else if (state.step === 3) valEl.textContent = pg.name;
      else if (state.step === 4) valEl.textContent = rng.name;
      else if (state.step === 5) valEl.textContent = `${cnt} pages`;
    }

    // Stage visuals per step
    if (state.step === 0) {
      const lIdx = (state.coverIdx - 1 + COVERS.length) % COVERS.length;
      const rIdx = (state.coverIdx + 1) % COVERS.length;
      stageEl.innerHTML = `
        <div class="st-carousel">
          <div class="st-peek st-peek-l" data-pick="${lIdx}">${coverHTML(COVERS[lIdx], 'is-side')}</div>
          <div class="st-center-slot">${coverHTML(cov, 'is-hero')}</div>
          <div class="st-peek st-peek-r" data-pick="${rIdx}">${coverHTML(COVERS[rIdx], 'is-side')}</div>
        </div>
      `;
    } else if (state.step === 1) {
      stageEl.innerHTML = openBinderHTML('zoom-paper');
    } else if (state.step === 2) {
      stageEl.innerHTML = openBinderHTML('zoom-color');
    } else if (state.step === 3) {
      stageEl.innerHTML = openBinderHTML('zoom-pages');
    } else if (state.step === 4) {
      stageEl.innerHTML = openBinderHTML('zoom-rings');
    } else if (state.step === 5) {
      const thickness = Math.round((cnt - 24) * 0.24);
      const yawDeg = -Math.min(28, 6 + (state.countIdx * 4.4));
      stageEl.innerHTML = `
        <div class="st-thickness-view">
          ${coverHTML(cov, 'is-hero is-thick', { stackPx: thickness, rotY: yawDeg, pageCol: col.hex })}
        </div>
      `;
    } else if (state.step === 6) {
      const thickness = Math.round((cnt - 24) * 0.14);
      stageEl.innerHTML = `
        <div class="st-name-view">
          ${coverHTML(cov, 'is-hero is-naming', { stackPx: thickness, pageCol: col.hex, labelText: state.name })}
        </div>
      `;
    }
  }

  function runPackagingSequence() {
    clearTimers();
    state.step = 7;
    state.packPhase = 0;
    render();
    schedule(() => { state.packPhase = 1; render(); }, 340);
    schedule(() => { state.packPhase = 2; render(); }, 950);
    schedule(() => {
      const created = {
        name: (state.name || 'sundays').trim() || 'sundays',
        coverIdx: state.coverIdx,
        colorIdx: state.colorIdx,
        ringIdx: state.ringIdx,
        countIdx: state.countIdx
      };
      state.shelf.unshift(created);
      state.shelfIdx = 0;
      state.step = 8;
      state.packPhase = 4;
      render();
    }, 1850);
    schedule(() => {
      if (state.step === 8) {
        state.packPhase = 0;
        render();
      }
    }, 3400);
  }

  function stepOption(dir) {
    if (state.step === 0) state.coverIdx = (state.coverIdx + dir + COVERS.length) % COVERS.length;
    else if (state.step === 1) state.paperIdx = (state.paperIdx + dir + PAPERS.length) % PAPERS.length;
    else if (state.step === 2) state.colorIdx = (state.colorIdx + dir + COLORS.length) % COLORS.length;
    else if (state.step === 3) state.pageIdx  = (state.pageIdx  + dir + PAGES.length) % PAGES.length;
    else if (state.step === 4) state.ringIdx  = (state.ringIdx  + dir + RINGS.length) % RINGS.length;
    else if (state.step === 5) state.countIdx = Math.max(0, Math.min(PAGE_COUNTS.length - 1, state.countIdx + dir));
    else if (state.step === 8) {
      state.packPhase = 0;
      state.shelfIdx = (state.shelfIdx + dir + state.shelf.length) % state.shelf.length;
    }
    render();
  }

  let userInteracted = false;
  root.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      userInteracted = true;
      state.coverIdx = Number(pick.dataset.pick);
      render();
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    e.stopPropagation();
    userInteracted = true;
    const act = btn.dataset.act;
    if (act === 'prev') stepOption(-1);
    else if (act === 'next-opt') stepOption(1);
    else if (act === 'cta') {
      if (state.step < 6) {
        state.step++;
        render();
      } else if (state.step === 6) {
        runPackagingSequence();
      } else if (state.step === 8) {
        clearTimers();
        state.step = 0;
        render();
      }
    } else if (act === 'back') {
      clearTimers();
      if (state.step > 0 && state.step <= 6) {
        state.step--;
        render();
      } else if (state.step === 0) {
        state.step = 8;
        state.packPhase = 0;
        render();
      } else if (state.step === 8) {
        state.step = 0;
        render();
      }
    } else if (act === 'new') {
      clearTimers();
      state.step = 0;
      render();
    }
  });

  nameInp.addEventListener('input', () => {
    userInteracted = true;
    state.name = nameInp.value;
    const np = stageEl.querySelector('.st-nameplate');
    if (np) np.innerHTML = state.name ? esc(state.name) : '<span class="st-np-ph">sundays</span>';
  });
  nameInp.addEventListener('pointerdown', (e) => e.stopPropagation());

  render();

  // Gentle auto-tour ONLY in idle preview card so the gallery card feels alive like a real stationery shop!
  let demoInterval = 0;
  if (!isFull) {
    let tick = 0;
    demoInterval = setInterval(() => {
      if (userInteracted) return;
      tick++;
      const seq = [
        () => { state.step = 0; state.coverIdx = 1; render(); },
        () => { state.step = 0; state.coverIdx = 3; render(); },
        () => { state.step = 4; state.ringIdx = 0; render(); },
        () => { state.step = 5; state.countIdx = 4; render(); },
        () => { state.step = 6; state.name = 'sundays'; render(); },
        () => { state.step = 7; state.packPhase = 2; render(); }
      ];
      seq[tick % seq.length]();
    }, 3200);
  }

  return {
    destroy() {
      clearTimers();
      if (demoInterval) clearInterval(demoInterval);
      root.remove();
    }
  };
};
