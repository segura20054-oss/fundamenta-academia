/* ==========================================================================
   GET /api/sec-13f · Motor Oficial SEC EDGAR Form 13F-HR (Top 10 Fondos)
   Modos:
     ?mode=list                 -> Resumen en vivo de los 10 fondos + radar de anuncios
     ?cik=0001067983            -> Detalle completo Q_actual vs Q_anterior (SH/CALL/PUT separados)
     ?mode=ticker&symbol=AAPL   -> Presencia cruzada del ticker en los 10 fondos
     ?mode=news                 -> Noticias filtradas de 13F y superinversores
   REGLA CRÍTICA: Separa SIEMPRE SH de CALL y PUT vía <putCall>.
   ========================================================================== */
import { getEnv, getSecFullDirectory } from './lib/providers.mjs';
import { SP500_FULL, NASDAQ100_FULL, WORLD_ADRS_FULL } from './lib/universes.mjs';

export const SUPERINVESTORS = [
  { cik: '0001067983', name: 'Berkshire Hathaway', manager: 'Greg Abel (CEO) / Legado Warren Buffett', style: 'Valor y calidad compuesta', short: 'Berkshire' },
  { cik: '0001336528', name: 'Pershing Square Capital', manager: 'Bill Ackman', style: 'Concentrado y activismo constructivo', short: 'Pershing Square' },
  { cik: '0001656456', name: 'Appaloosa Management', manager: 'David Tepper', style: 'Macro oportunista y valor cíclico', short: 'Appaloosa' },
  { cik: '0001649339', name: 'Scion Asset Management', manager: 'Michael Burry', style: 'Contrarian y valor profundo', short: 'Scion' },
  { cik: '0001709323', name: 'Himalaya Capital', manager: 'Li Lu', style: 'Valor a largo plazo (EE. UU. y Asia)', short: 'Himalaya' },
  { cik: '0001061768', name: 'Baupost Group', manager: 'Seth Klarman', style: 'Margen de seguridad y situaciones especiales', short: 'Baupost' },
  { cik: '0001569205', name: 'Fundsmith', manager: 'Terry Smith', style: 'Calidad global (ROCE alto, baja rotación)', short: 'Fundsmith' },
  { cik: '0001040273', name: 'Third Point', manager: 'Dan Loeb', style: 'Event-driven y activismo', short: 'Third Point' },
  { cik: '0001536411', name: 'Duquesne Family Office', manager: 'Stanley Druckenmiller', style: 'Macro top-down y tendencias de crecimiento', short: 'Duquesne' },
  { cik: '0000949509', name: 'Oaktree Capital Management', manager: 'Howard Marks', style: 'Ciclos de mercado, crédito y valor defensivo', short: 'Oaktree' }
];

const SEC_UA = 'FundamentaAcademia contacto@fundamenta.app';
const CACHE_TTL_MS = 6 * 3600 * 1000; // 6 horas
const fundCache = new Map();
let listCache = null;
let newsCache = null;

