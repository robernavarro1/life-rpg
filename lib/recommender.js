// Motor de recomendación de modos. Lógica pura, sin interfaz: fácil de ampliar con nuevos modos.
// Cada modo se describe con rasgos REALES del juego (ver lib/modes.js).

export const DIMS = ['calma', 'crecimiento', 'logro', 'dinero', 'habilidades', 'creatividad', 'social', 'aprendizaje', 'exploracion', 'gestion'];

export const TRAITS = {
  exito:   { v: { calma: .1, crecimiento: .5, logro: 1, dinero: 1, habilidades: .9, creatividad: .2, social: .3, aprendizaje: .6, exploracion: .3, gestion: 1 },
             intensity: 5, progression: 1, difficulty: 4, session: [30, 60], solo: .9,
             focus: 'Proyectos, negocios, dinero y resultados medibles',
             activity: { main: 'Bloque de foco en tu misión fijada', side: 'Revisar finanzas y planificar el día', ritual: 'Marcar hábitos y cerrar el día' } },
  nirvana: { v: { calma: 1, crecimiento: 1, logro: .3, dinero: .1, habilidades: .4, creatividad: .5, social: .4, aprendizaje: .9, exploracion: .6, gestion: .2 },
             intensity: 2, progression: .5, difficulty: 2, session: [10, 30], solo: 1,
             focus: 'Calma, crecimiento interior, nuevas disciplinas y compartir lo aprendido',
             activity: { main: 'Avanzar un paso de tu misión de aprendizaje', side: 'Meditación o lectura', ritual: 'Escribir en el diario de aventura' } },
  social:  { v: { calma: .3, crecimiento: .5, logro: .6, dinero: .4, habilidades: .7, creatividad: 1, social: 1, aprendizaje: .6, exploracion: .9, gestion: .3 },
             intensity: 3.5, progression: .7, difficulty: 3, session: [15, 45], solo: .3,
             focus: 'Comunicación, marca personal, creatividad y conocer gente',
             activity: { main: 'Crear o publicar algo de tu proyecto', side: 'Hablar con alguien nuevo o reconectar', ritual: 'Apuntar ideas para la próxima pieza' } },
};

