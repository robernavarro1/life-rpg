// Registro de modos de juego. Para añadir un modo nuevo, añade un objeto aquí:
// el motor del juego no cambia.
export const MODES = {
  exito: {
    id: 'exito', name: 'Mentalidad de Éxito', icon: '♛',
    tagline: 'Proyectos, negocios, habilidades y resultados. Estrategia y control.',
    world: 'La Ciudad de las Torres',
    bossWord: 'Desafío',
    scheme: 'dark',
    tokens: { bg: '#0d0d10', panel: '#17171c', panel2: '#212129', ink: '#f2efe6', mute: '#a8a294', line: '#302f38',
      xp: '#d9b54a', acc: '#ff8a3d', s1: '#090b16', s2: '#2b2640', sun: '#f3d27a', nightc: 'rgba(5,5,12,.30)' },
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
    id: 'nirvana', name: 'Camino al Nirvana', icon: '☸',
    tagline: 'Crecimiento interior, meditación, nuevas disciplinas y compartir lo aprendido.',
    world: 'El Valle de la Luz',
    bossWord: 'Guardián',
    scheme: 'dark',
    tokens: { bg: '#170e2b', panel: '#221640', panel2: '#2d1f52', ink: '#f6efe2', mute: '#c4b6dc', line: '#3e2c66',
      xp: '#e8c26a', acc: '#c08cff', s1: '#24124a', s2: '#e89a5c', sun: '#ffe7a8', nightc: 'rgba(20,8,40,.18)' },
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
    id: 'social', name: 'Social & Creative', icon: '✦',
    tagline: 'Comunicación, marca personal, proyectos creativos y gente nueva.',
    world: 'La Ciudad Festival',
    bossWord: 'Reto',
    scheme: 'light',
    tokens: { bg: '#fff6ee', panel: '#ffffff', panel2: '#ffe9f3', ink: '#1d1030', mute: '#6b5a7a', line: '#f2cfe0',
      xp: '#00a596', acc: '#ff3d7f', s1: '#ffb3d1', s2: '#ffe39a', sun: '#ffffff', nightc: 'rgba(0,0,0,0)' },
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
export function modeCss(mode) {
  const t = mode.tokens;
  return `:root,:root[data-theme=light],:root[data-theme=dark]{color-scheme:${mode.scheme};--bg:${t.bg};--panel:${t.panel};--panel2:${t.panel2};--ink:${t.ink};--mute:${t.mute};--line:${t.line};--xp:${t.xp};--acc:${t.acc};--s1:${t.s1};--s2:${t.s2};--sun:${t.sun};--nightc:${t.nightc};--lock:${t.line}}`;
}