// Mapa rápido nombre de emisor -> ticker para nombres frecuentes de SEC 13F
const ISSUER_ALIASES = {
  'APPLE INC': 'AAPL',
  'BANK AMER CORP': 'BAC',
  'BANK OF AMERICA CORP': 'BAC',
  'AMERICAN EXPRESS CO': 'AXP',
  'COCA COLA CO': 'KO',
  'CHEVRON CORP NEW': 'CVX',
  'CHEVRON CORP': 'CVX',
  'OCCIDENTAL PETE CORP': 'OXY',
  'MOODYS CORP': 'MCO',
  'KRAFT HEINZ CO': 'KHC',
  'CHUBB LIMITED': 'CB',
  'CHUBB LTD': 'CB',
  'DAVITA INC': 'DVA',
  'KROGER CO': 'KR',
  'VERISIGN INC': 'VRSN',
  'ALPHABET INC': 'GOOGL',
  'MICROSOFT CORP': 'MSFT',
  'META PLATFORMS INC': 'META',
  'AMAZON COM INC': 'AMZN',
  'NVIDIA CORP': 'NVDA',
  'NVIDIA CORPORATION': 'NVDA',
  'ALIBABA GROUP HLDG LTD': 'BABA',
  'PDD HOLDINGS INC': 'PDD',
  'JD COM INC': 'JD',
  'BAIDU INC': 'BIDU',
  'HILTON WORLDWIDE HLDGS INC': 'HLT',
  'CHIPOTLE MEXICAN GRILL INC': 'CMG',
  'RESTAURANT BRANDS INTL INC': 'QSR',
  'HOWARD HUGHES HLDGS INC': 'HHH',
  'BROOKFIELD CORP': 'BN',
  'CANADIAN PAC KANS CITY LTD': 'CP',
  'UBER TECHNOLOGIES INC': 'UBER',
  'NIKE INC': 'NKE',
  'SEAPORT ENTMT GROUP INC': 'SEG',
  'TAIWAN SEMICONDUCTOR MFG LTD': 'TSM',
  'EAST WEST BANCORP INC': 'EWBC',
  'BERKSHIRE HATHAWAY INC DEL': 'BRK-B',
  'BERKSHIRE HATHAWAY INC': 'BRK-B',
  'STRYKER CORP': 'SYK',
  'AUTOMATIC DATA PROCESSING IN': 'ADP',
  'L OREAL CO': 'LRLCY',
  'NOVO-NORDISK A S': 'NVO',
  'PHILIP MORRIS INTL INC': 'PM',
  'VISA INC': 'V',
  'MASTERCARD INCORPORATED': 'MA',
  'MARRIOTT INTL INC NEW': 'MAR',
  'IDEXX LABS INC': 'IDXX',
  'WATERS CORP': 'WAT',
  'PEPSICO INC': 'PEP',
  'PROCTER AND GAMBLE CO': 'PG',
  'COSTCO WHSL CORP NEW': 'COST',
  'DOMINOS PIZZA INC': 'DPZ',
  'POOL CORP': 'POOL',
  'HEICO CORP NEW': 'HEI',
  'SIRIUS XM HLDGS INC': 'SIRI',
  'LIBERTY MEDIA CORP DEL': 'FWONK',
  'LIBERTY GLOBAL LTD': 'LBTYK',
  'WILLIS TOWERS WATSON PLC': 'WTW',
  'CRH PLC': 'CRH',
  'FERGUSON ENTERPRISES INC': 'FERG',
  'COUPANG INC': 'CPNG',
  'NATERA INC': 'NTRA',
  'TEVA PHARMACEUTICAL INDS LTD': 'TEVA',
  'WOODWARD INC': 'WWD',
  'SEAGATE TECHNOLOGY HLDGS PLC': 'STX',
  'VISTRA CORP': 'VST',
  'CONSTELLATION ENERGY CORP': 'CEG',
  'PG&E CORP': 'PCG',
  'PACIFIC GAS & ELEC CO': 'PCG',
  'DANAHER CORP': 'DHR',
  'CORPAY INC': 'CPAY',
  'LIVE NATION ENTERTAINMENT IN': 'LYV',
  'BROOKFIELD ASSET MGMT LTD': 'BAM',
  'TRIPLE FLAG PRECIOUS METALS': 'TFPM',
  'CHESAPEAKE ENERGY CORP': 'EXE',
  'EXPAND ENERGY CORP': 'EXE',
  'TORMOD': 'TRMD',
  'TORM PLC': 'TRMD',
  'GARRETT MOTION INC': 'GTX',
  'ORACLE CORP': 'ORCL',
  'MICRON TECHNOLOGY INC': 'MU',
  'QUALCOMM INC': 'QCOM',
  'BROADCOM INC': 'AVGO',
  'UNITEDHEALTH GROUP INC': 'UNH',
  'ELI LILLY & CO': 'LLY',
  'ESTEE LAUDER COS INC': 'EL',
  'MOLINA HEALTHCARE INC': 'MOH',
  'SHIFT4 PMTS INC': 'FOUR',
  'REALREAL INC': 'REAL',
  'AMERICAN COASTAL INS CORP': 'ACIC',
  'MERCADOLIBRE INC': 'MELI',
  'NU HLDGS LTD': 'NU'
};

