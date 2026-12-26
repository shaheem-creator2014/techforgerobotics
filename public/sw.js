const cacheName = "forge-public-v1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(["/", "/icon96.png", "/icon192.png", "/icon512.png", "/manifest.webmanifest"]),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    u.origin !== location.origin ||
    !(u.pathname === "/" || u.pathname.startsWith("/assets/") || u.pathname.startsWith("/icon"))
  )
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheName);
      const key = u.pathname === "/" ? "/" : e.request;
      if (u.pathname !== "/") {
        const hit = await c.match(key);
        if (hit) return hit;
      }
      try {
        const res = await fetch(e.request);
        if (res.ok && !u.search) await c.put(key, res.clone());
        return res;
      } catch {
        return (await c.match(key)) || Response.error();
      }
    })(),
  );
});
self.addEventListener("message", (e) => {
  if (!Array.isArray(e.data)) return;
  const assets = e.data.filter(
    (s) => typeof s === "string" && s.startsWith(location.origin + "/assets/"),
  );
  e.waitUntil(
    caches.open(cacheName).then((c) =>
      Promise.all(
        [...new Set(assets)].map(async (url) => {
          if (!(await c.match(url))) await c.add(url);
        }),
      ),
    ),
  );
});
