'use client';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

// Conserva el mismo objeto de sesión mientras el usuario no cambie: Supabase vuelve a
// emitir la sesión al recuperar el foco y, si se tratara como cambio, la partida se recargaría.
export function useSession() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    const sb = supabase();
    const same = (a, b) => a && b && a.user?.id === b.user?.id;
    sb.auth.getSession().then(({ data }) => setSession(prev => (prev !== undefined && (same(prev, data.session) || (!prev && !data.session)) ? prev : data.session)));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(prev => (same(prev, s) ? prev : s)));
    return () => sub.subscription.unsubscribe();
  }, []);
  return session;
}
