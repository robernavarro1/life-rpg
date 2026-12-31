export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/partida/', '/api/'] }],
    sitemap: 'https://life-rpg-seven-chi.vercel.app/sitemap.xml',
  };
}
