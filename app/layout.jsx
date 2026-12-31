import './globals.css';
import { PrefsApply } from '../components/Prefs';
import { Analytics } from '@vercel/analytics/next';
import { STYLE_CSS, FONT_URL } from '../lib/design';

export const metadata = {
  metadataBase: new URL('https://life-rpg-seven-chi.vercel.app'),
  alternates: { canonical: '/' },
  title: 'Life RPG · Convierte tus objetivos en un juego',
  description: 'Convierte tu vida real en un juego de rol: un cuestionario sobre tus objetivos, misiones diarias, jefes, capítulos y rachas. Gratis en fase de pruebas.',
  openGraph: { title: 'Life RPG · Convierte tus objetivos en un juego', description: 'Misiones diarias, jefes, niveles y rachas a partir de tus objetivos reales.', url: '/', siteName: 'Life RPG', locale: 'es_ES', type: 'website', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Life RPG' }] },
  twitter: { card: 'summary_large_image', title: 'Life RPG', description: 'Convierte tus objetivos en un juego que sí terminas.', images: ['/og.png'] },
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Life RPG', statusBarStyle: 'default' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#F6F4F0' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href={FONT_URL} rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: STYLE_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e;window.dispatchEvent(new Event('bip-ready'))});" }} />
      </head>
      <body><PrefsApply />{children}<Analytics /></body>
    </html>
  );
}
