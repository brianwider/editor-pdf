// Plan Pro: la versión gratis descarga hasta 3 PDF por día; con una clave de
// licencia de Polar no hay límite.
//
// La clave se valida en el servidor de Polar, nunca solo en el navegador:
// - Primero contra /api/licencia (función de Cloudflare Pages del mismo sitio,
//   functions/api/licencia/[accion].js), que reenvía a Polar con la
//   organización y el beneficio fijos.
// - Si esa función no existe (por ejemplo en GitHub Pages), directo contra la
//   API pública de Polar, que no necesita token.
// Polar contesta 200 solo si la clave está vigente: una suscripción cancelada o
// vencida revoca la clave y Polar contesta 404, y entonces se borra.
//
// Cada descarga además le pide permiso al servidor de Lumo (/cupo, en el Worker
// de lumo.briloapps.com). El servidor lleva la cuenta de las 3 gratis por equipo
// y por conexión, y revisa la clave Pro contra Polar. Así borrar el navegador,
// abrir una ventana privada u otro navegador, o editar localStorage no saltea el
// límite. Sin conexión solo descarga quien tiene Pro y un permiso firmado por el
// servidor en los últimos 14 días (se verifica con la clave pública de abajo).
//
// Métricas (Pro.metric): cuentan qué se usa (abrir el editor, herramientas,
// descargas, clics en comprar) para entender cómo se usa Lumo y ver si alguien
// saltea el límite. Van al mismo servidor (/evento) solo como nombres de una
// lista fija, junto al número de equipo y una "huella" mezclada del navegador
// (idioma, zona horaria, tamaño de pantalla). Nunca el PDF, su nombre ni su
// contenido: eso no sale nunca del navegador.
window.Pro = (() => {
  const CONFIG = {
    organizationId: window.VENTAS?.organizationId || '', // viene de ../ventas.js
    benefitId: window.VENTAS?.benefitId || '',           // la clave tiene que ser de Brilo Lumo Pro
    proxy: '/api/licencia',
    api: 'https://api.polar.sh/v1/customer-portal/license-keys',
    freePerDay: 3,
    pricesUrl: '../#precios',
    server: 'https://lumo.briloapps.com/cupo',
    events: 'https://lumo.briloapps.com/evento',
    serverKey: { kty: 'EC', crv: 'P-256', x: 'JkCJtrQx9hvVukln487fT1y4jSObGqM-MrWcn9OEcp4', y: 'IPEdQ8x8MjOtm7QlEnQs2rWcccXZtbrexsP_BJRUrcw' },
    recheckAfterDays: 1,   // vuelve a validar en segundo plano una vez por día
    offlineGraceDays: 14,  // si Polar no responde, la licencia sigue andando 14 días
  };
  const DAY = 86400000;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  // Día local (no UTC): en Uruguay el contador se renovaba a las 21 h.
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let proxyMissing = false;
  let checking = null; // una sola revalidación en segundo plano a la vez

  async function post(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      // Versión fija de la API de Polar: sin este header, el 11/01/2027 pasa sola a 2027-01.
      headers: { 'Content-Type': 'application/json', ...(url.startsWith(CONFIG.api) ? { 'Polar-Version': '2026-10' } : {}) },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data, viaProxy: res.headers.get('x-licencia-proxy') === '1' };
  }

  async function call(path, body) {
    if (!proxyMissing) {
      try {
        const res = await post(`${CONFIG.proxy}/${path}`, body);
        if (res.viaProxy) return res;
      } catch { /* sin función en este sitio: se va directo a Polar */ }
      proxyMissing = true;
    }
    const direct = { ...body, organization_id: CONFIG.organizationId };
    if (path === 'validate' && CONFIG.benefitId) direct.benefit_id = CONFIG.benefitId;
    return post(`${CONFIG.api}/${path}`, direct);
  }

  // Devuelve true (vigente), false (Polar dijo que no) o null (no se pudo
  // preguntar: sin conexión, Polar caído o demasiados pedidos).
  async function validate(license) {
    let res;
    try {
      res = await call('validate', { key: license.key, activation_id: license.activationId || null });
    } catch {
      return null;
    }
    if (res.ok && res.data.status === 'granted') {
      write('pro.license', { ...license, checkedAt: Date.now() });
      return true;
    }
    if (res.status === 429 || res.status >= 500) return null;
    localStorage.removeItem('pro.license'); // revocada, vencida, cancelada o de otro producto
    return false;
  }

  async function activate(rawKey) {
    const key = rawKey.trim();
    if (!key) throw new Error('Pegá la clave que te llegó por mail.');
    const offline = 'No pudimos conectarnos para revisar la clave. Fijate tu conexión y probá de nuevo.';
    // Primero se confirma que la clave es de Brilo Lumo Pro (organización y
    // beneficio), así una clave de otro producto no gasta una activación.
    let check;
    try {
      check = await call('validate', { key });
    } catch {
      throw new Error(offline);
    }
    if (check.status === 429 || check.status >= 500) throw new Error('Polar no respondió. Probá de nuevo en un rato.');
    if (!check.ok || check.data.status !== 'granted') throw new Error('No encontramos esa clave, o la suscripción ya no está activa.');
    const label = `Brilo Lumo · ${navigator.platform || 'navegador'}`;
    let act;
    try {
      act = await call('activate', { key, label });
    } catch {
      throw new Error(offline);
    }
    // Polar caído o demasiados pedidos: no seguir sin activación (así no se saltea el límite de equipos).
    if (act.status === 429 || act.status >= 500) throw new Error('Polar no respondió. Probá de nuevo en un rato.');
    let activationId = null;
    if (act.ok) activationId = act.data.id;
    else if (act.status === 403 && /limit/i.test(String(act.data.detail || ''))) {
      throw new Error('Esa clave ya está activada en el máximo de equipos. Podés liberar uno desde tu cuenta de Polar.');
    }
    // Otro 403 ("no requiere activación"): la clave no tiene límite de equipos y se valida directo.
    const result = await validate({ key, activationId });
    if (result === null) throw new Error('Polar no respondió. Probá de nuevo en un rato.');
    if (!result) throw new Error('No encontramos esa clave, o la suscripción ya no está activa.');
    await refresh(); // trae el permiso firmado del servidor
    return true;
  }

  function isPro() {
    const license = read('pro.license', null);
    if (!license) return false;
    const age = Date.now() - (license.checkedAt || 0);
    // Una fecha de revisión en el futuro no es válida (reloj adelantado o editada a mano).
    if (age < 0) {
      if (!checking) checking = validate(license).catch(() => null).finally(() => { checking = null; });
      return false;
    }
    if (age > CONFIG.recheckAfterDays * DAY && !checking) {
      checking = validate(license).catch(() => null).finally(() => { checking = null; });
    }
    return age < CONFIG.offlineGraceDays * DAY;
  }

  // Identificador al azar de este navegador, para el contador del servidor.
  function deviceId() {
    let id = read('pro.equipo', null);
    if (typeof id !== 'string' || !/^[0-9a-f-]{20,40}$/i.test(id)) {
      id = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
      write('pro.equipo', id);
    }
    return id;
  }

  const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
  async function sha(text) {
    const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
    return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  // ¿Hay un permiso Pro firmado por el servidor, vigente y de esta clave?
  async function tokenOk(key) {
    try {
      const token = read('pro.token', '');
      const [body, sig] = String(token).split('.');
      if (!body || !sig) return false;
      const pub = await crypto.subtle.importKey('jwk', CONFIG.serverKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, b64u(sig), new TextEncoder().encode(body)))) return false;
      const data = JSON.parse(new TextDecoder().decode(b64u(body)));
      return data.exp > Date.now() && data.k === (await sha(key)).slice(0, 32);
    } catch {
      return false;
    }
  }

  // Huella del navegador: solo para las métricas, nunca para negar una descarga
  // (dos iPhone iguales dan la misma). Se manda ya mezclada y el servidor la
  // vuelve a mezclar con su sal.
  let huellaMemo = null;
  async function huella() {
    if (huellaMemo) return huellaMemo;
    try {
      const n = navigator, sc = screen;
      const partes = [n.userAgent, n.language, (n.languages || []).join(','), Intl.DateTimeFormat().resolvedOptions().timeZone,
        sc.width + 'x' + sc.height + 'x' + sc.colorDepth, window.devicePixelRatio, n.hardwareConcurrency, n.maxTouchPoints, n.platform];
      huellaMemo = (await sha(partes.join('|'))).slice(0, 32);
    } catch { huellaMemo = ''; }
    return huellaMemo;
  }

  // Métricas: se juntan y salen de a varias, también al cerrar la pestaña.
  const cola = [];
  const unaVez = new Set();
  let envio = null;
  function metric(nombre, { once = false } = {}) {
    if (!enabled || !nombre) return;
    if (once) { if (unaVez.has(nombre)) return; unaVez.add(nombre); }
    cola.push(nombre);
    if (!envio) envio = setTimeout(flush, 4000);
  }
  async function flush() {
    envio = null;
    if (!cola.length) return;
    const e = cola.splice(0, 30);
    const body = JSON.stringify({ d: deviceId(), h: await huella(), e });
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon(CONFIG.events, new Blob([body], { type: 'text/plain' }))))
        fetch(CONFIG.events, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
    } catch { /* las métricas nunca frenan nada */ }
    if (cola.length) envio = setTimeout(flush, 1000);
  }
  addEventListener('pagehide', () => { if (cola.length) flushSync(); });
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && cola.length) flushSync(); });
  function flushSync() {
    clearTimeout(envio); envio = null;
    const e = cola.splice(0, 30);
    try { navigator.sendBeacon?.(CONFIG.events, new Blob([JSON.stringify({ d: deviceId(), h: huellaMemo || '', e })], { type: 'text/plain' })); } catch { /* nada */ }
  }

  async function ask(spend) {
    const license = read('pro.license', null);
    const res = await fetch(CONFIG.server, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device: deviceId(), huella: await huella(), key: license?.key || '', activation: license?.activationId || '', gastar: spend }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (data.pro) write('pro.token', data.token);
      else {
        if (data.claveInvalida) { localStorage.removeItem('pro.license'); localStorage.removeItem('pro.token'); }
        write('pro.downloads', { day: today(), n: Math.max(0, CONFIG.freePerDay - (data.quedan ?? 0)) });
      }
    }
    return { ok: res.ok, data };
  }

  // Pide permiso para una descarga y la descuenta. Devuelve { ok: true },
  // { ok: false, reason: 'limit' } o { ok: false, reason: 'error', message }.
  async function permitDownload() {
    if (!enabled) return { ok: true };
    let res = null;
    try { res = await ask(true); } catch { /* sin conexión */ }
    if (res?.ok) return res.data.pro || res.data.permitido ? { ok: true } : { ok: false, reason: 'limit' };
    const license = read('pro.license', null);
    if (license && await tokenOk(license.key)) return { ok: true }; // Pro sin conexión
    return { ok: false, reason: 'error', message: res?.data?.error || 'No pudimos revisar tus descargas gratis. Fijate tu conexión y probá de nuevo.' };
  }

  // Trae del servidor cuántas quedan hoy y el permiso Pro, sin gastar nada.
  async function refresh() {
    if (!enabled) return;
    try { await ask(false); } catch { /* sin conexión: queda lo último que se supo */ }
  }

  function usedToday() {
    const count = read('pro.downloads', {});
    return count.day === today() ? count.n : 0;
  }

  // Mientras las ventas no estén abiertas (ver ../ventas.js), no hay forma de
  // comprar Pro, así que la versión gratis no tiene límite.
  const enabled = Boolean(window.VENTAS?.abiertas && CONFIG.organizationId);
  if (enabled) { setTimeout(refresh, 1000); huella(); }

  return {
    CONFIG,
    enabled,
    isPro,
    activate,
    validate,
    remainingToday: () => Math.max(0, CONFIG.freePerDay - usedToday()),
    // Aviso rápido antes de abrir el diálogo; el que decide es permitDownload().
    canDownload: () => !enabled || isPro() || usedToday() < CONFIG.freePerDay,
    permitDownload,
    refresh,
    metric,
    forget: () => { localStorage.removeItem('pro.license'); localStorage.removeItem('pro.token'); },
  };
})();
