const CACHE = "cube-solver-v1";

const FILES = [
    "./",
    "index.html",
    "style.css",
    "manifest.webmanifest",
    "model/cubeState.js",
    "model/cubeError.js",
    "model/cubieCube.js",
    "solver/solver.js",
    "ui/solutionPlayer.js",
    "ui/colorCube.js",
    "ui/faceViewport.js",
    "ui/colorEditor.js",
    "ui/cameraScanner.js",
    "ui/appStorage.js",
    "simulator/index.html",
    "simulator/style.css",
    "simulator/mobile.css",
    "simulator/src/viewport.js",
    "simulator/src/items/cube.js",
    "simulator/src/items/cubie.js",
    "simulator/src/math/utils.js",
    "simulator/src/primitives/point.js",
    "simulator/src/primitives/point3d.js",
    "simulator/src/primitives/polygon.js",
    "simulator/img/rubik.png",
    "simulator/img/left-arrow.png",
    "simulator/img/right-arrow.png",
    "simulator/img/settings.png",
    "simulator/img/camera.png",
    "simulator/img/scramble.png",
    "icons/rubik192.png",
    "icons/rubik512.png"
];

self.addEventListener("install", (evt) => {
    evt.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
    self.skipWaiting();
});

self.addEventListener("activate", (evt) => {
    evt.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k != CACHE).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", (evt) => {
    if (evt.request.method != "GET") {
        return;
    }
    evt.respondWith(
        fetch(evt.request)
            .then((response) => {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(evt.request, copy));
                return response;
            })
            .catch(() => caches.match(evt.request))
    );
});
