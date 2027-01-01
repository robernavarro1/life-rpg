'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { useSession } from '../../lib/useSession';
import { MODES } from '../../lib/modes';
import Icon from '../../components/Icon';
// Iconos de línea para las opciones del formulario (en lugar de emojis).
const EMO = { '🌿': 'leaf', '🔥': 'flame', '🛠️': 'tool', '🏗️': 'building', '💰': 'coin', '✅': 'check', '🧘': 'nirvana', '📚': 'book', '🎨': 'palette', '🤝': 'users', '🎓': 'cap', '🧭': 'compass', '♟️': 'target', '📈': 'chart', '✨': 'spark', '🗺️': 'map', '⚔️': 'swords', '🕯️': 'moon', '💬': 'chat', '🗂️': 'folder', '🧍': 'person', '👥': 'users', '🌍': 'globe', '🤷': 'help', '⚡': 'bolt', '😮\u200d💨': 'moon', '🌱': 'leaf', '🎯': 'target', '☕': 'coffee', '⏱️': 'timer' };
const Ic = ({ g }) => EMO[g] ? <Icon name={EMO[g]} size={22} /> : <>{g}</>;
import { GOALS, STYLES, INTENSITY, TIME, COMPANY, PROGRESSION, DIFFICULTY, MOOD, COMFORT, PRIORITY, TRAITS, recommend, reasonsFor, smartRandom } from '../../lib/recommender';

const STORE = 'rpg-reco-answers';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } };
const keep = a => { try { localStorage.setItem(STORE, JSON.stringify(a)); } catch {} };
const DIFF_LABEL = ['', 'Muy suave', 'Suave', 'Media', 'Exigente', 'Muy exigente'];

const ALL_STEPS = [
  { k: 'goals', t: '¿Qué te apetece conseguir?', s: 'Elige todas las que quieras.', type: 'multi', opts: GOALS },
  { k: 'intensity', t: '¿Qué intensidad buscas?', s: 'Desliza hasta donde te sientas cómodo.', type: 'slider', opts: INTENSITY },
  { k: 'time', t: '¿Cuánto tiempo tienes al día?', s: 'El plan se ajustará a este tiempo.', type: 'single', opts: TIME.map(([v, l]) => [v, '⏱️', l]) },
  { k: 'company', t: '¿Cómo quieres jugar?', s: 'Cada persona juega su propia partida, pero el modo puede empujarte a conectar con otros.', type: 'single', opts: COMPANY },
  { k: 'styles', t: '¿Qué tipo de experiencia prefieres?', s: 'Elige todas las que quieras.', type: 'multi', opts: STYLES },
  { k: 'progression', t: '¿Qué importancia tiene progresar?', s: 'Niveles, XP y jefes derrotados.', type: 'slider', opts: PROGRESSION },
  { k: 'difficulty', t: '¿Qué nivel de dificultad buscas?', s: 'Lo exigentes que serán tus misiones.', type: 'single', opts: DIFFICULTY.map(([v, l]) => [v, '🎚️', l]) },
  { k: 'mood', t: '¿Cómo te encuentras hoy?', s: 'Opcional, pero ayuda a afinar.', type: 'single', opts: MOOD },
  { k: 'comfort', t: '¿Quieres salir de tu zona de confort?', s: '', type: 'single', opts: COMFORT.map(([v, l]) => [v, '🧭', l]) },
  { k: 'extra', t: 'Preferencias adicionales', s: 'Todo opcional.', type: 'extra' },
];
const QUICK = ['goals', 'intensity', 'time'];

function ModeArt({ id, size = 120 }) {
  const m = MODES[id];
  return <div className="rArt" style={{ width: size, height: size, background: `linear-gradient(160deg,${m.tokens.s1},${m.tokens.s2})`, color: m.tokens.xp, fontSize: size * .45 }}>{m.icon}</div>;
}
function Ring({ v, color }) {
  return <div className="ring" style={{ background: `conic-gradient(${color} ${v * 3.6}deg, rgba(255,255,255,.12) 0)` }}><span><b className="g">{v}%</b><small>afinidad</small></span></div>;
}

