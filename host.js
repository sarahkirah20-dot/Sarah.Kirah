/* GitHub Pages copy: reads the content that the Hostinger site published (state.json, refreshed by the sync job).
   Editing happens only on the Hostinger site, so the admin panel is hidden here. */
window.Host = (() => {
  let state = null; const subs = [];
  const load = fetch('state.json', { cache: 'no-cache' }).then(r => r.json()).then(s => state = s).catch(() => state = null);
  const snap = (id, v) => ({ id, exists: v != null, data: () => v, metadata: { fromCache: false } });
  const docs = c => Object.entries(state?.[c] || {}).map(([k, v]) => snap(k, v));
  const no = async () => { throw Error('Editing is on the main site.') };
  const db = { doc: p => { const [c, id] = p.split('/'); return { async get() { await load; return snap(id, state?.[c]?.[id]) }, set: no, delete: no } },
    collection: c => ({ onSnapshot(f) { subs.push([c, f]); load.then(() => state && f({ docs: docs(c) })); return () => { } } }) };
  window.claude = { use: async n => ({ db, assets: { upload: no }, user: { isOwner: async () => false, id: async () => null } })[n] || null };
  document.addEventListener('DOMContentLoaded', () => { const b = document.getElementById('admin'); if (b) b.hidden = true });
  return { static: true, status: async () => ({ ready: true, logged: false }), login: no, logout: async () => { } };
})();
