/* ==========================================================================
   GET /api/watchlist?tickers=AAPL,MU,WALMEX.MX · Tabla estilo InvestingPro
   Devuelve precio, 1D %, 1A %, Market Cap, P/E, P/E Fwd, P/B, Beta, Div %,
   RSI(14), Margen Bruto, EBIT, ROE, Crec. Ingresos y Semáforo Fundamenta.
   ========================================================================== */
import { sanitizeTicker, fetchYahooChart, fetchYahooSummary } from './lib/providers.mjs';
import { computeRSI } from './lib/analytics.mjs';

function quickSignal(pe, ebitMargin, roe) {
  let score = 0;
  if (pe != null && pe > 0 && pe < 30) score += 1;
  else if (pe != null && (pe > 40 || pe <= 0)) score -= 1;
  if (ebitMargin != null && ebitMargin > 20) score += 2;
  else if (ebitMargin != null && ebitMargin >= 10) score += 1;
  else if (ebitMargin != null && ebitMargin < 0) score -= 2;
  if (roe != null && roe > 15) score += 1;
  else if (roe != null && roe < 0) score -= 1;

  if (score >= 3) return { color: 'blue', label: '🔵 Sólida' };
  if (score >= 1) return { color: 'green', label: '✅ Saludable' };
  if (score >= 0) return { color: 'amber', label: '🟡 Revisar*' };
  return { color: 'red', label: '🚩 Cautela' };
}

export default async (req) => {
  const url = new URL(req.url);
  const raw = url.searchParams.get('tickers') || 'AAPL,MU,GOOGL,WALMEX.MX,AMXB.MX';
  const list = raw
    .split(',')
    .map(sanitizeTicker)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 20);

  const rows = await Promise.all(list.map(async (sym) => {
    const [chart, summary] = await Promise.all([
      fetchYahooChart(sym, '1y'),
      fetchYahooSummary(sym)
    ]);
    if (!chart) return null;

    const pr = summary?.price || {};
    const sd = summary?.summaryDetail || {};
    const ks = summary?.defaultKeyStatistics || {};
    const fd = summary?.financialData || {};
    const ap = summary?.assetProfile || {};
    const cal = summary?.calendarEvents || {};

    const pts = chart.points || [];
    const closes = pts.map((p) => p.close);
    const rsiArr = computeRSI(closes, 14);
    let rsi14 = null;
    for (let i = rsiArr.length - 1; i >= 0; i--) {
      if (rsiArr[i] != null) { rsi14 = rsiArr[i]; break; }
    }

    const lastClose = closes.length ? closes[closes.length - 1] : chart.price;
    const prevClose = closes.length >= 2 ? closes[closes.length - 2] : chart.prevClose;
    const chg1d = pr.regularMarketChangePercent?.raw != null
      ? pr.regularMarketChangePercent.raw * 100
      : (lastClose && prevClose ? ((lastClose - prevClose) / prevClose) * 100 : null);
    const ret1y = closes.length >= 2 && closes[0] > 0
      ? ((closes[closes.length - 1] - closes[0]) / closes[0]) * 100
      : null;

    const price = pr.regularMarketPrice?.raw ?? chart.price;
    const high52 = chart.high52 ?? sd.fiftyTwoWeekHigh?.raw ?? null;
    const pctHigh52 = (price != null && high52 > 0) ? ((price - high52) / high52) * 100 : null;

    const peTrailing = sd.trailingPE?.raw ?? null;
    const peForward = sd.forwardPE?.raw ?? ks.forwardPE?.raw ?? null;
    const priceToBook = ks.priceToBook?.raw ?? null;
    const beta = sd.beta?.raw ?? ks.beta?.raw ?? null;
    const divYield = sd.dividendYield?.raw != null ? sd.dividendYield.raw * 100 : 0;
    const grossMargin = fd.grossMargins?.raw != null ? fd.grossMargins.raw * 100 : null;
    const ebitMargin = fd.operatingMargins?.raw != null ? fd.operatingMargins.raw * 100 : null;
    const roe = fd.returnOnEquity?.raw != null ? fd.returnOnEquity.raw * 100 : null;
    const revGrowth = fd.revenueGrowth?.raw != null ? fd.revenueGrowth.raw * 100 : null;

    return {
      symbol: chart.symbol || sym,
      name: pr.shortName || pr.longName || chart.shortName || sym,
      market: sym.endsWith('.MX') ? 'BMV México' : 'EE. UU.',
      currency: chart.currency || (sym.endsWith('.MX') ? 'MXN' : 'USD'),
      sector: ap.sector || '—',
      price,
      change1d: chg1d != null ? Number(chg1d.toFixed(2)) : null,
      ret1y: ret1y != null ? Number(ret1y.toFixed(1)) : null,
      marketCap: pr.marketCap?.raw ?? sd.marketCap?.raw ?? (ks.sharesOutstanding?.raw && price ? ks.sharesOutstanding.raw * price : null),
      pctHigh52: pctHigh52 != null ? Number(pctHigh52.toFixed(1)) : null,
      peTrailing: peTrailing != null ? Number(peTrailing.toFixed(1)) : null,
      peForward: peForward != null ? Number(peForward.toFixed(1)) : null,
      priceToBook: priceToBook != null ? Number(priceToBook.toFixed(2)) : null,
      beta: beta != null ? Number(beta.toFixed(2)) : null,
      divYield: Number(divYield.toFixed(2)),
      rsi14: rsi14 != null ? Number(rsi14.toFixed(1)) : null,
      grossMargin: grossMargin != null ? Number(grossMargin.toFixed(1)) : null,
      ebitMargin: ebitMargin != null ? Number(ebitMargin.toFixed(1)) : null,
      roe: roe != null ? Number(roe.toFixed(1)) : null,
      revGrowth: revGrowth != null ? Number(revGrowth.toFixed(1)) : null,
      nextEarnings: cal.earnings?.earningsDate?.[0]?.fmt || null,
      signal: quickSignal(peTrailing, ebitMargin, roe)
    };
  }));

  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    source: 'Yahoo Finance (en vivo)',
    rows: rows.filter(Boolean)
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=180, stale-while-revalidate=600',
      'Netlify-Vary': 'query=tickers'
    }
  });
};

export const config = {
  path: '/api/watchlist'
};
