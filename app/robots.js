export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/partida/', '/api/', '/engine.html'] }],
    sitemap: 'https://life-rpg-seven-chi.vercel.app/sitemap.xml',
  };
}
