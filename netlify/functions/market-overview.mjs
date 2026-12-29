/* ==========================================================================
   GET /api/market-overview · Pulso Completo para el Inicio (1 sola petición)
   Devuelve en paralelo vía Yahoo v7 batch + 2 mini-sparklines 1M:
     - Principales Índices (EE. UU., México, Europa, Asia)
     - Macro, Divisas y Materias Primas (USD/MXN, VIX, Oro, Petróleo, Bono 10A)
     - Watchlist del usuario + Listas TIKR (Líderes EE. UU., BMV, Top FIBRAs)
     - Sparklines 1M reales para FIBRAs IDX (FIBRATC14.MX) y Dólar (MXN=X)
   ========================================================================== */
import { fetchYahooBatchQuotes, fetchYahooChart, sanitizeTicker } from './lib/providers.mjs';

const INDICES = [
  { s: '^GSPC', short: '500', name: 'S&P 500', tag: 'SPX', color: '#DC2626', unit: 'pts' },
  { s: '^NDX', short: '100', name: 'Nasdaq 100', tag: 'NDX', color: '#0284C7', unit: 'pts' },
  { s: '^DJI', short: '30', name: 'Dow Jones 30', tag: 'DJI', color: '#2563EB', unit: 'pts' },
  { s: '^MXX', short: 'IPC', name: 'S&P/BMV IPC', tag: 'MEX', color: '#059669', unit: 'pts' },
  { s: '^N225', short: '225', name: 'Nikkei 225', tag: 'JP', color: '#1D4ED8', unit: 'pts' },
  { s: '^STOXX50E', short: 'EU', name: 'Euro Stoxx 50', tag: 'EUR', color: '#4F46E5', unit: 'pts' }
];

const MACRO = [
  { s: 'MXN=X', short: 'FX', name: 'Dólar / Peso MX', tag: 'USD/MXN', color: '#059669', unit: 'MXN' },
  { s: 'CL=F', short: 'OIL', name: 'Petróleo WTI', tag: 'CL=F', color: '#334155', unit: 'USD/bbl' },
  { s: 'GC=F', short: 'AU', name: 'Oro Futuro', tag: 'GC=F', color: '#D97706', unit: 'USD/oz' },
  { s: '^VIX', short: 'VIX', name: 'Volatilidad VIX', tag: 'CBOE', color: '#7C3AED', unit: 'pts' },
  { s: '^TNX', short: '10Y', name: 'Bono EE. UU. 10A', tag: 'UST10Y', color: '#0284C7', unit: '%' }
];

const US_LEADERS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META'];
const BMV_LEADERS = ['WALMEX.MX', 'FEMSAUBD.MX', 'GFNORTEO.MX', 'AMXB.MX', 'GAPB.MX', 'GMEXICOB.MX'];
const FIBRAS_LEADERS = ['FCFE18.MX', 'FHIPO14.MX', 'FVIA16.MX', 'FIHO12.MX', 'FINN13.MX', 'FMX23.MX', 'SOMA21.MX', 'FSHOP13.MX', 'FUNO11.MX', 'FIBRAPL14.MX', 'FMTY14.MX', 'DANHOS13.MX'];
const EXTRA_SYMS = ['FIBRATC14.MX'];

