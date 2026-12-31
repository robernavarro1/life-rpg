// Sistema de diseño único de Life RPG. Lo usan el inicio (globals.css) y el motor del juego.
// El color se reserva para lo que significa algo: acción (primario), progreso, estado y el acento del modo.
export const FONT = "'Figtree',system-ui,-apple-system,'Segoe UI',sans-serif";
export const FONT_TITLE = "'Outfit','Figtree',system-ui,sans-serif";
// Solo se cargan al inicio las fuentes del estilo por defecto; las de otros estilos, al elegirlos.
export const FONT_URL = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Outfit:wght@500;600;700&display=swap';
export const STYLE_FONTS = {
  neon: 'family=Chakra+Petch:wght@500;600;700&family=Exo+2:wght@400;500;600;700',
  caqui: 'family=Bitter:wght@500;600;700&family=Work+Sans:wght@400;500;600;700',
  pastel: 'family=Nunito:wght@400;500;600;700;800',
  contraste: 'family=Atkinson+Hyperlegible:wght@400;700',
};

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
  exito: ['#7D6120', '#D4B062'],
  nirvana: ['#6E5BA8', '#A898DE'],
  social: ['#B4506A', '#E58BA0'],
};
const ld = ([l, d]) => `light-dark(${l},${d})`;

export function designVars(modeId, blendId) {
  const a = ACCENT[modeId] || BASE.acc, b = ACCENT[blendId];
  const v = Object.entries(BASE).map(([k, p]) => `--${k}:${ld(p)}`).join(';');
  return `${v};--hl:${ld(a)};--hl2:${ld(b || a)};--walk:${ld(a)};--nightc:transparent;--lock:${ld(BASE.line)};`
    + `--dk:var(--panel);--dk2:var(--panel2);--dkl:var(--line);--dkt:var(--ink);--dkm:var(--mute);--fd:${FONT_TITLE};--fb:${FONT}`;
}
export function designCss(modeId, blendId) {
  const n = NEON[modeId] || NEON.exito, n2 = NEON[blendId] || n;
  return `:root{color-scheme:light dark;${designVars(modeId, blendId)}}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}${STYLE_CSS}:root[data-style=neon]{--hl:${n2};--hl2:${n2};--walk:${n2};--xp:${n === NEON.exito ? '#FFD34D' : '#2fe0c0'}}`;
}

// Estilos visuales que cualquiera puede activar o desactivar (como un "modo noche").
export const STYLES = [
  ['sereno', 'Sereno', 'Cálido y tranquilo. Letra Outfit, limpia y amable. Suele encajar con quien planifica o quiere jugar sin presión.'],
  ['neon', 'Neón', 'Noche con luces y letra técnica de videojuego (Chakra Petch y Exo 2). Suele encajar con quien busca retos y competir.'],
  ['caqui', 'Caqui', 'Tierra, oliva y arena con letra de cuaderno de campo (Bitter y Work Sans). Suele encajar con quien explora y descubre.'],
  ['pastel', 'Pastel', 'Suave y luminoso con letra redondeada (Nunito). Suele encajar con quien crea o juega para relajarse.'],
  ['contraste', 'Alto contraste', 'Máxima legibilidad con Atkinson Hyperlegible, diseñada para baja visión. Útil para cualquiera.'],
];
const NEON = { exito: '#FFD34D', nirvana: '#C08CFF', social: '#FF3D7F' };
export const STYLE_CSS = `
html{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-synthesis:none;font-kerning:normal}
:root[data-style=neon]{color-scheme:dark;--bg:#0b0b12;--panel:#15151f;--panel2:#1f1d2e;--line:#36305a;--ink:#f3eefe;--mute:#b3a9d4;--acc:#ff3d7f;--xp:#2fe0c0;--ok:#2fe0c0;--warn:#ffb347;--bad:#ff6a6a;--s1:#090b16;--s2:#3a1838;--sun:#f3d27a;--g1:#2f5a3a;--g2:#274d31;--mt1:#2a2f45;--mt2:#20243a;--fd:'Chakra Petch','Figtree',sans-serif;--fb:'Exo 2','Figtree',sans-serif}
:root[data-style=neon] .card,:root[data-style=neon] .q{box-shadow:none}
:root[data-style=neon] .btn,:root[data-style=neon] .seg button[aria-selected=true]{color:#fff}
:root[data-style=caqui]{--bg:light-dark(#EDE8D9,#1C1E17);--panel:light-dark(#F8F4E9,#26291F);--panel2:light-dark(#E3DDC9,#30342707);--line:light-dark(#CFC7AE,#43483A);--ink:light-dark(#2A2A1F,#ECE7D6);--mute:light-dark(#66634D,#B3AE98);--acc:light-dark(#55652B,#AEBE72);--xp:light-dark(#9A7526,#D8AE5C);--hl:light-dark(#7A6A3A,#C9B27A);--walk:light-dark(#9A7526,#D8AE5C);--s1:light-dark(#DFDCC6,#1E2219);--s2:light-dark(#EFE8D2,#2E2C22);--g1:light-dark(#A9AB7C,#47502F);--g2:light-dark(#909563,#3C4528);--mt1:light-dark(#B8B39A,#3D3F33);--mt2:light-dark(#A19B80,#33352A);--fd:'Bitter',Georgia,serif;--fb:'Work Sans','Figtree',sans-serif}
:root[data-style=caqui]{--panel2:light-dark(#E3DDC9,#303427)}
:root[data-style=pastel]{--bg:light-dark(#FBF7FA,#1B1A22);--panel:light-dark(#FFFFFF,#24232D);--panel2:light-dark(#F3ECF4,#2E2C39);--line:light-dark(#E7DCE8,#3B3947);--ink:light-dark(#2A2433,#F1ECF4);--mute:light-dark(#6E6578,#B9B0C4);--acc:light-dark(#6B5FC4,#B3A9F2);--xp:light-dark(#D2765A,#F0A58C);--s1:light-dark(#E6E4FA,#22213A);--s2:light-dark(#FCEBF0,#35283A);--g1:light-dark(#BFE2C4,#3D5A48);--g2:light-dark(#A9D6B1,#34503F);--mt1:light-dark(#D3CDEE,#3E3B5A);--mt2:light-dark(#C0B8E6,#34314C);--fd:'Nunito','Figtree',sans-serif;--fb:'Nunito','Figtree',sans-serif}
:root[data-style=contraste]{--bg:light-dark(#FFFFFF,#000000);--panel:light-dark(#FFFFFF,#000000);--panel2:light-dark(#F0F0F0,#1A1A1A);--line:light-dark(#000000,#FFFFFF);--ink:light-dark(#000000,#FFFFFF);--mute:light-dark(#222222,#E6E6E6);--acc:light-dark(#0039A6,#8CC8FF);--xp:light-dark(#7A4A00,#FFC857);--hl:light-dark(#000000,#FFFFFF);--fd:'Atkinson Hyperlegible',sans-serif;--fb:'Atkinson Hyperlegible',sans-serif}
`;
