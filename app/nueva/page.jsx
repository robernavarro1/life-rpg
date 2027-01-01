'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { useSession } from '../../lib/useSession';
import { MODE_LIST } from '../../lib/modes';
import { starterContent } from '../../lib/starter';
import Icon from '../../components/Icon';
import { track } from '../../lib/track';

export default function NewGame() {
  const session = useSession();
  const router = useRouter();
  const [mode, setMode] = useState(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { const m = new URLSearchParams(window.location.search).get('mode'); if (m && MODE_LIST.some(x => x.id === m)) setMode(m); }, []);

  async function create() {
    setBusy(true); setErr('');
    const { data, error } = await supabase().from('saves')
      .insert({ title: 'Partida de ' + name.trim(), mode, content: starterContent(mode, name.trim()), docs: {} })
      .select('id').single();
    if (error) { setErr(error.code === '42501' ? 'Tu prueba gratis ha terminado: suscríbete desde el menú para crear partidas.' : 'No se pudo crear la partida.'); setBusy(false); return; }
    track('save_created', { mode });
    router.push('/partida/' + data.id);
  }
  if (session === null) { if (typeof window !== 'undefined') router.replace('/'); return null; }

  return (
    <main className="wrap">
      <div className="top"><button className="btn sec" onClick={() => router.push('/')}>← Menú</button><span className="small">Nueva partida</span></div>
      <h1 className="g" style={{ fontSize: 'clamp(32px,5vw,48px)', marginTop: 24 }}>Elige tu camino</h1>
      <p className="small" style={{ maxWidth: 640 }}>Cada modo tiene su propio mundo, su estética y su manera de entender el progreso. Puedes tener varias partidas en modos distintos.</p>
      <div className="modes">
        {MODE_LIST.map(m => (
          <button key={m.id} className="mode" aria-pressed={mode === m.id} onClick={() => setMode(m.id)} style={{ background: m.tokens.panel, color: m.tokens.ink }}>
            <div className="art" style={{ background: `linear-gradient(${m.tokens.s1},${m.tokens.s2})`, color: m.tokens.xp }}><Icon name={m.id} size={44} /></div>
            <div className="body">
              <h3 style={{ color: m.tokens.ink }}>{m.name}</h3>
              <p style={{ margin: 0, color: m.tokens.mute, fontSize: 15 }}>{m.tagline}</p>
              <p style={{ margin: '10px 0 0', fontSize: 13, color: m.tokens.xp }}>Mundo: {m.world} · {({ 'Desafío': 'Desafíos', 'Guardián': 'Guardianes', 'Reto': 'Retos' })[m.bossWord] || m.bossWord}: {m.bosses.length}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="card" style={{ marginTop: 24, maxWidth: 520 }}>
        <label htmlFor="pname">¿Cómo se llama tu personaje?</label>
        <input id="pname" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" maxLength={40} />
        <button className="btn" style={{ marginTop: 14, width: '100%' }} disabled={!mode || !name.trim() || busy} onClick={create}>
          {busy ? 'Creando mundo…' : 'Empezar la aventura'}
        </button>
        {err && <div className="err" role="alert">{err}</div>}
        <p className="small" style={{ marginBottom: 0 }}>Tu primera misión será el cuestionario de descubrimiento: de ahí saldrán tus objetivos y misiones.</p>
      </div>
    </main>
  );
}
