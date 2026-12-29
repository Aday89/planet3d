// Интернет үзілсе де ойын ашылсын: бұрын ашылған бет, сурет, дыбыс телефонда қалады.
// Интернет болса, бәрі желіден алынады, сондықтан жаңа нұсқа кешікпейді.
const C = 'planet-1', HOME = new URL('./index.html', location).href, wait = (p, ms) => new Promise((r, j) => { const t = setTimeout(() => j(Error('slow')), ms); p.then(v => { clearTimeout(t); r(v); }, e => { clearTimeout(t); j(e); }); });
const mine = u => u.origin === location.origin && u.href.startsWith(new URL('./', location).href) && !/\/(v\.json|sw\.js)$/.test(u.pathname);
async function put(key, res) { if (!res || res.status !== 200 || res.redirected && key === HOME) return; const c = await caches.open(C); await c.put(key, res); const v = new URL(key).searchParams.get('v'); if (v) for (const k of await c.keys()) { const q = new URL(k.url); if (q.pathname === new URL(key).pathname && q.searchParams.has('v') && q.searchParams.get('v') !== v) await c.delete(k); } }
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('planet-') && k !== C) await caches.delete(k); await clients.claim(); })()));
self.addEventListener('message', e => { if (e.data && e.data.keep) e.waitUntil((async () => { const c = await caches.open(C); for (const s of [HOME, ...e.data.keep]) try { const u = new URL(s); u.hash = ''; if (!mine(u) || await c.match(u.href)) continue; await put(u.href, await fetch(u.href, { cache: 'force-cache' })); } catch {} })()); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || !mine(u) || r.headers.has('range')) return;
  const nav = r.mode === 'navigate', key = nav ? HOME : u.href; if (nav && !/\/(index\.html)?$/.test(u.pathname)) return;
  e.respondWith((async () => { const c = await caches.open(C), old = await c.match(key); if (old && u.searchParams.has('v') && !nav) return old;
    const net = fetch(r).then(q => { const k = q.clone(); e.waitUntil(put(key, k).catch(() => {})); return q; }); if (!old) return net; net.catch(() => {});
    try { const q = await wait(net, nav ? 5000 : 8000); return q.ok || q.type === 'opaqueredirect' ? q : old; } catch { return old; } })());
});
