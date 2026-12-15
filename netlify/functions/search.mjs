/* ==========================================================================
   GET /api/search?q=... · Buscador en vivo de acciones (EE. UU. + BMV México)
   ========================================================================== */
import { searchTickers } from './lib/providers.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const q = url.searchParams.get('q') || '';
  const data = await searchTickers(q);

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=900',
      'Netlify-Vary': 'query=q'
    }
  });
};

export const config = {
  path: '/api/search'
};
