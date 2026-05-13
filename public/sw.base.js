//: PRE-CACHING ///////////////////////////////////////////////////////////////
// ⚠️⚠️⚠️ DON'T REMOVE BELOW LINE 👇👇👇
// --- STATIC_FILES ---

const CACHE_NAME = "v3";
// Install and pre-cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([PRECACHE_URLS, STATIC_FILES].flat());
    })
  );

  // Skip waiting — activate immediately after install
  self.skipWaiting();
});

// Activate: cleanup old caches if needed
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
  );

  // Claim clients — start controlling all open tabs right away
  event.waitUntil(self.clients.claim());
});
//: cache after logging in:
self.addEventListener("message", async (event) => {
  const { type } = event.data || {};
  if (type === "REFRESH_AUTH_CACHE") {
    console.log("[SW] Refreshing auth-protected precache...");
    try {
      const cache = await caches.open(CACHE_NAME);

      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            // Just use fetch() normally — cookies will be sent automatically
            const res = await fetch(url, { credentials: "include" });
            if (res.ok) {
              await cache.put(url, res.clone());
            }
          } catch (err) {
            console.warn("[SW] Failed to refresh:", url, err);
          }
        })
      );

      console.log("[SW] Auth precache refresh done.");
    } catch (err) {
      console.error("[SW] Error updating cache:", err);
    }
  }
});

//: PUSH NOTIF ////////////////////////////////////////////////////////////////
self.addEventListener("push", function (event) {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: data.icon || "/favicon.ico",
      badge: "/badge.png",
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: "2",
      },
    };
    event.waitUntil(self.registration.showNotification(data.title, options));
  }
});

self.addEventListener("notificationclick", function (event) {
  console.info("Notification click received.");
  event.notification.close();
  event.waitUntil(clients.openWindow(""));
});

//: CACHING ///////////////////////////////////////////////////////////////////
/**
 *
 * @param {Request} request
 * @param {Response} response
 */
async function putInCache(request, response) {
  if (request.url.startsWith("chrome-extension")) return;
  if (request.method.toUpperCase() == "POST") return;

  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response);
}

/**
 *
 * @param {Request} request
 */
async function networkFirst(request) {
  try {
    const responseFromNet = await fetch(request);

    putInCache(request, responseFromNet.clone());

    return responseFromNet;
  } catch (err) {
    const responseFromCache = await caches.match(request);

    if (responseFromCache) {
      return responseFromCache;
    }

    return new Response("Network Error Happened.", {
      status: 408,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  event.respondWith(networkFirst(event.request));
});
