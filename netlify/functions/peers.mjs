/* ==========================================================================
   GET /api/peers?symbols=GFS,INTC,AMD · Snapshots de competidores (hasta 7)
   ========================================================================== */
import { sanitizeTicker, fetchPeerSnapshots } from './lib/providers.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const raw = url.searchParams.get('symbols') || '';
  const list = raw
    .split(',')
    .map(sanitizeTicker)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 7);

  if (!list.length) {
    return Response.json({ peers: [] }, { status: 200 });
  }

  const peers = await fetchPeerSnapshots(list);
  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    peers
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=900',
      'Netlify-Vary': 'query=symbols'
    }
  });
};

export const config = {
  path: '/api/peers'
};
