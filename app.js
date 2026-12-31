{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = { 'linkedin.com': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.410v1.56h.05c.48-.9 1.64-1.850 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.770 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>', 'behance.net': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.94 4.08c.66 0 1.29.06 1.93.2.53.13 1.04.34 1.49.64.42.3.75.71.96 1.18.24.58.36 1.2.34 1.83a3.5 3.5 0 0 1-.51 1.96c-.37.56-.89 1-1.5 1.29.87.24 1.56.75 2.03 1.44.46.75.7 1.61.67 2.49 0 .7-.13 1.4-.42 2.03a3.9 3.9 0 0 1-1.17 1.42c-.5.37-1.07.64-1.68.8-.63.18-1.28.26-1.93.26H0V4.08h6.94zm-.23 12.9c.31 0 .62-.03.92-.1.27-.06.53-.17.76-.33.23-.16.41-.37.54-.62.14-.32.2-.66.19-1.010a2.08 2.08 0 0 0-.64-1.71 2.62 2.62 0 0 0-1.7-.5H3.24v4.27h3.47zm-.18-6.6c.51.02 1.02-.13 1.42-.44.4-.35.61-.88.56-1.41 0-.31-.05-.62-.18-.89a1.3 1.3 0 0 0-.5-.53 1.85 1.850 0 0 0-.7-.28 4 4 0 0 0-.84-.07H3.24v3.63h3.29zm10.44 6.55c.51.47 1.21.71 1.9.68.55.01 1.08-.15 1.53-.48.36-.23.64-.58.78-.99h2.59a5.1 5.1 0 0 1-1.9 2.9 5.3 5.3 0 0 1-3.09.88 5.84 5.84 0 0 1-2.29-.43 4.87 4.87 0 0 1-1.72-1.21 5.66 5.66 0 0 1-1.08-1.88 7.06 7.06 0 0 1-.38-2.39c0-.8.13-1.6.4-2.35a5.31 5.31 0 0 1 5.080-3.6c.83-.02 1.65.17 2.38.56.66.36 1.23.87 1.67 1.49.44.64.76 1.37.94 2.13.2.82.27 1.67.21 2.51h-7.7c-.06.79.18 1.57.69 2.19zm3.38-5.92a2.13 2.13 0 0 0-1.65-.62c-.4-.01-.8.08-1.16.26-.29.16-.54.37-.74.62-.18.24-.31.5-.4.79-.07.24-.12.49-.13.74h4.77a3.24 3.24 0 0 0-.69-1.79zM21.62 5.12h-5.98v1.53h5.98V5.12z"/></svg>' };
const url = u => window.Host?.preview?.get(u) || (/^(\/_blob\/|i\/|sound\/|uploads\/[\w-]+\.\w+$|https:\/\/|data:image\/)/.test(u || '') ? u : '');
const hex = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#8b3dff';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover)').matches;
gsap.registerPlugin(ScrollTrigger);

/* ---------- content ---------- */
const D = window.SITE, App = window.App = { D, $, $$, esc, url, hex, filter: 'All', all: false, editing: false };
$$('[data-t]').forEach(e => e.dataset.base = e.textContent);
App.projects = () => D.projects.filter(p => !p.hidden && p.cover).sort((a, b) => a.order - b.order);
const sig = () => { const { viewBox, d } = D.signature; return `<svg viewBox="${esc(viewBox)}" role="img" aria-label="Sarah Kirah signature"><path fill="currentColor" d="${esc(d)}"/></svg>` };

App.render = () => {
  const S = D.settings, st = document.documentElement.style;
  st.setProperty('--p', hex(S.purple));
  $$('[data-t]').forEach(e => { if (document.activeElement !== e) e.textContent = D.texts[e.dataset.t] || e.dataset.base });
  $$('.logo').forEach(e => e.innerHTML = url(S.logo) ? `<img src="${esc(url(S.logo))}" alt="Sarah Kirah">` : sig());
  const li = (id, a, f) => $(id).innerHTML = (a || []).map(f).join(''), L = (k, i, f) => `data-l="${k}.${i}.${f}"`;
  const A = D.lists;
  li('#stats', A.stats, (x, i) => `<li class="glass"><b data-n="${esc(x.n)}" ${L('stats', i, 'n')}>${esc(x.n)}</b><span ${L('stats', i, 't')}>${esc(x.t)}</span></li>`);
  li('#svc', A.services, (x, i) => `<li><h3 ${L('services', i, 't')}>${esc(x.t)}</h3><p ${L('services', i, 'd')}>${esc(x.d)}</p></li>`);
  li('#tools', A.tools, (x, i) => `<li class="glass" ${L('tools', i, 't')}>${esc(x.t)}</li>`);
  li('#steps', A.process, (x, i) => `<li><h3 ${L('process', i, 't')}>${esc(x.t)}</h3><p ${L('process', i, 'd')}>${esc(x.d)}</p></li>`);
  $('#road').innerHTML = '<svg aria-hidden="true"><path class="bg"/><path class="fg"/></svg>' + (A.jobs || []).map((x, i) => `<article><h3 ${L('jobs', i, 't')}>${esc(x.t)}</h3><p class="c" ${L('jobs', i, 'c')}>${esc(x.c)}</p><time ${L('jobs', i, 'w')}>${esc(x.w)}</time><p ${L('jobs', i, 'd')}>${esc(x.d)}</p></article>`).join('');
  li('#quotes', A.testimonials, (x, i) => `<li class="glass"><p ${L('testimonials', i, 'd')}>${esc(x.d)}</p><b ${L('testimonials', i, 't')}>${esc(x.t)}</b></li>`); $('#testimonials').hidden = !(A.testimonials || []).length;
  arenaSync(); grid(); road();
  const wa = String(S.phone || '').replace(/\D/g, ''); $('#wa').href = 'https://wa.me/' + wa; $('#wa').hidden = !wa;
  $('#mail').textContent = S.email; $('#mail').href = 'mailto:' + S.email; $('#tel').textContent = S.phone; $('#tel').href = 'tel:+' + wa;
  $('#cv').hidden = !url(S.cv); $('#cv').href = url(S.cv) || '#contact'; $('#cv').target = '_blank';
  $('#socials').innerHTML = (A.socials || []).filter(x => /^https:\/\//.test(x.d)).map(x => `<a class="btn glass soc" href="${esc(x.d)}" target="_blank" rel="noopener">${ICON[Object.keys(ICON).find(k => x.d.includes(k))] || ''}<span>${esc(x.t)}</span></a>`).join('');
  App.afterRender?.(); Sound.refresh(); ScrollTrigger.refresh();
};

/* ---------- work ---------- */
function grid() {
  const ps = App.projects(), cats = ['All', ...new Set(ps.map(p => p.cat).filter(Boolean))]; if (!cats.includes(App.filter)) App.filter = 'All';
  $('#filters').innerHTML = cats.map(c => `<button aria-pressed="${c === App.filter}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  const f = ps.filter(p => App.filter === 'All' || p.cat === App.filter), show = App.all || App.filter !== 'All' ? f : f.slice(0, 12);
  /* covers: square ones stay square, every other shape is shown as a 4:5 crop so the rows line up */
  const cardR = c => { const q = (c.w / c.h) || 1; return Math.abs(q - 1) < .06 ? 1 : .8 };
  $('#grid').innerHTML = show.map(p => `<a class="card" href="#p-${esc(p.id)}" data-id="${esc(p.id)}" style="--r:${cardR(p.cover)}"><span class="pic"><img src="${esc(url(p.cover.src))}" alt="" loading="lazy" width="${+p.cover.w || 1}" height="${+p.cover.h || 1}"><span class="sel"></span></span><strong data-p="title">${esc(p.title)}</strong><small data-p="sub">${esc(p.sub || p.cat)}</small></a>`).join('') || '<p>No projects here yet.</p>';
  $('#more').hidden = f.length <= show.length; $('#more').textContent = `Show all ${f.length} projects`;
}
$('#filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; App.filter = b.dataset.c; grid(); drop(); ScrollTrigger.refresh() };
$('#more').onclick = () => { App.all = true; grid(); drop(12); ScrollTrigger.refresh() };
const drop = (from = 0) => calm || gsap.fromTo($$('#grid .card').slice(from), { y: 90, rotate: i => i % 2 ? 5 : -5 }, { y: 0, rotate: 0, duration: .8, stagger: .035, ease: 'elastic.out(1,.65)', clearProps: 'transform' });
$('#grid').addEventListener('click', e => { const c = e.target.closest('.card'); if (!c || e.ctrlKey || e.metaKey) return; e.preventDefault(); if (!App.editing) openProject(c.dataset.id, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2) });
if (fine) {
  $('#grid').addEventListener('pointermove', e => { const c = e.target.closest('.card'); if (!c) return; const r = $('.pic', c).getBoundingClientRect(), p = $('.pic', c).style; p.setProperty('--ry', clamp((e.clientX - r.left) / r.width - .5, -.5, .5) * 14 + 'deg'); p.setProperty('--rx', clamp(.5 - (e.clientY - r.top) / r.height, -.5, .5) * 14 + 'deg') });
  $('#grid').addEventListener('pointerover', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) Kirah.wear(D.projects.find(p => p.id === c.dataset.id)?.outfit) });
  $('#grid').addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { $('.pic', c).removeAttribute('style'); if (!viewing) Kirah.wear('none') } });
}

/* ---------- project viewer: designs slide in from the right ---------- */
const view = $('#view'), track = $('#track'); let viewing = null, back = null, cur = 0;
function openProject(id, x = innerWidth / 2, y = innerHeight / 2) {
  const ps = App.projects(), p = ps.find(q => q.id === id); if (!p) return; const nx = ps[(ps.indexOf(p) + 1) % ps.length];
  if (!viewing) { back = document.activeElement; view.style.setProperty('--cx', x + 'px'); view.style.setProperty('--cy', y + 'px') }
  viewing = p; $('header strong', view).textContent = p.title;
  const sec = [['', p.about], ['The challenge', p.challenge], ['The concept', p.concept]].filter(s => s[1]);
  view.style.setProperty('--c', hex(p.color)); const n0 = parseInt(hex(p.color).slice(1), 16); Fog.tint = [(n0 >> 16) / 255 * .8 + .1, (n0 >> 8 & 255) / 255 * .8, (n0 & 255) / 255 * .8 + .15];
  track.innerHTML = `<section class="intro glass"><h2>${esc(p.title)}</h2><p>${esc(p.sub || p.cat)}</p>${sec.map(s => (s[0] ? `<h3>${s[0]}</h3>` : '') + `<p>${esc(s[1])}</p>`).join('')}<p>${(p.images || []).length} designs. Scroll to see them.</p></section>` +
    (p.images || []).map((m, i) => `<figure style="--r:${(m.w / m.h) || 1};--w:${+m.w || 800}"><img ${i < 3 ? 'src' : 'data-src'}="${esc(url(m.src))}" decoding="async" alt="${esc(p.title)}, design ${i + 1}"></figure>`).join('') +
    (nx && nx !== p ? `<button class="next" data-id="${esc(nx.id)}"><span>Next project</span><img src="${esc(url(nx.cover.src))}" alt=""><b>${esc(nx.title)}</b></button>` : '');
  pos = aim = 0; cur = 0; sized = ''; void view.offsetWidth; view.classList.add('on'); document.documentElement.style.overflow = 'hidden'; $('main').inert = $('nav').inert = true;
  Kirah.wear(p.outfit); Kirah.spin(); Kirah.setMood('happy', 1500); if (location.hash !== '#p-' + p.id) location.hash = 'p-' + p.id; track.focus({ preventScroll: true }); Kirah.busy = true; App.afterOpen?.(p); slideFx();
  clearTimeout(openProject.t); openProject.t = setTimeout(() => { if (viewing) Fog.paused = Arena.paused = true }, 800); // nothing behind the viewer needs drawing
}
function closeProject() { if (!viewing) return; viewing = null; clearTimeout(openProject.t); Fog.paused = Arena.paused = false; Kirah.busy = false; Fog.tint = [.5, .16, 1]; view.classList.remove('on'); document.documentElement.style.overflow = ''; $('main').inert = $('nav').inert = false; Kirah.wear('none'); Kirah.spin(); if (/^#p-/.test(location.hash)) history.replaceState(null, '', '#work'); back?.focus?.({ preventScroll: true }) }
App.viewing = () => viewing; App.slide = () => cur; App.openProject = openProject; App.closeProject = closeProject;
/* the designs sit in a 3D stack: the current one in front, the next ones fanned out behind it.
   Mouse wheel, trackpad, touch swipe, drag, arrow keys and clicks all move through the stack. */
let pos = 0, aim = 0, loop = 0, idle = 0;
const cards = () => [...track.children], last = () => Math.max(0, track.children.length - 1);
let sized = '';
function sizeCards(W, H, small) { // exact pixel sizes, so every browser lays the stack out the same way
  const key = W + 'x' + H + 'x' + track.children.length; if (sized === key) return; sized = key;
  const maxW = small ? W * .74 : Math.min(W * .5, H * .9), maxH = H - 24;
  cards().forEach(e => {
    if (e.tagName === 'FIGURE') { const r = parseFloat(e.style.getPropertyValue('--r')) || 1, nat = parseFloat(e.style.getPropertyValue('--w')) || 1600; const w = Math.min(maxW, maxH * r, nat * 1.7); e.style.width = w.toFixed(1) + 'px'; e.style.height = (w / r).toFixed(1) + 'px'; e._w = w; e._h = w / r }
    else { e.style.width = Math.min(small ? W * .82 : 560, W * .82).toFixed(1) + 'px'; e.style.height = ''; e._w = e.offsetWidth; e._h = e.offsetHeight }
  });
}
function slideFx() {
  const k = cards(), W = track.clientWidth, H = track.clientHeight, small = W < 700, R = Math.min(H * .72, W * (small ? .78 : .5)); sizeCards(W, H, small);
  const x0 = small ? -W * .05 : -W * .1, step = R * (small ? .2 : .3);
  k.forEach((e, i) => {
    const d = i - pos, a = Math.abs(d), sg = Math.sign(d), far = a > (d > 0 ? 4.6 : 1.3);
    e.style.visibility = far ? 'hidden' : ''; if (a < 6) { const im = e.tagName === 'FIGURE' && e.querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; delete im.dataset.src } } if (far) return; // images load only as they come near the front
    const x = d >= 0 ? x0 + step * (Math.min(a, 1) * 1.15 + Math.max(0, a - 1) * .78) : x0 - step * (Math.min(a, 1) * 1.4 + Math.max(0, a - 1) * .6);
    const sc = Math.pow(d >= 0 ? .86 : .9, a);
    e.style.transform = `translate(${(W / 2 + x - e._w / 2).toFixed(1)}px,${(H / 2 - Math.min(a, 1) * 10 - e._h / 2).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    e.style.zIndex = (d < 0 ? 500 : 1000) - Math.round(a * 100); e.style.filter = a < .02 ? '' : `brightness(${Math.max(d < 0 ? .2 : .28, 1 - a * (d < 0 ? .5 : .26)).toFixed(3)})`;
    e.style.opacity = d < 0 ? Math.max(0, 1 - a * (small || e.classList.contains('intro') ? 1.25 : .8)).toFixed(3) : '1'; e.classList.toggle('front', a < .5);
  });
  cur = clamp(Math.round(pos), 0, last()); $('progress', view).value = pos / Math.max(1, last()); const n = viewing?.images?.length || 0; $('output', view).textContent = cur && cur <= n ? `${cur} of ${n}` : '';
}
function tick() { const d = aim - pos; pos = Math.abs(d) < .0015 || calm ? aim : pos + d * .13; slideFx(); loop = pos !== aim ? requestAnimationFrame(tick) : 0 }
const move = v => { aim = clamp(v, 0, last()); loop ||= requestAnimationFrame(tick) }, settle = dir => { clearTimeout(idle); idle = setTimeout(() => move(dir > 0 ? Math.ceil(aim - .12) : Math.floor(aim + .12)), 130) };
const go = (i, now) => { move(Math.round(i)); if (now) { pos = aim; slideFx() } }; App.go = go;
track.addEventListener('wheel', e => { const it = e.target.closest('.intro'); if (it && Math.abs(e.deltaY) > Math.abs(e.deltaX) && it.scrollHeight > it.clientHeight + 2 && (e.deltaY > 0 ? it.scrollTop + it.clientHeight < it.scrollHeight - 2 : it.scrollTop > 0)) return; e.preventDefault(); const px = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 40 : 1); move(aim + clamp(px, -160, 160) / 330); settle(px) }, { passive: false });
let drag = null;
track.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('button:not(.next),a,input')) return; drag = { x: e.clientX, y: e.clientY, a: aim, t: performance.now(), v: 0, lx: e.clientX, ly: e.clientY, moved: false, id: e.pointerId, axis: '' } });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.axis && Math.hypot(dx, dy) > 8) { drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; drag.moved = true; try { track.setPointerCapture(e.pointerId) } catch { } }
  if (!drag.axis) return; const u = drag.axis === 'x' ? dx : dy, R = Math.min(track.clientHeight * .72, track.clientWidth * .6), t = performance.now(), dl = drag.axis === 'x' ? e.clientX - drag.lx : e.clientY - drag.ly;
  drag.v = drag.v * .6 + (-dl / R) / Math.max(1, t - drag.t) * 1000 * .4; drag.t = t; drag.lx = e.clientX; drag.ly = e.clientY; aim = clamp(drag.a - u / (R * .62), -.3, last() + .3); loop ||= requestAnimationFrame(tick) });
