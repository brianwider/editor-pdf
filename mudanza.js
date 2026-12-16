// Brilo Lumo se mudó a https://lumo.briloapps.com.
// Este script corre solo en la dirección vieja (brianwider.github.io/editor-pdf):
// junta lo que el navegador guardó (la clave Pro, el contador de descargas y las
// firmas guardadas), lo lleva en el enlace (después del #, que no viaja a ningún
// servidor) y abre la misma página en la dirección nueva.
(() => {
  if (location.hostname !== 'brianwider.github.io') return;
  document.documentElement.style.visibility = 'hidden';
  const NEW = 'https://lumo.briloapps.com';
  const path = (location.pathname.replace(/^\/editor-pdf/, '') || '/') + location.search;

  const b64url = (bytes) => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const encode = async (text) => {
    const raw = new TextEncoder().encode(text);
    if (typeof CompressionStream === 'function') {
      const gz = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
      return 'g' + b64url(gz);
    }
    return 'j' + b64url(raw);
  };

  // Las firmas viven en la base del navegador que usa el editor ('/data', tabla FILE_DATA).
  const readSignatures = () => new Promise((resolve) => {
    let req;
    try { req = indexedDB.open('/data'); } catch { return resolve([]); }
    req.onupgradeneeded = () => req.transaction.abort(); // no existe: no la creamos
    req.onerror = () => resolve([]);
    req.onsuccess = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('FILE_DATA')) { db.close(); return resolve([]); }
      const out = [];
      const cur = db.transaction('FILE_DATA', 'readonly').objectStore('FILE_DATA').openCursor();
      cur.onsuccess = () => {
        const c = cur.result;
        if (!c) { db.close(); return resolve(out); }
        const k = String(c.key);
        if (k === '/data/signatures' || k.startsWith('/data/signatures/')) {
          const v = c.value || {};
          out.push({ k, t: v.timestamp ? new Date(v.timestamp).getTime() : Date.now(), m: v.mode, c: v.contents ? b64url(new Uint8Array(v.contents)) : null });
        }
        c.continue();
      };
      cur.onerror = () => { db.close(); resolve(out); };
    };
  });

  (async () => {
    const data = { v: 1, ls: {}, files: [] };
    try { for (const k of ['pro.license', 'pro.downloads']) { const v = localStorage.getItem(k); if (v != null) data.ls[k] = v; } } catch {}
    try { data.files = await Promise.race([readSignatures(), new Promise((r) => setTimeout(() => r([]), 3000))]); } catch {}
    if (!data.files.some((f) => f.c)) data.files = [];
    if (!Object.keys(data.ls).length && !data.files.length) return location.replace(NEW + path + location.hash);
    let text = JSON.stringify(data);
    if (text.length > 1500000) { data.files = []; text = JSON.stringify(data); }
    location.replace(NEW + '/mudanza/?a=' + encodeURIComponent(path) + '#mudanza=' + (await encode(text)));
  })().catch(() => location.replace(NEW + path));
})();
