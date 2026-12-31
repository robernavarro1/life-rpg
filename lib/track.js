'use client';
// Registro de uso para medir retención: quién entra, quién vuelve y qué hace.
// Escribe en la tabla `events` de Supabase (ver supabase/schema.sql). Si la tabla
// aún no existe, falla en silencio: nunca rompe el juego.
import { supabase } from './supabase';

export async function track(name, props = {}) {
  try {
    const { data: { session } } = await supabase().auth.getSession();
    if (!session) return;
    await supabase().from('events').insert({ name: String(name).slice(0, 40), props });
  } catch {}
}

// Un evento "visit" como mucho una vez al día por dispositivo.
export function trackDailyVisit() {
  try {
    const k = 'rpg-visit', d = new Date().toLocaleDateString('sv');
    if (localStorage.getItem(k) === d) return;
    localStorage.setItem(k, d);
  } catch {}
  track('visit', { standalone: typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches });
}