const up = e => { if (!drag || (e && e.pointerId !== drag.id)) return; const d = drag; drag = null; if (!d.moved) return; track.dataset.dragged = 1; setTimeout(() => delete track.dataset.dragged, 0); move(Math.round(aim + clamp(d.v * .22, -2.5, 2.5))) };
addEventListener('pointerup', up); addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) { drag = null; move(Math.round(aim)) } });
track.addEventListener('click', e => { if (track.dataset.dragged) return; const n = e.target.closest('.next'); if (n) return openProject(n.dataset.id); const f = e.target.closest('#track>*'); if (f && !f.classList.contains('front')) go(cards().indexOf(f)) });
$$('.ar', view).forEach(b => b.onclick = () => go(cur + +b.dataset.d)); $('.x', view).onclick = closeProject;
addEventListener('keydown', e => { if (!viewing || e.target.closest?.('#panel')) return; if (e.key === 'Escape') closeProject(); if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1) }
  if (e.key === 'Tab') { const f = $$('button', view), a = document.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus() } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus() } } });
const route = () => { const m = /^#p-([\w-]+)$/.exec(location.hash); if (m) { if (viewing?.id !== m[1]) openProject(m[1]) } else closeProject() };
addEventListener('hashchange', route); addEventListener('resize', () => { viewing && slideFx(); road() });

/* ---------- hero letters ---------- */
$$('#top h1 .w').forEach(w => w.innerHTML = [...w.textContent].map(c => `<i>${c}</i>`).join(''));
const letters = $$('#top h1 i').map(e => ({ e, w: 560, y: 1, pull: 0 })); let lx = -9999, ly = -9999, held = null, hy = 0;
addEventListener('pointermove', e => { lx = e.clientX; ly = e.clientY; if (held) held.pull = clamp((hy - e.clientY) / held.h, -.45, 1.1) }, { passive: true });
$('#top h1').addEventListener('pointerdown', e => { const i = e.target.closest('i'); if (!i || e.pointerType === 'touch') { if (i) { const l = letters.find(q => q.e === i); gsap.fromTo(l, { pull: .5 }, { pull: 0, duration: 1.4, ease: 'elastic.out(1.3,.25)' }) } return } held = letters.find(l => l.e === i); held.h = i.offsetHeight; hy = e.clientY; gsap.killTweensOf(held); Kirah.setMood('wow', 900) });
addEventListener('pointerup', () => { if (held) { gsap.to(held, { pull: 0, duration: 1.6, ease: 'elastic.out(1.4,.22)' }); Kirah.setMood('happy', 1200) } held = null });
function letterTick() {
  if (scrollY < innerHeight) { const r = letters.map(l => l.e.getBoundingClientRect()); letters.forEach((l, i) => { const b = r[i], d = Math.hypot(lx - b.left - b.width / 2, (ly - b.top - b.height / 2) * .8), q = Math.max(0, 1 - d / (b.height * 1.35)); l.w += (600 + q * 300 - l.w) * .14; l.e.style.fontVariationSettings = `"wght" ${l.w.toFixed(0)}`; l.e.style.transform = `scale(${(1 - l.pull * .12).toFixed(3)},${(1 + l.pull + q * .06).toFixed(3)})` }) }
  requestAnimationFrame(letterTick);
}
if (!calm) requestAnimationFrame(letterTick);
addEventListener('pointermove', e => { const g = e.target.closest?.('.glass'); if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); g.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%') } }, { passive: true });

/* ---------- experience road ---------- */
let roadLen = 0, roadP = 0;
function road() {
  const R = $('#road'), svg = $('svg', R); if (!svg) return; const as = $$('article', R), W = R.clientWidth, small = innerWidth <= 760; if (!as.length || !W) return;
  const pt = as.map((a, i) => small ? [26 + (i % 2 ? 14 : -14), a.offsetTop + 20] : [i % 2 ? a.offsetLeft - 52 : a.offsetLeft + a.offsetWidth + 52, a.offsetTop + a.offsetHeight / 2]);
  pt.push([small ? 26 : W / 2, R.clientHeight + 30]); let p = [small ? 26 : W / 2, -30], d = `M${p[0]} ${p[1]}`; const seg = [];
  for (const q of pt) { const my = (p[1] + q[1]) / 2; d += ` C${p[0]} ${my} ${q[0]} ${my} ${q[0]} ${q[1]}`; seg.push([p, [p[0], my], [q[0], my], q]); p = q }
  $$('path', svg).forEach(e => e.setAttribute('d', d)); roadLen = $('.fg', svg).getTotalLength(); $('.fg', svg).style.strokeDasharray = roadLen; Kirah.road(seg); roadDraw();
}
function roadDraw() { const f = $('#road .fg'); if (!f) return; const r = $('#road').getBoundingClientRect(); roadP = calm ? 1 : clamp((innerHeight * .62 - r.top) / (r.height + 60), 0, 1); f.style.strokeDashoffset = roadLen * (1 - roadP) }
Kirah.roadAt = () => { const r = $('#road').getBoundingClientRect(); return r.bottom < -80 || r.top > innerHeight + 80 ? null : { x: r.left, y: r.top, p: roadP } };
addEventListener('scroll', roadDraw, { passive: true });

/* ---------- industries: glass blocks in a glass box ---------- */
const arena = $('#arena'); let arenaSeen = false;
function arenaSync() { const n = (D.lists.industries || []).map(x => x.t).filter(Boolean); $('#words').innerHTML = (D.lists.industries || []).map((x, i) => `<li class="glass" data-l="industries.${i}.t">${esc(x.t)}</li>`).join(''); if (Arena.on) Arena.set(n) }
if (calm) arena.classList.add('flat'); else new IntersectionObserver((x, o) => { if (!x[0].isIntersecting || arenaSeen) return; arenaSeen = true; o.disconnect(); document.fonts.load('600 20px Unbounded').finally(() => { if (Arena.start(arena, (D.lists.industries || []).map(q => q.t).filter(Boolean), () => { Kirah.setMood('wow', 900); if (!said.has('throw')) { said.add('throw'); talk(pick('throw'), 3000) } })) arena.classList.add('live'); else arena.classList.add('flat') }) }, { threshold: .3 }).observe(arena);

/* ---------- Kirah ---------- */
const slots = $$('.slot'), say = $('#say'); let spot = '', sayT = 0, typer = 0, lastTalk = -9e9; const said = new Set();
/* Kirah talks: a glass speech bubble that types itself out, with a little robot voice and blinking eyes.
   Lines come from the admin panel (What Kirah says); these are used when a group has none. */
const KL = { project: ['Ooh, {name}. Good pick.', '{name}? Open it, I’ll dress up.', 'Click it. {name} looks better big.'], idle: ['Still there?', 'Psst… the projects don’t bite.', 'I’m counting pixels. 1… 2… 3…'], poke: ['That tickles.', 'Careful, I’m glass.', 'Yes? I’m listening.', 'Hi again!'], throw: ['Wheee! Throw another one.', 'Gently! Okay, not gently.'] };
const pick = g => { const l = (D.lists.lines || []).filter(q => q.s === g && q.t).map(q => q.t), a = l.length ? l : KL[g] || []; return a.length ? a[Math.random() * a.length | 0] : '' };
function talk(t, ms = 3800, soft) {
  const now = performance.now(); if (!t || !Kirah.ready || (soft && now - lastTalk < 7000)) return; lastTalk = now; clearTimeout(sayT); clearInterval(typer);
  const ch = [...t]; say.innerHTML = '<b></b><i></i>'; const [b, r] = say.children; r.textContent = t; say.classList.remove('on'); void say.offsetWidth; say.classList.add('on', 'typing');
  const done = () => { clearInterval(typer); b.textContent = t; r.textContent = ''; say.classList.remove('typing'); if (introDone) Kirah.lum.eyes = 1; sayT = setTimeout(() => say.classList.remove('on'), Math.max(1900, ms - ch.length * 34)) };
  if (calm) return done(); let i = 0;
  typer = setInterval(() => { if (i >= ch.length) return done(); const c = ch[i++]; b.textContent = ch.slice(0, i).join(''); r.textContent = ch.slice(i).join(''); const voiced = /[\p{L}\p{N}]/u.test(c); if (voiced && i % 2) Sound.blip?.(c.codePointAt(0)); if (introDone) Kirah.lum.eyes = voiced ? 1.5 + (i % 3) * .15 : 1 }, 34);
}
App.talk = talk;
const ok = Kirah.init($('#gl'));
Kirah.target = o => {
  const H = innerHeight, W = innerWidth; let s = null, best = 1e9, name = '';
  if (viewing) { s = $('#view .slot').getBoundingClientRect(); name = 'view' }
  else { const road = $('#road').getBoundingClientRect(); if (road.top < H * .6 && road.bottom > H * .35 && roadLen && !calm) { const p = $('#road .fg').getPointAtLength(roadLen * roadP); Object.assign(o, { x: clamp(road.left + p.x, 44, W - 60), y: road.top + p.y - (W < 760 ? 46 : 78), s: W < 760 ? 104 : 190, ry: Math.sin(roadP * 14) * .7 }); name = 'experience' }
    else for (const e of slots) { if (e.dataset.slot === 'view') continue; const r = e.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - H / 2); if (r.bottom > 60 && r.top < H - 40 && d < best) { best = d; s = r; name = e.dataset.slot } } }
  if (s) Object.assign(o, { x: s.left + s.width / 2, y: s.top + s.height / 2, s: Math.min(s.width * .95, s.height), ry: 0 });
  else if (!name) { Object.assign(o, { x: W - (W < 760 ? 46 : 84), y: H - (W < 760 ? 60 : 100), s: W < 760 ? 92 : 158, ry: -.35 }); const w = $('#work').getBoundingClientRect(); if (w.top < H * .6 && w.bottom > H * .5) name = 'work' }
  if (name !== spot) { spot = name; Kirah.spin(); if (!viewing) Kirah.wear(name === 'contact' ? 'sign' : 'none'); const l = pick(name); if (l && !said.has(name) && introDone) { said.add(name); setTimeout(() => spot === name && talk(l), 700) } }
  const w = say.offsetWidth, h = say.offsetHeight; say.style.transform = `translate(${clamp(Kirah.pos.x - w * .3, 10, W - w - 10)}px,${clamp(Kirah.pos.y - Kirah.pos.s * .52 - h - 4, W < 761 ? 124 : 78, H - 90)}px)`;
};
Kirah.onsleep = () => talk('zzz…', 2500); Kirah.onwake = () => talk('I wasn’t sleeping!', 2000);
let clicks = []; addEventListener('click', e => { if (!Kirah.hit(e.clientX, e.clientY) || e.target.closest('a,button,input,textarea,select,#panel,[contenteditable=true]')) return; const t = performance.now(); clicks = clicks.filter(c => t - c < 2200).concat(t); if (clicks.length >= 5) { clicks = []; talk('Okay, that’s it!', 1600); Kirah.explode() } else if (clicks.length === 4) { Kirah.setMood('sad', 1800); talk('Hey, stop poking me.') } else { Kirah.setMood('happy', 1200); Kirah.spin(); if (clicks.length === 1) talk(pick('poke'), 2600) } });
/* hovering a project gets a comment (a few per visit, not on touch screens) */
let hovT = 0, hovC = null; const saidP = new Set();
if (matchMedia('(hover: hover)').matches) document.addEventListener('pointerover', e => { const c = e.target.closest?.('#work .card'); if (!c || c === hovC) return; hovC = c; clearTimeout(hovT); hovT = setTimeout(() => { if (!c.matches(':hover') || viewing || !introDone || saidP.size >= 4) return; const p = D.projects.find(q => q.id === c.dataset.id); if (!p || saidP.has(p.id)) return; saidP.add(p.id); talk(pick('project').replaceAll('{name}', p.title), 3400, true) }, 700) });
/* a nudge when the visitor goes quiet (twice per visit, once on phones) */
let act = performance.now(), idleN = 0; for (const n of ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart']) addEventListener(n, () => act = performance.now(), { passive: true });
setInterval(() => { const t = performance.now(); if (!introDone || viewing || document.hidden || Kirah.asleep || App.editing || idleN >= (innerWidth < 760 ? 1 : 2) || t - act < 11000 || t - lastTalk < 20000) return; idleN++; talk(pick('idle'), 3600, true) }, 1000);

/* Ctrl+Z walks the page back one section */
const trail = []; let sect = '';
const secIO = new IntersectionObserver(x => x.forEach(e => { if (e.isIntersecting && sect !== e.target.id) { if (sect) trail.push(sect); sect = e.target.id; if (trail.length > 30) trail.shift() } }), { rootMargin: '-50% 0px -49%' }); $$('main section').forEach(s => secIO.observe(s));
addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || App.editing || e.target.closest('input,textarea,[contenteditable=true],#panel')) return; e.preventDefault(); if (viewing) return closeProject(); const t = trail.pop(); if (!t) return talk('Nothing left to undo.'); $('#' + t).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); setTimeout(() => trail.at(-1) === undefined || trail.pop(), 1500); Kirah.spin(); talk('Undo!') });

