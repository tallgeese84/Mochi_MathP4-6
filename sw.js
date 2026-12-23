/* Release-scoped offline shell. Updates never navigate an open learning session. */
const VERSION = '7.27.1';
const PREFIX = 'mochi:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const CORE = ["./index.html","./manifest.webmanifest","./euna-avatar.webp","./family/class.css?v=6","./family/level.css?v=6","./family/writer.js?v=6","./family/pinyin.js?v=6","./family/tone-voices.js?v=6","./family/tone-engine.mjs?v=6","./family/tone-capture.js?v=6","./family/base.js?v=6","./family/bridge.js?v=6","./family/p3.js?v=6","./family/p5.js?v=6","./family/p6.js?v=6","./family/read.js?v=6","./family/tone-core.js?v=1","./mochi-home-scene.js?v=7.27.1","./mochi-home-cat.js?v=7.27.1","./mochi-toon-cat-data.js?v=7.27.1","./mochi-greet.js?v=7.27.1","./vendor/three-r180/three.module.js","./vendor/three-r180/three.core.js","./vendor/three-r180/GLTFLoader.js","./vendor/three-r180/BufferGeometryUtils.js","./models/cat-cottage.glb?v=7.27.1","./models/cat-tree.glb?v=7.27.1","./science-body.webp","./science-cart.webp","./science-heat.webp","./science-plant.webp","./science-pond.webp","./course/assets/inquiry-workbench.webp","./course/assets/living-world.webp","./course/assets/maths-workbench.webp","./course/assets/plant-study.webp","./course/assets/science-bench.webp","./course/assets/water-landscape.webp","./apple-touch-icon.png?v=7.27.1","./favicon.png?v=7.27.1","./vendor/fonts/nunito.woff2","./vendor/fonts/dm-sans.woff2","./tutor.css?v=7.27.1","./studio.css?v=7.27.1","./science.css?v=7.27.1","./responsive.css?v=7.27.1","./lesson-layout.css?v=7.27.1","./course.css?v=7.27.1","./geometry.css?v=7.27.1","./entrance.css?v=7.27.1","./contest.css?v=7.27.1","./science-path.css?v=7.27.1","./today.css?v=7.27.1","./learning-goals.css?v=7.27.1","./teaching.css?v=7.27.1","./planner.css?v=7.27.1","./mochi-home.css?v=7.27.1","./cat-friends.css?v=7.27.1","./mochi-ux.css?v=7.27.1","./ux.css?v=7.27.1","./family/level-items.js?v=6","./family/level-core.js?v=6","./family/level-ui.js?v=6","./family/decode.js?v=6","./family/tone-mic.js?v=6","./family/tone-coach.js?v=6","./family/oral.js?v=6","./family/adaptive.js?v=6","./family/chinese.js?v=6","./grownup-gate.js?v=7.27.1","./course-data.js?v=7.27.1","./teaching-core.js?v=7.27.1","./course-core.js?v=7.27.1","./geometry-bridge.js?v=7.27.1","./geometry-visuals.js?v=7.27.1","./geometry-lab.js?v=7.27.1","./circle-bridge.js?v=7.27.1","./dsa-extension.js?v=7.27.1","./dsa-numbers.js?v=7.27.1","./dsa-puzzles.js?v=7.27.1","./dsa-contest.js?v=7.27.1","./paper-practice.js?v=7.27.1","./entrance-data.js?v=7.27.1","./entrance-figures.js?v=7.27.1","./entrance-bank.js?v=7.27.1","./hcis-prep.js?v=7.27.1","./tutor-guard.js?v=7.27.1","./tutor-pilot-core.js?v=7.27.1","./thinking-core.js?v=7.27.1","./focus-skills.js?v=7.27.1","./path-core.js?v=7.27.1","./entrance-core.js?v=7.27.1","./contest-core.js?v=7.27.1","./science-path-data.js?v=7.27.1","./science-discovery-data.js?v=7.27.1","./science-path-figures.js?v=7.27.1","./science-path-rev2.js?v=7.27.1","./science-path-rev4.js?v=7.27.1","./science-path-sx.js?v=7.27.1","./science-practice.js?v=7.27.1","./science-writing.js?v=7.27.1","./science-path-bank.js?v=7.27.1","./science-path-core.js?v=7.27.1","./quick-checks.js?v=7.27.1","./wide-reading.js?v=7.27.1","./bar-models.js?v=7.27.1","./mochi-buddy.js?v=7.27.1","./path-coach.js?v=7.27.1","./tutor-pilot-ui.js?v=7.27.1","./tutor-nudge.js?v=7.27.1","./thinking-ui.js?v=7.27.1","./tutor-pilot.css?v=7.27.1","./planner-core.js?v=7.27.1","./learning-goals-core.js?v=7.27.1","./cat-friends-core.js?v=7.27.1","./course-visuals.js?v=7.27.1","./reasoning.js?v=7.27.1","./learning.js?v=7.27.1","./question-bank.js?v=7.27.1","./challenge-bank.js?v=7.27.1","./transfer-bank.js?v=7.27.1","./adaptive-repair.js?v=7.27.1","./app.js?v=7.27.1","./input-mode.js?v=7.27.1","./study-ui.js?v=7.27.1","./science-core.js?v=7.27.1","./science-scenes.js?v=7.27.1","./science-ui.js?v=7.27.1","./learning-review.js?v=7.27.1","./studio.js?v=7.27.1","./responsive.js?v=7.27.1","./review-ui.js?v=7.27.1","./network.js?v=7.27.1","./cloud-sync.js?v=7.27.1","./cloud-backup.js?v=7.27.1","./drive-mirror.js?v=7.27.1","./course-ui.js?v=7.27.1","./teaching-ui.js?v=7.27.1","./planner-ui.js?v=7.27.1","./mochi-home-core.js?v=7.27.1","./mochi-home-ui.js?v=7.27.1","./mochi-room.js?v=7.27.1","./cat-friends-ui.js?v=7.27.1","./ux-kit.js?v=7.27.1","./ux-celebrate.js?v=7.27.1","./readiness-ui.js?v=7.27.1","./contest-ui.js?v=7.27.1","./school-methods.js?v=7.27.1","./entrance-ui.js?v=7.27.1","./writing-review.js?v=7.27.1","./science-path-ui.js?v=7.27.1","./nightly-plan-core.js?v=7.27.1","./today-core.js?v=7.27.1","./quest-core.js?v=7.27.1","./today-ui.js?v=7.27.1","./learning-goals-ui.js?v=7.27.1","./nightly-plan.js?v=7.27.1","./ux-shell.js?v=7.27.1","./classroom.css?v=7.27.1","./study-hills.svg?v=7.27.1","./mochi-flat.svg","./mochi-flat-avatar.svg?v=7.27.1","./mochi-flat.svg?v=7.27.1"]; // Generated from index.html.
const home = new URL('./index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Never delete another app's caches on the shared github.io origin.
    await Promise.all((await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
async function navigation(request) {
  const cache = await caches.open(CACHE);
  const controller = new AbortController();
  let timer;
  try {
    const response = await Promise.race([
      fetch(request, {cache:'no-cache', signal:controller.signal}),
      new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(Error('Navigation timed out')); }, 4000); })
    ]);
    if (!response.ok) throw Error('Navigation unavailable');
    if (response.headers.get('content-type')?.includes('text/html')) {
      try { await cache.put(home, response.clone()); } catch (_) {}
    }
    return response;
  } catch (_) {
    return await cache.match(home) || new Response('Mochi is offline. Connect once to download this version.', {status:503,headers:{'Content-Type':'text/plain'}});
  } finally { clearTimeout(timer); }
}
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    // Old shell bookmarks must reach their redirect, not replace the offline home.
    if (url.pathname === new URL(self.registration.scope).pathname || url.pathname === new URL(home).pathname) event.respondWith(navigation(request));
    return;
  }
  // The optional neural pitch runtime is saved on first use. It should
  // never delay the rest of the classroom installing or opening.
  const toneAsset = url.href.startsWith(self.registration.scope + 'vendor/swift-f0/') && /\.(?:mjs|wasm|onnx)$/.test(url.pathname);
  if (!toneAsset && !/\.(?:m?js|css|png|webp|svg|woff2?|webmanifest|glb)$/.test(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(request);
    if (hit) return hit;
    const response = await fetch(request);
    if (response.ok) { try { await cache.put(request, response.clone()); } catch (_) {} }
    return response;
  })());
});
