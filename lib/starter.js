import { MODES } from './modes';

// Contenido inicial de una partida nueva, antes del cuestionario (fase 3).
// No inventa misiones de relleno: solo la primera, que es conocerte.
export function starterContent(modeId, playerName) {
  const m = MODES[modeId];
  return {
    player: { name: playerName || 'Jugador', cls: m.name },
    world: m.world,
    debtStart: 1,
    B: [
      { id: 'yo', n: 'Autoconocimiento' }, { id: 'hab', n: 'Habilidades' }, { id: 'pro', n: 'Proyectos' },
      { id: 'sal', n: 'Salud y energía' }, { id: 'rel', n: 'Relaciones' }, { id: 'fin', n: 'Economía' },
      { id: 'apr', n: 'Aprendizaje' }, { id: 'exp', n: 'Experiencias' },
    ],
    M: [{
      id: 'q0', b: 'yo', t: 'main', n: 'El primer espejo', xp: 50, d: 'Fácil', time: '20–30 min', cost: '0 €', due: '',
      goal: 'Responder el cuestionario de descubrimiento para que el juego entienda quién eres y qué quieres conseguir.',
      why: 'Todas tus misiones saldrán de aquí. Sin conocerte, el juego solo podría darte objetivos genéricos.',
      acts: ['Reserva un rato tranquilo y responde con sinceridad.', 'Revisa la propuesta de objetivos y acepta, cambia o descarta cada uno.', 'Fija tu primera misión.'],
      ok: 'Cuestionario completado y objetivos aceptados.', req: [],
    }],
    LV: [{ n: 'Desde cero', gate: [] }, ...['Primeros pasos', 'Constancia', 'Primeros logros', 'Dominio', 'Expansión', 'Maestría', 'Plenitud']
      .map(n => ({ n, gate: ['x'], d: 'Se define con tus objetivos' }))],
    STATS: m.stats.map(s => [s, 5, 'Se define con tus objetivos']),
    STR: [], WEAK: [],
    FREE: [['Básico', 'Lo esencial cubierto', '—'], ['Cómodo', 'Margen para disfrutar', '—'], ['Libre', 'Tu vida ideal', '—'], ['Con crecimiento', 'Y sigue creciendo', '—']],
    HAB: m.habits,
    PRIO: { q0: [1, 'Es la puerta de entrada a todo lo demás.'] },
    QUIZ: {},
    STATB: m.stats.map(() => ['yo']),
    BOSS: [null, ...m.bosses.map(([n, z, c, acc, txt]) => ({ n, z, c, acc, txt, weak: 'Se revela al definir tus objetivos.' }))],
  };
}
