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
window.Pro = (() => {
  const CONFIG = {
    organizationId: window.VENTAS?.organizationId || '', // viene de ../ventas.js
    benefitId: window.VENTAS?.benefitId || '',           // la clave tiene que ser de Brilo Lumo Pro
    proxy: '/api/licencia',
    api: 'https://api.polar.sh/v1/customer-portal/license-keys',
    freePerDay: 3,
    pricesUrl: '../#precios',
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

  function usedToday() {
    const count = read('pro.downloads', {});
    return count.day === today() ? count.n : 0;
  }

  // Mientras las ventas no estén abiertas (ver ../ventas.js), no hay forma de
  // comprar Pro, así que la versión gratis no tiene límite.
  const enabled = Boolean(window.VENTAS?.abiertas && CONFIG.organizationId);

  return {
    CONFIG,
    enabled,
    isPro,
    activate,
    validate,
    remainingToday: () => Math.max(0, CONFIG.freePerDay - usedToday()),
    canDownload: () => !enabled || isPro() || usedToday() < CONFIG.freePerDay,
    countDownload: () => { if (enabled && !isPro()) write('pro.downloads', { day: today(), n: usedToday() + 1 }); },
    forget: () => localStorage.removeItem('pro.license'),
  };
})();
