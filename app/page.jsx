'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/useSession';
import { MODES } from '../lib/modes';

function Login() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  async function send(e) {
    e.preventDefault(); setErr('');
    const { error } = await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    if (error) setErr('No se pudo enviar el enlace. Revisa el email.'); else setSent(true);
  }
  return sent ? (
    <div className="card" style={{ maxWidth: 380, margin: '32px auto 0' }}>
      <h3 className="g">Revisa tu correo ✉️</h3>
      <p className="small">Te hemos enviado un enlace mágico a <b>{email}</b>. Ábrelo en este dispositivo para entrar.</p>
    </div>
  ) : (
    <form onSubmit={send} className="menu">
      <label htmlFor="email" style={{ textAlign: 'left' }}>Entra o crea tu cuenta con tu email</label>
      <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" autoComplete="email" />
      <button className="btn" type="submit">Enviar enlace de acceso</button>
      {err && <div className="err">{err}</div>}
    </form>
  );
}

export default function Home() {
  const session = useSession();
  const router = useRouter();
  const [saves, setSaves] = useState(null);
  const [view, setView] = useState('menu');
  const [msg, setMsg] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    if (!session) return;
    supabase().from('saves').select('id,title,mode,updated_at').order('updated_at', { ascending: false })
      .then(({ data }) => setSaves(data || []));
  }, [session]);

  async function importSave(file) {
    setMsg('');
    try {
      const s = JSON.parse(await file.text());
      if (s.format !== 'life-rpg-save' || !MODES[s.mode] || !s.content?.M) throw new Error('formato');
      const { data, error } = await supabase().from('saves')
        .insert({ title: s.title || 'Partida importada', mode: s.mode, content: s.content, docs: s.docs || {} })
        .select('id').single();
      if (error) throw error;
      router.push('/partida/' + data.id);
    } catch { setMsg('Ese archivo no es una partida válida.'); }
  }

  return (
    <main className="hero">
      <div className="wrap">
        <div className="small" style={{ letterSpacing: 2 }}>TU VIDA · TU MUNDO · TUS MISIONES</div>
        <h1 className="title g">Life RPG</h1>
        {session === undefined ? null : !session ? <Login /> : view === 'menu' ? (
          <div className="menu">
            <button className="btn" onClick={() => router.push('/nueva')}>⚔️ Nueva partida</button>
            <button className="btn sec" disabled={!saves?.length} onClick={() => saves.length === 1 ? router.push('/partida/' + saves[0].id) : setView('continue')}>
              ▶ Continuar{saves?.length ? '' : ' (sin partidas)'}
            </button>
            <button className="btn sec" onClick={() => setView('profile')}>👤 Perfil</button>
          </div>
        ) : view === 'continue' ? (
          <div style={{ maxWidth: 480, margin: '24px auto 0' }}>
            <div className="saves">
              {saves.map(s => (
                <button key={s.id} className="save" onClick={() => router.push('/partida/' + s.id)}>
                  <span className="ic" style={{ background: MODES[s.mode]?.tokens.panel2, color: MODES[s.mode]?.tokens.xp }}>{MODES[s.mode]?.icon}</span>
                  <span style={{ flex: 1 }}><b className="g" style={{ fontSize: 18 }}>{s.title}</b><br /><span className="small">{MODES[s.mode]?.name} · {new Date(s.updated_at).toLocaleDateString('es-ES')}</span></span>
                </button>
              ))}
            </div>
            <button className="btn sec" style={{ marginTop: 16 }} onClick={() => setView('menu')}>← Volver</button>
          </div>
        ) : (
          <div className="card" style={{ maxWidth: 420, margin: '24px auto 0', textAlign: 'left' }}>
            <h3 className="g">Perfil</h3>
            <p className="small">Sesión iniciada como <b>{session.user.email}</b></p>
            <p className="small">Tus partidas son privadas: solo tú puedes verlas.</p>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={e => e.target.files[0] && importSave(e.target.files[0])} />
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              <button className="btn sec" onClick={() => fileRef.current.click()}>📥 Importar partida</button>
              <button className="btn sec" onClick={() => supabase().auth.signOut()}>Cerrar sesión</button>
              <button className="btn sec" onClick={() => setView('menu')}>← Volver</button>
            </div>
            {msg && <div className="err">{msg}</div>}
          </div>
        )}
      </div>
    </main>
  );
}
