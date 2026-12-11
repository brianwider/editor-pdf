// Plan Pro: la versión gratis descarga hasta 3 PDF por día; con una clave de
// licencia de Polar no hay límite. La clave se valida contra la API pública de
// Polar (no necesita token) y se guarda en este navegador.
window.Pro = (() => {
  const CONFIG = {
    organizationId: window.VENTAS?.organizationId || '', // viene de ../ventas.js
    api: 'https://api.polar.sh/v1/customer-portal/license-keys',
    freePerDay: 3,
    pricesUrl: '../#precios',
    recheckAfterDays: 1,   // vuelve a validar en segundo plano una vez por día
    offlineGraceDays: 14,  // sin conexión, la licencia sigue andando 14 días
  };
  const DAY = 86400000;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const today = () => new Date().toISOString().slice(0, 10);

  async function call(path, body) {
    const res = await fetch(`${CONFIG.api}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organization_id: CONFIG.organizationId, ...body }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  async function validate(license) {
    const res = await call('validate', { key: license.key, activation_id: license.activationId || null });
    if (res.ok && res.data.status === 'granted') {
      write('pro.license', { ...license, checkedAt: Date.now() });
      return true;
    }
    if (res.status === 404) localStorage.removeItem('pro.license'); // revocada, vencida o cancelada
    return false;
  }

  async function activate(rawKey) {
    const key = rawKey.trim();
    if (!key) throw new Error('Pegá la clave que te llegó por mail.');
    const label = `Editor de PDF · ${navigator.platform || 'navegador'}`;
    const act = await call('activate', { key, label });
    let activationId = null;
    if (act.ok) activationId = act.data.id;
    else if (act.status === 403) throw new Error('Esa clave ya está activada en el máximo de equipos. Podés liberar uno desde el portal de Polar.');
    // Si la clave no tiene límite de equipos, la activación no hace falta y se valida directo.
    if (!(await validate({ key, activationId }))) throw new Error('No encontramos esa clave, o la suscripción ya no está activa.');
    return true;
  }

  function isPro() {
    const license = read('pro.license', null);
    if (!license) return false;
    const age = Date.now() - (license.checkedAt || 0);
    if (age > CONFIG.recheckAfterDays * DAY) validate(license).catch(() => {});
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
    remainingToday: () => Math.max(0, CONFIG.freePerDay - usedToday()),
    canDownload: () => !enabled || isPro() || usedToday() < CONFIG.freePerDay,
    countDownload: () => { if (enabled && !isPro()) write('pro.downloads', { day: today(), n: usedToday() + 1 }); },
    forget: () => localStorage.removeItem('pro.license'),
  };
})();
