/* ==========================================================================
   GET /api/fibras · Cotizaciones en vivo, YTD, Semanal (5D), P/VL y Benchmarks
   Cubre las 23 FIBRAs y FIBRAs E mexicanas (BMV/BIVA) + IPC, FIBRA IDX y USD/MXN.
   ========================================================================== */
import { fetchYahooChart, fetchYahooSummary } from './lib/providers.mjs';

const DEFAULT_TICKERS = [
  'FIBRAHD15', 'FINN13', 'FPLUS16', 'FIHO12', 'FSHOP13',
  'FHIPO14', 'FMTY14', 'DANHOS13', 'FUNO11', 'FIBRAUP18',
  'FNOVA17', 'FIBRAMQ12', 'SOMA21', 'NEXT25', 'FIBRAPL14', 'PLIFE26',
  'FCFE18', 'FMX23', 'EDUCA18', 'STORAGE18', 'FEXI21', 'FVIA16', 'FIDEAL20'
];

const BENCHMARK_SPECS = [
  { key: 'ipc', symbol: '^MXX', label: 'IPC México (S&P/BMV)' },
  { key: 'fibraIdx', symbol: 'FIBRATC14.MX', label: 'Índice FIBRAs (ETF FIBRATC14)' },
  { key: 'usdMxn', symbol: 'MXN=X', label: 'Dólar (USD/MXN)' }
];

function computePerfFromChart(ch, pr) {
  const pts = Array.isArray(ch?.points) ? ch.points : [];
  const price = pr?.regularMarketPrice?.raw ?? ch?.price ?? (pts.length ? pts[pts.length - 1].close : null);
  if (price == null || !Number.isFinite(price)) {
    return { price: null, changePct: null, weekPrevPrice: null, weekChangePct: null, ytdStartPrice: null, ytdPct: null };
  }

  // Cambio diario (1D)
  let changePct = pr?.regularMarketChangePercent?.raw != null
    ? Number((pr.regularMarketChangePercent.raw * 100).toFixed(2))
    : null;
  if (changePct == null && pts.length >= 2) {
    const prev1 = pts[pts.length - 2].close;
    if (prev1 > 0) changePct = Number((((price - prev1) / prev1) * 100).toFixed(2));
  }

  // Guardia contra series OHLCV congeladas/desfasadas en Yahoo (ej. FNOVA17.MX con velas fijas en $28.15 vs precio real $44.50)
  const lastClose = pts.length ? pts[pts.length - 1].close : null;
  const recent10 = pts.slice(-10);
  const allRecentFlat = recent10.length >= 5 && recent10.every((p) => p.close === lastClose && (p.volume || 0) === 0);
  const chartStale = Boolean(
    lastClose && lastClose > 0 && (
      Math.abs(price - lastClose) / lastClose > 0.12 ||
      (allRecentFlat && Math.abs(price - lastClose) / lastClose > 0.03)
    )
  );

  // Cambio semanal (~7 días calendario atrás; si la serie está congelada o es ilíquida, devuelve null)
  let weekPrevPrice = null;
  let weekChangePct = null;
  if (!chartStale && pts.length >= 2) {
    const lastT = pts[pts.length - 1].t;
    const minT = lastT - 20 * 86400 * 1000;
    const targetT = lastT - 7 * 86400 * 1000;
    const maxT = lastT - 4 * 86400 * 1000;
    let bestPt = null;
    let bestDist = Infinity;
    for (let i = pts.length - 2; i >= 0; i--) {
      const t = pts[i].t;
      if (t < minT) break;
      if (t <= maxT) {
        const d = Math.abs(t - targetT);
        if (d < bestDist) {
          bestDist = d;
          bestPt = pts[i];
        }
      }
    }
    if (bestPt && bestPt.close > 0) {
      weekPrevPrice = Number(bestPt.close.toFixed(2));
      weekChangePct = Number((((price - weekPrevPrice) / weekPrevPrice) * 100).toFixed(2));
    }
  }

  // Rendimiento acumulado del año (YTD): último cierre del año previo o primer cierre del año actual
  let ytdStartPrice = null;
  let ytdPct = null;
  if (!chartStale && pts.length) {
    const lastDate = pts[pts.length - 1].date || '';
    const curYear = lastDate.slice(0, 4);
    let lastPrevYear = null;
    let firstCurYear = null;
    for (let i = 0; i < pts.length; i++) {
      const y = (pts[i].date || '').slice(0, 4);
      if (y < curYear) lastPrevYear = pts[i].close;
      else if (y === curYear && firstCurYear == null) firstCurYear = pts[i].close;
    }
    const base = lastPrevYear ?? firstCurYear ?? null;
    if (base && base > 0) {
      ytdStartPrice = Number(base.toFixed(2));
      ytdPct = Number((((price - base) / base) * 100).toFixed(2));
    }
  }

  return {
    price: Number(price.toFixed(2)),
    changePct,
    weekPrevPrice,
    weekChangePct,
    ytdStartPrice,
    ytdPct
  };
}

