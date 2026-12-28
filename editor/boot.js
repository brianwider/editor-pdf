// Arranca el motor dentro del navegador y deja que la app le hable como si fuera un servidor.
(async function boot() {
  // Avisa cuando ya se puede abrir un PDF (lo espera drive.js).
  let isReady;
  window.LumoReady = new Promise((resolve) => { isReady = resolve; });
  const note = document.querySelector('.pitch small');
  const button = document.querySelector('#welcome .primary');
  const original = note.textContent;
  button.classList.add('waiting');

  // El editor necesita service workers (Firefox en ventana privada, por ejemplo, no los tiene).
  if (!('serviceWorker' in navigator)) {
    note.textContent = 'Este navegador no permite abrir el editor (pasa en algunas ventanas privadas). Probá en una ventana normal de Chrome, Edge, Safari o Firefox.';
    return;
  }
  note.textContent = 'Preparando el editor. La primera vez puede tardar un minuto.';

  const worker = new Worker('engine.js');
  const pending = new Map();
  let nextId = 0;
  let crashed = false;
  // Respuesta de error para la app cuando el motor dejó de funcionar (así no queda esperando para siempre).
  const crashReply = (port) => {
    const body = new TextEncoder().encode(JSON.stringify({ error: 'El editor dejó de responder. Recargá la página; los cambios sin descargar se pierden.' })).buffer;
    port.postMessage({ status: 500, contentType: 'application/json', extra: {}, body }, [body]);
  };
  const ready = new Promise((resolve, reject) => {
    worker.addEventListener('message', ({ data }) => {
      if (data.type === 'ready') return resolve(data.urls || []);
      if (data.type === 'failed') return reject(new Error(data.error));
      const port = pending.get(data.id);
      pending.delete(data.id);
      port.postMessage(data.response, [data.response.body]);
    });
    // Sin conexión, importScripts de Pyodide falla antes de que el motor pueda avisar con "failed":
    // sin esto la bienvenida quedaba en "Preparando el editor" para siempre.
    worker.addEventListener('error', (event) => {
      crashed = true;
      reject(new Error(event.message || 'El motor no pudo cargar.'));
      pending.forEach(crashReply);
      pending.clear();
    });
  });

  navigator.serviceWorker.addEventListener('message', ({ data, ports }) => {
    if (crashed) return crashReply(ports[0]);
    const id = nextId++;
    pending.set(id, ports[0]);
    worker.postMessage({ id, request: data }, [data.body]);
  });

  const failed = (error) => {
    note.textContent = 'El editor no pudo iniciar. Revisá tu conexión y recargá la página.';
    console.error(error);
  };

  try {
    await navigator.serviceWorker.register('sw.js');
    const registration = await navigator.serviceWorker.ready;
    // La primera vez que se entra desde la página de inicio, a esta página la puede estar
    // controlando el service worker de la raíz (/sw.js), que no conoce el motor: también hay que pedirle al del editor que la tome.
    const ours = () => /\/editor\/sw\.js$/.test(new URL(navigator.serviceWorker.controller?.scriptURL || 'about:blank').pathname);
    if (!ours()) {
      // Con una recarga forzada (Ctrl+Shift+R) la página arranca sin el service
      // worker aunque ya esté instalado: se le pide que la tome y, si no puede,
      // se recarga una vez de forma normal.
      const claimed = new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
      registration.active?.postMessage('claim');
      const timeout = new Promise((resolve) => setTimeout(() => resolve('timeout'), 4000));
      if (await Promise.race([claimed, timeout]) === 'timeout') {
        if (!sessionStorage.getItem('editor.reloaded')) {
          sessionStorage.setItem('editor.reloaded', '1');
          location.reload();
          return;
        }
        throw new Error('El service worker no tomó la página.');
      }
    }
    sessionStorage.removeItem('editor.reloaded');
    let appLoaded;
    for (const src of ['../ventas.js', 'pro.js', 'app.js']) {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      appLoaded = new Promise((resolve) => script.addEventListener('load', resolve, { once: true }));
      document.body.append(script);
    }
    const engineUrls = await ready;
    await appLoaded;
    isReady();
    button.classList.remove('waiting');
    note.textContent = original;
    // Guarda una copia de todo lo que se bajó para abrir el editor sin conexión la próxima vez.
    const pageUrls = [location.href, ...performance.getEntriesByType('resource').map((entry) => entry.name)];
    navigator.serviceWorker.controller?.postMessage({ type: 'guardar', urls: [...pageUrls, ...engineUrls] });
    // Lumo instalado como app en la compu: "Abrir con" un PDF lo abre directo (file_handlers del manifest).
    if ('launchQueue' in window) {
      window.launchQueue.setConsumer(async ({ files, targetURL }) => {
        // Con Lumo instalado, «Abrir con» de Google Drive puede caer en la ventana que ya estaba
        // abierta sin cambiarle la dirección (focus-existing): hay que ir a la dirección nueva.
        const first = performance.getEntriesByType('navigation')[0]?.name;
        if (targetURL && targetURL !== first && new URL(targetURL).searchParams.has('state')) return location.assign(targetURL);
        if (!files || !files.length) return;
        if (typeof openFile !== 'function') await appLoaded;
        try { openFile(await files[0].getFile()); } catch (error) { console.error(error); }
      });
    }
  } catch (error) {
    failed(error);
  }
})();
