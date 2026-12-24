/* Owner panel. The real lock is the database: its rules let only the site's owner write.
   The username and password are a second lock on top, kept as a salted hash in the owner's private data. */
{
const { $, $$, esc, url, D } = App;
const clone = x => JSON.parse(JSON.stringify(x));
let db = null, assets = null, user = null, uid = null, owner = false, logged = false, tab = 'projects', edit = null, undo = [], queue = Promise.resolve();
const toast = (t, ms = 2600) => { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), ms) };

/* ---------- live content ---------- */
const boot = (async () => {
  if (!window.claude?.use) return;
  [db, user, assets] = await Promise.all(['db', 'user', 'assets'].map(n => claude.use(n).catch(() => null)));
  owner = (await user?.isOwner?.()) ?? false; uid = owner ? await user.id().catch(() => null) : null;
  if (!db) return;
  let site = null, pr = null; const apply = () => {
    if (!site?.settings?.seeded || !pr) return;
    D.settings = { ...D.settings, ...site.settings }; D.texts = site.texts?.v || {}; if (site.lists) D.lists = { ...D.lists, ...site.lists }; D.projects = pr;
    if (App.editing && document.activeElement?.dataset?.t) return; App.render();
  };
  db.collection('site').onSnapshot(s => { site = {}; s.docs.forEach(d => site[d.id] = clone(d.data())); apply() }, () => { });
  db.collection('projects').onSnapshot(s => { pr = s.docs.map(d => ({ ...clone(d.data()), id: d.id })); apply() }, () => { });
})();
const now = path => { const [c, id] = path.split('/'); if (c === 'projects') { const p = D.projects.find(q => q.id === id); return p ? clone(p) : null } return clone(id === 'texts' ? { v: D.texts } : D[id]) };
function local(path, v) { const [c, id] = path.split('/'); if (c === 'projects') { D.projects = D.projects.filter(p => p.id !== id); if (v) D.projects.push({ ...v, id }) } else if (id === 'texts') D.texts = v.v; else D[id] = v; App.render() }
function save(path, v, hist = true) {
  if (hist) { undo.push([path, now(path)]); if (undo.length > 40) undo.shift() } local(path, clone(v));
  return queue = queue.then(async () => { const r = db.doc(path); v ? await r.set(clone(v)) : await r.delete() }).then(() => true, e => { undo.pop(); toast('Not saved: ' + (e?.message || 'connection problem'), 5000); return false });
}

