/* ==========================================================================
   GET /api/heatmap?index=sp500&tf=1d · Mapa de Calor estilo Finviz
   Índices soportados: sp500, nasdaq100, dow30, bmv (IPC México), world (ADRs)
   Timeframes: 1d, 1w, 1m, 3m, ytd, 1y (vía Yahoo v8/spark sin crumb + caché CDN)
   ========================================================================== */
import { fetchYahooChart } from './lib/providers.mjs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

// Universos con pesos de capitalización de referencia (en $B USD) para treemap proporcional
// El rendimiento y el precio se obtienen 100% EN VIVO desde Yahoo Finance.
const UNIVERSES = {
  sp500: {
    title: 'S&P 500 · Líderes por Sector (EE. UU.)',
    groupBy: 'Sector',
    items: [
      // Tecnología
      { s: 'AAPL', n: 'Apple', g: 'Tecnología', w: 3400 },
      { s: 'MSFT', n: 'Microsoft', g: 'Tecnología', w: 3200 },
      { s: 'NVDA', n: 'NVIDIA', g: 'Tecnología', w: 3300 },
      { s: 'AVGO', n: 'Broadcom', g: 'Tecnología', w: 950 },
      { s: 'ORCL', n: 'Oracle', g: 'Tecnología', w: 480 },
      { s: 'CRM', n: 'Salesforce', g: 'Tecnología', w: 310 },
      { s: 'AMD', n: 'AMD', g: 'Tecnología', w: 260 },
      { s: 'MU', n: 'Micron', g: 'Tecnología', w: 450 },
      { s: 'PANW', n: 'Palo Alto Net.', g: 'Tecnología', w: 140 },
      { s: 'PLTR', n: 'Palantir', g: 'Tecnología', w: 190 },
      { s: 'QCOM', n: 'Qualcomm', g: 'Tecnología', w: 185 },
      { s: 'ADBE', n: 'Adobe', g: 'Tecnología', w: 210 },
      { s: 'CSCO', n: 'Cisco', g: 'Tecnología', w: 240 },
      { s: 'INTC', n: 'Intel', g: 'Tecnología', w: 110 },
      // Comunicación
      { s: 'GOOGL', n: 'Alphabet', g: 'Comunicación', w: 2500 },
      { s: 'META', n: 'Meta Platforms', g: 'Comunicación', w: 1650 },
      { s: 'NFLX', n: 'Netflix', g: 'Comunicación', w: 380 },
      { s: 'DIS', n: 'Disney', g: 'Comunicación', w: 205 },
      { s: 'TMUS', n: 'T-Mobile US', g: 'Comunicación', w: 260 },
      { s: 'VZ', n: 'Verizon', g: 'Comunicación', w: 175 },
      // Consumo Cíclico
      { s: 'AMZN', n: 'Amazon', g: 'Consumo Cíclico', w: 2400 },
      { s: 'TSLA', n: 'Tesla', g: 'Consumo Cíclico', w: 1100 },
      { s: 'HD', n: 'Home Depot', g: 'Consumo Cíclico', w: 400 },
      { s: 'MCD', n: 'McDonald\'s', g: 'Consumo Cíclico', w: 215 },
      { s: 'NKE', n: 'Nike', g: 'Consumo Cíclico', w: 120 },
      { s: 'BKNG', n: 'Booking', g: 'Consumo Cíclico', w: 165 },
      // Financiero
      { s: 'BRK-B', n: 'Berkshire B', g: 'Financiero', w: 1020 },
      { s: 'JPM', n: 'JPMorgan', g: 'Financiero', w: 720 },
      { s: 'V', n: 'Visa', g: 'Financiero', w: 620 },
      { s: 'MA', n: 'Mastercard', g: 'Financiero', w: 480 },
      { s: 'BAC', n: 'Bank of America', g: 'Financiero', w: 340 },
      { s: 'GS', n: 'Goldman Sachs', g: 'Financiero', w: 185 },
      // Salud
      { s: 'LLY', n: 'Eli Lilly', g: 'Salud', w: 780 },
      { s: 'UNH', n: 'UnitedHealth', g: 'Salud', w: 480 },
      { s: 'JNJ', n: 'Johnson & Johnson', g: 'Salud', w: 380 },
      { s: 'ABBV', n: 'AbbVie', g: 'Salud', w: 330 },
      { s: 'MRK', n: 'Merck', g: 'Salud', w: 260 },
      { s: 'PFE', n: 'Pfizer', g: 'Salud', w: 150 },
      // Consumo Defensivo
      { s: 'WMT', n: 'Walmart', g: 'Consumo Defensivo', w: 740 },
      { s: 'COST', n: 'Costco', g: 'Consumo Defensivo', w: 410 },
      { s: 'PG', n: 'Procter & Gamble', g: 'Consumo Defensivo', w: 390 },
      { s: 'KO', n: 'Coca-Cola', g: 'Consumo Defensivo', w: 275 },
      { s: 'PEP', n: 'PepsiCo', g: 'Consumo Defensivo', w: 215 },
      // Industrial
      { s: 'GE', n: 'GE Aerospace', g: 'Industrial', w: 205 },
      { s: 'CAT', n: 'Caterpillar', g: 'Industrial', w: 185 },
      { s: 'RTX', n: 'RTX Corp', g: 'Industrial', w: 170 },
      { s: 'UNP', n: 'Union Pacific', g: 'Industrial', w: 145 },
      { s: 'BA', n: 'Boeing', g: 'Industrial', w: 130 },
      // Energía & Materiales
      { s: 'XOM', n: 'Exxon Mobil', g: 'Energía', w: 510 },
      { s: 'CVX', n: 'Chevron', g: 'Energía', w: 280 },
      { s: 'COP', n: 'ConocoPhillips', g: 'Energía', w: 135 },
      { s: 'LIN', n: 'Linde', g: 'Materiales', w: 215 },
      { s: 'NEE', n: 'NextEra Energy', g: 'Servicios Púb.', w: 155 }
    ]
  },

  nasdaq100: {
    title: 'Nasdaq 100 · Tecnología e Innovación',
    groupBy: 'Industria',
    items: [
      { s: 'AAPL', n: 'Apple', g: 'Hardware & Consumo', w: 3400 },
      { s: 'MSFT', n: 'Microsoft', g: 'Software & Cloud', w: 3200 },
      { s: 'NVDA', n: 'NVIDIA', g: 'Semiconductores', w: 3300 },
      { s: 'AVGO', n: 'Broadcom', g: 'Semiconductores', w: 950 },
      { s: 'AMD', n: 'AMD', g: 'Semiconductores', w: 260 },
      { s: 'MU', n: 'Micron', g: 'Semiconductores', w: 450 },
      { s: 'ASML', n: 'ASML', g: 'Semiconductores', w: 310 },
      { s: 'QCOM', n: 'Qualcomm', g: 'Semiconductores', w: 185 },
      { s: 'TXN', n: 'Texas Instruments', g: 'Semiconductores', w: 175 },
      { s: 'AMAT', n: 'Applied Materials', g: 'Semiconductores', w: 160 },
      { s: 'LRCX', n: 'Lam Research', g: 'Semiconductores', w: 120 },
      { s: 'KLAC', n: 'KLA Corp', g: 'Semiconductores', w: 115 },
      { s: 'INTC', n: 'Intel', g: 'Semiconductores', w: 110 },
      { s: 'ARM', n: 'Arm Holdings', g: 'Semiconductores', w: 150 },
      { s: 'GOOGL', n: 'Alphabet', g: 'Internet & Medios', w: 2500 },
      { s: 'META', n: 'Meta Platforms', g: 'Internet & Medios', w: 1650 },
      { s: 'AMZN', n: 'Amazon', g: 'Comercio & Cloud', w: 2400 },
      { s: 'MELI', n: 'MercadoLibre', g: 'Comercio & Cloud', w: 105 },
      { s: 'BKNG', n: 'Booking', g: 'Comercio & Cloud', w: 165 },
      { s: 'NFLX', n: 'Netflix', g: 'Internet & Medios', w: 380 },
      { s: 'PANW', n: 'Palo Alto Net.', g: 'Ciberseguridad & SaaS', w: 140 },
      { s: 'CRWD', n: 'CrowdStrike', g: 'Ciberseguridad & SaaS', w: 105 },
      { s: 'FTNT', n: 'Fortinet', g: 'Ciberseguridad & SaaS', w: 80 },
      { s: 'PLTR', n: 'Palantir', g: 'Software & Cloud', w: 190 },
      { s: 'ADBE', n: 'Adobe', g: 'Software & Cloud', w: 210 },
      { s: 'INTU', n: 'Intuit', g: 'Software & Cloud', w: 180 },
      { s: 'SNPS', n: 'Synopsys', g: 'Software & Cloud', w: 85 },
      { s: 'TSLA', n: 'Tesla', g: 'Hardware & Consumo', w: 1100 },
      { s: 'COST', n: 'Costco', g: 'Hardware & Consumo', w: 410 },
      { s: 'PEP', n: 'PepsiCo', g: 'Hardware & Consumo', w: 215 },
      { s: 'ISRG', n: 'Intuitive Surgical', g: 'Biotec & Salud', w: 195 },
      { s: 'AMGN', n: 'Amgen', g: 'Biotec & Salud', w: 160 },
      { s: 'GILD', n: 'Gilead', g: 'Biotec & Salud', w: 120 },
      { s: 'VRTX', n: 'Vertex Pharma', g: 'Biotec & Salud', w: 115 }
    ]
  },

  dow30: {
    title: 'Dow Jones Industrial Average (30 empresas)',
    groupBy: 'Sector',
    items: [
      { s: 'AAPL', n: 'Apple', g: 'Tecnología', w: 3400 },
      { s: 'MSFT', n: 'Microsoft', g: 'Tecnología', w: 3200 },
      { s: 'NVDA', n: 'NVIDIA', g: 'Tecnología', w: 3300 },
      { s: 'CRM', n: 'Salesforce', g: 'Tecnología', w: 310 },
      { s: 'CSCO', n: 'Cisco', g: 'Tecnología', w: 240 },
      { s: 'IBM', n: 'IBM', g: 'Tecnología', w: 220 },
      { s: 'AMZN', n: 'Amazon', g: 'Consumo', w: 2400 },
      { s: 'WMT', n: 'Walmart', g: 'Consumo', w: 740 },
      { s: 'HD', n: 'Home Depot', g: 'Consumo', w: 400 },
      { s: 'PG', n: 'Procter & Gamble', g: 'Consumo', w: 390 },
      { s: 'KO', n: 'Coca-Cola', g: 'Consumo', w: 275 },
      { s: 'MCD', n: 'McDonald\'s', g: 'Consumo', w: 215 },
      { s: 'NKE', n: 'Nike', g: 'Consumo', w: 120 },
      { s: 'DIS', n: 'Disney', g: 'Comunicación', w: 205 },
      { s: 'VZ', n: 'Verizon', g: 'Comunicación', w: 175 },
      { s: 'JPM', n: 'JPMorgan', g: 'Financiero', w: 720 },
      { s: 'V', n: 'Visa', g: 'Financiero', w: 620 },
      { s: 'AXP', n: 'American Express', g: 'Financiero', w: 210 },
      { s: 'GS', n: 'Goldman Sachs', g: 'Financiero', w: 185 },
      { s: 'TRV', n: 'Travelers', g: 'Financiero', w: 60 },
      { s: 'UNH', n: 'UnitedHealth', g: 'Salud', w: 480 },
      { s: 'JNJ', n: 'Johnson & Johnson', g: 'Salud', w: 380 },
      { s: 'MRK', n: 'Merck', g: 'Salud', w: 260 },
      { s: 'AMGN', n: 'Amgen', g: 'Salud', w: 160 },
      { s: 'CAT', n: 'Caterpillar', g: 'Industrial', w: 185 },
      { s: 'HON', n: 'Honeywell', g: 'Industrial', w: 145 },
      { s: 'BA', n: 'Boeing', g: 'Industrial', w: 130 },
      { s: 'MMM', n: '3M', g: 'Industrial', w: 75 },
      { s: 'SHW', n: 'Sherwin-Williams', g: 'Materiales', w: 92 },
      { s: 'CVX', n: 'Chevron', g: 'Energía', w: 280 }
    ]
  },

  bmv: {
    title: 'BMV IPC México · Principales Emisoras (.MX)',
    groupBy: 'Sector',
    items: [
      // Consumo y Retail
      { s: 'WALMEX.MX', n: 'Wal-Mart México', g: 'Consumo y Retail', w: 48 },
      { s: 'FEMSAUBD.MX', n: 'FEMSA', g: 'Consumo y Retail', w: 32 },
      { s: 'AC.MX', n: 'Arca Continental', g: 'Consumo y Retail', w: 18 },
      { s: 'KOFUBL.MX', n: 'Coca-Cola FEMSA', g: 'Consumo y Retail', w: 19 },
      { s: 'BIMBOA.MX', n: 'Grupo Bimbo', g: 'Consumo y Retail', w: 15 },
      { s: 'GRUMAB.MX', n: 'Gruma', g: 'Consumo y Retail', w: 7 },
      { s: 'CHDRAUIB.MX', n: 'Chedraui', g: 'Consumo y Retail', w: 7 },
      { s: 'KIMBERA.MX', n: 'Kimberly-Clark MX', g: 'Consumo y Retail', w: 6 },
      { s: 'CUERVO.MX', n: 'Becle (Cuervo)', g: 'Consumo y Retail', w: 5 },
      { s: 'LABB.MX', n: 'Genomma Lab', g: 'Consumo y Retail', w: 1.8 },
      // Financiero
      { s: 'GFNORTEO.MX', n: 'Banorte', g: 'Financiero', w: 24 },
      { s: 'GFINBURO.MX', n: 'Inbursa', g: 'Financiero', w: 16 },
      { s: 'BBAJIOO.MX', n: 'BanBajío', g: 'Financiero', w: 4 },
      { s: 'GENTERA.MX', n: 'Gentera', g: 'Financiero', w: 3 },
      { s: 'BOLSAA.MX', n: 'Bolsa Mexicana', g: 'Financiero', w: 1.5 },
      // Materiales y Minería
      { s: 'GMEXICOB.MX', n: 'Grupo México', g: 'Materiales y Minería', w: 46 },
      { s: 'CEMEXCPO.MX', n: 'CEMEX', g: 'Materiales y Minería', w: 12 },
      { s: 'GCC.MX', n: 'GCC', g: 'Materiales y Minería', w: 3.5 },
      { s: 'ORBIA.MX', n: 'Orbia', g: 'Materiales y Minería', w: 2.5 },
      // Telecom y Medios
      { s: 'AMXB.MX', n: 'América Móvil', g: 'Telecom y Medios', w: 52 },
      { s: 'MEGACPO.MX', n: 'Megacable', g: 'Telecom y Medios', w: 2.2 },
      // Aeropuertos e Industrial
      { s: 'GAPB.MX', n: 'Aeropuertos GAP', g: 'Aeropuertos e Ind.', w: 10 },
      { s: 'ASURB.MX', n: 'Aeropuertos ASUR', g: 'Aeropuertos e Ind.', w: 9 },
      { s: 'OMAB.MX', n: 'Aeropuertos OMA', g: 'Aeropuertos e Ind.', w: 4.5 },
      { s: 'GCARSOA1.MX', n: 'Grupo Carso', g: 'Aeropuertos e Ind.', w: 14 },
      { s: 'PINFRA.MX', n: 'Pinfra', g: 'Aeropuertos e Ind.', w: 4 },
      { s: 'ALFAA.MX', n: 'Alfa', g: 'Aeropuertos e Ind.', w: 4 }
    ]
  },

  world: {
    title: 'ADRs Mundo · Empresas Internacionales por País',
    groupBy: 'País',
    items: [
      // México
      { s: 'AMX', n: 'América Móvil', g: 'México', w: 52 },
      { s: 'FMX', n: 'FEMSA', g: 'México', w: 32 },
      { s: 'CX', n: 'CEMEX', g: 'México', w: 12 },
      { s: 'PAC', n: 'GAP Aeropuertos', g: 'México', w: 10 },
      { s: 'ASR', n: 'ASUR Aeropuertos', g: 'México', w: 9 },
      { s: 'KOF', n: 'Coca-Cola FEMSA', g: 'México', w: 19 },
      // Latinoamérica (Brasil / Arg)
      { s: 'MELI', n: 'MercadoLibre', g: 'Latinoamérica', w: 105 },
      { s: 'NU', n: 'Nu Holdings', g: 'Latinoamérica', w: 62 },
      { s: 'PBR', n: 'Petrobras', g: 'Latinoamérica', w: 85 },
      { s: 'VALE', n: 'Vale', g: 'Latinoamérica', w: 45 },
      { s: 'ITUB', n: 'Itaú Unibanco', g: 'Latinoamérica', w: 58 },
      { s: 'ABEV', n: 'Ambev', g: 'Latinoamérica', w: 35 },
      // Canadá
      { s: 'RY', n: 'Royal Bank Canada', g: 'Canadá', w: 185 },
      { s: 'TD', n: 'TD Bank', g: 'Canadá', w: 115 },
      { s: 'SHOP', n: 'Shopify', g: 'Canadá', w: 145 },
      { s: 'CNQ', n: 'Canadian Nat. Res.', g: 'Canadá', w: 75 },
      // Europa
      { s: 'ASML', n: 'ASML (Países Bajos)', g: 'Europa', w: 310 },
      { s: 'NVO', n: 'Novo Nordisk (DK)', g: 'Europa', w: 340 },
      { s: 'SAP', n: 'SAP (Alemania)', g: 'Europa', w: 290 },
      { s: 'SHEL', n: 'Shell (UK)', g: 'Europa', w: 210 },
      { s: 'AZN', n: 'AstraZeneca (UK)', g: 'Europa', w: 220 },
      { s: 'HSBC', n: 'HSBC (UK)', g: 'Europa', w: 175 },
      { s: 'TTE', n: 'TotalEnergies (FR)', g: 'Europa', w: 145 },
      { s: 'UBS', n: 'UBS (Suiza)', g: 'Europa', w: 105 },
      // Asia y Oceanía
      { s: 'TSM', n: 'TSMC (Taiwán)', g: 'Asia-Pacífico', w: 1050 },
      { s: 'TM', n: 'Toyota (Japón)', g: 'Asia-Pacífico', w: 260 },
      { s: 'BABA', n: 'Alibaba (China)', g: 'Asia-Pacífico', w: 215 },
      { s: 'PDD', n: 'PDD Holdings (China)', g: 'Asia-Pacífico', w: 165 },
      { s: 'SONY', n: 'Sony (Japón)', g: 'Asia-Pacífico', w: 120 },
      { s: 'MUFG', n: 'Mitsubishi UFJ (JP)', g: 'Asia-Pacífico', w: 145 },
      { s: 'BHP', n: 'BHP Group (Australia)', g: 'Asia-Pacífico', w: 135 },
      { s: 'INFY', n: 'Infosys (India)', g: 'Asia-Pacífico', w: 90 }
    ]
  }
};

