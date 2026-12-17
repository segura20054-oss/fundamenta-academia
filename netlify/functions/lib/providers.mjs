/* ==========================================================================
   FUNDAMENTA 2.0 · Proveedores Gratuitos de Mercado (EE. UU. + BMV México)
   Fuentes:
     1) Yahoo Finance v8 chart + fundamentals-timeseries + v10 quoteSummary
     2) SEC EDGAR XBRL (10-K / 10-Q oficiales para empresas EE. UU.)
     3) Finnhub API Free (FINNHUB_API_KEY opcional/recomendada)
     4) Financial Modeling Prep Free (FMP_API_KEY opcional/recomendada: segmentos)
   ========================================================================== */

import {
  SP500_FULL,
  NASDAQ100_FULL,
  BMV_FULL,
  WORLD_INDICES_FULL,
  WORLD_ADRS_FULL
} from './universes.mjs';

const UA_BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export const CURATED_TICKERS = [
  // EE. UU. líderes
  { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc. (Class A)', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'META', name: 'Meta Platforms, Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'MU', name: 'Micron Technology, Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'PANW', name: 'Palo Alto Networks, Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'TSM', name: 'Taiwan Semiconductor (ADR)', exchange: 'NYSE', market: 'EE. UU.' },
  { symbol: 'NU', name: 'Nu Holdings Ltd.', exchange: 'NYSE', market: 'EE. UU.' },
  { symbol: 'PLTR', name: 'Palantir Technologies Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'WDC', name: 'Western Digital Corporation', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'TSLA', name: 'Tesla, Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  { symbol: 'KO', name: 'The Coca-Cola Company', exchange: 'NYSE', market: 'EE. UU.' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', exchange: 'NYSE', market: 'EE. UU.' },
  { symbol: 'OSCR', name: 'Oscar Health, Inc.', exchange: 'NYSE', market: 'EE. UU.' },
  { symbol: 'MELI', name: 'MercadoLibre, Inc.', exchange: 'NASDAQ', market: 'EE. UU.' },
  // BMV México (.MX)
  { symbol: 'WALMEX.MX', name: 'Wal-Mart de México, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'AMXB.MX', name: 'América Móvil, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'GMEXICOB.MX', name: 'Grupo México, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'GFNORTEO.MX', name: 'Grupo Financiero Banorte', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'FEMSAUBD.MX', name: 'Fomento Económico Mexicano (FEMSA)', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'BIMBOA.MX', name: 'Grupo Bimbo, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'CEMEXCPO.MX', name: 'CEMEX, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'AC.MX', name: 'Arca Continental, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'KOFUBL.MX', name: 'Coca-Cola FEMSA, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'ASURB.MX', name: 'Grupo Aeroportuario del Sureste (ASUR)', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'GAPB.MX', name: 'Grupo Aeroportuario del Pacífico (GAP)', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'OMAB.MX', name: 'Grupo Aeroportuario Centro Norte (OMA)', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'GRUMAB.MX', name: 'Gruma, S.A.B. de C.V.', exchange: 'BMV', market: 'BMV México' },
  { symbol: 'KIMBERA.MX', name: 'Kimberly-Clark de México', exchange: 'BMV', market: 'BMV México' }
];

export const CURATED_PEERS = {
  AAPL: ['MSFT', 'GOOGL', 'AMZN', 'META'],
  MSFT: ['AAPL', 'GOOGL', 'AMZN', 'ORCL'],
  NVDA: ['AMD', 'AVGO', 'TSM', 'MU'],
  GOOGL: ['META', 'MSFT', 'AMZN', 'AAPL'],
  GOOG: ['META', 'MSFT', 'AMZN', 'AAPL'],
  AMZN: ['MSFT', 'GOOGL', 'WMT', 'MELI'],
  META: ['GOOGL', 'MSFT', 'SNAP', 'PINS'],
  MU: ['WDC', 'STX', 'NVDA', 'AMD'],
  PANW: ['CRWD', 'FTNT', 'ZS', 'NET'],
  TSM: ['NVDA', 'ASML', 'INTC', 'AVGO'],
  NU: ['SOFI', 'MELI', 'JPM', 'ITUB'],
  PLTR: ['SNOW', 'DDOG', 'CRWD', 'MSFT'],
  WDC: ['STX', 'MU', 'NVDA', 'NTAP'],
  'WALMEX.MX': ['CHDRAUIB.MX', 'LACOMERUBC.MX', 'SORIANAB.MX', 'WMT'],
  'AMXB.MX': ['T', 'VZ', 'TMUS', 'FEMSAUBD.MX'],
  'GMEXICOB.MX': ['SCCO', 'FCX', 'PE&OLES.MX', 'BHP'],
  'GFNORTEO.MX': ['GFINBURO.MX', 'BBAJIOO.MX', 'REGIONALA.MX', 'NU'],
  'FEMSAUBD.MX': ['KOFUBL.MX', 'AC.MX', 'WALMEX.MX', 'KO'],
  'BIMBOA.MX': ['GRUMAB.MX', 'MDLZ', 'PEP', 'KIMBERA.MX'],
  'CEMEXCPO.MX': ['GCC.MX', 'VMC', 'MLM', 'CRH'],
  'ASURB.MX': ['GAPB.MX', 'OMAB.MX', 'VOLARA.MX'],
  'GAPB.MX': ['ASURB.MX', 'OMAB.MX', 'VOLARA.MX'],
  'OMAB.MX': ['ASURB.MX', 'GAPB.MX', 'VOLARA.MX']
};

export function getEnv(key) {
  if (typeof globalThis.Netlify !== 'undefined' && globalThis.Netlify?.env?.get) {
    return globalThis.Netlify.env.get(key) || '';
  }
  return (typeof process !== 'undefined' && process.env && process.env[key]) || '';
}

export function sanitizeTicker(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9.\-^&]/g, '')
    .slice(0, 18);
}

async function fetchJSON(url, { headers = {}, timeoutMs = 9000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA_BROWSER, Accept: 'application/json', ...headers },
      signal: ctrl.signal
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: null, error: err?.message };
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- YAHOO CRUMB (CACHE EN MEMORIA) ---------------- */
let yahooAuthCache = { cookie: '', crumb: '', ts: 0 };

async function getYahooAuth() {
  const now = Date.now();
  if (yahooAuthCache.crumb && now - yahooAuthCache.ts < 25 * 60 * 1000) {
    return yahooAuthCache;
  }
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    const r1 = await fetch('https://fc.yahoo.com/', {
      headers: { 'User-Agent': UA_BROWSER },
      redirect: 'manual',
      signal: ctrl.signal
    });
    clearTimeout(t);
    const setCookies = typeof r1.headers.getSetCookie === 'function'
      ? r1.headers.getSetCookie()
      : (r1.headers.get('set-cookie') ? [r1.headers.get('set-cookie')] : []);
    const cookie = setCookies.map((c) => c.split(';')[0]).filter(Boolean).join('; ');
    if (!cookie) return { cookie: '', crumb: '' };

    const ctrl2 = new AbortController();
    const t2 = setTimeout(() => ctrl2.abort(), 5000);
    const r2 = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', {
      headers: { 'User-Agent': UA_BROWSER, Cookie: cookie },
      signal: ctrl2.signal
    });
    clearTimeout(t2);
    if (!r2.ok) return { cookie: '', crumb: '' };
    const crumb = (await r2.text()).trim();
    if (crumb && !crumb.startsWith('{')) {
      yahooAuthCache = { cookie, crumb, ts: now };
      return yahooAuthCache;
    }
  } catch {
    // Fallback silencioso a endpoints sin crumb
  }
  return { cookie: '', crumb: '' };
}