/* ---------- login ---------- */
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
async function hash(u, p, salt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveBits']); return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 310000, salt: new TextEncoder().encode(salt + '|' + u.trim().toLowerCase()) }, k, 256)) }
const lock = () => db.doc('data/users/' + uid + '/login');
const panel = html => { let p = $('#panel'); if (!p) { p = document.createElement('aside'); p.id = 'panel'; p.setAttribute('aria-label', 'Admin'); document.body.append(p) } p.innerHTML = html; return p };
const shut = () => $('#panel')?.remove();
$('#admin').onclick = async () => { if (logged) return dash(); panel('<header><b>Admin</b><button class="i" data-x aria-label="Close">×</button></header><div><p class="note">Checking access…</p></div>'); await Promise.race([boot, new Promise(r => setTimeout(r, 12000))]); login() };
async function login(change) {
  if (window.Host?.github) return ghLogin(change);
  if (window.Host) return hostLogin(change);
  if (!db || !owner || !uid) { panel('<header><b>Admin</b><button class="i" data-x aria-label="Close">×</button></header><div><p class="note">Only the owner of this site can open the admin panel. If that is you, open the site from your own Claude account and try again.</p></div>'); return }
  let rec = null; try { const s = await lock().get(); rec = s.exists ? s.data() : null } catch (e) { return panel('<header><b>Admin</b><button class="i" data-x aria-label="Close">×</button></header><div><p class="note">Could not reach the database. Close this and try again.</p></div>') }
  const make = !rec || change;
  const p = panel(`<header><b>${make ? 'Create your login' : 'Log in'}</b><button class="i" data-x aria-label="Close">×</button></header><div><form>${make ? '<p class="note">Choose a username and a password that you don’t use anywhere else. You’ll need both each time you open the admin panel.</p>' : ''}<label>Username<input id="lg-user" autocomplete="username" required></label><label>Password<input id="lg-pass" type="password" autocomplete="${make ? 'new-password' : 'current-password'}" ${make ? 'minlength="8"' : ''} required></label>${make ? '<label>Password again<input id="lg-pass2" type="password" autocomplete="new-password" required></label>' : ''}<p class="err" role="alert"></p><button class="b go">${make ? 'Create and log in' : 'Log in'}</button></form></div>`);
  $('#lg-user').focus(); let bad = 0;
  $('form', p).onsubmit = async e => { e.preventDefault(); const u = $('#lg-user').value, w = $('#lg-pass').value, er = $('.err', p), bt = $('.go', p); er.textContent = ''; bt.disabled = true;
    try { if (make) { if (w.length < 8) throw 'Use at least 8 characters.'; if (w !== $('#lg-pass2').value) throw 'The two passwords don’t match.'; const salt = b64(crypto.getRandomValues(new Uint8Array(16))); await lock().set({ salt, hash: await hash(u, w, salt) }) } else if (await hash(u, w, rec.salt) !== rec.hash) { bad++; await new Promise(r => setTimeout(r, Math.min(8000, 500 * 2 ** bad))); throw 'Wrong username or password.' }
      er.textContent = 'Opening…'; await seed(); logged = true; bar(); dash(); Kirah.setMood('happy', 2500); Kirah.spin(); App.talk('Welcome back, boss!') } catch (x) { er.textContent = typeof x === 'string' ? x : 'Something went wrong. Try again.'; bt.disabled = false } };
}
/* On the GitHub copy the panel saves straight to the site's GitHub repository, with a key Sarah makes once on GitHub */
async function ghLogin(change) {
  const x = '<button class="i" data-x aria-label="Close">×</button>', enter = async () => { owner = true; logged = true; bar(); dash(); Kirah.setMood('happy', 2500); Kirah.spin(); App.talk('Welcome back, boss!') };
  if (!change && (await Host.status().catch(() => ({}))).logged) return enter();
  const p = panel(`<header><b>${change ? 'Change key' : 'Log in'}</b>${x}</header><div><form><p class="note">Paste your GitHub key for this site. This browser keeps it until you press Log out, so log out on a shared computer.</p><label>GitHub key<input id="lg-key" type="password" autocomplete="off" spellcheck="false" required></label><p class="err" role="alert"></p><button class="b go">Log in</button><p class="note">No key yet? <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Make one on GitHub</a>: only the Sarah.Kirah repository, with Contents set to Read and write. Changes reach visitors about a minute after you save.</p></form></div>`);
  $('form input', p).focus(); $('form', p).onsubmit = async e => { e.preventDefault(); const er = $('.err', p), b = $('form .go', p); er.textContent = ''; b.disabled = true; try { await Host.login({ pass: $('#lg-key').value }); await enter() } catch (x) { er.textContent = x.message || 'Something went wrong. Try again.'; b.disabled = false } };
}
/* On Sarah's own hosting the server checks the username and password */
async function hostLogin(change) {
  const x = '<button class="i" data-x aria-label="Close">×</button>'; let st; try { st = await Host.status() } catch { return panel(`<header><b>Admin</b>${x}</header><div><p class="note">Could not reach the server. Try again in a moment.</p></div>`) }
  const enter = async () => { owner = true; await seed(); logged = true; bar(); dash(); Kirah.setMood('happy', 2500); Kirah.spin(); App.talk('Welcome back, boss!') };
  if (st.logged && !change) return enter(); const make = !st.ready || change;
  const p = panel(`<header><b>${make ? (change ? 'Change login' : 'Create your login') : 'Log in'}</b>${x}</header><div><form>${!st.ready ? '<label>Setup code<input id="lg-code" autocomplete="off" required></label>' : ''}${change ? '<label>Current password<input id="lg-old" type="password" autocomplete="current-password" required></label>' : ''}<label>Username<input id="lg-user" autocomplete="username" required></label><label>Password<input id="lg-pass" type="password" autocomplete="${make ? 'new-password' : 'current-password'}" ${make ? 'minlength="10"' : ''} required></label>${make ? '<label>Password again<input id="lg-pass2" type="password" autocomplete="new-password" required></label><p class="note">Use at least 10 characters, and a password you don’t use anywhere else.</p>' : ''}<p class="err" role="alert"></p><button class="b go">${make ? 'Save and log in' : 'Log in'}</button></form></div>`);
  $('form input', p).focus(); $('form', p).onsubmit = async e => { e.preventDefault(); const er = $('.err', p), b = $('form .go', p), v = i => $('#lg-' + i)?.value || ''; er.textContent = ''; if (make && v('pass') !== v('pass2')) return er.textContent = 'The two passwords don’t match.'; b.disabled = true; try { await Host.login({ user: v('user'), pass: v('pass'), code: v('code'), old: v('old') }, make ? 'setup' : 'login'); await enter() } catch (x) { er.textContent = x.message || 'Something went wrong. Try again.'; b.disabled = false } };
}
/* First login only: copy the published content into the database so it can be edited */
async function seed() {
  const s = await db.doc('site/settings').get(); if (s.exists) return; if (s.metadata?.fromCache) throw 'Connection problem. Try again in a moment.';
  for (const p of clone(D.projects)) await db.doc('projects/' + p.id).set(p);
  await db.doc('site/lists').set(clone(D.lists)); await db.doc('site/texts').set({ v: clone(D.texts) }); await db.doc('site/settings').set({ ...clone(D.settings), seeded: true });
}
function bar() { $('#bar')?.remove(); const b = document.createElement('div'); b.id = 'bar'; b.innerHTML = '<button data-a="dash" class="go">Manage</button><button data-a="text">Edit page</button><button data-a="undo">Undo</button><button data-a="out">Log out</button>'; document.body.append(b);
  b.onclick = async e => { const a = e.target.dataset.a; if (a === 'dash') dash(); if (a === 'text') texts(!App.editing); if (a === 'undo') { const u = undo.pop(); if (!u) return toast('Nothing to undo'); if (await save(u[0], u[1], false)) toast('Undone'); if ($('#panel')) dash() } if (a === 'out') { window.Host?.logout(); texts(false); logged = false; undo = []; edit = null; shut(); b.remove() } } }

/* ---------- edit anything directly on the page ---------- */
const ALL = '[data-t],[data-l],#grid [data-p]';
const mark = () => $$(ALL).forEach(e => App.editing ? e.setAttribute('contenteditable', 'plaintext-only') : e.removeAttribute('contenteditable')); App.afterRender = () => App.editing && mark();
function texts(on) { App.editing = on; document.body.classList.toggle('edit', on); if (on) { shut(); App.closeProject() } const b = $('#bar [data-a=text]'); if (b) b.textContent = on ? 'Done editing' : 'Edit page'; mark(); if (on) toast('Click any outlined text or number to type. Click a project image to change it.', 4500) }
document.addEventListener('focusout', async e => {
  const el = e.target, t = el.dataset; if (!App.editing || !el.isContentEditable || !t) return; const v = el.textContent.replace(/\s+/g, ' ').trim(); let done;
  if (t.t) { const old = D.texts[t.t] || t.base; if (v === old) return; const x = { ...D.texts }; if (v && v !== t.base) x[t.t] = v; else delete x[t.t]; done = save('site/texts', { v: x }) }
  else if (t.l) { const [k, i, f] = t.l.split('.'); if (k === 'settings') { if (D.settings[i] === v) return; done = save('site/settings', { ...clone(D.settings), [i]: v }) } else { const L = clone(D.lists); if ((L[k][i][f] ?? '') === v) return; L[k][i][f] = v; done = save('site/lists', L) } }
  else if (t.p) { const p = clone(D.projects.find(q => q.id === el.closest('.card').dataset.id)); if ((p[t.p] || (t.p === 'sub' ? p.cat : '')) === v || (!v && t.p === 'title')) return; p[t.p] = v; done = save('projects/' + p.id, p) }
  if (await done) toast('Saved') });
document.addEventListener('keydown', e => { if (App.editing && e.target.isContentEditable) { if (e.key === 'Enter') { e.preventDefault(); e.target.blur() } e.stopPropagation() } }, true);
document.addEventListener('click', e => { if (!App.editing || e.target.closest('#bar,#panel,#filters,#more')) return; const pic = e.target.closest('.card .pic'); if (e.target.closest(ALL) || e.target.closest('.card')) { e.preventDefault(); e.stopPropagation() } if (pic) { const id = pic.closest('.card').dataset.id; pick(async m => { const p = clone(D.projects.find(q => q.id === id)), i = p.images.findIndex(q => q.src === p.cover.src); if (i >= 0) p.images[i] = m; else p.images.unshift(m); p.cover = m; if (await save('projects/' + id, p)) toast('Image changed') }) } }, true);
/* pick one or more images, upload them, hand back each result */
function pick(fn, multi) { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = !!multi; f.id = 'pick'; f.hidden = true; $('#pick')?.remove(); document.body.append(f); f.onchange = async () => { for (const x of f.files) { toast('Uploading ' + x.name, 20000); try { await fn(await upImage(x)) } catch (e) { toast(e.message || 'Upload failed', 5000) } } f.remove() }; f.click() }
/* owner buttons inside an open project */
App.afterOpen = p => {
  $('#view .own0')?.remove(); if (!logged) return; const again = async (np, at) => { if (await save('projects/' + np.id, np)) toast('Saved'); App.openProject(np.id); App.go?.(at, true) };
  const h = document.createElement('div'); h.className = 'acts own0'; h.innerHTML = '<button class="btn glass" data-a>Add images</button><button class="btn glass" data-b>Edit details</button>'; $('#view header .x').before(h);
  $('[data-a]', h).onclick = () => pick(async m => { const q = clone(D.projects.find(x => x.id === p.id)); q.images.push(m); await again(q, q.images.length) }, true); $('[data-b]', h).onclick = () => { App.closeProject(); edit = clone(D.projects.find(x => x.id === p.id)); form() };
  $$('#track figure').forEach((f, i) => { const o = document.createElement('div'); o.className = 'own'; o.innerHTML = '<button class="btn glass" data-r>Replace</button><button class="btn glass" data-x1>Delete</button>'; f.append(o);
    $('[data-r]', o).onclick = e => { e.stopPropagation(); pick(async m => { const q = clone(D.projects.find(x => x.id === p.id)), old = q.images[i]; q.images[i] = m; if (q.cover?.src === old.src) q.cover = m; await again(q, i + 1) }) };
    $('[data-x1]', o).onclick = e => { e.stopPropagation(); const b = e.currentTarget; if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Sure?'; return } const q = clone(D.projects.find(x => x.id === p.id)); if (q.images.length < 2) return toast('A project needs at least one image'); const [old] = q.images.splice(i, 1); if (q.cover?.src === old.src) q.cover = clone(q.images[0]); again(q, Math.max(1, i)) } });
};

/* ---------- uploads: any size, any ratio ---------- */
const dims = f => new Promise(r => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { r({ w: i.naturalWidth || 1000, h: i.naturalHeight || 1000, i, u }) }; i.onerror = () => r(null); i.src = u });
async function upImage(f) {
  const d = await dims(f); if (!d) throw Error(f.name + ' is not an image this browser can read'); let blob = f, w = d.w, h = d.h; const M = 2400;
  if (f.type !== 'image/gif' && (window.Host && !/^image\/(png|jpeg|webp)$/.test(f.type) || Math.max(w, h) > M || f.size > 2.5e6)) { const k = Math.min(1, M / Math.max(w, h)), c = document.createElement('canvas'); c.width = w = Math.round(w * k); c.height = h = Math.round(h * k); c.getContext('2d').drawImage(d.i, 0, 0, w, h); blob = await new Promise(r => c.toBlob(r, 'image/webp', .9)) || f }
  URL.revokeObjectURL(d.u); if (!assets) throw Error('Uploads are not available here'); const a = await assets.upload(blob); return { src: a.path || '/_blob/' + a.id, w, h };
}
const dropzone = (id, t, multi = true, acc = 'image/*') => `<label class="drop" data-drop="${id}">${t}<input type="file" id="f-${id}" accept="${acc}" ${multi ? 'multiple' : ''}></label>`;
function wire(p, id, fn) { const z = $(`[data-drop="${id}"]`, p); if (!z) return; const run = async fs => { fs = [...fs]; if (!fs.length) return; z.firstChild.textContent = `Uploading ${fs.length}…`; let ok = []; for (const f of fs) try { ok.push(await fn(f)); z.firstChild.textContent = `Uploaded ${ok.length} of ${fs.length}…` } catch (e) { toast(e.message || 'Upload failed', 5000) } return ok }; return cb => { $('input', z).onchange = async e => cb(await run(e.target.files)); z.ondragover = e => { e.preventDefault(); z.classList.add('over') }; z.ondragleave = () => z.classList.remove('over'); z.ondrop = async e => { e.preventDefault(); z.classList.remove('over'); cb(await run(e.dataTransfer.files)) } } }

/* ---------- dashboard ---------- */
const LISTS = {
  stats: ['Numbers', [['n', 'Number'], ['t', 'Label']]], services: ['Services', [['t', 'Service'], ['d', 'Description', 1]]], tools: ['Tools', [['t', 'Tool']]], process: ['How we’ll work', [['t', 'Step'], ['d', 'Description', 1]]],
  jobs: ['Experience', [['t', 'Job title'], ['c', 'Company and place'], ['w', 'Dates'], ['d', 'Description', 1]]], industries: ['Industries', [['t', 'Industry']]],
  testimonials: ['Testimonials', [['t', 'Client name'], ['d', 'What they said', 1]]], socials: ['Social links', [['t', 'Name, such as Behance'], ['d', 'Link, starting with https://']]], lines: ['What Kirah says', [['s', 'Section', ['hero', 'about', 'work', 'experience', 'industries', 'contact', 'project', 'idle', 'poke', 'throw']], ['t', 'Line']]]
};
let cur = 'stats';
function dash() {
  texts(false); if (edit) return form();
  const p = panel(`<header><b>Admin</b><button class="i" data-x aria-label="Close">×</button></header><nav class="tabs" style="position:static;background:none">${[['projects', 'Projects'], ['sections', 'Sections'], ['settings', 'Settings']].map(t => `<button class="b" data-tab="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}</nav><div></div>`);
  $$('[data-tab]', p).forEach(b => b.onclick = () => { tab = b.dataset.tab; dash() }); ({ projects, sections, settings })[tab](p, $('div', p));
}
document.addEventListener('click', e => { if (e.target.closest('#panel [data-x]')) { edit = null; shut() } });
const sure = (b, fn) => { if (b.dataset.s) return fn(); b.dataset.s = 1; const t = b.innerHTML; b.textContent = 'Sure?'; b.style.width = 'auto'; b.style.padding = '0 10px'; setTimeout(() => { if (b.isConnected) { delete b.dataset.s; b.innerHTML = t; b.style.width = b.style.padding = '' } }, 3000) };
const sorted = () => [...D.projects].sort((a, b) => a.order - b.order);
function projects(p, o) {
  const L = sorted(); o.innerHTML = `<button class="b go" id="pnew">Add a project</button><div style="margin-top:14px">${L.map((x, i) => `<div class="it" data-id="${esc(x.id)}"><img src="${esc(url(x.cover?.src))}" alt=""><span>${esc(x.title)}<small>${(x.images || []).length} designs${x.hidden ? ', hidden' : ''}</small></span><button class="i" data-m="-1" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button class="i" data-m="1" aria-label="Move down" ${i < L.length - 1 ? '' : 'disabled'}>↓</button><button class="b" data-e>Edit</button><button class="i" data-d aria-label="Delete ${esc(x.title)}">×</button></div>`).join('')}</div>`;
  $('#pnew').onclick = () => { edit = { isNew: true, id: '', title: '', cat: 'Social media', sub: '', color: '#8b3dff', outfit: 'none', about: '', challenge: '', concept: '', cover: null, images: [], order: (L[0]?.order ?? 0) - 1, hidden: false }; form() };
  o.onclick = async e => { const r = e.target.closest('.it'); if (!r) return; const i = L.findIndex(x => x.id === r.dataset.id), x = L[i], b = e.target.closest('button'); if (!b) return;
    if ('e' in b.dataset) { edit = clone(x); form() } if ('d' in b.dataset) sure(b, async () => { if (await save('projects/' + x.id, null)) toast('Project deleted. Undo brings it back.', 4000); dash() });
    if (b.dataset.m) { const y = L[i + +b.dataset.m]; if (!y) return; const t = o.scrollTop, a = x.order, c = y.order === a ? a + +b.dataset.m : y.order; save('projects/' + x.id, { ...clone(x), order: c }); save('projects/' + y.id, { ...clone(y), order: a }); dash(); $('#panel>div').scrollTop = t } };
}
function form() {
  const x = edit, cats = [...new Set(D.projects.map(p => p.cat))];
  const p = panel(`<header><b>${x.isNew ? 'New project' : 'Edit project'}</b><button class="b" data-back>Back</button><button class="b go" data-save>Save</button></header><div>${dropzone('imgs', 'Drop designs here, or click to choose them. Any size or ratio works.')}<div class="ph"></div><h3 style="margin-top:22px">Details</h3>
  <label>Title<input id="pf-title" value="${esc(x.title)}"></label><label>Category<input id="pf-cat" list="pf-cats" value="${esc(x.cat)}"><datalist id="pf-cats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label><label>Short line under the title<input id="pf-sub" value="${esc(x.sub)}"></label><label>About the project<textarea id="pf-about">${esc(x.about)}</textarea></label><label>The challenge<textarea id="pf-challenge">${esc(x.challenge)}</textarea></label><label>The concept<textarea id="pf-concept">${esc(x.concept)}</textarea></label>
  <label>Project colour<input type="color" id="pf-color" value="${App.hex(x.color)}"></label><label>Kirah wears<select id="pf-outfit">${[['none', 'Nothing special'], ['helmet', 'Safety helmet'], ['coffee', 'Coffee cup'], ['bubbles', 'Soap bubbles'], ['heart', 'Heart'], ['shades', 'Sunglasses']].map(o => `<option value="${o[0]}" ${x.outfit === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label><label><input type="checkbox" id="pf-hidden" ${x.hidden ? 'checked' : ''}>Hide from visitors</label></div>`);
  for (const k of ['title', 'cat', 'sub', 'about', 'challenge', 'concept', 'color']) $('#pf-' + k).oninput = e => x[k] = e.target.value; $('#pf-outfit').onchange = e => { x.outfit = e.target.value; Kirah.wear(x.outfit); Kirah.spin() }; $('#pf-hidden').onchange = e => x.hidden = e.target.checked;
  const ph = $('.ph', p), draw = () => ph.innerHTML = x.images.map((m, i) => `<figure data-i="${i}"><img src="${esc(url(m.src))}" alt="Design ${i + 1}"><div class="rowb"><button class="i" data-m="-1" aria-label="Move earlier">←</button><button class="i" data-m="1" aria-label="Move later">→</button><button class="i" data-r aria-label="Remove">×</button><button class="b cov ${x.cover?.src === m.src ? 'go' : ''}" data-c>${x.cover?.src === m.src ? 'Cover' : 'Use as cover'}</button></div></figure>`).join(''); draw();
  ph.onclick = e => { const b = e.target.closest('button'), i = +e.target.closest('figure')?.dataset.i; if (!b) return; if ('c' in b.dataset) x.cover = clone(x.images[i]); if ('r' in b.dataset) { const [m] = x.images.splice(i, 1); if (x.cover?.src === m.src) x.cover = x.images[0] ? clone(x.images[0]) : null } if (b.dataset.m) { const j = i + +b.dataset.m; if (x.images[j]) [x.images[i], x.images[j]] = [x.images[j], x.images[i]] } draw() };
  wire(p, 'imgs', upImage)(ok => { x.images.push(...(ok || [])); x.cover ||= x.images[0] ? clone(x.images[0]) : null; if ($('#panel') === p && edit === x) { draw(); $('[data-drop]', p).firstChild.textContent = 'Added. Drop more, or click to choose.' } });
  $('[data-back]', p).onclick = () => { edit = null; dash() };
  $('[data-save]', p).onclick = async e => { if (!x.title.trim()) { toast('Give the project a title first'); return $('#pf-title').focus() } if (!x.images.length) return toast('Add at least one design first'); e.target.disabled = true; const v = clone(x); delete v.isNew; if (!v.id) { v.id = (v.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project') + '-' + Date.now().toString(36) } if (await save('projects/' + v.id, v)) { edit = null; toast('Saved'); dash() } else e.target.disabled = false };
}
function sections(p, o) {
  const [, F] = LISTS[cur], A = clone(D.lists[cur] || []);
  const fld = (f, v, i) => f[2] === 1 ? `<label>${f[1]}<textarea id="ls-${i}-${f[0]}" data-f="${f[0]}">${esc(v)}</textarea></label>` : f[2] === 'image' ? `<label>${f[1]}</label>${url(v) ? `<img src="${esc(url(v))}" alt="" style="height:60px;margin-bottom:8px">` : ''}${dropzone('l' + i, 'Choose a logo', false)}` : f[2] ? `<label>${f[1]}<select id="ls-${i}-${f[0]}" data-f="${f[0]}">${(f[2] === 'project' ? [['', 'None'], ...sorted().map(q => [q.id, q.title])] : f[2].map(q => [q, q])).map(q => `<option value="${esc(q[0])}" ${q[0] === v ? 'selected' : ''}>${esc(q[1])}</option>`).join('')}</select></label>` : `<label>${f[1]}<input id="ls-${i}-${f[0]}" data-f="${f[0]}" value="${esc(v)}"></label>`;
  const draw = () => { o.innerHTML = `<label>Section<select id="ls-pick">${Object.entries(LISTS).map(([k, v]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>${A.map((x, i) => `<fieldset data-i="${i}">${F.map(f => fld(f, x[f[0]] ?? '', i)).join('')}<div class="rowb" style="margin:0"><button class="i" data-m="-1" aria-label="Move up">↑</button><button class="i" data-m="1" aria-label="Move down">↓</button><button class="b" data-r>Remove</button></div></fieldset>`).join('') || '<p class="note">Nothing here yet. Visitors won’t see this section until you add something.</p>'}<div class="rowb"><button class="b" data-add>Add</button><button class="b go" data-ok>Save section</button></div>`;
    $('#ls-pick').onchange = e => { cur = e.target.value; dash() }; A.forEach((x, i) => wire(o, 'l' + i, upImage)?.(ok => { if (ok?.[0]) { x.logo = ok[0].src; draw() } })) }; draw();
  o.oninput = e => { const f = e.target.dataset.f; if (f) A[+e.target.closest('fieldset').dataset.i][f] = e.target.value };
  o.onclick = async e => { const b = e.target.closest('button'), i = +e.target.closest('fieldset')?.dataset.i; if (!b) return; if ('add' in b.dataset) { A.push({}); draw(); o.scrollTop = 1e6 } if ('r' in b.dataset) { A.splice(i, 1); draw() } if (b.dataset.m && A[i + +b.dataset.m]) { const j = i + +b.dataset.m;[A[i], A[j]] = [A[j], A[i]]; draw() } if ('ok' in b.dataset && await save('site/lists', { ...clone(D.lists), [cur]: A })) toast('Saved') };
}
function settings(p, o) {
  const S = clone(D.settings); o.innerHTML = `<label>Email<input id="st-email" value="${esc(S.email)}"></label><label>Phone and WhatsApp<input id="st-phone" value="${esc(S.phone)}"></label><label>Purple<input type="color" id="st-purple" value="${App.hex(S.purple)}"></label><h3>Background music</h3><label>Volume<input type="range" id="st-level" min="0" max="100" value="${+(S.musicLevel ?? 50)}" style="padding:0"></label>${dropzone('music', 'Replace the violin with your own MP3. Use music you have the rights to.', false, 'audio/mpeg')}${S.music ? '<button class="b" id="st-violin">Use the violin again</button>' : ''}<h3 style="margin-top:20px">Logo</h3>${dropzone('logo', 'Choose a logo to use in place of your signature', false)}${S.logo ? '<button class="b" id="st-sig">Use my signature again</button>' : ''}<h3 style="margin-top:20px">CV</h3>${dropzone('cv', S.cv ? 'Replace the CV (PDF)' : 'Choose your CV (PDF)', false, 'application/pdf')}<div class="rowb"><button class="b go" id="st-ok">Save settings</button><button class="b" id="st-pw">Change login</button></div>`;
  for (const k of ['email', 'phone', 'purple']) $('#st-' + k).oninput = e => S[k] = e.target.value;
  wire(o, 'logo', upImage)(async ok => { if (ok?.[0]) { S.logo = ok[0].src; await save('site/settings', S); toast('Logo updated'); dash() } }); wire(o, 'cv', async f => { if (f.type !== 'application/pdf') throw Error('Choose a PDF file'); return assets.upload(f) })(async ok => { if (ok?.[0]) { S.cv = ok[0].path || '/_blob/' + ok[0].id; await save('site/settings', S); toast('CV updated'); dash() } });
  $('#st-level').oninput = e => { S.musicLevel = +e.target.value }; wire(o, 'music', async f => { if (!/mpeg|mp3/.test(f.type)) throw Error('Choose an MP3 file'); return assets.upload(f) })(async ok => { if (ok?.[0]) { S.music = ok[0].path || '/_blob/' + ok[0].id; if (await save('site/settings', S)) toast('Music updated'); dash() } }); if ($('#st-violin')) $('#st-violin').onclick = async () => { S.music = ''; await save('site/settings', S); dash() };
  if ($('#st-sig')) $('#st-sig').onclick = async () => { S.logo = ''; await save('site/settings', S); dash() }; $('#st-ok').onclick = async () => { if (await save('site/settings', S)) toast('Saved') }; $('#st-pw').onclick = () => login(true);
}
}