let issuerNameIndex = null;
async function ensureIssuerIndex() {
  if (issuerNameIndex) return issuerNameIndex;
  const map = new Map();
  const norm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\b(INC|CORP|CORPORATION|CO|LTD|LIMITED|PLC|HLDGS|HOLDINGS|GROUP|NEW|DEL|COM|CL|CLASS|NV|SA|AG|ADR|SPONSORED)\b/g, '').replace(/\s+/g, ' ').trim();
  const add = (name, sym) => {
    const k = norm(name);
    if (k.length >= 3 && !map.has(k)) map.set(k, sym);
  };
  for (const x of [...SP500_FULL, ...NASDAQ100_FULL, ...WORLD_ADRS_FULL]) {
    add(x.n, x.s);
  }
  const sec = await getSecFullDirectory().catch(() => []);
  for (const x of sec) add(x.name, x.symbol);
  issuerNameIndex = { map, norm };
  return issuerNameIndex;
}

function resolveTicker(issuerName, idxObj) {
  const up = String(issuerName || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (ISSUER_ALIASES[up]) return ISSUER_ALIASES[up];
  for (const [k, sym] of Object.entries(ISSUER_ALIASES)) {
    if (up.startsWith(k) || k.startsWith(up)) return sym;
  }
  if (idxObj) {
    const n = idxObj.norm(up);
    if (idxObj.map.has(n)) return idxObj.map.get(n);
  }
  return null;
}

async function fetchSecText(url, attempt = 0) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 11000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': getEnv('SEC_USER_AGENT') || SEC_UA, 'Accept-Encoding': 'gzip, deflate' },
      signal: ctrl.signal
    });
    if ((res.status === 429 || res.status === 503) && attempt < 2) {
      await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
      return fetchSecText(url, attempt + 1);
    }
    if (!res.ok) return { ok: false, status: res.status, text: '' };
    return { ok: true, status: res.status, text: await res.text() };
  } catch (err) {
    if (attempt < 1) {
      await new Promise((r) => setTimeout(r, 300));
      return fetchSecText(url, attempt + 1);
    }
    return { ok: false, status: 0, text: '', error: err?.message };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSecJson(url) {
  const r = await fetchSecText(url);
  if (!r.ok) return null;
  try { return JSON.parse(r.text); } catch { return null; }
}

/**
 * Parsea infotable.xml oficial de SEC 13F.
 * REGLA CRÍTICA: Separa SIEMPRE SH (acciones comunes) de CALL y PUT mediante <putCall>.
 */
export function parse13FInfoTableXml(xmlText, reportDate = '2025-01-01') {
  if (!xmlText || !xmlText.includes('infoTable')) return [];
  // Soporta nodos con o sin prefijo XML (ej. <infoTable>, <ns1:infoTable>, <n1:infoTable>)
  const blocks = xmlText.match(/<(?:[a-zA-Z0-9_-]+:)?infoTable\b[^>]*>[\s\S]*?<\/(?:[a-zA-Z0-9_-]+:)?infoTable>/gi) || [];

  const getTag = (block, tag) => {
    const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${tag}\\b[^>]*>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_-]+:)?${tag}>`, 'i');
    const m = block.match(re);
    return m ? m[1].replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"').trim() : '';
  };

  const grouped = new Map();
  for (const b of blocks) {
    const cusip = getTag(b, 'cusip').toUpperCase();
    const issuer = getTag(b, 'nameOfIssuer');
    if (!cusip && !issuer) continue;

    const putCallRaw = getTag(b, 'putCall').toUpperCase();
    // SEPARACIÓN ESTRICTA: CALL / PUT / SH (nunca mezclar opciones con acciones)
    let instrument = 'SH';
    if (putCallRaw.includes('PUT')) instrument = 'PUT';
    else if (putCallRaw.includes('CALL')) instrument = 'CALL';

    const valNum = Number(getTag(b, 'value').replace(/,/g, '')) || 0;
    const shrsNum = Number(getTag(b, 'sshPrnamt').replace(/,/g, '')) || 0;
    const titleClass = getTag(b, 'titleOfClass');

    const key = `${cusip || issuer}::${instrument}`;
    const prev = grouped.get(key);
    if (prev) {
      prev.valueUsd += valNum;
      prev.shares += shrsNum;
    } else {
      grouped.set(key, {
        key,
        cusip,
        issuer,
        titleClass,
        instrument, // 'SH' | 'CALL' | 'PUT'
        valueUsd: valNum,
        shares: shrsNum
      });
    }
  }

  const rows = Array.from(grouped.values());
  // Detección matemática robusta de escala: algunos filers SEC siguen reportando <value> en miles ($1000s)
  // incluso después de 2023 (ej. Baupost, Duquesne). Si la mediana de precio implícito (value/shares) en SH es < $0.85,
  // los montos vienen en miles y se escalan x1000 a USD reales.
  const impliedPrices = rows
    .filter((r) => r.instrument === 'SH' && r.shares > 0 && r.valueUsd > 0)
    .map((r) => r.valueUsd / r.shares)
    .sort((a, b) => a - b);
  const medianPrice = impliedPrices.length ? impliedPrices[Math.floor(impliedPrices.length / 2)] : null;
  const scaleToUsd = (reportDate < '2023-01-01' || (medianPrice != null && medianPrice < 0.85)) ? 1000 : 1;
  if (scaleToUsd !== 1) {
    for (const r of rows) r.valueUsd *= scaleToUsd;
  }
  return rows;
}

async function resolveInfoTableUrl(cikInt, accNo) {
  const accClean = accNo.replace(/-/g, '');
  const base = `https://www.sec.gov/Archives/edgar/data/${cikInt}/${accClean}`;
  const idx = await fetchSecJson(`${base}/index.json`);
  const items = idx?.directory?.item || [];
  // Preferir XML que contenga "infotable" o "table" y que NO sea primary_doc.xml ni index
  const xmlFiles = items
    .map((x) => x.name)
    .filter((n) => /\.xml$/i.test(n) && !/primary_doc|xslForm|index/i.test(n));
  const best = xmlFiles.find((n) => /info|table|13f|holding|form/i.test(n)) || xmlFiles[0];
  return best ? `${base}/${best}` : null;
}