/* ---------------- BATCH QUOTES ULTRA-RÁPIDAS (YAHOO v7 · HASTA 600 SÍMBOLOS) ---------------- */
export async function fetchYahooBatchQuotes(symbols) {
  if (!symbols || !symbols.length) return [];
  const auth = await getYahooAuth();
  if (!auth.crumb) return [];
  const chunks = [];
  for (let i = 0; i < symbols.length; i += 180) {
    chunks.push(symbols.slice(i, i + 180));
  }
  const results = await Promise.all(chunks.map(async (ch) => {
    const url = `https://query2.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(ch.join(','))}&crumb=${encodeURIComponent(auth.crumb)}`;
    const resp = await fetchJSON(url, { headers: { Cookie: auth.cookie }, timeoutMs: 8500 });
    return Array.isArray(resp.data?.quoteResponse?.result) ? resp.data.quoteResponse.result : [];
  }));
  return results.flat();
}

/* ---------------- DIRECTORIO SEC COMPLETO (~10,400+ EMISORAS EE. UU.) ---------------- */
let secFullListCache = null;
let secFullListTs = 0;

export async function getSecFullDirectory() {
  const now = Date.now();
  if (secFullListCache && now - secFullListTs < 12 * 3600 * 1000) {
    return secFullListCache;
  }
  const ua = getEnv('SEC_USER_AGENT') || 'FundamentaTerminal/2.0 (contacto@fundamenta.app)';
  const resp = await fetchJSON('https://www.sec.gov/files/company_tickers.json', {
    headers: { 'User-Agent': ua },
    timeoutMs: 7500
  });
  if (resp.ok && resp.data) {
    const list = [];
    secTickersMap = {};
    for (const item of Object.values(resp.data)) {
      if (!item?.ticker) continue;
      const sym = String(item.ticker).toUpperCase();
      const cik = String(item.cik_str).padStart(10, '0');
      secTickersMap[sym] = cik;
      list.push({
        symbol: sym.replace(/\./g, '-'),
        name: item.title || sym,
        exchange: 'US',
        market: 'EE. UU.'
      });
    }
    secTickersTs = now;
    secFullListCache = list;
    secFullListTs = now;
    return list;
  }
  return [];
}