$('#copy').onclick = async () => { try { await navigator.clipboard.writeText(D.settings.email); talk('Copied. Talk soon!'); $('#copy').textContent = 'Copied' } catch { $('#copy').textContent = D.settings.email } setTimeout(() => $('#copy').textContent = D.texts['contact.copy'] || 'Copy email', 2200) };

/* ---------- opening film: played live in 3D inside the home screen ---------- */
let introDone = false; const root = document.documentElement;
const heroSpot = () => { const r = $('.slot[data-slot=hero]').getBoundingClientRect(); return { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, s: Math.min(r.width * .95, r.height) / innerHeight } };
function landed() { if (introDone) return; introDone = true; root.classList.remove('film'); const h = heroSpot(); Kirah.film(null); Kirah.jump(h.x * innerWidth, h.y * innerHeight, h.s * innerHeight); Object.assign(Kirah.lum, { env: 1, key: 1, rim: 1, eyes: 1, balls: 1, sweep: 0 }); Object.assign(Kirah.shard, { p: 1, o: 1 }); Object.assign(Fog, { pow: 1, beam: 1 }); gsap.set('#top h1 i,#top .row,nav', { clearProps: 'opacity' }); Kirah.show(); Kirah.setMood('happy', 2600); setTimeout(() => { if (!said.has('hero') && spot === 'hero') { said.add('hero'); talk(pick('hero')) } }, 1500) }
function film(force) {
  let seen = false; try { seen = sessionStorage.kirahIntro } catch { } const el = $('#intro'), s = $('svg', el);
  if (!Kirah.ready || calm || (!force && (seen || /^#./.test(location.hash)))) return landed(); try { sessionStorage.kirahIntro = 1 } catch { }
  introDone = false; scrollTo({ top: 0, behavior: 'instant' }); root.classList.add('film'); say.classList.remove('on'); el.hidden = false; el.style.opacity = 1; gsap.set($$('.bar2', el), { scaleY: 1 });
  const { viewBox, d } = D.signature, L = Kirah.lum, S = Kirah.shard, tall = innerHeight > innerWidth, z = tall ? 1.15 : 2.1, face = q => .5 + .243 * q; s.setAttribute('viewBox', viewBox);
  const st = ['M330 72 C320 40 240 48 180 62 C110 84 70 108 76 132 C90 156 200 144 240 126 C262 112 268 112 262 116 C240 118 246 136 240 152 C226 186 200 202 180 198 C174 184 196 188 224 168', 'M255 192 C290 120 340 54 378 24 C396 20 372 62 330 108 C300 136 276 168 258 190 M300 150 C326 116 352 106 350 118 C346 138 310 146 298 150 C300 178 330 184 416 157', 'M42 240 C180 216 360 184 470 174 C520 168 534 178 510 192 C460 224 330 262 268 254 C238 244 238 206 258 186'];
  s.innerHTML = `<defs><mask id="im" maskUnits="userSpaceOnUse" x="-100" y="-100" width="3400" height="1900"><g transform="translate(-257 -115) scale(6)" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round">${st.map(p => `<path pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1.02" d="${p}"/>`).join('')}</g></mask></defs><path fill="#e6d6ff" mask="url(#im)" d="${esc(d)}"/>`; gsap.set(s, { opacity: 1, scale: 1 });
  Object.assign(L, { env: 0, key: 0, rim: 0, eyes: 0, balls: 0, sweep: 0 }); Object.assign(S, { p: 0, o: 0 }); Object.assign(Fog, { pow: 0, beam: 0 }); const c = { x: .5, y: face(z), s: z, ry: -1.05, rx: .1, rz: 0, lx: 0, ly: 0, hand: 0, on: false }; Kirah.film(c); Kirah.show(); Kirah.setMood('idle', 1);
  const g = gsap.timeline({ paused: true, onComplete: () => end() }), ps = $$('mask path', s), on = { 'stroke-dashoffset': 0 }, li = $$('#top h1 i'); gsap.set([...li, $('#top .row'), $('nav')], { opacity: 0 });
  // the signature, drawn in light
  g.to(Fog, { pow: .5, duration: 1.8 }, 0).to(ps[0], { attr: on, duration: .85, ease: 'power1.inOut' }, .25).to(ps[1], { attr: on, duration: .6 }, '-=.08').to(ps[2], { attr: on, duration: .5, ease: 'power2.out' }, '-=.05')
    .to(s, { keyframes: [{ opacity: .2, duration: .05 }, { opacity: 1, duration: .07 }, { opacity: .1, duration: .05 }, { opacity: .8, duration: .05 }, { opacity: 0, duration: .25 }] }, '+=.15')
  // a light passes over something in the dark
    .addLabel('dark', '-=.2').set(c, { on: true }, 'dark').to(L, { rim: .32, env: .1, duration: 1.2 }, 'dark').fromTo(L, { sweep: 0 }, { sweep: 1, duration: 1.9, ease: 'sine.inOut' }, 'dark+=.1').to(c, { ry: -.42, s: z * .93, y: face(z * .93), duration: 2.2, ease: 'sine.inOut' }, 'dark')
  // the eyes switch on
    .addLabel('eyes', 'dark+=1.85').to(L, { keyframes: [{ eyes: .9, duration: .04 }, { eyes: 0, duration: .09 }, { eyes: .5, duration: .04 }, { eyes: 0, duration: .22 }, { eyes: 1, duration: .08 }] }, 'eyes').to(Fog, { pow: .8, duration: .6 }, 'eyes+=.4').to(c, { lx: -1, duration: .25, ease: 'power3.out' }, 'eyes+=.75').to(c, { lx: 1, duration: .32, ease: 'power3.inOut' }, 'eyes+=1.2').to(c, { lx: 0, ly: 0, ry: 0, duration: .4, ease: 'power3.inOut' }, 'eyes+=1.75').call(() => Kirah.setMood('wow', 700), null, 'eyes+=2')
  // pull back: glass bursts, the name strikes on
    .addLabel('go', 'eyes+=2.35').to(c, { s: z * 1.06, y: face(z * 1.06), duration: .28, ease: 'power2.in' }, 'go-=.28').to(c, { x: () => heroSpot().x, y: () => heroSpot().y, s: () => heroSpot().s, rx: 0, ly: 0, duration: 1.5, ease: 'expo.out' }, 'go').to(c, { ry: Math.PI * 2, duration: 1.5, ease: 'expo.out' }, 'go').to(L, { env: 1, key: 1, rim: 1, balls: 1, duration: .35 }, 'go').fromTo(S, { p: .1, o: 1 }, { p: 1.5, duration: .7, ease: 'expo.out', immediateRender: false }, 'go').to(S, { p: 1, duration: 1.1, ease: 'sine.inOut' }, 'go+=.7').fromTo(Fog, { pow: 1.75 }, { pow: 1, duration: 1.3, ease: 'power2.out', immediateRender: false }, 'go').to(Fog, { beam: 1, duration: .8 }, 'go').to($$('.bar2', el), { scaleY: 0, duration: .9, ease: 'power3.inOut' }, 'go+=.15').to(c, { hand: 1, duration: .3 }, 'go+=.7');
  li.forEach((e, i) => g.to(e, { keyframes: [{ opacity: .9, duration: .04 }, { opacity: .1, duration: .07 }, { opacity: .7, duration: .04 }, { opacity: .15, duration: .09 }, { opacity: 1, duration: .05 }] }, 'go+=' + (.35 + (i * 7 % 10) * .085).toFixed(3)));
  g.to(['nav', '#top .row'], { opacity: 1, duration: .6 }, 'go+=1.2');
  const gate = $('#gate'), skip = $('#skip'), vis = () => document.hidden ? g.pause() : g.play();
  function end(skipped) { g.kill(); document.removeEventListener('visibilitychange', vis); gsap.ticker.lagSmoothing(500, 33); el.hidden = true; landed(); if (skipped) Sound.skipFilm(); Sound.after(skipped) }
  function play() { gate.hidden = true; skip.hidden = false; gsap.ticker.lagSmoothing(0); document.addEventListener('visibilitychange', vis); g.play(0); Sound.filmStart(() => g.time()) }
  skip.onclick = () => end(true); film.g = g; film.play = play;
  if (force) return play(); gate.hidden = false; skip.hidden = true; gsap.to(Fog, { pow: .32, duration: 1.6 }); $('#loud').onclick = () => { gsap.killTweensOf(Fog, 'pow'); play(); Sound.choose(true) }; $('#mute').onclick = () => { gsap.killTweensOf(Fog, 'pow'); Sound.choose(false); play() }; $('#loud').focus({ preventScroll: true });
}
App.film = film; Sound.init($('#snd')); $('#replay').onclick = () => film(true);

/* ---------- scroll motion ---------- */
function motion() {
  if (calm) return; const up = (t, o) => gsap.from(t, { ...o, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'top 55%', scrub: .6 } });
  $$('main section:not(#contact) h2').forEach(h => up(h, { y: 110, rotate: 3, transformOrigin: '0 100%' }));
  gsap.to('#top h1', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true } });
  up('#stats', { y: 120 });
  ScrollTrigger.create({ trigger: '#stats', start: 'top 85%', once: true, onEnter() { $$('#stats b').forEach(b => { const m = /^(\d+)(.*)$/.exec(b.dataset.n); if (!m) return; const o = { v: 0 }; gsap.to(o, { v: +m[1], duration: 1.6, ease: 'power3.out', onUpdate() { b.textContent = Math.round(o.v) + m[2] }, onComplete() { b.textContent = b.dataset.n } }) }) } });
}
App.render(); motion(); document.fonts?.ready.then(() => { road(); ScrollTrigger.refresh() }); addEventListener('load', road); route(); film();
}
