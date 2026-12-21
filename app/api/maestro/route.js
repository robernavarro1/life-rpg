// El Maestro: corrige pruebas y (en próximas fases) diseña misiones.
// La clave de la API de Claude vive solo aquí, en el servidor.
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

export async function POST(req) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!token) return Response.json({ code: 'not_granted', message: 'Inicia sesión.' }, { status: 401 });
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: 'Bearer ' + token } },
  });
  const { data: u, error: ue } = await sb.auth.getUser(token);
  if (ue || !u?.user) return Response.json({ code: 'not_granted', message: 'Sesión no válida.' }, { status: 401 });

  const { data: used, error: be } = await sb.rpc('bump_maestro');
  if (be) return Response.json({ code: 'unavailable', message: 'No se pudo comprobar el límite.' }, { status: 500 });
  const limit = +(process.env.MAESTRO_DAILY_LIMIT || 40);
  if (used > limit) return Response.json({ code: 'rate_limited', message: 'Has llegado al límite diario del Maestro.' }, { status: 429 });

  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ code: 'unavailable', message: 'El Maestro aún no está configurado.' }, { status: 503 });
  const body = await req.json().catch(() => null);
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-12).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 12000) })) : null;
  if (!messages?.length) return Response.json({ code: 'bad_request', message: 'Mensaje vacío.' }, { status: 400 });

  const call = async msgs => {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.MAESTRO_MODEL || 'claude-sonnet-5-5',
        max_tokens: 4000,
        system: 'Eres el Maestro de Life RPG, un juego de rol sobre la vida real. Escribe en español de España. Si te piden JSON, responde solo con un objeto JSON válido: sin texto antes ni después y sin bloques de código.',
        messages: msgs,
      }),
    });
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      const t = e?.error?.type || '', m = (e?.error?.message || '').toLowerCase();
      console.error('Maestro API error', r.status, t, e?.error?.message);
      let message = 'El Maestro no responde ahora. Inténtalo en un momento.';
      if (r.status === 401 || t === 'authentication_error') message = 'La clave de la API del Maestro no es válida. Revisa ANTHROPIC_API_KEY en Vercel.';
      else if (m.includes('credit') || m.includes('billing')) message = 'La cuenta de Anthropic del Maestro no tiene saldo. Añade crédito en console.anthropic.com → Billing.';
      else if (r.status === 404 || t === 'not_found_error') message = 'El modelo configurado para el Maestro no existe. Revisa MAESTRO_MODEL en Vercel.';
      else if (r.status === 429 || r.status === 529 || t === 'overloaded_error') message = 'El Maestro está saturado. Inténtalo en un minuto.';
      return { error: { code: r.status === 429 || r.status === 529 ? 'rate_limited' : 'unavailable', message, status: r.status } };
    }
    const j = await r.json();
    return { text: (j.content || []).filter(c => c.type === 'text').map(c => c.text).join(''), stop: j.stop_reason };
  };
  const parse = text => {
    const t = String(text || '').replace(/```(?:json)?/gi, '');
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
  };

  let res = await call(messages);
  if (res.error) return Response.json(res.error, { status: res.error.code === 'rate_limited' ? 429 : 502 });
  let json = parse(res.text);
  // Si pedían JSON y no llegó bien formado, se le pide una vez que lo corrija.
  if (body?.json && json == null) {
    const again = await call([...messages, { role: 'assistant', content: res.text || '(vacío)' }, { role: 'user', content: 'Tu respuesta anterior no era un JSON válido' + (res.stop === 'max_tokens' ? ' (se cortó por larga: sé más breve)' : '') + '. Devuélvela de nuevo solo como un objeto JSON válido, con la misma estructura pedida.' }]);
    if (!again.error) { const j2 = parse(again.text); if (j2 != null) { res = again; json = j2; } }
  }
  return Response.json({ text: res.text, json });
}