/* ---------------- BUSCADOR UNIVERSAL (+10,500 ACCIONES EE. UU. + BMV + GLOBAL) ---------------- */
const MASTER_STATIC = (() => {
  const seen = new Set();
  const list = [];
  const add = (arr, market, exchange) => {
    for (const x of arr) {
      if (!x?.s || seen.has(x.s)) continue;
      seen.add(x.s);
      list.push({ symbol: x.s, name: x.n, sector: x.g, exchange, market });
    }
  };
  add(BMV_FULL, 'BMV México', 'BMV');
  add(SP500_FULL, 'EE. UU.', 'S&P 500');
  add(NASDAQ100_FULL, 'EE. UU.', 'Nasdaq 100');
  add(WORLD_ADRS_FULL, 'ADR Global', 'NYSE/NASDAQ');
  add(WORLD_INDICES_FULL, 'Índice Mundial', 'Índice');
  return list;
})();

export async function searchTickers(query) {
  const q = String(query || '').trim();
  if (!q) {
    // Muestra mix equilibrado de líderes EE. UU. y BMV + conteo total del universo
    const topUs = SP500_FULL.slice().sort((a, b) => (b.w || 0) - (a.w || 0)).slice(0, 10)
      .map((x) => ({ symbol: x.s, name: x.n, sector: x.g, exchange: 'EE. UU.', market: 'EE. UU.' }));
    const topBmv = BMV_FULL.slice().sort((a, b) => (b.w || 0) - (a.w || 0)).slice(0, 10)
      .map((x) => ({ symbol: x.s, name: x.n, sector: x.g, exchange: 'BMV', market: 'BMV México' }));
    return {
      results: [...topUs.slice(0, 6), ...topBmv.slice(0, 6), ...topUs.slice(6, 10), ...topBmv.slice(6, 10)],
      universeCounts: { usSec: 10400, sp500: SP500_FULL.length, nasdaq100: NASDAQ100_FULL.length, bmv: BMV_FULL.length },
      source: 'directory'
    };
  }

  const qUp = q.toUpperCase();
  const qLow = q.toLowerCase();
  const seen = new Set();
  const merged = [];
  const pushUnique = (item) => {
    if (!item || !item.symbol || seen.has(item.symbol)) return;
    seen.add(item.symbol);
    merged.push(item);
  };

  // 1) Coincidencia exacta o por prefijo en catálogo verificado (SP500 + NDX100 + 107 BMV + Mundo)
  const exactStatic = MASTER_STATIC.filter((c) => c.symbol === qUp || c.symbol === qUp + '.MX');
  const prefixStatic = MASTER_STATIC.filter((c) => c.symbol.startsWith(qUp) || c.name.toLowerCase().includes(qLow));
  exactStatic.forEach(pushUnique);
  prefixStatic.slice(0, 12).forEach(pushUnique);

  // 2) En paralelo: Yahoo Global Search + Directorio completo SEC (~10,400 empresas EE. UU.)
  const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=20&newsCount=0&enableFuzzyQuery=true`;
  const [resp, secList] = await Promise.all([
    fetchJSON(url, { timeoutMs: 5000 }),
    getSecFullDirectory()
  ]);

  if (resp.ok && Array.isArray(resp.data?.quotes)) {
    for (const qt of resp.data.quotes) {
      if (!qt.symbol) continue;
      if (qt.quoteType && !['EQUITY', 'ETF', 'INDEX'].includes(qt.quoteType)) continue;
      const isBmv = qt.symbol.endsWith('.MX') || qt.exchange === 'MEX';
      const isUs = ['NMS', 'NYQ', 'NGM', 'NCM', 'ASE', 'PCX', 'BTS', 'NAS', 'NYSE'].includes(qt.exchange);
      pushUnique({
        symbol: qt.symbol,
        name: qt.longname || qt.shortname || qt.symbol,
        exchange: isBmv ? 'BMV' : (qt.exchDisp || qt.exchange || 'Global'),
        market: isBmv ? 'BMV México' : (isUs ? 'EE. UU.' : (qt.quoteType === 'INDEX' ? 'Índice' : 'Global')),
        type: qt.quoteType || 'EQUITY'
      });
    }
  }

  // 3) Completar con las ~10,400 emisoras de SEC EDGAR para cubrir mid/small/micro-caps de EE. UU.
  if (secList.length && merged.length < 24) {
    for (const s of secList) {
      if (s.symbol === qUp || s.symbol.startsWith(qUp) || s.name.toLowerCase().includes(qLow)) {
        pushUnique(s);
        if (merged.length >= 24) break;
      }
    }
  }

  return { results: merged.slice(0, 24), source: 'universal' };
}

/* ---------------- HISTORIAL OHLCV + COTIZACIÓN (YAHOO v8) ---------------- */
export async function fetchYahooChart(symbol, range = '1y') {
  const validRanges = {
    '1d': { range: '1d', interval: '5m' },
    '5d': { range: '5d', interval: '30m' },
    '1mo': { range: '1mo', interval: '1d' },
    '3mo': { range: '3mo', interval: '1d' },
    '6mo': { range: '6mo', interval: '1d' },
    'ytd': { range: 'ytd', interval: '1d' },
    '1y': { range: '1y', interval: '1d' },
    '2y': { range: '2y', interval: '1d' },
    '3y': { range: '3y', interval: '1wk' },
    '5y': { range: '5y', interval: '1wk' },
    'max': { range: 'max', interval: '1mo' }
  };
  const cfg = validRanges[String(range).toLowerCase()] || validRanges['1y'];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${cfg.range}&interval=${cfg.interval}&events=div,splits`;
  const resp = await fetchJSON(url, { timeoutMs: 8500 });
  const result = resp.data?.chart?.result?.[0];
  if (!resp.ok || !result) return null;

  const meta = result.meta || {};
  const ts = result.timestamp || [];
  const q = result.indicators?.quote?.[0] || {};
  const points = [];
  for (let i = 0; i < ts.length; i++) {
    const close = q.close?.[i];
    if (close == null || !Number.isFinite(close)) continue;
    points.push({
      t: ts[i] * 1000,
      date: new Date(ts[i] * 1000).toISOString().slice(0, 10),
      open: q.open?.[i] != null ? Number(q.open[i].toFixed(4)) : Number(close.toFixed(4)),
      high: q.high?.[i] != null ? Number(q.high[i].toFixed(4)) : Number(close.toFixed(4)),
      low: q.low?.[i] != null ? Number(q.low[i].toFixed(4)) : Number(close.toFixed(4)),
      close: Number(close.toFixed(4)),
      volume: q.volume?.[i] ?? 0
    });
  }

  const divEvents = result.events?.dividends ? Object.values(result.events.dividends).map((d) => ({
    date: new Date(d.date * 1000).toISOString().slice(0, 10),
    amount: d.amount
  })) : [];

  const price = meta.regularMarketPrice ?? (points.length ? points[points.length - 1].close : null);
  const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? null;
  const change = (price != null && prevClose != null) ? price - prevClose : null;
  const changePct = (change != null && prevClose) ? (change / prevClose) * 100 : null;

  return {
    symbol: meta.symbol || symbol,
    currency: meta.currency || (symbol.endsWith('.MX') ? 'MXN' : 'USD'),
    exchange: meta.fullExchangeName || meta.exchangeName || (symbol.endsWith('.MX') ? 'BMV' : 'US'),
    shortName: meta.shortName || meta.longName || symbol,
    longName: meta.longName || meta.shortName || symbol,
    price,
    prevClose,
    change,
    changePct,
    dayHigh: meta.regularMarketDayHigh ?? null,
    dayLow: meta.regularMarketDayLow ?? null,
    volume: meta.regularMarketVolume ?? null,
    high52: meta.fiftyTwoWeekHigh ?? null,
    low52: meta.fiftyTwoWeekLow ?? null,
    marketTime: meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : new Date().toISOString(),
    range: cfg.range,
    interval: cfg.interval,
    points,
    dividends: divEvents
  };
}