export default async (req) => {
  const url = new URL(req.url);
  const forceFresh = url.searchParams.get('fresh') === '1';
  const rawList = url.searchParams.get('tickers');
  const tickers = rawList
    ? rawList.split(',').map((t) => t.trim().toUpperCase().replace(/\.MX$/, '')).filter((t) => /^[A-Z0-9]{3,12}$/.test(t)).slice(0, 35)
    : DEFAULT_TICKERS;

  const [entries, benchEntries] = await Promise.all([
    Promise.all(tickers.map(async (ticker) => {
      const sym = `${ticker}.MX`;
      try {
        const [ch, s] = await Promise.all([
          fetchYahooChart(sym, '1y'),
          fetchYahooSummary(sym)
        ]);
        const pr = s?.price || {};
        const ks = s?.defaultKeyStatistics || {};
        const fd = s?.financialData || {};
        const perf = computePerfFromChart(ch, pr);
        const rawPb = ks.priceToBook?.raw;
        const pb = (rawPb != null && rawPb > 0.05 && rawPb < 25) ? Number(rawPb.toFixed(2)) : null;
        const rawBv = ks.bookValue?.raw;
        const bookValue = (rawBv != null && rawBv > 0.5 && rawBv < 10000) ? Number(rawBv.toFixed(2)) : null;
        const targetMean = fd.targetMeanPrice?.raw != null ? Number(fd.targetMeanPrice.raw.toFixed(2)) : null;
        return [ticker, {
          ticker,
          yahoo: sym,
          price: perf.price,
          changePct: perf.changePct,
          weekPrevPrice: perf.weekPrevPrice,
          weekChangePct: perf.weekChangePct,
          ytdStartPrice: perf.ytdStartPrice,
          ytdPct: perf.ytdPct,
          pb,
          bookValue,
          targetMean
        }];
      } catch {
        return [ticker, {
          ticker, yahoo: sym, price: null, changePct: null,
          weekPrevPrice: null, weekChangePct: null, ytdStartPrice: null, ytdPct: null,
          pb: null, bookValue: null, targetMean: null
        }];
      }
    })),
    Promise.all(BENCHMARK_SPECS.map(async (spec) => {
      try {
        const ch = await fetchYahooChart(spec.symbol, '1y');
        const perf = computePerfFromChart(ch, null);
        return [spec.key, {
          key: spec.key,
          symbol: spec.symbol,
          label: spec.label,
          ...perf
        }];
      } catch {
        return [spec.key, {
          key: spec.key, symbol: spec.symbol, label: spec.label,
          price: null, changePct: null, weekPrevPrice: null, weekChangePct: null, ytdStartPrice: null, ytdPct: null
        }];
      }
    }))
  ]);

  const quotes = Object.fromEntries(entries);
  const benchmarks = Object.fromEntries(benchEntries);
  benchmarks.cetes28Default = 6.20;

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
    quotes,
    benchmarks
  }), { status: 200, headers });
};

export const config = {
  path: '/api/fibras'
};
