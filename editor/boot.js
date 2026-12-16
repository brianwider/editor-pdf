// Arranca el motor dentro del navegador y deja que la app le hable como si fuera un servidor.
(async function boot() {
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
      if (data.type === 'ready') return resolve();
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
    if (!navigator.serviceWorker.controller) {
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
    for (const src of ['../ventas.js', 'pro.js', 'app.js']) {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      document.body.append(script);
    }
    await ready;
    button.classList.remove('waiting');
    note.textContent = original;
  } catch (error) {
    failed(error);
  }
})();
