// Service worker: o'rnatish + push bildirishnomalar. Hech narsa keshlanmaydi.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Rhythm", body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const visible = list.filter((c) => c.visibilityState === "visible");
      // Ilova ochiq bo'lsa: ovozni sahifa o'zi (tanlangan melodiya) chaladi, tizim ovozi o'chiriladi
      visible.forEach((c) => c.postMessage({ type: "reminder", kind: data.kind || "habit" }));
      await self.registration.showNotification(data.title || "Rhythm", {
        body: data.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: data.tag,
        silent: visible.length > 0,
        data: { url: data.url || "/" },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.navigate(url).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
