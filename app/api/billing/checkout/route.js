import Stripe from 'stripe';
import { userFromRequest } from '../../../../lib/serverAuth';
import { trialEnd } from '../../../../lib/plan';
export const runtime = 'nodejs';

// Crea una sesión de Stripe Checkout para la suscripción mensual. La tarjeta se introduce
// solo en Stripe. Si quedan días de prueba, Stripe no cobra hasta que acaben.
export async function POST(req) {
  const { sb, user } = await userFromRequest(req);
  if (!user) return Response.json({ message: 'Inicia sesión.' }, { status: 401 });
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_PRICE_ID) return Response.json({ message: 'Los pagos aún no están activados.' }, { status: 503 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const { data: sub } = await sb.from('subscriptions').select('stripe_customer_id,status').eq('user_id', user.id).maybeSingle();
  if (sub && ['active', 'trialing'].includes(sub.status)) return Response.json({ message: 'Ya tienes una suscripción activa.' }, { status: 409 });
  const origin = new URL(req.url).origin;
  const end = trialEnd(user).getTime();
  // Stripe exige que el fin de la prueba esté al menos 48 h en el futuro.
  const trial_end = end - Date.now() > 48 * 3600 * 1000 ? Math.floor(end / 1000) : undefined;
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
    client_reference_id: user.id,
    customer: sub?.stripe_customer_id || undefined,
    customer_email: sub?.stripe_customer_id ? undefined : user.email,
    payment_method_collection: 'always',
    subscription_data: { metadata: { user_id: user.id }, ...(trial_end ? { trial_end } : {}) },
    metadata: { user_id: user.id },
    locale: 'es',
    allow_promotion_codes: true,
    success_url: origin + '/?suscripcion=ok',
    cancel_url: origin + '/?suscripcion=cancelada',
  });
  return Response.json({ url: session.url });
}
