// Minimal service worker: ilovani "o'rnatish" mumkin bo'lishi uchun. Hozircha hech narsa keshlanmaydi.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
