import { buildFiles, version } from "virtual:typed-sw-extras";

declare let self: ServiceWorkerGlobalScope;

const CACHE = `banger-${version}`;
const PAGE = "/";
// The page and what it loads. The demo video is fetched only when played.
const ASSETS = [
  PAGE,
  ...buildFiles.filter((file) => !file.endsWith(".html")),
  "/favicon.svg",
  "/disclaimer.html",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  // Past the HTTP cache: a page it still holds from the previous deploy must not be stored.
  const requests = ASSETS.map((asset) => new Request(asset, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // The query is left out of the key: every search gets the same cached page, never the network.
  const key = url.pathname;
  if (!ASSETS.includes(key)) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(key)) ?? fetch(request);
    })(),
  );
});
