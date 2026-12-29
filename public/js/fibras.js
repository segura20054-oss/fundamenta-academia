/* ==========================================================================
   FUNDAMENTA · Fibrómetro Consolidado v2 (23 FIBRAs y FIBRAs E · BMV/BIVA)
   - Precios CBFI, 1D, Semanal (5D), YTD, NAV/P/VL y Benchmarks (IPC, FIBRATC14, USD/MXN)
   - Tasa CETES 28d editable con Spread Neto vs. CETES en vivo
   - Tabla Maestra editable + NAV x CBFI (% Desc./Premio) + Rankings # Bruto/# Neto
   - Vista Desempeño Semanal y YTD vs. Benchmarks (gráfica + tabla)
   - Calculadora Dual: Capital -> Renta Neta  y  Meta Mensual -> Capital Necesario
   - Comparador Cara a Cara (2 a 4 FIBRAs) + Clasificador 3 columnas + 3 Gráficos SVG
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'fundamenta_fibras_user_v2';
  var CETES_KEY = 'fundamenta_fibras_cetes_v1';
  var SEGMENTS = [
    'Todos', 'Industrial', 'Comercial / Mixto', 'Diversificado',
    'Hotelero', 'Hipotecario', 'Habitacional', 'Educativo / Storage',
    'FIBRA E · Infraestructura'
  ];
  var SECTOR_OPTIONS = [
    'Industrial', 'Industrial / Comercial', 'Industrial / Oficinas', 'Industrial / Agro',
    'Comercial / Retail', 'Comercial / Oficinas', 'Mixto / Comercial',
    'Diversificado', 'Hotelero', 'Hipotecario', 'Habitacional',
    'Educativo', 'Auto-almacenaje', 'FIBRA E · Energía', 'FIBRA E · Autopistas'
  ];
  var REC_OPTIONS = ['Compra', 'Mantener', 'Venta', 'Sin cobertura'];
  var SECTOR_COLORS = {
    'Industrial': '#2563EB',
    'Comercial / Mixto': '#0F766E',
    'Diversificado': '#7C3AED',
    'Hotelero': '#D97706',
    'Hipotecario': '#059669',
    'Habitacional': '#DB2777',
    'Educativo / Storage': '#EA580C',
    'FIBRA E · Infraestructura': '#0284C7'
  };

  var state = {
    baseData: [],
    rows: [],
    liveQuotes: {},
    benchmarks: {
      ipc: { label: 'IPC México', symbol: '^MXX', price: null, weekChangePct: null, ytdPct: null },
      fibraIdx: { label: 'Índice FIBRAs', symbol: 'FIBRATC14', price: null, weekChangePct: null, ytdPct: null },
      usdMxn: { label: 'Dólar (USD/MXN)', symbol: 'MXN=X', price: null, weekChangePct: null, ytdPct: null }
    },
    cetes28: 6.20,
    priceMode: 'live', // 'live' | 'base'
    excludeExtra: true,
    search: '',
    recFilter: 'all',
    stratFilter: 'all',
    segFilter: 'Todos',
    sortKey: 'yAnualNeto',
    sortDir: 'desc',
    perfMode: 'ytd', // 'ytd' | 'week'
    yieldOrder: 'neto', // 'bruto' | 'neto'
    barView: 'fin', // 'fin' | 'po'
    calcMode: 'capital', // 'capital' | 'goal'
    calcAmount: 100000,
    calcGoalMonth: 10000,
    calcSelection: '__BASKET__',
    compareTickers: ['FIBRAPL14', 'FMTY14', 'NEXT25', 'FCFE18'],
    statusMsg: '',
    liveFetchedAt: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function r2(n) { return Math.round(n * 100) / 100; }
  function r4(n) { return Math.round(n * 10000) / 10000; }

  function numOrNull(v) {
    if (v === '' || v == null) return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  function fmtMxn(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtPct(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return v.toFixed(d) + '%';
  }

  function fmtSignedPct(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d) + '%';
  }

  function fmtM(v) {
    if (v == null || !isFinite(v)) return '—';
    return '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'M';
  }

  function median(arr) {
    if (!arr.length) return null;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function avg(arr) {
    if (!arr.length) return null;
    return arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
  }

  function inferSegments(sector) {
    var s = String(sector || '').toLowerCase();
    var out = [];
    if (s.indexOf('fibra e') >= 0 || s.indexOf('energ') >= 0 || s.indexOf('autopist') >= 0 || s.indexOf('infra') >= 0) out.push('FIBRA E · Infraestructura');
    if (s.indexOf('educa') >= 0 || s.indexOf('almacen') >= 0 || s.indexOf('storage') >= 0) out.push('Educativo / Storage');
    if (s.indexOf('industrial') >= 0 || s.indexOf('agro') >= 0) out.push('Industrial');
    if (s.indexOf('comercial') >= 0 || s.indexOf('retail') >= 0 || s.indexOf('oficina') >= 0 || s.indexOf('mixto') >= 0) out.push('Comercial / Mixto');
    if (s.indexOf('diversificado') >= 0) out.push('Diversificado');
    if (s.indexOf('hotel') >= 0) out.push('Hotelero');
    if (s.indexOf('hipotec') >= 0) out.push('Hipotecario');
    if (s.indexOf('habitac') >= 0 || s.indexOf('vivienda') >= 0) out.push('Habitacional');
    return out.length ? out : ['Diversificado'];
  }

  function effectivePrice(row) {
    if (state.priceMode === 'live' && !row._priceEdited) {
      var lq = state.liveQuotes[row.ticker];
      if (lq && lq.price != null && lq.price > 0) return lq.price;
    }
    return row.precio_cbfi;
  }

  function effectiveNav(row, lq) {
    var manual = numOrNull(row.nav_cbfi);
    if (manual != null && manual > 0) return manual;
    if (lq && lq.bookValue != null && lq.bookValue > 0) return lq.bookValue;
    return null;
  }

  /* ---------------- MOTOR MATEMÁTICO (NAV, ISR, YIELDS, SPREAD CETES) ---------------- */
  function computeRow(row) {
    var price = effectivePrice(row);
    var lq = state.liveQuotes[row.ticker] || {};
    var rf = Math.max(0, Number(row.rf_cbfi) || 0);
    var rc = Math.max(0, Number(row.rc_cbfi) || 0);
    var freq = Number(row.frecuencia_anual) || 4;

    var distBruta = r4(rf + rc);
    var isr = r4(rf * 0.30);
    var distNeta = r4(distBruta - isr);

    var yTrimBruto = (price && price > 0) ? (distBruta / price) * 100 : null;
    var yAnualBruto = yTrimBruto != null ? yTrimBruto * freq : null;
    var yTrimNeto = (price && price > 0) ? (distNeta / price) * 100 : null;
    var yAnualNeto = yTrimNeto != null ? yTrimNeto * freq : null;
    var spreadCetes = yAnualNeto != null ? (yAnualNeto - state.cetes28) : null;

    var nav = effectiveNav(row, lq);
    var navDiscPct = (price && price > 0 && nav && nav > 0) ? ((price - nav) / nav) * 100 : null;
    var pb = (price && price > 0 && nav && nav > 0) ? (price / nav) : (lq.pb != null ? lq.pb : null);

    var ing = numOrNull(row.ingresos_m_mxn);
    var noi = numOrNull(row.noi_m_mxn);
    var ffo = numOrNull(row.ffo_m_mxn);
    var margenNoi = (ing && ing > 0 && noi != null) ? (noi / ing) * 100 : null;
    var margenFfo = (ing && ing > 0 && ffo != null) ? (ffo / ing) * 100 : null;

    var po = numOrNull(row.precio_objetivo);
    var upside = (price && price > 0 && po != null && po > 0) ? ((po - price) / price) * 100 : null;

    var tier = 'low';
    if (yAnualBruto != null && yAnualBruto >= 6.5) tier = 'high';
    else if (yAnualBruto != null && yAnualBruto >= 3.0) tier = 'mod';

    var segs = Array.isArray(row.segmentos_filtro) && row.segmentos_filtro.length
      ? row.segmentos_filtro : inferSegments(row.sector);

    return {
      raw: row,
      ticker: row.ticker,
      yahoo: row.yahoo || (row.ticker + '.MX'),
      price: price,
      nav: nav,
      navDiscPct: navDiscPct,
      changePct: lq.changePct != null ? lq.changePct : null,
      weekPrevPrice: lq.weekPrevPrice != null ? lq.weekPrevPrice : null,
      weekChangePct: lq.weekChangePct != null ? lq.weekChangePct : null,
      ytdStartPrice: lq.ytdStartPrice != null ? lq.ytdStartPrice : null,
      ytdPct: lq.ytdPct != null ? lq.ytdPct : null,
      pb: pb,
      rf: rf,
      rc: rc,
      rcPct: distBruta > 0 ? (rc / distBruta) * 100 : 0,
      distBruta: distBruta,
      isr: isr,
      distNeta: distNeta,
      yTrimBruto: yTrimBruto,
      yAnualBruto: yAnualBruto,
      yTrimNeto: yTrimNeto,
      yAnualNeto: yAnualNeto,
      spreadCetes: spreadCetes,
      rankBruto: null,
      rankNeto: null,
      ing: ing,
      noi: noi,
      ffo: ffo,
      margenNoi: margenNoi,
      margenFfo: margenFfo,
      ocup: numOrNull(row.ocupacion_pct),
      ltv: numOrNull(row.ltv_pct),
      po: po,
      upside: upside,
      tier: tier,
      segs: segs,
      primarySeg: segs[0] || 'Diversificado',
      isExtra: Boolean(row.es_extraordinario),
      isFibraE: Boolean(row.es_fibra_e)
    };
  }

  function assignRankings(allComp) {
    var eligible = allComp.filter(function (c) {
      if (state.excludeExtra && c.isExtra) return false;
      return c.yAnualBruto != null && c.yAnualBruto > 0;
    });
    eligible.slice().sort(function (a, b) { return b.yAnualBruto - a.yAnualBruto; })
      .forEach(function (c, i) { c.rankBruto = i + 1; });
    eligible.slice().sort(function (a, b) { return b.yAnualNeto - a.yAnualNeto; })
      .forEach(function (c, i) { c.rankNeto = i + 1; });
  }

  function getFilteredComputed(allComp) {
    var q = state.search.trim().toLowerCase();
    var list = allComp.filter(function (c) {
      if (q) {
        var hay = (c.ticker + ' ' + c.raw.nombre + ' ' + c.raw.sector + ' ' + c.raw.recomendacion + ' ' + (c.raw.nota || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (state.recFilter !== 'all' && c.raw.recomendacion !== state.recFilter) return false;
      if (state.stratFilter !== 'all' && c.tier !== state.stratFilter) return false;
      if (state.segFilter !== 'Todos' && c.segs.indexOf(state.segFilter) < 0) return false;
      return true;
    });

    var dir = state.sortDir === 'desc' ? -1 : 1;
    list.sort(function (a, b) {
      var va, vb;
      if (state.sortKey === 'ticker') return a.ticker.localeCompare(b.ticker) * dir;
      if (state.sortKey === 'precio_cbfi') { va = a.price; vb = b.price; }
      else if (state.sortKey === 'navDiscPct') { va = a.navDiscPct; vb = b.navDiscPct; }
      else if (state.sortKey === 'weekChangePct') { va = a.weekChangePct; vb = b.weekChangePct; }
      else if (state.sortKey === 'ytdPct') { va = a.ytdPct; vb = b.ytdPct; }
      else if (state.sortKey === 'yAnualNeto') { va = a.yAnualNeto; vb = b.yAnualNeto; }
      else if (state.sortKey === 'yAnualBruto') { va = a.yAnualBruto; vb = b.yAnualBruto; }
      else if (state.sortKey === 'spreadCetes') { va = a.spreadCetes; vb = b.spreadCetes; }
      else if (state.sortKey === 'rankNeto') { va = a.rankNeto; vb = b.rankNeto; }
      else if (state.sortKey === 'ocup') { va = a.ocup; vb = b.ocup; }
      else if (state.sortKey === 'ltv') { va = a.ltv; vb = b.ltv; }
      else if (state.sortKey === 'pb') { va = a.pb; vb = b.pb; }
      else if (state.sortKey === 'upside') { va = a.upside; vb = b.upside; }
      else { va = a.yAnualNeto; vb = b.yAnualNeto; }
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      return (va - vb) * dir;
    });
    return list;
  }

  function saveUserRows() {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.rows)); } catch (e) {}
  }

  function loadUserRows() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch (e) { return null; }
  }

  function loadSavedCetes(fallback) {
    try {
      var raw = global.localStorage.getItem(CETES_KEY);
      if (raw === null || raw === '') return fallback;
      var v = Number(raw);
      if (isFinite(v) && v >= 0 && v <= 30) return v;
    } catch (e) {}
    return fallback;
  }

  function setStatus(msg) {
    state.statusMsg = msg;
    var el = document.getElementById('fib-status-slot');
    if (el) { el.textContent = msg; el.hidden = !msg; }
  }

  /* ---------------- CARGA INICIAL + PRECIOS Y BENCHMARKS EN VIVO ---------------- */
  function fetchLiveQuotes(forceFresh) {
    var pill = document.getElementById('fib-live-status');
    var btn = document.getElementById('fib-refresh-btn');
    if (global.location.protocol === 'file:') {
      if (pill) pill.textContent = 'Modo local · Precios 3T26';
      return;
    }
    var btnLbl = btn ? btn.querySelector('span') : null;
    if (btn) {
      btn.disabled = true;
      if (btnLbl) btnLbl.textContent = 'Actualizando…';
    }
    var tickers = state.rows.map(function (r) { return r.ticker; }).join(',');
    var url = '/api/fibras?tickers=' + encodeURIComponent(tickers) + (forceFresh ? '&fresh=1&_t=' + Date.now() : '');
    var req = (global.FundamentaData && !forceFresh)
      ? global.FundamentaData.fetchQueued(url, { cacheKey: 'fibras:live:v2:' + tickers })
      : global.fetch(url).then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); });

    req.then(function (res) {
      if (res && res.ok && res.body && res.body.quotes) {
        state.liveQuotes = res.body.quotes;
        if (res.body.benchmarks) {
          state.benchmarks = Object.assign({}, state.benchmarks, res.body.benchmarks);
        }
        state.liveFetchedAt = res.body.fetchedAt;
        var tStr = res.body.fetchedAt ? new Date(res.body.fetchedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '';
        if (pill) pill.textContent = 'En vivo: ' + res.body.loadedCount + '/' + res.body.totalRequested + ' BMV · ' + tStr;
        renderAll();
      } else if (pill) {
        pill.textContent = 'Corte 3T26 (BMV sin respuesta)';
      }
    }).catch(function () {
      if (pill) pill.textContent = 'Corte 3T26 (modo respaldo)';
    }).finally(function () {
      if (btn) {
        btn.disabled = false;
        if (btnLbl) btnLbl.textContent = 'Actualizar';
      }
    });
  }

  function init() {
    global.fetch('data/fibras-base.json').then(function (r) { return r.json(); }).then(function (json) {
      state.baseData = (json && Array.isArray(json.fibras)) ? json.fibras : [];
      var defaultCetes = (json && json.metadata && json.metadata.cetes_28d_pct) ? json.metadata.cetes_28d_pct : 6.20;
      state.cetes28 = loadSavedCetes(defaultCetes);
      var saved = loadUserRows();
      state.rows = saved ? saved : JSON.parse(JSON.stringify(state.baseData));
      wireHeroControls();
      renderAll();
      fetchLiveQuotes(false);
    }).catch(function () {
      var app = document.getElementById('fib-app');
      if (app) app.innerHTML = '<div class="card"><p style="margin:0;color:var(--sig-red)">No se pudo cargar la base de datos de FIBRAs (data/fibras-base.json).</p></div>';
    });
  }

  function wireHeroControls() {
    var bLive = document.getElementById('fib-mode-live');
    var bBase = document.getElementById('fib-mode-base');
    var bRef = document.getElementById('fib-refresh-btn');
    var chkEx = document.getElementById('fib-excl-extra');

    if (bLive) bLive.addEventListener('click', function () {
      state.priceMode = 'live';
      bLive.classList.add('active'); bLive.setAttribute('aria-pressed', 'true');
      if (bBase) { bBase.classList.remove('active'); bBase.setAttribute('aria-pressed', 'false'); }
      renderAll();
    });
    if (bBase) bBase.addEventListener('click', function () {
      state.priceMode = 'base';
      bBase.classList.add('active'); bBase.setAttribute('aria-pressed', 'true');
      if (bLive) { bLive.classList.remove('active'); bLive.setAttribute('aria-pressed', 'false'); }
      renderAll();
    });
    if (bRef) bRef.addEventListener('click', function () {
      if (global.FundamentaData && global.FundamentaData.invalidatePrefix) {
        global.FundamentaData.invalidatePrefix('fibras:');
      }
      fetchLiveQuotes(true);
    });
    if (chkEx) chkEx.addEventListener('change', function () {
      state.excludeExtra = chkEx.checked;
      renderAll();
    });
  }

  /* ---------------- BARRA MACRO & BENCHMARKS EN VIVO ---------------- */
  function buildMacroBarHtml(statsPool) {
    var ipc = state.benchmarks.ipc || {};
    var fidx = state.benchmarks.fibraIdx || {};
    var usd = state.benchmarks.usdMxn || {};
    var beatCetes = statsPool.filter(function (c) { return c.yAnualNeto != null && c.yAnualNeto > state.cetes28; }).length;

    function benchCard(title, sym, obj, isCurrency) {
      var valStr = obj.price != null ? (isCurrency ? fmtMxn(obj.price, 2) : fmtNum(obj.price, 2)) : '—';
      var wkCol = (obj.weekChangePct || 0) >= 0 ? 'var(--sig-green)' : 'var(--sig-red)';
      var ytdCol = (obj.ytdPct || 0) >= 0 ? 'var(--sig-green)' : 'var(--sig-red)';
      return '<article class="fib-macro-card">' +
        '<div class="fib-macro-top"><span class="fib-macro-lbl">' + esc(title) + '</span><span class="snapshot-tag" style="font-size:0.65rem">' + esc(sym) + '</span></div>' +
        '<div class="fib-macro-val">' + valStr + '</div>' +
        '<div class="fib-macro-sub">' +
          '<span>1S: <strong style="color:' + wkCol + '">' + fmtSignedPct(obj.weekChangePct, 2) + '</strong></span>' +
          '<span>YTD: <strong style="color:' + ytdCol + '">' + fmtSignedPct(obj.ytdPct, 2) + '</strong></span>' +
        '</div>' +
      '</article>';
    }

    return '<section class="fib-macro-grid" aria-label="Benchmarks macro y tasa CETES 28 días">' +
      benchCard('IPC México (S&P/BMV)', '^MXX', ipc, false) +
      benchCard('Índice FIBRAs (ETF)', 'FIBRATC14', fidx, true) +
      benchCard('Dólar (USD / MXN)', 'MXN=X', usd, true) +
      '<article class="fib-macro-card">' +
        '<div class="fib-macro-top"><span class="fib-macro-lbl">CETES 28 días (Ref.)</span><span class="snapshot-tag" style="font-size:0.65rem">Editable</span></div>' +
        '<div class="fib-macro-val">' +
          '<input id="fib-cetes-in" class="fib-cetes-in" type="number" step="0.05" min="0" max="30" value="' + state.cetes28.toFixed(2) + '" aria-label="Tasa CETES 28 días anual">' +
          '<span style="font-size:0.9rem;color:var(--ink-muted)">% anual</span>' +
        '</div>' +
        '<div class="fib-macro-sub"><span style="color:var(--sig-green);font-weight:700">' + beatCetes + ' de ' + statsPool.length + ' FIBRAs superan CETES en Yield Neto</span></div>' +
      '</article>' +
    '</section>';
  }

  /* ---------------- RENDER COMPLETO ---------------- */
  function renderAll() {
    var app = document.getElementById('fib-app');
    if (!app) return;
    var allComp = state.rows.map(computeRow);
    assignRankings(allComp);
    var filtered = getFilteredComputed(allComp);
    var metaCnt = document.getElementById('fib-meta-count');
    if (metaCnt) metaCnt.textContent = state.rows.length + ' FIBRAs y FIBRAs E';

    var statsPool = state.excludeExtra ? filtered.filter(function (c) { return !c.isExtra; }) : filtered;
    if (!statsPool.length) statsPool = filtered;

    var buyCnt = filtered.filter(function (c) { return c.raw.recomendacion === 'Compra'; }).length;
    var holdCnt = filtered.filter(function (c) { return c.raw.recomendacion === 'Mantener'; }).length;

    var ybArr = statsPool.map(function (c) { return c.yAnualBruto; }).filter(function (v) { return v != null && v > 0; });
    var ynArr = statsPool.map(function (c) { return c.yAnualNeto; }).filter(function (v) { return v != null && v > 0; });
    var medBruto = median(ybArr), medNeto = median(ynArr);
    var avgBruto = avg(ybArr), avgNeto = avg(ynArr);

    var sumIng = filtered.reduce(function (s, c) { return s + (c.ing || 0); }, 0);
    var sumNoi = filtered.reduce(function (s, c) { return s + (c.noi || 0); }, 0);
    var sumFfo = filtered.reduce(function (s, c) { return s + (c.ffo || 0); }, 0);
    var avgOcup = avg(filtered.map(function (c) { return c.ocup; }).filter(function (v) { return v != null; }));
    var avgLtv = avg(filtered.map(function (c) { return c.ltv; }).filter(function (v) { return v != null; }));
    var avgMNoi = avg(filtered.map(function (c) { return c.margenNoi; }).filter(function (v) { return v != null; }));
    var avgUp = avg(filtered.map(function (c) { return c.upside; }).filter(function (v) { return v != null; }));
    var avgNavDisc = avg(filtered.map(function (c) { return c.navDiscPct; }).filter(function (v) { return v != null; }));
    var avgYtd = avg(filtered.map(function (c) { return c.ytdPct; }).filter(function (v) { return v != null; }));

    var segCounts = {};
    SEGMENTS.forEach(function (s) {
      segCounts[s] = s === 'Todos' ? allComp.length : allComp.filter(function (c) { return c.segs.indexOf(s) >= 0; }).length;
    });

    app.innerHTML =
      /* BARRA MACRO & BENCHMARKS */
      buildMacroBarHtml(statsPool) +

      /* MÓDULO 1: 5 KPI CARDS */
      '<section class="fib-kpi-grid" aria-label="Indicadores clave del sector FIBRAs">' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Emisoras Filtradas</span>' +
          '<div class="fib-kpi-val">' + filtered.length + ' <span style="font-size:0.8rem;color:var(--ink-muted)">/ ' + state.rows.length + '</span></div>' +
          '<span class="fib-kpi-sub">' + buyCnt + ' Compra · ' + holdCnt + ' Mantener</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Yield Mediana (Bruto / Neto)</span>' +
          '<div class="fib-kpi-val" style="color:var(--sig-green)">' + fmtPct(medBruto) + ' <span style="color:var(--ink-muted);font-weight:400">/</span> ' + fmtPct(medNeto) + '</div>' +
          '<span class="fib-kpi-sub">Prom.: ' + fmtPct(avgBruto) + ' B · ' + fmtPct(avgNeto) + ' N' + (state.excludeExtra ? ' (sin extra.)' : '') + '</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Desc. / Premio NAV Prom.</span>' +
          '<div class="fib-kpi-val" style="color:' + ((avgNavDisc || 0) <= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + fmtSignedPct(avgNavDisc, 1) + '</div>' +
          '<span class="fib-kpi-sub">Negativo = descuento frente a Valor en Libros</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Ocupación / LTV Prom.</span>' +
          '<div class="fib-kpi-val">' + fmtPct(avgOcup, 1) + ' <span style="color:var(--ink-muted);font-weight:400">/</span> ' + fmtPct(avgLtv, 1) + '</div>' +
          '<span class="fib-kpi-sub">NOI ' + fmtM(sumNoi) + ' · Mg. ' + fmtPct(avgMNoi, 1) + '</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">YTD Prom. / Potencial PO</span>' +
          '<div class="fib-kpi-val" style="color:' + ((avgYtd || 0) >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + fmtSignedPct(avgYtd, 1) + '</div>' +
          '<span class="fib-kpi-sub">Consenso PO: ' + fmtSignedPct(avgUp, 1) + ' · FFO ' + fmtM(sumFfo) + '</span>' +
        '</article>' +
      '</section>' +

      /* MÓDULO 2: BÚSQUEDA Y FILTROS CRUZADOS */
      '<section class="fib-filters-card" aria-label="Filtros del Fibrómetro">' +
        '<div class="fib-filters-row">' +
          '<div>' +
            '<label class="field-label" for="fib-search-in">Buscar por ticker, nombre o sector</label>' +
            '<input id="fib-search-in" class="input" type="search" value="' + esc(state.search) + '" placeholder="Ej. FCFE18, FUNO11, EDUCA18, Autopistas…">' +
          '</div>' +
          '<div>' +
            '<label class="field-label" for="fib-rec-sel">Consenso externo</label>' +
            '<select id="fib-rec-sel" class="input">' +
              '<option value="all"' + (state.recFilter === 'all' ? ' selected' : '') + '>Todos los consensos</option>' +
              REC_OPTIONS.map(function (o) { return '<option value="' + esc(o) + '"' + (state.recFilter === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label class="field-label" for="fib-strat-sel">Estrategia Yield Anual. Bruto</label>' +
            '<select id="fib-strat-sel" class="input">' +
              '<option value="all"' + (state.stratFilter === 'all' ? ' selected' : '') + '>Todas las estrategias</option>' +
              '<option value="high"' + (state.stratFilter === 'high' ? ' selected' : '') + '>Alto Rendimiento (≥ 6.50%)</option>' +
              '<option value="mod"' + (state.stratFilter === 'mod' ? ' selected' : '') + '>Rendimiento Moderado (3.00–6.49%)</option>' +
              '<option value="low"' + (state.stratFilter === 'low' ? ' selected' : '') + '>Reinversión / Bajo Flujo (&lt; 3.00%)</option>' +
            '</select>' +
          '</div>' +
          '<div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="fib-reset-filters">Restablecer filtros</button>' +
          '</div>' +
        '</div>' +
        '<div class="fib-seg-row" role="group" aria-label="Filtrar por segmento">' +
          '<span style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-right:4px">Segmento:</span>' +
          SEGMENTS.map(function (seg) {
            return '<button type="button" class="fib-seg-pill' + (state.segFilter === seg ? ' active' : '') + '" data-fib-seg="' + esc(seg) + '">' + esc(seg) + ' (' + segCounts[seg] + ')</button>';
          }).join('') +
        '</div>' +
      '</section>' +

      /* MÓDULO 3: TABLA MAESTRA EDITABLE (CON NAV, DESC/PREMIO, RANKINGS Y SPREAD CETES) */
      '<section class="card" style="margin-bottom:18px" aria-label="Tabla maestra editable de FIBRAs">' +
        '<div class="fib-toolbar">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Tabla Maestra Editable · 23 Emisoras + NAV, Rankings y Spread vs CETES</span>' +
            '<h2 style="margin:4px 0 0;font-size:1.15rem">Valoración (NAV), Operación 3T26 y Desglose Fiscal (RF vs. RC)</h2>' +
            '<p style="margin:2px 0 0;font-size:0.8rem;color:var(--ink-muted)">Edita Precio, NAV, Ingresos, NOI, FFO, RF, RC o PO: todas las fórmulas, rankings #TOP, Spread vs CETES y gráficas se recalculan al instante.</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<input type="file" id="fib-import-file" accept=".csv,.xlsx,.xls" hidden>' +
            '<button type="button" class="btn btn-primary btn-sm" id="fib-import-btn">Importar Excel / CSV</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="fib-export-btn">Exportar CSV</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="fib-add-btn">+ Agregar Emisora</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="fib-restore-btn" style="color:var(--sig-red);border-color:var(--sig-red-border)">Restaurar 23 base</button>' +
          '</div>' +
        '</div>' +
        '<div id="fib-status-slot" class="fib-status-banner"' + (state.statusMsg ? '' : ' hidden') + '>' + esc(state.statusMsg) + '</div>' +
        '<div class="fib-legend-row">' +
          '<span><span class="fib-dot-sm" style="background:var(--sig-green)"></span>Descuento NAV (&lt; 0%) / Yield Alto (≥ 6.50%)</span>' +
          '<span><span class="fib-dot-sm" style="background:var(--sig-blue)"></span>Yield Moderado (3.00% – 6.49%)</span>' +
          '<span><span class="fib-dot-sm" style="background:var(--sig-red)"></span>Retención ISR 30% sobre RF · Premio NAV (&gt; +10%)</span>' +
          '<span style="color:var(--ink-muted)">* FMTY14 mensual (suma 3M); STORAGE18 anual (equiv. trim.).</span>' +
        '</div>' +
        buildMasterTableHtml(filtered, statsPool) +
      '</section>' +

      /* MÓDULO NUEVO A: DESEMPEÑO SEMANAL Y YTD VS BENCHMARKS */
      '<section class="fib-perf-card" id="fib-perf-section" aria-label="Desempeño semanal y YTD de FIBRAs frente a benchmarks"></section>' +

      /* MÓDULO NUEVO B: CALCULADORA DUAL (CAPITAL -> RENTA  Y  META MENSUAL -> CAPITAL NECESARIO) */
      buildIncomeCalculatorHtml(filtered, statsPool) +

      /* MÓDULO NUEVO C: COMPARADOR CARA A CARA (2 A 4 FIBRAS) */
      buildComparatorHtml(allComp) +

      /* MÓDULO 4: CLASIFICADOR DE DISTRIBUCIONES (3 COLUMNAS) */
      buildTiersHtml(filtered) +

      /* MÓDULO 5: 3 GRÁFICOS COMPARATIVOS SINCRONIZADOS */
      '<section aria-label="Gráficos comparativos sincronizados">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
          '<h2 style="margin:0;font-size:1.18rem">Gráficos Comparativos Sincronizados en Tiempo Real</h2>' +
          '<span class="snapshot-tag">Actualización automática al editar o filtrar</span>' +
        '</div>' +
        '<div class="fib-charts-top">' +
          '<div class="fib-chart-card" id="fib-chart-yields"></div>' +
          '<div class="fib-chart-card" id="fib-chart-scatter"></div>' +
        '</div>' +
        '<div class="fib-chart-card" id="fib-chart-bars" style="margin-bottom:18px"></div>' +
      '</section>' +

      /* MÓDULO 6: GUÍA DE FÓRMULAS Y EJEMPLO FISCAL */
      buildGuideHtml(allComp);

    wireDynamicEvents(filtered, statsPool, allComp);
    renderPerformanceSection(document.getElementById('fib-perf-section'), filtered);
    renderYieldChart(document.getElementById('fib-chart-yields'), filtered);
    renderScatterChart(document.getElementById('fib-chart-scatter'), filtered);
    renderFinancialBarsChart(document.getElementById('fib-chart-bars'), filtered);
  }

  /* ---------------- TABLA MAESTRA EDITABLE ---------------- */
  function buildMasterTableHtml(filtered, statsPool) {
    var st = global.FundamentaState ? global.FundamentaState.get() : { watchlist: [] };
    var wl = st.watchlist || [];
    var sortArrow = function (k) {
      if (state.sortKey !== k) return '⇅';
      return state.sortDir === 'asc' ? '▲' : '▼';
    };

    var bodyRows = !filtered.length
      ? '<tr><td colspan="30" style="text-align:center;padding:24px;color:var(--ink-muted)">Ninguna FIBRA coincide con los filtros actuales. Pulsa «Restablecer filtros».</td></tr>'
      : filtered.map(function (c) {
          var r = c.raw;
          var idx = state.rows.indexOf(r);
          var inWl = wl.indexOf(c.yahoo) >= 0;
          var yCls = c.tier === 'high' ? 'fib-y-high' : (c.tier === 'mod' ? 'fib-y-mod' : 'fib-y-low');
          var chgBadge = c.changePct != null
            ? (' <span style="font-size:0.67rem;color:' + (c.changePct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (c.changePct >= 0 ? '+' : '') + c.changePct.toFixed(1) + '%</span>')
            : '';

          var navBadge = '—';
          if (c.navDiscPct != null) {
            var nCls = c.navDiscPct <= -10 ? 'sig-green' : (c.navDiscPct <= 10 ? 'sig-amber' : 'sig-red');
            navBadge = '<span class="sig ' + nCls + '" style="font-size:0.71rem">' + fmtSignedPct(c.navDiscPct, 1) + '</span>';
          }
          var pbStr = c.pb != null ? (c.pb.toFixed(2) + 'x') : '—';

          var wkCell = c.weekChangePct != null
            ? ('<span style="font-weight:700;color:' + (c.weekChangePct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + fmtSignedPct(c.weekChangePct, 1) + '</span>')
            : '—';
          var ytdCell = c.ytdPct != null
            ? ('<span style="font-weight:800;color:' + (c.ytdPct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + fmtSignedPct(c.ytdPct, 1) + '</span>')
            : '—';

          var rankB = c.rankBruto != null
            ? '<span class="fib-rank-pill' + (c.rankBruto <= 3 ? ' fib-rank-top' : '') + '">#' + c.rankBruto + '</span>'
            : (c.isExtra ? '<span class="sig sig-amber" style="font-size:0.62rem">Extra</span>' : '—');
          var rankN = c.rankNeto != null
            ? '<span class="fib-rank-pill' + (c.rankNeto <= 3 ? ' fib-rank-top' : '') + '">#' + c.rankNeto + '</span>'
            : (c.isExtra ? '<span class="sig sig-amber" style="font-size:0.62rem">Extra</span>' : '—');

          var spreadCell = c.spreadCetes != null
            ? ('<span style="font-weight:700;color:' + (c.spreadCetes >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + fmtSignedPct(c.spreadCetes, 2) + '</span>')
            : '—';

          var extraTag = c.isExtra ? ' <span class="sig sig-amber" style="font-size:0.6rem;padding:1px 4px" title="Distribución extraordinaria">Extra</span>' : '';
          var feTag = c.isFibraE ? '<span class="fib-fe-tag" title="FIBRA E de Energía o Infraestructura">E</span>' : '';
          var mensTag = r.pago_mensual ? ' <span class="snapshot-tag" style="font-size:0.6rem;padding:1px 4px" title="Pago mensual (cifra = suma trimestral)">Mens</span>' : '';
          var anuTag = r.pago_anual ? ' <span class="snapshot-tag" style="font-size:0.6rem;padding:1px 4px" title="Pago anual (cifra = equiv. trimestral)">Anual</span>' : '';

          return '<tr data-fidx="' + idx + '" class="' + (c.isExtra ? 'fib-extra-row' : '') + '">' +
            '<td class="fib-sticky"><div class="fib-ticker-cell">' +
              '<div><a class="fib-ticker-link" href="analizar.html?ticker=' + encodeURIComponent(c.yahoo) + '" title="Abrir ficha completa en el Terminal">' + esc(c.ticker) + '</a>' + feTag + extraTag + mensTag + anuTag + '</div>' +
              '<button type="button" class="fib-mini-btn' + (inWl ? ' on' : '') + '" data-fib-wl="' + esc(c.yahoo) + '" aria-label="' + (inWl ? 'Quitar de Watchlist' : 'Seguir en Watchlist') + '" title="' + (inWl ? 'En Watchlist' : 'Seguir en Watchlist') + '">' + (inWl ? '★' : '☆') + '</button>' +
            '</div></td>' +
            '<td><input class="fib-in fib-in-txt" type="text" data-field="nombre" value="' + esc(r.nombre) + '" aria-label="Nombre ' + esc(c.ticker) + '"></td>' +
            '<td><select class="fib-sel" data-field="sector" aria-label="Sector ' + esc(c.ticker) + '">' +
              SECTOR_OPTIONS.map(function (opt) { return '<option value="' + esc(opt) + '"' + (r.sector === opt ? ' selected' : '') + '>' + esc(opt) + '</option>'; }).join('') +
            '</select></td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.01" min="0.01" data-field="precio_cbfi" value="' + (c.price != null ? c.price.toFixed(2) : '') + '" aria-label="Precio CBFI ' + esc(c.ticker) + '">' + chgBadge + '</td>' +
            '<td class="fib-num-cell"><input class="fib-in" style="width:72px" type="number" step="0.01" min="0.01" data-field="nav_cbfi" value="' + (c.nav != null ? c.nav.toFixed(2) : '') + '" placeholder="—" aria-label="NAV por CBFI ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + navBadge + '</td>' +
            '<td class="fib-num-cell">' + pbStr + '</td>' +
            '<td class="fib-num-cell">' + wkCell + '</td>' +
            '<td class="fib-num-cell">' + ytdCell + '</td>' +
            '<td><input class="fib-in fib-in-txt" style="width:130px" type="text" data-field="capacidad_abr" value="' + esc(r.capacidad_abr || '') + '" aria-label="ABR ' + esc(c.ticker) + '"></td>' +

            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.1" data-field="ingresos_m_mxn" value="' + (c.ing != null ? c.ing : '') + '" placeholder="—" aria-label="Ingresos ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.1" data-field="noi_m_mxn" value="' + (c.noi != null ? c.noi : '') + '" placeholder="—" aria-label="NOI ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + fmtPct(c.margenNoi, 1) + '</td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.1" data-field="ffo_m_mxn" value="' + (c.ffo != null ? c.ffo : '') + '" placeholder="—" aria-label="FFO ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + fmtPct(c.margenFfo, 1) + '</td>' +
            '<td class="fib-num-cell"><input class="fib-in" style="width:62px" type="number" step="0.1" min="0" max="100" data-field="ocupacion_pct" value="' + (c.ocup != null ? c.ocup : '') + '" placeholder="—" aria-label="Ocupación ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell"><input class="fib-in" style="width:62px" type="number" step="0.1" min="0" max="100" data-field="ltv_pct" value="' + (c.ltv != null ? c.ltv : '') + '" placeholder="—" aria-label="LTV ' + esc(c.ticker) + '"></td>' +

            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.0001" min="0" data-field="rf_cbfi" value="' + c.rf.toFixed(4) + '" aria-label="Resultado Fiscal ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.0001" min="0" data-field="rc_cbfi" value="' + c.rc.toFixed(4) + '" aria-label="Reembolso Capital ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + fmtMxn(c.distBruta, 4) + '</td>' +
            '<td class="fib-isr-cell">' + fmtMxn(c.isr, 4) + '</td>' +
            '<td class="fib-num-cell ' + yCls + '">' + fmtMxn(c.distNeta, 4) + '</td>' +
            '<td class="fib-num-cell ' + yCls + '">' + fmtPct(c.yAnualBruto) + '</td>' +
            '<td class="fib-num-cell">' + rankB + '</td>' +
            '<td class="fib-num-cell ' + yCls + '">' + fmtPct(c.yAnualNeto) + '</td>' +
            '<td class="fib-num-cell">' + rankN + '</td>' +
            '<td class="fib-num-cell">' + spreadCell + '</td>' +

            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.05" min="0" data-field="precio_objetivo" value="' + (c.po != null ? c.po.toFixed(2) : '') + '" placeholder="—" aria-label="Precio Objetivo ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell" style="font-weight:700;color:' + (c.upside == null ? 'var(--ink-muted)' : (c.upside >= 0 ? 'var(--sig-green)' : 'var(--sig-red)')) + '">' + (c.upside != null ? ((c.upside >= 0 ? '+' : '') + c.upside.toFixed(1) + '%') : '—') + '</td>' +
            '<td><select class="fib-sel fib-sel-rec" data-field="recomendacion" aria-label="Consenso externo ' + esc(c.ticker) + '">' +
              REC_OPTIONS.map(function (opt) { return '<option value="' + esc(opt) + '"' + (r.recomendacion === opt ? ' selected' : '') + '>' + esc(opt) + '</option>'; }).join('') +
            '</select></td>' +
          '</tr>';
        }).join('');

    var pAvg = avg(filtered.map(function (c) { return c.price; }).filter(Boolean));
    var navAvg = avg(filtered.map(function (c) { return c.nav; }).filter(Boolean));
    var discAvg = avg(filtered.map(function (c) { return c.navDiscPct; }).filter(function (v) { return v != null; }));
    var pbAvg = avg(filtered.map(function (c) { return c.pb; }).filter(function (v) { return v != null && v > 0; }));
    var wkAvg = avg(filtered.map(function (c) { return c.weekChangePct; }).filter(function (v) { return v != null; }));
    var ytdAvg = avg(filtered.map(function (c) { return c.ytdPct; }).filter(function (v) { return v != null; }));
    var sumIng = filtered.reduce(function (s, c) { return s + (c.ing || 0); }, 0);
    var sumNoi = filtered.reduce(function (s, c) { return s + (c.noi || 0); }, 0);
    var sumFfo = filtered.reduce(function (s, c) { return s + (c.ffo || 0); }, 0);
    var mNoiAvg = avg(filtered.map(function (c) { return c.margenNoi; }).filter(function (v) { return v != null; }));
    var mFfoAvg = avg(filtered.map(function (c) { return c.margenFfo; }).filter(function (v) { return v != null; }));
    var ocAvg = avg(filtered.map(function (c) { return c.ocup; }).filter(function (v) { return v != null; }));
    var ltvAvg = avg(filtered.map(function (c) { return c.ltv; }).filter(function (v) { return v != null; }));
    var ybAvg = avg(statsPool.map(function (c) { return c.yAnualBruto; }).filter(function (v) { return v != null; }));
    var ynAvg = avg(statsPool.map(function (c) { return c.yAnualNeto; }).filter(function (v) { return v != null; }));
    var spAvg = avg(statsPool.map(function (c) { return c.spreadCetes; }).filter(function (v) { return v != null; }));
    var upAvg = avg(filtered.map(function (c) { return c.upside; }).filter(function (v) { return v != null; }));
    var poAvg = avg(filtered.map(function (c) { return c.po; }).filter(function (v) { return v != null; }));

    return '<div class="fib-table-wrap"><table class="fib-table">' +
      '<thead>' +
        '<tr class="fib-group-row">' +
          '<th class="fib-sticky fib-g1">Emisora</th>' +
          '<th colspan="9" class="fib-g1">Perfil, Valoración NAV y Desempeño de Precio</th>' +
          '<th colspan="7" class="fib-g2">Métricas Operativas y Financieras 3T26</th>' +
          '<th colspan="10" class="fib-g3">Desglose Fiscal (ISR 30% RF), Rankings #TOP y Spread CETES</th>' +
          '<th colspan="3" class="fib-g4">Consenso Externo</th>' +
        '</tr>' +
        '<tr class="fib-col-row">' +
          '<th class="fib-sticky fib-left"><button type="button" class="fib-sort-btn" data-fsort="ticker">Ticker ' + sortArrow('ticker') + '</button></th>' +
          '<th class="fib-left">Nombre FIBRA</th>' +
          '<th class="fib-left">Sector</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="precio_cbfi">Precio ' + sortArrow('precio_cbfi') + '</button></th>' +
          '<th>NAV x CBFI</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="navDiscPct">Desc./Prem. ' + sortArrow('navDiscPct') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="pb">P/VL ' + sortArrow('pb') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="weekChangePct">1S % ' + sortArrow('weekChangePct') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="ytdPct">YTD % ' + sortArrow('ytdPct') + '</button></th>' +
          '<th class="fib-left">Capacidad / Activo</th>' +
          '<th>Ingresos (M)</th><th>NOI (M)</th><th>Mg. NOI</th><th>FFO (M)</th><th>Mg. FFO</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="ocup">Ocup. % ' + sortArrow('ocup') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="ltv">LTV % ' + sortArrow('ltv') + '</button></th>' +
          '<th>RF Trim.</th><th>RC Trim.</th><th>Dist. Bruta</th><th>ISR 30%</th><th>Dist. Neta</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="yAnualBruto">DY Bruto ' + sortArrow('yAnualBruto') + '</button></th>' +
          '<th># Bruto</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="yAnualNeto">DY Neto ' + sortArrow('yAnualNeto') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="rankNeto"># Neto ' + sortArrow('rankNeto') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="spreadCetes">vs CETES ' + sortArrow('spreadCetes') + '</button></th>' +
          '<th>PO ($)</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="upside">Potencial ' + sortArrow('upside') + '</button></th>' +
          '<th class="fib-left">Consenso*</th>' +
        '</tr>' +
      '</thead>' +
      '<tbody>' + bodyRows + '</tbody>' +
      '<tfoot><tr>' +
        '<td class="fib-sticky">Prom. / Total (' + filtered.length + ')</td>' +
        '<td>—</td><td>—</td>' +
        '<td class="fib-num-cell">' + fmtMxn(pAvg) + '</td>' +
        '<td class="fib-num-cell">' + fmtMxn(navAvg) + '</td>' +
        '<td class="fib-num-cell">' + fmtSignedPct(discAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + (pbAvg != null ? pbAvg.toFixed(2) + 'x' : '—') + '</td>' +
        '<td class="fib-num-cell">' + fmtSignedPct(wkAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtSignedPct(ytdAvg, 1) + '</td>' +
        '<td>—</td>' +
        '<td class="fib-num-cell">' + fmtM(sumIng) + '</td>' +
        '<td class="fib-num-cell">' + fmtM(sumNoi) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(mNoiAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtM(sumFfo) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(mFfoAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ocAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ltvAvg, 1) + '</td>' +
        '<td colspan="5" style="text-align:center;font-size:0.71rem;color:var(--ink-muted)">' + (state.excludeExtra ? 'Promedios sin extraordinarios' : 'Incluye extraordinarios') + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ybAvg) + '</td>' +
        '<td class="fib-num-cell">—</td>' +
        '<td class="fib-num-cell" style="color:var(--sig-green)">' + fmtPct(ynAvg) + '</td>' +
        '<td class="fib-num-cell">—</td>' +
        '<td class="fib-num-cell">' + fmtSignedPct(spAvg, 2) + '</td>' +
        '<td class="fib-num-cell">' + fmtMxn(poAvg) + '</td>' +
        '<td class="fib-num-cell">' + fmtSignedPct(upAvg, 1) + '</td>' +
        '<td>Informativo</td>' +
      '</tr></tfoot>' +
    '</table></div>';
  }

  /* ---------------- DESEMPEÑO SEMANAL Y YTD VS BENCHMARKS ---------------- */
  function renderPerformanceSection(host, filtered) {
    if (!host) return;
    var isYtd = state.perfMode === 'ytd';
    var field = isYtd ? 'ytdPct' : 'weekChangePct';
    var baseField = isYtd ? 'ytdStartPrice' : 'weekPrevPrice';

    var items = filtered
      .filter(function (c) { return c[field] != null; })
      .map(function (c) {
        return {
          ticker: c.ticker,
          name: c.raw.nombre,
          start: c[baseField],
          now: c.price,
          pct: c[field],
          isBench: false
        };
      });

    var benches = [
      { ticker: 'FIBRA IDX', name: 'ETF FIBRATC14 (Índice FIBRAs)', obj: state.benchmarks.fibraIdx },
      { ticker: 'IPC', name: 'S&P/BMV IPC (^MXX)', obj: state.benchmarks.ipc },
      { ticker: 'DÓLAR', name: 'Tipo de Cambio USD/MXN', obj: state.benchmarks.usdMxn }
    ].filter(function (b) { return b.obj && b.obj[field] != null; }).map(function (b) {
      return {
        ticker: b.ticker,
        name: b.name,
        start: b.obj[baseField],
        now: b.obj.price,
        pct: b.obj[field],
        isBench: true
      };
    });

    var combined = items.concat(benches).sort(function (a, b) { return b.pct - a.pct; });

    var hdr =
      '<div class="fib-chart-hdr">' +
        '<div>' +
          '<span class="concept-tag" style="margin:0">Desempeño Bursátil de Precio · Comparado vs. Mercado</span>' +
          '<h2 style="margin:4px 0 2px;font-size:1.15rem">' + (isYtd ? 'Desempeño Acumulado del Año (YTD) vs. FIBRA IDX, IPC y Dólar' : 'Desempeño Semanal (Últimas 5 Sesiones) vs. Benchmarks') + '</h2>' +
          '<p style="margin:0;font-size:0.78rem;color:var(--ink-muted)">Variación pura de precio CBFI (sin incluir distribuciones cobradas) ordenada de mayor a menor frente a los índices de referencia mexicanos.</p>' +
        '</div>' +
        '<div class="term-tf-group" role="group" aria-label="Periodo de desempeño">' +
          '<button type="button" class="term-tf-btn' + (isYtd ? ' active' : '') + '" data-perfmode="ytd" aria-pressed="' + (isYtd ? 'true' : 'false') + '">Acumulado YTD</button>' +
          '<button type="button" class="term-tf-btn' + (!isYtd ? ' active' : '') + '" data-perfmode="week" aria-pressed="' + (!isYtd ? 'true' : 'false') + '">Semanal (5D)</button>' +
        '</div>' +
      '</div>';

    if (!combined.length) {
      host.innerHTML = hdr + '<p style="color:var(--ink-muted);font-size:0.84rem;margin:8px 0 0">Sincronizando históricos desde Yahoo Finance para calcular rendimiento YTD y semanal…</p>';
      return;
    }

    var W = 560, rowH = 22, padL = 88, padR = 54, padT = 16, padB = 22;
    var H = padT + combined.length * rowH + padB;
    var innerW = W - padL - padR;
    var maxAbs = Math.max(5, Math.max.apply(null, combined.map(function (x) { return Math.abs(x.pct); })) * 1.15);
    var minV = -maxAbs, maxV = maxAbs;
    var xAt = function (v) { return padL + ((v - minV) / (maxV - minV)) * innerW; };
    var zeroX = xAt(0);

    var ticks = [-maxAbs, -maxAbs / 2, 0, maxAbs / 2, maxAbs].map(function (v) {
      var x = xAt(v).toFixed(1);
      return '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (H - padB) + '" stroke="currentColor" stroke-opacity="' + (v === 0 ? '0.4' : '0.09') + '"/>' +
        '<text x="' + x + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.65">' + (v >= 0 ? '+' : '') + v.toFixed(0) + '%</text>';
    }).join('');

    var barsSvg = combined.map(function (x, i) {
      var y = padT + i * rowH + 3;
      var xEnd = xAt(x.pct);
      var bx = Math.min(zeroX, xEnd);
      var bw = Math.max(2, Math.abs(xEnd - zeroX));
      var col = x.isBench ? '#F59E0B' : (x.pct >= 0 ? '#10B981' : '#EF4444');
      var lblX = x.pct >= 0 ? (xEnd + 5) : (xEnd - 5);
      var anchor = x.pct >= 0 ? 'start' : 'end';
      return '<text x="' + (padL - 7) + '" y="' + (y + 11) + '" text-anchor="end" font-size="9.5" font-weight="' + (x.isBench ? '800' : '700') + '" font-family="var(--font-mono)" fill="' + (x.isBench ? '#D97706' : 'currentColor') + '">' + esc(x.ticker) + '</text>' +
        '<rect x="' + bx.toFixed(1) + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="14" rx="2.5" fill="' + col + '" opacity="' + (x.isBench ? '0.96' : '0.86') + '"><title>' + esc(x.ticker) + ' (' + esc(x.name) + '): ' + fmtSignedPct(x.pct, 2) + '</title></rect>' +
        '<text x="' + lblX.toFixed(1) + '" y="' + (y + 11) + '" text-anchor="' + anchor + '" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="currentColor">' + fmtSignedPct(x.pct, 1) + '</text>';
    }).join('');

    var tblRows = combined.map(function (x) {
      var col = x.pct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)';
      return '<tr class="' + (x.isBench ? 'fib-perf-bench-row' : '') + '">' +
        '<td style="font-family:var(--font-mono);font-weight:800">' + esc(x.ticker) + (x.isBench ? ' <span class="sig sig-amber" style="font-size:0.6rem">Ref.</span>' : '') + '</td>' +
        '<td class="num" style="text-align:right">' + (x.ticker === 'IPC' ? fmtNum(x.start, 0) : fmtMxn(x.start, 2)) + '</td>' +
        '<td class="num" style="text-align:right">' + (x.ticker === 'IPC' ? fmtNum(x.now, 0) : fmtMxn(x.now, 2)) + '</td>' +
        '<td class="num" style="text-align:right;font-weight:800;color:' + col + '">' + fmtSignedPct(x.pct, 2) + '</td>' +
      '</tr>';
    }).join('');

    host.innerHTML = hdr +
      '<div class="fib-perf-layout">' +
        '<div>' +
          '<div style="display:flex;gap:14px;font-size:0.74rem;margin-bottom:6px;color:var(--ink-secondary)">' +
            '<span><span class="fib-dot-sm" style="background:#10B981"></span>FIBRA en positivo</span>' +
            '<span><span class="fib-dot-sm" style="background:#EF4444"></span>FIBRA en negativo</span>' +
            '<span><span class="fib-dot-sm" style="background:#F59E0B"></span>Benchmark (FIBRA IDX / IPC / USD)</span>' +
          '</div>' +
          '<div class="term-svg-host"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Rendimiento de FIBRAs frente a benchmarks">' + ticks + barsSvg + '</svg></div>' +
        '</div>' +
        '<div style="overflow-x:auto;max-height:460px;overflow-y:auto;border:1px solid var(--border);border-radius:10px">' +
          '<table class="fib-perf-mini-tbl"><thead><tr>' +
            '<th>Emisora / Índice</th>' +
            '<th>' + (isYtd ? 'Inicio Año' : 'Hace 5D') + '</th>' +
            '<th>Actual</th>' +
            '<th>' + (isYtd ? 'P&L YTD' : 'Var. 1S') + '</th>' +
          '</tr></thead><tbody>' + tblRows + '</tbody></table>' +
        '</div>' +
      '</div>';

    host.querySelectorAll('[data-perfmode]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.perfMode = b.getAttribute('data-perfmode');
        renderPerformanceSection(host, filtered);
      });
    });
  }

  /* ---------------- CALCULADORA DUAL DE INGRESO PASIVO ---------------- */
  function buildIncomeCalculatorHtml(filtered, statsPool) {
    var pool = statsPool.length ? statsPool : filtered;
    var isGoal = state.calcMode === 'goal';
    var sel = state.calcSelection;
    var chosen = sel === '__BASKET__' ? null : filtered.find(function (c) { return c.ticker === sel; });
    if (sel !== '__BASKET__' && !chosen) { sel = '__BASKET__'; state.calcSelection = '__BASKET__'; }

    var headerHtml =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
        '<div>' +
          '<span class="concept-tag" style="margin:0">Simulador Fiscal MX · Ingreso Pasivo en FIBRAs (ISR 30% sobre RF)</span>' +
          '<h3 style="margin:4px 0 2px">' + (isGoal ? 'Simulador de Meta Pasiva: ¿Cuánto Capital Necesito al Mes?' : 'Calculadora de Rentas Netas después de ISR vs. CETES 28d') + '</h3>' +
          '<p style="margin:0;font-size:0.8rem;color:var(--ink-muted)">' + (isGoal ? 'Define cuánto quieres cobrar libre de impuestos cada mes y calcula exactamente el capital y número de CBFIs necesarios.' : 'Estima cuánto efectivo real recibirías al mes y al trimestre según RF vs. RC, y compáralo contra invertir lo mismo en CETES 28 días.') + '</p>' +
        '</div>' +
        '<div class="term-tf-group" role="group" aria-label="Modo de calculadora">' +
          '<button type="button" class="term-tf-btn' + (!isGoal ? ' active' : '') + '" data-calcmode="capital" aria-pressed="' + (!isGoal ? 'true' : 'false') + '">Capital → Renta</button>' +
          '<button type="button" class="term-tf-btn' + (isGoal ? ' active' : '') + '" data-calcmode="goal" aria-pressed="' + (isGoal ? 'true' : 'false') + '">Meta Mensual → Capital</button>' +
        '</div>' +
      '</div>';

    if (!isGoal) {
      var amt = Math.max(0, Number(state.calcAmount) || 0);
      var annualGross = 0, annualIsr = 0, annualNet = 0, cbfisTxt = '', freePct = 0;
      if (chosen && chosen.price > 0) {
        var titles = Math.floor(amt / chosen.price);
        var invested = titles * chosen.price;
        var freq = Number(chosen.raw.frecuencia_anual) || 4;
        annualGross = titles * chosen.distBruta * freq;
        annualIsr = titles * chosen.isr * freq;
        annualNet = titles * chosen.distNeta * freq;
        freePct = chosen.rcPct;
        cbfisTxt = titles.toLocaleString('en-US') + ' CBFIs (' + fmtMxn(invested) + ' invertidos)';
      } else if (pool.length) {
        var valid = pool.filter(function (c) { return c.price > 0 && c.yAnualBruto != null && c.yAnualBruto > 0; });
        var yB = avg(valid.map(function (c) { return c.yAnualBruto; })) || 0;
        var yN = avg(valid.map(function (c) { return c.yAnualNeto; })) || 0;
        annualGross = amt * (yB / 100);
        annualNet = amt * (yN / 100);
        annualIsr = Math.max(0, annualGross - annualNet);
        freePct = avg(valid.map(function (c) { return c.rcPct; })) || 0;
        cbfisTxt = 'Canasta equitativa (' + valid.length + ' FIBRAs con flujo)';
      }
      var cetesMonth = (amt * (state.cetes28 / 100)) / 12;
      var netMonth = annualNet / 12;
      var diffCetes = netMonth - cetesMonth;

      return '<section class="fib-calc-card" aria-label="Simulador de rentas netas después de ISR">' +
        headerHtml +
        '<div class="fib-calc-controls">' +
          '<div>' +
            '<label class="field-label" for="fib-calc-amt">Capital a simular (MXN)</label>' +
            '<input id="fib-calc-amt" class="input num" type="number" step="5000" min="1000" value="' + amt + '">' +
          '</div>' +
          '<div>' +
            '<label class="field-label" for="fib-calc-sel">FIBRA o Canasta</label>' +
            '<select id="fib-calc-sel" class="input">' +
              '<option value="__BASKET__"' + (sel === '__BASKET__' ? ' selected' : '') + '>Canasta equitativa filtrada (' + pool.length + ')</option>' +
              filtered.map(function (c) {
                return '<option value="' + esc(c.ticker) + '"' + (sel === c.ticker ? ' selected' : '') + '>' + esc(c.ticker) + ' — ' + esc(c.raw.nombre) + ' (' + fmtPct(c.yAnualNeto) + ' neto)</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            [50000, 100000, 500000, 1000000].map(function (preset) {
              return '<button type="button" class="btn btn-ghost btn-sm" data-calc-amt="' + preset + '">$' + (preset >= 1e6 ? (preset / 1e6) + 'M' : (preset / 1000) + 'k') + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="fib-calc-kpis">' +
          '<div class="fib-calc-box">' +
            '<div class="lbl">Renta Neta Mensual Est.</div>' +
            '<div class="val" style="color:var(--sig-green)">' + fmtMxn(netMonth) + '</div>' +
            '<div class="sub">' + esc(cbfisTxt) + '</div>' +
          '</div>' +
          '<div class="fib-calc-box">' +
            '<div class="lbl">Renta Neta Trimestral / Anual</div>' +
            '<div class="val" style="color:var(--sig-blue)">' + fmtMxn(annualNet / 4) + '</div>' +
            '<div class="sub">Anual neto: ' + fmtMxn(annualNet) + '</div>' +
          '</div>' +
          '<div class="fib-calc-box">' +
            '<div class="lbl">Retención ISR Anual (SAT)</div>' +
            '<div class="val" style="color:var(--sig-red)">' + fmtMxn(annualIsr) + '</div>' +
            '<div class="sub">Libre ISR (RC): ' + freePct.toFixed(1) + '%</div>' +
          '</div>' +
          '<div class="fib-calc-box">' +
            '<div class="lbl">vs. CETES 28d (' + state.cetes28.toFixed(2) + '%)</div>' +
            '<div class="val" style="color:' + (diffCetes >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (diffCetes >= 0 ? '+' : '−') + fmtMxn(Math.abs(diffCetes)) + '/mes</div>' +
            '<div class="sub">CETES daría ' + fmtMxn(cetesMonth) + '/mes bruto</div>' +
          '</div>' +
        '</div>' +
      '</section>';
    }

    // MODO META MENSUAL -> CAPITAL NECESARIO
    var goalM = Math.max(100, Number(state.calcGoalMonth) || 10000);
    var goalYear = goalM * 12;
    var reqCap = null, reqTitles = null, reqIsr = 0, reqGross = 0, noteGoal = '';

    if (chosen) {
      var freqG = Number(chosen.raw.frecuencia_anual) || 4;
      var netPerTitleYr = chosen.distNeta * freqG;
      if (netPerTitleYr > 0 && chosen.price > 0) {
        reqTitles = Math.ceil(goalYear / netPerTitleYr);
        reqCap = reqTitles * chosen.price;
        reqGross = reqTitles * chosen.distBruta * freqG;
        reqIsr = reqTitles * chosen.isr * freqG;
        noteGoal = chosen.ticker + ' (' + fmtPct(chosen.yAnualNeto) + ' neto)';
      } else {
        noteGoal = chosen.ticker + ' no reporta distribución activa en este corte.';
      }
    } else {
      var validG = pool.filter(function (c) { return c.price > 0 && c.yAnualNeto != null && c.yAnualNeto > 0; });
      var yNetAvg = avg(validG.map(function (c) { return c.yAnualNeto; })) || 0;
      var yBrAvg = avg(validG.map(function (c) { return c.yAnualBruto; })) || 0;
      if (yNetAvg > 0) {
        reqCap = goalYear / (yNetAvg / 100);
        reqGross = reqCap * (yBrAvg / 100);
        reqIsr = Math.max(0, reqGross - goalYear);
        noteGoal = 'Canasta equitativa (' + validG.length + ' FIBRAs · ' + fmtPct(yNetAvg) + ' neto)';
      }
    }

    // Top 5 FIBRAs que requieren menos capital para esta meta mensual
    var top5Goal = pool
      .filter(function (c) { return c.price > 0 && c.distNeta > 0 && c.yAnualNeto > 0; })
      .sort(function (a, b) { return b.yAnualNeto - a.yAnualNeto; })
      .slice(0, 5);

    var top5Html = top5Goal.length ? (
      '<div style="margin-top:12px">' +
        '<div style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-bottom:4px">Top 5 FIBRAs con menor capital requerido para generar ' + fmtMxn(goalM, 0) + '/mes netos (clic para seleccionar):</div>' +
        '<div class="fib-goal-grid">' +
          top5Goal.map(function (c) {
            var f = Number(c.raw.frecuencia_anual) || 4;
            var t = Math.ceil(goalYear / (c.distNeta * f));
            var cap = t * c.price;
            return '<div class="fib-goal-mini' + (sel === c.ticker ? ' active' : '') + '" data-pick-goal="' + esc(c.ticker) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-family:var(--font-mono);font-size:0.82rem">' + esc(c.ticker) + '</strong><span style="font-size:0.72rem;font-weight:800;color:var(--sig-green)">' + fmtPct(c.yAnualNeto) + '</span></div>' +
              '<div class="num" style="font-weight:800;font-size:0.94rem;margin-top:3px">' + fmtMxn(cap, 0) + '</div>' +
              '<div style="font-size:0.7rem;color:var(--ink-muted)">' + t.toLocaleString('en-US') + ' CBFIs</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>'
    ) : '';

    return '<section class="fib-calc-card" aria-label="Simulador de meta pasiva en FIBRAs">' +
      headerHtml +
      '<div class="fib-calc-controls">' +
        '<div>' +
          '<label class="field-label" for="fib-calc-goal">Meta de Renta Neta Mensual (MXN)</label>' +
          '<input id="fib-calc-goal" class="input num" type="number" step="1000" min="500" value="' + goalM + '">' +
        '</div>' +
        '<div>' +
          '<label class="field-label" for="fib-calc-sel">FIBRA o Canasta</label>' +
          '<select id="fib-calc-sel" class="input">' +
            '<option value="__BASKET__"' + (sel === '__BASKET__' ? ' selected' : '') + '>Canasta equitativa filtrada (' + pool.length + ')</option>' +
            filtered.map(function (c) {
              return '<option value="' + esc(c.ticker) + '"' + (sel === c.ticker ? ' selected' : '') + '>' + esc(c.ticker) + ' — ' + esc(c.raw.nombre) + ' (' + fmtPct(c.yAnualNeto) + ' neto)</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          [5000, 10000, 25000, 50000].map(function (preset) {
            return '<button type="button" class="btn btn-ghost btn-sm" data-calc-goal="' + preset + '">$' + (preset / 1000) + 'k/mes</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="fib-calc-kpis">' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Capital Total Necesario</div>' +
          '<div class="val" style="color:var(--sig-blue)">' + (reqCap != null ? fmtMxn(reqCap, 0) : 'N/A') + '</div>' +
          '<div class="sub">' + esc(noteGoal) + '</div>' +
        '</div>' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Títulos (CBFIs) Requeridos</div>' +
          '<div class="val">' + (reqTitles != null ? reqTitles.toLocaleString('en-US') : (chosen ? 'N/A' : 'Canasta')) + '</div>' +
          '<div class="sub">Meta anual neta: ' + fmtMxn(goalYear, 0) + '</div>' +
        '</div>' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">ISR Anual Retenido (SAT)</div>' +
          '<div class="val" style="color:var(--sig-red)">' + (reqCap != null ? fmtMxn(reqIsr, 0) : '—') + '</div>' +
          '<div class="sub">Flujo bruto requerido: ' + (reqCap != null ? fmtMxn(reqGross, 0) : '—') + '</div>' +
        '</div>' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Capital en CETES 28d (' + state.cetes28.toFixed(2) + '%)</div>' +
          '<div class="val">' + (state.cetes28 > 0 ? fmtMxn(goalYear / (state.cetes28 / 100), 0) : '—') + '</div>' +
          '<div class="sub">Referencia bruta para ' + fmtMxn(goalM, 0) + '/mes</div>' +
        '</div>' +
      '</div>' +
      top5Html +
    '</section>';
  }

  /* ---------------- COMPARADOR CARA A CARA (2 A 4 FIBRAS) ---------------- */
  function buildComparatorHtml(allComp) {
    var byTk = {};
    allComp.forEach(function (c) { byTk[c.ticker] = c; });
    var picks = state.compareTickers.map(function (tk) { return byTk[tk] || null; }).filter(Boolean);

    var metricDefs = [
      { label: 'Precio CBFI (MXN)', get: function (c) { return c.price; }, fmt: function (v) { return fmtMxn(v); }, best: null },
      { label: 'NAV x CBFI (Valor Libros)', get: function (c) { return c.nav; }, fmt: function (v) { return fmtMxn(v); }, best: null },
      { label: 'Descuento / Premio NAV (%)', get: function (c) { return c.navDiscPct; }, fmt: function (v) { return fmtSignedPct(v, 1); }, best: 'min' },
      { label: 'Yield Anual. Bruto (%)', get: function (c) { return c.yAnualBruto; }, fmt: function (v) { return fmtPct(v); }, best: 'max' },
      { label: 'Yield Anual. Neto (post-ISR)', get: function (c) { return c.yAnualNeto; }, fmt: function (v) { return fmtPct(v); }, best: 'max' },
      { label: 'Spread Neto vs. CETES 28d', get: function (c) { return c.spreadCetes; }, fmt: function (v) { return fmtSignedPct(v, 2); }, best: 'max' },
      { label: '% Libre de ISR (Reemb. Capital)', get: function (c) { return c.rcPct; }, fmt: function (v) { return fmtPct(v, 1); }, best: 'max' },
      { label: 'Ocupación (%)', get: function (c) { return c.ocup; }, fmt: function (v) { return fmtPct(v, 1); }, best: 'max' },
      { label: 'Deuda LTV (%)', get: function (c) { return c.ltv; }, fmt: function (v) { return fmtPct(v, 1); }, best: 'min' },
      { label: 'Margen NOI (%)', get: function (c) { return c.margenNoi; }, fmt: function (v) { return fmtPct(v, 1); }, best: 'max' },
      { label: 'Desempeño YTD (%)', get: function (c) { return c.ytdPct; }, fmt: function (v) { return fmtSignedPct(v, 1); }, best: 'max' },
      { label: 'Potencial Consenso PO (%)', get: function (c) { return c.upside; }, fmt: function (v) { return fmtSignedPct(v, 1); }, best: 'max' }
    ];

    var rowsHtml = metricDefs.map(function (m) {
      var vals = picks.map(m.get);
      var validVals = vals.filter(function (v) { return v != null && isFinite(v); });
      var win = null;
      if (m.best && validVals.length >= 2) {
        win = m.best === 'max' ? Math.max.apply(null, validVals) : Math.min.apply(null, validVals);
      }
      return '<tr><td>' + esc(m.label) + '</td>' + picks.map(function (c, i) {
        var v = vals[i];
        var isBest = win != null && v != null && Math.abs(v - win) < 1e-6;
        return '<td class="num ' + (isBest ? 'fib-cmp-best' : '') + '">' + m.fmt(v) + '</td>';
      }).join('') + '</tr>';
    }).join('');

    return '<section class="fib-cmp-card" aria-label="Comparador cara a cara de FIBRAs">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">' +
        '<div>' +
          '<span class="concept-tag" style="margin:0">Comparador Cara a Cara · Hasta 4 FIBRAs</span>' +
          '<h2 style="margin:4px 0 2px;font-size:1.15rem">Compara Valuación NAV, Yields, Deuda y YTD lado a lado</h2>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-cmp-preset="FIBRAPL14,FMTY14,NEXT25,FNOVA17">Industriales: PL vs MTY vs NEXT</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-cmp-preset="FCFE18,FHIPO14,FUNO11,FMX23">Alto Flujo: FCFE vs FHIPO vs FUNO</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-cmp-preset="FSHOP13,FINN13,FIHO12,DANHOS13">Descuento NAV</button>' +
        '</div>' +
      '</div>' +
      '<div class="fib-cmp-pickers">' +
        [0, 1, 2, 3].map(function (slot) {
          var cur = state.compareTickers[slot] || '';
          return '<div>' +
            '<label class="field-label" for="fib-cmp-' + slot + '">FIBRA #' + (slot + 1) + '</label>' +
            '<select id="fib-cmp-' + slot + '" class="input" data-cmp-slot="' + slot + '">' +
              (slot >= 2 ? '<option value="">— Ninguna —</option>' : '') +
              allComp.map(function (c) {
                return '<option value="' + esc(c.ticker) + '"' + (cur === c.ticker ? ' selected' : '') + '>' + esc(c.ticker) + ' · ' + esc(c.raw.nombre) + '</option>';
              }).join('') +
            '</select>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div style="overflow-x:auto"><table class="fib-cmp-table">' +
        '<thead><tr><th>Indicador</th>' + picks.map(function (c) {
          return '<th><a class="fib-ticker-link" href="analizar.html?ticker=' + encodeURIComponent(c.yahoo) + '">' + esc(c.ticker) + '</a><div style="font-size:0.68rem;font-weight:600;color:var(--ink-muted)">' + esc(c.raw.sector) + '</div></th>';
        }).join('') + '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div>' +
      '<p class="fib-chart-note">En verde se destaca el indicador más favorable de cada fila entre las emisoras seleccionadas.</p>' +
    '</section>';
  }

  /* ---------------- MÓDULO 4: CLASIFICADOR 3 COLUMNAS ---------------- */
  function buildTiersHtml(filtered) {
    var byNetDesc = function (a, b) { return (b.yAnualNeto || -1) - (a.yAnualNeto || -1); };
    var high = filtered.filter(function (c) { return c.tier === 'high'; }).sort(byNetDesc);
    var mod = filtered.filter(function (c) { return c.tier === 'mod'; }).sort(byNetDesc);
    var low = filtered.filter(function (c) { return c.tier === 'low'; }).sort(byNetDesc);

    function renderCol(cls, title, badge, desc, items, colorVar) {
      var listHtml = !items.length
        ? '<p style="font-size:0.8rem;color:var(--ink-muted);margin:10px 0 0">Sin emisoras en esta categoría con los filtros actuales.</p>'
        : items.map(function (c) {
            var rk = c.rankNeto ? ('<span class="fib-rank-pill' + (c.rankNeto <= 3 ? ' fib-rank-top' : '') + '" style="margin-right:4px">#' + c.rankNeto + '</span>') : '';
            return '<div class="fib-tier-item" data-pick-calc="' + esc(c.ticker) + '" title="Clic para simular renta neta de ' + esc(c.ticker) + '">' +
              '<div style="min-width:0">' +
                '<div style="font-weight:700;font-size:0.84rem;color:var(--ink)">' + rk + esc(c.raw.nombre) + ' <span style="font-family:var(--font-mono);color:var(--ink-muted)">(' + esc(c.ticker) + ')</span></div>' +
                '<div style="font-size:0.74rem;color:var(--ink-muted);font-family:var(--font-mono)">Neta: ' + fmtMxn(c.distNeta, 4) + ' · NAV: ' + fmtSignedPct(c.navDiscPct, 1) + '</div>' +
              '</div>' +
              '<div style="text-align:right;flex-shrink:0">' +
                '<div class="num" style="font-weight:800;font-size:0.94rem;color:' + colorVar + '">' + fmtPct(c.yAnualNeto) + ' neto</div>' +
                '<div class="num" style="font-size:0.73rem;color:var(--ink-muted)">Bruto: ' + fmtPct(c.yAnualBruto) + '</div>' +
              '</div>' +
            '</div>';
          }).join('');

      return '<article class="fib-tier-col ' + cls + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
          '<h3 style="margin:0;font-size:0.98rem">' + esc(title) + '</h3>' +
          '<span class="snapshot-tag" style="font-size:0.7rem">' + esc(badge) + '</span>' +
        '</div>' +
        '<p style="font-size:0.78rem;color:var(--ink-muted);margin:6px 0 8px">' + esc(desc) + '</p>' +
        listHtml +
      '</article>';
    }

    return '<section aria-label="Clasificador dinámico de distribuciones">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px">' +
        '<h2 style="margin:0;font-size:1.18rem">Análisis de Distribuciones y Ranking Yield Neto (#TOP)</h2>' +
        '<span style="font-size:0.78rem;color:var(--ink-muted)">Haz clic en cualquier tarjeta para cargarla en el Simulador de Rentas</span>' +
      '</div>' +
      '<div class="fib-tiers-grid">' +
        renderCol('fib-tier-high', 'Alto Rendimiento', '≥ 6.50% Bruto', 'Líderes en flujo trimestral (incluye FIBRAs E como FCFE18 y FVIA16). El Reembolso de Capital conserva 100% libre de ISR.', high, 'var(--sig-green)') +
        renderCol('fib-tier-mod', 'Rendimiento Moderado', '3.00% – 6.49%', 'Equilibrio entre flujo constante por CBFI, expansión industrial/educativa y apreciación de capital.', mod, 'var(--sig-blue)') +
        renderCol('fib-tier-low', 'Reinversión / Bajo Flujo', '< 3.00%', 'Priorización de desarrollo inmobiliario, estabilización o distribuciones variables por evento.', low, 'var(--ink-secondary)') +
      '</div>' +
    '</section>';
  }

  /* ---------------- MÓDULO 5: 3 GRÁFICOS SVG SINCRONIZADOS ---------------- */
  function renderYieldChart(host, filtered) {
    if (!host) return;
    var pool = state.excludeExtra ? filtered.filter(function (c) { return !c.isExtra; }) : filtered;
    var sorted = pool.slice().sort(function (a, b) {
      var va = state.yieldOrder === 'bruto' ? (a.yAnualBruto || 0) : (a.yAnualNeto || 0);
      var vb = state.yieldOrder === 'bruto' ? (b.yAnualBruto || 0) : (b.yAnualNeto || 0);
      return vb - va;
    });

    var hdr =
      '<div class="fib-chart-hdr">' +
        '<div>' +
          '<h3 style="margin:0;font-size:0.98rem">Yield Anual. Bruto (%) vs. Neto (%) + Línea CETES</h3>' +
          '<p style="margin:2px 0 0;font-size:0.75rem;color:var(--ink-muted)">Impacto de ISR (30% sobre RF) frente a referencia CETES ' + state.cetes28.toFixed(2) + '%</p>' +
        '</div>' +
        '<div class="term-tf-group" role="group" aria-label="Orden de Yield">' +
          '<button type="button" class="term-tf-btn' + (state.yieldOrder === 'bruto' ? ' active' : '') + '" data-yord="bruto" aria-pressed="' + (state.yieldOrder === 'bruto' ? 'true' : 'false') + '">Orden Bruto</button>' +
          '<button type="button" class="term-tf-btn' + (state.yieldOrder === 'neto' ? ' active' : '') + '" data-yord="neto" aria-pressed="' + (state.yieldOrder === 'neto' ? 'true' : 'false') + '">Orden Neto</button>' +
        '</div>' +
      '</div>';

    if (!sorted.length) {
      host.innerHTML = hdr + '<p style="color:var(--ink-muted);font-size:0.84rem">Sin emisoras para graficar.</p>';
      return;
    }

    var rowH = 23;
    var W = 560, padL = 88, padR = 54, padT = 22, padB = 24;
    var H = padT + sorted.length * rowH + padB;
    var innerW = W - padL - padR;
    var maxVal = Math.max(12, state.cetes28 * 1.25, Math.max.apply(null, sorted.map(function (c) { return c.yAnualBruto || 0; })) * 1.12);
    var xAt = function (v) { return padL + (Math.max(0, v) / maxVal) * innerW; };

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var v = maxVal * f;
      var x = xAt(v).toFixed(1);
      return '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (H - padB) + '" stroke="currentColor" stroke-opacity="0.09"/>' +
        '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">' + v.toFixed(0) + '%</text>';
    }).join('');

    var cetesX = xAt(state.cetes28).toFixed(1);
    var cetesLine = '<line x1="' + cetesX + '" y1="' + (padT - 6) + '" x2="' + cetesX + '" y2="' + (H - padB) + '" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<text x="' + cetesX + '" y="' + (padT - 9) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#D97706">CETES ' + state.cetes28.toFixed(1) + '%</text>';

    var rowsSvg = sorted.map(function (c, i) {
      var y0 = padT + i * rowH + 2;
      var wB = Math.max(1, xAt(c.yAnualBruto || 0) - padL);
      var wN = Math.max(1, xAt(c.yAnualNeto || 0) - padL);
      return '<text x="' + (padL - 8) + '" y="' + (y0 + 12) + '" text-anchor="end" font-size="9.6" font-weight="700" font-family="var(--font-mono)" fill="currentColor">' + esc(c.ticker) + '</text>' +
        '<rect x="' + padL + '" y="' + y0 + '" width="' + wB.toFixed(1) + '" height="7.5" rx="2" fill="#2563EB" opacity="0.88"><title>' + esc(c.ticker) + ' · Bruto: ' + fmtPct(c.yAnualBruto) + '</title></rect>' +
        '<rect x="' + padL + '" y="' + (y0 + 8.5) + '" width="' + wN.toFixed(1) + '" height="7.5" rx="2" fill="#10B981" opacity="0.95"><title>' + esc(c.ticker) + ' · Neto: ' + fmtPct(c.yAnualNeto) + '</title></rect>' +
        '<text x="' + (padL + Math.max(wB, wN) + 5).toFixed(1) + '" y="' + (y0 + 12.5) + '" font-size="9.2" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.85">' + fmtPct(state.yieldOrder === 'bruto' ? c.yAnualBruto : c.yAnualNeto, 1) + '</text>';
    }).join('');

    host.innerHTML = hdr +
      '<div style="display:flex;gap:14px;font-size:0.74rem;margin-bottom:6px;color:var(--ink-secondary);flex-wrap:wrap">' +
        '<span><span class="fib-dot-sm" style="background:#2563EB"></span>Yield Bruto</span>' +
        '<span><span class="fib-dot-sm" style="background:#10B981"></span>Yield Neto</span>' +
        '<span><span class="fib-dot-sm" style="background:#F59E0B"></span>Referencia CETES 28d</span>' +
      '</div>' +
      '<div class="term-svg-host"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Comparativa de Yield Anualizado Bruto vs Neto">' +
        grid + rowsSvg + cetesLine +
      '</svg></div>' +
      '<p class="fib-chart-note">' + (state.excludeExtra ? 'Pagos extraordinarios (ej. FIBRAUP18 164.75%) ocultos para mantener una escala comparable.' : 'Mostrando todas las emisoras filtradas incluyendo distribuciones extraordinarias.') + '</p>';

    host.querySelectorAll('[data-yord]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.yieldOrder = b.getAttribute('data-yord');
        renderYieldChart(host, filtered);
      });
    });
  }

  function renderScatterChart(host, filtered) {
    if (!host) return;
    var pts = filtered.filter(function (c) { return c.ocup != null && c.ltv != null; });
    var hdr =
      '<div class="fib-chart-hdr">' +
        '<div>' +
          '<h3 style="margin:0;font-size:0.98rem">Ocupación (%) vs. Deuda LTV (%)</h3>' +
          '<p style="margin:2px 0 0;font-size:0.75rem;color:var(--ink-muted)">Eficiencia operativa frente al nivel de apalancamiento</p>' +
        '</div>' +
      '</div>';

    if (!pts.length) {
      host.innerHTML = hdr + '<p style="color:var(--ink-muted);font-size:0.84rem">Sin datos suficientes de Ocupación y LTV para los filtros actuales (las FIBRAs E carreteras no reportan ocupación inmobiliaria).</p>';
      return;
    }

    var W = 540, H = 370, padL = 46, padR = 26, padT = 22, padB = 40;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var minY = 50, maxY = 104, maxX = 50;
    var xAt = function (ltv) { return padL + (Math.max(0, Math.min(maxX, ltv)) / maxX) * innerW; };
    var yAt = function (oc) { return padT + innerH - ((Math.max(minY, Math.min(maxY, oc)) - minY) / (maxY - minY)) * innerH; };

    var sweetW = xAt(30) - padL;
    var sweetH = yAt(90) - padT;
    var sweetRect = '<rect x="' + padL + '" y="' + padT + '" width="' + sweetW.toFixed(1) + '" height="' + sweetH.toFixed(1) + '" fill="#10B981" fill-opacity="0.08"/>' +
      '<text x="' + (padL + 6) + '" y="' + (padT + 13) + '" font-size="8.8" font-weight="700" fill="#10B981">Zona conservadora (≥90% ocup · ≤30% LTV)</text>';

    var gridY = [50, 60, 70, 80, 90, 100].map(function (v) {
      var y = yAt(v).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.09"/>' +
        '<text x="' + (padL - 6) + '" y="' + (Number(y) + 3) + '" text-anchor="end" font-size="9.5" fill="currentColor" opacity="0.65">' + v + '%</text>';
    }).join('');
    var gridX = [0, 10, 20, 30, 40, 50].map(function (v) {
      var x = xAt(v).toFixed(1);
      return '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (H - padB) + '" stroke="currentColor" stroke-opacity="0.09"/>' +
        '<text x="' + x + '" y="' + (H - 18) + '" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">' + v + '%</text>';
    }).join('');

    var placedBoxes = [];
    var overlap = function (a, b) {
      return !(a.x2 + 3 < b.x1 || a.x1 - 3 > b.x2 || a.y2 + 2 < b.y1 || a.y1 - 2 > b.y2);
    };
    var candidates = [
      { dx: 9, dy: 3, anchor: 'start' }, { dx: -9, dy: 3, anchor: 'end' },
      { dx: 0, dy: -10, anchor: 'middle' }, { dx: 0, dy: 16, anchor: 'middle' },
      { dx: 12, dy: -10, anchor: 'start' }, { dx: -12, dy: -10, anchor: 'end' },
      { dx: 12, dy: 16, anchor: 'start' }, { dx: -12, dy: 16, anchor: 'end' },
      { dx: 22, dy: -18, anchor: 'start' }, { dx: -22, dy: -18, anchor: 'end' },
      { dx: 22, dy: 24, anchor: 'start' }, { dx: -22, dy: 24, anchor: 'end' },
      { dx: 0, dy: -24, anchor: 'middle' }, { dx: 0, dy: 28, anchor: 'middle' },
      { dx: 34, dy: 4, anchor: 'start' }, { dx: -34, dy: 4, anchor: 'end' }
    ];

    var sortedPts = pts.slice().sort(function (a, b) { return (b.ocup - a.ocup) || (a.ltv - b.ltv); });
    var circleObstacles = sortedPts.map(function (c) {
      var cx = xAt(c.ltv), cy = yAt(c.ocup);
      return { x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6 };
    });

    var leadersSvg = '', labelsSvg = '', circlesSvg = '';
    sortedPts.forEach(function (c, i) {
      var cx = xAt(c.ltv), cy = yAt(c.ocup);
      var col = SECTOR_COLORS[c.primarySeg] || '#2563EB';
      var shortLbl = c.ticker.replace(/^FIBRA/, 'F.');
      var bw = shortLbl.length * 5.3 + 4;
      var bh = 11;
      var chosen = null;

      for (var ci = 0; ci < candidates.length; ci++) {
        var cand = candidates[ci];
        var tx = cx + cand.dx, ty = cy + cand.dy;
        var x1 = cand.anchor === 'start' ? tx : (cand.anchor === 'end' ? tx - bw : tx - bw / 2);
        var y1 = ty - bh + 2;
        var box = { x1: x1, y1: y1, x2: x1 + bw, y2: y1 + bh };
        if (box.x1 < padL + 2 || box.x2 > W - padR - 2 || box.y1 < padT + 14 || box.y2 > H - padB - 2) continue;
        var collides = placedBoxes.some(function (pb) { return overlap(box, pb); }) ||
          circleObstacles.some(function (ob, oi) { return oi !== i && overlap(box, ob); });
        if (!collides) {
          chosen = { tx: tx, ty: ty, anchor: cand.anchor, box: box, dist: Math.hypot(cand.dx, cand.dy) };
          break;
        }
      }
      if (!chosen) {
        var ftx = Math.max(padL + 6, Math.min(W - padR - bw - 4, cx + 10));
        var fty = Math.max(padT + 24, Math.min(H - padB - 4, cy + (i % 2 ? 16 : -10)));
        chosen = { tx: ftx, ty: fty, anchor: 'start', box: { x1: ftx, y1: fty - bh + 2, x2: ftx + bw, y2: fty + 2 }, dist: 18 };
      }
      placedBoxes.push(chosen.box);

      if (chosen.dist >= 16) {
        var lx = chosen.anchor === 'start' ? chosen.tx - 2 : (chosen.anchor === 'end' ? chosen.tx + 2 : chosen.tx);
        leadersSvg += '<line x1="' + cx.toFixed(1) + '" y1="' + cy.toFixed(1) + '" x2="' + lx.toFixed(1) + '" y2="' + (chosen.ty - 3).toFixed(1) + '" stroke="currentColor" stroke-opacity="0.32" stroke-width="0.9"/>';
      }
      labelsSvg += '<text x="' + chosen.tx.toFixed(1) + '" y="' + chosen.ty.toFixed(1) + '" text-anchor="' + chosen.anchor + '" font-size="8.2" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.88">' + esc(shortLbl) + '</text>';
      circlesSvg += '<circle class="fib-sc-dot" data-sc-idx="' + i + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6" fill="' + col + '" fill-opacity="0.9" stroke="#FFFFFF" stroke-width="1.6" style="cursor:pointer">' +
        '<title>' + esc(c.ticker) + ' (' + esc(c.raw.sector) + ') · Ocup.: ' + c.ocup + '% · LTV: ' + c.ltv + '% · Neto: ' + fmtPct(c.yAnualNeto) + '</title>' +
      '</circle>';
    });

    var legend = Object.keys(SECTOR_COLORS).map(function (k) {
      return '<span><span class="fib-dot-sm" style="background:' + SECTOR_COLORS[k] + ';border-radius:50%"></span>' + esc(k) + '</span>';
    }).join('');

    host.innerHTML = hdr +
      '<div style="display:flex;flex-wrap:wrap;gap:9px;font-size:0.71rem;margin-bottom:6px;color:var(--ink-secondary)">' + legend + '</div>' +
      '<div class="term-svg-host chart-rel-wrap" id="fib-sc-wrap">' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de dispersión Ocupación versus Deuda LTV">' +
          sweetRect + gridY + gridX + leadersSvg + labelsSvg + circlesSvg +
          '<text x="' + (padL + innerW / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" opacity="0.7">Deuda LTV (%)</text>' +
        '</svg>' +
        '<div id="fib-sc-tip" class="chart-float-tip" hidden></div>' +
      '</div>' +
      '<p class="fib-chart-note">Pasa el cursor sobre cualquier punto para ver el detalle. La zona superior izquierda combina alta ocupación (≥ 90%) con bajo apalancamiento.</p>';

    var scWrap = host.querySelector('#fib-sc-wrap');
    var scTip = host.querySelector('#fib-sc-tip');
    if (scWrap && scTip) {
      host.querySelectorAll('.fib-sc-dot').forEach(function (dot) {
        dot.addEventListener('pointerenter', function (ev) {
          var c = sortedPts[Number(dot.getAttribute('data-sc-idx'))];
          if (!c) return;
          scTip.hidden = false;
          scTip.innerHTML =
            '<div style="font-weight:800">' + esc(c.ticker) + ' · ' + esc(c.raw.nombre) + '</div>' +
            '<div class="num" style="font-size:0.74rem;margin-top:2px">Ocup.: ' + c.ocup + '% · LTV: ' + c.ltv + '% · Neto: ' + fmtPct(c.yAnualNeto) + '</div>';
          var rect = scWrap.getBoundingClientRect();
          var leftPx = Math.max(8, Math.min(rect.width - (scTip.offsetWidth || 190) - 8, (ev.clientX - rect.left) - 90));
          scTip.style.left = leftPx + 'px';
          scTip.style.top = '8px';
        });
        dot.addEventListener('pointerleave', function () { scTip.hidden = true; });
      });
    }
  }

  function renderFinancialBarsChart(host, filtered) {
    if (!host) return;
    var isFin = state.barView === 'fin';
    var hdr =
      '<div class="fib-chart-hdr">' +
        '<div>' +
          '<h3 style="margin:0;font-size:0.98rem">' + (isFin ? 'Ingresos, NOI y FFO Trimestral 3T26 (M MXN)' : 'Potencial Bursátil Consenso vs. Precio Actual (%)') + '</h3>' +
          '<p style="margin:2px 0 0;font-size:0.75rem;color:var(--ink-muted)">' + (isFin ? 'Comparación directa de escala operativa reportada en millones de pesos' : 'Diferencia porcentual entre Precio Objetivo consenso externo y Precio CBFI actual') + '</p>' +
        '</div>' +
        '<div class="term-tf-group" role="group" aria-label="Vista de gráfico financiero">' +
          '<button type="button" class="term-tf-btn' + (isFin ? ' active' : '') + '" data-bview="fin" aria-pressed="' + (isFin ? 'true' : 'false') + '">Ingresos / NOI / FFO</button>' +
          '<button type="button" class="term-tf-btn' + (!isFin ? ' active' : '') + '" data-bview="po" aria-pressed="' + (!isFin ? 'true' : 'false') + '">Potencial Consenso (%)</button>' +
        '</div>' +
      '</div>';

    var W = 940, H = 316, padL = 62, padR = 20, padT = 24, padB = 56;
    var innerW = W - padL - padR, innerH = H - padT - padB;

    if (isFin) {
      var list = filtered.filter(function (c) { return c.ing != null || c.noi != null || c.ffo != null; })
        .sort(function (a, b) { return ((b.ing || b.ffo || 0) - (a.ing || a.ffo || 0)); });
      if (!list.length) {
        host.innerHTML = hdr + '<p style="color:var(--ink-muted);font-size:0.84rem">Sin cifras operativas reportadas para los filtros actuales.</p>';
        return;
      }
      var maxV = Math.max(100, Math.max.apply(null, list.map(function (c) { return Math.max(c.ing || 0, c.noi || 0, c.ffo || 0); })) * 1.12);
      var yAt = function (v) { return padT + innerH - (Math.max(0, v) / maxV) * innerH; };
      var gW = innerW / list.length;
      var bW = Math.min(16, Math.max(4, (gW * 0.72) / 3));

      var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
        var v = maxV * f;
        var y = yAt(v).toFixed(1);
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.09"/>' +
          '<text x="' + (padL - 8) + '" y="' + (Number(y) + 3) + '" text-anchor="end" font-size="9.5" fill="currentColor" opacity="0.68">$' + Math.round(v).toLocaleString('en-US') + 'M</text>';
      }).join('');

      var bars = list.map(function (c, i) {
        var cx = padL + i * gW + gW / 2;
        var vals = [
          { v: c.ing, col: '#1E293B', lbl: 'Ingresos' },
          { v: c.noi, col: '#2563EB', lbl: 'NOI' },
          { v: c.ffo, col: '#10B981', lbl: 'FFO' }
        ];
        var x0 = cx - (3 * bW + 4) / 2;
        var rects = vals.map(function (s, bi) {
          if (s.v == null || s.v <= 0) return '';
          var y = yAt(s.v);
          var h = Math.max(2, padT + innerH - y);
          return '<rect x="' + (x0 + bi * (bW + 2)).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + s.col + '"><title>' + esc(c.ticker) + ' · ' + s.lbl + ': ' + fmtM(s.v) + '</title></rect>';
        }).join('');
        return rects + '<text x="' + cx.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="8.2" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.82">' + esc(c.ticker.replace('FIBRA', 'F')) + '</text>';
      }).join('');

      host.innerHTML = hdr +
        '<div style="display:flex;gap:14px;font-size:0.74rem;margin-bottom:6px;color:var(--ink-secondary)">' +
          '<span><span class="fib-dot-sm" style="background:#1E293B"></span>Ingresos (M MXN)</span>' +
          '<span><span class="fib-dot-sm" style="background:#2563EB"></span>NOI (M MXN)</span>' +
          '<span><span class="fib-dot-sm" style="background:#10B981"></span>FFO / AFFO (M MXN)</span>' +
        '</div>' +
        '<div class="term-svg-host"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ingresos, NOI y FFO 3T26 por FIBRA">' + grid + bars + '</svg></div>';
    } else {
      var plist = filtered.filter(function (c) { return c.upside != null; }).sort(function (a, b) { return b.upside - a.upside; });
      if (!plist.length) {
        host.innerHTML = hdr + '<p style="color:var(--ink-muted);font-size:0.84rem">Sin emisoras con Precio Objetivo consenso en los filtros actuales.</p>';
        return;
      }
      var maxP = Math.max(15, Math.max.apply(null, plist.map(function (c) { return c.upside; })) * 1.15);
      var minP = Math.min(-5, Math.min.apply(null, plist.map(function (c) { return c.upside; })) * 1.15);
      var span = (maxP - minP) || 1;
      var yP = function (v) { return padT + innerH - ((v - minP) / span) * innerH; };
      var zeroY = yP(0);
      var gWp = innerW / plist.length;
      var bWp = Math.min(28, gWp * 0.62);

      var pGrid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
        var v = minP + span * f;
        var y = yP(v).toFixed(1);
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.09"/>' +
          '<text x="' + (padL - 8) + '" y="' + (Number(y) + 3) + '" text-anchor="end" font-size="9.5" fill="currentColor" opacity="0.68">' + v.toFixed(0) + '%</text>';
      }).join('');

      var pBars = plist.map(function (c, i) {
        var cx = padL + i * gWp + gWp / 2;
        var y = c.upside >= 0 ? yP(c.upside) : zeroY;
        var h = Math.max(2, Math.abs(yP(c.upside) - zeroY));
        var col = c.upside >= 0 ? '#10B981' : '#EF4444';
        var lblY = c.upside >= 0 ? (y - 5) : Math.min(H - 34, y + h + 11);
        return '<rect x="' + (cx - bWp / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bWp.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + col + '" opacity="0.9"><title>' + esc(c.ticker) + ': ' + (c.upside >= 0 ? '+' : '') + c.upside.toFixed(1) + '% (PO ' + fmtMxn(c.po) + ')</title></rect>' +
          '<text x="' + cx.toFixed(1) + '" y="' + lblY.toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="700" font-family="var(--font-mono)" fill="currentColor">' + (c.upside >= 0 ? '+' : '') + c.upside.toFixed(0) + '%</text>' +
          '<text x="' + cx.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="7.8" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.85">' + esc(c.ticker.replace('FIBRA', 'F')) + '</text>';
      }).join('');

      host.innerHTML = hdr +
        '<div class="term-svg-host"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Potencial bursátil consenso por FIBRA">' +
          pGrid +
          '<line x1="' + padL + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + zeroY.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.4"/>' +
          pBars +
        '</svg></div>';
    }

    host.querySelectorAll('[data-bview]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.barView = b.getAttribute('data-bview');
        renderFinancialBarsChart(host, filtered);
      });
    });
  }

  /* ---------------- MÓDULO 6: GUÍA DE FÓRMULAS ---------------- */
  function buildGuideHtml(allComp) {
    var fcfe = allComp.find(function (c) { return c.ticker === 'FCFE18'; });
    var next = allComp.find(function (c) { return c.ticker === 'NEXT25'; });
    var exampleRows = (fcfe && next) ? (
      '<table class="table" style="font-size:0.8rem"><thead><tr><th>Concepto (3T26)</th><th style="text-align:right">FCFE18 (Mixto E)</th><th style="text-align:right">NEXT25 (100% RF)</th></tr></thead><tbody>' +
        '<tr><td>Resultado Fiscal (RF)</td><td class="num" style="text-align:right">' + fmtMxn(fcfe.rf, 4) + '</td><td class="num" style="text-align:right">' + fmtMxn(next.rf, 4) + '</td></tr>' +
        '<tr><td>Reembolso de Capital (RC)</td><td class="num" style="text-align:right">' + fmtMxn(fcfe.rc, 4) + '</td><td class="num" style="text-align:right">' + fmtMxn(next.rc, 4) + '</td></tr>' +
        '<tr><td>Distribución Bruta</td><td class="num" style="text-align:right">' + fmtMxn(fcfe.distBruta, 4) + '</td><td class="num" style="text-align:right">' + fmtMxn(next.distBruta, 4) + '</td></tr>' +
        '<tr><td>Retención ISR (30% RF)</td><td class="num" style="text-align:right;color:var(--sig-red)">' + fmtMxn(fcfe.isr, 4) + '</td><td class="num" style="text-align:right;color:var(--sig-red)">' + fmtMxn(next.isr, 4) + '</td></tr>' +
        '<tr style="font-weight:800"><td>Distribución Neta</td><td class="num" style="text-align:right;color:var(--sig-green)">' + fmtMxn(fcfe.distNeta, 4) + '</td><td class="num" style="text-align:right;color:var(--sig-green)">' + fmtMxn(next.distNeta, 4) + '</td></tr>' +
        '<tr><td>Yield Anual. Bruto → Neto</td><td class="num" style="text-align:right">' + fmtPct(fcfe.yAnualBruto) + ' → <strong>' + fmtPct(fcfe.yAnualNeto) + '</strong></td><td class="num" style="text-align:right">' + fmtPct(next.yAnualBruto) + ' → <strong>' + fmtPct(next.yAnualNeto) + '</strong></td></tr>' +
      '</tbody></table>'
    ) : '';

    return '<section class="card" aria-label="Guía de fórmulas fiscales y financieras">' +
      '<span class="concept-tag" style="margin:0">Metodología y Régimen Fiscal Mexicano (Art. 187 LISR)</span>' +
      '<h2 style="margin:4px 0 6px;font-size:1.15rem">Guía de Fórmulas: NAV, ISR (RF vs. RC) y Spread CETES</h2>' +
      '<div class="fib-guide-grid">' +
        '<div>' +
          '<div class="fib-formula-box">' +
            '<strong>Valuación NAV y Rendimiento</strong><br>' +
            'Desc. / Premio NAV (%) = ((Precio CBFI − NAV) ÷ NAV) × 100<br>' +
            'Spread vs. CETES (%) = Yield Anual. Neto − Tasa CETES 28d<br><br>' +
            '<strong>Distribuciones e ISR (30% solo sobre RF)</strong><br>' +
            'Dist. Bruta = RF + RC &nbsp;·&nbsp; Retención ISR = RF × 0.30<br>' +
            'Dist. Neta = Dist. Bruta − Retención ISR<br>' +
            'Yield Anual. Neto = (Dist. Neta ÷ Precio CBFI) × 4<br>' +
            'Capital Meta Mensual = (Meta Mensual × 12) ÷ (Yield Neto / 100)' +
          '</div>' +
          '<p style="font-size:0.78rem;color:var(--ink-muted);margin:8px 0 0"><strong>Nota:</strong> El Reembolso de Capital (RC) no sufre retención de 30% al cobrarse, sino que reduce el costo promedio fiscal del CBFI al vender. Los precios objetivo y consenso externo son informativos y no constituyen asesoría de inversión.</p>' +
        '</div>' +
        '<div>' +
          '<h4 style="margin:0 0 8px">Ejemplo Real en Tabla: FCFE18 vs. NEXT25</h4>' +
          exampleRows +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- EVENTOS INTERACTIVOS ---------------- */
  function wireDynamicEvents(filtered, statsPool, allComp) {
    var cetesIn = document.getElementById('fib-cetes-in');
    if (cetesIn) cetesIn.addEventListener('change', function () {
      var v = Math.max(0, Math.min(30, Number(cetesIn.value) || 0));
      state.cetes28 = r2(v);
      try { global.localStorage.setItem(CETES_KEY, String(state.cetes28)); } catch (e) {}
      renderAll();
    });

    var sIn = document.getElementById('fib-search-in');
    var rSel = document.getElementById('fib-rec-sel');
    var stSel = document.getElementById('fib-strat-sel');
    var rBtn = document.getElementById('fib-reset-filters');

    if (sIn) sIn.addEventListener('input', function () {
      state.search = sIn.value;
      var pos = sIn.selectionStart;
      renderAll();
      var nextIn = document.getElementById('fib-search-in');
      if (nextIn) { nextIn.focus(); try { nextIn.setSelectionRange(pos, pos); } catch (e) {} }
    });
    if (rSel) rSel.addEventListener('change', function () { state.recFilter = rSel.value; renderAll(); });
    if (stSel) stSel.addEventListener('change', function () { state.stratFilter = stSel.value; renderAll(); });
    if (rBtn) rBtn.addEventListener('click', function () {
      state.search = ''; state.recFilter = 'all'; state.stratFilter = 'all'; state.segFilter = 'Todos';
      renderAll();
    });

    document.querySelectorAll('[data-fib-seg]').forEach(function (b) {
      b.addEventListener('click', function () { state.segFilter = b.getAttribute('data-fib-seg'); renderAll(); });
    });
    document.querySelectorAll('[data-fsort]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-fsort');
        if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortKey = k; state.sortDir = (k === 'ticker' || k === 'ltv' || k === 'pb' || k === 'navDiscPct' || k === 'rankNeto') ? 'asc' : 'desc'; }
        renderAll();
      });
    });

    document.querySelectorAll('tr[data-fidx] [data-field]').forEach(function (el) {
      el.addEventListener('change', function () {
        var tr = el.closest('tr[data-fidx]');
        if (!tr) return;
        var idx = parseInt(tr.getAttribute('data-fidx'), 10);
        var row = state.rows[idx];
        if (!row) return;
        var field = el.getAttribute('data-field');
        if (field === 'nombre' || field === 'sector' || field === 'capacidad_abr' || field === 'recomendacion') {
          row[field] = el.value.trim();
          if (field === 'sector') row.segmentos_filtro = inferSegments(row.sector);
        } else {
          var v = numOrNull(el.value);
          if (field === 'precio_cbfi') {
            if (v != null && v > 0) { row.precio_cbfi = r2(v); row._priceEdited = true; }
          } else if (field === 'nav_cbfi') {
            row.nav_cbfi = (v != null && v > 0) ? r2(v) : null;
          } else if (field === 'rf_cbfi' || field === 'rc_cbfi') {
            row[field] = Math.max(0, v || 0);
          } else {
            row[field] = v;
          }
        }
        saveUserRows();
        state.statusMsg = 'Celda actualizada (' + row.ticker + ') — NAV, Rankings #TOP y gráficas recalculados.';
        renderAll();
      });
    });

    document.querySelectorAll('[data-fib-wl]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (global.FundamentaState && global.FundamentaState.toggleWatchlist) {
          global.FundamentaState.toggleWatchlist(b.getAttribute('data-fib-wl'));
          renderAll();
        }
      });
    });

    // Calculadora dual
    document.querySelectorAll('[data-calcmode]').forEach(function (b) {
      b.addEventListener('click', function () { state.calcMode = b.getAttribute('data-calcmode'); renderAll(); });
    });
    var cAmt = document.getElementById('fib-calc-amt');
    var cGoal = document.getElementById('fib-calc-goal');
    var cSel = document.getElementById('fib-calc-sel');
    if (cAmt) cAmt.addEventListener('change', function () { state.calcAmount = Math.max(0, Number(cAmt.value) || 0); renderAll(); });
    if (cGoal) cGoal.addEventListener('change', function () { state.calcGoalMonth = Math.max(100, Number(cGoal.value) || 10000); renderAll(); });
    if (cSel) cSel.addEventListener('change', function () { state.calcSelection = cSel.value; renderAll(); });
    document.querySelectorAll('[data-calc-amt]').forEach(function (b) {
      b.addEventListener('click', function () { state.calcAmount = Number(b.getAttribute('data-calc-amt')); renderAll(); });
    });
    document.querySelectorAll('[data-calc-goal]').forEach(function (b) {
      b.addEventListener('click', function () { state.calcGoalMonth = Number(b.getAttribute('data-calc-goal')); renderAll(); });
    });
    document.querySelectorAll('[data-pick-goal]').forEach(function (el) {
      el.addEventListener('click', function () { state.calcSelection = el.getAttribute('data-pick-goal'); renderAll(); });
    });
    document.querySelectorAll('[data-pick-calc]').forEach(function (card) {
      card.addEventListener('click', function () {
        state.calcSelection = card.getAttribute('data-pick-calc');
        renderAll();
        var calcEl = document.querySelector('.fib-calc-card');
        if (calcEl && calcEl.scrollIntoView) calcEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    // Comparador cara a cara
    document.querySelectorAll('[data-cmp-slot]').forEach(function (selEl) {
      selEl.addEventListener('change', function () {
        var slot = parseInt(selEl.getAttribute('data-cmp-slot'), 10);
        state.compareTickers[slot] = selEl.value;
        renderAll();
      });
    });
    document.querySelectorAll('[data-cmp-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.compareTickers = b.getAttribute('data-cmp-preset').split(',');
        renderAll();
      });
    });

    // Toolbar
    var addBtn = document.getElementById('fib-add-btn');
    if (addBtn) addBtn.addEventListener('click', function () {
      var n = state.rows.length + 1;
      state.rows.push({
        ticker: 'FIBRA' + n,
        yahoo: 'FIBRA' + n + '.MX',
        nombre: 'Nueva Emisora',
        sector: 'Industrial',
        segmentos_filtro: ['Industrial'],
        precio_cbfi: 25.00,
        nav_cbfi: 30.00,
        capacidad_abr: '500,000 m²',
        ingresos_m_mxn: 300.0,
        noi_m_mxn: 240.0,
        ffo_m_mxn: 160.0,
        ocupacion_pct: 95.0,
        ltv_pct: 28.0,
        rf_cbfi: 0.2000,
        rc_cbfi: 0.2500,
        frecuencia_anual: 4,
        es_extraordinario: false,
        precio_objetivo: 29.00,
        recomendacion: 'Compra',
        _priceEdited: true
      });
      saveUserRows();
      state.statusMsg = 'Nueva emisora FIBRA' + n + ' agregada y lista para editar.';
      renderAll();
    });

    var restBtn = document.getElementById('fib-restore-btn');
    if (restBtn) restBtn.addEventListener('click', function () {
      state.rows = JSON.parse(JSON.stringify(state.baseData));
      try { global.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      state.statusMsg = 'Datos maestros 3T26 de las ' + state.rows.length + ' FIBRAs y FIBRAs E restaurados.';
      renderAll();
    });

    var expBtn = document.getElementById('fib-export-btn');
    if (expBtn) expBtn.addEventListener('click', function () { exportCsv(filtered); });

    var impBtn = document.getElementById('fib-import-btn');
    var impFile = document.getElementById('fib-import-file');
    if (impBtn && impFile) {
      impBtn.addEventListener('click', function () { impFile.click(); });
      impFile.addEventListener('change', function () {
        var f = impFile.files && impFile.files[0];
        if (!f) return;
        handleImportFile(f);
      });
    }
  }

  /* ---------------- EXPORTAR / IMPORTAR CSV Y EXCEL (.XLSX) ---------------- */
  function exportCsv(list) {
    var headers = [
      'TICKER', 'NOMBRE', 'SECTOR', 'PRECIO_CBFI', 'NAV_CBFI', 'DESC_PREMIO_PCT', 'P_VL',
      'VAR_1S_PCT', 'YTD_PCT', 'CAPACIDAD_ABR', 'INGRESOS_M', 'NOI_M', 'MARGEN_NOI_PCT',
      'FFO_M', 'MARGEN_FFO_PCT', 'OCUPACION_PCT', 'LTV_PCT', 'RF_CBFI', 'RC_CBFI',
      'DIST_BRUTA', 'ISR_30', 'DIST_NETA', 'YIELD_ANUAL_BRUTO_PCT', 'RANK_BRUTO',
      'YIELD_ANUAL_NETO_PCT', 'RANK_NETO', 'SPREAD_CETES_PCT', 'PRECIO_OBJETIVO', 'POTENCIAL_PCT', 'CONSENSO'
    ];
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var lines = [headers.join(',')];
    list.forEach(function (c) {
      lines.push([
        c.ticker, c.raw.nombre, c.raw.sector,
        c.price != null ? c.price.toFixed(2) : '',
        c.nav != null ? c.nav.toFixed(2) : '',
        c.navDiscPct != null ? c.navDiscPct.toFixed(2) : '',
        c.pb != null ? c.pb.toFixed(2) : '',
        c.weekChangePct != null ? c.weekChangePct.toFixed(2) : '',
        c.ytdPct != null ? c.ytdPct.toFixed(2) : '',
        c.raw.capacidad_abr || '',
        c.ing != null ? c.ing : '', c.noi != null ? c.noi : '',
        c.margenNoi != null ? c.margenNoi.toFixed(2) : '',
        c.ffo != null ? c.ffo : '', c.margenFfo != null ? c.margenFfo.toFixed(2) : '',
        c.ocup != null ? c.ocup : '', c.ltv != null ? c.ltv : '',
        c.rf.toFixed(4), c.rc.toFixed(4), c.distBruta.toFixed(4), c.isr.toFixed(4), c.distNeta.toFixed(4),
        c.yAnualBruto != null ? c.yAnualBruto.toFixed(2) : '', c.rankBruto != null ? c.rankBruto : '',
        c.yAnualNeto != null ? c.yAnualNeto.toFixed(2) : '', c.rankNeto != null ? c.rankNeto : '',
        c.spreadCetes != null ? c.spreadCetes.toFixed(2) : '',
        c.po != null ? c.po.toFixed(2) : '',
        c.upside != null ? c.upside.toFixed(2) : '',
        c.raw.recomendacion || ''
      ].map(q).join(','));
    });
    var blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Fundamenta-Fibrometro-23-Emisoras.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatus('CSV exportado con ' + list.length + ' FIBRAs y FIBRAs E (incluye NAV, YTD y Rankings).');
  }

  function parseCsvText(text) {
    var rows = [];
    var cur = [], val = '', inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"' && text[i + 1] === '"') { val += '"'; i++; }
        else if (ch === '"') inQ = false;
        else val += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { cur.push(val.trim()); val = ''; }
        else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && text[i + 1] === '\n') i++;
          cur.push(val.trim()); val = '';
          if (cur.some(Boolean)) rows.push(cur);
          cur = [];
        } else val += ch;
      }
    }
    if (val || cur.length) { cur.push(val.trim()); if (cur.some(Boolean)) rows.push(cur); }
    return rows;
  }

  function applyImportedMatrix(matrix) {
    if (!matrix || matrix.length < 2) {
      setStatus('Archivo vacío o sin filas de datos.');
      return;
    }
    var hdrs = matrix[0].map(function (h) { return String(h || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    var col = function (names) {
      for (var n = 0; n < names.length; n++) {
        var idx = hdrs.findIndex(function (h) { return h.indexOf(names[n]) >= 0; });
        if (idx >= 0) return idx;
      }
      return -1;
    };
    var iTick = col(['TICKER', 'EMISORA']);
    var iNom = col(['NOMBRE']);
    var iSec = col(['SECTOR']);
    var iPre = col(['PRECIOCBFI', 'PRECIO']);
    var iNav = col(['NAVCBFI', 'NAV']);
    var iAbr = col(['ABR', 'CAPACIDAD']);
    var iIng = col(['INGRESO']);
    var iNoi = col(['NOI']);
    var iFfo = col(['FFO', 'AFFO']);
    var iOcu = col(['OCUP']);
    var iLtv = col(['LTV', 'DEUDA']);
    var iRf = col(['RFCBFI', 'RESULTADOFISCAL', 'RF']);
    var iRc = col(['RCCBFI', 'REEMBOLSO', 'RC']);
    var iPo = col(['OBJETIVO', 'PO']);
    var iRec = col(['CONSENSO', 'RECOMENDACION']);

    if (iTick < 0) {
      setStatus('No se encontró la columna TICKER en el archivo importado.');
      return;
    }
    var cleanNum = function (v) {
      if (v == null || v === '') return null;
      var s = String(v).replace(/[$,%\s]/g, '').replace(/,/g, '');
      var n = Number(s);
      return isFinite(n) ? n : null;
    };
    var imported = [];
    for (var r = 1; r < matrix.length; r++) {
      var line = matrix[r];
      var tk = String(line[iTick] || '').trim().toUpperCase().replace(/\.MX$/, '');
      if (!tk || tk.indexOf('PROM') === 0 || tk.indexOf('TOTAL') === 0) continue;
      var sec = iSec >= 0 && line[iSec] ? String(line[iSec]).trim() : 'Diversificado';
      imported.push({
        ticker: tk,
        yahoo: tk + '.MX',
        nombre: iNom >= 0 && line[iNom] ? String(line[iNom]).trim() : tk,
        sector: sec,
        segmentos_filtro: inferSegments(sec),
        precio_cbfi: cleanNum(iPre >= 0 ? line[iPre] : null) || 10,
        nav_cbfi: cleanNum(iNav >= 0 ? line[iNav] : null),
        capacidad_abr: iAbr >= 0 ? String(line[iAbr] || '') : '',
        ingresos_m_mxn: cleanNum(iIng >= 0 ? line[iIng] : null),
        noi_m_mxn: cleanNum(iNoi >= 0 ? line[iNoi] : null),
        ffo_m_mxn: cleanNum(iFfo >= 0 ? line[iFfo] : null),
        ocupacion_pct: cleanNum(iOcu >= 0 ? line[iOcu] : null),
        ltv_pct: cleanNum(iLtv >= 0 ? line[iLtv] : null),
        rf_cbfi: cleanNum(iRf >= 0 ? line[iRf] : 0) || 0,
        rc_cbfi: cleanNum(iRc >= 0 ? line[iRc] : 0) || 0,
        frecuencia_anual: 4,
        es_extraordinario: false,
        precio_objetivo: cleanNum(iPo >= 0 ? line[iPo] : null),
        recomendacion: iRec >= 0 && line[iRec] ? String(line[iRec]).trim() : 'Sin cobertura',
        _priceEdited: true
      });
    }
    if (!imported.length) {
      setStatus('No se detectaron emisoras válidas en el archivo.');
      return;
    }
    state.rows = imported;
    saveUserRows();
    state.statusMsg = 'Importación completada: ' + imported.length + ' emisoras cargadas.';
    renderAll();
  }

  function handleImportFile(file) {
    var name = file.name.toLowerCase();
    if (name.endsWith('.csv') || name.endsWith('.txt')) {
      var reader = new FileReader();
      reader.onload = function () { applyImportedMatrix(parseCsvText(String(reader.result || ''))); };
      reader.readAsText(file, 'utf-8');
      return;
    }
    setStatus('Cargando lector Excel (.xlsx)…');
    var loadSheetJs = function (cb) {
      if (global.XLSX) return cb();
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      s.onload = cb;
      s.onerror = function () { setStatus('No se pudo cargar SheetJS para .xlsx; convierte tu archivo a .csv e intenta de nuevo.'); };
      document.head.appendChild(s);
    };
    loadSheetJs(function () {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var wb = global.XLSX.read(new Uint8Array(reader.result), { type: 'array' });
          var ws = wb.Sheets[wb.SheetNames[0]];
          var matrix = global.XLSX.utils.sheet_to_json(ws, { header: 1 });
          applyImportedMatrix(matrix);
        } catch (e) {
          setStatus('Error al leer el archivo Excel: ' + (e && e.message ? e.message : 'formato inválido'));
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
