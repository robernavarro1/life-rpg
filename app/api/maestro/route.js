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

  const RESTING = 'El Maestro está descansando ahora mismo. Puedes seguir jugando: usa «A mano» para forjar misiones y la autoevaluación en las pruebas.';
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ code: 'unavailable', message: RESTING }, { status: 503 });
  const limit = +(process.env.MAESTRO_DAILY_LIMIT || 25);
  const today = new Date().toISOString().slice(0, 10);
  const { data: row } = await sb.from('maestro_usage').select('n').eq('user_id', u.user.id).eq('day', today).maybeSingle();
  if ((row?.n || 0) >= limit) return Response.json({ code: 'rate_limited', message: 'Has usado al Maestro muchas veces hoy. Vuelve mañana o usa «A mano».' }, { status: 429 });
  const body = await req.json().catch(() => null);
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-8).filter(m => m && typeof m.content === 'string' && m.content.trim()).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content.slice(0, 6000) })) : null;
  if (!messages?.length) return Response.json({ code: 'bad_request', message: 'Mensaje vacío.' }, { status: 400 });

  const call = async msgs => { try { return await callInner(msgs); } catch (e) { console.error('Maestro fetch failed', e?.name); return { error: { code: 'unavailable', message: RESTING } }; } };
  const callInner = async msgs => {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      signal: AbortSignal.timeout(40000),
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.MAESTRO_MODEL || 'claude-sonnet-5-5',
        max_tokens: 2000,
        system: 'Eres el Maestro de Life RPG, un juego de rol sobre la vida real. Escribe en español de España. Si te piden JSON, responde solo con un objeto JSON válido: sin texto antes ni después y sin bloques de código.',
        messages: msgs,
      }),
    });
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      const t = e?.error?.type || '', m = (e?.error?.message || '').toLowerCase();
      console.error('Maestro API error', r.status, t, e?.error?.message);
      // El detalle técnico (clave, saldo, modelo) solo va al log del servidor; el jugador ve un mensaje de juego.
      if (r.status === 401 || t === 'authentication_error') console.error('Maestro: ANTHROPIC_API_KEY no válida');
      else if (m.includes('credit') || m.includes('billing')) console.error('Maestro: la cuenta de Anthropic no tiene saldo');
      else if (r.status === 404 || t === 'not_found_error') console.error('Maestro: MAESTRO_MODEL no existe');
      const busy = r.status === 429 || r.status === 529 || t === 'overloaded_error';
      const message = busy ? 'El Maestro está atendiendo a muchos jugadores. Inténtalo en un minuto o usa «A mano».' : RESTING;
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
  if (res.error) return Response.json({ code: res.error.code, message: res.error.message }, { status: res.error.code === 'rate_limited' ? 429 : 502 });
  // Solo cuenta para el límite diario lo que de verdad ha respondido.
  await sb.rpc('bump_maestro').then(() => {}, () => {});
  let json = parse(res.text);
  // Si pedían JSON y no llegó bien formado, se le pide una vez que lo corrija.
  if (body?.json && json == null) {
    const again = await call([...messages, { role: 'assistant', content: res.text || '(vacío)' }, { role: 'user', content: 'Tu respuesta anterior no era un JSON válido' + (res.stop === 'max_tokens' ? ' (se cortó por larga: sé más breve)' : '') + '. Devuélvela de nuevo solo como un objeto JSON válido, con la misma estructura pedida.' }]);
    if (!again.error) { const j2 = parse(again.text); if (j2 != null) { res = again; json = j2; } }
  }
  return Response.json({ text: res.text, json });
}

// Estado del Maestro (para que el juego oculte o avise de las funciones con IA).
export async function GET() {
  return Response.json({ ok: !!process.env.ANTHROPIC_API_KEY });
}
