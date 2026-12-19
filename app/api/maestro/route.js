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

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: process.env.MAESTRO_MODEL || 'claude-sonnet-5-5',
      max_tokens: 2000,
      system: 'Eres el Maestro de Life RPG, un juego de rol sobre la vida real. Escribe en español de España. Si te piden JSON, responde solo con JSON válido, sin texto alrededor.',
      messages,
    }),
  });
  if (!r.ok) return Response.json({ code: r.status === 429 ? 'rate_limited' : 'unavailable', message: 'El Maestro no responde ahora.' }, { status: 502 });
  const j = await r.json();
  const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  let json = null;
  const m = text.match(/\{[\s\S]*\}/);
  if (m) { try { json = JSON.parse(m[0]); } catch {} }
  return Response.json({ text, json });
}
