/* ==========================================================================
   GET /api/compare?tickers=META,GOOGL,AAPL,MSFT · Comparador estilo Companio
   Soporta 2 a 5 empresas de EE. UU. y/o BMV México (.MX) lado a lado:
   - Múltiplos de valuación, rentabilidad, crecimiento y salud financiera
   - Curvas normalizadas Base 100 (1A y 3A) para gráfica comparativa
   - Datos listos para ranking automático (1°/2°/3°) y gráfica de dispersión
   ========================================================================== */
import {
  sanitizeTicker,
  fetchYahooChart,
  fetchYahooSummary,
  fetchYahooTimeseries
} from './lib/providers.mjs';
import { computeCAGR } from './lib/analytics.mjs';

function buildNormalizedCurve(points, lookbackMonths) {
  if (!points || points.length < 2) return [];
  const lastT = points[points.length - 1].t;
  const cutoff = lastT - lookbackMonths * 30.4375 * 86400000;
  const sliced = points.filter((p) => p.t >= cutoff);
  const use = sliced.length >= 2 ? sliced : points;
  const base = use[0].close || 1;
  // Muestrear hasta ~60 puntos limpios para respuesta ligera
  const step = Math.max(1, Math.floor(use.length / 60));
  const out = [];
  for (let i = 0; i < use.length; i += step) {
    out.push({ date: use[i].date, val: Number(((use[i].close / base) * 100).toFixed(2)) });
  }
  const last = use[use.length - 1];
  if (!out.length || out[out.length - 1].date !== last.date) {
    out.push({ date: last.date, val: Number(((last.close / base) * 100).toFixed(2)) });
  }
  return out;
}

