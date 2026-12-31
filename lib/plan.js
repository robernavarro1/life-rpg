// Plan y prueba gratuita. Todo se configura con variables de entorno; si BILLING no está
// activado, nadie ve muros de pago y el juego sigue siendo gratis.
export const TRIAL_DAYS = +(process.env.NEXT_PUBLIC_TRIAL_DAYS || 14);
export const BILLING_ON = process.env.NEXT_PUBLIC_BILLING === 'on';
export const PRICE_LABEL = process.env.NEXT_PUBLIC_PRICE_LABEL || '';   // p. ej. "4,99 €/mes, IVA incluido"
const DAY = 86400000;

export function trialEnd(user) {
  const start = user?.created_at ? new Date(user.created_at).getTime() : Date.now();
  return new Date(start + TRIAL_DAYS * DAY);
}
// Devuelve { state: 'active'|'trial'|'expired'|'free', daysLeft, trialEnds, sub }
export function access(user, sub) {
  if (!BILLING_ON) return { state: 'free' };
  if (sub && ['active', 'trialing', 'past_due'].includes(sub.status)) return { state: 'active', sub };
  const end = trialEnd(user), left = Math.ceil((end - Date.now()) / DAY);
  return left > 0 ? { state: 'trial', daysLeft: left, trialEnds: end } : { state: 'expired', trialEnds: end };
}
export const fmtDate = d => new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
