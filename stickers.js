/* Sticker wall: every brand Sarah worked with as a die-cut holographic sticker on a glass board.
   Stickers slap on when the board scrolls into view; drag one to peel it around, click it to open the project.
   Self-contained: remove this file, stickers.css and the #stickers section in index.html to take it out. */
(() => {
  const host = document.getElementById('stickers'); if (!host || !window.App) return;
  const board = host.querySelector('.board'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SHAPES = ['pill', 'round', 'burst', 'tag', 'pill', 'arch', 'round', 'pill', 'burst', 'tag'];
  const FONTS = [['900', 0], ['800', -8], ['700', 0], ['900', -12], ['600', 0]];
  let shown = false, sig = '', top = 10;
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647; // same layout every visit
  const hex = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#8b3dff';
  const lum = c => { const n = parseInt(c.slice(1), 16), f = v => (v /= 255) <= .04 ? v / 12.9 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255) };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const list = () => { const seen = new Set(); return (App.projects?.() || []).filter(p => { const k = (p.title || '').trim().toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true }) };

  function build() {
    const L = list(), s = L.map(p => p.id + p.title + p.color).join('|'); if (s === sig) return; sig = s;
    const r = rnd(9871);
    board.innerHTML = L.map((p, i) => {
      const c = hex(p.color), shape = SHAPES[i % SHAPES.length], [w, sk] = FONTS[(i * 7) % FONTS.length], ink = lum(c) > .45 ? '#140a24' : '#fff';
      const words = p.title.trim(), size = words.length > 16 ? .78 : words.length > 10 ? .92 : 1.08;
      return `<button class="stk ${shape}" data-id="${esc(p.id)}" style="--c:${c};--ink:${ink};--fs:${(size * (0.85 + r() * .4)).toFixed(2)};--w:${w};--sk:${sk}deg" aria-label="Open ${esc(words)}"><span class="cut"><span class="face"><b>${esc(words)}</b>${r() > .55 && p.cat ? `<i>${esc(p.cat)}</i>` : ''}</span></span></button>`;
    }).join('');
    place(); if (shown || calm) board.classList.add('in');
  }
  /* scatter the stickers over the board, letting them overlap a little like a real sticker wall */
  function place() {
    const B = board.clientWidth || 800, k = [...board.children], r = rnd(4243), boxes = [];
    k.forEach(e => { e.style.left = '0px'; e.style.top = '0px' });
    const sz = k.map(e => [e.offsetWidth, e.offsetHeight]), area = sz.reduce((a, [w, h]) => a + w * h, 0);
    const tight = B < 640 ? .22 : .12; let H = Math.max(300, area * (B < 640 ? 1.05 : 1.2) / B);
    k.forEach((e, i) => {
      const [w, h] = sz[i]; let best = null, bs = 1e9;
      for (let g = 0; g < 8 && bs > tight; g++) {
        for (let t = 0; t < 140; t++) {
          const x = 8 + r() * Math.max(1, B - w - 16), y = 8 + r() * Math.max(1, H - h - 16);
          let o = 0; for (const b of boxes) { const ox = Math.max(0, Math.min(x + w, b.x + b.w) - Math.max(x, b.x)), oy = Math.max(0, Math.min(y + h, b.y + b.h) - Math.max(y, b.y)); o += ox * oy }
          const sc = o / (w * h); if (sc < bs) { bs = sc; best = { x, y } } if (!o) break;
        }
        if (bs > tight) H *= 1.08; // a bit more room instead of hiding stickers under each other
      }
      boxes.push({ ...best, w, h }); e.style.left = best.x.toFixed(0) + 'px'; e.style.top = best.y.toFixed(0) + 'px';
      e.style.setProperty('--r', ((r() - .5) * 26).toFixed(1) + 'deg'); e.style.setProperty('--d', (i * 55) + 'ms');
    });
    board.style.height = Math.ceil(Math.max(...boxes.map(b => b.y + b.h)) + 14) + 'px';
  }

  /* peel and move, or click to open */
  let drag = null;
  board.addEventListener('pointerdown', e => {
    const s = e.target.closest('.stk'); if (!s || e.button > 0) return; e.preventDefault();
    drag = { s, x: e.clientX, y: e.clientY, l: parseFloat(s.style.left), t: parseFloat(s.style.top), moved: false };
    s.style.zIndex = ++top; s.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove', e => {
    if (!drag) { const s = e.target.closest('.stk'); if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(0) + '%'); s.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(0) + '%') } return }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) { drag.moved = true; drag.s.classList.add('peel') }
    const B = board.getBoundingClientRect(), w = drag.s.offsetWidth, h = drag.s.offsetHeight;
    drag.s.style.left = Math.max(-w * .3, Math.min(B.width - w * .7, drag.l + dx)) + 'px'; drag.s.style.top = Math.max(-h * .3, Math.min(B.height - h * .7, drag.t + dy)) + 'px';
  });
  const end = () => { if (!drag) return; const { s, moved } = drag; drag = null; s.classList.remove('peel');
    if (moved) { s.style.setProperty('--r', ((Math.random() - .5) * 22).toFixed(1) + 'deg'); return } App.openProject(s.dataset.id) };
  board.addEventListener('pointerup', end); board.addEventListener('pointercancel', () => { if (drag) { drag.s.classList.remove('peel'); drag = null } });
  board.addEventListener('keydown', e => { const s = e.target.closest('.stk'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); App.openProject(s.dataset.id) } });
  board.addEventListener('click', e => { if (e.detail === 0) return; e.preventDefault() }); // pointer handles real clicks; keyboard uses keydown

  new IntersectionObserver((x, o) => { if (!x[0].isIntersecting) return; o.disconnect(); shown = true; board.classList.add('in');
    setTimeout(() => App.talk?.('Every sticker is a brand Sarah worked with. Peel one off!', 3800, true), 900) }, { threshold: .25 }).observe(board);
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { sig = ''; build() }, 200) });
  const r0 = App.render; App.render = (...a) => { const v = r0.apply(App, a); try { build() } catch { } return v };
  (document.fonts?.ready || Promise.resolve()).then(build); build();
})();