// Opciones del formulario → peso sobre las dimensiones
export const GOALS = [
  ['desconectar', '🌿', 'Desconectar y cuidarme', { calma: 1 }],
  ['superarme', '🔥', 'Ponerme a prueba', { logro: 1, habilidades: .4 }],
  ['habilidades', '🛠️', 'Mejorar mis habilidades', { habilidades: 1, aprendizaje: .5 }],
  ['proyecto', '🏗️', 'Avanzar en un proyecto', { logro: .8, gestion: .6 }],
  ['dinero', '💰', 'Ganar dinero o estabilidad', { dinero: 1, gestion: .5 }],
  ['pendientes', '✅', 'Completar objetivos pendientes', { gestion: 1, logro: .5 }],
  ['interior', '🧘', 'Crecer por dentro', { crecimiento: 1, calma: .5 }],
  ['aprender', '📚', 'Aprender algo nuevo', { aprendizaje: 1, exploracion: .4 }],
  ['crear', '🎨', 'Crear algo propio', { creatividad: 1 }],
  ['gente', '🤝', 'Conocer gente y conectar', { social: 1 }],
  ['compartir', '🎓', 'Compartir lo que sé', { social: .6, crecimiento: .6, aprendizaje: .4 }],
  ['diferente', '🧭', 'Descubrir algo diferente', { exploracion: 1 }],
];
export const STYLES = [
  ['estrategia', '♟️', 'Estrategia', { gestion: 1, logro: .4 }],
  ['progresion', '📈', 'Progresión', { logro: .8, habilidades: .5 }],
  ['creatividad', '✨', 'Creatividad', { creatividad: 1 }],
  ['exploracion', '🗺️', 'Exploración', { exploracion: 1 }],
  ['retos', '⚔️', 'Retos y desafíos', { logro: 1 }],
  ['calma', '🕯️', 'Calma e introspección', { calma: 1, crecimiento: .6 }],
  ['conexion', '💬', 'Conexión con otros', { social: 1 }],
  ['gestion', '🗂️', 'Gestión (dinero, tiempo)', { gestion: 1, dinero: .6 }],
];
export const INTENSITY = ['Muy relajada', 'Relajada', 'Equilibrada', 'Intensa', 'Muy intensa', 'Reto extremo'];
export const TIME = [['8', '5–10 min'], ['20', '15–30 min'], ['45', '30–60 min'], ['90', '1–2 horas'], ['150', 'Más de 2 horas'], ['open', 'Sin límite']];
export const COMPANY = [['solo', '🧍', 'Solo'], ['amigos', '👥', 'Con amigos o familia'], ['otros', '🌍', 'Compartiendo con otros'], ['igual', '🤷', 'Me da igual']];
export const PROGRESSION = ['Ninguna, por diversión', 'Avanzar un poco', 'Progresar constante', 'Maximizar progreso', 'Centrado en recompensas y objetivos'];
export const DIFFICULTY = [['1', 'Fácil'], ['2', 'Normal'], ['4', 'Difícil'], ['5', 'Muy difícil'], ['dyn', 'Dinámica'], ['surprise', 'Sorpréndeme']];
export const MOOD = [
  ['competir', '⚡', 'Con ganas de superarme', { logro: 1 }, 4.5],
  ['cansado', '😮‍💨', 'Cansado, quiero algo tranquilo', { calma: 1 }, 1.5],
  ['nuevo', '🌱', 'Quiero probar algo nuevo', { exploracion: 1 }, 3],
  ['motivado', '🎯', 'Motivado para conseguir objetivos', { logro: .8, gestion: .6 }, 4],
  ['simple', '☕', 'Sin complicaciones', { calma: .6 }, 2],
  ['creativo', '🎨', 'Con ganas de crear', { creatividad: 1 }, 3],
  ['aprovechar', '⏱️', 'Aprovechar al máximo el tiempo', { gestion: 1 }, 4],
];
export const COMFORT = [['conocido', 'Algo que ya conozco'], ['parecido', 'Algo parecido a lo habitual'], ['diferente', 'Algo completamente diferente'], ['combo', 'Una combinación inesperada'], ['decide', 'Decide por mí']];
export const PRIORITY = [['diversion', 'Diversión'], ['progreso', 'Progreso'], ['recompensas', 'Recompensas (XP, niveles)']];

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Puntuación ponderada y normalizada de cada modo. Solo cuentan las respuestas dadas.
export function scoreModes(ans, ctx = {}) {
  const want = Object.fromEntries(DIMS.map(d => [d, 0]));
  const add = (w, k = 1) => { for (const [d, x] of Object.entries(w)) want[d] += x * k; };
  for (const id of ans.goals || []) { const g = GOALS.find(x => x[0] === id); if (g) add(g[3], 1.2); }
  for (const id of ans.styles || []) { const s = STYLES.find(x => x[0] === id); if (s) add(s[3], 1); }
  const mood = MOOD.find(x => x[0] === ans.mood); if (mood) add(mood[3], .9);
  if (ans.company === 'amigos' || ans.company === 'otros') add({ social: 1 }, .8);
  if (ans.priority === 'progreso') add({ logro: .6, habilidades: .4 }, .6);
  if (ans.priority === 'recompensas') add({ logro: .8 }, .6);
  if (ans.priority === 'diversion') add({ creatividad: .4, exploracion: .4, calma: .3 }, .6);
  const wantTotal = Object.values(want).reduce((a, b) => a + b, 0);

  const intensity = ans.intensity != null ? +ans.intensity + 1 : mood ? mood[4] : null; // 1..6
  const minutes = ans.time && ans.time !== 'open' ? +ans.time : null;
  const prog = ans.progression != null ? ans.progression / 4 : null; // 0..1
  const diff = ans.difficulty && !isNaN(+ans.difficulty) ? +ans.difficulty : null;

  return Object.entries(TRAITS).map(([id, t]) => {
    if ((ans.avoid || []).includes(id)) return { id, affinity: 0, avoided: true, parts: [] };
    const parts = []; let got = 0, max = 0;
    if (wantTotal > 0) {
      const s = DIMS.reduce((a, d) => a + want[d] * t.v[d], 0);
      got += 60 * s / wantTotal; max += 60;
      DIMS.filter(d => want[d] > 0).sort((a, b) => want[b] * t.v[b] - want[a] * t.v[a]).slice(0, 3)
        .forEach(d => { if (t.v[d] >= .6) parts.push(d); });
    }
    if (intensity != null) { const s = 1 - Math.abs(intensity - t.intensity) / 5; got += 15 * s; max += 15; if (s > .75) parts.push('intensidad'); }
    if (minutes != null) { const [lo, hi] = t.session; const s = minutes >= lo && minutes <= hi * 2 ? 1 : minutes < lo ? clamp(minutes / lo, 0, 1) : .8; got += 10 * s; max += 10; if (s === 1) parts.push('tiempo'); }
    if (prog != null) { const s = 1 - Math.abs(prog - t.progression); got += 8 * s; max += 8; if (s > .75) parts.push('progresion'); }
    if (diff != null) { const s = 1 - Math.abs(diff - t.difficulty) / 4; got += 7 * s; max += 7; }
    if (ans.company && ans.company !== 'igual') { const soc = ans.company === 'solo' ? 1 : 0; const s = 1 - Math.abs(soc - t.solo); got += 6 * s; max += 6; }
    let affinity = max ? 100 * got / max : 50;
    if ((ans.favs || []).includes(id)) affinity += 8;
    if ((ans.tired || []).includes(id)) affinity -= 15;
    const played = (ctx.history || []).filter(h => h.mode === id).length;
    if (ans.comfort === 'conocido' && played) affinity += 8;
    if (ans.comfort === 'diferente' && played) affinity -= 12;
    if (ans.comfort === 'diferente' && !played) affinity += 6;
    return { id, affinity: Math.round(clamp(affinity, 0, 100)), parts: [...new Set(parts)], played };
  }).sort((a, b) => b.affinity - a.affinity);
}

