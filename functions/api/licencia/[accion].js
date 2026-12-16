// Función de Cloudflare Pages: /api/licencia/validate y /api/licencia/activate.
// Reenvía la clave a Polar desde el servidor, con la organización y el
// beneficio fijos, así una clave de otro producto no activa Brilo Lumo Pro.
// Devuelve solo lo que el editor necesita (nunca el mail del cliente).
// Se pueden cambiar sin tocar código con las variables POLAR_ORG_ID y
// POLAR_BENEFIT_ID del proyecto de Cloudflare.
const ORG = '58e2bfc7-820b-45c8-8f8c-455aa590dae3';
const BENEFIT = '08c81025-f395-4462-a4b7-5266a5f4452c';
const POLAR = 'https://api.polar.sh/v1/customer-portal/license-keys';

const reply = (status, data) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'x-licencia-proxy': '1',
  },
});

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function onRequestPost({ request, params, env }) {
  const accion = params.accion;
  if (accion !== 'validate' && accion !== 'activate') return reply(404, { detail: 'No existe.' });

  let body;
  try { body = await request.json(); } catch { return reply(422, { detail: 'Pedido inválido.' }); }
  const key = text(body?.key, 200);
  if (!key) return reply(422, { detail: 'Falta la clave.' });

  const payload = { key, organization_id: env?.POLAR_ORG_ID || ORG };
  if (accion === 'validate') {
    payload.benefit_id = env?.POLAR_BENEFIT_ID || BENEFIT;
    const activationId = text(body?.activation_id, 100);
    if (activationId) payload.activation_id = activationId;
  } else {
    payload.label = text(body?.label, 100) || 'Brilo Lumo';
  }

  let res;
  try {
    res = await fetch(`${POLAR}/${accion}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Polar-Version': '2026-10' },
      body: JSON.stringify(payload),
    });
  } catch {
    return reply(502, { detail: 'Polar no respondió.' });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return reply(res.status, { detail: typeof data.detail === 'string' ? data.detail : 'No válida.' });

  if (accion === 'activate') return reply(200, { id: data.id });
  return reply(200, {
    status: data.status,
    expires_at: data.expires_at ?? null,
    limit_activations: data.limit_activations ?? null,
  });
}

export const onRequest = () => reply(405, { detail: 'Usá POST.' });
