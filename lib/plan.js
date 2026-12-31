// Plan y prueba gratuita. El interruptor real es app_config.billing_on en Supabase (también lo
// usa la base de datos para bloquear el guardado) y además exige que estén todas las claves de Stripe.
export const PRICE_LABEL = process.env.NEXT_PUBLIC_PRICE_LABEL || '';   // p. ej. "4,99 €/mes, IVA incluido"
export const MARKETING_BILLING = process.env.NEXT_PUBLIC_BILLING === 'on'; // solo para los textos públicos
export const TRIAL_DAYS = +(process.env.NEXT_PUBLIC_TRIAL_DAYS || 14);
const DAY = 86400000, MIN_TRIAL_MS = 49 * 3600 * 1000;

export function trialEnd(user, cfg = {}) {
  const created = user?.created_at ? new Date(user.created_at).getTime() : Date.now();
  const start = Math.max(created, cfg.billingStart ? new Date(cfg.billingStart).getTime() : 0);
  return new Date(start + (cfg.trialDays ?? TRIAL_DAYS) * DAY);
}
// Fecha del primer cobro si se suscribe ahora. Stripe no admite pruebas de menos de 48 h:
// en ese caso el cobro es inmediato y así se dice.
export function chargeDate(user, cfg) {
  const end = trialEnd(user, cfg);
  return end.getTime() - Date.now() > MIN_TRIAL_MS ? end : null;   // null = hoy
}
export const ACTIVE = ['active', 'trialing', 'past_due'];
export const OPEN = ['active', 'trialing', 'past_due', 'unpaid', 'incomplete', 'paused'];
// { state: 'free'|'active'|'trial'|'expired', daysLeft, trialEnds, sub }
export function access(user, sub, cfg) {
  if (!cfg?.enabled) return { state: 'free' };
  if (sub && ACTIVE.includes(sub.status)) return { state: 'active', sub };
  const end = trialEnd(user, cfg), left = Math.ceil((end - Date.now()) / DAY);
  return left > 0 ? { state: 'trial', daysLeft: left, trialEnds: end, sub } : { state: 'expired', trialEnds: end, sub };
}
export const fmtDate = d => new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

// Solo servidor: configuración efectiva del cobro.
export async function billingConfig(sb) {
  const keys = !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID && process.env.STRIPE_WEBHOOK_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY && PRICE_LABEL);
  const { data } = await sb.from('app_config').select('billing_on,keys_ok,trial_days,billing_start').eq('id', 1).maybeSingle().then(r => r, () => ({ data: null }));
  const dbOn = !!(data?.billing_on && data?.keys_ok);
  if (dbOn && !keys) console.error('Cobro activado en app_config pero faltan claves de Stripe o PRICE_LABEL en Vercel');
  return { enabled: dbOn && keys, misconfigured: !!data?.billing_on && !(dbOn && keys), dbEnforces: dbOn, trialDays: data?.trial_days ?? TRIAL_DAYS, billingStart: data?.billing_start || null, priceLabel: PRICE_LABEL };
}
