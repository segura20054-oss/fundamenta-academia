/* ==========================================================================
   GET /api/stock?ticker=AAPL&range=1y · Payload Maestro Fundamenta 2.0
   Combina: Yahoo Finance + SEC EDGAR XBRL + Finnhub Free + FMP Free
   Soporta: EE. UU. (NYSE/NASDAQ) y BMV México (.MX)
   ========================================================================== */
import {
  sanitizeTicker,
  CURATED_PEERS,
  fetchYahooChart,
  fetchYahooSummary,
  fetchYahooTimeseries,
  fetchSecEdgarFinancials,
  fetchFinnhubBundle,
  fetchFmpSegments,
  fetchYahooNewsFallback,
  fetchPeerSnapshots,
  enrichFinancialRow,
  getEnv
} from './lib/providers.mjs';
import {
  computeSMA,
  computeRSI,
  computeCAGR,
  safeDiv,
  buildFundamentaTables,
  buildSankeyData
} from './lib/analytics.mjs';
import { build50Metrics } from './lib/metrics50.mjs';

function mergeSeries(primary, secondary) {
  if (!primary?.length) return secondary || [];
  if (!secondary?.length) return primary;
  const usedSecIdx = new Set();
  const parseMs = (iso) => Date.parse(iso || '');
  const MAX_DIFF_MS = 20 * 86400000; // Tolera calendarios fiscales 52/53 semanas (ej. 2026-09-03 vs 2026-08-31)

  const mergedList = primary.map((p) => {
    const pMs = parseMs(p.period);
    let bestIdx = -1;
    let bestDiff = Infinity;
    for (let i = 0; i < secondary.length; i++) {
      if (usedSecIdx.has(i)) continue;
      const sMs = parseMs(secondary[i].period);
      if (!Number.isFinite(pMs) || !Number.isFinite(sMs)) continue;
      const diff = Math.abs(pMs - sMs);
      if (diff <= MAX_DIFF_MS && diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return p;
    usedSecIdx.add(bestIdx);
    const match = secondary[bestIdx];
    const merged = { ...match, ...p };
      // Conservar campos que primary no tuvo pero secondary sí
      for (const [k, v] of Object.entries(match)) {
        if (merged[k] == null && v != null) merged[k] = v;
      }
      if (merged.epsDiluted == null && merged.netIncome != null && merged.sharesDiluted > 0) {
        merged.epsDiluted = merged.netIncome / merged.sharesDiluted;
      }
      return enrichFinancialRow(merged);
    });

  // Incorporar periodos con datos reales de secondary ausentes en primary (ej. Q4 implícito del 10-K)
  const firstPrimaryMs = parseMs(primary[0].period);
  for (let i = 0; i < secondary.length; i++) {
    if (usedSecIdx.has(i)) continue;
    const s = secondary[i];
    const sMs = parseMs(s.period);
    if (Number.isFinite(sMs) && Number.isFinite(firstPrimaryMs) && sMs >= firstPrimaryMs - MAX_DIFF_MS) {
      if (s.revenue != null || s.netIncome != null || s.freeCashFlow != null) {
        const copy = { ...s };
        if (copy.epsDiluted == null && copy.netIncome != null && copy.sharesDiluted > 0) {
          copy.epsDiluted = copy.netIncome / copy.sharesDiluted;
        }
        mergedList.push(enrichFinancialRow(copy));
      }
    }
  }
  return mergedList.sort((a, b) => a.period.localeCompare(b.period));
}

function buildLtmRow(quarterly) {
  if (!quarterly || quarterly.length < 4) return null;
  const last4 = quarterly.slice(-4);
  const flowFields = [
    'revenue', 'costOfRevenue', 'grossProfit', 'operatingExpenses', 'rd', 'sga',
    'operatingIncome', 'interestExpense', 'incomeTax', 'netIncome', 'epsDiluted',
    'operatingCashFlow', 'capex', 'freeCashFlow', 'da', 'buybacks', 'dividendsPaid'
  ];
  const latestBal = last4[last4.length - 1];
  const ltm = {
    period: 'LTM',
    latestPeriod: latestBal.period,
    source: latestBal.source || 'Cálculo LTM†',
    cash: latestBal.cash ?? null,
    cashAndSt: latestBal.cashAndSt ?? null,
    currentAssets: latestBal.currentAssets ?? null,
    totalAssets: latestBal.totalAssets ?? null,
    currentLiabilities: latestBal.currentLiabilities ?? null,
    totalLiabilities: latestBal.totalLiabilities ?? null,
    totalDebt: latestBal.totalDebt ?? null,
    retainedEarnings: latestBal.retainedEarnings ?? null,
    stockholdersEquity: latestBal.stockholdersEquity ?? null,
    sharesDiluted: latestBal.sharesDiluted ?? null
  };
  for (const f of flowFields) {
    const vals = last4.map((q) => q[f]).filter((v) => v != null && Number.isFinite(v));
    ltm[f] = vals.length === 4 ? vals.reduce((a, b) => a + b, 0) : null;
  }
  return enrichFinancialRow(ltm);
}

export default async (req) => {
  const url = new URL(req.url);
  const ticker = sanitizeTicker(url.searchParams.get('ticker'));
  const range = url.searchParams.get('range') || '1y';
  const forceFresh = url.searchParams.get('fresh') === '1';

  if (!ticker) {
    return Response.json({ error: 'Debes indicar un ticker (ej. AAPL, MU, PANW o WALMEX.MX).' }, { status: 400 });
  }

  const isBmv = ticker.endsWith('.MX');

  // Consultas principales en paralelo para máxima velocidad
  const [chart, chart2y, summary, yTs, secData, finnhub, fmpSeg, fxChart] = await Promise.all([
    fetchYahooChart(ticker, range),
    range === '2y' ? Promise.resolve(null) : fetchYahooChart(ticker, '2y'),
    fetchYahooSummary(ticker),
    fetchYahooTimeseries(ticker),
    isBmv ? Promise.resolve(null) : fetchSecEdgarFinancials(ticker),
    fetchFinnhubBundle(ticker),
    fetchFmpSegments(ticker),
    isBmv ? fetchYahooChart('USDMXN=X', '5d') : Promise.resolve(null)
  ]);

  if (!chart) {
    return Response.json({
      error: `No encontramos el símbolo «${ticker}». Para empresas de la BMV agrega «.MX» al final (ej. WALMEX.MX, AMXB.MX, GFNORTEO.MX).`
    }, { status: 404 });
  }

  // Combinar estados financieros (SEC EDGAR primaria en EE. UU. + Yahoo Timeseries complemento/BMV)
  const annual = secData?.annual?.length >= 3
    ? mergeSeries(secData.annual, yTs.annual)
    : (yTs.annual?.length ? yTs.annual : (secData?.annual || []));
  const quarterly = secData?.quarterly?.length >= 4
    ? mergeSeries(secData.quarterly, yTs.quarterly)
    : (yTs.quarterly?.length ? yTs.quarterly : (secData?.quarterly || []));
  // Completar BPA diluido (EPS) en trimestres Q4 donde 10-Q no reporta acciones ponderadas aisladas
  const fallbackShares = summary?.defaultKeyStatistics?.sharesOutstanding?.raw
    ?? annual.slice().reverse().find((a) => a.sharesDiluted > 0)?.sharesDiluted
    ?? null;
  for (let i = 0; i < quarterly.length; i++) {
    const q = quarterly[i];
    if (q.epsDiluted == null && q.netIncome != null) {
      const sh = q.sharesDiluted
        ?? quarterly[i - 1]?.sharesDiluted
        ?? quarterly[i + 1]?.sharesDiluted
        ?? fallbackShares;
      if (sh && sh > 0) q.epsDiluted = q.netIncome / sh;
    }
  }
  const ltm = buildLtmRow(quarterly);

  const latestAnnual = annual.length ? annual[annual.length - 1] : null;
  const prevAnnual = annual.length >= 2 ? annual[annual.length - 2] : null;
  const ltmIsCurrent = ltm && ltm.revenue && (!latestAnnual || (ltm.latestPeriod || '') >= latestAnnual.period.slice(0, 7));
  const refRow = ltmIsCurrent ? ltm : (latestAnnual || ltm);

  const pr = summary?.price || {};
  const sd = summary?.summaryDetail || {};
  const ks = summary?.defaultKeyStatistics || {};
  const fd = summary?.financialData || {};
  const ap = summary?.assetProfile || {};
  const cal = summary?.calendarEvents || {};

  const currency = chart.currency || pr.currency || (isBmv ? 'MXN' : 'USD');
  const finCurrency = fd.financialCurrency || currency;
  let finToQuoteFx = 1;
  if (finCurrency && finCurrency !== currency) {
    const directFx = await fetchYahooChart(`${finCurrency}${currency}=X`, '5d');
    if (directFx?.price && directFx.price > 0) {
      finToQuoteFx = directFx.price;
    } else {
      const invFx = await fetchYahooChart(`${currency}${finCurrency}=X`, '5d');
      if (invFx?.price && invFx.price > 0) finToQuoteFx = 1 / invFx.price;
    }
  }
  const fxToUsd = currency === 'MXN'
    ? (fxChart?.price && fxChart.price > 5 ? 1 / fxChart.price : 1 / 19.0)
    : 1;

  const shares = ks.sharesOutstanding?.raw ?? refRow?.sharesDiluted ?? null;
  const marketCap = pr.marketCap?.raw ?? sd.marketCap?.raw ?? (chart.price && shares ? chart.price * shares : null);
  const epsTtm = ks.trailingEps?.raw ?? refRow?.epsDiluted ?? (refRow?.netIncome && shares ? refRow.netIncome / shares : null);
  const peTrailing = sd.trailingPE?.raw ?? (chart.price && epsTtm && epsTtm > 0 ? chart.price / epsTtm : null);
  const peForward = sd.forwardPE?.raw ?? ks.forwardPE?.raw ?? null;
  const peg = ks.pegRatio?.raw ?? null;
  const beta = sd.beta?.raw ?? ks.beta?.raw ?? finnhub?.metric?.beta ?? null;

  const totalDebt = fd.totalDebt?.raw ?? refRow?.totalDebt ?? latestAnnual?.totalDebt ?? null;
  const totalCash = fd.totalCash?.raw ?? refRow?.cashAndSt ?? refRow?.cash ?? latestAnnual?.cashAndSt ?? latestAnnual?.cash ?? null;
  const equity = refRow?.stockholdersEquity ?? latestAnnual?.stockholdersEquity ?? null;
  const totalAssets = refRow?.totalAssets ?? latestAnnual?.totalAssets ?? null;
  const totalLiabilities = refRow?.totalLiabilities ?? latestAnnual?.totalLiabilities ?? null;
  const currentAssets = refRow?.currentAssets ?? latestAnnual?.currentAssets ?? null;
  const currentLiabilities = refRow?.currentLiabilities ?? latestAnnual?.currentLiabilities ?? null;
  const retainedEarnings = refRow?.retainedEarnings ?? latestAnnual?.retainedEarnings ?? null;
  const workingCapital = (currentAssets != null && currentLiabilities != null) ? (currentAssets - currentLiabilities) : null;

  const revenue = fd.totalRevenue?.raw ?? refRow?.revenue ?? latestAnnual?.revenue ?? null;
  const ebit = refRow?.operatingIncome ?? latestAnnual?.operatingIncome ?? null;
  const netIncome = refRow?.netIncome ?? latestAnnual?.netIncome ?? null;
  const fcfStatement = refRow?.freeCashFlow ?? latestAnnual?.freeCashFlow ?? null;
  const fcfRaw = fcfStatement != null ? fcfStatement : (fd.freeCashflow?.raw ?? null);
  const fcf = fcfRaw != null ? fcfRaw * finToQuoteFx : null;
  const netCash = (totalCash != null && totalDebt != null) ? (totalCash - Math.abs(totalDebt)) : null;

  const debtToCapital = (totalDebt != null && equity != null && (Math.abs(totalDebt) + equity) > 0)
    ? (Math.abs(totalDebt) / (Math.abs(totalDebt) + equity)) * 100
    : null;
  // Cobertura de intereses siempre en el mismo periodo (evita mezclar LTM con anual)
  let interestCoverage = null;
  const covCandidates = [ltm, ...annual.slice().reverse()].filter(Boolean);
  for (const row of covCandidates) {
    if (row.operatingIncome != null && row.interestExpense != null && Math.abs(row.interestExpense) > 0) {
      interestCoverage = row.operatingIncome / Math.abs(row.interestExpense);
      break;
    }
  }

  const grossMargin = fd.grossMargins?.raw != null ? fd.grossMargins.raw * 100 : (refRow?.grossMargin ?? null);
  const ebitMargin = fd.operatingMargins?.raw != null ? fd.operatingMargins.raw * 100 : (refRow?.ebitMargin ?? null);
  const roe = fd.returnOnEquity?.raw != null ? fd.returnOnEquity.raw * 100 : (refRow?.roe ?? null);
  const roa = fd.returnOnAssets?.raw != null ? fd.returnOnAssets.raw * 100 : (refRow?.roa ?? null);

  const revYoY = (latestAnnual?.revenue && prevAnnual?.revenue && prevAnnual.revenue > 0)
    ? ((latestAnnual.revenue - prevAnnual.revenue) / prevAnnual.revenue) * 100
    : (fd.revenueGrowth?.raw != null ? fd.revenueGrowth.raw * 100 : null);

  const epsYoY = (latestAnnual?.epsDiluted != null && prevAnnual?.epsDiluted != null && prevAnnual.epsDiluted > 0)
    ? ((latestAnnual.epsDiluted - prevAnnual.epsDiluted) / prevAnnual.epsDiluted) * 100
    : (fd.earningsGrowth?.raw != null ? fd.earningsGrowth.raw * 100 : null);

  const validRevYears = annual.filter((a) => a.revenue != null && a.revenue > 0);
  const spanYears = validRevYears.length >= 2 ? Math.min(5, validRevYears.length - 1) : 0;
  const revCagr = spanYears >= 2
    ? computeCAGR(validRevYears[validRevYears.length - 1 - spanYears].revenue, validRevYears[validRevYears.length - 1].revenue, spanYears)
    : null;

  // Consenso forward EPS growth (Yahoo earningsTrend si existe)
  let forwardEpsGrowth = null;
  const trendList = summary?.earningsTrend?.trend || [];
  const nextYearTrend = trendList.find((t) => t.period === '+1y') || trendList.find((t) => t.period === '0y');
  if (nextYearTrend?.growth?.raw != null) forwardEpsGrowth = nextYearTrend.growth.raw * 100;

  const profile = {
    name: pr.longName || pr.shortName || chart.longName || secData?.entityName || ticker,
    symbol: chart.symbol || ticker,
    market: isBmv ? 'BMV México' : 'EE. UU.',
    exchange: chart.exchange,
    currency,
    country: ap.country || (isBmv ? 'México' : 'Estados Unidos'),
    sector: ap.sector || 'No especificado',
    industry: ap.industry || 'No especificada',
    employees: ap.fullTimeEmployees ?? null,
    website: ap.website || null,
    city: ap.city ? `${ap.city}${ap.state ? ', ' + ap.state : ''}` : null,
    summary: ap.longBusinessSummary || '',
    cik: secData?.cik || null,
    nextEarningsDate: cal.earnings?.earningsDate?.[0]?.fmt || null
  };

  const pts = chart.points || [];
  const lastClose = pts.length ? pts[pts.length - 1].close : null;
  const prevSessionClose = pts.length >= 2 ? pts[pts.length - 2].close : null;
  const dailyChange = pr.regularMarketChange?.raw ?? (lastClose != null && prevSessionClose != null ? (lastClose - prevSessionClose) : null);
  const dailyChangePct = pr.regularMarketChangePercent?.raw != null
    ? pr.regularMarketChangePercent.raw * 100
    : (dailyChange != null && prevSessionClose ? (dailyChange / prevSessionClose) * 100 : null);

  const quote = {
    price: pr.regularMarketPrice?.raw ?? chart.price,
    prevClose: pr.regularMarketPreviousClose?.raw ?? prevSessionClose ?? chart.prevClose,
    change: dailyChange,
    changePct: dailyChangePct,
    dayHigh: pr.regularMarketDayHigh?.raw ?? chart.dayHigh,
    dayLow: pr.regularMarketDayLow?.raw ?? chart.dayLow,
    volume: pr.regularMarketVolume?.raw ?? chart.volume,
    avgVolume: sd.averageVolume?.raw ?? null,
    high52: chart.high52 ?? sd.fiftyTwoWeekHigh?.raw ?? null,
    low52: chart.low52 ?? sd.fiftyTwoWeekLow?.raw ?? null,
    marketCap,
    shares,
    dividendYield: sd.dividendYield?.raw != null ? sd.dividendYield.raw * 100 : null,
    epsTtm,
    forwardEps: ks.forwardEps?.raw ?? null,
    priceToBook: ks.priceToBook?.raw ?? null,
    evToEbitda: ks.enterpriseToEbitda?.raw ?? null,
    marketTime: chart.marketTime,
    marketState: pr.marketState || null,
    preMarketPrice: pr.preMarketPrice?.raw ?? null,
    preMarketChange: pr.preMarketChange?.raw ?? null,
    preMarketChangePct: pr.preMarketChangePercent?.raw != null ? pr.preMarketChangePercent.raw * 100 : null,
    postMarketPrice: pr.postMarketPrice?.raw ?? null,
    postMarketChange: pr.postMarketChange?.raw ?? null,
    postMarketChangePct: pr.postMarketChangePercent?.raw != null ? pr.postMarketChangePercent.raw * 100 : null
  };

  const metrics = {
    peTrailing, peForward, peg, beta,
    debtToCapital, netCash, interestCoverage, fcf,
    grossMargin, ebitMargin, roe, roa,
    revYoY, revCagr, revCagrYears: spanYears, epsYoY, forwardEpsGrowth,
    workingCapital, totalAssets, totalLiabilities, retainedEarnings, ebit, revenue, netIncome
  };

  const tables = buildFundamentaTables({ quote, profile, metrics, financials: { annual, quarterly, ltm }, currency, fxToUsd });
  const sankey = buildSankeyData(annual);

  // Indicadores técnicos sobre el rango actual
  const closes = chart.points.map((p) => p.close);
  const chartPayload = {
    range: chart.range,
    interval: chart.interval,
    points: chart.points,
    dividends: chart.dividends,
    indicators: {
      sma50: computeSMA(closes, 50),
      sma200: computeSMA(closes, 200),
      rsi14: computeRSI(closes, 14)
    }
  };

  // Reportes / Earnings history (Finnhub o Yahoo)
  let earningsHistory = [];
  if (finnhub?.earnings?.length) {
    earningsHistory = finnhub.earnings.slice(0, 6).reverse().map((e) => ({
      period: e.period || `Q${e.quarter} ${e.year}`,
      actual: e.actual,
      estimate: e.estimate,
      surprisePct: e.surprisePercent != null ? Number(e.surprisePercent.toFixed(1)) : null
    }));
  } else if (summary?.earningsHistory?.history?.length) {
    earningsHistory = summary.earningsHistory.history.map((e) => ({
      period: e.quarter?.fmt || e.period || 'Trim.',
      actual: e.epsActual?.raw ?? null,
      estimate: e.epsEstimate?.raw ?? null,
      surprisePct: e.surprisePercent?.raw != null ? Number((e.surprisePercent.raw * 100).toFixed(1)) : null
    }));
  }

  // Consenso de analistas de terceros (estrictamente informativo, nunca recomendación de Fundamenta)
  let analystConsensus = null;
  const yRec = summary?.recommendationTrend?.trend?.[0];
  const fRec = finnhub?.recommendations?.[0];
  if (fRec || yRec || fd.targetMeanPrice?.raw) {
    analystConsensus = {
      source: fRec ? 'Finnhub' : 'Yahoo Finance',
      strongBuy: fRec?.strongBuy ?? yRec?.strongBuy ?? 0,
      buy: fRec?.buy ?? yRec?.buy ?? 0,
      hold: fRec?.hold ?? yRec?.hold ?? 0,
      sell: fRec?.sell ?? yRec?.sell ?? 0,
      strongSell: fRec?.strongSell ?? yRec?.strongSell ?? 0,
      targetLow: fd.targetLowPrice?.raw ?? null,
      targetMean: fd.targetMeanPrice?.raw ?? null,
      targetHigh: fd.targetHighPrice?.raw ?? null,
      numberOfAnalysts: fd.numberOfAnalystOpinions?.raw ?? null
    };
  }

  const metrics50 = build50Metrics({
    summary,
    finnhubMetric: finnhub?.metric,
    financials: { annual, quarterly, ltm },
    quote,
    profile,
    analystConsensus,
    currency,
    fxToUsd,
    finToQuoteFx,
    finCurrency
  });

  // Pares y noticias en paralelo (hasta 7 rivales sugeridos)
  const peerSymbols = finnhub?.peers?.length
    ? finnhub.peers.slice(0, 6)
    : (CURATED_PEERS[ticker] || []).slice(0, 6);
  const [peers, news] = await Promise.all([
    peerSymbols.length ? fetchPeerSnapshots(peerSymbols) : Promise.resolve([]),
    finnhub?.news?.length ? Promise.resolve(finnhub.news) : fetchYahooNewsFallback(ticker, profile.name)
  ]);

  const sourcesUsed = ['Yahoo Finance'];
  if (secData?.annual?.length) sourcesUsed.push('SEC EDGAR ✔');
  if (finnhub) sourcesUsed.push('Finnhub');
  if (fmpSeg && (fmpSeg.product?.length || fmpSeg.geographic?.length)) sourcesUsed.push('FMP Segmentos');

  const hist2ySrc = (range === '2y' ? chart : chart2y) || chart;
  const priceHistory2y = (hist2ySrc?.points || []).map((pt) => ({ d: pt.date, c: pt.close }));

  const payload = {
    fetchedAt: new Date().toISOString(),
    sourcesUsed,
    keysStatus: {
      finnhub: Boolean(getEnv('FINNHUB_API_KEY')),
      fmp: Boolean(getEnv('FMP_API_KEY'))
    },
    profile,
    quote,
    metrics,
    metrics50,
    tables,
    sankey,
    segments: fmpSeg || { product: [], geographic: [] },
    financials: { annual, quarterly, ltm },
    chart: chartPayload,
    priceHistory2y,
    earningsHistory,
    analystConsensus,
    peers,
    news
  };

  const headers = forceFresh
    ? {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
        'Netlify-CDN-Cache-Control': 'no-store'
      }
    : {
        'Content-Type': 'application/json; charset=utf-8',
        'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=900',
        'Netlify-Vary': 'query=ticker|range|fresh'
      };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers
  });
};

export const config = {
  path: '/api/stock'
};
