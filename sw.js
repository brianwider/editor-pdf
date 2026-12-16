// Service worker de la página de inicio (y de las páginas de ayuda): guarda una copia
// para que Lumo instalado abra aunque no haya conexión. El editor tiene el suyo (editor/sw.js),
// que además conecta la página con el motor; este nunca toca /editor/ ni /api/.
importScripts('/sw-shell.js');
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(precacheShell());
});
self.addEventListener('activate', (event) => event.waitUntil(Promise.all([self.clients.claim(), pruneCaches()])));
self.addEventListener('fetch', (event) => {
  // Las páginas del editor las maneja editor/sw.js. Si una llega acá (la primera vez,
  // antes de que exista), va directo a internet como siempre.
  if (new URL(event.request.url).pathname.startsWith('/editor/') && event.request.mode === 'navigate') return;
  shellFetch(event);
});
self.addEventListener('message', shellMessage);
