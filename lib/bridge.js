'use client';
// Puente entre el motor del juego (que habla el idioma de "db" y "sample")
// y Supabase + la API del Maestro. El motor no sabe dónde se guarda nada.
import { supabase } from './supabase';
import { track } from './track';

export function createBridge(save, onStatus) {
  const docs = { ...(save.docs || {}) };
  const listeners = new Set();
  const dirty = new Set();
  let timer = null, saving = false, retry = 0, patchOk = null, gone = false, tooBig = false, blocked = false;
  const PENDING = 'liferpg-pending-' + save.id;
  // Sin «Recordar este dispositivo», la cola de cambios pendientes tampoco se queda en el navegador.
  const store = (() => { try { return localStorage.getItem('rpg-remember') === '0' ? sessionStorage : localStorage; } catch { return null; } })();

  const snapDoc = path => ({ exists: path in docs, data: () => docs[path], metadata: { fromCache: false } });
  const snapColl = name => ({
    docs: Object.keys(docs).filter(k => k.startsWith(name + '/') && k.split('/').length === 2)
      .map(k => ({ id: k.split('/')[1], data: () => docs[k] })),
    metadata: { fromCache: false },
  });
  const notify = path => {
    const coll = path.split('/')[0];
    for (const l of listeners) {
      try {
        if (l.kind === 'coll' && l.name === coll) l.cb(snapColl(coll));
        if (l.kind === 'doc' && l.name === path) l.cb(snapDoc(path));
      } catch (e) { console.error(e); }
    }
  };
  const persistPending = () => {
    try {
      if (!dirty.size) { store?.removeItem(PENDING); return; }
      const o = {}; for (const k of dirty) o[k] = k in docs ? docs[k] : null;
      store?.setItem(PENDING, JSON.stringify(o));
    } catch {}
  };
  // Cambios que no llegaron a guardarse en una visita anterior (p. ej. sin conexión).
  try {
    const p = JSON.parse(store?.getItem(PENDING) || 'null');
    if (p) for (const [k, v] of Object.entries(p)) { if (v === null) delete docs[k]; else docs[k] = v; dirty.add(k); }
  } catch {}

  // Guarda solo las claves cambiadas, fusionándolas con lo último que hay en el servidor,
  // para que dos dispositivos no se borren el progreso entre sí.
  async function flush() {
    clearTimeout(timer);
    if (saving || !dirty.size) return;
    saving = true; onStatus?.('saving');
    const keys = [...dirty]; dirty.clear();
    let error = null;
    try {
      // Si existe la función patch_save en Supabase, se guarda de forma atómica en una sola sentencia.
      const p_set = {}, p_del = [];
      for (const k of keys) { if (k in docs) p_set[k] = docs[k]; else p_del.push(k); }
      if (patchOk !== false && !gone) {
        const { data: rows, error: ep } = await supabase().rpc('patch_save', { p_id: save.id, p_set, p_del });
        if (!ep && rows === 0) { gone = true; throw { code: 'gone' }; }
        if (!ep) { patchOk = true; saving = false; persistPending(); onStatus?.('saved'); retry = 0; if (dirty.size) flush(); return; }
        if (ep.code === 'PGRST202' || /function/i.test(ep.message || '')) patchOk = false; else throw ep;
      }
      const { data: cur, error: e1 } = await supabase().from('saves').select('docs').eq('id', save.id).single();
      if (e1) { if (e1.code === 'PGRST116') { gone = true; } throw e1; }
      const merged = { ...(cur?.docs || {}) };
      for (const k of keys) { if (k in docs) merged[k] = docs[k]; else delete merged[k]; }
      const { error: e2 } = await supabase().from('saves').update({ docs: merged, updated_at: new Date().toISOString() }).eq('id', save.id);
      if (e2) throw e2;
      // Incorporar lo que otro dispositivo haya guardado mientras tanto.
      for (const [k, v] of Object.entries(merged)) if (!dirty.has(k) && JSON.stringify(docs[k]) !== JSON.stringify(v)) { docs[k] = v; notify(k); }
      for (const k of Object.keys(docs)) if (!(k in merged) && !dirty.has(k)) { delete docs[k]; notify(k); }
    } catch (e) {
      error = e; keys.forEach(k => dirty.add(k));
      if (e?.code === '23514') { tooBig = true; }
      if (e?.code === '42501') {
        // Solo es el muro de pago si hay sesión; sin sesión es un problema de acceso normal.
        try { const { data: { session: s } } = await supabase().auth.getSession(); if (s) blocked = true; } catch {}
      }
    }
    saving = false;
    persistPending();
    if (gone) { dirty.clear(); persistPending(); onStatus?.('gone'); return; }
    if (tooBig) { tooBig = false; onStatus?.('toobig'); return; }
    if (blocked) { blocked = false; onStatus?.('paywall'); return; }  // prueba caducada: la cola local se conserva
    onStatus?.(error ? 'error' : 'saved');
    if (error) { retry = Math.min(retry ? retry * 2 : 2000, 30000); timer = setTimeout(flush, retry); }
    else { retry = 0; if (dirty.size) flush(); }
  }
  // Al volver a la pestaña, traer lo que se haya guardado desde otro dispositivo.
  async function refresh() {
    if (saving || dirty.size) return;
    const { data, error } = await supabase().from('saves').select('docs').eq('id', save.id).single();
    if (error?.code === 'PGRST116') { gone = true; dirty.clear(); persistPending(); onStatus?.('gone'); return; }
    if (error || !data) return;
    const remote = data.docs || {};
    for (const k of Object.keys(docs)) if (!(k in remote) && !dirty.has(k)) { delete docs[k]; notify(k); }
    for (const [k, v] of Object.entries(remote)) if (!dirty.has(k) && JSON.stringify(docs[k]) !== JSON.stringify(v)) { docs[k] = v; notify(k); }
  }
  const schedule = () => { persistPending(); clearTimeout(timer); timer = setTimeout(flush, 700); };
  const write = (path, val) => {
    const isNew = !(path in docs);
    if (val === undefined) delete docs[path]; else docs[path] = JSON.parse(JSON.stringify(val));
    dirty.add(path);
    notify(path); schedule();
    if (val !== undefined && isNew) {
      if (path.startsWith('done/')) track('mission_done', { id: path.slice(5) });
      else if (path.startsWith('habits/')) track('habit_day');
      else if (path.startsWith('custom/')) track('mission_forged');
      else if (path === 'meta/discovery') track('discovery_done');
    }
    return Promise.resolve();
  };

  const db = {
    doc: path => ({
      get: async () => snapDoc(path),
      set: data => write(path, data),
      update: data => write(path, { ...(docs[path] || {}), ...data }),
      delete: () => write(path, undefined),
      onSnapshot: (cb) => { const l = { kind: 'doc', name: path, cb }; listeners.add(l); setTimeout(() => cb(snapDoc(path))); return () => listeners.delete(l); },
    }),
    collection: name => ({
      onSnapshot: (cb) => { const l = { kind: 'coll', name, cb }; listeners.add(l); setTimeout(() => cb(snapColl(name))); return () => listeners.delete(l); },
    }),
  };

  async function callMaestro(messages, opts = {}) {
    const { data: { session } } = await supabase().auth.getSession();
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 45000);
    const r = await fetch('/api/maestro', {
      signal: ctl.signal,
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (session?.access_token || '') },
      body: JSON.stringify(opts.task ? { task: opts.task, data: opts.data, json: !!opts.json } : { messages, json: !!opts.json }),
    });
    clearTimeout(to);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: j.code || 'unavailable', message: j.message || 'El Maestro no está disponible.' };
    return j;
  }
  const sample = async (messages, opts) => { const j = await callMaestro(messages, opts); return { text: j.json ? JSON.stringify(j.json) : '' }; };
  sample.json = async (messages, opts) => {
    const j = await callMaestro(messages, { ...opts, json: true });
    if (j.json == null) throw { code: 'bad_json', message: 'El Maestro respondió en un formato que no entendí.' };
    return j.json;
  };
  sample.limits = async () => ({ images: false, webSearch: false });

  if (dirty.size) setTimeout(flush, 1500);
  return { db, sample, flush, refresh, isDirty: () => dirty.size > 0 };
}
