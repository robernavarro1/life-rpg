'use client';
import { PrefsPanel } from '../components/Prefs';
import Icon from '../components/Icon';
import InstallApp from '../components/InstallApp';
import Landing from '../components/Landing';
import PlanCard, { useAccess } from '../components/PlanCard';
import { track, trackDailyVisit } from '../lib/track';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, rememberDevice, setRememberDevice } from '../lib/supabase';
import { useSession } from '../lib/useSession';
import { MODES } from '../lib/modes';

// Comprueba la forma de una partida importada antes de guardarla (tipos y tamaños).
function ago(d) {
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 2) return 'ahora mismo';
  if (m < 60) return 'hace ' + m + ' min';
  const h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h';
  const dd = Math.round(h / 24); return dd === 1 ? 'ayer' : 'hace ' + dd + ' días';
}

function validSave(s) {
  const str = (v, max) => typeof v === 'string' && v.length <= max;
  const c = s?.content;
  if (s?.format !== 'life-rpg-save' || !MODES[s.mode] || !c || typeof c !== 'object') return false;
  if (!Array.isArray(c.M) || !c.M.length || c.M.length > 500) return false;
  if (!c.M.every(m => m && str(m.id, 60) && /^[\w-]+$/.test(m.id) && str(m.n, 200) && Array.isArray(m.acts) && Array.isArray(m.req))) return false;
  if (!Array.isArray(c.B) || !c.B.every(b => b && str(b.id, 40) && str(b.n, 80))) return false;
  if (!Array.isArray(c.LV) || !c.LV.every(l => l && str(l.n, 80) && Array.isArray(l.gate))) return false;
  if (s.title != null && !str(s.title, 80)) return false;
  if (s.docs != null && (typeof s.docs !== 'object' || Array.isArray(s.docs))) return false;
  return true;
}

function Login() {
  const [tab, setTab] = useState('link');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [remember, setRemember] = useState(true);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { setRemember(rememberDevice()); }, []);
  async function send(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    setRememberDevice(remember);
    if (tab === 'link') {
      const { error } = await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
      if (!error) track('login_link_sent');
      if (error) setErr(error.status === 429 ? 'Se han enviado demasiados emails. Espera un rato o entra con contraseña.' : 'No se pudo enviar el enlace. Revisa el email.'); else setSent(true);
    } else {
      if (tab === 'new') {
        const { data, error } = await supabase().auth.signUp({ email, password: pass, options: { emailRedirectTo: window.location.origin } });
        if (error) setErr(/registered|exists/i.test(error.message || '') ? 'Ya hay una cuenta con ese email. Entra con tu contraseña o con enlace.' : 'No se pudo crear la cuenta. Revisa el email y usa al menos 8 caracteres.');
        else if (!data.session) setSent(true);
      } else {
        const { error } = await supabase().auth.signInWithPassword({ email, password: pass });
        if (error) setErr('Email o contraseña incorrectos. Si aún no tienes contraseña, entra con enlace o crea una cuenta.');
      }
    }
    setBusy(false);
  }
  if (sent) return (
    <div className="card" style={{ maxWidth: 380, margin: '32px auto 0' }}>
      <h3 className="g">Revisa tu correo</h3>
      <p className="small">Te hemos enviado un enlace a <b>{email}</b>. Ábrelo en este mismo dispositivo y navegador para entrar. Si no llega en unos minutos, mira en spam o crea la cuenta con contraseña.</p>
      <p className="small">Consejo: una vez dentro, crea una contraseña en <b>Perfil</b> y no volverás a necesitar emails.</p>
    </div>
  );
  return (
    <form onSubmit={send} className="menu" style={{ textAlign: 'left' }}>
      <div className="seg" role="group" aria-label="Forma de entrar">
        <button type="button" aria-pressed={tab === 'link'} onClick={() => setTab('link')}>Enlace por email</button>
        <button type="button" aria-pressed={tab === 'pass'} onClick={() => setTab('pass')}>Contraseña</button>
        <button type="button" aria-pressed={tab === 'new'} onClick={() => setTab('new')}>Crear cuenta</button>
      </div>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" autoComplete="email" />
      {tab !== 'link' && <>
        <label htmlFor="pass">Contraseña</label>
        <input id="pass" type="password" required minLength={8} value={pass} onChange={e => setPass(e.target.value)} autoComplete={tab === 'new' ? 'new-password' : 'current-password'} placeholder={tab === 'new' ? 'Mínimo 8 caracteres' : ''} />
      </>}
      <label className="check"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Recordar este dispositivo</label>
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Un momento…' : tab === 'link' ? 'Enviar enlace de acceso' : tab === 'new' ? 'Crear mi cuenta' : 'Entrar'}</button>
      {err && <div className="err" role="alert">{err}</div>}
    </form>
  );
}

