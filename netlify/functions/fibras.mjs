/* ==========================================================================
   GET /api/fibras · Cotizaciones en vivo y P/VL (NAV) de las 16 FIBRAs BMV
   Obtiene precios reales, cambio 1D, P/B y PO consenso desde Yahoo Finance.
   ========================================================================== */
import { fetchYahooChart, fetchYahooSummary } from './lib/providers.mjs';

const DEFAULT_TICKERS = [
  'FIBRAHD15', 'FINN13', 'FPLUS16', 'FIHO12', 'FSHOP13',
  'FHIPO14', 'FMTY14', 'DANHOS13', 'FUNO11', 'FIBRAUP18',
  'FNOVA17', 'FIBRAMQ12', 'SOMA21', 'NEXT25', 'FIBRAPL14', 'PLIFE26'
];

export default async (req) => {
  const url = new URL(req.url);
  const forceFresh = url.searchParams.get('fresh') === '1';
  const rawList = url.searchParams.get('tickers');
  const tickers = rawList
    ? rawList.split(',').map((t) => t.trim().toUpperCase().replace(/\.MX$/, '')).filter((t) => /^[A-Z0-9]{3,12}$/.test(t)).slice(0, 25)
    : DEFAULT_TICKERS;

  const entries = await Promise.all(tickers.map(async (ticker) => {
    const sym = `${ticker}.MX`;
    try {
      const [ch, s] = await Promise.all([
        fetchYahooChart(sym, '5d'),
        fetchYahooSummary(sym)
      ]);
      const pr = s?.price || {};
      const ks = s?.defaultKeyStatistics || {};
      const fd = s?.financialData || {};
      const price = pr.regularMarketPrice?.raw ?? ch?.price ?? null;
      const changePct = pr.regularMarketChangePercent?.raw != null
        ? Number((pr.regularMarketChangePercent.raw * 100).toFixed(2))
        : (ch?.price && ch?.prevClose ? Number((((ch.price - ch.prevClose) / ch.prevClose) * 100).toFixed(2)) : null);
      const pb = ks.priceToBook?.raw != null ? Number(ks.priceToBook.raw.toFixed(2)) : null;
      const targetMean = fd.targetMeanPrice?.raw != null ? Number(fd.targetMeanPrice.raw.toFixed(2)) : null;
      return [ticker, {
        ticker,
        yahoo: sym,
        price: price != null ? Number(price.toFixed(2)) : null,
        changePct,
        pb,
        targetMean
      }];
    } catch {
      return [ticker, { ticker, yahoo: sym, price: null, changePct: null, pb: null, targetMean: null }];
    }
  }));

  const quotes = Object.fromEntries(entries);
  const loadedCount = entries.filter(([, q]) => q.price != null).length;

  const headers = forceFresh
    ? {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
        'Netlify-CDN-Cache-Control': 'no-store'
      }
    : {
        'Content-Type': 'application/json; charset=utf-8',
        'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=900',
        'Netlify-Vary': 'query=tickers|fresh'
      };

  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    loadedCount,
    totalRequested: tickers.length,
    quotes
  }), { status: 200, headers });
};

export const config = {
  path: '/api/fibras'
};
