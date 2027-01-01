import { userFromRequest } from '../../../lib/serverAuth';
export const runtime = 'nodejs';

// Aviso al dueño cuando alguien crea una cuenta nueva. Solo acepta cuentas creadas hace menos de
// 30 minutos (así no se puede usar para mandar correos a voluntad) y envía a través de Resend.
const OWNER = (process.env.ADMIN_EMAIL || 'robnavmer@gmail.com').split(',').map(s => s.trim()).filter(Boolean);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function POST(req) {
  const { user } = await userFromRequest(req);
  if (!user) return Response.json({ ok: false }, { status: 401 });
  const age = Date.now() - new Date(user.created_at).getTime();
  if (!(age >= 0 && age < 30 * 60 * 1000)) return Response.json({ ok: true, skipped: 'old' });
  const when = new Date(user.created_at).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' });
  console.log('LIFE_RPG_SIGNUP', user.id, when);
  if (!process.env.RESEND_API_KEY) return Response.json({ ok: true, skipped: 'no_mail' });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'content-type': 'application/json', 'idempotency-key': 'signup-' + user.id },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'Life RPG <hola@wakeup-app.com>',
        to: OWNER,
        subject: '[Life RPG] Nuevo registro',
        html: '<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px"><h2 style="font-size:16px;margin:0 0 12px">Alguien se ha registrado en Life RPG</h2><p>Email: <b>' + esc(user.email) + '</b><br>Fecha: ' + esc(when) + '<br>Forma de entrar: ' + esc(user.app_metadata?.provider || 'email') + '</p></div>',
      }),
    });
    if (!r.ok) console.error('signup-alert resend', r.status);
  } catch (e) { console.error('signup-alert', e?.message); }
  return Response.json({ ok: true });
}
