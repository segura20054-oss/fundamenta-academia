/* ==========================================================================
   GET /api/heatmap?index=sp500&tf=1d · Mapa de Calor Profesional Completo
   Índices completos:
     - sp500      : S&P 500 Completo (503 emisoras oficiales GICS)
     - nasdaq100  : Nasdaq 100 Completo (101 emisoras oficiales)
     - dow30      : Dow Jones 30 Completo (30 emisoras)
     - bmv        : BMV México Completo (107 emisoras: IPC + Bolsa + FIBRAs + ETFs)
     - indices    : Índices Mundiales Principales (25 índices bursátiles por país)
     - world      : Líderes Globales / ADRs por País (61 emisoras internacionales)
   ========================================================================== */
import { fetchYahooBatchQuotes } from './lib/providers.mjs';
import {
  SP500_FULL,
  NASDAQ100_FULL,
  DOW30_FULL,
  BMV_FULL,
  WORLD_INDICES_FULL,
  WORLD_ADRS_FULL
} from './lib/universes.mjs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const UNIVERSES = {
  sp500: { title: `S&P 500 Completo (${SP500_FULL.length} empresas)`, groupBy: 'Sector', items: SP500_FULL },
  nasdaq100: { title: `Nasdaq 100 Completo (${NASDAQ100_FULL.length} empresas)`, groupBy: 'Sector', items: NASDAQ100_FULL },
  dow30: { title: 'Dow Jones 30 Completo (30 empresas)', groupBy: 'Sector', items: DOW30_FULL },
  bmv: { title: `BMV México Completo (${BMV_FULL.length} emisoras)`, groupBy: 'Sector', items: BMV_FULL },
  indices: { title: 'Índices Bursátiles Mundiales por País (25 índices)', groupBy: 'Región', items: WORLD_INDICES_FULL },
  world: { title: `Líderes Internacionales y ADRs por País (${WORLD_ADRS_FULL.length} empresas)`, groupBy: 'País / Índice', items: WORLD_ADRS_FULL }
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
      } else if (cfg.range === 'ytd' && entry.meta?.chartPreviousClose > 0) {
        base = entry.meta.chartPreviousClose;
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
  const allSyms = universe.items.map((x) => x.s);
  const quoteMap = {};

  // Ruta ultra-rápida (~500ms para 503 acciones) en 1D y 1Y usando Yahoo v7 batch quote
  if (tfKey === '1d' || tfKey === '1y') {
    const v7List = await fetchYahooBatchQuotes(allSyms);
    for (const q of v7List) {
      if (!q?.symbol || q.regularMarketPrice == null) continue;
      // Yahoo v7 devuelve regularMarketChangePercent y fiftyTwoWeekChangePercent YA en puntos porcentuales (ej. 26.27 = +26.27%)
      const rawPct = tfKey === '1d'
        ? q.regularMarketChangePercent
        : (q.fiftyTwoWeekChangePercent != null ? q.fiftyTwoWeekChangePercent : null);
      if (rawPct == null && tfKey === '1y') continue;
      const liveCapUsdB = q.marketCap
        ? (q.currency === 'MXN' ? q.marketCap / 19e9 : q.marketCap / 1e9)
        : null;
      quoteMap[q.symbol.toUpperCase()] = {
        price: Number(Number(q.regularMarketPrice).toFixed(2)),
        changePct: Number(Number(rawPct || 0).toFixed(2)),
        liveWeight: liveCapUsdB && liveCapUsdB > 0 ? Number(liveCapUsdB.toFixed(2)) : null,
        currency: q.currency || null
      };
    }
  }

  // Para 1w, 1m, 3m, ytd (o faltantes en 1d/1y), usar spark en lotes paralelos de 20
  const missingSyms = allSyms.filter((s) => !quoteMap[s.toUpperCase()]);
  if (missingSyms.length) {
    const batches = [];
    for (let i = 0; i < missingSyms.length; i += 20) {
      batches.push(missingSyms.slice(i, i + 20));
    }
    // Ejecutar en olas de 14 lotes paralelos para máxima estabilidad
    for (let w = 0; w < batches.length; w += 14) {
      const wave = batches.slice(w, w + 14);
      const resWave = await Promise.all(wave.map((b) => fetchSparkBatch(b, cfg)));
      Object.assign(quoteMap, ...resWave);
    }
  }

  const items = universe.items.map((it) => {
    const q = quoteMap[it.s.toUpperCase()] || null;
    return {
      symbol: it.s,
      name: it.n,
      group: it.g,
      weight: q?.liveWeight || it.w,
      currency: q?.currency || (it.s.endsWith('.MX') ? 'MXN' : (it.s.startsWith('^') ? 'PTS' : 'USD')),
      isIndex: it.s.startsWith('^') || it.s === '000001.SS',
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
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=300, stale-while-revalidate=1200',
      'Netlify-Vary': 'query=index|tf'
    }
  });
};

export const config = {
  path: '/api/heatmap'
};