/* ---------------- YAHOO QUOTE SUMMARY (CON CRUMB) ---------------- */
export async function fetchYahooSummary(symbol) {
  const auth = await getYahooAuth();
  if (!auth.crumb) return null;
  const modules = [
    'price',
    'summaryDetail',
    'defaultKeyStatistics',
    'financialData',
    'assetProfile',
    'earningsHistory',
    'earningsTrend',
    'recommendationTrend',
    'calendarEvents'
  ].join(',');
  const url = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=${modules}&crumb=${encodeURIComponent(auth.crumb)}`;
  const resp = await fetchJSON(url, { headers: { Cookie: auth.cookie }, timeoutMs: 8500 });
  return resp.ok ? (resp.data?.quoteSummary?.result?.[0] || null) : null;
}

/* ---------------- YAHOO FUNDAMENTALS TIMESERIES (SIN CRUMB · EE. UU. + BMV) ---------------- */
export async function fetchYahooTimeseries(symbol) {
  const annualTypes = [
    'annualTotalRevenue', 'annualOperatingRevenue', 'annualCostOfRevenue', 'annualGrossProfit',
    'annualOperatingExpense', 'annualResearchAndDevelopment', 'annualSellingGeneralAndAdministration',
    'annualOperatingIncome', 'annualEBITDA', 'annualInterestExpense', 'annualTaxProvision', 'annualNetIncome',
    'annualDilutedEPS', 'annualDilutedAverageShares',
    'annualCashAndCashEquivalents', 'annualCashCashEquivalentsAndShortTermInvestments',
    'annualAccountsReceivable', 'annualInventory', 'annualAccountsPayable',
    'annualCurrentAssets', 'annualTotalAssets', 'annualCurrentLiabilities',
    'annualTotalLiabilitiesNetMinorityInterest', 'annualTotalDebt', 'annualLongTermDebt', 'annualRetainedEarnings',
    'annualStockholdersEquity',
    'annualOperatingCashFlow', 'annualCapitalExpenditure', 'annualFreeCashFlow',
    'annualDepreciationAndAmortization', 'annualRepurchaseOfCapitalStock', 'annualCashDividendsPaid'
  ];
  const quarterlyTypes = [
    'quarterlyTotalRevenue', 'quarterlyOperatingRevenue', 'quarterlyCostOfRevenue', 'quarterlyGrossProfit',
    'quarterlyOperatingExpense', 'quarterlyResearchAndDevelopment', 'quarterlySellingGeneralAndAdministration',
    'quarterlyOperatingIncome', 'quarterlyEBITDA', 'quarterlyInterestExpense', 'quarterlyTaxProvision', 'quarterlyNetIncome',
    'quarterlyDilutedEPS', 'quarterlyDilutedAverageShares',
    'quarterlyCashAndCashEquivalents', 'quarterlyCashCashEquivalentsAndShortTermInvestments',
    'quarterlyAccountsReceivable', 'quarterlyInventory', 'quarterlyAccountsPayable',
    'quarterlyCurrentAssets', 'quarterlyTotalAssets', 'quarterlyCurrentLiabilities',
    'quarterlyTotalLiabilitiesNetMinorityInterest', 'quarterlyTotalDebt', 'quarterlyLongTermDebt', 'quarterlyRetainedEarnings',
    'quarterlyStockholdersEquity',
    'quarterlyOperatingCashFlow', 'quarterlyCapitalExpenditure', 'quarterlyFreeCashFlow',
    'quarterlyDepreciationAndAmortization', 'quarterlyRepurchaseOfCapitalStock', 'quarterlyCashDividendsPaid'
  ];

  const period1 = Math.floor(Date.UTC(2016, 0, 1) / 1000);
  const period2 = Math.floor(Date.now() / 1000) + 86400;

  async function pull(types, prefix) {
    const url = `https://query1.finance.yahoo.com/ws/fundamentals-timeseries/v1/finance/timeseries/${encodeURIComponent(symbol)}?type=${types.join(',')}&period1=${period1}&period2=${period2}`;
    const resp = await fetchJSON(url, { timeoutMs: 9000 });
    if (!resp.ok || !Array.isArray(resp.data?.timeseries?.result)) return [];

    const byDate = {};
    const fieldMap = {
      TotalRevenue: 'revenue',
      OperatingRevenue: 'operatingRevenue',
      CostOfRevenue: 'costOfRevenue',
      GrossProfit: 'grossProfit',
      OperatingExpense: 'operatingExpenses',
      ResearchAndDevelopment: 'rd',
      SellingGeneralAndAdministration: 'sga',
      OperatingIncome: 'operatingIncome',
      EBITDA: 'ebitda',
      InterestExpense: 'interestExpense',
      TaxProvision: 'incomeTax',
      NetIncome: 'netIncome',
      DilutedEPS: 'epsDiluted',
      DilutedAverageShares: 'sharesDiluted',
      CashAndCashEquivalents: 'cash',
      CashCashEquivalentsAndShortTermInvestments: 'cashAndSt',
      AccountsReceivable: 'accountsReceivable',
      Inventory: 'inventory',
      AccountsPayable: 'accountsPayable',
      CurrentAssets: 'currentAssets',
      TotalAssets: 'totalAssets',
      CurrentLiabilities: 'currentLiabilities',
      TotalLiabilitiesNetMinorityInterest: 'totalLiabilities',
      TotalDebt: 'totalDebt',
      LongTermDebt: 'longTermDebt',
      RetainedEarnings: 'retainedEarnings',
      StockholdersEquity: 'stockholdersEquity',
      OperatingCashFlow: 'operatingCashFlow',
      CapitalExpenditure: 'capex',
      FreeCashFlow: 'freeCashFlow',
      DepreciationAndAmortization: 'da',
      RepurchaseOfCapitalStock: 'buybacks',
      CashDividendsPaid: 'dividendsPaid'
    };

    for (const block of resp.data.timeseries.result) {
      const typeKey = block.meta?.type?.[0];
      if (!typeKey || !typeKey.startsWith(prefix)) continue;
      const shortName = typeKey.slice(prefix.length);
      const mapped = fieldMap[shortName];
      if (!mapped) continue;
      const list = block[typeKey];
      if (!Array.isArray(list)) continue;
      for (const item of list) {
        if (!item?.asOfDate || item?.reportedValue?.raw == null) continue;
        const d = item.asOfDate;
        if (!byDate[d]) byDate[d] = { period: d, source: 'Yahoo Finance' };
        byDate[d][mapped] = Number(item.reportedValue.raw);
      }
    }

    return Object.values(byDate)
      .sort((a, b) => a.period.localeCompare(b.period))
      .map(enrichFinancialRow);
  }

  const [annual, quarterly] = await Promise.all([
    pull(annualTypes, 'annual'),
    pull(quarterlyTypes, 'quarterly')
  ]);
  return { annual, quarterly };
}

