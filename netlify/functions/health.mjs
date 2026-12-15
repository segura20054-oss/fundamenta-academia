/* ==========================================================================
   GET /api/health · Estado de fuentes gratuitas configuradas (sin exponer claves)
   ========================================================================== */
import { getEnv } from './lib/providers.mjs';

export default async () => {
  const payload = {
    ok: true,
    timestamp: new Date().toISOString(),
    sources: {
      yahooFinance: { enabled: true, markets: ['EE. UU.', 'BMV México (.MX)'] },
      secEdgar: { enabled: true, markets: ['EE. UU. (10-K / 10-Q oficiales)'] },
      finnhub: { enabled: Boolean(getEnv('FINNHUB_API_KEY')), scope: 'Pares, noticias, consenso y earnings EE. UU.' },
      fmp: { enabled: Boolean(getEnv('FMP_API_KEY')), scope: 'Segmentos por producto y geografía' }
    }
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60'
    }
  });
};

export const config = {
  path: '/api/health'
};
