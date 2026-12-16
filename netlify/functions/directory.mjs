/* ==========================================================================
   GET /api/directory?market=all|us_sec|sp500|nasdaq100|bmv|world&q=...&page=1
   Explorador completo de mercado (+10,400 emisoras EE. UU. SEC + 107 BMV + Mundo)
   ========================================================================== */
import { getSecFullDirectory } from './lib/providers.mjs';
import {
  SP500_FULL,
  NASDAQ100_FULL,
  BMV_FULL,
  WORLD_INDICES_FULL,
  WORLD_ADRS_FULL
} from './lib/universes.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const market = (url.searchParams.get('market') || 'sp500').toLowerCase();
  const sector = (url.searchParams.get('sector') || '').trim();
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
  const pageSize = Math.min(120, Math.max(20, parseInt(url.searchParams.get('limit') || '60', 10) || 60));

  let list = [];
  if (market === 'bmv') {
    list = BMV_FULL.map((x) => ({ symbol: x.s, name: x.n, sector: x.g, market: 'BMV México', weight: x.w }));
  } else if (market === 'nasdaq100') {
    list = NASDAQ100_FULL.map((x) => ({ symbol: x.s, name: x.n, sector: x.g, market: 'Nasdaq 100', weight: x.w }));
  } else if (market === 'world') {
    list = [
      ...WORLD_INDICES_FULL.map((x) => ({ symbol: x.s, name: x.n, sector: x.g, market: 'Índice País', weight: x.w })),
      ...WORLD_ADRS_FULL.map((x) => ({ symbol: x.s, name: x.n, sector: x.g, market: 'ADR Global', weight: x.w }))
    ];
  } else if (market === 'us_sec') {
    const sec = await getSecFullDirectory();
    list = sec.map((x) => ({ symbol: x.symbol, name: x.name, sector: 'SEC Listed', market: 'EE. UU. (SEC)' }));
  } else if (market === 'all') {
    const sec = await getSecFullDirectory();
    const seen = new Set();
    const merged = [];
    const push = (item) => { if (!seen.has(item.symbol)) { seen.add(item.symbol); merged.push(item); } };
    BMV_FULL.forEach((x) => push({ symbol: x.s, name: x.n, sector: x.g, market: 'BMV México', weight: x.w }));
    SP500_FULL.forEach((x) => push({ symbol: x.s, name: x.n, sector: x.g, market: 'EE. UU. (S&P 500)', weight: x.w }));
    NASDAQ100_FULL.forEach((x) => push({ symbol: x.s, name: x.n, sector: x.g, market: 'EE. UU. (Nasdaq 100)', weight: x.w }));
    WORLD_ADRS_FULL.forEach((x) => push({ symbol: x.s, name: x.n, sector: x.g, market: 'ADR Global', weight: x.w }));
    sec.forEach((x) => push({ symbol: x.symbol, name: x.name, sector: 'EE. UU.', market: 'EE. UU. (NYSE/NASDAQ)' }));
    list = merged;
  } else {
    list = SP500_FULL.map((x) => ({ symbol: x.s, name: x.n, sector: x.g, market: 'S&P 500', weight: x.w }));
  }

  const sectors = [...new Set(list.map((x) => x.sector).filter(Boolean))].sort();

  let filtered = list;
  if (sector) filtered = filtered.filter((x) => x.sector === sector);
  if (q) {
    filtered = filtered.filter(
      (x) => x.symbol.toLowerCase().includes(q) || x.name.toLowerCase().includes(q) || (x.sector || '').toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const slice = filtered.slice((page - 1) * pageSize, page * pageSize);

  return new Response(JSON.stringify({
    market,
    total,
    page,
    pageSize,
    totalPages,
    counts: {
      sp500: SP500_FULL.length,
      nasdaq100: NASDAQ100_FULL.length,
      bmv: BMV_FULL.length,
      world: WORLD_INDICES_FULL.length + WORLD_ADRS_FULL.length,
      usSecApprox: 10400
    },
    sectors: sectors.slice(0, 25),
    items: slice
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=600, stale-while-revalidate=1800',
      'Netlify-Vary': 'query=market|sector|q|page|limit'
    }
  });
};

export const config = {
  path: '/api/directory'
};
