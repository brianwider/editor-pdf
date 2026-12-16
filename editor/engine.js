// El mismo codigo Python de la app de Mac, corriendo con Pyodide dentro de este navegador.
// Si cambia la versión de Pyodide, cambiarla también en ../sw-shell.js (copia para abrir sin conexión).
importScripts('https://cdn.jsdelivr.net/pyodide/v0.29.0/full/pyodide.js');

let pyodide;
let handle;
let started;
const SAVED = /^\/api\/(signatures\/(upload|delete)|fonts\/upload)/;
// Pedidos que listan o cambian /data (firmas y fuentes guardadas).
const USES_DATA = /^\/api\/(signatures(\/(upload|delete))?|fonts\/upload)(\?|$)/;
// Los syncfs van en fila: uno que trae (true) no puede correr mientras otro guarda (false),
// porque borraría de memoria lo recién escrito que todavía no llegó a IndexedDB.
let fsQueue = Promise.resolve();
const syncfs = (populate) => (fsQueue = fsQueue.then(() => new Promise((resolve) => pyodide.FS.syncfs(populate, resolve))));
const persist = () => syncfs(false);
// Con dos pestañas abiertas, cada una tiene su copia de /data en memoria y syncfs(false) deja
// IndexedDB igual a esa copia: una pestaña vieja borraba la firma que acababa de guardar la otra.
// Antes de leer o cambiar /data se trae lo último de IndexedDB (lo de esta pestaña ya está guardado,
// porque cada cambio se persiste al momento).
let pulling = null; // un solo syncfs a la vez: la lista de firmas pide varias cosas juntas
const pull = () => (pulling ??= syncfs(true).finally(() => { pulling = null; }));

async function start() {
  pyodide = await loadPyodide();
  await pyodide.loadPackage('pymupdf');
  for (const file of ['editor.py', 'api.py']) {
    pyodide.FS.writeFile(`/home/pyodide/${file}`, await (await fetch(`py/${file}`)).text());
  }
  // Firmas y fuentes quedan guardadas en este navegador, no en un servidor.
  pyodide.FS.mkdirTree('/data');
  pyodide.FS.mount(pyodide.FS.filesystems.IDBFS, {}, '/data');
  await new Promise((resolve) => pyodide.FS.syncfs(true, resolve));
  await pyodide.runPythonAsync(`
import os, json
os.environ['PDF_EDITOR_DATA'] = '/data'
import api
api.CAPABILITIES['googleFonts'] = False

def bridge(method, url, headers, body):
  status, content, content_type, extra = api.handle(method, url, json.loads(headers), bytes(body))
  return status, content, content_type, json.dumps(extra)
`);
  handle = pyodide.globals.get('bridge');
  // Lo que bajó el motor, para que el service worker lo guarde y el editor abra sin conexión.
  let urls = [];
  try { urls = performance.getEntriesByType('resource').map((entry) => entry.name); } catch { /* navegador sin Resource Timing en workers */ }
  postMessage({ type: 'ready', urls });
}

self.addEventListener('message', async ({ data: { id, request } }) => {
  let response;
  try {
    await started;
    if (USES_DATA.test(request.url)) await pull();
    const result = handle(request.method, request.url, JSON.stringify(request.headers), new Uint8Array(request.body));
    const [status, content, contentType, extra] = result.toJs();
    result.destroy();
    const body = content.slice().buffer;
    response = { status, contentType, extra: JSON.parse(extra), body };
    if (status === 200 && SAVED.test(request.url)) await persist();
  } catch (error) {
    console.error(error);
    const body = new TextEncoder().encode(JSON.stringify({ error: 'No se pudo aplicar ese cambio. Recargá la página si sigue fallando.' })).buffer;
    response = { status: 500, contentType: 'application/json', extra: {}, body };
  }
  postMessage({ id, response }, [response.body]);
});

started = start();
started.catch((error) => postMessage({ type: 'failed', error: String(error) }));
