/* BlackBoy Fortune service worker.
   Raise VERSION every time you change any site file, so phones drop the old copy. */
const VERSION = 'bbf-v7';                                   // name of this cache generation
const PAGES = ['index.html','shop.html','who-we-are.html','our-story.html','blog.html','reviews.html','account.html','faq.html'];
const ASSETS = [
  'home.css','shop.css','who-we-are.css','our-story.css','blog.css','reviews.css',
  'home.js','shop.js','who-we-are.js','our-story.js','blog.js','reviews.js','manifest.json','fonts.css','bbf-install.js','bbf-core.js','bbf-app.js','bbf-theme.css','products.js','reviews-data.js',
  'assets/fonts/inter-latin-500-normal.woff2','assets/fonts/inter-latin-600-normal.woff2','assets/fonts/inter-latin-700-normal.woff2','assets/fonts/inter-latin-ext-500-normal.woff2','assets/fonts/inter-latin-ext-600-normal.woff2','assets/fonts/inter-latin-ext-700-normal.woff2','assets/fonts/montserrat-latin-700-normal.woff2','assets/fonts/montserrat-latin-800-normal.woff2','assets/fonts/montserrat-latin-900-normal.woff2','assets/fonts/montserrat-latin-ext-700-normal.woff2','assets/fonts/montserrat-latin-ext-800-normal.woff2','assets/fonts/montserrat-latin-ext-900-normal.woff2',
  'assets/img/products/cap-black.jpg','assets/img/products/cap-green.jpg','assets/img/products/cap-navy.jpg','assets/img/products/cap-red.jpg','assets/img/products/jorts-black.jpg','assets/img/products/skirt-black.jpg','assets/img/products/skirt-purple.jpg','assets/img/products/sleeveless-black.jpg','assets/img/products/sleeveless-white.jpg','assets/img/products/sweater-collar-black.jpg','assets/img/products/sweater-collar-green.jpg','assets/img/products/sweater-collar-orange.jpg','assets/img/products/sweater-collar-white.jpg','assets/img/products/sweater-plain-black.jpg','assets/img/products/sweater-plain-cream.jpg','assets/img/products/tee-black.jpg','assets/img/products/tee-purple.jpg','assets/img/products/tee-white.jpg','assets/img/products/tracksuit-black.jpg','assets/img/products/tracksuit-green.jpg','assets/img/products/tracksuit-lavender.jpg','assets/img/products/tracksuit-navy.jpg','assets/img/products/tracksuit-white.jpg',
  'assets/img/logo.png','assets/img/logo-white.png','assets/img/logo-black.png','assets/img/logo-gold.png',
  'assets/img/icon-192.png','assets/img/icon-512.png','assets/img/apple-touch-icon.png',
  'assets/img/street-bridge.jpg','assets/img/three-friends.jpg','assets/img/group-studio.jpg',
  'assets/img/caps-flatlay.jpg','assets/img/two-friends-tree.jpg','assets/img/rack-shop.jpg',
  'assets/img/tracksuit.jpg','assets/img/collar-sweater.jpg','assets/img/plain-tee.jpg'
];

self.addEventListener('install', event => {                 // runs once when a new worker is found
  event.waitUntil(
    caches.open(VERSION).then(cache =>                      // open this version's cache
      Promise.all([...PAGES, ...ASSETS].map(url =>          // add every file on its own...
        cache.add(url).catch(() => {})))                    // ...so one missing file can't break the install
    ).then(() => self.skipWaiting())                        // activate right away instead of waiting
  );
});

self.addEventListener('activate', event => {                // runs when the new worker takes over
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))  // delete old versions
    ).then(() => self.clients.claim())                      // control open pages immediately
  );
});

self.addEventListener('fetch', event => {                   // runs for every request the pages make
  const req = event.request;
  if (req.method !== 'GET') return;                         // only cache plain page/file loads
  if (req.headers.has('range')) return;                     // video seeking uses range requests: let the network handle it
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;               // ignore other sites (WhatsApp, exchange rates etc.)

  if (req.mode === 'navigate') {                            // a page was opened
    event.respondWith(
      fetch(req).then(res => {                              // online: get the newest page...
        const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;  // ...and keep a copy
      }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))  // offline: saved page, else home
    );
    return;
  }

  event.respondWith(                                        // images, CSS, JS, fonts: saved copy first (fast)
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }  // save new files as they are used
      return res;
    }))
  );
});