export function enrichFinancialRow(r) {
  const row = { ...r };
  if (row.revenue == null && row.operatingRevenue != null) {
    row.revenue = row.operatingRevenue;
  }
  if (row.revenue == null && row.grossProfit != null && row.costOfRevenue != null) {
    row.revenue = row.grossProfit + Math.abs(row.costOfRevenue);
  }
  if (row.grossProfit == null && row.revenue != null && row.costOfRevenue != null) {
    row.grossProfit = row.revenue - Math.abs(row.costOfRevenue);
  }
  if (row.freeCashFlow == null && row.operatingCashFlow != null && row.capex != null) {
    row.freeCashFlow = row.operatingCashFlow - Math.abs(row.capex);
  }
  const cashBase = row.cashAndSt != null ? row.cashAndSt : row.cash;
  if (cashBase != null && row.totalDebt != null) {
    row.netCash = cashBase - Math.abs(row.totalDebt);
  }
  row.grossMargin = (row.revenue && row.grossProfit != null) ? (row.grossProfit / row.revenue) * 100 : null;
  row.ebitMargin = (row.revenue && row.operatingIncome != null) ? (row.operatingIncome / row.revenue) * 100 : null;
  row.netMargin = (row.revenue && row.netIncome != null) ? (row.netIncome / row.revenue) * 100 : null;
  row.fcfMargin = (row.revenue && row.freeCashFlow != null) ? (row.freeCashFlow / row.revenue) * 100 : null;
  row.roe = (row.stockholdersEquity && row.stockholdersEquity > 0 && row.netIncome != null)
    ? (row.netIncome / row.stockholdersEquity) * 100 : null;
  row.roa = (row.totalAssets && row.totalAssets > 0 && row.netIncome != null)
    ? (row.netIncome / row.totalAssets) * 100 : null;
  row.debtToCapital = (row.totalDebt != null && row.stockholdersEquity != null && (Math.abs(row.totalDebt) + row.stockholdersEquity) > 0)
    ? (Math.abs(row.totalDebt) / (Math.abs(row.totalDebt) + row.stockholdersEquity)) * 100 : null;
  return row;
}

