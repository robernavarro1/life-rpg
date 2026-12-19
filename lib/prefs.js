// Preferencias de experiencia que cualquier persona elige (no dependen de la edad).
export const PREF_KEY = 'rpg-prefs';
export const DEFAULT_PREFS = { size: 'm', depth: 'full', theme: 'auto', style: 'sereno' };
export const SIZES = { m: 1, l: 1.15, xl: 1.3 };
export function getPrefs() {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch { return { ...DEFAULT_PREFS }; }
}
export function setPrefs(p) {
  const next = { ...getPrefs(), ...p };
  try { localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch {}
  applyPrefs(document, next);
  try { window.dispatchEvent(new Event('rpg-prefs')); } catch {}
  return next;
}
// En el motor no se aplica el zoom: la página que lo contiene ya está ampliada.
export function applyPrefs(doc, p) {
  const r = doc.documentElement;
  r.style.zoom = String(SIZES[p.size] || 1);
  if (p.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', p.theme);
  r.classList.toggle('simple', p.depth === 'simple');
  r.setAttribute('data-style', p.style || 'sereno');
}
export const PREFS_SCRIPT = `(function(){try{var p=Object.assign({size:'m',depth:'full',theme:'auto',style:'sereno'},JSON.parse(localStorage.getItem('${PREF_KEY}')||'{}'));var r=document.documentElement;if(p.theme!=='auto')r.setAttribute('data-theme',p.theme);if(p.depth==='simple')r.classList.add('simple');r.setAttribute('data-style',p.style||'sereno')}catch(e){}})();`;
