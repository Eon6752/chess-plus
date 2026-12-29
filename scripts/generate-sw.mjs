import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ does not exist. Run vite build first.');
  process.exit(1);
}

function walk(dir, relPrefix = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...walk(full, rel));
    } else if (entry.name !== 'sw.js') {
      results.push(`./${rel}`);
    }
  }
  return results;
}

const files = walk(distDir).sort();
const hash = crypto.createHash('sha256');
for (const rel of files) {
  const full = path.join(distDir, rel.slice(2));
  const stat = fs.statSync(full);
  hash.update(`${rel}:${stat.size}:${stat.mtimeMs}`);
}
const version = hash.digest('hex').slice(0, 12);
const cacheName = `chess-plus-${version}`;

const swSource = `// Chess+ Offline-First Service Worker (auto-generated)
const CACHE_NAME = '${cacheName}';
const PRECACHE_URLS = ${JSON.stringify(['./', ...files], null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cache all critical assets resiliently so a single flaky file never aborts install
      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const req = new Request(url, { cache: 'reload' });
            const res = await fetch(req);
            if (res.ok) await cache.put(url, res);
          } catch {
            // ignore individual fetch failure
          }
        })
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('chess-plus-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only handle same-origin requests (never cache Supabase or Lichess API mutations/queries)
  if (url.origin !== self.location.origin) return;

  // Navigation requests (HTML): Network-first so fresh GitHub Pages updates load immediately, fallback to cached index.html offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match('./index.html');
          return cached || caches.match('./');
        })
    );
    return;
  }

  // Static assets (JS, CSS, Stockfish WASM, puzzles-1000.json, icons): Cache-first, revalidate/populate on miss
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return res;
      });
    })
  );
});
`;

fs.writeFileSync(path.join(distDir, 'sw.js'), swSource, 'utf8');
console.log(`Generated dist/sw.js (${cacheName}) precaching ${files.length} files.`);
