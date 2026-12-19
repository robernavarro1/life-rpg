'use client';
import { useEffect, useState } from 'react';
import { getPrefs, setPrefs, applyPrefs } from '../lib/prefs';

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
      <Seg id="pt" label="Tema" value={p.theme} onChange={up('theme')} options={[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']]} />
    </div>
  );
}