const TF_CONFIG = {
  '1d': { range: '5d', interval: '1d', mode: 'last2' },
  '1w': { range: '5d', interval: '1d', mode: 'span' },
  '1m': { range: '1mo', interval: '1d', mode: 'span' },
  '3m': { range: '3mo', interval: '1d', mode: 'span' },
  'ytd': { range: 'ytd', interval: '1d', mode: 'span' },
  '1y': { range: '1y', interval: '1wk', mode: 'span' }
};

async function fetchSparkBatch(symbols, cfg) {
  const url = `https://query1.finance.yahoo.com/v8/finance/spark?symbols=${encodeURIComponent(symbols.join(','))}&range=${cfg.range}&interval=${cfg.interval}`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: ctrl.signal });
    if (!res.ok) return {};
    const json = await res.json();
    const out = {};
    // Soporta respuesta { spark: { result: [...] } } o mapa directo por símbolo
    const list = Array.isArray(json?.spark?.result)
      ? json.spark.result.map((r) => ({ sym: r.symbol, closes: r.response?.[0]?.indicators?.quote?.[0]?.close, meta: r.response?.[0]?.meta }))
      : Object.entries(json || {}).map(([sym, val]) => ({ sym, closes: val?.close, meta: val }));

    for (const entry of list) {
      if (!entry.sym) continue;
      const valid = (entry.closes || []).filter((v) => v != null && Number.isFinite(v));
      if (!valid.length) continue;
      const last = valid[valid.length - 1];
      let base = valid[0];
      if (cfg.mode === 'last2') {
        base = valid.length >= 2 ? valid[valid.length - 2] : (entry.meta?.previousClose ?? entry.meta?.chartPreviousClose ?? last);
      }
      const chgPct = base > 0 ? ((last - base) / base) * 100 : 0;
      out[entry.sym.toUpperCase()] = {
        price: Number(last.toFixed(2)),
        changePct: Number(chgPct.toFixed(2))
      };
    }
    return out;
  } catch {
    return {};
  } finally {
    clearTimeout(t);
  }
}

