'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { useSession } from '../../../lib/useSession';
import { MODES, modeCss, blendOf } from '../../../lib/modes';
import { PREFS_SCRIPT } from '../../../lib/prefs';
import { StylePicker } from '../../../components/Prefs';
import { createBridge } from '../../../lib/bridge';
import Icon from '../../../components/Icon';
import PlanCard, { useAccess } from '../../../components/PlanCard';

export default function Play() {
  const { id } = useParams();
  const router = useRouter();
  const session = useSession();
  const acc = useAccess(session);
  const frame = useRef();
  const bridgeRef = useRef();
  const [save, setSave] = useState(null);
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (session === null) router.replace('/');
    if (!session) return;
    supabase().from('saves').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error || !data) setErr('No se encontró la partida.'); else setSave(data);
    });
  }, [session, id, router]);

  useEffect(() => {
    if (!save) return;
    const mode = MODES[save.mode] || MODES.exito;
    const bridge = createBridge(save, st => {
      setStatus(st);
      // Que el aviso de dentro del juego diga lo mismo que la cabecera.
      try { const el = frame.current?.contentDocument?.getElementById('sync'); if (el && st === 'error') el.textContent = 'Sin conexión: tus cambios se guardarán en cuanto vuelva.'; else if (el && st === 'saved') el.textContent = 'Progreso sincronizado en tu cuenta.'; } catch {}
    });
    bridgeRef.current = bridge;
    window.__rpgDb = bridge.db;
    window.__rpgSample = bridge.sample;
    const cfg = JSON.stringify({ saveId: save.id, mode: save.mode, content: { ...save.content, blend: blendOf(save) } }).replace(/</g, '\\u003c');
    fetch('/engine.html').then(r => r.text()).then(engine => {
      frame.current.srcdoc = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Partida · Life RPG</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        + '<script>' + PREFS_SCRIPT + 'window.__RPG__=' + cfg + ';window.claude={use:async function(n){return n==="db"?parent.__rpgDb:n==="sample"?parent.__rpgSample:null}};<\/script>'
        + '<style>body{margin:0}</style></head><body>' + engine + '<style>' + modeCss(mode, blendOf(save)) + '</style></body></html>';
    });
    const flush = () => bridge.flush();
    const warn = e => { if (bridge.isDirty()) { bridge.flush(); e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', warn);
    const onVis = () => { if (document.visibilityState === 'visible') bridge.refresh(); else bridge.flush(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { window.removeEventListener('pagehide', flush); window.removeEventListener('beforeunload', warn); document.removeEventListener('visibilitychange', onVis); bridge.flush(); };
  }, [save]);

  if (acc?.state === 'expired') return <main className="wrap" style={{ paddingTop: 48, maxWidth: 520 }}><h1 className="g" style={{ fontSize: 28 }}>Tu prueba gratis ha terminado</h1><PlanCard a={acc} /><button className="btn sec" style={{ marginTop: 12 }} onClick={() => router.push('/')}>Volver al menú</button></main>;
  if (err) return <main className="wrap" style={{ paddingTop: 48 }}><h1 className="g" style={{ fontSize: 28 }}>No encontramos esa partida</h1><p className="small">Puede que se haya eliminado o que pertenezca a otra cuenta.</p><button className="btn" onClick={() => router.push('/')}>Volver al menú</button></main>;
  const mode = save ? MODES[save.mode] : null;
  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <div inert={status === 'paywall' || status === 'gone' ? '' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px max(3vw,12px)', paddingTop: 'max(8px,env(safe-area-inset-top))', background: 'var(--panel)', color: 'var(--ink)', borderBottom: '1px solid var(--line)' }}>
        <button className="btn sec" aria-label="Volver al menú" style={{ minHeight: 44, padding: '0 12px', flex: 'none' }} onClick={() => { bridgeRef.current?.flush(); router.push('/'); }}>☰<span className="hideSm"> Menú</span></button>
        <span className="g" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>{save && <Icon name={save.mode} />}{save && blendOf(save) ? <Icon name={blendOf(save)} /> : null}<span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{save?.title || 'Cargando…'}</span></span>
        <span className="hideSm"><StylePicker frame={frame} /></span>
        <span className="small" role="status" aria-live="polite">{status === 'saving' ? 'Guardando…' : status === 'saved' ? '✓ Guardado' : status === 'error' ? '⚠ Sin conexión' : status === 'gone' ? '⚠ Partida eliminada' : status === 'toobig' ? '⚠ Partida demasiado grande' : status === 'paywall' ? '⚠ Prueba terminada' : ''}</span>
      </div>
      {status === 'paywall' && <div role="alertdialog" aria-modal="true" aria-labelledby="payT" style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.55)', padding: 16 }}><div className="card" style={{ maxWidth: 440 }}><h2 id="payT" className="g" style={{ fontSize: 22 }}>{acc?.misconfigured ? 'No se puede guardar ahora mismo' : 'Tu prueba gratis ha terminado'}</h2><p className="small">{acc?.misconfigured ? 'Los pagos están en mantenimiento. Tus últimos cambios se han quedado en este dispositivo y se subirán en cuanto se resuelva.' : 'Tus últimos cambios se han quedado guardados en este dispositivo y se subirán cuando te suscribas.'}</p><PlanCard a={{ ...(acc || {}), state: 'expired' }} /><button className="btn sec" autoFocus style={{ marginTop: 10 }} onClick={() => router.push('/')}>Volver al menú</button></div></div>}
      {status === 'gone' && <div role="alertdialog" aria-labelledby="goneT" style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.55)', padding: 16 }}><div className="card" style={{ maxWidth: 420 }}><h2 id="goneT" className="g" style={{ fontSize: 22 }}>Esta partida se ha eliminado</h2><p className="small">Se borró desde otro dispositivo o sesión, así que lo que hagas aquí ya no se guarda.</p><button className="btn" autoFocus onClick={() => router.push('/')}>Volver al menú</button></div></div>}
      {status === 'toobig' && <div className="err" role="alert" style={{ padding: '8px 16px' }}>Tu partida ha llegado al tamaño máximo y no se puede guardar más. Descarga una copia desde «Continuar» y borra notas o misiones antiguas.</div>}
      <iframe ref={frame} title="Partida" inert={status === 'paywall' || status === 'gone' ? '' : undefined} style={{ flex: 1, border: 0, width: '100%' }} />
    </div>
  );
}
