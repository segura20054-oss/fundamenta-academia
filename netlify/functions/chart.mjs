/* ==========================================================================
   GET /api/chart?ticker=AAPL&range=1y · Serie OHLCV + SMA50/SMA200/RSI14
   ========================================================================== */
import { fetchYahooChart, sanitizeTicker } from './lib/providers.mjs';
import { computeSMA, computeRSI } from './lib/analytics.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const ticker = sanitizeTicker(url.searchParams.get('ticker'));
  const range = url.searchParams.get('range') || '1y';

  if (!ticker) {
    return Response.json({ error: 'Parámetro ticker requerido.' }, { status: 400 });
  }

  const chart = await fetchYahooChart(ticker, range);
  if (!chart) {
    return Response.json({ error: `No se encontró historial para ${ticker}.` }, { status: 404 });
  }

  const closes = chart.points.map((p) => p.close);
  const payload = {
    ...chart,
    indicators: {
      sma50: computeSMA(closes, 50),
      sma200: computeSMA(closes, 200),
      rsi14: computeRSI(closes, 14)
    }
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=180, stale-while-revalidate=600',
      'Netlify-Vary': 'query=ticker|range'
    }
  });
};

export const config = {
  path: '/api/chart'
};
