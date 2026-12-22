// СВЕМА LAB :: Service Worker
// Нужен ТОЛЬКО для того, чтобы браузер (Chrome/Edge/Android) считал сайт
// "устанавливаемым" и показал нативный промпт (событие beforeinstallprompt).
// Заодно даёт офлайн-работу приложения после первого визита.
//
// Важно: Service Worker регистрируется только по HTTPS или на localhost.
// На file:// (открытие index.html двойным кликом) он не активируется —
// это ограничение браузеров, а не баг. Смотри README в архиве.

const CACHE_NAME = 'svema-lab-v63'; // бампать при каждом деплое новой версии
const APP_SHELL = [
  './assets/desk/controls.js',
  './assets/desk/fields.js',
  './assets/desk/map.js',
  './assets/desk/icons.js',
  './assets/desk/desk.js',
  './assets/desk/geometry.js',
  './assets/desk/desktop.css',
  './assets/desk/stage.css',
  './assets/desk/films.css',
  './assets/desk/inspector.css',
  './assets/desk/mobile.css',
  './assets/desk/actions.css',
  './assets/desk/panels.css',
  './assets/desk/widgets.css',
  './assets/desk/values.js',
  './assets/desk/routes.js',
  './assets/desk/finder.js',
  './assets/desk/panels.js',
  './assets/desk/touch-preview.js',
  './assets/desk/handset.js',
  './assets/desk/handset.css',
  './assets/desk/color.css',
  './assets/desk/color.js',
  './assets/desk/color-workspace.js',
  './assets/engine/color-lab.js',
  './assets/editions/collection.js',
  './assets/editions/forms.js',
  './assets/editions/inks.js',
  './assets/editions/second.js',
  './assets/editions/studies.js',
  './assets/editions/layout.js',
  './assets/editions/shelf.js',
  './assets/styles/editions.css',
  './assets/styles/press.css',
  './assets/letters/type.js',
  './assets/letters/metal.js',
  './assets/letters/paper.js',
  './assets/letters/press.js',
  './assets/preview.js',
  './assets/data/stock.js','./assets/stock-ui.js','./assets/styles/stock.css',
  './assets/rails.js','./assets/surface24.js','./assets/scans25.js',
  './assets/styles/darkroom.css','./assets/mount.js','./assets/printing.js','./assets/darkroom.js','./assets/monitor.js',
  './index.html','./assets/styles/poster.css','./assets/poster.js','./assets/proof.js','./assets/styles/proof.css','./assets/warp.js','./assets/styles/warp.css','./assets/frames23.js','./assets/styles/archive20.css','./assets/experimental.js','./assets/experiment-ui.js','./assets/styles/experiment.css',
  './assets/process.js','./assets/studio.js','./assets/optics.js','./assets/studio.css','./assets/negative.js',  './assets/rebates16.js', './assets/styles/collection.css', './assets/film-print.js',   
  './assets/styles/rebate.css',
  './assets/styles/folio.css',
  './assets/passport.js',
  './assets/styles/edition.css',
  './assets/interface.js',
  './assets/styles/interface.css',
  './carousel.html','./assets/zine.js','./assets/zine-render.js','./assets/styles/zine.css',
  './assets/app.js',
  './assets/batch.js',
  './assets/crop.js',
  './assets/raw.js',
  './assets/pwa.js',
  './assets/histogram.js',
  './assets/vendor/libraw/index.js',
  './assets/vendor/libraw/worker.js',
  './assets/vendor/libraw/libraw.js',
  './assets/vendor/libraw/libraw.wasm',
  './assets/data/film-data.js',
  './assets/engine/masks.js',
  './assets/engine/filmResponse.js',
  './assets/engine/developer.js',
  './assets/engine/pushpull.js',
  './assets/engine/grain.js',
  // acutance.js раньше отсутствовал в списке: при офлайне/после установки
  // модуль не кешировался, FilmEngine.Acutance оказывался undefined и рендер
  // падал на первом же кадре (core.js вызывает FilmEngine.Acutance.render).
  './assets/engine/acutance.js',
  './assets/engine/uniformity.js',
  './assets/engine/halationBloom.js',
  './assets/engine/noise.js',
  './assets/engine/defects.js',
  './assets/engine/lut.js',
  './assets/engine/lens.js','./assets/engine/sensitometry.js','./assets/advanced.js','./assets/styles/advanced.css','./assets/engine/core.js',
  './assets/styles/base.css',
  './assets/styles/layout.css',
  './assets/styles/components.css',
  './assets/styles/modules.css',
  './assets/styles/studio.css',
  './assets/styles/carousel.css',
  './assets/styles/editor-theme.css',
  './assets/manifest.json',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // addAll падает целиком, если хоть один файл не отдался (404) — тогда
      // service worker вообще не установится и останется висеть старая версия.
      // Поэтому кешируем по одному и игнорируем отдельные неудачи.
      .then((cache) => Promise.all(
        APP_SHELL.map((url) => cache.add(new Request(new URL(url,self.location.href),{cache:'reload'})).catch(() => null))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => /^svema-lab-v\d+$/.test(k) && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// HTML (навигация) — сначала сеть, кеш только как офлайн-фолбэк. Иначе
// cache-first на index.html навсегда оставлял у пользователя старую версию
// разметки, и новые скрипты к ней уже не подходили.
// Остальное (стили/скрипты/иконки) — cache-first, как и раньше.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // внешние ссылки не трогаем

  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
    })
  );
});
