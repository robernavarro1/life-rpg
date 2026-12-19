import { designCss, ACCENT } from './design';
// Colores de cada modo, tomados del sistema de diseño (válidos en estilos en línea).
function modeTokens(id) {
  const a = `light-dark(${ACCENT[id][0]},${ACCENT[id][1]})`;
  return { bg: 'var(--bg)', panel: 'var(--panel)', panel2: 'var(--panel2)', ink: 'var(--ink)', mute: 'var(--mute)', line: 'var(--line)',
    xp: a, acc: 'var(--acc)', s1: `color-mix(in srgb,${a} 18%,var(--panel))`, s2: `color-mix(in srgb,${a} 6%,var(--panel))`, sun: 'var(--panel)', nightc: 'transparent' };
}
// Registro de modos de juego. Para añadir un modo nuevo, añade un objeto aquí:
// el motor del juego no cambia.
export const MODES = {
  exito: {
    id: 'exito',
    theme: { hl: '#d9b54a', dk: '#111114', dk2: '#1c1b22', dkl: '#3d3826', dkt: '#f2efe6', dkm: '#c4b998', g1: '#4f7d4a', g2: '#43703f', mt1: '#3b4154', mt2: '#2c3040', walk: '#f3d27a', font: '"Chakra Petch"' },
    ranks: ['Aspirante', 'Aprendiz', 'Emprendedor', 'Estratega', 'Ejecutor', 'Fundador', 'Director', 'Visionario', 'Magnate', 'Leyenda'],
 name: 'Mentalidad de Éxito', icon: '♛',
    tagline: 'Proyectos, negocios, habilidades y resultados. Estrategia y control.',
    world: 'La Ciudad de las Torres',
    bossWord: 'Desafío',
    scheme: 'dark',
    tokens: modeTokens('exito'),
    bosses: [
      ['El Procrastinador', 'Barrio del Mañana', '#8b93a6', 'case', 'Vive de lo que dejas para luego.'],
      ['El Caos de Tareas', 'Distrito del Ruido', '#e2533f', 'heads', 'Cada tarea sin ordenar le da fuerza.'],
      ['La Duda', 'Avenida de los Quizás', '#3b8fe0', 'chest', 'Te susurra que aún no estás listo.'],
      ['El Estancamiento', 'Polígono Gris', '#7a7f8c', 'tie', 'Se alimenta de semanas iguales.'],
      ['La Dispersión', 'Cruce de Caminos', '#3fb37a', 'heads', 'Cada frente nuevo le hace crecer una cabeza.'],
      ['El Techo de Cristal', 'Planta 99', '#8d62e0', 'case', 'Te paga bien para que nunca subas más.'],
      ['El Rey del Tiempo', 'La Torre Dorada', '#e8c24a', 'crown', 'Guarda la llave de tus horas.'],
    ],
    stats: ['Disciplina', 'Estrategia', 'Ejecución', 'Negociación', 'Finanzas', 'Aprendizaje', 'Energía', 'Red de contactos'],
    habits: [['focus', 'Bloque de trabajo profundo (45 min)'], ['plan', 'Planificar el día'], ['out', 'Avanzar un paso de una misión fijada'], ['learn', '20 min de aprendizaje'], ['gym', 'Entrenar'], ['sleep', 'Dormir 7 h o más']],
  },
  nirvana: {
    id: 'nirvana',
    theme: { hl: '#c08cff', dk: '#1b0f33', dk2: '#2a1a4d', dkl: '#4b3480', dkt: '#f6efe2', dkm: '#cdbbe9', g1: '#7fbf8a', g2: '#6aae7a', mt1: '#8a7cc4', mt2: '#6e5fae', walk: '#ffe7a8', font: '"Cormorant Garamond"' },
    ranks: ['Buscador', 'Peregrino', 'Discípulo', 'Practicante', 'Sereno', 'Guía', 'Sabio', 'Maestro', 'Iluminado', 'Nirvana'],
 name: 'Camino al Nirvana', icon: '☸',
    tagline: 'Crecimiento interior, meditación, nuevas disciplinas y compartir lo aprendido.',
    world: 'El Valle de la Luz',
    bossWord: 'Guardián',
    scheme: 'dark',
    tokens: modeTokens('nirvana'),
    bosses: [
      ['El Ruido Mental', 'Bosque de los Pensamientos', '#7b6bd6', 'heads', 'Habla sin parar para que no te escuches.'],
      ['La Impaciencia', 'Río del Ahora', '#3b8fe0', 'card', 'Quiere los frutos sin el camino.'],
      ['El Ego', 'Desierto de los Espejos', '#e3a43a', 'crown', 'Se esconde detrás de cada logro.'],
      ['El Miedo a Compartir', 'Templo del Saber', '#c08cff', 'chest', 'Guarda bajo llave lo que sabes.'],
      ['La Duda Interior', 'Montañas de la Calma', '#3fb37a', 'heads', 'Te pregunta si de verdad eres capaz.'],
      ['El Apego', 'Cumbre Nevada', '#8d62e0', 'case', 'No te deja soltar lo que ya no sirve.'],
      ['El Velo Final', 'Santuario de la Luz', '#e8c26a', 'crown', 'Más allá está la versión que buscas.'],
    ],
    stats: ['Calma', 'Intuición', 'Conocimiento', 'Constancia', 'Compasión', 'Enseñanza', 'Energía', 'Conexión'],
    habits: [['med', 'Meditar 10 minutos'], ['read', 'Leer o escuchar un podcast'], ['out', 'Avanzar un paso de una misión fijada'], ['journal', 'Escribir en el diario'], ['body', 'Mover el cuerpo'], ['sleep', 'Descansar bien']],
  },
  social: {
    id: 'social',
    theme: { hl: '#ff3d7f', dk: '#2a1030', dk2: '#3d1845', dkl: '#6a2d70', dkt: '#fff4f8', dkm: '#f2bcd6', g1: '#8fdc8a', g2: '#79cf78', mt1: '#c9b6ff', mt2: '#ad97f0', walk: '#ff3d7f', font: '"Fredoka"' },
    ranks: ['Novato', 'Curioso', 'Creador', 'Conector', 'Anfitrión', 'Influyente', 'Showrunner', 'Icono', 'Estrella', 'Leyenda'],
 name: 'Social & Creative', icon: '✦',
    tagline: 'Comunicación, marca personal, proyectos creativos y gente nueva.',
    world: 'La Ciudad Festival',
    bossWord: 'Reto',
    scheme: 'light',
    tokens: modeTokens('social'),
    bosses: [
      ['El Bloqueo Creativo', 'Plaza de las Ideas', '#ff3d7f', 'heads', 'Convierte cada folio en blanco en un muro.'],
      ['La Timidez', 'Barrio de los Saludos', '#3b8fe0', 'chest', 'Te sujeta justo antes de hablar.'],
      ['El Algoritmo', 'Avenida del Scroll', '#e3a43a', 'coin', 'Premia la constancia y castiga el silencio.'],
      ['El Caos de Agenda', 'Mercado del Tiempo', '#7a7f8c', 'case', 'Llena tus días sin preguntarte.'],
      ['La Comparación', 'Galería de Espejos', '#3fb37a', 'heads', 'Siempre hay alguien que parece ir mejor.'],
      ['El Silencio', 'Escenario Vacío', '#8d62e0', 'tie', 'Tu marca no existe si nadie la oye.'],
      ['La Página en Blanco', 'El Gran Escenario', '#ff8a3d', 'crown', 'El último reto: crear algo que sea solo tuyo.'],
    ],
    stats: ['Comunicación', 'Creatividad', 'Marca personal', 'Organización', 'Constancia', 'Marketing', 'Energía', 'Red social'],
    habits: [['create', 'Crear algo (texto, foto, vídeo, diseño)'], ['connect', 'Hablar con alguien nuevo o reconectar'], ['out', 'Avanzar un paso de una misión fijada'], ['learn', '20 min de aprendizaje'], ['body', 'Mover el cuerpo'], ['sleep', 'Dormir 7 h o más']],
  },
};
export const MODE_LIST = Object.values(MODES);

// CSS que se inyecta en el motor para dar a cada modo su identidad visual
export function modeCss(mode, blendId) {
  return designCss(mode.id, blendId);
}

// Combinación de modos: el principal manda (mundo, jefes, colores base) y el
// secundario aporta el color de acento, la decoración del mapa y su nombre.
export function blendOf(save) {
  let b = save?.content?.blend;
  // Partidas importadas antes de existir "blend": se deduce de la clase ("… toque Social & Creative …").
  if (!b) { const cls = save?.content?.player?.cls || ''; const m = MODE_LIST.find(x => cls.includes('toque ' + x.name)); b = m?.id; }
  return b && MODES[b] && b !== save.mode ? b : null;
}
