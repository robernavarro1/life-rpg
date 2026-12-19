// Sistema de diseño único de Life RPG. Lo usan el inicio (globals.css) y el motor del juego.
// El color se reserva para lo que significa algo: acción (primario), progreso, estado y el acento del modo.
export const FONT = "'Figtree',system-ui,-apple-system,'Segoe UI',sans-serif";
export const FONT_URL = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap';

export const BASE = {
  bg: ['#F6F4F0', '#141518'], panel: ['#FFFFFF', '#1E2024'], panel2: ['#EEEBE5', '#272A2F'],
  line: ['#DEDAD3', '#34373D'], ink: ['#1C1D21', '#EEECE8'], mute: ['#5E5F66', '#A9A9AE'],
  acc: ['#2E5E86', '#7FB2DB'], xp: ['#B7791F', '#E0A84A'],
  ok: ['#2E7D5B', '#6CC59B'], warn: ['#A8620A', '#E3A04A'], bad: ['#B3412E', '#EE8A76'],
  // mapa: tonos apagados, sin neones
  s1: ['#DCE6EE', '#1B2330'], s2: ['#F2ECE2', '#2A2C33'], sun: ['#F1D9A2', '#E6DFC9'],
  g1: ['#B4CBA2', '#3E5946'], g2: ['#9DBB8C', '#34503E'], mt1: ['#BCC5D3', '#3A4356'], mt2: ['#A4AEC1', '#2F3747'],
};
export const ACCENT = {
  exito: ['#9A7A2A', '#D4B062'],
  nirvana: ['#6E5BA8', '#A898DE'],
  social: ['#B4506A', '#E58BA0'],
};
const ld = ([l, d]) => `light-dark(${l},${d})`;

export function designVars(modeId, blendId) {
  const a = ACCENT[modeId] || BASE.acc, b = ACCENT[blendId];
  const v = Object.entries(BASE).map(([k, p]) => `--${k}:${ld(p)}`).join(';');
  return `${v};--hl:${ld(a)};--hl2:${ld(b || a)};--walk:${ld(a)};--nightc:transparent;--lock:${ld(BASE.line)};`
    + `--dk:var(--panel);--dk2:var(--panel2);--dkl:var(--line);--dkt:var(--ink);--dkm:var(--mute);--fd:${FONT};--fb:${FONT}`;
}
export function designCss(modeId, blendId) {
  return `:root{color-scheme:light dark;${designVars(modeId, blendId)}}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}`;
}
