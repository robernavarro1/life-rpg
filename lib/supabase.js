'use client';
import { createClient } from '@supabase/supabase-js';

// "Recordar este dispositivo": si está activo, la sesión se guarda en el navegador
// (localStorage) y sigue abierta aunque cierres la pestaña. Si no, dura solo esta sesión.
const FLAG = 'rpg-remember';
export function rememberDevice() { try { return localStorage.getItem(FLAG) !== '0'; } catch { return true; } }
export function setRememberDevice(on) { try { localStorage.setItem(FLAG, on ? '1' : '0'); } catch {} }

const storage = {
  getItem: k => { try { return (rememberDevice() ? localStorage : sessionStorage).getItem(k); } catch { return null; } },
  setItem: (k, v) => { try { (rememberDevice() ? localStorage : sessionStorage).setItem(k, v); } catch {} },
  removeItem: k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch {} },
};

let client;
export function supabase() {
  if (!client) client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage },
  });
  return client;
}
