import './globals.css';

export const metadata = {
  title: 'Life RPG',
  description: 'Convierte tu vida real en un juego de rol: misiones, jefes, niveles y un Maestro que te acompaña.',
  manifest: '/manifest.json',
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0f0b1c' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