/* ---------------- SEC EDGAR XBRL (PRIMARIA OFICIAL EE. UU.) ---------------- */
let secTickersMap = null;
let secTickersTs = 0;

async function getSecCik(symbol) {
  if (symbol.includes('.')) return null; // Solo emisoras EE. UU. / ADRs SEC
  const ua = getEnv('SEC_USER_AGENT') || 'FundamentaAcademia/2.0 (contacto@fundamenta.edu)';
  const now = Date.now();
  if (!secTickersMap || now - secTickersTs > 12 * 3600 * 1000) {
    const resp = await fetchJSON('https://www.sec.gov/files/company_tickers.json', {
      headers: { 'User-Agent': ua },
      timeoutMs: 7000
    });
    if (resp.ok && resp.data) {
      secTickersMap = {};
      for (const item of Object.values(resp.data)) {
        if (item?.ticker && item?.cik_str != null) {
          secTickersMap[String(item.ticker).toUpperCase()] = String(item.cik_str).padStart(10, '0');
        }
      }
      secTickersTs = now;
    }
  }
  return secTickersMap ? (secTickersMap[symbol.replace('-', '.')] || secTickersMap[symbol] || null) : null;
}

export async function fetchSecEdgarFinancials(symbol) {
  const cik = await getSecCik(symbol);
  if (!cik) return null;
  const ua = getEnv('SEC_USER_AGENT') || 'FundamentaAcademia/2.0 (contacto@fundamenta.edu)';
  const resp = await fetchJSON(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik}.json`, {
    headers: { 'User-Agent': ua },
    timeoutMs: 9500
  });
  if (!resp.ok || !resp.data?.facts?.['us-gaap']) return null;

  const gaap = resp.data.facts['us-gaap'];
  const TAGS = {
    revenue: ['RevenueFromContractWithCustomerExcludingAssessedTax', 'Revenues', 'SalesRevenueNet', 'RevenueFromContractWithCustomerIncludingAssessedTax'],
    costOfRevenue: ['CostOfGoodsAndServicesSold', 'CostOfRevenue', 'CostOfGoodsSold'],
    grossProfit: ['GrossProfit'],
    rd: ['ResearchAndDevelopmentExpense'],
    sga: ['SellingGeneralAndAdministrativeExpense'],
    operatingIncome: ['OperatingIncomeLoss'],
    interestExpense: ['InterestExpense', 'InterestExpenseDebt'],
    incomeTax: ['IncomeTaxExpenseBenefit'],
    netIncome: ['NetIncomeLoss'],
    epsDiluted: ['EarningsPerShareDiluted'],
    sharesDiluted: ['WeightedAverageNumberOfDilutedSharesOutstanding'],
    cash: ['CashAndCashEquivalentsAtCarryingValue'],
    accountsReceivable: ['AccountsReceivableNetCurrent', 'ReceivablesNetCurrent'],
    inventory: ['InventoryNet'],
    accountsPayable: ['AccountsPayableCurrent'],
    currentAssets: ['AssetsCurrent'],
    totalAssets: ['Assets'],
    currentLiabilities: ['LiabilitiesCurrent'],
    totalLiabilities: ['Liabilities'],
    longTermDebt: ['LongTermDebtNoncurrent', 'LongTermDebt'],
    shortTermDebt: ['ShortTermBorrowings', 'DebtCurrent', 'LongTermDebtCurrent'],
    retainedEarnings: ['RetainedEarningsAccumulatedDeficit'],
    stockholdersEquity: ['StockholdersEquity'],
    operatingCashFlow: ['NetCashProvidedByUsedInOperatingActivities'],
    capex: ['PaymentsToAcquirePropertyPlantAndEquipment'],
    buybacks: ['PaymentsForRepurchaseOfCommonStock'],
    dividendsPaid: ['PaymentsOfDividends', 'PaymentsOfDividendsCommonStock']
  };

  const annualMap = {};
  const quarterlyMap = {};

  function pickUnits(concept) {
    if (!concept?.units) return [];
    return concept.units.USD || concept.units['USD/shares'] || concept.units.shares || [];
  }

  for (const [field, candidates] of Object.entries(TAGS)) {
    for (const tag of candidates) {
      const items = pickUnits(gaap[tag]);
      if (!items.length) continue;
      for (const it of items) {
        if (it.val == null || !it.end) continue;
        const form = String(it.form || '');
        const isAnnual = form === '10-K' || form === '20-F';
        const isQuarter = form === '10-Q' || form === '10-K';
        const durDays = it.start ? Math.round((Date.parse(it.end) - Date.parse(it.start)) / 86400000) : 0;

        // Anual: flujo (~330-380 días) o instante de balance en 10-K/20-F
        if (isAnnual && (durDays === 0 || (durDays >= 330 && durDays <= 385))) {
          const k = it.end;
          if (!annualMap[k]) annualMap[k] = { period: k, source: 'SEC EDGAR ✔', form };
          if (annualMap[k][field] == null) annualMap[k][field] = Number(it.val);
        }
        // Trimestral: flujo (~75-105 días) o instante en 10-Q
        if (isQuarter && ((durDays >= 75 && durDays <= 105) || (durDays === 0 && form === '10-Q'))) {
          const k = it.end;
          if (!quarterlyMap[k]) quarterlyMap[k] = { period: k, source: 'SEC EDGAR ✔', form };
          if (quarterlyMap[k][field] == null) quarterlyMap[k][field] = Number(it.val);
        }
      }
    }
  }

  const finalize = (map) => Object.values(map)
    .filter((r) => r.revenue != null || r.totalAssets != null || r.netIncome != null)
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((r) => {
      if (r.totalDebt == null && (r.longTermDebt != null || r.shortTermDebt != null)) {
        r.totalDebt = (r.longTermDebt || 0) + (r.shortTermDebt || 0);
      }
      return enrichFinancialRow(r);
    });

  return {
    cik,
    entityName: resp.data.entityName || symbol,
    annual: finalize(annualMap).slice(-10),
    quarterly: finalize(quarterlyMap).slice(-12)
  };
}

/* ---------------- FINNHUB FREE (CLAVE OPCIONAL) ---------------- */
export async function fetchFinnhubBundle(symbol) {
  const key = getEnv('FINNHUB_API_KEY');
  if (!key || symbol.endsWith('.MX')) return null; // Finnhub free cubre principalmente EE. UU.
  const base = 'https://finnhub.io/api/v1';
  const today = new Date().toISOString().slice(0, 10);
  const past = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

  const [peersR, recR, earnR, newsR, metricR] = await Promise.all([
    fetchJSON(`${base}/stock/peers?symbol=${encodeURIComponent(symbol)}&token=${key}`, { timeoutMs: 5000 }),
    fetchJSON(`${base}/stock/recommendation?symbol=${encodeURIComponent(symbol)}&token=${key}`, { timeoutMs: 5000 }),
    fetchJSON(`${base}/stock/earnings?symbol=${encodeURIComponent(symbol)}&limit=8&token=${key}`, { timeoutMs: 5000 }),
    fetchJSON(`${base}/company-news?symbol=${encodeURIComponent(symbol)}&from=${past}&to=${today}&token=${key}`, { timeoutMs: 5000 }),
    fetchJSON(`${base}/stock/metric?symbol=${encodeURIComponent(symbol)}&metric=all&token=${key}`, { timeoutMs: 5000 })
  ]);

  return {
    peers: Array.isArray(peersR.data) ? peersR.data.filter((p) => p !== symbol && !p.includes('.')).slice(0, 6) : [],
    recommendations: Array.isArray(recR.data) ? recR.data.slice(0, 4) : [],
    earnings: Array.isArray(earnR.data) ? earnR.data : [],
    news: Array.isArray(newsR.data) ? newsR.data.slice(0, 8).map((n) => ({
      title: n.headline,
      source: n.source,
      url: n.url,
      date: n.datetime ? new Date(n.datetime * 1000).toISOString().slice(0, 10) : today,
      summary: n.summary || ''
    })) : [],
    metric: metricR.data?.metric || null
  };
}

/* ---------------- FMP FREE (SEGMENTOS DE PRODUCTO Y REGIÓN) ---------------- */
export async function fetchFmpSegments(symbol) {
  const key = getEnv('FMP_API_KEY');
  if (!key) return null;
  const s = encodeURIComponent(symbol);
  const [prodR, geoR] = await Promise.all([
    fetchJSON(`https://financialmodelingprep.com/stable/revenue-product-segmentation?symbol=${s}&apikey=${key}`, { timeoutMs: 6000 }),
    fetchJSON(`https://financialmodelingprep.com/stable/revenue-geographic-segmentation?symbol=${s}&apikey=${key}`, { timeoutMs: 6000 })
  ]);

  function parseSeg(raw) {
    if (!Array.isArray(raw) || !raw.length) return [];
    return raw.slice(0, 5).map((entry) => {
      // Soporta formato stable ({ date, data: { ... } }) o v4 ({ "2025-09-30": { ... } })
      if (entry.date && entry.data && typeof entry.data === 'object') {
        return { period: entry.date, items: Object.entries(entry.data).map(([k, v]) => ({ name: k, value: Number(v) || 0 })).filter((x) => x.value > 0) };
      }
      const keys = Object.keys(entry);
      if (keys.length === 1 && typeof entry[keys[0]] === 'object') {
        return { period: keys[0], items: Object.entries(entry[keys[0]]).map(([k, v]) => ({ name: k, value: Number(v) || 0 })).filter((x) => x.value > 0) };
      }
      return null;
    }).filter((x) => x && x.items.length > 0);
  }

  return {
    product: parseSeg(prodR.data),
    geographic: parseSeg(geoR.data)
  };
}

