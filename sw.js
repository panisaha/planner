const CACHE_NAME = "my-planner-shell-v40";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./styles/global.css", "./styles/themes.css", "./styles/components.css",
  "./styles/pages.css", "./styles/rtl.css", "./styles/ltr.css",
  "./shared/app.js", "./shared/pages.js", "./shared/identity.js", "./shared/store.js",
  "./shared/theme.js", "./shared/language.js", "./shared/messages.js",
  "./shared/navigation.js", "./shared/router.js", "./shared/eitaa.js",
  "./shared/onboarding.js", "./shared/notifications.js",
  "./shared/date.js", "./shared/icons.js", "./shared/modal.js",
  "./shared/search.js", "./shared/settings.js",
  "./locales/fa.json", "./locales/en.json", "./assets/icons/app-icon.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(
    ASSETS.map(path => new URL(path, self.registration.scope).toString())
  )).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("my-planner-") && key !== CACHE_NAME)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () =>
      (await caches.match(new URL("./index.html", self.registration.scope))) ||
      Response.error()
    ));
    return;
  }
  event.respondWith(caches.match(request).then(cached => {
    const network = fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    });
    return cached || network;
  }));
});

self.addEventListener("notificationclick", event => {
  const target = new URL(event.notification.data?.url || "./#/fa/home", self.registration.scope).toString();
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("navigate" in client) await client.navigate(target);
      await client.focus();
      return;
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
