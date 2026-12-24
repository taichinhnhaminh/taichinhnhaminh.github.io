// Nhận thông báo khi app đang đóng. Tiếng gọi không kèm nội dung, nên hỏi Google bằng mã riêng của máy này.
importScripts('dia-chi.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

async function news() {
  try {
    const key = await (await (await caches.open('sothuchi-bao')).match('/khoa'))?.text();
    if (!key) return [];
    const stop = new AbortController(); const timer = setTimeout(() => stop.abort(), 12000);
    const r = await (await fetch(SERVER, { method: 'POST', body: JSON.stringify(['note', key]), signal: stop.signal })).json();
    clearTimeout(timer);
    return JSON.parse(r.ok || '[]');
  } catch { return []; }
}
self.addEventListener('push', (e) => e.waitUntil((async () => {
  const list = await news(); // iPhone đòi lần nào cũng phải hiện thông báo, nên không hỏi được thì hiện câu chung
  await self.registration.showNotification('Quản lý tài chính', { body: list.length ? list.join('\n') : 'Có thay đổi mới trong sổ, bấm để xem', icon: 'icon-180.png', badge: 'icon-180.png', ...(!list.length && { tag: 'chung' }) });
})()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    return open.length ? open[0].focus() : self.clients.openWindow('./');
  })());
});