const REASON = {
  calma: 'busca calma y bienestar', crecimiento: 'pone el crecimiento interior en el centro', logro: 'premia los retos y los resultados',
  dinero: 'trabaja dinero y estabilidad', habilidades: 'desarrolla habilidades concretas', creatividad: 'gira en torno a crear',
  social: 'está pensado para conectar con gente', aprendizaje: 'favorece aprender disciplinas nuevas', exploracion: 'invita a explorar cosas nuevas',
  gestion: 'ayuda a organizar tiempo, tareas y dinero', intensidad: 'tiene la intensidad que buscas', tiempo: 'encaja con el tiempo que tienes',
  progresion: 'avanza al ritmo de progresión que quieres',
};
export const reasonsFor = r => r.parts.map(p => REASON[p]).filter(Boolean);

// Plan de sesión adaptado al tiempo real disponible
export function planSession(minutes, mainId, sideId) {
  const m = TRAITS[mainId], s = sideId ? TRAITS[sideId] : null;
  if (!minutes) minutes = m.session[1];
  const r5 = x => Math.max(5, Math.round(x / 5) * 5);
  if (minutes <= 15) return [{ mode: mainId, min: minutes, what: m.activity.main }];
  if (minutes <= 30 || !s) return [{ mode: mainId, min: r5(minutes * .75), what: m.activity.main }, { mode: mainId, min: minutes - r5(minutes * .75), what: m.activity.ritual }];
  const a = r5(minutes * .6), b = r5(minutes * .3);
  return [{ mode: mainId, min: a, what: m.activity.main }, { mode: sideId, min: b, what: s.activity.side }, { mode: mainId, min: Math.max(5, minutes - a - b), what: m.activity.ritual }];
}

// Complementariedad: cuánto cubre la pareja lo que el otro no cubre
function complement(a, b) { return DIMS.reduce((acc, d) => acc + Math.max(TRAITS[a].v[d], TRAITS[b].v[d]) - Math.min(TRAITS[a].v[d], TRAITS[b].v[d]) * .3, 0); }

// Compatibilidad REAL entre modos en Life RPG
export const COMPAT = {
  simultaneous: false,
  sharedProgress: false,
  text: 'Cada modo es una partida independiente: no comparten XP, niveles ni misiones y no se juegan a la vez. Se pueden alternar (una partida por modo) o combinar de forma híbrida: un modo como mundo principal y misiones forjadas al estilo del otro.',
};

export function recommend(ans, ctx = {}) {
  const ranked = scoreModes(ans, ctx).filter(r => !r.avoided);
  if (!ranked.length) return null;
  const minutes = ans.time && ans.time !== 'open' ? +ans.time : null;
  const best = ranked[0], alt = ranked[1] || null;
  let pair = null;
  if (ranked.length > 1 && (!minutes || minutes > 15)) {
    const cands = [];
    for (let i = 0; i < ranked.length; i++) for (let j = i + 1; j < ranked.length; j++) {
      const a = ranked[i], b = ranked[j];
      if (a.affinity < 35 || b.affinity < 35) continue;
      cands.push({ main: a.id, side: b.id, score: (a.affinity + b.affinity) / 2 + complement(a.id, b.id) * 2 });
    }
    cands.sort((x, y) => y.score - x.score);
    if (cands[0]) pair = cands[0];
  }
  const hybrid = alt && alt.affinity >= 45 ? { base: best.id, flavor: alt.id } : null;
  const pool = ranked.filter(r => r.affinity >= 40 && r.id !== best.id);
  const surprise = (ans.comfort === 'decide' || ans.comfort === 'diferente' || ans.comfort === 'combo')
    ? (pool.find(r => !r.played) || pool[pool.length - 1] || null)
    : (pool.slice().sort((a, b) => a.played - b.played || a.affinity - b.affinity)[0] || null);
  return { ranked, best, alt, pair, hybrid, surprise, minutes, plan: planSession(minutes, best.id, pair && pair.side), compat: COMPAT };
}

// Aleatorio inteligente: entre los compatibles (≥40 %), distinto del último recomendado
export function smartRandom(ans, ctx = {}, lastId) {
  const ok = scoreModes(ans, ctx).filter(r => !r.avoided && r.affinity >= 40 && r.id !== lastId);
  return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
}
