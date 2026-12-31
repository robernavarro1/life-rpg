'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { fmtDate } from '../lib/plan';

async function authed(path, method = 'GET', body) {
  const { data: { session } } = await supabase().auth.getSession();
  const r = await fetch(path, { method, headers: { authorization: 'Bearer ' + (session?.access_token || ''), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
}

// Estado del plan según el servidor. Al volver de Stripe (?suscripcion=ok) consulta varias veces
// hasta que el webhook confirma el pago.
export function useAccess(session) {
  const [a, setA] = useState(null);
  useEffect(() => {
    if (!session) return;
    let stop = false, tries = 0;
    const back = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('suscripcion') === 'ok';
    const load = async () => {
      const { ok, j } = await authed('/api/billing/status').catch(() => ({ ok: false }));
      if (stop) return;
      const v = ok ? j : { state: 'free' };
      if (back && v.state !== 'active' && v.enabled && tries++ < 10) { setA({ ...v, activating: true }); setTimeout(load, 3000); return; }
      setA(v);
      if (back) try { history.replaceState(null, '', window.location.pathname); } catch {}
    };
    load();
    return () => { stop = true; };
  }, [session]);
  return a;
}

export default function PlanCard({ a }) {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [ok, setOk] = useState(false);
  if (!a || (a.state === 'free' && !a.misconfigured)) return null;
  if (a.misconfigured) return <div className="planCard" role="status"><b>Pagos en mantenimiento</b><p className="small">{a.dbEnforces ? 'Ahora mismo no se puede suscribir. Si tu prueba ha terminado, tus cambios se quedan en este dispositivo y se subirán en cuanto se resuelva.' : 'Sigues jugando gratis mientras tanto.'}</p></div>;
  if (a.activating) return <div className="planCard" role="status"><b>Activando tu suscripción…</b><p className="small">Stripe está confirmando el pago. Tarda unos segundos.</p></div>;
  const go = async (path, body) => {
    setBusy(true); setErr('');
    const { j } = await authed(path, 'POST', body).catch(() => ({ j: {} }));
    if (j.url) { window.location.href = j.url; return; }
    setErr(j.message || 'No se pudo abrir el pago. Inténtalo de nuevo.'); setBusy(false);
  };
  const sub = a.sub, hasSub = sub && sub.status && !['canceled', 'incomplete_expired'].includes(sub.status);
  const price = a.priceLabel;
  return (
    <div className={'planCard ' + a.state} role="region" aria-label="Tu plan">
      {a.state === 'active' || hasSub ? <>
        <b>{a.state === 'active' ? 'Suscripción activa' : 'Suscripción pendiente de pago'}</b>
        <p className="small">{sub?.cancel_at_period_end ? 'Cancelada: sigue activa hasta el ' + fmtDate(sub.current_period_end) + '.' : sub?.status === 'trialing' ? 'En prueba: el primer cobro será el ' + fmtDate(sub.current_period_end) + '.' : ['past_due', 'unpaid', 'incomplete'].includes(sub?.status) ? 'El último pago no se ha completado. Actualiza tu tarjeta para no perder el acceso.' : 'Próxima renovación: ' + (sub?.current_period_end ? fmtDate(sub.current_period_end) : '—') + '.'}</p>
        <button className="btn sec" disabled={busy} onClick={() => go('/api/billing/portal')}>Gestionar o cancelar suscripción</button>
      </> : <>
        <b>{a.state === 'trial' ? `Prueba gratis: te quedan ${a.daysLeft} día${a.daysLeft === 1 ? '' : 's'}` : 'Tu prueba gratis ha terminado'}</b>
        <p className="small">{a.chargeDate
          ? `Hoy pagas 0 €. El ${fmtDate(a.chargeDate)} se cobrarán ${price} salvo que canceles antes.`
          : a.state === 'trial' ? `Quedan menos de dos días de prueba: si te suscribes ahora, se cobran hoy ${price}.` : `Suscríbete por ${price} para seguir jugando. Tus partidas siguen guardadas: puedes descargarlas desde el menú o borrarlas cuando quieras.`} Se renueva cada mes; cancelas en un clic, sin permanencia.</p>
        <label className="check small"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} /> Acepto las <a href="/condiciones" target="_blank" rel="noopener">condiciones</a> y pido que el servicio de pago empiece {a.chargeDate ? 'al terminar la prueba' : 'ya'}. Entiendo que, una vez empezado, si desisto en 14 días se devuelve solo la parte no disfrutada.</label>
        <button className="btn" disabled={busy || !ok} onClick={() => go('/api/billing/checkout', { consent: true })}>{busy ? 'Abriendo el pago seguro…' : 'Suscribirme: pago mensual de ' + price}</button>
      </>}
      {err && <div className="err" role="alert">{err}</div>}
    </div>
  );
}
