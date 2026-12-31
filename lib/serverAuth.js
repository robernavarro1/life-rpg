import { createClient } from '@supabase/supabase-js';
// Cliente de Supabase con la sesión del jugador que llama (respeta RLS).
export async function userFromRequest(req) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!token) return {};
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { global: { headers: { Authorization: 'Bearer ' + token } } });
  const { data, error } = await sb.auth.getUser(token);
  return error || !data?.user ? {} : { sb, user: data.user };
}
// Cliente con permisos de servicio: solo para el webhook de Stripe. Nunca se expone al navegador.
export function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false } });
}
