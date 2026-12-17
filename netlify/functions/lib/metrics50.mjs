/* ==========================================================================
   FUNDAMENTA · Normalizador y Catálogo Exacto de 50 Métricas (7 Categorías)
   Homologa Yahoo Finance (decimales / { raw, fmt } / D/E base 100) + Finnhub
   (% ya escalados / marketCapitalization en MM) + SEC EDGAR / Timeseries.
   Reglas de sector: bancos/financieras -> N/A (Sector financiero) en Altman Z y CCC.
   ========================================================================== */
import { isFinancialSector, safeDiv, computeCAGR, computeAltmanZ, fmtCompact } from './analytics.mjs';

export function extractRaw(v) {
  if (v == null) return null;
  if (typeof v === 'object' && 'raw' in v) {
    const n = Number(v.raw);
    return Number.isFinite(n) ? n : null;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Convierte porcentaje decimal de Yahoo (0.25 -> 25.00). Si viene ya > 200 o nulo, protege. */
export function yahooDecToPct(v) {
  const n = extractRaw(v);
  if (n == null) return null;
  return n * 100;
}

/** Respeta porcentajes ya escalados de Finnhub (36.45 -> 36.45) sin multiplicar 2 veces. */
export function finnhubPct(v) {
  const n = extractRaw(v);
  return n == null ? null : n;
}

/** Homologa Yahoo debtToEquity (suele venir base 100, ej. 150.2 -> 1.50x). */
export function normalizeDebtToEquity(yahooDe, totalDebt, equity) {
  const calc = (totalDebt != null && equity != null && equity > 0)
    ? Math.abs(totalDebt) / equity
    : null;
  const y = extractRaw(yahooDe);
  if (y != null && y >= 0) {
    // Yahoo financialData.debtToEquity viene expresado como porcentaje (150.2 = 1.502x)
    return y / 100;
  }
  return calc;
}

/** Piotroski F-Score (0-9) comparando año fiscal t vs t-1 */
export function computePiotroskiF(annualRows) {
  if (!Array.isArray(annualRows) || annualRows.length < 2) {
    return { score: null, maxTested: 0, criteria: [] };
  }
  const t = annualRows[annualRows.length - 1];
  const prev = annualRows[annualRows.length - 2];
  let score = 0;
  let tested = 0;
  const criteria = [];

  const test = (name, ok) => {
    if (ok == null) return;
    tested++;
    if (ok) score++;
    criteria.push({ name, passed: Boolean(ok) });
  };

  const roaT = safeDiv(t.netIncome, t.totalAssets);
  const roaPrev = safeDiv(prev.netIncome, prev.totalAssets);
  // 1. ROA > 0
  test('ROA positivo', roaT != null ? roaT > 0 : null);
  // 2. OCF > 0
  test('Flujo operativo positivo', t.operatingCashFlow != null ? t.operatingCashFlow > 0 : null);
  // 3. Cambio de ROA > 0
  test('Mejora interanual de ROA', (roaT != null && roaPrev != null) ? roaT > roaPrev : null);
  // 4. Calidad de ganancias (OCF > Utilidad Neta)
  test('Calidad de caja (OCF > Neta)', (t.operatingCashFlow != null && t.netIncome != null) ? t.operatingCashFlow > t.netIncome : null);

  // 5. Reducción de apalancamiento (Deuda LP / Activos)
  const levT = safeDiv(t.longTermDebt ?? t.totalDebt, t.totalAssets);
  const levPrev = safeDiv(prev.longTermDebt ?? prev.totalDebt, prev.totalAssets);
  test('Menor apalancamiento (Deuda/Activos)', (levT != null && levPrev != null) ? levT <= levPrev : null);

  // 6. Mejora de liquidez (Ratio Corriente)
  const crT = safeDiv(t.currentAssets, t.currentLiabilities);
  const crPrev = safeDiv(prev.currentAssets, prev.currentLiabilities);
  test('Mejora de liquidez corriente', (crT != null && crPrev != null) ? crT > crPrev : null);

  // 7. Sin dilución de acciones
  test('Sin dilución de acciones', (t.sharesDiluted != null && prev.sharesDiluted != null) ? t.sharesDiluted <= prev.sharesDiluted * 1.005 : null);

  // 8. Mejora de margen bruto
  const gmT = safeDiv(t.grossProfit, t.revenue);
  const gmPrev = safeDiv(prev.grossProfit, prev.revenue);
  test('Expansión de margen bruto', (gmT != null && gmPrev != null) ? gmT > gmPrev : null);

  // 9. Mejora de rotación de activos
  const atT = safeDiv(t.revenue, t.totalAssets);
  const atPrev = safeDiv(prev.revenue, prev.totalAssets);
  test('Mayor rotación de activos', (atT != null && atPrev != null) ? atT > atPrev : null);

  if (tested < 4) return { score: null, maxTested: tested, criteria };
  return { score, maxTested: tested, criteria };
}

/** Ciclo de Conversión de Efectivo (CCC = DIO + DSO - DPO) en días */
export function computeCCC(row, sector, industry) {
  if (isFinancialSector(sector, industry)) {
    return { value: null, status: 'na', label: 'N/A (Sector financiero)' };
  }
  if (!row) return { value: null, status: 'missing', label: 'N/D' };
  const cogs = row.costOfRevenue != null ? Math.abs(row.costOfRevenue) : null;
  const rev = row.revenue != null && row.revenue > 0 ? row.revenue : null;
  const dso = (row.accountsReceivable != null && rev) ? (row.accountsReceivable / rev) * 365 : null;
  const dio = (row.inventory != null && cogs && cogs > 0) ? (row.inventory / cogs) * 365 : 0;
  const dpo = (row.accountsPayable != null && cogs && cogs > 0) ? (row.accountsPayable / cogs) * 365 : null;
  if (dso == null || dpo == null) {
    return { value: null, status: 'missing', label: 'N/D' };
  }
  const ccc = dio + dso - dpo;
  if (!Number.isFinite(ccc)) return { value: null, status: 'missing', label: 'N/D' };
  return { value: Number(ccc.toFixed(1)), dio: Number(dio.toFixed(1)), dso: Number(dso.toFixed(1)), dpo: Number(dpo.toFixed(1)), status: 'ok' };
}

export function formatMetric(val, type, currency = 'USD') {
  if (val == null || !Number.isFinite(val)) return 'N/D';
  const sym = currency === 'MXN' ? 'MX$' : '$';
  switch (type) {
    case 'compact':
      return fmtCompact(val, currency);
    case 'currency':
      return `${val < 0 ? '−' : ''}${sym}${Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    case 'percent':
      return `${val.toFixed(2)}%`;
    case 'multiple':
      return `${val.toFixed(2)}x`;
    case 'score':
      return val.toFixed(2);
    case 'days':
      return `${val.toFixed(1)} días`;
    default:
      return String(val);
  }
}

function mkSig(color, text) {
  const icons = { blue: '🔵', green: '✅', amber: '🟡', red: '🚩', neutral: '⚪' };
  return { color, icon: icons[color] || '⚪', text };
}

/**
 * Construye las 50 métricas normalizadas en 7 categorías exactas.
 */
export function build50Metrics({
  summary = {},
  finnhubMetric = {},
  financials = {},
  quote = {},
  profile = {},
  analystConsensus = null,
  currency = 'USD',
  fxToUsd = 1,
  finToQuoteFx = 1,
  finCurrency = null
}) {
  const pr = summary?.price || {};
  const sd = summary?.summaryDetail || {};
  const ks = summary?.defaultKeyStatistics || {};
  const fd = summary?.financialData || {};
  const fm = finnhubMetric || {};
  const fx = (finToQuoteFx && Number.isFinite(finToQuoteFx) && finToQuoteFx > 0) ? finToQuoteFx : 1;
  const toQuote = (v) => (v == null || !Number.isFinite(v) ? null : v * fx);

  const annual = financials?.annual || [];
  const latestA = annual.length ? annual[annual.length - 1] : null;
  const prevA = annual.length >= 2 ? annual[annual.length - 2] : null;
  const ltmCur = financials?.ltm?.revenue && (!latestA || (financials.ltm.latestPeriod || '') >= latestA.period.slice(0, 7));
  const ref = ltmCur ? financials.ltm : (latestA || financials?.ltm);

  const isFin = isFinancialSector(profile.sector, profile.industry);
  const price = extractRaw(quote.price ?? pr.regularMarketPrice);

  // Market Cap: Yahoo -> quote -> Finnhub (en millones -> * 1e6)
  const fmMcap = extractRaw(fm.marketCapitalization);
  const marketCap = extractRaw(quote.marketCap ?? pr.marketCap ?? sd.marketCap)
    ?? (fmMcap != null ? fmMcap * 1e6 : null);
  const totalDebt = toQuote(extractRaw(fd.totalDebt) ?? extractRaw(ref?.totalDebt ?? latestA?.totalDebt));
  const totalCash = toQuote(extractRaw(fd.totalCash) ?? extractRaw(ref?.cashAndSt ?? ref?.cash ?? latestA?.cashAndSt ?? latestA?.cash));
  const netDebt = (totalDebt != null && totalCash != null) ? (Math.abs(totalDebt) - totalCash) : null;
  const ev = extractRaw(ks.enterpriseValue)
    ?? (marketCap != null && netDebt != null ? marketCap + netDebt : null);

  const revenue = toQuote(extractRaw(fd.totalRevenue) ?? extractRaw(ref?.revenue ?? latestA?.revenue));
  const ebit = toQuote(extractRaw(ref?.operatingIncome ?? latestA?.operatingIncome));
  const da = toQuote(extractRaw(ref?.da ?? latestA?.da));
  const ebitda = toQuote(extractRaw(fd.ebitda)
    ?? extractRaw(ref?.ebitda ?? latestA?.ebitda))
    ?? (ebit != null && da != null ? ebit + Math.abs(da) : null);
  const netIncome = toQuote(extractRaw(ref?.netIncome ?? latestA?.netIncome));
  const ocf = toQuote(extractRaw(ref?.operatingCashFlow ?? latestA?.operatingCashFlow) ?? extractRaw(fd.operatingCashflow));
  const capexRaw = toQuote(extractRaw(ref?.capex ?? latestA?.capex));
  const capexAbs = capexRaw != null ? Math.abs(capexRaw) : null;
  // Priorizar FCF GAAP real de estados financieros (OCF - CapEx LTM/anual) antes de fd.freeCashflow de Yahoo
  const fcfStmt = toQuote(extractRaw(ref?.freeCashFlow ?? latestA?.freeCashFlow));
  const fcf = fcfStmt
    ?? (ocf != null && capexAbs != null ? ocf - capexAbs : null)
    ?? toQuote(extractRaw(fd.freeCashflow));

  const equity = toQuote(extractRaw(ref?.stockholdersEquity ?? latestA?.stockholdersEquity));
  const totalAssets = toQuote(extractRaw(ref?.totalAssets ?? latestA?.totalAssets));
  const totalLiabilities = toQuote(extractRaw(ref?.totalLiabilities ?? latestA?.totalLiabilities));
  const currentAssets = toQuote(extractRaw(ref?.currentAssets ?? latestA?.currentAssets));
  const currentLiabilities = toQuote(extractRaw(ref?.currentLiabilities ?? latestA?.currentLiabilities));
  const retainedEarnings = toQuote(extractRaw(ref?.retainedEarnings ?? latestA?.retainedEarnings));
  const workingCapital = (currentAssets != null && currentLiabilities != null) ? (currentAssets - currentLiabilities) : null;

  const epsTtm = extractRaw(quote.epsTtm ?? ks.trailingEps) ?? extractRaw(ref?.epsDiluted ?? latestA?.epsDiluted);

  // ---- 1. VALORACIÓN (1–12) ----
  const peTtm = extractRaw(sd.trailingPE) ?? extractRaw(fm.peTTM) ?? (price != null && epsTtm != null && epsTtm > 0 ? price / epsTtm : null);
  const peFwd = extractRaw(sd.forwardPE ?? ks.forwardPE);
  const peg = extractRaw(ks.pegRatio) ?? extractRaw(fm.pegTTM);
  const ps = extractRaw(sd.priceToSalesTrailing12Months) ?? extractRaw(fm.psTTM) ?? safeDiv(marketCap, revenue);
  const pb = extractRaw(ks.priceToBook) ?? extractRaw(fm.pbQuarterly ?? fm.pbAnnual) ?? (equity && equity > 0 ? safeDiv(marketCap, equity) : null);
  const pfcf = (marketCap != null && fcf != null && fcf > 0) ? safeDiv(marketCap, fcf) : null;
  const evEbitda = extractRaw(ks.enterpriseToEbitda) ?? (ebitda && ebitda > 0 ? safeDiv(ev, ebitda) : null);
  const evEbit = (ebit && ebit > 0) ? safeDiv(ev, ebit) : null;
  const evSales = extractRaw(ks.enterpriseToRevenue) ?? (revenue && revenue > 0 ? safeDiv(ev, revenue) : null);
  const earningsYield = (epsTtm != null && price != null && price > 0) ? (epsTtm / price) * 100 : null;

  // ---- 2. RENTABILIDAD Y RETORNOS (13–22) ----
  const pctDiv = (a, b) => { const r = safeDiv(a, b); return r == null ? null : r * 100; };
  const yGross = yahooDecToPct(fd.grossMargins);
  const grossMargin = (yGross != null && !(isFin && yGross === 0)) ? yGross : (finnhubPct(fm.grossMarginTTM) ?? pctDiv(ref?.grossProfit ?? latestA?.grossProfit, revenue));
  const opMargin = yahooDecToPct(fd.operatingMargins) ?? finnhubPct(fm.operatingMarginTTM) ?? (revenue && ebit != null ? (ebit / revenue) * 100 : null);
  const ebitdaMargin = yahooDecToPct(fd.ebitdaMargins) ?? (revenue && ebitda != null ? (ebitda / revenue) * 100 : null);
  const netMargin = yahooDecToPct(fd.profitMargins) ?? finnhubPct(fm.netProfitMarginTTM) ?? (revenue && netIncome != null ? (netIncome / revenue) * 100 : null);
  const fcfMargin = (revenue && fcf != null) ? (fcf / revenue) * 100 : null;
  const roe = yahooDecToPct(fd.returnOnEquity) ?? finnhubPct(fm.roeTTM) ?? (equity && equity > 0 && netIncome != null ? (netIncome / equity) * 100 : null);
  const roa = yahooDecToPct(fd.returnOnAssets) ?? finnhubPct(fm.roaTTM) ?? (totalAssets && totalAssets > 0 && netIncome != null ? (netIncome / totalAssets) * 100 : null);

  // ROIC = NOPAT / Capital Invertido (Deuda Total + Patrimonio - Efectivo)
  let taxRate = 0.21;
  if (latestA?.incomeTax != null && latestA?.netIncome != null) {
    const preTax = latestA.netIncome + Math.abs(latestA.incomeTax);
    if (preTax > 0) {
      const eff = Math.abs(latestA.incomeTax) / preTax;
      if (eff >= 0 && eff <= 0.45) taxRate = eff;
    }
  }
  const investedCapital = (totalDebt != null && equity != null)
    ? (Math.abs(totalDebt) + equity - (totalCash || 0))
    : null;
  const roic = finnhubPct(fm.roiTTM)
    ?? ((ebit != null && investedCapital != null && investedCapital > 0)
      ? ((ebit * (1 - taxRate)) / investedCapital) * 100 : null);

  // ROCE = EBIT / (Activos Totales - Pasivos Corrientes)
  const capEmployed = (totalAssets != null && currentLiabilities != null) ? (totalAssets - currentLiabilities) : null;
  const roce = (ebit != null && capEmployed != null && capEmployed > 0) ? (ebit / capEmployed) * 100 : null;

  // ---- 3. CRECIMIENTO (23–30) ----
  const revYoY = (latestA?.revenue && prevA?.revenue && prevA.revenue > 0)
    ? ((latestA.revenue - prevA.revenue) / prevA.revenue) * 100
    : (yahooDecToPct(fd.revenueGrowth) ?? finnhubPct(fm.revenueGrowthTTMYoy));

  const validRevs = annual.filter((a) => a.revenue != null && a.revenue > 0);
  const revSpan = validRevs.length >= 2 ? Math.min(5, validRevs.length - 1) : 0;
  const revCagr = finnhubPct(fm.revenueGrowth5Y ?? fm.revenueGrowth3Y)
    ?? (revSpan >= 2 ? computeCAGR(validRevs[validRevs.length - 1 - revSpan].revenue, validRevs[validRevs.length - 1].revenue, revSpan) : null);

  const epsYoY = (latestA?.epsDiluted != null && prevA?.epsDiluted != null && prevA.epsDiluted > 0)
    ? ((latestA.epsDiluted - prevA.epsDiluted) / prevA.epsDiluted) * 100
    : (yahooDecToPct(fd.earningsGrowth) ?? finnhubPct(fm.epsGrowthTTMYoy));

  const validEps = annual.filter((a) => a.epsDiluted != null && a.epsDiluted > 0);
  const epsSpan = validEps.length >= 2 ? Math.min(5, validEps.length - 1) : 0;
  const epsCagr = finnhubPct(fm.epsGrowth5Y ?? fm.epsGrowth3Y)
    ?? (epsSpan >= 2 ? computeCAGR(validEps[validEps.length - 1 - epsSpan].epsDiluted, validEps[validEps.length - 1].epsDiluted, epsSpan) : null);

  const ebitdaLatest = latestA?.ebitda ?? (latestA?.operatingIncome != null && latestA?.da != null ? latestA.operatingIncome + Math.abs(latestA.da) : null);
  const ebitdaPrev = prevA?.ebitda ?? (prevA?.operatingIncome != null && prevA?.da != null ? prevA.operatingIncome + Math.abs(prevA.da) : null);
  const ebitdaYoY = (ebitdaLatest != null && ebitdaPrev != null && ebitdaPrev > 0)
    ? ((ebitdaLatest - ebitdaPrev) / ebitdaPrev) * 100
    : finnhubPct(fm.ebitdaCagr5Y);

  const fcfYoY = (latestA?.freeCashFlow != null && prevA?.freeCashFlow != null && prevA.freeCashFlow > 0)
    ? ((latestA.freeCashFlow - prevA.freeCashFlow) / prevA.freeCashFlow) * 100 : null;

  const trendList = summary?.earningsTrend?.trend || [];
  const nextTrend = trendList.find((t) => t.period === '+1y') || trendList.find((t) => t.period === '0y');
  const expectedEpsGrowth = yahooDecToPct(nextTrend?.growth);
  const ruleOf40 = (revYoY != null && fcfMargin != null) ? (revYoY + fcfMargin) : null;

  // ---- 4. SALUD FINANCIERA (31–38) ----
  const currentRatio = extractRaw(fd.currentRatio) ?? extractRaw(fm.currentRatioQuarterly ?? fm.currentRatioAnnual) ?? safeDiv(currentAssets, currentLiabilities);
  const quickRatio = extractRaw(fd.quickRatio) ?? extractRaw(fm.quickRatioQuarterly ?? fm.quickRatioAnnual)
    ?? (currentAssets != null && currentLiabilities ? safeDiv(currentAssets - (latestA?.inventory || 0), currentLiabilities) : null);
  const debtToEquity = normalizeDebtToEquity(fd.debtToEquity, totalDebt, equity);
  const netDebtToEbitda = (netDebt != null && ebitda != null && ebitda > 0) ? safeDiv(netDebt, ebitda) : null;

  let intCov = extractRaw(fm.netInterestCoverageTTM ?? fm.netInterestCoverageAnnual);
  if (intCov == null) {
    const cands = [financials?.ltm, ...annual.slice().reverse()].filter(Boolean);
    for (const r of cands) {
      if (r.operatingIncome != null && r.interestExpense != null && Math.abs(r.interestExpense) > 0) {
        intCov = r.operatingIncome / Math.abs(r.interestExpense);
        break;
      }
    }
  }

  const altman = computeAltmanZ({
    workingCapital, totalAssets, retainedEarnings, ebit,
    marketCap, totalLiabilities, revenue,
    sector: profile.sector, industry: profile.industry
  });
  const piotroski = computePiotroskiF(annual);

  // ---- 5. FLUJO DE CAJA Y CALIDAD (39–43) ----
  const fcfYield = (fcf != null && marketCap != null && marketCap > 0) ? (fcf / marketCap) * 100 : null;
  const cashConversion = (ocf != null && netIncome != null && netIncome > 0) ? (ocf / netIncome) * 100 : null;
  const capexToSales = (capexAbs != null && revenue != null && revenue > 0) ? (capexAbs / revenue) * 100 : null;

  // ---- 6. DIVIDENDOS Y ACCIONISTA (44–47) ----
  const divYield = yahooDecToPct(sd.dividendYield) ?? finnhubPct(fm.dividendYieldIndicatedAnnual) ?? 0;
  const payoutRatio = yahooDecToPct(sd.payoutRatio) ?? finnhubPct(fm.payoutRatioTTM ?? fm.payoutRatioAnnual)
    ?? (latestA?.dividendsPaid != null && latestA?.netIncome > 0 ? (Math.abs(latestA.dividendsPaid) / latestA.netIncome) * 100 : null);
  const divGrowth5y = finnhubPct(fm.dividendGrowthRate5Y);
  const buybackYield = (latestA?.sharesDiluted != null && prevA?.sharesDiluted != null && prevA.sharesDiluted > 0)
    ? ((prevA.sharesDiluted - latestA.sharesDiluted) / prevA.sharesDiluted) * 100
    : (latestA?.buybacks != null && marketCap > 0 ? (Math.abs(latestA.buybacks) / marketCap) * 100 : null);
  const shareholderYield = (divYield != null || buybackYield != null)
    ? (divYield || 0) + (buybackYield || 0) : null;

  // ---- 7. EFICIENCIA, RIESGO Y CONSENSO (48–50) ----
  const ccc = computeCCC(latestA, profile.sector, profile.industry);
  const beta = extractRaw(sd.beta ?? ks.beta) ?? extractRaw(fm.beta);
  const targetMean = extractRaw(analystConsensus?.targetMean ?? fd.targetMeanPrice);
  const targetUpside = (targetMean != null && price != null && price > 0) ? ((targetMean - price) / price) * 100 : null;

  const mcapUsd = marketCap != null ? marketCap * fxToUsd : null;

  // Helpers de semáforo sobrio
  const sigPosHigh = (v, b, g, a) => v == null ? mkSig('neutral', 'N/D') : (v >= b ? mkSig('blue', 'Sobresaliente') : (v >= g ? mkSig('green', 'Sólido') : (v >= a ? mkSig('amber', 'Moderado') : mkSig('red', 'Bajo'))));
  const sigMultLow = (v, g, a) => v == null ? mkSig('neutral', 'N/D') : (v <= 0 ? mkSig('red', 'N/A') : (v <= g ? mkSig('green', 'Razonable') : (v <= a ? mkSig('amber', 'Exigente') : mkSig('red', 'Elevado'))));

  const categories = [
    {
      id: 'valoracion',
      title: 'Valoración',
      range: '1–12',
      metrics: [
        { id: 1, key: 'marketCap', name: 'Capitalización de Mercado', raw: marketCap, type: 'compact', value: formatMetric(marketCap, 'compact', currency), sig: mcapUsd == null ? mkSig('neutral', 'N/D') : (mcapUsd >= 200e9 ? mkSig('blue', 'Mega-cap') : (mcapUsd >= 10e9 ? mkSig('green', 'Large-cap') : (mcapUsd >= 2e9 ? mkSig('amber', 'Mid-cap') : mkSig('red', 'Small-cap')))), tip: 'Valor total del patrimonio en bolsa (Precio × Acciones).' },
        { id: 2, key: 'ev', name: 'Valor de Empresa (EV)', raw: ev, type: 'compact', value: formatMetric(ev, 'compact', currency), sig: ev == null ? mkSig('neutral', 'N/D') : mkSig('blue', 'Escala EV'), tip: 'Market Cap + Deuda Total − Efectivo. Refleja el costo teórico de adquirir la empresa entera.' },
        { id: 3, key: 'peTtm', name: 'PER TTM', raw: peTtm, type: 'multiple', value: peTtm != null && peTtm > 0 ? formatMetric(peTtm, 'multiple') : (epsTtm != null && epsTtm <= 0 ? 'N/A (Pérd.)' : 'N/D'), sig: sigMultLow(peTtm, 25, 38), tip: 'Precio ÷ BPA últimos 12 meses. Años de utilidad que paga el mercado.' },
        { id: 4, key: 'peFwd', name: 'PER Futuro (Forward P/E)', raw: peFwd, type: 'multiple', value: peFwd != null && peFwd > 0 ? formatMetric(peFwd, 'multiple') : 'N/D', sig: sigMultLow(peFwd, 22, 35), tip: 'Precio ÷ BPA estimado para los próximos 12 meses según consenso.' },
        { id: 5, key: 'peg', name: 'Ratio PEG', raw: peg, type: 'score', value: formatMetric(peg, 'score'), sig: peg == null ? mkSig('neutral', 'N/D') : (peg <= 0 || peg > 10 ? mkSig('amber', 'Revisar*') : (peg <= 1 ? mkSig('green', '<1.0') : (peg <= 2 ? mkSig('amber', '1–2') : mkSig('red', '>2.0')))), tip: 'P/E dividido entre la tasa esperada de crecimiento del BPA.' },
        { id: 6, key: 'ps', name: 'Precio / Ventas (P/S)', raw: ps, type: 'multiple', value: formatMetric(ps, 'multiple'), sig: sigMultLow(ps, 4, 10), tip: 'Capitalización ÷ Ingresos TTM. Útil en negocios de alto crecimiento o márgenes en transición.' },
        { id: 7, key: 'pb', name: 'Precio / Valor en Libros (P/B)', raw: pb, type: 'multiple', value: formatMetric(pb, 'multiple'), sig: sigMultLow(pb, 3, 8), tip: 'Precio frente al patrimonio contable por acción (clave en banca y aseguradoras).' },
        { id: 8, key: 'pfcf', name: 'Precio / FCF (P/FCF)', raw: pfcf, type: 'multiple', value: pfcf != null ? formatMetric(pfcf, 'multiple') : (fcf != null && fcf <= 0 ? 'Negativo' : 'N/D'), sig: fcf != null && fcf <= 0 ? mkSig('red', 'FCF ≤ 0') : sigMultLow(pfcf, 25, 40), tip: 'Capitalización ÷ Flujo de Caja Libre. Mide cuánto pagas por cada dólar de caja real.' },
        { id: 9, key: 'evEbitda', name: 'EV / EBITDA', raw: evEbitda, type: 'multiple', value: formatMetric(evEbitda, 'multiple'), sig: sigMultLow(evEbitda, 14, 22), tip: 'Valor empresa frente a flujo operativo bruto (neutro a estructura de deuda).' },
        { id: 10, key: 'evEbit', name: 'EV / EBIT', raw: evEbit, type: 'multiple', value: formatMetric(evEbit, 'multiple'), sig: sigMultLow(evEbit, 18, 28), tip: 'Valor empresa ÷ Utilidad operativa. Incorpora el desgaste de activos (D&A).' },
        { id: 11, key: 'evSales', name: 'EV / Ventas', raw: evSales, type: 'multiple', value: formatMetric(evSales, 'multiple'), sig: sigMultLow(evSales, 4, 10), tip: 'Valor empresa ÷ Ingresos totales. Compara valoración sobre ventas ajustando por deuda.' },
        { id: 12, key: 'earningsYield', name: 'Rendimiento de Ganancias (EY)', raw: earningsYield, type: 'percent', value: formatMetric(earningsYield, 'percent'), sig: sigPosHigh(earningsYield, 7, 4, 2), tip: 'BPA TTM ÷ Precio (inverso del P/E). Permite contrastar contra tasas de bonos del Tesoro.' }
      ]
    },
    {
      id: 'rentabilidad',
      title: 'Rentabilidad y Retornos',
      range: '13–22',
      metrics: [
        { id: 13, key: 'grossMargin', name: 'Margen Bruto', raw: grossMargin, type: 'percent', value: formatMetric(grossMargin, 'percent'), sig: sigPosHigh(grossMargin, 50, 30, 15), tip: 'Utilidad bruta ÷ Ingresos. Refleja ventaja competitiva y poder de fijación de precios.' },
        { id: 14, key: 'opMargin', name: 'Margen Operativo (EBIT)', raw: opMargin, type: 'percent', value: formatMetric(opMargin, 'percent'), sig: sigPosHigh(opMargin, 20, 10, 0), tip: 'Utilidad operativa ÷ Ingresos. Rentabilidad limpia del negocio principal.' },
        { id: 15, key: 'ebitdaMargin', name: 'Margen EBITDA', raw: ebitdaMargin, type: 'percent', value: formatMetric(ebitdaMargin, 'percent'), sig: sigPosHigh(ebitdaMargin, 28, 15, 5), tip: 'EBITDA ÷ Ingresos. Generación operativa antes de depreciación, amortización e impuestos.' },
        { id: 16, key: 'netMargin', name: 'Margen Neto', raw: netMargin, type: 'percent', value: formatMetric(netMargin, 'percent'), sig: sigPosHigh(netMargin, 18, 8, 0), tip: 'Porcentaje de cada dólar vendido que se convierte en utilidad neta final.' },
        { id: 17, key: 'fcfMargin', name: 'Margen FCF', raw: fcfMargin, type: 'percent', value: formatMetric(fcfMargin, 'percent'), sig: sigPosHigh(fcfMargin, 18, 8, 0), tip: 'FCF ÷ Ingresos. Efectivo real disponible por unidad vendida tras cubrir CapEx.' },
        { id: 18, key: 'roe', name: 'ROE (Retorno s/ Patrimonio)', raw: roe, type: 'percent', value: formatMetric(roe, 'percent'), sig: roe == null ? mkSig('neutral', 'N/D') : (roe > 60 ? mkSig('blue', '>60% Revisar*') : sigPosHigh(roe, 18, 10, 0)), tip: 'Utilidad neta ÷ Patrimonio contable. Contrastar con ROA si supera 60%.' },
        { id: 19, key: 'roa', name: 'ROA (Retorno s/ Activos)', raw: roa, type: 'percent', value: formatMetric(roa, 'percent'), sig: sigPosHigh(roa, 12, 6, 2), tip: 'Utilidad neta ÷ Activos totales. Eficiencia real sin distorsión de recompras.' },
        { id: 20, key: 'roic', name: 'ROIC (Retorno s/ Capital Inv.)', raw: roic, type: 'percent', value: formatMetric(roic, 'percent'), sig: sigPosHigh(roic, 15, 9, 4), tip: 'NOPAT ÷ Capital Invertido. Mide creación de valor por encima del costo de capital.' },
        { id: 21, key: 'roce', name: 'ROCE (Retorno s/ Cap. Empleado)', raw: roce, type: 'percent', value: formatMetric(roce, 'percent'), sig: sigPosHigh(roce, 18, 10, 4), tip: 'EBIT ÷ (Activos Totales − Pasivos Corrientes). Eficiencia operativa de largo plazo.' },
        { id: 22, key: 'epsTtm', name: 'BPA Diluido TTM', raw: epsTtm, type: 'currency', value: formatMetric(epsTtm, 'currency', currency), sig: epsTtm == null ? mkSig('neutral', 'N/D') : (epsTtm > 0 ? mkSig('green', 'Positivo') : mkSig('red', 'Pérdidas')), tip: 'Beneficio neto atribuible por cada acción diluida en los últimos 12 meses.' }
      ]
    },
    {
      id: 'crecimiento',
      title: 'Crecimiento',
      range: '23–30',
      metrics: [
        { id: 23, key: 'revYoY', name: 'Ingresos YoY', raw: revYoY, type: 'percent', value: formatMetric(revYoY, 'percent'), sig: sigPosHigh(revYoY, 15, 8, 2), tip: 'Variación interanual de los ingresos totales.' },
        { id: 24, key: 'revCagr', name: 'Ingresos CAGR (3/5A)', raw: revCagr, type: 'percent', value: formatMetric(revCagr, 'percent'), sig: sigPosHigh(revCagr, 15, 8, 3), tip: 'Tasa compuesta anual de crecimiento de ventas en los últimos 3 a 5 años.' },
        { id: 25, key: 'epsYoY', name: 'EPS YoY', raw: epsYoY, type: 'percent', value: formatMetric(epsYoY, 'percent'), sig: sigPosHigh(epsYoY, 20, 10, 0), tip: 'Crecimiento interanual del beneficio por acción diluido.' },
        { id: 26, key: 'epsCagr', name: 'EPS CAGR (3/5A)', raw: epsCagr, type: 'percent', value: formatMetric(epsCagr, 'percent'), sig: sigPosHigh(epsCagr, 18, 10, 0), tip: 'Tasa compuesta anual histórica del beneficio por acción.' },
        { id: 27, key: 'ebitdaYoY', name: 'EBITDA YoY', raw: ebitdaYoY, type: 'percent', value: formatMetric(ebitdaYoY, 'percent'), sig: sigPosHigh(ebitdaYoY, 15, 8, 0), tip: 'Expansión interanual de la generación operativa bruta.' },
        { id: 28, key: 'fcfYoY', name: 'FCF YoY', raw: fcfYoY, type: 'percent', value: formatMetric(fcfYoY, 'percent'), sig: sigPosHigh(fcfYoY, 15, 5, 0), tip: 'Variación interanual del Flujo de Caja Libre.' },
        { id: 29, key: 'expectedEpsGrowth', name: 'Crecimiento Esperado EPS', raw: expectedEpsGrowth, type: 'percent', value: formatMetric(expectedEpsGrowth, 'percent'), sig: sigPosHigh(expectedEpsGrowth, 15, 8, 0), tip: 'Crecimiento proyectado del BPA próximo año según consenso externo.' },
        { id: 30, key: 'ruleOf40', name: 'Regla del 40', raw: ruleOf40, type: 'percent', value: formatMetric(ruleOf40, 'percent'), sig: sigPosHigh(ruleOf40, 45, 40, 25), tip: 'Ingresos YoY % + Margen FCF %. Equilibrio entre crecimiento y rentabilidad (≥40% destacado).' }
      ]
    },
    {
      id: 'salud',
      title: 'Salud Financiera',
      range: '31–38',
      metrics: [
        { id: 31, key: 'currentRatio', name: 'Ratio Corriente', raw: currentRatio, type: 'multiple', value: formatMetric(currentRatio, 'multiple'), sig: isFin ? mkSig('neutral', 'Sector fin.') : (currentRatio == null ? mkSig('neutral', 'N/D') : (currentRatio >= 1.5 ? mkSig('green', 'Holgado') : (currentRatio >= 1.0 ? mkSig('amber', 'Ajustado') : mkSig('red', '<1.0x')))), tip: 'Activos circulantes ÷ Pasivos circulantes. Capacidad de cubrir obligaciones a 12 meses.' },
        { id: 32, key: 'quickRatio', name: 'Prueba Ácida', raw: quickRatio, type: 'multiple', value: formatMetric(quickRatio, 'multiple'), sig: isFin ? mkSig('neutral', 'Sector fin.') : (quickRatio == null ? mkSig('neutral', 'N/D') : (quickRatio >= 1.0 ? mkSig('green', '≥1.0x') : (quickRatio >= 0.7 ? mkSig('amber', '0.7–1x') : mkSig('red', '<0.7x')))), tip: '(Activos circulantes − Inventarios) ÷ Pasivos circulantes. Liquidez inmediata.' },
        { id: 33, key: 'debtToEquity', name: 'Deuda / Patrimonio', raw: debtToEquity, type: 'multiple', value: formatMetric(debtToEquity, 'multiple'), sig: debtToEquity == null ? mkSig('neutral', 'N/D') : (debtToEquity <= 0.5 ? mkSig('green', 'Bajo') : (debtToEquity <= 1.5 ? mkSig('amber', 'Moderado') : mkSig('red', 'Alto'))), tip: 'Deuda Total ÷ Patrimonio contable (expresado en veces x, escala corregida).' },
        { id: 34, key: 'netDebt', name: 'Deuda Neta', raw: netDebt, type: 'compact', value: formatMetric(netDebt, 'compact', currency), sig: netDebt == null ? mkSig('neutral', 'N/D') : (netDebt <= 0 ? mkSig('blue', 'Caja neta') : mkSig('amber', 'Deuda neta')), tip: 'Deuda Total − Efectivo e inversiones CP. Negativa significa más caja que deuda.' },
        { id: 35, key: 'netDebtToEbitda', name: 'Deuda Neta / EBITDA', raw: netDebtToEbitda, type: 'multiple', value: formatMetric(netDebtToEbitda, 'multiple'), sig: netDebtToEbitda == null ? mkSig('neutral', 'N/D') : (netDebtToEbitda <= 1.0 ? mkSig('green', 'Conservador') : (netDebtToEbitda <= 3.0 ? mkSig('amber', 'Manejable') : mkSig('red', '>3.0x'))), tip: 'Años de EBITDA necesarios para pagar toda la deuda neta.' },
        { id: 36, key: 'interestCoverage', name: 'Cobertura de Intereses', raw: intCov, type: 'multiple', value: intCov != null ? formatMetric(intCov, 'multiple') : (netDebt != null && netDebt < 0 ? 'Caja neta' : 'N/D'), sig: intCov == null ? (netDebt != null && netDebt < 0 ? mkSig('green', 'Caja neta') : mkSig('neutral', 'N/D')) : (intCov >= 8 ? mkSig('green', '>8x') : (intCov >= 3 ? mkSig('amber', '3–8x') : mkSig('red', '<3x'))), tip: 'EBIT ÷ |Gasto por intereses|. Margen de seguridad para servir intereses.' },
        { id: 37, key: 'altmanZ', name: 'Altman Z-Score', raw: isFin ? null : altman.value, type: 'score', value: isFin ? 'N/A (Sector financiero)' : formatMetric(altman.value, 'score'), sig: isFin ? mkSig('neutral', 'No aplica') : (altman.value == null ? mkSig('neutral', 'N/D') : (altman.value > 3 ? mkSig('green', '>3.0 Sólido') : (altman.value >= 1.8 ? mkSig('amber', 'Zona gris') : mkSig('red', '<1.8 Alerta')))), tip: isFin ? 'No aplica a bancos, aseguradoras ni servicios financieros.' : 'Modelo multifactorial de solvencia (>3.0 zona segura).' },
        { id: 38, key: 'piotroskiF', name: 'Piotroski F-Score (0–9)', raw: piotroski.score, type: 'score', value: piotroski.score != null ? `${piotroski.score} / ${piotroski.maxTested}` : 'N/D', sig: piotroski.score == null ? mkSig('neutral', 'N/D') : (piotroski.score >= 7 ? mkSig('blue', 'Fuerte (7–9)') : (piotroski.score >= 4 ? mkSig('amber', 'Medio (4–6)') : mkSig('red', 'Débil (0–3)'))), tip: 'Puntuación 0–9 de mejora fundamental interanual (rentabilidad, apalancamiento y eficiencia).' }
      ]
    },
    {
      id: 'flujo',
      title: 'Flujo de Caja y Calidad',
      range: '39–43',
      metrics: [
        { id: 39, key: 'ocf', name: 'Flujo de Caja Operativo (OCF)', raw: ocf, type: 'compact', value: formatMetric(ocf, 'compact', currency), sig: ocf == null ? mkSig('neutral', 'N/D') : (ocf > 0 ? mkSig('green', 'Positivo') : mkSig('red', 'Negativo')), tip: 'Efectivo generado directamente por las operaciones del negocio.' },
        { id: 40, key: 'fcf', name: 'Flujo de Caja Libre (FCF)', raw: fcf, type: 'compact', value: formatMetric(fcf, 'compact', currency), sig: fcf == null ? mkSig('neutral', 'N/D') : (fcf > 0 ? mkSig('green', 'Positivo') : mkSig('red', 'Negativo')), tip: 'OCF − CapEx. Caja real disponible para deuda, dividendos, recompras o reinversión.' },
        { id: 41, key: 'fcfYield', name: 'Rendimiento de FCF (FCF Yield)', raw: fcfYield, type: 'percent', value: formatMetric(fcfYield, 'percent'), sig: sigPosHigh(fcfYield, 6, 3.5, 1), tip: 'FCF ÷ Capitalización de Mercado. Retorno en efectivo libre sobre el precio actual.' },
        { id: 42, key: 'cashConversion', name: 'Conversión de Caja (OCF/Neta)', raw: cashConversion, type: 'percent', value: formatMetric(cashConversion, 'percent'), sig: sigPosHigh(cashConversion, 110, 85, 60), tip: 'Flujo operativo ÷ Utilidad neta. Valida si las ganancias contables se convierten en caja real.' },
        { id: 43, key: 'capexToSales', name: 'CapEx / Ingresos', raw: capexToSales, type: 'percent', value: formatMetric(capexToSales, 'percent'), sig: capexToSales == null ? mkSig('neutral', 'N/D') : (capexToSales <= 6 ? mkSig('green', 'Ligero') : (capexToSales <= 15 ? mkSig('amber', 'Moderado') : mkSig('red', 'Intensivo'))), tip: 'Proporción de ventas reinvertida en activos físicos y maquinaria.' }
      ]
    },
    {
      id: 'dividendos',
      title: 'Dividendos y Accionista',
      range: '44–47',
      metrics: [
        { id: 44, key: 'divYield', name: 'Rentabilidad por Dividendo', raw: divYield, type: 'percent', value: formatMetric(divYield, 'percent'), sig: divYield > 0 ? mkSig('green', 'Paga div.') : mkSig('neutral', 'Sin div.'), tip: 'Dividendo anual por acción ÷ Precio actual.' },
        { id: 45, key: 'payoutRatio', name: 'Payout Ratio', raw: payoutRatio, type: 'percent', value: formatMetric(payoutRatio, 'percent'), sig: payoutRatio == null ? mkSig('neutral', 'N/D') : (payoutRatio <= 60 ? mkSig('green', 'Sostenible') : (payoutRatio <= 85 ? mkSig('amber', 'Alto') : mkSig('red', '>85%'))), tip: 'Porcentaje de las ganancias distribuido en dividendos.' },
        { id: 46, key: 'divGrowth5y', name: 'Crecimiento Dividendo (5A)', raw: divGrowth5y, type: 'percent', value: formatMetric(divGrowth5y, 'percent'), sig: sigPosHigh(divGrowth5y, 10, 5, 0), tip: 'Tasa anual compuesta de crecimiento del dividendo en los últimos 5 años.' },
        { id: 47, key: 'shareholderYield', name: 'Rendimiento al Accionista', raw: shareholderYield, type: 'percent', value: formatMetric(shareholderYield, 'percent'), sig: sigPosHigh(shareholderYield, 5, 2, 0), tip: 'Dividendo % + reducción neta de acciones por recompras (o dilución si es negativo).' }
      ]
    },
    {
      id: 'eficiencia',
      title: 'Eficiencia, Riesgo y Consenso',
      range: '48–50',
      metrics: [
        { id: 48, key: 'ccc', name: 'Ciclo de Conversión de Efectivo (CCC)', raw: isFin ? null : ccc.value, type: 'days', value: isFin ? 'N/A (Sector financiero)' : formatMetric(ccc.value, 'days'), sig: isFin ? mkSig('neutral', 'No aplica') : (ccc.value == null ? mkSig('neutral', 'N/D') : (ccc.value <= 20 ? mkSig('blue', 'Eficiente') : (ccc.value <= 65 ? mkSig('green', 'Saludable') : mkSig('amber', 'Largo')))), tip: isFin ? 'No aplica a bancos, aseguradoras ni servicios financieros.' : 'DIO + DSO − DPO. Días que tarda el capital de trabajo en regresar como efectivo.' },
        { id: 49, key: 'beta', name: 'Beta (5A)', raw: beta, type: 'score', value: formatMetric(beta, 'score'), sig: beta == null ? mkSig('neutral', 'N/D') : (beta < 1 ? mkSig('green', 'Defensiva') : (beta <= 1.5 ? mkSig('amber', 'Moderada') : mkSig('red', 'Volátil'))), tip: 'Sensibilidad histórica del precio frente al mercado (mide volatilidad, no solvencia).' },
        { id: 50, key: 'targetConsensus', name: 'Precio Objetivo Consenso y Upside', raw: targetMean, type: 'currency', value: targetMean != null ? `${formatMetric(targetMean, 'currency', currency)} (${targetUpside >= 0 ? '+' : ''}${targetUpside.toFixed(1)}%)` : 'N/D', sig: targetUpside == null ? mkSig('neutral', 'Sin cobertura') : (targetUpside >= 15 ? mkSig('green', `+${targetUpside.toFixed(1)}%`) : (targetUpside >= -5 ? mkSig('amber', `${targetUpside >= 0 ? '+' : ''}${targetUpside.toFixed(1)}%`) : mkSig('red', `${targetUpside.toFixed(1)}%`))), tip: 'Promedio de precios objetivo publicados por analistas externos (dato informativo, no recomendación).' }
      ]
    }
  ];

  // Mapa plano de valores normalizados clave para otros módulos (DCF, Rivales, 13F señales)
  const flat = {};
  categories.forEach((cat) => cat.metrics.forEach((m) => { flat[m.key] = m.raw; }));
  // Costo de Capital CAPM estilo Simply Wall St: Beta acotada [0.8, 2.0], Rf bono 10A (3.8% USD / 8.5% MXN), ERP 4.3%
  const swsBeta = beta != null && Number.isFinite(beta) ? Math.max(0.8, Math.min(2.0, beta)) : 1.0;
  const isMxn = currency === 'MXN';
  const rf = isMxn ? 8.5 : 3.8;
  const erp = isMxn ? 4.5 : 4.3;
  flat.swsBeta = Number(swsBeta.toFixed(2));
  flat.swsRf = rf;
  flat.swsErp = erp;
  flat.waccDefault = Number((rf + swsBeta * erp).toFixed(2));
  flat.dcfTermG = isMxn ? 4.5 : 3.5;

  // Crecimiento consenso inicial Año 1 (mezcla 50/50 ingresos + BPA +1y acotado [2%, 18%], estilo Simply Wall St)
  const gRevFwd = yahooDecToPct(nextTrend?.revenueEstimate?.growth);
  const gEpsFwd = expectedEpsGrowth;
  let gBlend = null;
  if (gRevFwd != null && gEpsFwd != null) {
    const epsBounded = Math.max(gRevFwd - 15, Math.min(gRevFwd + 15, gEpsFwd));
    gBlend = 0.5 * gRevFwd + 0.5 * epsBounded;
  } else {
    gBlend = gRevFwd ?? gEpsFwd ?? revCagr ?? 8;
  }
  flat.dcfGrowth1 = Number(Math.max(2, Math.min(18, gBlend)).toFixed(1));
  // Detección adaptativa de ciclo intensivo de CapEx (ej. IA / centros de datos en AMZN, GOOGL, META, MSFT, TSM):
  // Si el negocio operativo es altamente rentable (NOPAT > 0, OCF > 75% NOPAT) pero el CapEx de expansión (>1.3x D&A)
  // deprime temporalmente el FCF GAAP debajo de 65% de NOPAT, estimamos Owner Earnings (OCF - CapEx Mant., tope 85% NOPAT).
  const nopat = (ebit != null && ebit > 0) ? (ebit * (1 - taxRate)) : (netIncome != null && netIncome > 0 ? netIncome : null);
  const daAbs = da != null ? Math.abs(da) : null;
  const capexToDa = (capexAbs != null && daAbs != null && daAbs > 0) ? (capexAbs / daAbs) : null;
  const isCapexCycle = Boolean(
    !isFin &&
    nopat != null && nopat > 0 &&
    ocf != null && ocf > nopat * 0.75 &&
    (fcf == null || fcf <= 0 || fcf < nopat * 0.65) &&
    (capexToDa == null || capexToDa > 1.30)
  );
  const maintCapex = (daAbs != null && daAbs > 0)
    ? Math.max(daAbs, (capexAbs || 0) * 0.45)
    : ((capexAbs || 0) * 0.50);
  const ownerEarnings = (ocf != null && ocf > maintCapex) ? (ocf - maintCapex) : null;
  const dcfFcfBase = (isCapexCycle && ownerEarnings != null)
    ? Math.max(fcf != null && fcf > 0 ? fcf : 0, Math.min(ownerEarnings, nopat * 0.85))
    : fcf;

  flat.dcfFcfBase = dcfFcfBase;
  flat.dcfIsCapexCycle = isCapexCycle;
  flat.dcfCapexToDa = capexToDa != null ? Number(capexToDa.toFixed(2)) : null;
  flat.nopat = nopat;
  flat.capexAbs = capexAbs;
  flat.daAbs = daAbs;
  flat.finCurrency = finCurrency || currency;
  flat.finToQuoteFx = Number(fx.toFixed(6));
  flat.isFinancial = isFin;
  flat.piotroskiDetail = piotroski;
  flat.cccDetail = ccc;

  return { categories, flat, totalCount: categories.reduce((s, c) => s + c.metrics.length, 0) };
}
