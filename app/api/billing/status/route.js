import { userFromRequest } from '../../../../lib/serverAuth';
import { billingConfig, access, chargeDate } from '../../../../lib/plan';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { sb, user } = await userFromRequest(req);
  if (!user) return Response.json({ message: 'Inicia sesión.' }, { status: 401 });
  const cfg = await billingConfig(sb);
  const { data: sub } = await sb.from('subscriptions').select('status,current_period_end,cancel_at_period_end').eq('user_id', user.id).maybeSingle().then(r => r, () => ({ data: null }));
  const a = access(user, sub, cfg);
  const cd = cfg.enabled ? chargeDate(user, cfg) : null;
  return Response.json({ ...a, enabled: cfg.enabled, misconfigured: cfg.misconfigured, dbEnforces: cfg.dbEnforces, priceLabel: cfg.priceLabel, chargeDate: cd ? cd.toISOString() : null });
}
