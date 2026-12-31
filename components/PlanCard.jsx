'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { access, BILLING_ON, PRICE_LABEL, fmtDate } from '../lib/plan';

// Estado de la prueba gratuita y de la suscripción, con el cobro explicado sin letra pequeña.
export function useAccess(session) {
  const [a, setA] = useState(null);
  useEffect(() => {
    if (!session) return;
    if (!BILLING_ON) { setA({ state: 'free' }); return; }
    supabase().from('subscriptions').select('status,current_period_end,cancel_at_period_end').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => setA(access(session.user, data)), () => setA(access(session.user, null)));
  }, [session]);
  return a;
}

async function go(path, setErr) {
  setErr('');
  const { data: { session } } = await supabase().auth.getSession();
  const r = await fetch(path, { method: 'POST', headers: { authorization: 'Bearer ' + (session?.access_token || '') } });
  const j = await r.json().catch(() => ({}));
  if (j.url) window.location.href = j.url; else setErr(j.message || 'No se pudo abrir el pago. Inténtalo de nuevo.');
}

export default function PlanCard({ a }) {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  if (!a || a.state === 'free') return null;
  const sub = a.sub;
  const click = async path => { setBusy(true); await go(path, setErr); setBusy(false); };
  return (
    <div className={'planCard ' + a.state} role="region" aria-label="Tu plan">
      {a.state === 'active' ? <>
        <b>Suscripción activa</b>
        <p className="small">{sub?.cancel_at_period_end ? 'Cancelada: sigue activa hasta el ' + fmtDate(sub.current_period_end) + '.' : sub?.status === 'trialing' ? 'En prueba: el primer cobro será el ' + fmtDate(sub.current_period_end) + '.' : sub?.status === 'past_due' ? 'El último pago ha fallado. Actualiza tu tarjeta para no perder el acceso.' : 'Próxima renovación: ' + (sub?.current_period_end ? fmtDate(sub.current_period_end) : '—') + '.'}</p>
        <button className="btn sec" disabled={busy} onClick={() => click('/api/billing/portal')}>Gestionar o cancelar suscripción</button>
      </> : <>
        <b>{a.state === 'trial' ? `Prueba gratis: te quedan ${a.daysLeft} día${a.daysLeft === 1 ? '' : 's'}` : 'Tu prueba gratis ha terminado'}</b>
        <p className="small">{a.state === 'trial'
          ? `Hoy pagas 0 €. Si te suscribes ahora, el primer cobro${PRICE_LABEL ? ' de ' + PRICE_LABEL : ''} será el ${fmtDate(a.trialEnds)}, salvo que canceles antes. Cancelas en un clic, sin permanencia.`
          : `Suscríbete${PRICE_LABEL ? ' por ' + PRICE_LABEL : ''} para seguir jugando. Tus partidas siguen guardadas y puedes descargarlas o borrarlas cuando quieras. Cancelas en un clic, sin permanencia.`}</p>
        <button className="btn" disabled={busy} onClick={() => click('/api/billing/checkout')}>{busy ? 'Abriendo el pago seguro…' : 'Suscribirme (pago mensual)'}</button>
      </>}
      {err && <div className="err" role="alert">{err}</div>}
    </div>
  );
}