function getLatestExpectedQuarterCutoff() {
  // Trimestre más reciente cuyo plazo de 45 días ya venció
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth() + 1; // 1..12
  const d = now.getUTCDate();
  if (m > 11 || (m === 11 && d >= 16)) return `${y}-09-30`;
  if (m > 8 || (m === 8 && d >= 16)) return `${y}-06-30`;
  if (m > 5 || (m === 5 && d >= 16)) return `${y}-03-31`;
  if (m > 2 || (m === 2 && d >= 16)) return `${y - 1}-12-31`;
  return `${y - 1}-09-30`;
}

async function fetchFund13F(cikInput) {
  const cik10 = String(cikInput || '').replace(/\D/g, '').padStart(10, '0');
  const cached = fundCache.get(cik10);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  const meta = SUPERINVESTORS.find((f) => f.cik === cik10) || {
    cik: cik10, name: `CIK ${cik10}`, manager: 'Gestor institucional', style: '13F-HR', short: cik10
  };

  const sub = await fetchSecJson(`https://data.sec.gov/submissions/CIK${cik10}.json`);
  if (!sub?.filings?.recent) {
    return { ...meta, error: 'No se pudo consultar SEC EDGAR para este fondo en este momento.', holdings: [] };
  }

  const rec = sub.filings.recent;
  const filings13f = [];
  const seenReportDates = new Set();
  for (let i = 0; i < (rec.form || []).length; i++) {
    const f = rec.form[i];
    if (f !== '13F-HR') continue; // Solo reportes trimestrales principales (evitar duplicados de enmiendas parciales)
    const rDate = rec.reportDate[i];
    if (!rDate || seenReportDates.has(rDate)) continue;
    seenReportDates.add(rDate);
    filings13f.push({
      accessionNumber: rec.accessionNumber[i],
      filingDate: rec.filingDate[i],
      reportDate: rDate
    });
    if (filings13f.length >= 2) break;
  }

  if (!filings13f.length) {
    return { ...meta, error: 'Sin reportes 13F-HR recientes en SEC EDGAR.', holdings: [] };
  }

  const cikInt = String(parseInt(cik10, 10));
  const qCur = filings13f[0];
  const qPrev = filings13f[1] || null;

  const [urlCur, urlPrev, idxObj] = await Promise.all([
    resolveInfoTableUrl(cikInt, qCur.accessionNumber),
    qPrev ? resolveInfoTableUrl(cikInt, qPrev.accessionNumber) : Promise.resolve(null),
    ensureIssuerIndex()
  ]);

  const [xmlCur, xmlPrev] = await Promise.all([
    urlCur ? fetchSecText(urlCur) : Promise.resolve({ ok: false, text: '' }),
    urlPrev ? fetchSecText(urlPrev) : Promise.resolve({ ok: false, text: '' })
  ]);

  const curList = parse13FInfoTableXml(xmlCur.text, qCur.reportDate);
  const prevList = parse13FInfoTableXml(xmlPrev.text, qPrev?.reportDate || qCur.reportDate);

  const totalValueUsd = curList.reduce((s, h) => s + (h.valueUsd || 0), 0);
  const prevMap = new Map(prevList.map((h) => [h.key, h]));
  const curKeys = new Set(curList.map((h) => h.key));

  const combined = curList.map((h) => {
    const p = prevMap.get(h.key);
    let status = 'MANTIENE';
    let shareDelta = 0;
    let changePct = 0;
    if (!p) {
      status = 'NUEVA';
      shareDelta = h.shares;
      changePct = 100;
    } else {
      shareDelta = h.shares - p.shares;
      changePct = p.shares > 0 ? ((h.shares - p.shares) / p.shares) * 100 : 0;
      if (changePct > 0.5) status = 'AUMENTA';
      else if (changePct < -0.5) status = 'REDUCE';
    }
    return {
      cusip: h.cusip,
      issuer: h.issuer,
      ticker: resolveTicker(h.issuer, idxObj),
      instrument: h.instrument, // SH | CALL | PUT
      valueUsd: Math.round(h.valueUsd),
      portfolioPct: totalValueUsd > 0 ? Number(((h.valueUsd / totalValueUsd) * 100).toFixed(2)) : 0,
      shares: Math.round(h.shares),
      prevShares: p ? Math.round(p.shares) : 0,
      shareDelta: Math.round(shareDelta),
      changePct: Number(changePct.toFixed(1)),
      status
    };
  });

  // Agregar posiciones cerradas (presentes en Q_anterior y ausentes en Q_actual)
  for (const p of prevList) {
    if (!curKeys.has(p.key)) {
      combined.push({
        cusip: p.cusip,
        issuer: p.issuer,
        ticker: resolveTicker(p.issuer, idxObj),
        instrument: p.instrument,
        valueUsd: 0,
        prevValueUsd: Math.round(p.valueUsd),
        portfolioPct: 0,
        shares: 0,
        prevShares: Math.round(p.shares),
        shareDelta: -Math.round(p.shares),
        changePct: -100,
        status: 'CIERRA'
      });
    }
  }

  combined.sort((a, b) => (b.valueUsd - a.valueUsd) || ((b.prevValueUsd || 0) - (a.prevValueUsd || 0)));

  const activeHoldings = combined.filter((x) => x.status !== 'CIERRA');
  const top5Pct = Number(activeHoldings.slice(0, 5).reduce((s, h) => s + h.portfolioPct, 0).toFixed(1));
  const expectedCutoff = getLatestExpectedQuarterCutoff();
  const isLatestQuarter = qCur.reportDate >= expectedCutoff;

  const data = {
    ...meta,
    entityName: sub.name || meta.name,
    reportDate: qCur.reportDate,
    filingDate: qCur.filingDate,
    prevReportDate: qPrev?.reportDate || null,
    isLatestQuarter,
    expectedCutoff,
    totalValueUsd: Math.round(totalValueUsd),
    positionsCount: activeHoldings.length,
    top5Pct,
    counts: {
      nueva: combined.filter((x) => x.status === 'NUEVA').length,
      aumenta: combined.filter((x) => x.status === 'AUMENTA').length,
      reduce: combined.filter((x) => x.status === 'REDUCE').length,
      mantiene: combined.filter((x) => x.status === 'MANTIENE').length,
      cierra: combined.filter((x) => x.status === 'CIERRA').length,
      options: activeHoldings.filter((x) => x.instrument !== 'SH').length
    },
    secUrl: `https://www.sec.gov/edgar/browse/?CIK=${cik10}`,
    holdings: combined
  };

  fundCache.set(cik10, { ts: Date.now(), data });
  return data;
}

