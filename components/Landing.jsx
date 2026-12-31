import Icon from './Icon';
import { MARKETING_BILLING, TRIAL_DAYS, PRICE_LABEL } from '../lib/plan';

// Presentación para quien llega sin sesión: qué es, cómo funciona y qué modos hay.
// Sin hooks: se renderiza también en el HTML del servidor.
const STEPS = [
  ['compass', 'Cuéntale quién eres', 'Un cuestionario corto sobre tus objetivos, tu tiempo y lo que no quieres sacrificar.'],
  ['list', 'Recibe tus misiones', 'Tus objetivos se convierten en misiones con pasos concretos, prioridades y jefes que derrotar.'],
  ['bolt', 'Sube de nivel en la vida real', 'Cada paso que das suma experiencia, mantiene tu racha y avanza tu personaje por el mapa.'],
];
const MODES = [
  ['exito', 'Mentalidad de Éxito', 'Carrera, dinero y proyectos'],
  ['nirvana', 'Camino al Nirvana', 'Calma, hábitos y bienestar'],
  ['social', 'Social & Creative', 'Gente, creatividad y experiencias'],
];

export default function Landing() {
  return (
    <section className="landing" aria-labelledby="lp-h">
      <h2 id="lp-h" className="lpH g">Convierte tus objetivos en un juego que sí terminas</h2>
      <p className="lpSub">Life RPG transforma lo que quieres conseguir en misiones diarias, con niveles, jefes y rachas. {MARKETING_BILLING ? `Pruébalo gratis ${TRIAL_DAYS} días${PRICE_LABEL ? '; después, ' + PRICE_LABEL + ', sin permanencia' : ''}.` : 'Gratis mientras está en fase de pruebas.'}</p>
      <a className="btn lpCta" href="#entrar">{MARKETING_BILLING ? `Probar ${TRIAL_DAYS} días gratis` : 'Empezar gratis'}</a>
      <figure className="lpShot"><img src="/shot-mapa.webp" width="700" height="785" alt="Mapa del juego: tu personaje sale de casa y avanza por un camino con jefes que se derrotan completando misiones" loading="eager" /><figcaption className="small">Tu mapa: cada misión completada te acerca al siguiente jefe.</figcaption></figure>
      <ol className="lpSteps">
        {STEPS.map(([ic, t, d], i) => (
          <li key={t}><span className="lpIc"><Icon name={ic} size={22} /></span><span style={{ minWidth: 0 }}><b>{i + 1}. {t}</b><span className="small" style={{ display: 'block' }}>{d}</span></span></li>
        ))}
      </ol>
      <div className="lpModes" aria-label="Modos de juego">
        {MODES.map(([id, n, d]) => (
          <div key={id} className="lpMode"><Icon name={id} size={22} /><span style={{ minWidth: 0 }}><b>{n}</b><span className="small" style={{ display: 'block' }}>{d}</span></span></div>
        ))}
      </div>
    </section>
  );
}
