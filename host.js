/* GitHub Pages: the admin panel saves straight to this site's GitHub repository.
   Visitors read state.json. The owner logs in with a GitHub key (fine-grained token with Contents: read and write
   on this one repository); the key stays in her browser only and is sent only to api.github.com.
   Saving rewrites state.json in one commit; uploads become files in uploads/. GitHub Pages republishes in about a minute. */
window.Host = (() => {
  const REPO = 'sarahkirah20-dot/Sarah.Kirah', API = 'https://api.github.com/repos/' + REPO, K = 'kirahGithubKey';
  let state = null, ok = null; const subs = [], preview = new Map();
  const key = () => { try { return localStorage.getItem(K) || '' } catch { return '' } };
  const setKey = v => { try { v ? localStorage.setItem(K, v) : localStorage.removeItem(K) } catch { } };
  async function gh(path, o = {}, raw) {
    const r = await fetch(API + path, { ...o, cache: 'no-store', headers: { Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', Authorization: 'Bearer ' + key(), 'X-GitHub-Api-Version': '2022-11-28', ...(o.body ? { 'Content-Type': 'application/json' } : {}) } });
    if (!r.ok) {
      const j = await r.json().catch(() => ({})), e = Error(r.status === 401 ? 'That key doesn’t work. It may have expired: make a new one on GitHub and log in again.'
        : r.status === 403 || r.status === 404 ? 'That key can’t save this site. Give it “Contents: Read and write” on the Sarah.Kirah repository.'
        : r.status === 409 || r.status === 422 ? 'Someone saved at the same moment. Try again.' : (j.message || 'GitHub did not answer. Check your connection and try again.'));
      e.status = r.status; throw e;
    }
    return raw ? r.text() : r.json();
  }
  const toB64 = async b => { const u = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b) }); return u.slice(u.indexOf(',') + 1) };
  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
  async function remote() { // newest content straight from the repository, with the version GitHub needs to save over it
    const m = await gh('/contents/state.json?ref=main'), text = m.content && m.encoding === 'base64' ? new TextDecoder().decode(Uint8Array.from(atob(m.content.replace(/\s/g, '')), c => c.charCodeAt(0))) : await gh('/contents/state.json?ref=main', {}, true);
    return { data: JSON.parse(text), sha: m.sha };
  }
  async function check() { if (ok !== null || !key()) return ok = ok ?? false; try { const r = await gh(''); ok = !!r.permissions?.push } catch { ok = false } return ok }
  const snap = (id, v) => ({ id, exists: v != null, data: () => v, metadata: { fromCache: false } });
  const docs = c => Object.entries(state?.[c] || {}).map(([k, v]) => snap(k, v)), fire = c => subs.filter(s => s[0] === c).forEach(s => s[1]({ docs: docs(c) }));
  const pub = () => fetch('state.json', { cache: 'no-cache' }).then(r => r.json());
  const load = (key() ? check().then(y => y ? remote().then(r => r.data) : pub()) : pub()).catch(() => pub()).then(s => state = s).catch(() => state = null);

  /* saves made close together go out as one commit; each waits for it, so the panel shows any error */
  let ops = new Map(), wait = [], timer = 0, chain = Promise.resolve();
  async function flush() {
    const mine = ops, w = wait; ops = new Map(); wait = []; if (!mine.size) return;
    try {
      for (let t = 0; ; t++) {
        const { data, sha } = await remote();
        for (const [p, v] of mine) { const [c, id] = p.split('/'); data[c] ||= {}; if (v == null) delete data[c][id]; else data[c][id] = v }
        const body = JSON.stringify(data), bytes = new TextEncoder().encode(body); let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
        try { await gh('/contents/state.json', { method: 'PUT', body: JSON.stringify({ message: 'Admin: ' + [...mine.keys()].join(', ').slice(0, 120), content: btoa(s), sha, branch: 'main' }) }); break }
        catch (e) { if ((e.status === 409 || e.status === 422) && t < 3) continue; throw e }
      }
      w.forEach(x => x[0]());
    } catch (e) { w.forEach(x => x[1](e)) }
  }
  const queue = (p, v) => new Promise((res, rej) => { ops.set(p, v); wait.push([res, rej]); clearTimeout(timer); timer = setTimeout(() => chain = chain.then(flush), 700) });

  const db = {
    doc: p => { const [c, id] = p.split('/'); return {
      async get() { await load; if (key() && await check()) state = (await remote()).data; return snap(id, state?.[c]?.[id]) },
      async set(v) { if (!(await check())) throw Error('Log in again to save.'); state ||= {}; (state[c] ||= {})[id] = v; fire(c); await queue(p, v) },
      async delete() { if (!(await check())) throw Error('Log in again to save.'); if (state?.[c]) delete state[c][id]; fire(c); await queue(p, null) } } },
    collection: c => ({ onSnapshot(f) { subs.push([c, f]); load.then(() => state && f({ docs: docs(c) })); return () => { } } })
  };
  const assets = { async upload(b) {
    if (!(await check())) throw Error('Log in again to upload.');
    let blob = b, ext = { 'application/pdf': 'pdf', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }[b.type] || 'bin';
    if (/^image\/(png|jpeg|webp)$/.test(b.type)) try { // same settings as the rest of the site: WebP, longest side 2000 px
      const im = await createImageBitmap(b), k = Math.min(1, 2000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const w = await new Promise(r => c.toBlob(r, 'image/webp', .82)); if (w && (w.size < b.size || k < 1)) { blob = w; ext = 'webp' }
    } catch { }
    if (blob.size > 45e6) throw Error('That file is too big. Keep files under 45 MB.');
    const path = 'uploads/' + hex(12) + '.' + ext;
    await gh('/contents/' + path, { method: 'PUT', body: JSON.stringify({ message: 'Upload ' + path, content: await toB64(blob), branch: 'main' }) });
    preview.set(path, URL.createObjectURL(blob)); return { path }; // shown from this browser until GitHub Pages has published it
  } };
  const user = { isOwner: async () => false, id: async () => null };
  window.claude = { use: async n => ({ db, assets, user })[n] || null };
  return {
    github: true, preview,
    status: async () => ({ ready: true, logged: await check() }),
    async login(b) { const v = (b?.pass || '').trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(v)) throw Error('That doesn’t look like a GitHub key. It starts with github_pat_'); setKey(v); ok = null;
      if (!(await check())) { const k = v; setKey(''); ok = null; throw Error(k ? 'That key can’t save this site. Check it is for Sarah.Kirah with “Contents: Read and write”, and that it hasn’t expired.' : 'Paste the key first.') }
      state = (await remote()).data; fire('site'); fire('projects') },
    logout: async () => { setKey(''); ok = false }
  };
})();
