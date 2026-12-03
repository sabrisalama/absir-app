// يحفظ ملفات الواجهة والمكتبات فقط (لا يحفظ بيانات مالية). بيانات الأوفلاين تُحفظ في IndexedDB على الجهاز.
// استراتيجية: الكاش أولاً (فتح فوري حتى بدون إنترنت أو مع إنترنت ضعيف) ثم تحديث الكاش بالخلفية.
const V = 'v199';
const FILES = ['./', 'index.html', 'restaurant.html', 'wholesale.html', 'rep.js', 'qr.js', 'kitchen.js', 'shop.html', 'styles.css', 'app.js', 'extras.js', 'pages.js', 'more.js', 'xlsx.js', 'admin2.js', 'biz.js', 'dlvco.js', 'dlvlink.js', 'alerts.js', 'payin.js', 'vouchers.js','fx.js', 'clinic.js', 'mobile.js', 'inbox.js', 'mail.js', 'storeadmin.js', 'shopkit.js', 'assistant.js','helpkb.js', 'shop.css', 'about.html', 'about.css', 'legal.html', 'about.js', 'siteadmin.js', 'people.js', 'prn.js', 'portal.html', 'store.html', 'common.js', 'config.js', 'track.js', 'manifest.json', 'manifest-delivery.json', 'delivery.html', 'generator.html', 'manifest-generator.json', 'gen.js', 'theme.js', 'install.js', 'icon-192.png', 'icon-512.png', 'logo.svg', 'logo-bw.svg'];
const CDN_FILES = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'];
const CDN = ['cdn.jsdelivr.net', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const clean = async r => (r && r.redirected) ? new Response(await r.blob(), { status: 200, headers: r.headers }) : r;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(async c => { await Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).then(async r => { if (r.ok) await c.put(f, await clean(r)); }).catch(() => {}))); await Promise.all(CDN_FILES.map(f => c.add(f).catch(() => {}))); })); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin && !CDN.includes(u.hostname)) return;
  { const em = e.request.mode === 'navigate' && /^\/(gaza|ps|eg|jo|sa|ae|iq|sy|ye|sd|ly|lb|my)\/?$/.exec(u.pathname);
    if (em) { e.respondWith(Response.redirect(new URL('/?c=' + em[1] + (u.search ? '&' + u.search.slice(1) : ''), location.origin).href, 302)); return; } }
  e.respondWith((async () => {
    const c = await caches.open(V);
    const nav = e.request.mode === 'navigate', pth = u.pathname, root = pth === '/' || pth.endsWith('/index.html') || !pth.slice(1).includes('.') && pth.endsWith('/');
    const hit = await c.match(e.request, { ignoreSearch: true }) || (nav && !root && !pth.endsWith('.html') && await c.match(pth.replace(/^\//, '') + '.html')) || (nav && root ? await c.match('index.html') : null);
    const net = fetch(nav ? new Request(e.request.url, { credentials: 'same-origin' }) : e.request).then(async r => { r = await clean(r); if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; });
    if (hit) { net.catch(() => {}); return hit; }
    try { return await net; } catch { return new Response('', { status: 504 }); }
  })());
});

self.addEventListener('notificationclick', e => { e.notification.close(); const u = (e.notification.data && e.notification.data.url) || './'; e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { for (const c of l) { if ('focus' in c) return c.focus(); } return clients.openWindow(u); })); });
