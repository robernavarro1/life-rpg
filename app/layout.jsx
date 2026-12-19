import './globals.css';
import { PrefsApply } from '../components/Prefs';
import { STYLE_CSS, FONT_URL } from '../lib/design';

export const metadata = {
  title: 'Life RPG',
  description: 'Convierte tu vida real en un juego de rol: misiones, jefes, niveles y un Maestro que te acompaña.',
  manifest: '/manifest.json',
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#F6F4F0' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href={FONT_URL} rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: STYLE_CSS }} />
      </head>
      <body><PrefsApply />{children}</body>
    </html>
  );
}
