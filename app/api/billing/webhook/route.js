import Stripe from 'stripe';
import { adminClient } from '../../../../lib/serverAuth';
export const runtime = 'nodejs';

// Webhook firmado de Stripe. Idempotente: siempre escribe el estado actual de la suscripción.
export async function POST(req) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return new Response('not configured', { status: 503 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const raw = await req.text();
  let event;
  try { event = stripe.webhooks.constructEvent(raw, req.headers.get('stripe-signature') || '', process.env.STRIPE_WEBHOOK_SECRET); }
  catch { return new Response('bad signature', { status: 400 }); }
  const db = adminClient();
  if (!db) return new Response('no service key', { status: 503 });

  const save = async (subId, fallbackUser) => {
    const s = await stripe.subscriptions.retrieve(subId);
    const user_id = s.metadata?.user_id || fallbackUser;
    if (!user_id) return;
    const item = s.items?.data?.[0];
    const periodEnd = item?.current_period_end || s.current_period_end;
    await db.from('subscriptions').upsert({
      user_id, status: s.status, stripe_customer_id: String(s.customer), stripe_subscription_id: s.id,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: !!s.cancel_at_period_end, updated_at: new Date().toISOString(),
    });
  };
  const o = event.data.object;
  switch (event.type) {
    case 'checkout.session.completed':
      if (o.subscription) await save(String(o.subscription), o.client_reference_id || o.metadata?.user_id);
      break;
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
    case 'customer.subscription.trial_will_end':
      await save(o.id);
      break;
    case 'invoice.paid':
    case 'invoice.payment_failed': {
      const subId = o.subscription || o.parent?.subscription_details?.subscription;
      if (subId) await save(String(subId));
      break;
    }
  }
  return Response.json({ received: true });
}