function Wizard() {
  const router = useRouter();
  const qs = useSearchParams();
  const session = useSession();
  const mode = qs.get('m') || 'full';
  const steps = useMemo(() => mode === 'quick' ? ALL_STEPS.filter(s => QUICK.includes(s.k)) : mode === 'mood' ? ALL_STEPS.filter(s => s.k === 'mood') : ALL_STEPS, [mode]);
  const [ans, setAns] = useState({});
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [history, setHistory] = useState([]);
  const [focus, setFocus] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => { const a = load(); setAns(mode === 'full' || mode === 'quick' ? { ...a, mood: undefined } : a); }, [mode]);
  useEffect(() => {
    if (session === null) router.replace('/');
    if (!session) return;
    supabase().from('saves').select('id,mode,updated_at').order('updated_at', { ascending: false }).then(({ data }) => setHistory(data || []));
  }, [session, router]);

  const set = (k, v) => setAns(a => ({ ...a, [k]: v }));
  const toggle = (k, v) => setAns(a => { const l = a[k] || []; return { ...a, [k]: l.includes(v) ? l.filter(x => x !== v) : [...l, v] }; });
  const finish = () => { keep(ans); setDone(true); setFocus(null); window.scrollTo({ top: 0 }); };
  const res = useMemo(() => done ? recommend(ans, { history }) : null, [done, ans, history]);

  if (!done) {
    const st = steps[i];
    const pct = Math.round(100 * (i + 1) / steps.length);
    return (
      <main className="rWrap">
        <div className="top"><button className="btn sec" onClick={() => router.push('/')}>← Menú</button><span className="small">{mode === 'quick' ? 'Recomendación rápida' : mode === 'mood' ? 'Según cómo estás hoy' : 'Encontrar mi modo'} · {i + 1}/{steps.length}</span></div>
        <div className="rProg"><i style={{ width: pct + '%' }} /></div>
        <section className="rStep" key={st.k}>
          <h1 className="g">{st.t}</h1>
          {st.s && <p className="small">{st.s}</p>}
          {st.type === 'multi' && <div className="rCards">{st.opts.map(([v, ic, l]) => (
            <button key={v} className="rCard" aria-pressed={(ans[st.k] || []).includes(v)} onClick={() => toggle(st.k, v)}><span className="ic"><Ic g={ic} /></span>{l}</button>))}</div>}
          {st.type === 'single' && <div className="rCards">{st.opts.map(([v, ic, l]) => (
            <button key={v} className="rCard" aria-pressed={String(ans[st.k]) === String(v)} onClick={() => set(st.k, String(ans[st.k]) === String(v) ? undefined : v)}><span className="ic"><Ic g={ic} /></span>{l}</button>))}</div>}
          {st.type === 'slider' && (
            <div className="rSlider">
              <input type="range" min="0" max={st.opts.length - 1} step="1" value={ans[st.k] ?? Math.floor((st.opts.length - 1) / 2)} onChange={e => set(st.k, +e.target.value)} aria-label={st.t} />
              <div className="rVal g">{st.opts[ans[st.k] ?? Math.floor((st.opts.length - 1) / 2)]}</div>
              <div className="rTicks"><span>{st.opts[0]}</span><span>{st.opts[st.opts.length - 1]}</span></div>
              {ans[st.k] == null && <button className="btn sec" style={{ marginTop: 12 }} onClick={() => set(st.k, Math.floor((st.opts.length - 1) / 2))}>Confirmar este valor</button>}
            </div>)}
          {st.type === 'extra' && (
            <div className="rExtra">
              {Object.values(MODES).map(m => (
                <div key={m.id} className="rModeRow">
                  <span className="ic" style={{ color: m.tokens.xp }}><Icon name={m.id} size={24} /></span><b>{m.name}</b>
                  <div className="rTri">
                    {[['favs', '❤️ Me encanta'], ['tired', '😴 Lo he jugado mucho'], ['avoid', '🚫 Evitar']].map(([k, l]) => (
                      <button key={k} className="fchipR" aria-pressed={(ans[k] || []).includes(m.id)} onClick={() => toggle(k, m.id)}>{l}</button>))}
                  </div>
                </div>))}
              <h3 className="g" style={{ marginTop: 18, fontSize: 18 }}>¿Qué quieres priorizar?</h3>
              <div className="rCards">{PRIORITY.map(([v, l]) => <button key={v} className="rCard" aria-pressed={ans.priority === v} onClick={() => set('priority', ans.priority === v ? undefined : v)}>{l}</button>)}</div>
            </div>)}
        </section>
        <div className="rNav">
          <button className="btn sec" disabled={i === 0} onClick={() => setI(i - 1)}>← Atrás</button>
          <button className="btn sec" onClick={() => i < steps.length - 1 ? setI(i + 1) : finish()}>Saltar</button>
          <button className="btn" onClick={() => i < steps.length - 1 ? setI(i + 1) : finish()}>{i < steps.length - 1 ? 'Siguiente →' : 'Ver mi recomendación ✨'}</button>
        </div>
        {i > 0 && <button className="linkBtn" onClick={finish}>Ya tengo suficiente: recomiéndame con lo que he contestado</button>}
      </main>
    );
  }

  const r = res;
  if (!r) return <main className="rWrap"><p>Has descartado todos los modos 😅</p><button className="btn" onClick={() => { setDone(false); setI(steps.length - 1); }}>Cambiar preferencias</button></main>;
  const bestId = focus || r.best.id;
  const best = r.ranked.find(x => x.id === bestId);
  const bm = MODES[bestId], bt = TRAITS[bestId];
  const goalsHit = (ans.goals || []).map(g => GOALS.find(x => x[0] === g)).filter(g => g && Object.keys(g[3]).some(d => bt.v[d] >= .6));
  const saveOf = id => history.find(h => h.mode === id);
  const tryMode = id => { const s = saveOf(id); router.push(s ? '/partida/' + s.id : '/nueva?mode=' + id); };
  async function savePlan() {
    const plan = { at: new Date().toISOString(), best: bestId, pair: r.pair, plan: r.plan, minutes: r.minutes };
    const { error } = await supabase().auth.updateUser({ data: { plan } });
    setMsg(error ? 'No se pudo guardar el plan.' : '✓ Plan guardado en tu cuenta. Lo verás en la pantalla de inicio.');
  }
  const others = [r.alt, r.surprise].filter((x, k, a) => x && x.id !== bestId && a.findIndex(y => y && y.id === x.id) === k);
  const totalMin = r.plan.reduce((a, b) => a + b.min, 0);

  return (
    <main className="rWrap">
      <div className="top"><button className="btn sec" onClick={() => router.push('/')}>← Menú</button><span className="small">Resultado basado en tus respuestas{history.length ? ' y tus partidas' : ''}</span></div>

      <section className="rHero" style={{ '--c': bm.tokens.xp, background: `linear-gradient(160deg,${bm.tokens.s1},${bm.tokens.panel} 55%)`, color: bm.tokens.ink }}>
        <div className="small" style={{ letterSpacing: 2, color: bm.tokens.mute }}>{focus ? 'SORPRESA INTELIGENTE' : 'TU RECOMENDACIÓN PERSONALIZADA'}</div>
        <div className="rHeroIn">
          <ModeArt id={bestId} size={140} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 className="g" style={{ fontSize: 'clamp(32px,6vw,52px)' }}>{bm.name}</h1>
            <p style={{ color: bm.tokens.mute, margin: '6px 0 0' }}>{bt.focus}</p>
          </div>
          <Ring v={best.affinity} color={bm.tokens.xp} />
        </div>
        <div className="rGrid">
          <div><h3 className="g">Por qué te lo recomendamos</h3><ul>{reasonsFor(best).slice(0, 4).map(x => <li key={x}>Este modo {x}.</li>)}{!best.parts.length && <li>Es el que mejor equilibra tus respuestas.</li>}</ul></div>
          <div><h3 className="g">Ventajas para lo que buscas</h3><ul>{goalsHit.length ? goalsHit.map(g => <li key={g[0]}>{g[2]}</li>) : <li>Elige objetivos en el formulario para verlo en detalle.</li>}</ul></div>
          <div className="rFacts">
            <div><span className="small">Sesión típica</span><b className="g">{bt.session[0]}–{bt.session[1]} min</b></div>
            <div><span className="small">Dificultad</span><b className="g">{DIFF_LABEL[bt.difficulty]}</b></div>
            <div><span className="small">Mundo</span><b className="g">{bm.world}</b></div>
            <div><span className="small">Compatibilidad</span><b className="g">Partida propia</b></div>
          </div>
        </div>
        <div className="rBtns">
          <button className="btn" style={{ background: bm.tokens.acc }} onClick={() => tryMode(bestId)}>{saveOf(bestId) ? '▶ Continuar mi partida' : '⚔️ Probar esta recomendación'}</button>
          <button className="btn sec" onClick={() => document.getElementById('otras').scrollIntoView({ behavior: 'smooth' })}>Ver otras opciones</button>
          <button className="btn sec" onClick={() => { const s = smartRandom(ans, { history }, bestId); if (s) { setFocus(s.id); window.scrollTo({ top: 0, behavior: 'smooth' }); } }}>🎲 Sorpréndeme</button>
          <button className="btn sec" onClick={() => { setDone(false); setI(0); }}>Cambiar mis preferencias</button>
          <button className="btn sec" onClick={savePlan}>💾 Guardar mi plan</button>
        </div>
        {msg && <p className="small" style={{ color: bm.tokens.xp }}>{msg}</p>}
      </section>

      <section className="rSec">
        <h2 className="g">Tu plan de juego{r.minutes ? ` · ${r.minutes} min` : ''}</h2>
        <p className="small">{r.plan.length === 1 ? 'Con tu tiempo, lo mejor es una única actividad bien hecha.' : 'Repartido según las sesiones reales de cada modo.'}</p>
        <div className="rPlan">{r.plan.map((p, k) => { const m = MODES[p.mode]; return (
          <div key={k} className="rPlanRow"><span className="ic" style={{ background: m.tokens.panel2, color: m.tokens.xp }}><Icon name={m.id} size={22} /></span>
            <div style={{ flex: 1 }}><b>{p.what}</b><div className="small">{m.name}</div><div className="rBar"><i style={{ width: (100 * p.min / totalMin) + '%', background: m.tokens.xp }} /></div></div>
            <b className="g">{p.min} min</b></div>); })}</div>
      </section>

      {r.pair && (
        <section className="rSec">
          <h2 className="g">Combinación recomendada</h2>
          <div className="rPair">
            {[['Modo principal', r.pair.main], ['Modo secundario', r.pair.side]].map(([lab, id]) => (
              <div key={id} className="card rMini"><ModeArt id={id} size={64} /><div><span className="small">{lab}</span><h3 className="g">{MODES[id].name}</h3><p className="small" style={{ margin: 0 }}>Aporta: {TRAITS[id].focus.toLowerCase()}.</p></div></div>))}
          </div>
          <ul className="rList">
            <li><b>Por qué funcionan juntos:</b> cubren necesidades distintas ({TRAITS[r.pair.main].focus.split(',')[0].toLowerCase()} y {TRAITS[r.pair.side].focus.split(',')[0].toLowerCase()}), así que uno descansa del otro.</li>
            <li><b>Cómo alternarlos:</b> son partidas independientes. Juega el principal la mayoría de días y el secundario 1–2 veces por semana o en bloques cortos.</li>
            <li><b>Ojo:</b> no comparten XP ni misiones; cada uno avanza por separado.</li>
          </ul>
        </section>)}

      {r.hybrid && (
        <section className="rSec">
          <h2 className="g">Experiencia híbrida</h2>
          <div className="card rMini"><ModeArt id={r.hybrid.base} size={64} /><div>
            <h3 className="g">{MODES[r.hybrid.base].name} + toque {MODES[r.hybrid.flavor].name}</h3>
            <p className="small" style={{ margin: 0 }}>Juega en el mundo de <b>{MODES[r.hybrid.base].name}</b> y usa <b>📜 Forjar nueva misión</b> para crear 1–2 misiones al estilo de <b>{MODES[r.hybrid.flavor].name}</b> ({TRAITS[r.hybrid.flavor].focus.toLowerCase()}). Todo en una sola partida.</p>
          </div></div>
        </section>)}

      <section className="rSec" id="otras">
        <h2 className="g">Otras opciones que pueden interesarte</h2>
        <div className="rOthers">{others.map(o => { const m = MODES[o.id]; return (
          <div key={o.id} className="card rOther">
            <div className="rMini"><ModeArt id={o.id} size={64} /><div><h3 className="g">{m.name}</h3><span className="small">{o === r.surprise && o !== r.alt ? '🎲 Descubrimiento' : 'Alternativa'} · {o.affinity}% afinidad</span></div></div>
            <ul className="rList">{(reasonsFor(o).slice(0, 2).length ? reasonsFor(o).slice(0, 2) : ['ofrece una experiencia distinta a tu primera opción']).map(x => <li key={x}>Este modo {x}.</li>)}</ul>
            <button className="btn sec" onClick={() => tryMode(o.id)}>{saveOf(o.id) ? '▶ Continuar' : 'Probar'}</button>
          </div>); })}</div>
      </section>

      <section className="rSec">
        <h2 className="g">Comparador</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="rTable"><thead><tr><th></th>{r.ranked.map(x => <th key={x.id}>{MODES[x.id].icon} {MODES[x.id].name}</th>)}</tr></thead>
            <tbody>
              <tr><td>Afinidad</td>{r.ranked.map(x => <td key={x.id}><b>{x.affinity}%</b></td>)}</tr>
              <tr><td>Intensidad</td>{r.ranked.map(x => <td key={x.id}>{['', 'Muy relajada', 'Relajada', 'Equilibrada', 'Intensa', 'Muy intensa', 'Extrema'][Math.round(TRAITS[x.id].intensity)]}</td>)}</tr>
              <tr><td>Sesión típica</td>{r.ranked.map(x => <td key={x.id}>{TRAITS[x.id].session.join('–')} min</td>)}</tr>
              <tr><td>Dificultad</td>{r.ranked.map(x => <td key={x.id}>{DIFF_LABEL[TRAITS[x.id].difficulty]}</td>)}</tr>
              <tr><td>Progresión</td>{r.ranked.map(x => <td key={x.id}>{TRAITS[x.id].progression >= .9 ? 'Muy marcada' : TRAITS[x.id].progression >= .6 ? 'Constante' : 'Suave'}</td>)}</tr>
              <tr><td>Enfoque</td>{r.ranked.map(x => <td key={x.id} className="small">{TRAITS[x.id].focus}</td>)}</tr>
              <tr><td>Tu historial</td>{r.ranked.map(x => <td key={x.id} className="small">{x.played ? 'Ya tienes partida' : 'Sin jugar'}</td>)}</tr>
            </tbody></table>
        </div>
        <p className="small">Los porcentajes salen de una puntuación ponderada de tus respuestas frente a los rasgos de cada modo, normalizada sobre lo que contestaste. {r.compat.text}</p>
      </section>
    </main>
  );
}

export default function Page() { return <Suspense fallback={null}><Wizard /></Suspense>; }
