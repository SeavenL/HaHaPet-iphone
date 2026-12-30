/* HaHa Baby v9.0 - Offline Service Worker */
const CACHE_NAME = 'hahababy-v9-pwa-1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './js/data.js',
  './js/audio.js',
  './js/storage.js',
  './js/mic.js',
  './js/renderer.js',
  './js/app.js',
  './assets/cover.png',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/music/home.wav',
  './assets/music/park.wav',
  './assets/music/shop.wav',
  './assets/music/sleep.wav',
  './assets/voice/ball_play.wav',
  './assets/voice/bath.wav',
  './assets/voice/bye.wav',
  './assets/voice/clean.wav',
  './assets/voice/clean_sparkle.wav',
  './assets/voice/dad_visit.wav',
  './assets/voice/dress_up.wav',
  './assets/voice/eat_choco.wav',
  './assets/voice/eat_durian.wav',
  './assets/voice/eat_fav.wav',
  './assets/voice/eat_icecream.wav',
  './assets/voice/eat_slow.wav',
  './assets/voice/gift.wav',
  './assets/voice/good_morning.wav',
  './assets/voice/mom_visit.wav',
  './assets/voice/park_seesaw.wav',
  './assets/voice/park_slide.wav',
  './assets/voice/pet.wav',
  './assets/voice/play_happy.wav',
  './assets/voice/scooter.wav',
  './assets/voice/shop.wav',
  './assets/voice/shop_buy.wav',
  './assets/voice/sick_med.wav',
  './assets/voice/sleep_snore.wav',
  './assets/voice/study.wav',
  './assets/voice/tired.wav',
  './assets/voice/welcome.wav',
  './assets/voice/win.wav'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
