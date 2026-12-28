// Copia local de Lumo para que se abra sin conexión, también instalada como app.
// La usan los dos service workers: /sw.js (página de inicio) y /editor/sw.js (editor).
//
// - Archivos del sitio: primero internet (así un cambio llega enseguida, como
//   ventas.js) y, si no hay conexión, la última copia guardada.
// - Pyodide y PyMuPDF (jsDelivr): la dirección lleva la versión y nunca cambia,
//   así que se usa la copia guardada. Si cambia la versión en engine.js, cambiarla acá.
// Nunca se guarda /api/ (el motor del editor), /cupo (el permiso de descarga) ni
// nada que no sea GET.
const SHELL_CACHE = 'lumo-sitio-v3';
const PYODIDE_VERSION = 'v0.29.0';
const PYODIDE_CACHE = 'lumo-pyodide-' + PYODIDE_VERSION;
const PYODIDE_PREFIX = 'https://cdn.jsdelivr.net/pyodide/' + PYODIDE_VERSION + '/';

const SHELL = [
  '/', '/en/', '/pt/', '/editor/', '/editor/style.css', '/editor/boot.js', '/editor/app.js', '/editor/pro.js', '/editor/engine.js', '/editor/i18n.js', '/editor/drive.js',
  '/editor/py/editor.py', '/editor/py/api.py', '/ventas.js', '/install.js', '/manifest.webmanifest', '/favicon.svg',
  '/icons/icon-192.png', '/icons/apple-touch-icon.png',
  '/editor/fonts/schibsted-400.woff2', '/editor/fonts/schibsted-500.woff2', '/editor/fonts/schibsted-600.woff2', '/editor/fonts/schibsted-700.woff2',
];

const sameOrigin = (url) => url.origin === location.origin;
const skip = (url) => url.pathname.startsWith('/api/') || url.pathname === '/cupo' || url.pathname.startsWith('/mudanza');
// Los archivos del sitio se guardan sin el ?...: una página (si no, cada enlace con
// parámetros sería una copia nueva, como /editor/?lang=en) y también los scripts con
// versión (i18n.js?v=3): así la copia sirve aunque cambie el número. Igual se pide
// primero a internet con la dirección completa, así que el número sigue sirviendo para
// que un cambio llegue enseguida.
const keyOf = (raw) => {
  const url = new URL(raw, location.href);
  if (sameOrigin(url)) url.search = '';
  url.hash = '';
  return url.href;
};
const keyFor = (request) => keyOf(request.url);
const storable = (res) => res && res.ok && res.type === 'basic' && !res.redirected;

async function putShell(key, res) {
  try { await (await caches.open(SHELL_CACHE)).put(key, res); } catch { /* sin espacio: sigue andando con internet */ }
}

const NAV_TIMEOUT = 6000; // con conexión muy lenta, una página ya guardada se muestra igual

async function networkFirst(request) {
  const network = fetch(request).then((res) => {
    if (storable(res)) putShell(keyFor(request), res.clone());
    return res;
  });
  network.catch(() => {}); // si ya se mostró la copia guardada, un error después no importa
  try {
    if (request.mode !== 'navigate') return await network;
    const saved = (await caches.open(SHELL_CACHE)).match(keyFor(request));
    const slow = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT, 'lento'));
    const first = await Promise.race([network, slow]);
    if (first !== 'lento') return first;
    return (await saved) || (await network);
  } catch (error) {
    const cache = await caches.open(SHELL_CACHE);
    let hit = await cache.match(keyFor(request));
    if (!hit && request.mode === 'navigate') {
      // Sin conexión y una página que nunca se guardó: el editor o la de inicio (en su idioma).
      const path = new URL(request.url).pathname;
      const fallback = path.startsWith('/editor') ? '/editor/' : path.startsWith('/en/') ? '/en/' : path.startsWith('/pt/') ? '/pt/' : '/';
      hit = (await cache.match(fallback)) || (await cache.match('/'));
    }
    if (hit) return hit;
    throw error;
  }
}

async function fetchPyodide(url) {
  // Se pide con CORS aunque lo pida importScripts: así la copia no es opaca y se puede guardar sin desperdiciar espacio.
  const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (res.ok) {
    try { await (await caches.open(PYODIDE_CACHE)).put(url, res.clone()); } catch { /* sin espacio */ }
  }
  return res;
}

async function cacheFirst(request) {
  const hit = await (await caches.open(PYODIDE_CACHE)).match(request.url);
  return hit || fetchPyodide(request.url);
}

// Devuelve true si este archivo se encargó del pedido.
function shellFetch(event) {
  const { request } = event;
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (sameOrigin(url) && !skip(url)) {
    event.respondWith(networkFirst(request));
    return true;
  }
  if (request.url.startsWith(PYODIDE_PREFIX)) {
    event.respondWith(cacheFirst(request));
    return true;
  }
  return false;
}

// Guarda lo que la página ya bajó la primera vez (cuando este service worker todavía
// no la controlaba): así el editor abre sin conexión desde la segunda vez, sin bajar nada de más.
async function remember(urls) {
  const shell = await caches.open(SHELL_CACHE);
  const pyodide = await caches.open(PYODIDE_CACHE);
  await Promise.all([...new Set(urls)].map(async (raw) => {
    try {
      const url = new URL(raw, location.href);
      if (!/^https?:$/.test(url.protocol)) return;
      url.hash = '';
      if (url.href.startsWith(PYODIDE_PREFIX)) {
        if (!(await pyodide.match(url.href))) await fetchPyodide(url.href);
      } else if (sameOrigin(url) && !skip(url)) {
        const key = keyOf(url.href); // sin el ?..., como lo guarda networkFirst
        if (!(await shell.match(key))) {
          const res = await fetch(url.href);
          if (storable(res)) await shell.put(key, res);
        }
      }
    } catch { /* sin conexión o sin espacio: se intenta la próxima vez */ }
  }));
}

async function precacheShell() {
  await remember(SHELL);
}

async function pruneCaches() {
  const keep = [SHELL_CACHE, PYODIDE_CACHE];
  const names = await caches.keys();
  await Promise.all(names.filter((n) => n.startsWith('lumo-') && !keep.includes(n)).map((n) => caches.delete(n)));
}

function shellMessage(event) {
  const data = event.data;
  if (data && data.type === 'guardar' && Array.isArray(data.urls)) event.waitUntil(remember(data.urls.slice(0, 200)));
}
