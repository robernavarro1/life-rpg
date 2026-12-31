'use client';
import { useEffect, useState } from 'react';
import { getPrefs, setPrefs, applyPrefs, loadStyleFonts } from '../lib/prefs';
import { STYLES } from '../lib/design';

// Aplica las preferencias al cargar cualquier pantalla.
export function PrefsApply() {
  useEffect(() => { applyPrefs(document, getPrefs()); }, []);
  return null;
}

function Seg({ label, value, options, onChange, id }) {
  return (
    <fieldset className="pref">
      <legend>{label}</legend>
      <div className="seg" role="radiogroup" aria-labelledby={id} style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
        {options.map(([v, t]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} aria-selected={value === v} onClick={() => onChange(v)}>{t}</button>
        ))}
      </div>
    </fieldset>
  );
}

// Panel de preferencias del Perfil.
export function PrefsPanel() {
  const [p, setP] = useState(null);
  useEffect(() => { setP(getPrefs()); }, []);
  if (!p) return null;
  const up = k => v => setP(setPrefs({ [k]: v }));
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3>Cómo quieres ver la app</h3>
      <p className="small" style={{ marginTop: 4 }}>Puedes cambiarlo cuando quieras. Se aplica también dentro de tus partidas.</p>
      <Seg id="pd" label="Cantidad de información" value={p.depth} onChange={up('depth')} options={[['simple', 'Sencilla'], ['full', 'Completa']]} />
      <p className="small" style={{ margin: '4px 0 0' }}>{p.depth === 'simple' ? 'Solo lo esencial: tu personaje, misiones y diarias.' : 'Todo: árbol, finanzas, calendario, logros y estadísticas.'}</p>
      <Seg id="ps" label="Tamaño de texto" value={p.size} onChange={up('size')} options={[['m', 'Normal'], ['l', 'Grande'], ['xl', 'Muy grande']]} />
      <Seg id="pst" label="Estilo visual" value={p.style} onChange={up('style')} options={STYLES.map(x => [x[0], x[1]])} />
      <p className="small" style={{ margin: '4px 0 0' }}>{(STYLES.find(x => x[0] === p.style) || STYLES[0])[2]}</p>
      <Seg id="pt" label="Tema" value={p.theme} onChange={up('theme')} options={[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']]} />
    </div>
  );
}

// Selector rápido de estilo (como un interruptor de modo noche). `frame` = iframe del juego, si lo hay.
export function StylePicker({ frame }) {
  const [p, setP] = useState(null);
  useEffect(() => { setP(getPrefs()); }, []);
  if (!p) return null;
  const pick = v => {
    const n = setPrefs({ style: v }); setP(n);
    try { const d = frame?.current?.contentDocument; if (d) { d.documentElement.setAttribute('data-style', v); loadStyleFonts(d, v); } } catch {}
  };
  return (
    <label className="stylePick" title="Estilo visual">
      <span aria-hidden="true">◐</span>
      <span className="sr">Estilo visual</span>
      <select value={p.style} onChange={e => pick(e.target.value)}>
        {STYLES.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}
      </select>
    </label>
  );
}