/* ---------------- NOTICIAS YAHOO RSS FALLBACK ---------------- */
export async function fetchYahooNewsFallback(symbol, companyName = '') {
  async function queryNews(term, strictSymbol) {
    const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(term)}&quotesCount=0&newsCount=12`;
    const resp = await fetchJSON(url, { timeoutMs: 5000 });
    if (!resp.ok || !Array.isArray(resp.data?.news)) return [];
    let items = resp.data.news;
    if (strictSymbol) {
      const matched = items.filter((n) => Array.isArray(n.relatedTickers) && n.relatedTickers.includes(strictSymbol));
      if (matched.length) items = matched;
    }
    return items.slice(0, 8).map((n) => ({
      title: n.title,
      source: n.publisher || 'Yahoo Finance',
      url: n.link,
      date: n.providerPublishTime ? new Date(n.providerPublishTime * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      summary: ''
    }));
  }
  let list = await queryNews(symbol, symbol);
  if (!list.length && companyName) {
    list = await queryNews(companyName.split(',')[0], null);
  }
  return list;
}

/* ---------------- COMPARATIVA LIGERA DE PARES ---------------- */
export async function fetchPeerSnapshots(peerSymbols) {
  const list = (peerSymbols || []).slice(0, 7);
  const results = await Promise.all(list.map(async (sym) => {
    const [chart, summary] = await Promise.all([
      fetchYahooChart(sym, '1y'),
      fetchYahooSummary(sym)
    ]);
    if (!chart) return null;
    const sd = summary?.summaryDetail || {};
    const ks = summary?.defaultKeyStatistics || {};
    const fd = summary?.financialData || {};
    const pr = summary?.price || {};
    const ap = summary?.assetProfile || {};
    const pts = chart.points || [];
    const ret1y = pts.length >= 2 ? ((pts[pts.length - 1].close - pts[0].close) / pts[0].close) * 100 : null;
    const mcap = pr.marketCap?.raw ?? sd.marketCap?.raw ?? null;
    const fcf = fd.freeCashflow?.raw ?? null;
    const pFcf = (mcap && fcf && fcf > 0) ? mcap / fcf : null;
    const ev = ks.enterpriseValue?.raw ?? null;
    const ebitda = fd.ebitda?.raw ?? null;
    const evToEbitda = ks.enterpriseToEbitda?.raw ?? (ev && ebitda && ebitda > 0 ? ev / ebitda : null);
    return {
      symbol: sym,
      name: pr.shortName || pr.longName || chart.shortName || sym,
      sector: ap.sector || '',
      industry: ap.industry || '',
      currency: chart.currency,
      price: pr.regularMarketPrice?.raw ?? chart.price,
      changePct: chart.changePct,
      ret1y: ret1y != null ? Number(ret1y.toFixed(1)) : null,
      marketCap: mcap,
      peTrailing: sd.trailingPE?.raw ?? null,
      peForward: sd.forwardPE?.raw ?? ks.forwardPE?.raw ?? null,
      evToEbitda,
      priceToSales: sd.priceToSalesTrailing12Months?.raw ?? null,
      pFcf,
      grossMargin: fd.grossMargins?.raw != null ? fd.grossMargins.raw * 100 : null,
      ebitMargin: fd.operatingMargins?.raw != null ? fd.operatingMargins.raw * 100 : null,
      roe: fd.returnOnEquity?.raw != null ? fd.returnOnEquity.raw * 100 : null,
      roic: fd.returnOnAssets?.raw != null ? fd.returnOnAssets.raw * 100 : null,
      revGrowth: fd.revenueGrowth?.raw != null ? fd.revenueGrowth.raw * 100 : null,
      epsGrowth: fd.earningsGrowth?.raw != null ? fd.earningsGrowth.raw * 100 : null
    };
  }));
  return results.filter(Boolean);
}
