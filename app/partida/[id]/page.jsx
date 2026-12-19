'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { useSession } from '../../../lib/useSession';
import { MODES, modeCss, blendOf } from '../../../lib/modes';
import { PREFS_SCRIPT } from '../../../lib/prefs';
import { StylePicker } from '../../../components/Prefs';
import { createBridge } from '../../../lib/bridge';

export default function Play() {
  const { id } = useParams();
  const router = useRouter();
  const session = useSession();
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
    const bridge = createBridge(save, setStatus);
    bridgeRef.current = bridge;
    window.__rpgDb = bridge.db;
    window.__rpgSample = bridge.sample;
    const cfg = JSON.stringify({ saveId: save.id, mode: save.mode, content: { ...save.content, blend: blendOf(save) } }).replace(/</g, '\\u003c');
    fetch('/engine.html').then(r => r.text()).then(engine => {
      frame.current.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        + '<script>' + PREFS_SCRIPT + 'window.__RPG__=' + cfg + ';window.claude={use:async function(n){return n==="db"?parent.__rpgDb:n==="sample"?parent.__rpgSample:null}};<\/script>'
        + '<style>body{margin:0}</style></head><body>' + engine + '<style>' + modeCss(mode, blendOf(save)) + '</style></body></html>';
    });
    const flush = () => bridge.flush();
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); bridge.flush(); };
  }, [save]);

  if (err) return <main className="wrap"><p>{err}</p><button className="btn sec" onClick={() => router.push('/')}>← Menú</button></main>;
  const mode = save ? MODES[save.mode] : null;
  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px max(3vw,12px)', paddingTop: 'max(8px,env(safe-area-inset-top))', background: 'var(--panel)', color: 'var(--ink)', borderBottom: '1px solid var(--line)' }}>
        <button className="btn sec" style={{ minHeight: 40, padding: '0 14px' }} onClick={() => { bridgeRef.current?.flush(); router.push('/'); }}>☰ Menú</button>
        <span className="g" style={{ flex: 1 }}>{mode?.icon}{save && blendOf(save) ? ' ' + MODES[blendOf(save)].icon : ''} {save?.title || 'Cargando…'}</span>
        <StylePicker frame={frame} />
        <span className="small">{status === 'saving' ? 'Guardando…' : status === 'saved' ? '✓ Guardado' : status === 'error' ? '⚠ Sin guardar' : ''}</span>
      </div>
      <iframe ref={frame} title="Partida" style={{ flex: 1, border: 0, width: '100%' }} />
    </div>
  );
}