export default async (req) => {
  const url = new URL(req.url);
  const raw = url.searchParams.get('tickers') || 'META,GOOGL,AAPL,MSFT';
  const tickers = raw
    .split(',')
    .map(sanitizeTicker)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 5);

  if (tickers.length < 1) {
    return Response.json({ error: 'Indica al menos 1 ticker para comparar.' }, { status: 400 });
  }

  const hasMx = tickers.some((t) => t.endsWith('.MX'));
  const fxChart = hasMx ? await fetchYahooChart('USDMXN=X', '5d') : null;
  const mxnToUsd = (fxChart?.price && fxChart.price > 5) ? (1 / fxChart.price) : (1 / 19.0);

  const companies = await Promise.all(tickers.map(async (sym) => {
    const [chart5y, summary, ts] = await Promise.all([
      fetchYahooChart(sym, '5y'),
      fetchYahooSummary(sym),
      fetchYahooTimeseries(sym)
    ]);
    if (!chart5y) return null;

    const pr = summary?.price || {};
    const sd = summary?.summaryDetail || {};
    const ks = summary?.defaultKeyStatistics || {};
    const fd = summary?.financialData || {};
    const ap = summary?.assetProfile || {};

    const annual = ts?.annual || [];
    const latest = annual.length ? annual[annual.length - 1] : null;
    const prev = annual.length >= 2 ? annual[annual.length - 2] : null;

    const currency = chart5y.currency || (sym.endsWith('.MX') ? 'MXN' : 'USD');
    const fx = currency === 'MXN' ? mxnToUsd : 1;
    const price = pr.regularMarketPrice?.raw ?? chart5y.price;
    const shares = ks.sharesOutstanding?.raw ?? latest?.sharesDiluted ?? null;
    const marketCap = pr.marketCap?.raw ?? sd.marketCap?.raw ?? (shares && price ? shares * price : null);
    const marketCapUsd = marketCap != null ? marketCap * fx : null;

    const fcf = fd.freeCashflow?.raw ?? latest?.freeCashFlow ?? null;
    const rev = fd.totalRevenue?.raw ?? latest?.revenue ?? null;
    const fcfMargin = (fcf != null && rev && rev > 0) ? (fcf / rev) * 100 : (latest?.fcfMargin ?? null);
    const pFcf = (marketCap != null && fcf != null && fcf > 0) ? (marketCap / fcf) : null;

    const totalDebt = fd.totalDebt?.raw ?? latest?.totalDebt ?? null;
    const totalCash = fd.totalCash?.raw ?? latest?.cashAndSt ?? latest?.cash ?? null;
    const equity = latest?.stockholdersEquity ?? null;
    const netCash = (totalCash != null && totalDebt != null) ? (totalCash - Math.abs(totalDebt)) : null;
    const debtToCapital = (totalDebt != null && equity != null && (Math.abs(totalDebt) + equity) > 0)
      ? (Math.abs(totalDebt) / (Math.abs(totalDebt) + equity)) * 100
      : (latest?.debtToCapital ?? null);

    let interestCoverage = null;
    for (const row of annual.slice().reverse()) {
      if (row.operatingIncome != null && row.interestExpense != null && Math.abs(row.interestExpense) > 0) {
        interestCoverage = row.operatingIncome / Math.abs(row.interestExpense);
        break;
      }
    }

    const validRev = annual.filter((a) => a.revenue != null && a.revenue > 0);
    const spanY = validRev.length >= 2 ? Math.min(3, validRev.length - 1) : 0;
    const revCagr3y = spanY >= 2
      ? computeCAGR(validRev[validRev.length - 1 - spanY].revenue, validRev[validRev.length - 1].revenue, spanY)
      : null;

    const revYoY = (latest?.revenue && prev?.revenue && prev.revenue > 0)
      ? ((latest.revenue - prev.revenue) / prev.revenue) * 100
      : (fd.revenueGrowth?.raw != null ? fd.revenueGrowth.raw * 100 : null);

    const curve1y = buildNormalizedCurve(chart5y.points, 12);
    const curve3y = buildNormalizedCurve(chart5y.points, 36);
    const ret1y = curve1y.length >= 2 ? (curve1y[curve1y.length - 1].val - 100) : null;
    const ret3y = curve3y.length >= 2 ? (curve3y[curve3y.length - 1].val - 100) : null;

    const grossMargin = fd.grossMargins?.raw != null ? fd.grossMargins.raw * 100 : (latest?.grossMargin ?? null);
    const ebitMargin = fd.operatingMargins?.raw != null ? fd.operatingMargins.raw * 100 : (latest?.ebitMargin ?? null);
    const netMargin = fd.profitMargins?.raw != null ? fd.profitMargins.raw * 100 : (latest?.netMargin ?? null);
    const roe = fd.returnOnEquity?.raw != null ? fd.returnOnEquity.raw * 100 : (latest?.roe ?? null);
    const roa = fd.returnOnAssets?.raw != null ? fd.returnOnAssets.raw * 100 : (latest?.roa ?? null);

    const round = (v, d = 1) => (v != null && Number.isFinite(v) ? Number(v.toFixed(d)) : null);

    return {
      symbol: chart5y.symbol || sym,
      name: pr.shortName || pr.longName || chart5y.shortName || sym,
      market: sym.endsWith('.MX') ? 'BMV México' : 'EE. UU.',
      currency,
      sector: ap.sector || '—',
      price: round(price, 2),
      change1d: round(pr.regularMarketChangePercent?.raw != null ? pr.regularMarketChangePercent.raw * 100 : null, 2),
      marketCap,
      marketCapUsd,
      metrics: {
        marketCapUsd: marketCapUsd != null ? Number((marketCapUsd / 1e9).toFixed(2)) : null, // en $B USD para ranking justo
        peTrailing: round(sd.trailingPE?.raw ?? null, 1),
        peForward: round(sd.forwardPE?.raw ?? ks.forwardPE?.raw ?? null, 1),
        peg: round(ks.pegRatio?.raw ?? null, 2),
        priceToBook: round(ks.priceToBook?.raw ?? null, 2),
        evToEbitda: round(ks.enterpriseToEbitda?.raw ?? null, 1),
        pFcf: round(pFcf, 1),
        grossMargin: round(grossMargin, 1),
        ebitMargin: round(ebitMargin, 1),
        netMargin: round(netMargin, 1),
        fcfMargin: round(fcfMargin, 1),
        roe: round(roe, 1),
        roa: round(roa, 1),
        revYoY: round(revYoY, 1),
        revCagr3y: round(revCagr3y, 1),
        ret1y: round(ret1y, 1),
        ret3y: round(ret3y, 1),
        debtToCapital: round(debtToCapital, 1),
        interestCoverage: round(interestCoverage, 1),
        beta: round(sd.beta?.raw ?? ks.beta?.raw ?? null, 2),
        divYield: round(sd.dividendYield?.raw != null ? sd.dividendYield.raw * 100 : 0, 2),
        netCashUsd: netCash != null ? Number(((netCash * fx) / 1e9).toFixed(2)) : null
      },
      curves: {
        '1y': curve1y,
        '3y': curve3y
      }
    };
  }));

  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    source: 'Yahoo Finance (en vivo)',
    fxMxnPerUsd: Number((1 / mxnToUsd).toFixed(2)),
    companies: companies.filter(Boolean)
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=900',
      'Netlify-Vary': 'query=tickers'
    }
  });
};

export const config = {
  path: '/api/compare'
};