function PasswordBox() {
  const [p1, setP1] = useState('');
  const [msg, setMsg] = useState('');
  async function save(e) {
    e.preventDefault();
    const { error } = await supabase().auth.updateUser({ password: p1 });
    setMsg(error ? 'No se pudo guardar. Usa al menos 8 caracteres.' : 'Contraseña guardada. Ya puedes entrar sin emails.');
    if (!error) setP1('');
  }
  return (
    <form onSubmit={save} style={{ marginTop: 14 }}>
      <label htmlFor="newpass">Crear o cambiar contraseña</label>
      <input id="newpass" type="password" minLength={8} required value={p1} onChange={e => setP1(e.target.value)} autoComplete="new-password" placeholder="Mínimo 8 caracteres" />
      <button className="btn sec" style={{ marginTop: 8, width: '100%' }} type="submit">Guardar contraseña</button>
      {msg && <div className="small" style={{ marginTop: 6 }}>{msg}</div>}
    </form>
  );
}

export default function Home() {
  const session = useSession();
  const router = useRouter();
  const acc = useAccess(session);
  const [saves, setSaves] = useState(null);
  const [loadError, setLoadError] = useState(false);
  function loadSaves() {
    setLoadError(false);
    supabase().from('saves').select('id,title,mode,updated_at').order('updated_at', { ascending: false })
      .then(({ data, error }) => { if (error) setLoadError(true); else setSaves(data || []); }, () => setLoadError(true));
  }
  const [delId, setDelId] = useState(null), [delBusy, setDelBusy] = useState(false), [delMsg, setDelMsg] = useState('');
  function forgetLocal(id) {
    try { for (const st of [localStorage, sessionStorage]) for (const k of Object.keys(st)) if (k === 'liferpg-' + id || k === 'liferpg-pending-' + id || k === 'liferpg-q0-' + id) st.removeItem(k); } catch {}
  }
  async function removeSave(id) {
    setDelBusy(true);
    const { error } = await supabase().from('saves').delete().eq('id', id);
    setDelBusy(false); setDelId(null);
    if (error) { setDelMsg('No se pudo eliminar: ' + (error.message || error.code)); return; }
    forgetLocal(id);
    setSaves(x => x.filter(v => v.id !== id)); setDelMsg('Partida eliminada.');
  }
  const [view, setView] = useState('menu');
  const [msg, setMsg] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    if (!session) return;
    trackDailyVisit();
    // Cuenta recién creada: avisar al dueño una sola vez.
    try {
      const k = 'rpg-signup-' + session.user.id;
      if (!localStorage.getItem(k) && Date.now() - new Date(session.user.created_at).getTime() < 30 * 60 * 1000) {
        localStorage.setItem(k, '1');
        track('signup');
        fetch('/api/signup-alert', { method: 'POST', headers: { authorization: 'Bearer ' + session.access_token } }).catch(() => {});
      }
    } catch {}
    loadSaves();
  }, [session]);

  async function exportSave(id) {
    setDelMsg('');
    const { data, error } = await supabase().from('saves').select('title,mode,content,docs').eq('id', id).single();
    if (error || !data) { setDelMsg('No se pudo exportar la partida.'); return; }
    const blob = new Blob([JSON.stringify({ format: 'life-rpg-save', version: 1, ...data }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (data.title || 'partida').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setDelMsg('Copia descargada. Puedes importarla desde Perfil.');
  }
  const [wipe, setWipe] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  async function deleteAll() {
    const { error } = await supabase().from('saves').delete().not('id', 'is', null);
    if (error) { setMsg('No se pudieron borrar tus partidas. Inténtalo de nuevo.'); return; }
    await signOut(true);
  }
  async function signOut(force = false) {
    try {
      const pend = [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter(k => k.startsWith('liferpg-pending-'));
      if (pend.length && !confirmOut && force !== true) { setConfirmOut(true); setMsg('Tienes cambios de una partida sin sincronizar. Abre la partida con conexión para guardarlos, o pulsa otra vez «Cerrar sesión» para descartarlos.'); return; }
      for (const st of [localStorage, sessionStorage]) for (const k of Object.keys(st)) if (k.startsWith('liferpg-') || k === 'rpg-visit') st.removeItem(k);
    } catch {}
    await supabase().auth.signOut();
  }
  async function importSave(file) {
    setMsg('');
    try {
      if (file.size > 2_000_000) { setMsg('Ese archivo es demasiado grande para ser una partida.'); return; }
      const s = JSON.parse(await file.text());
      if (!validSave(s)) { setMsg('Ese archivo no es una partida válida.'); return; }
      setMsg('Importando…');
      const { data, error } = await supabase().from('saves')
        .insert({ title: s.title || 'Partida importada', mode: s.mode, content: s.content, docs: s.docs || {} })
        .select('id').single();
      if (error) { setMsg(error.code === '42501' ? 'Tu prueba gratis ha terminado: suscríbete desde el menú para importar partidas.' : 'No se pudo guardar la partida. Inténtalo de nuevo.'); return; }
      router.push('/partida/' + data.id);
    } catch { setMsg('No se pudo leer el archivo. ¿Es el .json de la partida?'); }
  }

  return (
    <main className="hero">
      <div className="wrap">
        <div className="brandRow"><svg className="brandIc" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#211C17"/><path d="M256 104l44 102 110 10-83 73 25 108-96-57-96 57 25-108-83-73 110-10z" fill="#D4B062"/></svg><span className="small eyebrow">Tu vida, tu mundo, tus misiones</span></div>
        <h1 className={'title g' + (session ? ' titleSm' : '')}>Life RPG</h1>
        {!session && <Landing />}
        {!session ? <div id="entrar" className="entrar"><h2 className="g" style={{ fontSize: 22, margin: '0 0 12px' }}>Entra o crea tu cuenta</h2>{session === undefined ? <p className="small" role="status">Comprobando tu sesión…</p> : <Login />}<p className="small" style={{ marginTop: 12 }}>Con el enlace por email no necesitas contraseña: si no tienes cuenta, se crea al entrar. Otros jugadores no pueden ver tus partidas. <a href="/privacidad">Privacidad</a> · <a href="/condiciones">Condiciones</a>.</p></div> : view === 'menu' ? (
          <div className="menu">
            <PlanCard a={acc} />
            {saves?.length > 0 && (() => { const last = saves[0]; return (
              <div className="resume">
                <span className="resumeIc"><Icon name={last.mode} /></span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="small">Seguir jugando · {ago(last.updated_at)}</div>
                  <b className="resumeT">{last.title}</b>
                </div>
                <button className="btn" onClick={() => router.push('/partida/' + last.id)}><Icon name="play" /> Jugar</button>
              </div>); })()}
            <button className={saves?.length ? 'btn sec' : 'btn'} disabled={acc?.state === 'expired'} onClick={() => router.push('/nueva')}><Icon name="plus" /> Nueva partida</button>
            {loadError && <div className="err" role="alert">No hemos podido cargar tus partidas. Tus datos siguen guardados. <button className="btn sec" style={{ minHeight: 36, marginLeft: 6 }} onClick={loadSaves}>Reintentar</button></div>}
            <button className="btn sec" disabled={!saves?.length} onClick={() => setView('continue')}>
              <Icon name="list" /> {saves === null ? (loadError ? 'Mis partidas' : 'Cargando partidas…') : saves.length ? `Mis partidas (${saves.length})` : 'Mis partidas (ninguna aún)'}
            </button>
            <button className="btn sec" onClick={() => setView('profile')}><Icon name="user" /> Perfil</button>
            <div className="homeReco">
              <h2 className="g">¿Qué te apetece jugar hoy?</h2>
              <p className="small" style={{ margin: '6px 0 0' }}>Cuéntanos qué buscas y te recomendaremos la mejor experiencia de juego. Incluso podemos combinar varios modos para ti.</p>
              <button className="btn" style={{ width: '100%', marginTop: 14 }} onClick={() => router.push('/recomendador')}><Icon name="compass" /> Encontrar mi modo</button>

              {session.user.user_metadata?.plan && (() => { const pl = session.user.user_metadata.plan; return (
                <div className="small" style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                  <b style={{ color: 'var(--ink)' }}>Tu plan guardado{pl.minutes ? ' · ' + pl.minutes + ' min' : ''}</b>
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>{(pl.plan || []).map((x, k) => <li key={k}>{x.min} min · {x.what} ({MODES[x.mode]?.name})</li>)}</ul>
                </div>); })()}
            </div>
          </div>
        ) : view === 'continue' ? (
          <div style={{ maxWidth: 480, margin: '24px auto 0' }}>
            <div className="saves">
              {saves.map(s => delId === s.id ? (
                <div key={s.id} className="delConfirm" role="alertdialog" aria-labelledby={'del-' + s.id}>
                  <b id={'del-' + s.id}>¿Eliminar «{s.title}»?</b>
                  <div className="small">Se borra para siempre, con todo su progreso. No se puede deshacer. Si quieres conservar una copia, no la elimines todavía.</div>
                  <div className="row2">
                    <button className="btn danger" disabled={delBusy} onClick={() => removeSave(s.id)}>{delBusy ? 'Eliminando…' : 'Sí, eliminar'}</button>
                    <button className="btn sec" onClick={() => setDelId(null)}>Cancelar</button>
                  </div>
                </div>
              ) : (
                <div key={s.id} className="saveRow">
                  <button className="save" onClick={() => router.push('/partida/' + s.id)}>
                    <span className="ic" style={{ background: MODES[s.mode]?.tokens.panel2, color: MODES[s.mode]?.tokens.xp }}><Icon name={s.mode} size={24} /></span>
                    <span style={{ flex: 1 }}><b className="g" style={{ fontSize: 18 }}>{s.title}</b><br /><span className="small">{MODES[s.mode]?.name} · {new Date(s.updated_at).toLocaleDateString('es-ES')}</span></span>
                  </button>
                  <button className="saveDel" aria-label={'Exportar ' + s.title} title="Descargar una copia" onClick={() => exportSave(s.id)}><Icon name="download" /></button>
                  <button className="saveDel" aria-label={'Eliminar ' + s.title} title="Eliminar partida" onClick={() => { setDelMsg(''); setDelId(s.id); }}><Icon name="trash" /></button>
                </div>
              ))}
              {!saves.length && <p className="small">No tienes partidas guardadas.</p>}
              {delMsg && <p className="small" role="status">{delMsg}</p>}
            </div>
            <button className="btn sec" style={{ marginTop: 16 }} onClick={() => setView('menu')}>← Volver</button>
          </div>
        ) : (
          <div className="card" style={{ maxWidth: 420, margin: '24px auto 0', textAlign: 'left' }}>
            <h3 className="g">Perfil</h3>
            <p className="small">Sesión iniciada como <b>{session.user.email}</b></p>
            <p className="small">Otros jugadores no pueden ver tus partidas. <a href="/privacidad">Cómo tratamos tus datos</a>.</p>
            <p className="small">Dispositivo: {rememberDevice() ? 'recordado (la sesión sigue abierta)' : 'no recordado (se cierra al salir)'}</p>
            <PasswordBox />
            <PrefsPanel />
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={e => e.target.files[0] && importSave(e.target.files[0])} />
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              <button className="btn sec" onClick={() => fileRef.current.click()}><Icon name="upload" /> Importar partida</button>
              <button className="btn sec" onClick={() => signOut()}>Cerrar sesión</button>
              {!wipe ? <button className="btn sec" onClick={() => setWipe(true)}>Borrar todas mis partidas</button> : (
                <div className="delConfirm" role="alertdialog" aria-labelledby="wipeT">
                  <b id="wipeT">¿Borrar todas tus partidas?</b>
                  {acc?.sub && !['canceled', 'incomplete_expired'].includes(acc.sub.status) && <div className="err">Tienes una suscripción: borrar tus partidas no la cancela. Cancélala antes desde «Gestionar o cancelar suscripción».</div>}
                  <div className="small">Se eliminan para siempre y se cierra la sesión. Descarga antes una copia si la quieres. Para borrar también tu email, escríbenos (lo explicamos en <a href="/privacidad">Privacidad</a>).</div>
                  <div className="row2"><button className="btn danger" onClick={deleteAll}>Sí, borrar todo</button><button className="btn sec" onClick={() => setWipe(false)}>Cancelar</button></div>
                </div>
              )}
              <button className="btn sec" onClick={() => setView('menu')}>← Volver</button>
            </div>
            {msg && <div className="err" role="alert">{msg}</div>}
          </div>
        )}
        {(session === null || (session && view === 'menu')) && <InstallApp />}
      </div>
    </main>
  );
}
