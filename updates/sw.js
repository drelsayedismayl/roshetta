/* Service worker: يشتغل أوفلاين + تحديثات آمنة.
   لما تغيّر أي ملف ضروري ارفع رقم الإصدار هنا (VERSION) عشان الأجهزة تحدّث نفسها. */
/* الإشعارات: الـ service worker بيعرض الإشعار بنفسه (من غير ما يعتمد على مكتبة Firebase)،
   وده أضمن على الآيفون لأنه بيشترط إن كل رسالة توصل تتعرض فورًا. */
self.addEventListener('push', e => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (_) { try { p = { notification: { body: e.data.text() } }; } catch (__) {} }
  const n = p.notification || {}, d = p.data || {};
  const link = (p.fcmOptions && p.fcmOptions.link) || n.click_action || d.url || self.registration.scope;
  const opts = { body: n.body || d.body || '', icon: n.icon || 'icons/icon-192.png', badge: 'icons/favicon-48.png', dir: 'rtl', lang: 'ar', data: { url: link } };
  if (n.image) opts.image = n.image;
  e.waitUntil(self.registration.showNotification(n.title || d.title || 'روشتة', opts));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  let internal = true;
  try { internal = new URL(url, self.registration.scope).origin === self.location.origin; } catch (_) {}
  if (!internal) { e.waitUntil(self.clients.openWindow(url)); return; } /* لينك خارجي (فيديو يوتيوب) بيتفتح لوحده */
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) { return c.focus().then(w => { if (w && /[?&]med=/.test(url) && 'navigate' in w) return w.navigate(url); }); } }
    return self.clients.openWindow(url);
  }));
});
const VERSION = 'v2026.12.23a';
const CACHE = 'pharma-' + VERSION;
/* ملفات أساسية بتتحمّل أول ما التطبيق يتثبّت، كل ملف لوحده (لو واحد ناقص مش بيبوّظ الباقي) */
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'data/content.json', 'data/brands.json', 'images/dr.jpg',
  'firebase-config.js', 'account.js', 'onboard.js', 'drugs.js', 'streak.js', 'icons.js', 'qbank.js', 'skin.js', 'data/derm.json', 'data/cosmo.json', 'data/qbank.json',
  'icons/icon-192.png', 'icons/favicon-48.png', 'icons/apple-touch-icon.png'];

const strip = u => { const x = new URL(u, self.location); return x.origin + x.pathname; };

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u =>
    fetch(new Request(u, { cache: 'reload' })).then(r => { if (r && r.ok) return c.put(strip(u), r); }).catch(() => {})
  ))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pharma-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* الصفحة والمحتوى والسكريبتات: الأحدث من النت لو متاح، ولو مفيش نت (أو النت بطيء) من الجهاز */
async function networkFirst(req, isNav) {
  const cache = await caches.open(CACHE);
  const key = strip(req.url);
  const net = fetch(req).then(r => { if (r && r.ok) cache.put(key, r.clone()); return r; });
  let cached = await cache.match(req, { ignoreSearch: true });
  if (!cached && isNav) cached = (await cache.match('index.html')) || (await cache.match('./'));
  if (!cached) { try { return await net; } catch (e) { return Response.error(); } }
  return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), 4000))]);
}
/* الصور والخطوط: من الجهاز أولًا وتتحدّث في الخلفية */
async function swr(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone()); return r; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(swr(req)); return; }
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/files/') > -1) return; /* الكتب الكبيرة (PDF) ماتتخزنش تلقائي */
  const isNav = req.mode === 'navigate';
  const nf = isNav || url.pathname.endsWith('/') || /\.(html|js|json|webmanifest)$/.test(url.pathname);
  e.respondWith(nf ? networkFirst(req, isNav) : swr(req));
});
