'use client';
// Puente entre el motor del juego (que habla el idioma de "db" y "sample")
// y Supabase + la API del Maestro. El motor no sabe dónde se guarda nada.
import { supabase } from './supabase';
import { track } from './track';

export function createBridge(save, onStatus) {
  const docs = { ...(save.docs || {}) };
  const listeners = new Set();
  let timer = null, saving = false, pending = false, retry = 0, dirty = false;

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
  async function flush() {
    if (saving) { pending = true; return; }
    saving = true; onStatus?.('saving');
    const { error } = await supabase().from('saves').update({ docs, updated_at: new Date().toISOString() }).eq('id', save.id);
    saving = false; onStatus?.(error ? 'error' : 'saved');
    dirty = !!error;
    if (error) { retry = Math.min(retry ? retry * 2 : 2000, 30000); clearTimeout(timer); timer = setTimeout(flush, retry); }
    else retry = 0;
    if (pending) { pending = false; flush(); }
  }
  const schedule = () => { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 700); };
  const write = (path, val) => {
    const isNew = !(path in docs);
    if (val === undefined) delete docs[path]; else docs[path] = JSON.parse(JSON.stringify(val));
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
    const r = await fetch('/api/maestro', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (session?.access_token || '') },
      body: JSON.stringify({ messages, tier: opts.modelTier || 'default', json: !!opts.json }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: j.code || 'unavailable', message: j.message || 'El Maestro no está disponible.' };
    return j;
  }
  const sample = async (messages, opts) => ({ text: (await callMaestro(typeof messages === 'string' ? [{ role: 'user', content: messages }] : messages, opts)).text });
  sample.json = async (messages, opts) => {
    const j = await callMaestro(messages, { ...opts, json: true });
    if (j.json == null) throw { code: 'bad_json', message: 'El Maestro respondió en un formato que no entendí.' };
    return j.json;
  };
  sample.limits = async () => ({ images: false, webSearch: false });

  return { db, sample, flush, isDirty: () => dirty };
}
