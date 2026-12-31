import Stripe from 'stripe';
import { userFromRequest } from '../../../../lib/serverAuth';
import { billingConfig, chargeDate, OPEN } from '../../../../lib/plan';
export const runtime = 'nodejs';

// Sesión de Stripe Checkout para la suscripción mensual. La tarjeta se introduce solo en Stripe.
// Si quedan más de 48 h de prueba, Stripe no cobra hasta que acabe; si no, el cobro es hoy (y así se avisa).
export async function POST(req) {
  try {
    const { sb, user } = await userFromRequest(req);
    if (!user) return Response.json({ message: 'Inicia sesión.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    if (body?.consent !== true) return Response.json({ message: 'Marca la casilla de las condiciones para continuar.' }, { status: 400 });
    const cfg = await billingConfig(sb);
    if (!cfg.enabled) return Response.json({ message: 'Los pagos aún no están activados.' }, { status: 503 });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { data: sub } = await sb.from('subscriptions').select('stripe_customer_id,status').eq('user_id', user.id).maybeSingle();
    if (sub && OPEN.includes(sub.status)) return Response.json({ message: 'Ya tienes una suscripción. Gestiónala desde «Gestionar o cancelar suscripción».', portal: true }, { status: 409 });
    // Un único cliente de Stripe por jugador, aunque el webhook aún no haya llegado: se busca por email y user_id.
    let customerId = sub?.stripe_customer_id;
    if (!customerId) {
      const found = await stripe.customers.list({ email: user.email, limit: 10 });
      customerId = found.data.find(c => c.metadata?.user_id === user.id)?.id;
      if (!customerId) customerId = (await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } }, { idempotencyKey: 'cust-' + user.id + '-' + user.email })).id;
    }
    const existing = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 10 });
    if (existing.data.some(s => OPEN.includes(s.status))) return Response.json({ message: 'Ya tienes una suscripción activa o en proceso. Si acabas de pagar, espera unos segundos y recarga.', portal: !!sub?.stripe_customer_id }, { status: 409 });
    const cd = chargeDate(user, cfg);
    const origin = new URL(req.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
      client_reference_id: user.id,
      customer: customerId,
      payment_method_collection: 'always',
      subscription_data: { metadata: { user_id: user.id }, ...(cd ? { trial_end: Math.floor(cd.getTime() / 1000) } : {}) },
      metadata: { user_id: user.id, consent_at: new Date().toISOString() },
      locale: 'es',
      success_url: origin + '/?suscripcion=ok',
      cancel_url: origin + '/?suscripcion=cancelada',
    });
    return Response.json({ url: session.url });
  } catch (e) {
    console.error('checkout error', e?.type, e?.message);
    return Response.json({ message: 'No se pudo abrir el pago. Inténtalo de nuevo en un momento.' }, { status: 500 });
  }
}
