(function (global) {
  'use strict';

  // Paper-flip & sticker-peel subtle Web Audio synthesis
  function playPaperFlip() {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const now = ctx.currentTime;
      const dur = 0.22;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.sin(t * Math.PI) * Math.exp(-t * 1.4);
        d[i] = (Math.random() * 2 - 1) * env * 0.6;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(680, now + dur);
      bp.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.value = 0.22;
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      setTimeout(() => ctx.close().catch(() => {}), 360);
    } catch {}
  }

  function playStickerPop() {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.065);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      setTimeout(() => ctx.close().catch(() => {}), 180);
    } catch {}
  }

  // Bespoke miniature SVG stamps & die-cut kawaii/vintage stickers
  const STICKER_BANK = [
    {
      id: 'instax',
      label: '拍立得',
      svg: '<svg viewBox="0 0 64 64"><rect x="6" y="10" width="52" height="44" rx="12" fill="#f7c8d6" stroke="#fff" stroke-width="3"/><circle cx="34" cy="34" r="13" fill="#fff" stroke="#d989a2" stroke-width="2.5"/><circle cx="34" cy="34" r="7" fill="#3a3242"/><circle cx="31" cy="31" r="2.2" fill="#fff"/><rect x="14" y="16" width="8" height="5" rx="2" fill="#fff"/><circle cx="48" cy="18" r="3" fill="#e67395"/></svg>'
    },
    {
      id: 'cherries',
      label: '樱桃',
      svg: '<svg viewBox="0 0 64 64"><path d="M24 34 C26 18 36 12 46 10 M42 38 C40 24 42 15 46 10" fill="none" stroke="#5c8a57" stroke-width="3" stroke-linecap="round"/><ellipse cx="48" cy="14" rx="8" ry="4" transform="rotate(-18 48 14)" fill="#7cb072"/><circle cx="22" cy="42" r="11" fill="#df4b67" stroke="#fff" stroke-width="2.5"/><circle cx="41" cy="45" r="11" fill="#c93855" stroke="#fff" stroke-width="2.5"/><circle cx="18" cy="38" r="2.6" fill="#ffd2dc"/><circle cx="37" cy="41" r="2.6" fill="#ffd2dc"/></svg>'
    },
    {
      id: 'bow',
      label: '丝带结',
      svg: '<svg viewBox="0 0 64 64"><path d="M32 30 C20 16 8 20 12 32 C15 40 24 38 32 32 C40 38 49 40 52 32 C56 20 44 16 32 30Z" fill="#f4b8cb" stroke="#fff" stroke-width="2.5"/><path d="M29 33 L18 52 M35 33 L46 52" stroke="#e99ab4" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="31" r="5.5" fill="#e588a7" stroke="#fff" stroke-width="2"/></svg>'
    },
    {
      id: 'star',
      label: '莓果星',
      svg: '<svg viewBox="0 0 64 64"><polygon points="32,6 39,23 58,24 43,36 48,55 32,44 16,55 21,36 6,24 25,23" fill="#7c2d52" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'lamb',
      label: '小羊印章',
      svg: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#453d7a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 32 C14 26 20 20 26 22 C30 16 40 16 43 22 C50 22 52 30 47 35 C49 41 42 44 36 42 C31 45 22 44 20 39 C15 39 14 34 18 32Z" fill="#ede8f8"/><circle cx="15" cy="27" r="6" fill="#ede8f8"/><circle cx="13" cy="26" r="1" fill="#453d7a"/><path d="M24 43 L23 54 M30 43 L30 54 M39 42 L40 54 M44 41 L46 53"/></g></svg>'
    },
    {
      id: 'heart',
      label: '爱心贴',
      svg: '<svg viewBox="0 0 64 64"><path d="M32 54 C14 42 8 31 8 22 C8 14 14 9 21 9 C26 9 30 12 32 16 C34 12 38 9 43 9 C50 9 56 14 56 22 C56 31 50 42 32 54Z" fill="#fff7f9" stroke="#e4a4b8" stroke-width="3"/><text x="32" y="34" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="11" fill="#a25772">for you</text></svg>'
    },
    {
      id: 'ticket',
      label: '车票',
      svg: '<svg viewBox="0 0 72 44"><rect x="3" y="4" width="66" height="36" rx="4" fill="#f1d37a" stroke="#fff" stroke-width="2.5"/><line x1="20" y1="8" x2="20" y2="36" stroke="#8c6d23" stroke-dasharray="3 2"/><text x="44" y="21" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="11" fill="#5b4310">CINE</text><text x="44" y="33" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="#7c5d1a">NO.342</text></svg>'
    },
    {
      id: 'books',
      label: '书堆印章',
      svg: '<svg viewBox="0 0 64 64"><g fill="#ece6f7" stroke="#453d7a" stroke-width="2" stroke-linejoin="round"><polygon points="10,44 36,36 54,44 28,52"/><polygon points="12,35 38,27 54,35 28,43"/><polygon points="14,26 38,18 52,25 28,33"/><rect x="24" y="10" width="18" height="12" transform="rotate(-12 33 16)"/><path d="M24 12 L33 18 L42 10" fill="none"/></g></svg>'
    }
  ];

  // 5 authentic journal pages faithfully recreating @Lilygcod's spreads
  const PAGES = [
    {
      id: 'sat',
      tabLabel: 'SAT',
      tabColor: '#d9c5ea',
      theme: 'lavender',
      title: 'Saturday · 薰衣草页'
    },
    {
      id: 'fri',
      tabLabel: 'FRI',
      tabColor: '#f3d8a8',
      theme: 'tickets',
      title: '12.18 Friday · 票据拼贴'
    },
    {
      id: 'tue',
      tabLabel: 'TUE',
      tabColor: '#f4c5d3',
      theme: 'pinkgrid',
      title: 'Tuesday 22 · 粉格贴纸'
    },
    {
      id: 'sun',
      tabLabel: 'SUN',
      tabColor: '#bfd8ee',
      theme: 'sunday',
      title: '12 20 Sunday · 翻页日历'
    },
    {
      id: 'wed',
      tabLabel: 'WED',
      tabColor: '#9bc0ac',
      theme: 'clipped',
      title: 'Wednesday · 鼠尾草别页'
    }
  ];

  const NOTEBOOKS = [
    { id: 'blush', name: '樱粉十字绣', pageIdx: 2, cls: 'jn-nb-blush' },
    { id: 'heima', name: 'Heima 陶土橘', pageIdx: 1, cls: 'jn-nb-heima' },
    { id: 'lace', name: '奶油蕾丝', pageIdx: 0, cls: 'jn-nb-lace' },
    { id: 'sage', name: '鼠尾草别页', pageIdx: 4, cls: 'jn-nb-sage' }
  ];

  const STORAGE_KEY = 'minest:journal-notes:v1';

  class JournalState {
    constructor() {
      this.view = 'book'; // 'desk' | 'book'
      this.pageIdx = 2;   // Default to iconic Tuesday 22 pink-grid spread!
      this.darkBackdrop = false;
      this.notes = {
        sat: '晚饭吃什么？\n你说的那家，我订好了。\n那只杯子我洗好放回去了。',
        fri: '今天的云好低，低到可以摘一朵给你。\n你今天笑了三回，我都数着。',
        tue: '你听见了吗，是雨。\n听见了，它在敲你窗台。\n雨停的时候你正好醒。',
        sun: '晚饭吃什么？\n你说的那家，我订好了。',
        wed: '1. 你听见了吗，是雨。\n2. 听见了，它在敲你窗台。'
      };
      this.userStickers = { sat: [], fri: [], tue: [], sun: [], wed: [] };
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (saved.notes) Object.assign(this.notes, saved.notes);
      } catch {}
    }
    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ notes: this.notes }));
      } catch {}
    }
  }

  const sharedJournal = new JournalState();

  function esc(s) {
    return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }

  function renderPageMarkup(page, imgPool) {
    const photo0 = (imgPool && imgPool[0]) || '';
    const photo1 = (imgPool && imgPool[1]) || '';
    const photo2 = (imgPool && imgPool[2]) || '';
    const noteLines = (sharedJournal.notes[page.id] || '').split('\n');
    const customStickers = (sharedJournal.userStickers[page.id] || [])
      .map((st, idx) =>
        '<div class="jn-sticker jn-draggable jn-drop-in" data-sidx="' + idx + '" style="left:' + st.x + '%;top:' + st.y + '%;transform:translate(-50%,-50%) rotate(' + st.rot + 'deg)">' +
        st.svg + '</div>'
      ).join('');

    if (page.id === 'sat') {
      return (
        '<div class="jn-sheet jn-sheet-sat">' +
          '<div class="jn-washi-check" style="top:-6px;right:14%"></div>' +
          '<div class="jn-sat-meta"><span>HAIMA DAILY No. 346</span><span>DECEMBER 12.19</span><span>SONNET</span></div>' +
          '<div class="jn-sat-title"><em>satur</em><em>day</em></div>' +
          '<div class="jn-sat-stamp jn-draggable" style="right:10%;top:36%;width:58px">' + STICKER_BANK[7].svg + '</div>' +
          '<div class="jn-sat-stamp jn-draggable" style="left:44%;top:50%;width:66px">' + STICKER_BANK[4].svg + '</div>' +
          '<div class="jn-sat-stars">✦ &nbsp; ★</div>' +
          '<div class="jn-sat-dialogue">' +
            '<div class="jn-edit-line" contenteditable="true" data-note="sat" spellcheck="false">' + esc(noteLines[0] || '') + '</div>' +
            '<div class="jn-edit-line" contenteditable="true" data-note="sat" spellcheck="false">' + esc(noteLines[1] || '') + '</div>' +
            '<div class="jn-tape-indigo" contenteditable="true" data-note="sat" spellcheck="false">' + esc(noteLines[2] || '') + '</div>' +
          '</div>' +
          '<span class="jn-sign">L.</span>' +
          customStickers +
        '</div>'
      );
    }

    if (page.id === 'fri') {
      const tickets = [
        ['#d7c8ab', '08177', '35¢'], ['#b9c9dd', 'ZRH', 'AIR'], ['#f0c9cf', '503', '★'], ['#d5dec4', 'NO.12', 'BUS'],
        ['#efe0a4', 'CINE', '342'], ['#e99da9', 'ADMIT', 'ONE'], ['#c5d6e6', 'TRAM', '21'], ['#e4cfa8', '$1.50', '026'],
        ['#d9cfb8', 'ZRH', '08'], ['#c9dabf', '2', 'VALID'], ['#e6b69b', '1', 'POST'], ['#ccd2dc', '907', 'DEC']
      ];
      return (
        '<div class="jn-sheet jn-sheet-fri">' +
          '<div class="jn-ticket-wall">' +
            tickets.map(([bg, a, b]) =>
              '<div class="jn-tkt" style="background:' + bg + '"><b>' + a + '</b><span>' + b + '</span></div>'
            ).join('') +
          '</div>' +
          '<div class="jn-art-card jn-draggable" style="left:10%;top:19%;transform:rotate(-3deg)"><img draggable="false" alt="" src="' + photo0 + '"></div>' +
          '<div class="jn-mini-pol jn-draggable" style="right:8%;top:24%;transform:rotate(3.5deg)"><img draggable="false" alt="" src="' + photo1 + '"></div>' +
          '<div class="jn-fri-diary">' +
            '<span class="jn-black-pill">12.18 FRIDAY</span>' +
            '<div class="jn-diary-body" contenteditable="true" data-note="fri" spellcheck="false">' + esc(sharedJournal.notes.fri) + '</div>' +
          '</div>' +
          '<span class="jn-sign">L.</span>' +
          customStickers +
        '</div>'
      );
    }

    if (page.id === 'tue') {
      return (
        '<div class="jn-sheet jn-sheet-tue">' +
          '<div class="jn-tue-head">' +
            '<span class="jn-script-day">Tuesday</span>' +
            '<div class="jn-tue-date"><b>22</b><span>DECEMBER 周二</span></div>' +
          '</div>' +
          '<div class="jn-tue-pol jn-draggable">' +
            '<img draggable="false" alt="" src="' + photo1 + '">' +
          '</div>' +
          '<div class="jn-sticker jn-draggable" style="left:19%;top:43%;width:52px;transform:translate(-50%,-50%) rotate(-9deg)">' + STICKER_BANK[0].svg + '</div>' +
          '<div class="jn-sticker jn-draggable" style="left:82%;top:46%;width:46px;transform:translate(-50%,-50%) rotate(8deg)">' + STICKER_BANK[1].svg + '</div>' +
          '<div class="jn-sticker jn-draggable" style="left:16%;top:27%;width:40px;transform:translate(-50%,-50%) rotate(-6deg)">' + STICKER_BANK[5].svg + '</div>' +
          '<div class="jn-sticker jn-draggable" style="left:83%;top:62%;width:42px;transform:translate(-50%,-50%) rotate(-4deg)">' + STICKER_BANK[2].svg + '</div>' +
          '<div class="jn-tue-strips">' +
            '<div class="jn-strip-pink" style="align-self:flex-start" contenteditable="true" data-note="tue" spellcheck="false">' + esc(noteLines[0] || '') + '</div>' +
            '<div class="jn-strip-white" style="align-self:flex-end" contenteditable="true" data-note="tue" spellcheck="false">' + esc(noteLines[1] || '') + '</div>' +
            '<div class="jn-strip-white" style="align-self:center" contenteditable="true" data-note="tue" spellcheck="false">' + esc(noteLines[2] || '') + '</div>' +
          '</div>' +
          '<span class="jn-sign">L.</span>' +
          customStickers +
        '</div>'
      );
    }

    if (page.id === 'sun') {
      return (
        '<div class="jn-sheet jn-sheet-sun">' +
          '<div class="jn-sun-head">' +
            '<div class="jn-flaps"><i>1</i><i>2</i><b></b><i>2</i><i>0</i></div>' +
            '<span class="jn-sun-day">SUNDAY</span>' +
          '</div>' +
          '<div class="jn-sun-grid">' +
            '<div class="jn-sun-art jn-draggable"><img draggable="false" alt="" src="' + photo0 + '"></div>' +
            '<div class="jn-sun-quote jn-draggable"><span>Art is therapy</span><em>DEC · 20</em></div>' +
            '<div class="jn-sun-pol jn-draggable"><img draggable="false" alt="" src="' + photo2 + '"></div>' +
          '</div>' +
          '<div class="jn-sun-notes">' +
            '<div class="jn-diary-body" contenteditable="true" data-note="sun" spellcheck="false">' + esc(sharedJournal.notes.sun) + '</div>' +
            '<div class="jn-black-bar">那只杯子我洗好放回去了。</div>' +
          '</div>' +
          '<span class="jn-sign">L.</span>' +
          customStickers +
        '</div>'
      );
    }

    // Page 5: Sage-green hardcover with silver paperclip-attached Wednesday sheet!
    return (
      '<div class="jn-sheet jn-sheet-wed">' +
        '<div class="jn-clip" aria-hidden="true"></div>' +
        '<div class="jn-wed-card">' +
          '<div class="jn-wed-top"><span class="jn-wed-pink"></span><span class="jn-wed-navy"></span></div>' +
          '<div class="jn-wed-cols">' +
            '<div class="jn-wed-lined"><span>22:40</span><div class="jn-lines"></div><span class="jn-clair">CLAIR DE LUNE</span></div>' +
            '<div class="jn-wed-art"><img draggable="false" alt="" src="' + photo0 + '"></div>' +
          '</div>' +
          '<div class="jn-sticker jn-draggable" style="left:28%;top:55%;width:42px;transform:translate(-50%,-50%) rotate(-8deg)">' + STICKER_BANK[3].svg + '</div>' +
          '<div class="jn-wed-prompts" contenteditable="true" data-note="wed" spellcheck="false">' + esc(sharedJournal.notes.wed) + '</div>' +
        '</div>' +
        customStickers +
      '</div>'
    );
  }

  function mountJournal(container, options = {}) {
    const isFull = !!options.fullscreen;
    const imgPool = options.images || global.images || [];
    container.innerHTML = '';
    container.className = 'dy-stage dy-journal' + (isFull ? ' dy-full' : '') + (sharedJournal.darkBackdrop ? ' is-dark' : '');

    container.innerHTML =
      '<div class="jn-sunlight" aria-hidden="true"></div>' +
      '<div class="jn-pencil" aria-hidden="true"></div>' +
      '<div class="jn-viewport"></div>' +
      '<div class="jn-dock">' +
        '<button type="button" class="rg-pill jn-mode-btn"></button>' +
        '<button type="button" class="rg-pill jn-prev" aria-label="上一页">‹</button>' +
        '<button type="button" class="rg-pill jn-next" aria-label="下一页">›</button>' +
        '<button type="button" class="rg-pill jn-add-st">+ 贴贴纸</button>' +
        '<button type="button" class="rg-pill jn-bg-btn"></button>' +
      '</div>';

    const vp = container.querySelector('.jn-viewport');
    const modeBtn = container.querySelector('.jn-mode-btn');
    const prevBtn = container.querySelector('.jn-prev');
    const nextBtn = container.querySelector('.jn-next');
    const addStBtn = container.querySelector('.jn-add-st');
    const bgBtn = container.querySelector('.jn-bg-btn');

    let flipDir = '';

    function renderView() {
      container.classList.toggle('is-dark', sharedJournal.darkBackdrop);
      modeBtn.textContent = sharedJournal.view === 'desk' ? '翻开手帐' : '书桌堆叠';
      bgBtn.textContent = sharedJournal.darkBackdrop ? '日光桌' : '暗棚';
      prevBtn.hidden = sharedJournal.view === 'desk';
      nextBtn.hidden = sharedJournal.view === 'desk';
      addStBtn.hidden = sharedJournal.view === 'desk';

      if (sharedJournal.view === 'desk') {
        vp.innerHTML =
          '<div class="jn-desk-stack">' +
            NOTEBOOKS.map(nb =>
              '<button type="button" class="jn-nb ' + nb.cls + '" data-open-page="' + nb.pageIdx + '">' +
                '<span class="jn-nb-elastic"></span>' +
                '<span class="jn-nb-ribbon"></span>' +
                (nb.id === 'heima' ? '<span class="jn-nb-heima-title">Heima</span><span class="jn-nb-check"></span>' : '') +
                (nb.id === 'blush' ? '<span class="jn-nb-stitch">✿ ♥ ✿</span>' : '') +
                (nb.id === 'lace' ? '<span class="jn-nb-doily"><i></i></span>' : '') +
                (nb.id === 'sage' ? '<span class="jn-nb-clip"></span><span class="jn-nb-mini-sheet"></span>' : '') +
                '<span class="jn-nb-label">' + nb.name + '</span>' +
              '</button>'
            ).join('') +
          '</div>';
        return;
      }

      const page = PAGES[sharedJournal.pageIdx];
      const flipCls = flipDir ? ' flip-' + flipDir : '';
      flipDir = '';

      vp.innerHTML =
        '<div class="jn-book-wrap">' +
          '<div class="jn-book' + (page.id === 'wed' ? ' is-sage-cover' : '') + '">' +
            '<div class="jn-spine-edge"></div>' +
            '<div class="jn-page-stage' + flipCls + '">' +
              renderPageMarkup(page, imgPool) +
            '</div>' +
            '<div class="jn-tabs">' +
              PAGES.map((pg, idx) =>
                '<button type="button" class="jn-tab' + (idx === sharedJournal.pageIdx ? ' on' : '') + '" data-goto="' + idx + '" style="background:' + pg.tabColor + '" title="' + pg.title + '">' + pg.tabLabel + '</button>'
              ).join('') +
            '</div>' +
            '<div class="jn-ribbons" aria-hidden="true"><i class="r1"></i><i class="r2"></i></div>' +
          '</div>' +
        '</div>';

      bindPageInteractions();
    }

    function bindPageInteractions() {
      // Inline diary editing persistence
      vp.querySelectorAll('[contenteditable="true"]').forEach(el => {
        el.addEventListener('pointerdown', e => e.stopPropagation());
        el.addEventListener('click', e => e.stopPropagation());
        el.addEventListener('input', () => {
          const id = el.dataset.note;
          if (!id) return;
          const all = [...vp.querySelectorAll('[data-note="' + id + '"]')];
          sharedJournal.notes[id] = all.map(n => n.innerText.trim()).join('\n');
          sharedJournal.save();
        });
      });

      // Drag any sticker/card around on the journal page
      const sheet = vp.querySelector('.jn-sheet');
      if (!sheet) return;
      sheet.querySelectorAll('.jn-draggable').forEach(el => {
        let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
        el.addEventListener('pointerdown', e => {
          if (e.target.isContentEditable) return;
          e.stopPropagation();
          dragging = true;
          el.setPointerCapture(e.pointerId);
          sx = e.clientX; sy = e.clientY;
          const sr = sheet.getBoundingClientRect();
          const er = el.getBoundingClientRect();
          ox = ((er.left + er.width / 2 - sr.left) / sr.width) * 100;
          oy = ((er.top + er.height / 2 - sr.top) / sr.height) * 100;
          el.style.zIndex = '20';
          el.style.left = ox + '%';
          el.style.top = oy + '%';
          el.style.right = 'auto';
          el.style.bottom = 'auto';
          el.style.position = 'absolute';
          el.style.transform = 'translate(-50%,-50%) scale(1.06)';
        });
        el.addEventListener('pointermove', e => {
          if (!dragging) return;
          const sr = sheet.getBoundingClientRect();
          const nx = Math.max(8, Math.min(92, ox + ((e.clientX - sx) / sr.width) * 100));
          const ny = Math.max(8, Math.min(92, oy + ((e.clientY - sy) / sr.height) * 100));
          el.style.left = nx + '%';
          el.style.top = ny + '%';
        });
        const end = () => {
          if (!dragging) return;
          dragging = false;
          el.style.zIndex = '';
          el.style.transform = 'translate(-50%,-50%)';
          playStickerPop();
        };
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', end);
      });

      // Subtle 3D tilt on the sage-green hardcover page
      const book = vp.querySelector('.jn-book');
      if (book) {
        book.addEventListener('pointermove', e => {
          const r = book.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
          const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
          book.style.transform = 'rotateX(' + (-ny * 4.5).toFixed(2) + 'deg) rotateY(' + (nx * 5.5).toFixed(2) + 'deg)';
        });
        book.addEventListener('pointerleave', () => { book.style.transform = ''; });
      }
    }

    vp.addEventListener('click', e => {
      e.stopPropagation();
      const nb = e.target.closest('[data-open-page]');
      if (nb) {
        sharedJournal.pageIdx = Number(nb.dataset.openPage);
        sharedJournal.view = 'book';
        flipDir = 'next';
        playPaperFlip();
        renderView();
        return;
      }
      const tb = e.target.closest('[data-goto]');
      if (tb) {
        const nextIdx = Number(tb.dataset.goto);
        if (nextIdx !== sharedJournal.pageIdx) {
          flipDir = nextIdx > sharedJournal.pageIdx ? 'next' : 'prev';
          sharedJournal.pageIdx = nextIdx;
          playPaperFlip();
          renderView();
        }
      }
    });

    container.querySelector('.jn-dock').addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b === modeBtn) {
        sharedJournal.view = sharedJournal.view === 'desk' ? 'book' : 'desk';
        playPaperFlip();
        renderView();
      } else if (b === prevBtn) {
        flipDir = 'prev';
        sharedJournal.pageIdx = (sharedJournal.pageIdx + PAGES.length - 1) % PAGES.length;
        playPaperFlip();
        renderView();
      } else if (b === nextBtn) {
        flipDir = 'next';
        sharedJournal.pageIdx = (sharedJournal.pageIdx + 1) % PAGES.length;
        playPaperFlip();
        renderView();
      } else if (b === addStBtn) {
        const page = PAGES[sharedJournal.pageIdx];
        const pick = STICKER_BANK[Math.floor(Math.random() * STICKER_BANK.length)];
        sharedJournal.userStickers[page.id].push({
          svg: pick.svg,
          x: 20 + Math.random() * 60,
          y: 22 + Math.random() * 52,
          rot: Math.round((Math.random() - 0.5) * 24)
        });
        playStickerPop();
        renderView();
      } else if (b === bgBtn) {
        sharedJournal.darkBackdrop = !sharedJournal.darkBackdrop;
        renderView();
      }
    });

    renderView();
    return { destroy() {} };
  }

  global.mountJournal = mountJournal;
})(window);
