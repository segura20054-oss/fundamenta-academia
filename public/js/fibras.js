/* ==========================================================================
   FUNDAMENTA · Fibrómetro Consolidado (16 FIBRAs Mexicanas · BMV/BIVA)
   - Precios CBFI y P/VL (NAV) en vivo vía /api/fibras + corte 3T26 editable
   - 25 apartados con recálculo inmediato de ISR 30% (RF vs RC), Yields, NOI/FFO
   - Simulador de Rentas Netas (Ingreso Pasivo), Clasificador 3 columnas y
     3 Gráficos SVG sincronizados (Yields, Ocupación vs LTV, Ingresos/NOI/FFO)
   - Importar CSV / XLSX (SheetJS bajo demanda), Exportar CSV, localStorage
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'fundamenta_fibras_user_v1';
  var SEGMENTS = ['Todos', 'Industrial', 'Comercial / Mixto', 'Diversificado', 'Hotelero', 'Hipotecario', 'Habitacional'];
  var SECTOR_OPTIONS = [
    'Industrial', 'Industrial / Comercial', 'Industrial / Oficinas', 'Industrial / Agro',
    'Comercial / Retail', 'Comercial / Oficinas', 'Mixto / Comercial',
    'Diversificado', 'Hotelero', 'Hipotecario', 'Habitacional'
  ];
  var REC_OPTIONS = ['Compra', 'Mantener', 'Venta', 'Sin cobertura'];
  var SECTOR_COLORS = {
    'Industrial': '#2563EB',
    'Comercial / Mixto': '#0F766E',
    'Diversificado': '#7C3AED',
    'Hotelero': '#D97706',
    'Hipotecario': '#059669',
    'Habitacional': '#DB2777'
  };

  var state = {
    baseData: [],
    rows: [],
    liveQuotes: {},
    priceMode: 'live', // 'live' | 'base'
    excludeExtra: true,
    search: '',
    recFilter: 'all',
    stratFilter: 'all',
    segFilter: 'Todos',
    sortKey: 'precio_cbfi',
    sortDir: 'asc',
    yieldOrder: 'neto', // 'bruto' | 'neto'
    barView: 'fin', // 'fin' | 'po'
    calcAmount: 100000,
    calcSelection: '__BASKET__',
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

  function fmtPct(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return v.toFixed(d) + '%';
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

  /* ---------------- MOTOR MATEMÁTICO (25 APARTADOS) ---------------- */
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
      changePct: lq.changePct != null ? lq.changePct : null,
      pb: lq.pb != null ? lq.pb : null,
      rf: rf,
      rc: rc,
      distBruta: distBruta,
      isr: isr,
      distNeta: distNeta,
      yTrimBruto: yTrimBruto,
      yAnualBruto: yAnualBruto,
      yTrimNeto: yTrimNeto,
      yAnualNeto: yAnualNeto,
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
      isExtra: Boolean(row.es_extraordinario)
    };
  }

  function getFilteredComputed() {
    var q = state.search.trim().toLowerCase();
    var list = state.rows.map(computeRow).filter(function (c) {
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
      else if (state.sortKey === 'yAnualNeto') { va = a.yAnualNeto; vb = b.yAnualNeto; }
      else if (state.sortKey === 'yAnualBruto') { va = a.yAnualBruto; vb = b.yAnualBruto; }
      else if (state.sortKey === 'ocup') { va = a.ocup; vb = b.ocup; }
      else if (state.sortKey === 'ltv') { va = a.ltv; vb = b.ltv; }
      else if (state.sortKey === 'pb') { va = a.pb; vb = b.pb; }
      else if (state.sortKey === 'upside') { va = a.upside; vb = b.upside; }
      else { va = a.price; vb = b.price; }
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      return (va - vb) * dir;
    });
    return list;
  }

  function saveUserRows() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.rows));
    } catch (e) {}
  }

  function loadUserRows() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch (e) { return null; }
  }

  function setStatus(msg) {
    state.statusMsg = msg;
    var el = document.getElementById('fib-status-slot');
    if (el) {
      el.textContent = msg;
      el.hidden = !msg;
    }
  }

  /* ---------------- CARGA INICIAL + PRECIOS EN VIVO ---------------- */
  function fetchLiveQuotes(forceFresh) {
    var pill = document.getElementById('fib-live-status');
    var btn = document.getElementById('fib-refresh-btn');
    if (global.location.protocol === 'file:') {
      if (pill) pill.textContent = 'Modo local · Precios 3T26';
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = '↻ Actualizando…'; }
    var tickers = state.rows.map(function (r) { return r.ticker; }).join(',');
    var url = '/api/fibras?tickers=' + encodeURIComponent(tickers) + (forceFresh ? '&fresh=1&_t=' + Date.now() : '');
    var req = (global.FundamentaData && !forceFresh)
      ? global.FundamentaData.fetchQueued(url, { cacheKey: 'fibras:live:' + tickers })
      : global.fetch(url).then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); });

    req.then(function (res) {
      if (res && res.ok && res.body && res.body.quotes) {
        state.liveQuotes = res.body.quotes;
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
      if (btn) { btn.disabled = false; btn.textContent = '↻ Actualizar precios'; }
    });
  }

  function init() {
    global.fetch('data/fibras-base.json').then(function (r) { return r.json(); }).then(function (json) {
      state.baseData = (json && Array.isArray(json.fibras)) ? json.fibras : [];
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

  /* ---------------- RENDER COMPLETO ---------------- */
  function renderAll() {
    var app = document.getElementById('fib-app');
    if (!app) return;
    var allComp = state.rows.map(computeRow);
    var filtered = getFilteredComputed();
    var metaCnt = document.getElementById('fib-meta-count');
    if (metaCnt) metaCnt.textContent = state.rows.length + ' Fibras Activas';

    // Para promedios de Yield y escalas, respetar interruptor de excluir extraordinarios
    var statsPool = state.excludeExtra ? filtered.filter(function (c) { return !c.isExtra; }) : filtered;
    if (!statsPool.length) statsPool = filtered;

    var buyCnt = filtered.filter(function (c) { return c.raw.recomendacion === 'Compra'; }).length;
    var holdCnt = filtered.filter(function (c) { return c.raw.recomendacion === 'Mantener'; }).length;

    var ybArr = statsPool.map(function (c) { return c.yAnualBruto; }).filter(function (v) { return v != null; });
    var ynArr = statsPool.map(function (c) { return c.yAnualNeto; }).filter(function (v) { return v != null; });
    var medBruto = median(ybArr), medNeto = median(ynArr);
    var avgBruto = avg(ybArr), avgNeto = avg(ynArr);

    var sumIng = filtered.reduce(function (s, c) { return s + (c.ing || 0); }, 0);
    var sumNoi = filtered.reduce(function (s, c) { return s + (c.noi || 0); }, 0);
    var sumFfo = filtered.reduce(function (s, c) { return s + (c.ffo || 0); }, 0);
    var avgOcup = avg(filtered.map(function (c) { return c.ocup; }).filter(function (v) { return v != null; }));
    var avgLtv = avg(filtered.map(function (c) { return c.ltv; }).filter(function (v) { return v != null; }));
    var avgMNoi = avg(filtered.map(function (c) { return c.margenNoi; }).filter(function (v) { return v != null; }));
    var avgUp = avg(filtered.map(function (c) { return c.upside; }).filter(function (v) { return v != null; }));
    var avgPb = avg(filtered.map(function (c) { return c.pb; }).filter(function (v) { return v != null && v > 0; }));
    var avgPrice = avg(filtered.map(function (c) { return c.price; }).filter(function (v) { return v != null; }));
    var avgPo = avg(filtered.map(function (c) { return c.po; }).filter(function (v) { return v != null; }));

    // Conteos de segmentos sobre universo completo
    var segCounts = {};
    SEGMENTS.forEach(function (s) {
      segCounts[s] = s === 'Todos' ? allComp.length : allComp.filter(function (c) { return c.segs.indexOf(s) >= 0; }).length;
    });

    app.innerHTML =
      /* MÓDULO 1: 5 KPI CARDS */
      '<section class="fib-kpi-grid" aria-label="Indicadores clave del sector FIBRAs">' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Emisoras Filtradas</span>' +
          '<div class="fib-kpi-val">' + filtered.length + ' <span style="font-size:0.8rem;color:var(--ink-muted)">/ ' + state.rows.length + '</span></div>' +
          '<span class="fib-kpi-sub">' + buyCnt + ' Compra · ' + holdCnt + ' Mantener</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Yield Anual. Mediana (Bruto / Neto)</span>' +
          '<div class="fib-kpi-val" style="color:var(--sig-green)">' + fmtPct(medBruto) + ' <span style="color:var(--ink-muted);font-weight:400">/</span> ' + fmtPct(medNeto) + '</div>' +
          '<span class="fib-kpi-sub">Prom.: ' + fmtPct(avgBruto) + ' bruto · ' + fmtPct(avgNeto) + ' neto' + (state.excludeExtra ? ' (sin extra.)' : '') + '</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">NOI Total 3T26 (Reportado)</span>' +
          '<div class="fib-kpi-val" style="color:var(--sig-blue)">' + fmtM(sumNoi) + '</div>' +
          '<span class="fib-kpi-sub">Ingresos ' + fmtM(sumIng) + ' · FFO ' + fmtM(sumFfo) + '</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Ocupación / LTV Prom.</span>' +
          '<div class="fib-kpi-val">' + fmtPct(avgOcup, 1) + ' <span style="color:var(--ink-muted);font-weight:400">/</span> ' + fmtPct(avgLtv, 1) + '</div>' +
          '<span class="fib-kpi-sub">Margen NOI prom.: ' + fmtPct(avgMNoi, 1) + '</span>' +
        '</article>' +
        '<article class="fib-kpi">' +
          '<span class="fib-kpi-lbl">Potencial Consenso / P/VL</span>' +
          '<div class="fib-kpi-val" style="color:' + ((avgUp || 0) >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (avgUp != null ? ((avgUp >= 0 ? '+' : '') + avgUp.toFixed(1) + '%') : '—') + '</div>' +
          '<span class="fib-kpi-sub">P/VL prom. ' + (avgPb != null ? avgPb.toFixed(2) + 'x' : '—') + ' · Prom. ' + fmtMxn(avgPrice) + ' vs PO ' + fmtMxn(avgPo) + '</span>' +
        '</article>' +
      '</section>' +

      /* MÓDULO 2: BÚSQUEDA Y FILTROS CRUZADOS */
      '<section class="fib-filters-card" aria-label="Filtros del Fibrómetro">' +
        '<div class="fib-filters-row">' +
          '<div>' +
            '<label class="field-label" for="fib-search-in">Buscar por ticker, nombre o sector</label>' +
            '<input id="fib-search-in" class="input" type="search" value="' + esc(state.search) + '" placeholder="Ej. FUNO11, Prologis, Hotelero, Compra…">' +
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
        '<div class="fib-seg-row" role="group" aria-label="Filtrar por segmento inmobiliario">' +
          '<span style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-right:4px">Segmento:</span>' +
          SEGMENTS.map(function (seg) {
            return '<button type="button" class="fib-seg-pill' + (state.segFilter === seg ? ' active' : '') + '" data-fib-seg="' + esc(seg) + '">' + esc(seg) + ' (' + segCounts[seg] + ')</button>';
          }).join('') +
        '</div>' +
      '</section>' +

      /* MÓDULO 3: TABLA MAESTRA EDITABLE (25 APARTADOS + P/VL) */
      '<section class="card" style="margin-bottom:18px" aria-label="Tabla maestra editable de FIBRAs">' +
        '<div class="fib-toolbar">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Tabla Maestra Editable · 25 Apartados + P/VL en vivo</span>' +
            '<h2 style="margin:4px 0 0;font-size:1.15rem">Indicadores Operativos y Desglose Fiscal (RF vs. RC)</h2>' +
            '<p style="margin:2px 0 0;font-size:0.8rem;color:var(--ink-muted)">Edita cualquier celda (Precio, Ingresos, NOI, FFO, RF, RC o PO) y las fórmulas, KPIs y gráficas se recalculan al instante. Tus cambios se guardan automáticamente.</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<input type="file" id="fib-import-file" accept=".csv,.xlsx,.xls" hidden>' +
            '<button type="button" class="btn btn-primary btn-sm" id="fib-import-btn">Importar Excel / CSV</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="fib-export-btn">Exportar CSV</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="fib-add-btn">+ Agregar Emisora</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="fib-restore-btn" style="color:var(--sig-red);border-color:var(--sig-red-border)">Restaurar base 3T26</button>' +
          '</div>' +
        '</div>' +
        '<div id="fib-status-slot" class="fib-status-banner"' + (state.statusMsg ? '' : ' hidden') + '>' + esc(state.statusMsg) + '</div>' +
        '<div class="fib-legend-row">' +
          '<span><span class="fib-dot-sm" style="background:var(--sig-green)"></span>Yield Neto Alto (≥ 6.50%)</span>' +
          '<span><span class="fib-dot-sm" style="background:var(--sig-blue)"></span>Yield Moderado (3.00% – 6.49%)</span>' +
          '<span><span class="fib-dot-sm" style="background:var(--sig-red)"></span>Retención ISR 30% sobre Resultado Fiscal (RF × 0.30)</span>' +
          '<span style="color:var(--ink-muted)">* FMTY14 paga mensual: RF/RC reflejan suma trimestral (3M).</span>' +
        '</div>' +
        buildMasterTableHtml(filtered, statsPool) +
      '</section>' +

      /* EXTRA DE ALTO VALOR: SIMULADOR DE RENTAS NETAS (INGRESO PASIVO) */
      buildIncomeCalculatorHtml(filtered) +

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
      buildGuideHtml(allComp, statsPool);

    wireDynamicEvents(filtered, statsPool);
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
      ? '<tr><td colspan="25" style="text-align:center;padding:24px;color:var(--ink-muted)">Ninguna FIBRA coincide con los filtros actuales. Pulsa «Restablecer filtros».</td></tr>'
      : filtered.map(function (c) {
          var r = c.raw;
          var idx = state.rows.indexOf(r);
          var inWl = wl.indexOf(c.yahoo) >= 0;
          var yCls = c.tier === 'high' ? 'fib-y-high' : (c.tier === 'mod' ? 'fib-y-mod' : 'fib-y-low');
          var chgBadge = c.changePct != null
            ? (' <span style="font-size:0.68rem;color:' + (c.changePct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (c.changePct >= 0 ? '+' : '') + c.changePct.toFixed(1) + '%</span>')
            : '';
          var pbBadge = c.pb != null
            ? ('<span class="sig ' + (c.pb < 0.85 ? 'sig-green' : (c.pb <= 1.15 ? 'sig-amber' : 'sig-blue')) + '" style="font-size:0.7rem">' + c.pb.toFixed(2) + 'x</span>')
            : '—';
          var extraTag = c.isExtra ? ' <span class="sig sig-amber" style="font-size:0.62rem;padding:1px 5px" title="Distribución extraordinaria">Extra.</span>' : '';
          var mensTag = r.pago_mensual ? ' <span class="snapshot-tag" style="font-size:0.62rem;padding:1px 4px" title="Pago mensual (cifra = suma trimestral)">Mens.</span>' : '';

          return '<tr data-fidx="' + idx + '" class="' + (c.isExtra ? 'fib-extra-row' : '') + '">' +
            '<td class="fib-sticky"><div class="fib-ticker-cell">' +
              '<div><a class="fib-ticker-link" href="analizar.html?ticker=' + encodeURIComponent(c.yahoo) + '" title="Abrir ficha completa en el Terminal">' + esc(c.ticker) + '</a>' + extraTag + mensTag + '</div>' +
              '<button type="button" class="fib-mini-btn' + (inWl ? ' on' : '') + '" data-fib-wl="' + esc(c.yahoo) + '" aria-label="' + (inWl ? 'Quitar de Watchlist' : 'Seguir en Watchlist') + '" title="' + (inWl ? 'En Watchlist' : 'Seguir en Watchlist') + '">' + (inWl ? '★' : '☆') + '</button>' +
            '</div></td>' +
            '<td><input class="fib-in fib-in-txt" type="text" data-field="nombre" value="' + esc(r.nombre) + '" aria-label="Nombre ' + esc(c.ticker) + '"></td>' +
            '<td><select class="fib-sel" data-field="sector" aria-label="Sector ' + esc(c.ticker) + '">' +
              SECTOR_OPTIONS.map(function (opt) { return '<option value="' + esc(opt) + '"' + (r.sector === opt ? ' selected' : '') + '>' + esc(opt) + '</option>'; }).join('') +
            '</select></td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.01" min="0.01" data-field="precio_cbfi" value="' + (c.price != null ? c.price.toFixed(2) : '') + '" aria-label="Precio CBFI ' + esc(c.ticker) + '">' + chgBadge + '</td>' +
            '<td class="fib-num-cell">' + pbBadge + '</td>' +
            '<td><input class="fib-in fib-in-txt" style="width:124px" type="text" data-field="capacidad_abr" value="' + esc(r.capacidad_abr || '') + '" aria-label="ABR ' + esc(c.ticker) + '"></td>' +

            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.1" data-field="ingresos_m_mxn" value="' + (c.ing != null ? c.ing : '') + '" placeholder="—" aria-label="Ingresos ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.1" data-field="noi_m_mxn" value="' + (c.noi != null ? c.noi : '') + '" placeholder="—" aria-label="NOI ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + fmtPct(c.margenNoi, 1) + '</td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.1" data-field="ffo_m_mxn" value="' + (c.ffo != null ? c.ffo : '') + '" placeholder="—" aria-label="FFO ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + fmtPct(c.margenFfo, 1) + '</td>' +
            '<td class="fib-num-cell"><input class="fib-in" style="width:64px" type="number" step="0.1" min="0" max="100" data-field="ocupacion_pct" value="' + (c.ocup != null ? c.ocup : '') + '" placeholder="—" aria-label="Ocupación ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell"><input class="fib-in" style="width:64px" type="number" step="0.1" min="0" max="100" data-field="ltv_pct" value="' + (c.ltv != null ? c.ltv : '') + '" placeholder="—" aria-label="LTV ' + esc(c.ticker) + '"></td>' +

            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.0001" min="0" data-field="rf_cbfi" value="' + c.rf.toFixed(4) + '" aria-label="Resultado Fiscal ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.0001" min="0" data-field="rc_cbfi" value="' + c.rc.toFixed(4) + '" aria-label="Reembolso Capital ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell">' + fmtMxn(c.distBruta, 4) + '</td>' +
            '<td class="fib-isr-cell">' + fmtMxn(c.isr, 4) + '</td>' +
            '<td class="fib-num-cell ' + yCls + '">' + fmtMxn(c.distNeta, 4) + '</td>' +
            '<td class="fib-num-cell">' + fmtPct(c.yTrimBruto) + '</td>' +
            '<td class="fib-num-cell ' + yCls + '">' + fmtPct(c.yAnualBruto) + '</td>' +
            '<td class="fib-num-cell">' + fmtPct(c.yTrimNeto) + '</td>' +
            '<td class="fib-num-cell ' + yCls + '">' + fmtPct(c.yAnualNeto) + '</td>' +

            '<td class="fib-num-cell"><input class="fib-in" type="number" step="0.05" min="0" data-field="precio_objetivo" value="' + (c.po != null ? c.po.toFixed(2) : '') + '" placeholder="—" aria-label="Precio Objetivo ' + esc(c.ticker) + '"></td>' +
            '<td class="fib-num-cell" style="font-weight:700;color:' + (c.upside == null ? 'var(--ink-muted)' : (c.upside >= 0 ? 'var(--sig-green)' : 'var(--sig-red)')) + '">' + (c.upside != null ? ((c.upside >= 0 ? '+' : '') + c.upside.toFixed(1) + '%') : '—') + '</td>' +
            '<td><select class="fib-sel fib-sel-rec" data-field="recomendacion" aria-label="Consenso externo ' + esc(c.ticker) + '">' +
              REC_OPTIONS.map(function (opt) { return '<option value="' + esc(opt) + '"' + (r.recomendacion === opt ? ' selected' : '') + '>' + esc(opt) + '</option>'; }).join('') +
            '</select></td>' +
          '</tr>';
        }).join('');

    // Pie resumen dinámico
    var pAvg = avg(filtered.map(function (c) { return c.price; }).filter(Boolean));
    var pbAvg = avg(filtered.map(function (c) { return c.pb; }).filter(function (v) { return v != null && v > 0; }));
    var sumIng = filtered.reduce(function (s, c) { return s + (c.ing || 0); }, 0);
    var sumNoi = filtered.reduce(function (s, c) { return s + (c.noi || 0); }, 0);
    var sumFfo = filtered.reduce(function (s, c) { return s + (c.ffo || 0); }, 0);
    var mNoiAvg = avg(filtered.map(function (c) { return c.margenNoi; }).filter(function (v) { return v != null; }));
    var mFfoAvg = avg(filtered.map(function (c) { return c.margenFfo; }).filter(function (v) { return v != null; }));
    var ocAvg = avg(filtered.map(function (c) { return c.ocup; }).filter(function (v) { return v != null; }));
    var ltvAvg = avg(filtered.map(function (c) { return c.ltv; }).filter(function (v) { return v != null; }));
    var ybAvg = avg(statsPool.map(function (c) { return c.yAnualBruto; }).filter(function (v) { return v != null; }));
    var ynAvg = avg(statsPool.map(function (c) { return c.yAnualNeto; }).filter(function (v) { return v != null; }));
    var upAvg = avg(filtered.map(function (c) { return c.upside; }).filter(function (v) { return v != null; }));
    var poAvg = avg(filtered.map(function (c) { return c.po; }).filter(function (v) { return v != null; }));

    return '<div class="fib-table-wrap"><table class="fib-table">' +
      '<thead>' +
        '<tr class="fib-group-row">' +
          '<th class="fib-sticky fib-g1">1. Emisora</th>' +
          '<th colspan="5" class="fib-g1">Perfil y Valoración Bursátil (1–5 + P/VL)</th>' +
          '<th colspan="7" class="fib-g2">Métricas Operativas y Financieras 3T26 (6–14)</th>' +
          '<th colspan="9" class="fib-g3">Desglose Fiscal Trimestral y Yields (15–23)</th>' +
          '<th colspan="3" class="fib-g4">Consenso Externo (24–25)</th>' +
        '</tr>' +
        '<tr class="fib-col-row">' +
          '<th class="fib-sticky fib-left"><button type="button" class="fib-sort-btn" data-fsort="ticker">Ticker ' + sortArrow('ticker') + '</button></th>' +
          '<th class="fib-left">Nombre FIBRA</th>' +
          '<th class="fib-left">Sector</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="precio_cbfi">Precio CBFI ' + sortArrow('precio_cbfi') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="pb">P/VL ' + sortArrow('pb') + '</button></th>' +
          '<th class="fib-left">Capacidad / ABR</th>' +
          '<th>Ingresos (M)</th><th>NOI (M)</th><th>Mg. NOI</th><th>FFO (M)</th><th>Mg. FFO</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="ocup">Ocup. % ' + sortArrow('ocup') + '</button></th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="ltv">LTV % ' + sortArrow('ltv') + '</button></th>' +
          '<th>RF Trim. ($)</th><th>RC Trim. ($)</th><th>Dist. Bruta</th><th>ISR 30%</th><th>Dist. Neta</th>' +
          '<th>Y. Trim B.</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="yAnualBruto">Y. Anual B. ' + sortArrow('yAnualBruto') + '</button></th>' +
          '<th>Y. Trim N.</th>' +
          '<th><button type="button" class="fib-sort-btn" data-fsort="yAnualNeto">Y. Anual N. ' + sortArrow('yAnualNeto') + '</button></th>' +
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
        '<td class="fib-num-cell">' + (pbAvg != null ? pbAvg.toFixed(2) + 'x' : '—') + '</td>' +
        '<td>—</td>' +
        '<td class="fib-num-cell">' + fmtM(sumIng) + '</td>' +
        '<td class="fib-num-cell">' + fmtM(sumNoi) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(mNoiAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtM(sumFfo) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(mFfoAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ocAvg, 1) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ltvAvg, 1) + '</td>' +
        '<td colspan="5" style="text-align:center;font-size:0.72rem;color:var(--ink-muted)">' + (state.excludeExtra ? 'Yields prom. excluyendo extraordinarios' : 'Yields prom. incluyendo extraordinarios') + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ybAvg != null ? ybAvg / 4 : null) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ybAvg) + '</td>' +
        '<td class="fib-num-cell">' + fmtPct(ynAvg != null ? ynAvg / 4 : null) + '</td>' +
        '<td class="fib-num-cell" style="color:var(--sig-green)">' + fmtPct(ynAvg) + '</td>' +
        '<td class="fib-num-cell">' + fmtMxn(poAvg) + '</td>' +
        '<td class="fib-num-cell">' + (upAvg != null ? ((upAvg >= 0 ? '+' : '') + upAvg.toFixed(1) + '%') : '—') + '</td>' +
        '<td>Informativo</td>' +
      '</tr></tfoot>' +
    '</table></div>';
  }

  /* ---------------- SIMULADOR DE RENTAS NETAS (INGRESO PASIVO) ---------------- */
  function buildIncomeCalculatorHtml(filtered) {
    var pool = state.excludeExtra ? filtered.filter(function (c) { return !c.isExtra; }) : filtered;
    if (!pool.length) pool = filtered;

    var amt = Math.max(0, Number(state.calcAmount) || 0);
    var sel = state.calcSelection;
    var chosen = sel === '__BASKET__' ? null : filtered.find(function (c) { return c.ticker === sel; });
    if (sel !== '__BASKET__' && !chosen) { sel = '__BASKET__'; state.calcSelection = '__BASKET__'; }

    var annualGross = 0, annualIsr = 0, annualNet = 0, cbfisTxt = '', freePct = 0, labelSel = '';
    if (chosen && chosen.price > 0) {
      var titles = Math.floor(amt / chosen.price);
      var invested = titles * chosen.price;
      var freq = Number(chosen.raw.frecuencia_anual) || 4;
      annualGross = titles * chosen.distBruta * freq;
      annualIsr = titles * chosen.isr * freq;
      annualNet = titles * chosen.distNeta * freq;
      freePct = chosen.distBruta > 0 ? (chosen.rc / chosen.distBruta) * 100 : 0;
      cbfisTxt = titles.toLocaleString('en-US') + ' CBFIs (' + fmtMxn(invested) + ' invertidos)';
      labelSel = chosen.raw.nombre + ' (' + chosen.ticker + ')';
    } else if (pool.length) {
      var valid = pool.filter(function (c) { return c.price > 0 && c.yAnualBruto != null; });
      var yB = avg(valid.map(function (c) { return c.yAnualBruto; })) || 0;
      var yN = avg(valid.map(function (c) { return c.yAnualNeto; })) || 0;
      annualGross = amt * (yB / 100);
      annualNet = amt * (yN / 100);
      annualIsr = Math.max(0, annualGross - annualNet);
      var rcShares = valid.filter(function (c) { return c.distBruta > 0; }).map(function (c) { return (c.rc / c.distBruta) * 100; });
      freePct = avg(rcShares) || 0;
      cbfisTxt = 'Canasta equitativa (' + valid.length + ' FIBRAs' + (state.excludeExtra ? ', sin extra.' : '') + ')';
      labelSel = 'Canasta filtrada';
    }

    var netQuarter = annualNet / 4;
    var netMonth = annualNet / 12;

    return '<section class="fib-calc-card" aria-label="Simulador de rentas netas después de ISR">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
        '<div>' +
          '<span class="concept-tag" style="margin:0">Simulador Fiscal MX · Ingreso Pasivo en FIBRAs</span>' +
          '<h3 style="margin:4px 0 2px">Calculadora de Rentas Netas después de ISR (30% sobre RF)</h3>' +
          '<p style="margin:0;font-size:0.81rem;color:var(--ink-muted)">Estima cuánto efectivo real recibirías al trimestre y al mes según el desglose Resultado Fiscal vs. Reembolso de Capital. Simulación educativa ilustrativa.</p>' +
        '</div>' +
        '<span class="snapshot-tag">' + esc(cbfisTxt) + '</span>' +
      '</div>' +
      '<div class="fib-calc-controls">' +
        '<div>' +
          '<label class="field-label" for="fib-calc-amt">Capital a simular (MXN)</label>' +
          '<input id="fib-calc-amt" class="input num" type="number" step="5000" min="1000" value="' + amt + '">' +
        '</div>' +
        '<div>' +
          '<label class="field-label" for="fib-calc-sel">FIBRA o Canasta</label>' +
          '<select id="fib-calc-sel" class="input">' +
            '<option value="__BASKET__"' + (sel === '__BASKET__' ? ' selected' : '') + '>Canasta equitativa de las emisoras filtradas (' + pool.length + ')</option>' +
            filtered.map(function (c) {
              return '<option value="' + esc(c.ticker) + '"' + (sel === c.ticker ? ' selected' : '') + '>' + esc(c.ticker) + ' — ' + esc(c.raw.nombre) + ' (' + fmtPct(c.yAnualNeto) + ' neto)</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          [50000, 100000, 500000].map(function (preset) {
            return '<button type="button" class="btn btn-ghost btn-sm" data-calc-amt="' + preset + '">$' + (preset / 1000) + 'k</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="fib-calc-kpis">' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Renta Neta Mensual Est.</div>' +
          '<div class="val" style="color:var(--sig-green)">' + fmtMxn(netMonth) + '</div>' +
          '<div class="sub">Equivalente mensual libre de ISR</div>' +
        '</div>' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Renta Neta Trimestral</div>' +
          '<div class="val" style="color:var(--sig-blue)">' + fmtMxn(netQuarter) + '</div>' +
          '<div class="sub">Anual neto: ' + fmtMxn(annualNet) + '</div>' +
        '</div>' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Retención ISR Anual (SAT)</div>' +
          '<div class="val" style="color:var(--sig-red)">' + fmtMxn(annualIsr) + '</div>' +
          '<div class="sub">Sobre flujo bruto: ' + fmtMxn(annualGross) + '</div>' +
        '</div>' +
        '<div class="fib-calc-box">' +
          '<div class="lbl">Porción Libre (Reemb. Capital)</div>' +
          '<div class="val">' + freePct.toFixed(1) + '%</div>' +
          '<div class="sub">' + esc(labelSel) + '</div>' +
        '</div>' +
      '</div>' +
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
            return '<div class="fib-tier-item" data-pick-calc="' + esc(c.ticker) + '" title="Clic para simular renta neta de ' + esc(c.ticker) + '">' +
              '<div style="min-width:0">' +
                '<div style="font-weight:700;font-size:0.84rem;color:var(--ink)">' + esc(c.raw.nombre) + ' <span style="font-family:var(--font-mono);color:var(--ink-muted)">(' + esc(c.ticker) + ')</span></div>' +
                '<div style="font-size:0.74rem;color:var(--ink-muted);font-family:var(--font-mono)">Neta: ' + fmtMxn(c.distNeta, 4) + ' · ISR: ' + fmtMxn(c.isr, 4) + '</div>' +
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
        '<h2 style="margin:0;font-size:1.18rem">Análisis de Distribuciones y Yield Anualizado Bruto vs. Neto</h2>' +
        '<span style="font-size:0.78rem;color:var(--ink-muted)">Haz clic en cualquier tarjeta para simular su renta neta arriba</span>' +
      '</div>' +
      '<div class="fib-tiers-grid">' +
        renderCol('fib-tier-high', 'Alto Rendimiento', '≥ 6.50% Bruto', 'Emisoras líderes en generación de flujo trimestral. La porción de Reembolso de Capital conserva 100% libre de retención ISR.', high, 'var(--sig-green)') +
        renderCol('fib-tier-mod', 'Rendimiento Moderado', '3.00% – 6.49%', 'Equilibrio entre flujo constante por CBFI, expansión industrial/comercial y potencial de apreciación.', mod, 'var(--sig-blue)') +
        renderCol('fib-tier-low', 'Reinversión / Bajo Flujo', '< 3.00%', 'Priorización de desarrollo inmobiliario, estabilización operativa y reducción de apalancamiento.', low, 'var(--ink-secondary)') +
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
          '<h3 style="margin:0;font-size:0.98rem">Yield Anual. Bruto (%) vs. Yield Anual. Neto (%)</h3>' +
          '<p style="margin:2px 0 0;font-size:0.75rem;color:var(--ink-muted)">Impacto directo de la retención ISR (30% sobre RF)</p>' +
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

    var rowH = 26;
    var W = 560, padL = 88, padR = 54, padT = 18, padB = 24;
    var H = padT + sorted.length * rowH + padB;
    var innerW = W - padL - padR;
    var maxVal = Math.max(10, Math.max.apply(null, sorted.map(function (c) { return c.yAnualBruto || 0; })) * 1.12);
    var xAt = function (v) { return padL + (Math.max(0, v) / maxVal) * innerW; };

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var v = maxVal * f;
      var x = xAt(v).toFixed(1);
      return '<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (H - padB) + '" stroke="currentColor" stroke-opacity="0.09"/>' +
        '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">' + v.toFixed(0) + '%</text>';
    }).join('');

    var rowsSvg = sorted.map(function (c, i) {
      var y0 = padT + i * rowH + 3;
      var wB = Math.max(1, xAt(c.yAnualBruto || 0) - padL);
      var wN = Math.max(1, xAt(c.yAnualNeto || 0) - padL);
      return '<text x="' + (padL - 8) + '" y="' + (y0 + 13) + '" text-anchor="end" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="currentColor">' + esc(c.ticker) + '</text>' +
        '<rect x="' + padL + '" y="' + y0 + '" width="' + wB.toFixed(1) + '" height="8.5" rx="2" fill="#2563EB" opacity="0.88"><title>' + esc(c.ticker) + ' · Bruto: ' + fmtPct(c.yAnualBruto) + '</title></rect>' +
        '<rect x="' + padL + '" y="' + (y0 + 9.5) + '" width="' + wN.toFixed(1) + '" height="8.5" rx="2" fill="#10B981" opacity="0.95"><title>' + esc(c.ticker) + ' · Neto: ' + fmtPct(c.yAnualNeto) + '</title></rect>' +
        '<text x="' + (padL + Math.max(wB, wN) + 5).toFixed(1) + '" y="' + (y0 + 14) + '" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.85">' + fmtPct(state.yieldOrder === 'bruto' ? c.yAnualBruto : c.yAnualNeto, 1) + '</text>';
    }).join('');

    host.innerHTML = hdr +
      '<div style="display:flex;gap:14px;font-size:0.74rem;margin-bottom:6px;color:var(--ink-secondary)">' +
        '<span><span class="fib-dot-sm" style="background:#2563EB"></span>Yield Anual. Bruto</span>' +
        '<span><span class="fib-dot-sm" style="background:#10B981"></span>Yield Anual. Neto</span>' +
      '</div>' +
      '<div class="term-svg-host"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Comparativa de Yield Anualizado Bruto vs Neto">' +
        grid + rowsSvg +
      '</svg></div>' +
      '<p class="fib-chart-note">' + (state.excludeExtra ? 'Pagos extraordinarios (ej. FIBRAUP18 164.75%) ocultos para mantener una escala comparable. Desactiva «Excluir extraordinarios» arriba para incluirlos.' : 'Mostrando todas las emisoras filtradas incluyendo distribuciones extraordinarias.') + '</p>';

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
      host.innerHTML = hdr + '<p style="color:var(--ink-muted);font-size:0.84rem">Sin datos suficientes de Ocupación y LTV para graficar.</p>';
      return;
    }

    var W = 540, H = 356, padL = 46, padR = 26, padT = 22, padB = 40;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var minY = 50, maxY = 104, maxX = 50;
    var xAt = function (ltv) { return padL + (Math.max(0, Math.min(maxX, ltv)) / maxX) * innerW; };
    var yAt = function (oc) { return padT + innerH - ((Math.max(minY, Math.min(maxY, oc)) - minY) / (maxY - minY)) * innerH; };

    // Zona dulce: Ocupación >= 90% y LTV <= 30%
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

    // Colocación inteligente sin colisiones 2D para etiquetas en clústeres densos
    var placedBoxes = [];
    var overlap = function (a, b) {
      return !(a.x2 + 3 < b.x1 || a.x1 - 3 > b.x2 || a.y2 + 2 < b.y1 || a.y1 - 2 > b.y2);
    };
    var candidates = [
      { dx: 9, dy: 3, anchor: 'start' },
      { dx: -9, dy: 3, anchor: 'end' },
      { dx: 0, dy: -10, anchor: 'middle' },
      { dx: 0, dy: 16, anchor: 'middle' },
      { dx: 12, dy: -10, anchor: 'start' },
      { dx: -12, dy: -10, anchor: 'end' },
      { dx: 12, dy: 16, anchor: 'start' },
      { dx: -12, dy: 16, anchor: 'end' },
      { dx: 22, dy: -18, anchor: 'start' },
      { dx: -22, dy: -18, anchor: 'end' },
      { dx: 22, dy: 24, anchor: 'start' },
      { dx: -22, dy: 24, anchor: 'end' },
      { dx: 0, dy: -24, anchor: 'middle' },
      { dx: 0, dy: 28, anchor: 'middle' },
      { dx: 34, dy: 4, anchor: 'start' },
      { dx: -34, dy: 4, anchor: 'end' }
    ];

    var sortedPts = pts.slice().sort(function (a, b) { return (b.ocup - a.ocup) || (a.ltv - b.ltv); });
    var circleObstacles = sortedPts.map(function (c) {
      var cx = xAt(c.ltv), cy = yAt(c.ocup);
      return { x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6 };
    });

    var leadersSvg = '';
    var labelsSvg = '';
    var circlesSvg = '';
    sortedPts.forEach(function (c, i) {
      var cx = xAt(c.ltv), cy = yAt(c.ocup);
      var col = SECTOR_COLORS[c.primarySeg] || '#2563EB';
      var shortLbl = c.ticker.replace(/^FIBRA/, 'F.');
      var bw = shortLbl.length * 5.4 + 4;
      var bh = 11;
      var chosen = null;

      for (var ci = 0; ci < candidates.length; ci++) {
        var cand = candidates[ci];
        var tx = cx + cand.dx;
        var ty = cy + cand.dy;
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
      labelsSvg += '<text x="' + chosen.tx.toFixed(1) + '" y="' + chosen.ty.toFixed(1) + '" text-anchor="' + chosen.anchor + '" font-size="8.4" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.88">' + esc(shortLbl) + '</text>';
      circlesSvg += '<circle class="fib-sc-dot" data-sc-idx="' + i + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6" fill="' + col + '" fill-opacity="0.9" stroke="#FFFFFF" stroke-width="1.6" style="cursor:pointer">' +
        '<title>' + esc(c.ticker) + ' (' + esc(c.raw.sector) + ') · Ocupación: ' + c.ocup + '% · LTV: ' + c.ltv + '% · Yield Neto: ' + fmtPct(c.yAnualNeto) + '</title>' +
      '</circle>';
    });

    var legend = Object.keys(SECTOR_COLORS).map(function (k) {
      return '<span><span class="fib-dot-sm" style="background:' + SECTOR_COLORS[k] + ';border-radius:50%"></span>' + esc(k) + '</span>';
    }).join('');

    host.innerHTML = hdr +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;font-size:0.72rem;margin-bottom:6px;color:var(--ink-secondary)">' + legend + '</div>' +
      '<div class="term-svg-host chart-rel-wrap" id="fib-sc-wrap">' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de dispersión Ocupación versus Deuda LTV">' +
          sweetRect + gridY + gridX + leadersSvg + labelsSvg + circlesSvg +
          '<text x="' + (padL + innerW / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" opacity="0.7">Deuda LTV (%)</text>' +
        '</svg>' +
        '<div id="fib-sc-tip" class="chart-float-tip" hidden></div>' +
      '</div>' +
      '<p class="fib-chart-note">Pasa el cursor sobre cualquier punto para ver el detalle. La zona superior izquierda combina alta ocupación (≥ 90%) con apalancamiento conservador.</p>';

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

    var W = 920, H = 316, padL = 62, padR = 20, padT = 24, padB = 56;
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
      var bW = Math.min(18, Math.max(5, (gW * 0.72) / 3));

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
        return rects + '<text x="' + cx.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="8.8" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.82">' + esc(c.ticker.replace('FIBRA', 'F')) + '</text>';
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
      var bWp = Math.min(34, gWp * 0.6);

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
        var lblY = c.upside >= 0 ? (y - 6) : Math.min(H - 34, y + h + 12);
        return '<rect x="' + (cx - bWp / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bWp.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + col + '" opacity="0.9"><title>' + esc(c.ticker) + ': ' + (c.upside >= 0 ? '+' : '') + c.upside.toFixed(1) + '% (PO ' + fmtMxn(c.po) + ')</title></rect>' +
          '<text x="' + cx.toFixed(1) + '" y="' + lblY.toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" font-family="var(--font-mono)" fill="currentColor">' + (c.upside >= 0 ? '+' : '') + c.upside.toFixed(1) + '%</text>' +
          '<text x="' + cx.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="8.8" font-weight="700" font-family="var(--font-mono)" fill="currentColor" opacity="0.85">' + esc(c.ticker.replace('FIBRA', 'F')) + '</text>';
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
  function buildGuideHtml(allComp, statsPool) {
    var fhipo = allComp.find(function (c) { return c.ticker === 'FHIPO14'; });
    var next = allComp.find(function (c) { return c.ticker === 'NEXT25'; });
    var exampleRows = (fhipo && next) ? (
      '<table class="table" style="font-size:0.8rem"><thead><tr><th>Concepto (3T26)</th><th style="text-align:right">FHIPO14 (Mixto)</th><th style="text-align:right">NEXT25 (100% RF)</th></tr></thead><tbody>' +
        '<tr><td>Resultado Fiscal (RF)</td><td class="num" style="text-align:right">' + fmtMxn(fhipo.rf, 4) + '</td><td class="num" style="text-align:right">' + fmtMxn(next.rf, 4) + '</td></tr>' +
        '<tr><td>Reembolso de Capital (RC)</td><td class="num" style="text-align:right">' + fmtMxn(fhipo.rc, 4) + '</td><td class="num" style="text-align:right">' + fmtMxn(next.rc, 4) + '</td></tr>' +
        '<tr><td>Distribución Bruta</td><td class="num" style="text-align:right">' + fmtMxn(fhipo.distBruta, 4) + '</td><td class="num" style="text-align:right">' + fmtMxn(next.distBruta, 4) + '</td></tr>' +
        '<tr><td>Retención ISR (30% RF)</td><td class="num" style="text-align:right;color:var(--sig-red)">' + fmtMxn(fhipo.isr, 4) + '</td><td class="num" style="text-align:right;color:var(--sig-red)">' + fmtMxn(next.isr, 4) + '</td></tr>' +
        '<tr style="font-weight:800"><td>Distribución Neta</td><td class="num" style="text-align:right;color:var(--sig-green)">' + fmtMxn(fhipo.distNeta, 4) + '</td><td class="num" style="text-align:right;color:var(--sig-green)">' + fmtMxn(next.distNeta, 4) + '</td></tr>' +
        '<tr><td>Yield Anual. Bruto → Neto</td><td class="num" style="text-align:right">' + fmtPct(fhipo.yAnualBruto) + ' → <strong>' + fmtPct(fhipo.yAnualNeto) + '</strong></td><td class="num" style="text-align:right">' + fmtPct(next.yAnualBruto) + ' → <strong>' + fmtPct(next.yAnualNeto) + '</strong></td></tr>' +
      '</tbody></table>'
    ) : '';

    return '<section class="card" aria-label="Guía de fórmulas fiscales y financieras">' +
      '<span class="concept-tag" style="margin:0">Metodología y Régimen Fiscal Mexicano (Art. 187 LISR)</span>' +
      '<h2 style="margin:4px 0 6px;font-size:1.15rem">Guía de Fórmulas y Ejemplo Comparativo (RF vs. RC)</h2>' +
      '<div class="fib-guide-grid">' +
        '<div>' +
          '<div class="fib-formula-box">' +
            '<strong>Distribuciones e ISR (Apartados 15–23)</strong><br>' +
            'Dist. Bruta = RF + RC<br>' +
            'Retención ISR = RF × 0.30<br>' +
            'Dist. Neta = Dist. Bruta − Retención ISR<br>' +
            'Yield Trim. Bruto = Dist. Bruta ÷ Precio CBFI<br>' +
            'Yield Anual. Neto = (Dist. Neta ÷ Precio CBFI) × 4<br><br>' +
            '<strong>Rentabilidad Operativa y Valuación (Apartados 6–8, 24–25)</strong><br>' +
            'Margen NOI (%) = (NOI ÷ Ingresos) × 100<br>' +
            'Margen FFO (%) = (FFO ÷ Ingresos) × 100<br>' +
            'Potencial (%) = ((PO − Precio CBFI) ÷ Precio CBFI) × 100' +
          '</div>' +
          '<p style="font-size:0.78rem;color:var(--ink-muted);margin:8px 0 0"><strong>Nota:</strong> El Reembolso de Capital (RC) no sufre retención de 30% al cobrarse, sino que reduce el costo promedio de adquisición del CBFI para efectos fiscales al vender. Los precios objetivo y etiquetas de consenso son referencias informativas de analistas externos, no recomendaciones de inversión de Fundamenta.</p>' +
        '</div>' +
        '<div>' +
          '<h4 style="margin:0 0 8px">Ejemplo Real en Tabla: FHIPO14 vs. NEXT25</h4>' +
          exampleRows +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- EVENTOS INTERACTIVOS ---------------- */
  function wireDynamicEvents(filtered, statsPool) {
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
        else { state.sortKey = k; state.sortDir = (k === 'ticker' || k === 'ltv' || k === 'pb') ? 'asc' : 'desc'; }
        renderAll();
      });
    });

    // Edición en vivo de celdas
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
          } else if (field === 'rf_cbfi' || field === 'rc_cbfi') {
            row[field] = Math.max(0, v || 0);
          } else {
            row[field] = v;
          }
        }
        saveUserRows();
        state.statusMsg = 'Celda actualizada (' + row.ticker + ') — KPIs y gráficas recalculados.';
        renderAll();
      });
    });

    // Watchlist rápido por FIBRA
    document.querySelectorAll('[data-fib-wl]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (global.FundamentaState && global.FundamentaState.toggleWatchlist) {
          global.FundamentaState.toggleWatchlist(b.getAttribute('data-fib-wl'));
          renderAll();
        }
      });
    });

    // Calculadora de rentas netas
    var cAmt = document.getElementById('fib-calc-amt');
    var cSel = document.getElementById('fib-calc-sel');
    if (cAmt) cAmt.addEventListener('change', function () { state.calcAmount = Math.max(0, Number(cAmt.value) || 0); renderAll(); });
    if (cSel) cSel.addEventListener('change', function () { state.calcSelection = cSel.value; renderAll(); });
    document.querySelectorAll('[data-calc-amt]').forEach(function (b) {
      b.addEventListener('click', function () { state.calcAmount = Number(b.getAttribute('data-calc-amt')); renderAll(); });
    });
    document.querySelectorAll('[data-pick-calc]').forEach(function (card) {
      card.addEventListener('click', function () {
        state.calcSelection = card.getAttribute('data-pick-calc');
        renderAll();
        var calcEl = document.querySelector('.fib-calc-card');
        if (calcEl && calcEl.scrollIntoView) calcEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    // Toolbar: Agregar, Restaurar, Exportar CSV, Importar CSV/XLSX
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
      state.statusMsg = 'Datos maestros 3T26 de las 16 FIBRAs restaurados.';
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
      'TICKER', 'NOMBRE', 'SECTOR', 'PRECIO_CBFI', 'P_VL', 'CAPACIDAD_ABR',
      'INGRESOS_M', 'NOI_M', 'MARGEN_NOI_PCT', 'FFO_M', 'MARGEN_FFO_PCT',
      'OCUPACION_PCT', 'LTV_PCT', 'RF_CBFI', 'RC_CBFI', 'DIST_BRUTA',
      'ISR_30', 'DIST_NETA', 'YIELD_ANUAL_BRUTO_PCT', 'YIELD_ANUAL_NETO_PCT',
      'PRECIO_OBJETIVO', 'POTENCIAL_PCT', 'CONSENSO'
    ];
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var lines = [headers.join(',')];
    list.forEach(function (c) {
      lines.push([
        c.ticker, c.raw.nombre, c.raw.sector, c.price != null ? c.price.toFixed(2) : '',
        c.pb != null ? c.pb.toFixed(2) : '', c.raw.capacidad_abr || '',
        c.ing != null ? c.ing : '', c.noi != null ? c.noi : '',
        c.margenNoi != null ? c.margenNoi.toFixed(2) : '',
        c.ffo != null ? c.ffo : '', c.margenFfo != null ? c.margenFfo.toFixed(2) : '',
        c.ocup != null ? c.ocup : '', c.ltv != null ? c.ltv : '',
        c.rf.toFixed(4), c.rc.toFixed(4), c.distBruta.toFixed(4), c.isr.toFixed(4), c.distNeta.toFixed(4),
        c.yAnualBruto != null ? c.yAnualBruto.toFixed(2) : '',
        c.yAnualNeto != null ? c.yAnualNeto.toFixed(2) : '',
        c.po != null ? c.po.toFixed(2) : '',
        c.upside != null ? c.upside.toFixed(2) : '',
        c.raw.recomendacion || ''
      ].map(q).join(','));
    });
    var blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Fundamenta-Fibrometro-3T26.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatus('CSV exportado con ' + list.length + ' FIBRAs (compatible con Excel).');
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
    var iPre = col(['PRECIO', 'CBFI']);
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
    state.statusMsg = 'Importación completada: ' + imported.length + ' FIBRAs cargadas.';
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
    // Para .xlsx / .xls cargamos SheetJS bajo demanda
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
