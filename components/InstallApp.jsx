'use client';
import { useEffect, useState } from 'react';

// Botón "Instala Life RPG en tu móvil" con guía visual por plataforma.
// Android/Chrome: instalación en un toque (beforeinstallprompt, capturado en layout).
// iPhone/iPad: pasos ilustrados de Safari (Compartir → Añadir a pantalla de inicio).

function platform() {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

const ShareIco = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" /></svg>
);
const AddIco = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.5v7M8.5 12h7" /></svg>
);
const DotsIco = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="18.5" r="1.8" /></svg>
);
const StarApp = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#211C17" /><path d="M256 104l44 102 110 10-83 73 25 108-96-57-96 57 25-108-83-73 110-10z" fill="#D4B062" /></svg>
);

const STEPS = {
  ios: [
    { ico: <ShareIco />, t: 'Toca Compartir', d: 'El cuadrado con la flecha, abajo en Safari (arriba en iPad).' },
    { ico: <AddIco />, t: '«Añadir a pantalla de inicio»', d: 'Baja un poco en la lista si no lo ves.' },
    { ico: <StarApp size={22} />, t: 'Pulsa «Añadir»', d: 'Aparece el icono de Life RPG con tus apps.' },
  ],
  android: [
    { ico: <DotsIco />, t: 'Abre el menú ⋮', d: 'Arriba a la derecha en Chrome.' },
    { ico: <AddIco />, t: '«Instalar app»', d: 'O «Añadir a pantalla de inicio».' },
    { ico: <StarApp size={22} />, t: 'Confirma', d: 'Aparece el icono de Life RPG con tus apps.' },
  ],
};

export default function InstallApp() {
  const [p, setP] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [prompt, setPrompt] = useState(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setP(platform());
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setInstalled(!!standalone);
    if (window.__bip) setPrompt(window.__bip);
    const onBip = () => setPrompt(window.__bip);
    const onInstalled = () => { setInstalled(true); setOpen(false); };
    window.addEventListener('bip-ready', onBip);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('bip-ready', onBip); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  if (!p || installed) return null;

  async function install() {
    if (prompt) {
      try {
        prompt.prompt();
        const r = await prompt.userChoice;
        window.__bip = null; setPrompt(null);
        if (r?.outcome === 'accepted') setInstalled(true);
        return;
      } catch {}
    }
    setOpen(true);
  }

  async function copy() {
    try { await navigator.clipboard.writeText(location.origin); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }

  const steps = STEPS[p === 'ios' ? 'ios' : 'android'];

  return (
    <div className="installCard">
      <div className="installTop">
        <div className="phone" aria-hidden="true">
          <div className="phoneScreen"><StarApp size={40} /><span>Life RPG</span></div>
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 className="g">Llévalo en tu móvil</h2>
          <p className="small">Instálalo como una app: icono propio, pantalla completa y tus misiones a un toque.</p>
        </div>
      </div>
      <button className="btn installBtn" onClick={install}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" /></svg>
        {p === 'desktop' ? 'Instalar en el móvil' : 'Descargar la app'}
      </button>

      {open && (
        <div className="installSheet" role="dialog" aria-label="Cómo instalar Life RPG">
          {p === 'desktop' ? (
            <>
              <p className="small" style={{ margin: 0 }}>Abre esta dirección en el navegador de tu móvil y pulsa <b>Descargar la app</b>:</p>
              <div className="installLink"><span>{typeof location !== 'undefined' ? location.host : ''}</span><button className="btn sec" onClick={copy}>{copied ? 'Copiado' : 'Copiar enlace'}</button></div>
            </>
          ) : (
            <>
              {p === 'ios' && <p className="small" style={{ margin: 0 }}>En iPhone se instala desde <b>Safari</b>. Son tres toques:</p>}
              <ol className="installSteps">
                {steps.map((s, i) => (
                  <li key={i}><span className="stepN">{i + 1}</span><span className="stepIco">{s.ico}</span><span style={{ minWidth: 0 }}><b>{s.t}</b><br /><span className="small">{s.d}</span></span></li>
                ))}
              </ol>
              {p === 'ios' && <div className="iosArrow" aria-hidden="true">↓ El botón Compartir está aquí abajo</div>}
            </>
          )}
          <button className="btn sec" style={{ width: '100%', marginTop: 10 }} onClick={() => setOpen(false)}>Entendido</button>
        </div>
      )}
    </div>
  );
}
