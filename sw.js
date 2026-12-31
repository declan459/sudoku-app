
const PREFIX = "sudoku-shell-";
const CACHE = PREFIX + "v0.3.0";

const FILES = [
    "./",
    "./index.html",
    "./manifest.json"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE).then(async cache => {
            await cache.addAll(FILES);

            try {
                await cache.add("./icon.png");
            } catch {
                // The icon is optional.
            }

            await self.skipWaiting();
        })
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key =>
                    key.startsWith(PREFIX) &&
                    key !== CACHE
                ).map(key =>
                    caches.delete(key)
                )
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    const scope = new URL(
        self.registration.scope
    );

    if (url.origin !== scope.origin ||
        !url.pathname.startsWith(scope.pathname)) {
        return;
    }

    const indexURL = new URL(
        "index.html",
        scope
    ).href;

    if (
        request.mode === "navigate" &&
        (
            url.pathname === scope.pathname ||
            url.pathname === new URL(indexURL).pathname
        )
    ) {

        event.respondWith(
            fetch(request)
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Offline");
                    }

                    return response;
                })
                .catch(() =>
                    caches.open(CACHE).then(
                        cache => cache.match(indexURL)
                    )
                )
        );

        return;
    }

    const shellFiles = [
        ...FILES,
        "./icon.png"
    ].map(file => new URL(file, scope).href);

    if (shellFiles.includes(url.href)) {
        event.respondWith(
            caches.open(CACHE).then(cache =>
                cache.match(request)
                    .then(response =>
                        response || fetch(request)
                    )
            )
        );
    }
});