/** Ejecuta en oleadas de 3 para respetar holgadamente el límite de 10 req/s de SEC EDGAR */
async function loadAllFundsThrottled() {
  if (listCache && Date.now() - listCache.ts < CACHE_TTL_MS) return listCache.data;
  const results = [];
  for (let i = 0; i < SUPERINVESTORS.length; i += 3) {
    const wave = SUPERINVESTORS.slice(i, i + 3);
    const settled = await Promise.all(wave.map((f) => fetchFund13F(f.cik)));
    results.push(...settled);
    if (i + 3 < SUPERINVESTORS.length) {
      await new Promise((r) => setTimeout(r, 180));
    }
  }
  listCache = { ts: Date.now(), data: results };
  return results;
}

async function fetch13FNews() {
  if (newsCache && Date.now() - newsCache.ts < 30 * 60 * 1000) return newsCache.data;
  const keywords = /\b(13f|buffett|berkshire|greg abel|ackman|pershing square|burry|scion|druckenmiller|duquesne|tepper|appaloosa|klarman|baupost|dan loeb|third point|howard marks|oaktree|li lu|himalaya|terry smith|fundsmith|superinvestor|hedge fund)\b/i;
  const out = [];
  const seen = new Set();
  const pushNews = (item) => {
    if (!item?.title || seen.has(item.title)) return;
    seen.add(item.title);
    out.push(item);
  };

  // 1) Finnhub general news filtrado
  const key = getEnv('FINNHUB_API_KEY');
  if (key) {
    try {
      const r = await fetch(`https://finnhub.io/api/v1/news?category=general&token=${key}`);
      if (r.ok) {
        const arr = await r.json();
        if (Array.isArray(arr)) {
          arr.filter((n) => keywords.test(`${n.headline || ''} ${n.summary || ''}`)).slice(0, 14).forEach((n) => {
            pushNews({
              title: n.headline,
              source: n.source || 'Finnhub',
              url: n.url,
              date: n.datetime ? new Date(n.datetime * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
              summary: (n.summary || '').slice(0, 180),
              tag: 'Noticia de mercado'
            });
          });
        }
      }
    } catch { /* fallback */ }
  }

  // 2) Yahoo Finance news search sobre 13F y superinversores
  const queries = ['13F hedge fund filing', 'Warren Buffett Berkshire Hathaway', 'Bill Ackman Michael Burry Druckenmiller'];
  await Promise.all(queries.map(async (q) => {
    try {
      const r = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=0&newsCount=8`);
      if (!r.ok) return;
      const d = await r.json();
      for (const n of (d?.news || [])) {
        if (!keywords.test(n.title || '')) continue;
        pushNews({
          title: n.title,
          source: n.publisher || 'Yahoo Finance',
          url: n.link,
          date: n.providerPublishTime ? new Date(n.providerPublishTime * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
          summary: '',
          tag: 'Cobertura 13F'
        });
      }
    } catch { /* ignore */ }
  }));

  out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  newsCache = { ts: Date.now(), data: out.slice(0, 18) };
  return newsCache.data;
}

export default async (req) => {
  const url = new URL(req.url);
  const mode = (url.searchParams.get('mode') || '').toLowerCase();
  const cik = url.searchParams.get('cik');
  const symbol = (url.searchParams.get('symbol') || '').trim().toUpperCase();

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'public, max-age=21600',
    'Netlify-CDN-Cache-Control': 'public, durable, max-age=21600, stale-while-revalidate=43200',
    'Netlify-Vary': 'query=mode|cik|symbol'
  };

  if (cik) {
    const fund = await fetchFund13F(cik);
    return new Response(JSON.stringify(fund), { status: 200, headers });
  }

  if (mode === 'news') {
    const news = await fetch13FNews();
    return new Response(JSON.stringify({ fetchedAt: new Date().toISOString(), news }), { status: 200, headers });
  }

  if (mode === 'ticker' && symbol) {
    const allFunds = await loadAllFundsThrottled();
    const matches = [];
    for (const f of allFunds) {
      const hits = (f.holdings || []).filter((h) => h.ticker === symbol && h.status !== 'CIERRA');
      for (const h of hits) {
        matches.push({
          cik: f.cik,
          fundName: f.name,
          short: f.short,
          manager: f.manager,
          reportDate: f.reportDate,
          instrument: h.instrument,
          portfolioPct: h.portfolioPct,
          valueUsd: h.valueUsd,
          status: h.status,
          changePct: h.changePct
        });
      }
    }
    matches.sort((a, b) => b.portfolioPct - a.portfolioPct);
    return new Response(JSON.stringify({ symbol, count: matches.length, matches }), { status: 200, headers });
  }

  // Modo default (?mode=list): resumen de los 10 fondos + radar de movimientos clave
  const allFunds = await loadAllFundsThrottled();
  const summaryFunds = allFunds.map((f) => ({
    cik: f.cik,
    name: f.name,
    short: f.short,
    manager: f.manager,
    style: f.style,
    reportDate: f.reportDate,
    filingDate: f.filingDate,
    isLatestQuarter: f.isLatestQuarter,
    totalValueUsd: f.totalValueUsd,
    positionsCount: f.positionsCount,
    top5Pct: f.top5Pct,
    counts: f.counts,
    topHoldings: (f.holdings || []).filter((h) => h.status !== 'CIERRA').slice(0, 3),
    error: f.error || null
  }));

  // Radar: últimos anuncios ordenados por filingDate + mayores compras nuevas y salidas
  const recentFilings = summaryFunds
    .filter((f) => f.filingDate)
    .slice()
    .sort((a, b) => (b.filingDate || '').localeCompare(a.filingDate || ''));

  const topMoves = [];
  for (const f of allFunds) {
    for (const h of (f.holdings || [])) {
      if (h.status === 'NUEVA' && h.valueUsd >= 25e6) {
        topMoves.push({ type: 'NUEVA', fund: f.short, cik: f.cik, manager: f.manager, reportDate: f.reportDate, filingDate: f.filingDate, ticker: h.ticker, issuer: h.issuer, instrument: h.instrument, valueUsd: h.valueUsd, portfolioPct: h.portfolioPct });
      } else if (h.status === 'CIERRA' && (h.prevValueUsd || 0) >= 25e6) {
        topMoves.push({ type: 'CIERRA', fund: f.short, cik: f.cik, manager: f.manager, reportDate: f.reportDate, filingDate: f.filingDate, ticker: h.ticker, issuer: h.issuer, instrument: h.instrument, valueUsd: h.prevValueUsd || 0, portfolioPct: 0 });
      }
    }
  }
  topMoves.sort((a, b) => b.valueUsd - a.valueUsd);

  return new Response(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    expectedCutoff: getLatestExpectedQuarterCutoff(),
    funds: summaryFunds,
    recentFilings,
    topBuys: topMoves.filter((x) => x.type === 'NUEVA').slice(0, 12),
    topExits: topMoves.filter((x) => x.type === 'CIERRA').slice(0, 12)
  }), { status: 200, headers });
};

export const config = {
  path: '/api/sec-13f'
};