function formatQuote(q, fallbackSym) {
  if (!q || q.regularMarketPrice == null) return null;
  const price = Number(q.regularMarketPrice);
  const chg = q.regularMarketChange != null ? Number(q.regularMarketChange) : null;
  // Yahoo v7 entrega regularMarketChangePercent y fiftyTwoWeekChangePercent YA en puntos porcentuales
  const chgPct = q.regularMarketChangePercent != null ? Number(q.regularMarketChangePercent) : null;
  const ret1y = q.fiftyTwoWeekChangePercent != null ? Number(q.fiftyTwoWeekChangePercent) : null;
  return {
    symbol: q.symbol || fallbackSym,
    name: q.shortName || q.longName || fallbackSym,
    currency: q.currency || (String(fallbackSym).endsWith('.MX') ? 'MXN' : 'USD'),
    price: Number(price.toFixed(price >= 1000 ? 2 : (price >= 10 ? 2 : 3))),
    change: chg != null ? Number(chg.toFixed(2)) : null,
    changePct: chgPct != null ? Number(chgPct.toFixed(2)) : null,
    ret1y: ret1y != null ? Number(ret1y.toFixed(2)) : null,
    dayLow: q.regularMarketDayLow != null ? Number(Number(q.regularMarketDayLow).toFixed(2)) : null,
    dayHigh: q.regularMarketDayHigh != null ? Number(Number(q.regularMarketDayHigh).toFixed(2)) : null,
    low52: q.fiftyTwoWeekLow != null ? Number(Number(q.fiftyTwoWeekLow).toFixed(2)) : null,
    high52: q.fiftyTwoWeekHigh != null ? Number(Number(q.fiftyTwoWeekHigh).toFixed(2)) : null,
    marketCap: q.marketCap != null ? Number(q.marketCap) : null,
    pe: q.trailingPE != null && Number.isFinite(q.trailingPE) ? Number(Number(q.trailingPE).toFixed(1)) : null,
    exchange: q.fullExchangeName || q.exchange || ''
  };
}

function slimSpark(ch) {
  const pts = (ch?.points || []).filter((p) => p && Number.isFinite(p.close));
  if (pts.length < 2) return null;
  const first = pts[0].close;
  const last = pts[pts.length - 1].close;
  return {
    symbol: ch.symbol,
    price: Number((ch.price ?? last).toFixed(2)),
    pct1m: first > 0 ? Number((((last - first) / first) * 100).toFixed(2)) : null,
    points: pts.map((p) => ({ d: p.date, c: Number(p.close.toFixed(2)) }))
  };
}

export default async (req) => {
  const url = new URL(req.url);
  const rawWl = url.searchParams.get('watchlist') || 'AAPL,NVDA,MU,WALMEX.MX,FUNO11.MX,FCFE18.MX';
  const wlSyms = rawWl
    .split(',')
    .map(sanitizeTicker)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 10);

  const uniqueSyms = Array.from(new Set([
    ...INDICES.map((x) => x.s),
    ...MACRO.map((x) => x.s),
    ...wlSyms,
    ...US_LEADERS,
    ...BMV_LEADERS,
    ...FIBRAS_LEADERS,
    ...EXTRA_SYMS
  ]));

  const [v7List, fibSpark, fxSpark] = await Promise.all([
    fetchYahooBatchQuotes(uniqueSyms),
    fetchYahooChart('FIBRATC14.MX', '1mo').catch(() => null),
    fetchYahooChart('MXN=X', '1mo').catch(() => null)
  ]);

  const bySym = {};
  for (const q of v7List) {
    if (!q?.symbol) continue;
    const fmt = formatQuote(q, q.symbol);
    if (fmt) bySym[q.symbol.toUpperCase()] = fmt;
  }

  const pickMeta = (specs) => specs.map((sp) => {
    const q = bySym[sp.s.toUpperCase()];
    return {
      ...sp,
      symbol: sp.s,
      price: q?.price ?? null,
      change: q?.change ?? null,
      changePct: q?.changePct ?? null,
      ret1y: q?.ret1y ?? null,
      dayLow: q?.dayLow ?? null,
      dayHigh: q?.dayHigh ?? null,
      low52: q?.low52 ?? null,
      high52: q?.high52 ?? null,
      currency: q?.currency ?? sp.unit
    };
  });

  const pickList = (syms) => syms.map((s) => bySym[s.toUpperCase()]).filter(Boolean);

  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    indices: pickMeta(INDICES),
    macro: pickMeta(MACRO),
    fibraIdx: bySym['FIBRATC14.MX'] || null,
    lists: {
      watchlist: pickList(wlSyms),
      us: pickList(US_LEADERS),
      bmv: pickList(BMV_LEADERS),
      fibras: pickList(FIBRAS_LEADERS)
    },
    sparks: {
      fibraIdx: slimSpark(fibSpark),
      usdMxn: slimSpark(fxSpark)
    }
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=180, stale-while-revalidate=600',
      'Netlify-Vary': 'query=watchlist'
    }
  });
};

export const config = {
  path: '/api/market-overview'
};