export default async (req) => {
  const url = new URL(req.url);
  const indexKey = (url.searchParams.get('index') || 'sp500').toLowerCase();
  const tfKey = (url.searchParams.get('tf') || '1d').toLowerCase();

  const universe = UNIVERSES[indexKey] || UNIVERSES.sp500;
  const cfg = TF_CONFIG[tfKey] || TF_CONFIG['1d'];

  // Dividir en lotes de 18 símbolos para llamadas ultra-rápidas en paralelo
  const allSyms = universe.items.map((x) => x.s);
  const batches = [];
  for (let i = 0; i < allSyms.length; i += 18) {
    batches.push(allSyms.slice(i, i + 18));
  }

  const batchResults = await Promise.all(batches.map((b) => fetchSparkBatch(b, cfg)));
  const quoteMap = Object.assign({}, ...batchResults);

  // Fallback puntual para símbolos que no vinieron en spark (ej. algunos .MX)
  const missing = universe.items.filter((x) => !quoteMap[x.s.toUpperCase()]).slice(0, 6);
  if (missing.length) {
    await Promise.all(missing.map(async (m) => {
      const ch = await fetchYahooChart(m.s, cfg.range);
      if (ch && ch.points && ch.points.length) {
        const last = ch.points[ch.points.length - 1].close;
        const base = cfg.mode === 'last2'
          ? (ch.points.length >= 2 ? ch.points[ch.points.length - 2].close : (ch.prevClose || last))
          : ch.points[0].close;
        quoteMap[m.s.toUpperCase()] = {
          price: Number(last.toFixed(2)),
          changePct: base > 0 ? Number((((last - base) / base) * 100).toFixed(2)) : 0
        };
      }
    }));
  }

  const items = universe.items.map((it) => {
    const q = quoteMap[it.s.toUpperCase()] || null;
    return {
      symbol: it.s,
      name: it.n,
      group: it.g,
      weight: it.w,
      currency: it.s.endsWith('.MX') ? 'MXN' : 'USD',
      price: q ? q.price : null,
      changePct: q ? q.changePct : null
    };
  }).filter((x) => x.price != null);

  const upCount = items.filter((x) => x.changePct > 0).length;
  const downCount = items.filter((x) => x.changePct < 0).length;
  const sorted = items.slice().sort((a, b) => b.changePct - a.changePct);

  const payload = {
    index: indexKey in UNIVERSES ? indexKey : 'sp500',
    title: universe.title,
    groupBy: universe.groupBy,
    tf: tfKey in TF_CONFIG ? tfKey : '1d',
    fetchedAt: new Date().toISOString(),
    source: 'Yahoo Finance (en vivo)',
    stats: {
      total: items.length,
      up: upCount,
      down: downCount,
      flat: items.length - upCount - downCount,
      best: sorted[0] || null,
      worst: sorted[sorted.length - 1] || null
    },
    items
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=900',
      'Netlify-Vary': 'query=index|tf'
    }
  });
};

export const config = {
  path: '/api/heatmap'
};
