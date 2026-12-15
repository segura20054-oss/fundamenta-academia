/* ==========================================================================
   GET /api/calendar?tickers=AAPL,MU · Calendario de Resultados + Agenda Macro
   Combina: Finnhub Earnings Calendar en vivo (EE. UU.) + Calendario Oficial
            Macro de referencia (Fed FOMC, CPI EE. UU., Banxico, INEGI INPC)
   ========================================================================== */
import { getEnv, sanitizeTicker } from './lib/providers.mjs';

const MAJOR_WATCH = new Set([
  'AAPL','MSFT','NVDA','GOOGL','GOOG','AMZN','META','TSLA','MU','PANW','AVGO','AMD','ORCL','NFLX',
  'JPM','BAC','GS','V','MA','WMT','COST','HD','KO','PEP','LLY','JNJ','UNH','XOM','CVX','TSM','ASML',
  'NU','PLTR','CRM','ADBE','INTC','QCOM','WDC','MELI','NKE','FDX','ACN','LEN','GIS','DRI','KMX'
]);

function buildMacroSchedule() {
  // Referencia de eventos macro recurrentes de alto impacto (EE. UU. y México)
  // con enfoque educativo sobre qué vigila el analista fundamental
  return [
    {
      region: 'EE. UU.',
      event: 'Decisión de tasas de interés de la Reserva Federal (FOMC)',
      cadence: '8 reuniones al año (~cada 6 semanas)',
      impact: 'Alto',
      why: 'Define la tasa libre de riesgo (bono a 10 años): tasas más altas exigen mayor descuento sobre múltiplos P/E altos y encarecen el refinanciamiento de deuda.'
    },
    {
      region: 'EE. UU.',
      event: 'Inflación al Consumidor (CPI / PCE — BLS y BEA)',
      cadence: 'Mensual (mediados y fin de mes)',
      impact: 'Alto',
      why: 'Marca el margen de maniobra de la Fed y permite contrastar si el crecimiento de ingresos de una empresa es volumen real o solo inflación de precios.'
    },
    {
      region: 'EE. UU.',
      event: 'Nóminas No Agrícolas y Desempleo (NFP — BLS)',
      cadence: 'Primer viernes de cada mes',
      impact: 'Alto',
      why: 'Termómetro del consumo estadounidense (~68% del PIB). Clave para minoristas, bancos y consumo cíclico.'
    },
    {
      region: 'México',
      event: 'Anuncio de Política Monetaria de Banco de México (Banxico)',
      cadence: '8 decisiones al año (jueves 13:00 CDMX)',
      impact: 'Alto',
      why: 'Impacta directamente el margen financiero de bancos en BMV (GFNORTEO, GFINBURO, BBAJIOO), el costo de deuda en pesos y el tipo de cambio USD/MXN.'
    },
    {
      region: 'México',
      event: 'Inflación Quincenal y Mensual (INPC — INEGI)',
      cadence: 'Días 9 y 24 de cada mes',
      impact: 'Medio-Alto',
      why: 'Crucial para consumo básico mexicano (WALMEX, FEMSA, BIMBO, AC, KOF) y expectativas de tasas locales.'
    },
    {
      region: 'México',
      event: 'PIB Trimestral de México e IGAE (INEGI)',
      cadence: 'Trimestral / Mensual',
      impact: 'Medio',
      why: 'Indicador de actividad para aeropuertos (GAP, ASUR, OMA), infraestructura (PINFRA) y materiales (CEMEX, GMEXICO).'
    }
  ];
}

export default async (req) => {
  const url = new URL(req.url);
  const rawTickers = (url.searchParams.get('tickers') || '')
    .split(',')
    .map(sanitizeTicker)
    .filter(Boolean);
  const userSet = new Set(rawTickers);

  const now = new Date();
  const from = url.searchParams.get('from') || now.toISOString().slice(0, 10);
  const future = new Date(now.getTime() + 21 * 86400000);
  const to = url.searchParams.get('to') || future.toISOString().slice(0, 10);

  const key = getEnv('FINNHUB_API_KEY');
  let earnings = [];
  let source = 'Calendario educativo';

  if (key) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(
        `https://finnhub.io/api/v1/calendar/earnings?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&token=${key}`,
        { signal: ctrl.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const rawList = Array.isArray(json?.earningsCalendar) ? json.earningsCalendar : [];
        source = 'Finnhub Earnings Calendar (en vivo)';

        // Priorizar empresas de la Watchlist del usuario + líderes del mercado
        const scored = rawList
          .filter((e) => e && e.symbol && !e.symbol.includes('.'))
          .map((e) => ({
            symbol: e.symbol,
            date: e.date,
            hour: e.hour === 'bmo' ? 'Antes de apertura' : (e.hour === 'amc' ? 'Después del cierre' : 'Por confirmar'),
            epsEstimate: e.epsEstimate ?? null,
            epsActual: e.epsActual ?? null,
            revenueEstimate: e.revenueEstimate ?? null,
            revenueActual: e.revenueActual ?? null,
            quarter: e.quarter ? `T${e.quarter} ${e.year}` : '',
            inWatchlist: userSet.has(e.symbol),
            isMajor: MAJOR_WATCH.has(e.symbol)
          }));

        const priority = scored.filter((x) => x.inWatchlist || x.isMajor);
        const rest = scored.filter((x) => !x.inWatchlist && !x.isMajor && x.revenueEstimate != null)
          .sort((a, b) => (b.revenueEstimate || 0) - (a.revenueEstimate || 0));

        earnings = priority.concat(rest.slice(0, Math.max(0, 35 - priority.length)))
          .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
          .slice(0, 40);
      }
    } catch {
      // fallback limpio
    }
  }

  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    from,
    to,
    source,
    finnhubEnabled: Boolean(key),
    earnings,
    macro: buildMacroSchedule()
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=1800, stale-while-revalidate=3600',
      'Netlify-Vary': 'query=from|to|tickers'
    }
  });
};

export const config = {
  path: '/api/calendar'
};
