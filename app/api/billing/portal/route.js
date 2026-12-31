import Stripe from 'stripe';
import { userFromRequest } from '../../../../lib/serverAuth';
export const runtime = 'nodejs';

// Portal de cliente de Stripe: cambiar tarjeta, ver facturas y cancelar en un clic.
export async function POST(req) {
  try {
    const { sb, user } = await userFromRequest(req);
    if (!user) return Response.json({ message: 'Inicia sesión.' }, { status: 401 });
    if (!process.env.STRIPE_SECRET_KEY) return Response.json({ message: 'Los pagos aún no están activados.' }, { status: 503 });
    const { data: sub } = await sb.from('subscriptions').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    if (!sub?.stripe_customer_id) return Response.json({ message: 'No tienes ninguna suscripción.' }, { status: 404 });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const s = await stripe.billingPortal.sessions.create({ customer: sub.stripe_customer_id, return_url: new URL(req.url).origin + '/' });
    return Response.json({ url: s.url });
  } catch (e) {
    console.error('portal error', e?.type, e?.message);
    return Response.json({ message: 'No se pudo abrir la gestión de la suscripción. Inténtalo de nuevo.' }, { status: 500 });
  }
}
