/* ==========================================================================
   FUNDAMENTA 2.0 · Comparador Multi-Empresa estilo Companio (Fase 3)
   Compara 2 a 5 empresas EE. UU. y/o BMV México (.MX) lado a lado:
   1. Tabla con ranking automático 1°/2°/3° + tooltips de métricas + CSV
   2. Gráfica de desempeño relativo Base 100 (1A/3A) + Barras por métrica + PNG
   3. Diagrama de dispersión (Scatter Plot) con 4 pares de ejes analíticos
   ========================================================================== */
(function (global) {
  'use strict';

  var COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  var METRIC_DEFS = [
    // Valuación
    { key: 'marketCapUsd', cat: 'valuacion', label: 'Capitalización (USD eq.)', dir: 'high', fmt: function (v) { return '$' + v.toFixed(1) + 'B'; }, tip: 'Tamaño total en bolsa expresado en miles de millones de dólares para comparar EE. UU. y BMV.' },
    { key: 'peTrailing', cat: 'valuacion', label: 'P/E trailing (x)', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(1) + 'x'; }, tip: 'Precio ÷ BPA 12m. Menor múltiplo exige menos expectativas, pero siempre revisa el ciclo.' },
    { key: 'peForward', cat: 'valuacion', label: 'P/E forward (est.)', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(1) + 'x'; }, tip: 'Precio ÷ BPA estimado futuro según consenso externo.' },
    { key: 'peg', cat: 'valuacion', label: 'PEG Ratio', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(2); }, tip: 'P/E dividido entre crecimiento esperado; revisar artefactos si es <0.2 o >10.' },
    { key: 'evToEbitda', cat: 'valuacion', label: 'EV / EBITDA', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(1) + 'x'; }, tip: 'Valor empresa frente a flujo operativo antes de depreciación e intereses.' },
    { key: 'pFcf', cat: 'valuacion', label: 'Precio / FCF†', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(1) + 'x'; }, tip: 'Capitalización dividida entre Flujo de Caja Libre anual.' },
    { key: 'priceToBook', cat: 'valuacion', label: 'Precio / Valor Libros', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(2) + 'x'; }, tip: 'Múltiplo sobre el patrimonio contable (muy útil en bancos y financieras).' },
    // Rentabilidad
    { key: 'grossMargin', cat: 'rentabilidad', label: 'Margen Bruto (%)', dir: 'high', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Mide poder de marca y eficiencia directa del costo de ventas.' },
    { key: 'ebitMargin', cat: 'rentabilidad', label: 'Margen Operativo EBIT (%)', dir: 'high', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Lectura limpia de rentabilidad del negocio central (>20% sobresaliente).' },
    { key: 'netMargin', cat: 'rentabilidad', label: 'Margen Neto (%)', dir: 'high', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Porcentaje de ingresos que llega a utilidad neta final.' },
    { key: 'fcfMargin', cat: 'rentabilidad', label: 'Margen FCF (%)', dir: 'high', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Efectivo libre real generado por cada unidad vendida.' },
    { key: 'roe', cat: 'rentabilidad', label: 'ROE (%)', dir: 'high', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Retorno sobre patrimonio (>15% sobresaliente; contrastar con ROA si supera 60%*).' },
    { key: 'roa', cat: 'rentabilidad', label: 'ROA (%)', dir: 'high', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Retorno sobre activos totales sin distorsión por recompras (>8% sano).' },
    // Crecimiento
    { key: 'revYoY', cat: 'crecimiento', label: 'Crec. Ingresos YoY (%)', dir: 'high', fmt: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }, tip: 'Variación interanual de ventas del último periodo.' },
    { key: 'revCagr3y', cat: 'crecimiento', label: 'Revenue CAGR 3 años (%)', dir: 'high', fmt: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }, tip: 'Tasa compuesta anual histórica de ventas en los últimos 3 años.' },
    { key: 'ret1y', cat: 'crecimiento', label: 'Retorno Precio 1A (%)', dir: 'high', fmt: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }, tip: 'Rendimiento bursátil acumulado en los últimos 12 meses.' },
    { key: 'ret3y', cat: 'crecimiento', label: 'Retorno Precio 3A (%)', dir: 'high', fmt: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }, tip: 'Rendimiento bursátil acumulado en los últimos 3 años.' },
    // Salud Financiera
    { key: 'debtToCapital', cat: 'salud', label: 'Deuda / Capital (%)', dir: 'low', fmt: function (v) { return v.toFixed(1) + '%'; }, tip: 'Apalancamiento contable (<30% sano; contrastar siempre contra Caja Neta).' },
    { key: 'interestCoverage', cat: 'salud', label: 'Cobertura de intereses (x)', dir: 'high', fmt: function (v) { return v.toFixed(1) + 'x'; }, tip: 'Cuántas veces el EBIT cubre los intereses de la deuda (>8x holgado).' },
    { key: 'netCashUsd', cat: 'salud', label: 'Caja Neta (USD eq.)', dir: 'high', fmt: function (v) { return (v >= 0 ? '+' : '−') + '$' + Math.abs(v).toFixed(1) + 'B'; }, tip: 'Efectivo e inversiones menos deuda total (positivo = más caja que deuda).' },
    { key: 'beta', cat: 'salud', label: 'Beta (5 años)', dir: 'low', posOnly: true, fmt: function (v) { return v.toFixed(2); }, tip: 'Volatilidad histórica frente al mercado (no mide riesgo de quiebra*).' },
    { key: 'divYield', cat: 'salud', label: 'Dividendo anual (%)', dir: 'high', fmt: function (v) { return v.toFixed(2) + '%'; }, tip: 'Rendimiento por dividendo distribuido sobre el precio actual.' }
  ];

  var SCATTER_PRESETS = [
    { id: 'ebit_pe', label: 'Margen EBIT (%) vs. P/E trailing (x)', xKey: 'peTrailing', yKey: 'ebitMargin', xLbl: 'P/E trailing (x)', yLbl: 'Margen EBIT (%)' },
    { id: 'rev_gross', label: 'Crec. Ingresos YoY (%) vs. Margen Bruto (%)', xKey: 'revYoY', yKey: 'grossMargin', xLbl: 'Crecimiento Ingresos YoY (%)', yLbl: 'Margen Bruto (%)' },
    { id: 'dc_roe', label: 'Deuda/Capital (%) vs. ROE (%)', xKey: 'debtToCapital', yKey: 'roe', xLbl: 'Deuda / Capital (%)', yLbl: 'ROE (%)' },
    { id: 'beta_ret', label: 'Beta (5a) vs. Retorno 1A (%)', xKey: 'beta', yKey: 'ret1y', xLbl: 'Beta 5 años', yLbl: 'Retorno 1 Año (%)' }
  ];

  var state = {
    tickers: ['META', 'GOOGL', 'AAPL', 'MSFT'],
    data: null,
    activeTab: 'table', // 'table' | 'charts' | 'scatter'
    catFilter: 'all',
    curveRange: '1y', // '1y' | '3y'
    barMetric: 'ebitMargin',
    scatterPreset: 'ebit_pe'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function updateUrl() {
    try {
      var u = new URL(global.location.href);
      u.searchParams.set('tickers', state.tickers.join(','));
      global.history.replaceState({}, '', u.toString());
    } catch (e) {}
  }

  function renderActivePills() {
    var host = document.getElementById('cmp-active-pills');
    if (!host) return;
    host.innerHTML = state.tickers.map(function (sym, i) {
      return '<span class="tikr-pill">' +
        '<span class="tikr-dot" style="background:' + COLORS[i % COLORS.length] + '"></span>' +
        '<a href="analizar.html?ticker=' + encodeURIComponent(sym) + '" style="text-decoration:none;color:inherit;font-family:var(--font-mono)">' + esc(sym) + '</a>' +
        (state.tickers.length > 1 ? '<button type="button" data-cmp-rm="' + esc(sym) + '" aria-label="Quitar ' + esc(sym) + '">✕</button>' : '') +
      '</span>';
    }).join('');
    host.querySelectorAll('[data-cmp-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var rm = b.getAttribute('data-cmp-rm');
        state.tickers = state.tickers.filter(function (t) { return t !== rm; });
        loadComparison();
      });
    });
  }

  function addTicker(raw) {
    var sym = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9.\-^&]/g, '');
    if (!sym) return;
    if (state.tickers.indexOf(sym) >= 0) return;
    if (state.tickers.length >= 5) state.tickers.pop();
    state.tickers.push(sym);
    loadComparison();
  }

  function loadComparison() {
    renderActivePills();
    updateUrl();
    var body = document.getElementById('cmp-body');
    var meta = document.getElementById('cmp-meta');
    if (!body) return;

    if (global.location.protocol === 'file:') {
      body.innerHTML = '<div class="card"><span class="sig sig-amber">Requiere servidor / Netlify</span><h3 style="margin-top:8px">El Comparador en vivo necesita conexión al API</h3><p style="margin:0">Ábrelo desde <code>https://fundamenta-academia.netlify.app/comparador.html</code> o ejecuta <code>npm run dev</code> localmente.</p></div>';
      return;
    }

    body.innerHTML = '<div class="term-loading"><span class="eyebrow" style="justify-content:center">Consultando métricas y curvas históricas…</span><h3 style="margin:6px 0">Comparando ' + esc(state.tickers.join(' vs. ')) + '</h3></div>';

    global.fetch('/api/compare?tickers=' + encodeURIComponent(state.tickers.join(',')))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        state.data = data;
        var foundSet = {};
        (data.companies || []).forEach(function (c) { foundSet[c.symbol] = true; });
        var missing = state.tickers.filter(function (t) { return !foundSet[t]; });
        if (missing.length && (data.companies || []).length) {
          state.tickers = (data.companies || []).map(function (c) { return c.symbol; });
          renderActivePills();
          updateUrl();
        }
        if (meta && data.fetchedAt) {
          meta.textContent = (data.companies || []).length + ' empresas · Corte ' +
            new Date(data.fetchedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) +
            (missing.length ? (' · No encontrado: ' + missing.join(', ')) : '');
        }
        renderActiveView();
      })
      .catch(function () {
        body.innerHTML = '<div class="card"><p style="margin:0">No se pudo cargar la comparativa en este momento.</p></div>';
      });
  }

  function renderActiveView() {
    var body = document.getElementById('cmp-body');
    var d = state.data;
    if (!body || !d || !d.companies || !d.companies.length) {
      if (body) body.innerHTML = '<div class="card"><p style="margin:0">No se encontraron datos para los tickers seleccionados.</p></div>';
      return;
    }
    if (state.activeTab === 'table') renderRankingTable(body, d.companies);
    else if (state.activeTab === 'charts') renderChartsView(body, d.companies);
    else renderScatterView(body, d.companies);
  }

  /* ==================== VISTA 1: TABLA CON RANKING 1°/2°/3° ==================== */
  function renderRankingTable(host, companies) {
    var cats = [
      { id: 'all', lbl: 'Todas (' + METRIC_DEFS.length + ')' },
      { id: 'valuacion', lbl: 'Valuación' },
      { id: 'rentabilidad', lbl: 'Rentabilidad' },
      { id: 'crecimiento', lbl: 'Crecimiento' },
      { id: 'salud', lbl: 'Salud Financiera' }
    ];
    var list = state.catFilter === 'all' ? METRIC_DEFS : METRIC_DEFS.filter(function (m) { return m.cat === state.catFilter; });

    function computeRanks(m) {
      var valid = companies.map(function (c, idx) {
        var v = c.metrics ? c.metrics[m.key] : null;
        if (v == null || !isFinite(v)) return null;
        if (m.posOnly && v <= 0) return null;
        return { idx: idx, v: v };
      }).filter(Boolean);
      if (valid.length < 2) return {};
      var allEqual = valid.every(function (item) { return item.v === valid[0].v; });
      if (allEqual) return {};
      valid.sort(function (a, b) { return m.dir === 'low' ? (a.v - b.v) : (b.v - a.v); });
      var map = {};
      valid.forEach(function (item, pos) {
        map[item.idx] = (pos > 0 && item.v === valid[pos - 1].v) ? map[valid[pos - 1].idx] : (pos + 1);
      });
      return map;
    }

    host.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
        '<div class="term-tf-group">' +
          cats.map(function (c) {
            return '<button type="button" class="term-tf-btn' + (state.catFilter === c.id ? ' active' : '') + '" data-ccat="' + c.id + '">' + esc(c.lbl) + '</button>';
          }).join('') +
        '</div>' +
        '<span style="font-size:0.78rem;color:var(--ink-muted)">Pasa el cursor sobre cualquier métrica para ver su explicación.</span>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr><th style="min-width:210px">Métrica</th>' +
        companies.map(function (c, i) {
          var cur = c.currency === 'MXN' ? 'MX$' : '$';
          return '<th style="text-align:right;min-width:120px">' +
            '<span class="tikr-dot" style="display:inline-block;margin-right:5px;background:' + COLORS[i % COLORS.length] + '"></span>' +
            '<a href="analizar.html?ticker=' + encodeURIComponent(c.symbol) + '" style="color:inherit;text-decoration:none">' + esc(c.symbol) + '</a>' +
            '<div style="font-size:0.68rem;font-weight:500;opacity:0.85">' + cur + (c.price != null ? c.price.toFixed(2) : '—') + '</div>' +
          '</th>';
        }).join('') +
      '</tr></thead><tbody>' +
        list.map(function (m) {
          var ranks = computeRanks(m);
          return '<tr>' +
            '<td title="' + esc(m.tip) + '"><strong>' + esc(m.label) + '</strong><div style="font-size:0.72rem;color:var(--ink-muted)">' + esc(m.tip) + '</div></td>' +
            companies.map(function (c, idx) {
              var v = c.metrics ? c.metrics[m.key] : null;
              var rk = ranks[idx];
              var badge = '';
              if (rk === 1) badge = ' <span class="sig sig-green" style="font-size:0.66rem;padding:1px 6px">1°</span>';
              else if (rk === 2 && companies.length >= 3) badge = ' <span class="sig sig-blue" style="font-size:0.66rem;padding:1px 6px">2°</span>';
              else if (rk === 3 && companies.length >= 4) badge = ' <span class="sig sig-neutral" style="font-size:0.66rem;padding:1px 6px">3°</span>';
              return '<td class="td-num" style="white-space:nowrap">' + (v != null && isFinite(v) ? esc(m.fmt(v)) : '—') + badge + '</td>';
            }).join('') +
          '</tr>';
        }).join('') +
      '</tbody></table></div>';

    host.querySelectorAll('[data-ccat]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.catFilter = b.getAttribute('data-ccat');
        renderRankingTable(host, companies);
      });
    });
  }

  /* ==================== VISTA 2: GRÁFICAS BASE 100 + BARRAS + PNG ==================== */
  function renderChartsView(host, companies) {
    var metricOptions = METRIC_DEFS.filter(function (m) { return m.key !== 'marketCapUsd' && m.key !== 'netCashUsd'; });
    var chosenM = METRIC_DEFS.find(function (m) { return m.key === state.barMetric; }) || METRIC_DEFS[8];

    host.innerHTML =
      /* 1. CURVA NORMALIZADA BASE 100 */
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Rendimiento relativo normalizado (Base 100)</span>' +
            '<h3 style="margin:4px 0 0">¿Cómo se comportaron $100 invertidos en cada empresa?</h3>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<div class="term-tf-group">' +
              '<button type="button" class="term-tf-btn' + (state.curveRange === '1y' ? ' active' : '') + '" data-crng="1y">1 Año</button>' +
              '<button type="button" class="term-tf-btn' + (state.curveRange === '3y' ? ' active' : '') + '" data-crng="3y">3 Años</button>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cmp-png-curve">Exportar PNG</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:8px;font-size:0.82rem">' +
          companies.map(function (c, i) {
            var curve = (c.curves && c.curves[state.curveRange]) || [];
            var lastVal = curve.length ? (curve[curve.length - 1].val - 100) : null;
            return '<span><strong style="color:' + COLORS[i % COLORS.length] + '">● ' + esc(c.symbol) + '</strong> ' +
              (lastVal != null ? ('(' + (lastVal >= 0 ? '+' : '') + lastVal.toFixed(1) + '%)') : '') + '</span>';
          }).join('') +
        '</div>' +
        '<div class="term-svg-host" id="cmp-curve-svg"></div>' +
      '</div>' +

      /* 2. BARRAS COMPARATIVAS POR MÉTRICA */
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Comparativa directa por indicador</span>' +
            '<h3 style="margin:4px 0 0">' + esc(chosenM.label) + '</h3>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<select id="cmp-bar-select" class="input" style="width:auto;padding:6px 10px" aria-label="Elegir métrica para barras">' +
              metricOptions.map(function (m) {
                return '<option value="' + esc(m.key) + '"' + (m.key === state.barMetric ? ' selected' : '') + '>' + esc(m.label) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cmp-png-bar">Exportar PNG</button>' +
          '</div>' +
        '</div>' +
        '<div class="term-svg-host" id="cmp-bar-svg"></div>' +
      '</div>';

    paintCurveSVG(companies);
    paintBarSVG(companies, chosenM);

    host.querySelectorAll('[data-crng]').forEach(function (b) {
      b.addEventListener('click', function () { state.curveRange = b.getAttribute('data-crng'); renderChartsView(host, companies); });
    });
    host.querySelector('#cmp-bar-select').addEventListener('change', function (ev) {
      state.barMetric = ev.target.value;
      renderChartsView(host, companies);
    });
    host.querySelector('#cmp-png-curve').addEventListener('click', function () { exportSvgToPNG('#cmp-curve-svg svg', 'Fundamenta_Comparador_Base100.png'); });
    host.querySelector('#cmp-png-bar').addEventListener('click', function () { exportSvgToPNG('#cmp-bar-svg svg', 'Fundamenta_Comparador_' + state.barMetric + '.png'); });
  }

  function paintCurveSVG(companies) {
    var host = document.getElementById('cmp-curve-svg');
    if (!host) return;
    var W = 820, H = 270, padL = 56, padR = 24, padT = 18, padB = 30;
    var innerW = W - padL - padR, innerH = H - padT - padB;

    var allVals = [100];
    var maxLen = 0;
    var refDates = [];
    companies.forEach(function (c) {
      var pts = (c.curves && c.curves[state.curveRange]) || [];
      if (pts.length > maxLen) { maxLen = pts.length; refDates = pts.map(function (p) { return p.date; }); }
      pts.forEach(function (p) { allVals.push(p.val); });
    });
    var minV = Math.min.apply(null, allVals) * 0.96;
    var maxV = Math.max.apply(null, allVals) * 1.04;
    var span = (maxV - minV) || 1;
    function yAt(v) { return padT + innerH - ((v - minV) / span) * innerH; }

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var v = minV + span * f;
      var y = yAt(v).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.72">' + v.toFixed(0) + '</text>';
    }).join('');

    var base100Y = yAt(100).toFixed(1);
    var paths = companies.map(function (c, ci) {
      var pts = (c.curves && c.curves[state.curveRange]) || [];
      if (pts.length < 2) return '';
      var poly = pts.map(function (p, i) {
        var x = padL + (i / (pts.length - 1)) * innerW;
        return x.toFixed(1) + ',' + yAt(p.val).toFixed(1);
      }).join(' ');
      var last = pts[pts.length - 1];
      return '<polyline fill="none" stroke="' + COLORS[ci % COLORS.length] + '" stroke-width="2.5" points="' + poly + '"/>' +
        '<circle cx="' + (padL + innerW).toFixed(1) + '" cy="' + yAt(last.val).toFixed(1) + '" r="4" fill="' + COLORS[ci % COLORS.length] + '"/>';
    }).join('');

    var xTicks = '';
    if (refDates.length >= 2) {
      [0, Math.floor(refDates.length / 2), refDates.length - 1].forEach(function (idx) {
        var x = padL + (idx / (refDates.length - 1)) * innerW;
        xTicks += '<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.75">' + refDates[idx] + '</text>';
      });
    }

    host.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Curva normalizada Base 100">' +
        grid +
        '<line x1="' + padL + '" y1="' + base100Y + '" x2="' + (W - padR) + '" y2="' + base100Y + '" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="4 4"/>' +
        paths + xTicks +
      '</svg>';
  }

  function paintBarSVG(companies, metric) {
    var host = document.getElementById('cmp-bar-svg');
    if (!host) return;
    var W = 820, H = 250, padL = 62, padR = 20, padT = 26, padB = 34;
    var innerW = W - padL - padR, innerH = H - padT - padB;

    var vals = companies.map(function (c) { return c.metrics ? c.metrics[metric.key] : null; });
    var valid = vals.filter(function (v) { return v != null && isFinite(v); });
    if (!valid.length) {
      host.innerHTML = '<p style="font-size:0.86rem;color:var(--ink-muted)">Sin datos disponibles para graficar esta métrica.</p>';
      return;
    }
    var maxV = Math.max(0, Math.max.apply(null, valid));
    var minV = Math.min(0, Math.min.apply(null, valid));
    var pad = (maxV - minV) * 0.16 || 5;
    maxV += pad;
    if (minV < 0) minV -= pad;
    var span = (maxV - minV) || 1;
    function yAt(v) { return padT + innerH - ((v - minV) / span) * innerH; }
    var zeroY = yAt(0);

    var slotW = innerW / companies.length;
    var barW = Math.min(82, slotW * 0.56);

    var bars = companies.map(function (c, i) {
      var v = vals[i];
      var cx = padL + i * slotW + slotW / 2;
      var lbl = '<text x="' + cx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">' + esc(c.symbol) + '</text>';
      if (v == null || !isFinite(v)) {
        return lbl + '<text x="' + cx.toFixed(1) + '" y="' + (zeroY - 6).toFixed(1) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.55">N/D</text>';
      }
      var by = v >= 0 ? yAt(v) : zeroY;
      var bh = Math.max(3, Math.abs(yAt(v) - zeroY));
      var ly = v >= 0 ? (by - 6) : (by + bh + 13);
      return '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="6" fill="' + COLORS[i % COLORS.length] + '" opacity="0.92"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">' + esc(metric.fmt(v)) + '</text>' + lbl;
    }).join('');

    host.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Barras comparativas de ' + esc(metric.label) + '">' +
        '<line x1="' + padL + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + zeroY.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.35"/>' +
        bars +
      '</svg>';
  }

  /* ==================== VISTA 3: DISPERSIÓN (SCATTER PLOT COMPANIO) ==================== */
  function renderScatterView(host, companies) {
    var preset = SCATTER_PRESETS.find(function (p) { return p.id === state.scatterPreset; }) || SCATTER_PRESETS[0];

    host.innerHTML =
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Dispersión 2D (tamaño = capitalización)</span>' +
            '<h3 style="margin:4px 0 0">' + esc(preset.label) + '</h3>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<select id="cmp-scatter-sel" class="input" style="width:auto;padding:6px 10px" aria-label="Ejes de dispersión">' +
              SCATTER_PRESETS.map(function (p) {
                return '<option value="' + p.id + '"' + (p.id === state.scatterPreset ? ' selected' : '') + '>' + esc(p.label) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cmp-png-scatter">Exportar PNG</button>' +
          '</div>' +
        '</div>' +
        '<div class="term-svg-host" id="cmp-scatter-svg"></div>' +
      '</div>';

    var pts = companies.map(function (c, i) {
      var x = c.metrics ? c.metrics[preset.xKey] : null;
      var y = c.metrics ? c.metrics[preset.yKey] : null;
      if (x == null || y == null || !isFinite(x) || !isFinite(y)) return null;
      return { c: c, i: i, x: x, y: y, cap: c.metrics.marketCapUsd || 10 };
    }).filter(Boolean);

    var svgHost = host.querySelector('#cmp-scatter-svg');
    if (!pts.length) {
      svgHost.innerHTML = '<p style="font-size:0.86rem;color:var(--ink-muted)">No hay datos completos en ambos ejes para estas empresas.</p>';
    } else {
      var W = 820, H = 340, padL = 72, padR = 40, padT = 28, padB = 44;
      var innerW = W - padL - padR, innerH = H - padT - padB;
      var xs = pts.map(function (p) { return p.x; });
      var ys = pts.map(function (p) { return p.y; });
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
      var spX = (maxX - minX) || 10, spY = (maxY - minY) || 10;
      minX -= spX * 0.18; maxX += spX * 0.18;
      minY -= spY * 0.18; maxY += spY * 0.18;
      spX = maxX - minX; spY = maxY - minY;
      var xAt = function (v) { return padL + ((v - minX) / spX) * innerW; };
      var yAt = function (v) { return padT + innerH - ((v - minY) / spY) * innerH; };
      var avgX = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
      var avgY = ys.reduce(function (a, b) { return a + b; }, 0) / ys.length;
      var maxCap = Math.max.apply(null, pts.map(function (p) { return p.cap; })) || 1;

      var grid = [0, 0.5, 1].map(function (f) {
        var xv = minX + spX * f, yv = minY + spY * f;
        return '<line x1="' + padL + '" y1="' + yAt(yv).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yAt(yv).toFixed(1) + '" stroke="currentColor" stroke-opacity="0.1"/>' +
          '<text x="' + (padL - 8) + '" y="' + (yAt(yv) + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.72">' + yv.toFixed(1) + '</text>' +
          '<text x="' + xAt(xv).toFixed(1) + '" y="' + (H - 22) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.72">' + xv.toFixed(1) + '</text>';
      }).join('');

      var bubbles = pts.map(function (p) {
        var r = 10 + 16 * Math.sqrt(Math.max(0.05, p.cap / maxCap));
        var cx = xAt(p.x), cy = yAt(p.y);
        return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + COLORS[p.i % COLORS.length] + '" fill-opacity="0.78" stroke="#FFFDF8" stroke-width="2"/>' +
          '<text x="' + cx.toFixed(1) + '" y="' + (cy - r - 5).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">' + esc(p.c.symbol) + ' (' + p.x.toFixed(1) + ', ' + p.y.toFixed(1) + ')</text>';
      }).join('');

      svgHost.innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfica de dispersión">' +
          grid +
          '<line x1="' + xAt(avgX).toFixed(1) + '" y1="' + padT + '" x2="' + xAt(avgX).toFixed(1) + '" y2="' + (padT + innerH) + '" stroke="currentColor" stroke-opacity="0.28" stroke-dasharray="4 4"/>' +
          '<line x1="' + padL + '" y1="' + yAt(avgY).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yAt(avgY).toFixed(1) + '" stroke="currentColor" stroke-opacity="0.28" stroke-dasharray="4 4"/>' +
          bubbles +
          '<text x="' + (padL + innerW / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">' + esc(preset.xLbl) + '</text>' +
          '<text x="16" y="' + (padT + innerH / 2).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" transform="rotate(-90 16 ' + (padT + innerH / 2).toFixed(1) + ')">' + esc(preset.yLbl) + '</text>' +
        '</svg>';
    }

    host.querySelector('#cmp-scatter-sel').addEventListener('change', function (ev) {
      state.scatterPreset = ev.target.value;
      renderScatterView(host, companies);
    });
    host.querySelector('#cmp-png-scatter').addEventListener('click', function () {
      exportSvgToPNG('#cmp-scatter-svg svg', 'Fundamenta_Dispersion_' + state.scatterPreset + '.png');
    });
  }

  /* ---------------- EXPORTACIONES PNG Y CSV ---------------- */
  function exportSvgToPNG(selector, filename) {
    var svg = document.querySelector(selector);
    if (!svg) return;
    var xml = new XMLSerializer().serializeToString(svg);
    var blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 675;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? '#0E1722' : '#FFFDF8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 40, 50, 1120, 575);
      URL.revokeObjectURL(url);
      var a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  function exportCSV() {
    if (!state.data || !state.data.companies || !state.data.companies.length) return;
    var companies = state.data.companies;
    var hdr = ['Metrica'].concat(companies.map(function (c) { return c.symbol; })).join(',');
    var lines = METRIC_DEFS.map(function (m) {
      return ['"' + m.label.replace(/"/g, '""') + '"'].concat(companies.map(function (c) {
        var v = c.metrics ? c.metrics[m.key] : null;
        return v == null ? '' : v;
      })).join(',');
    });
    var blob = new Blob([[hdr].concat(lines).join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Fundamenta_Comparador_' + state.tickers.join('_') + '.csv';
    a.click();
  }

  /* ---------------- AUTOCOMPLETE Y BOOT ---------------- */
  function initAutocomplete() {
    var inp = document.getElementById('cmp-add-input');
    var dd = document.getElementById('cmp-add-dd');
    var btn = document.getElementById('cmp-add-btn');
    if (!inp || !dd) return;
    var timer = null;
    inp.addEventListener('input', function () {
      clearTimeout(timer);
      var v = inp.value.trim();
      if (!v || global.location.protocol === 'file:') { dd.classList.remove('open'); return; }
      timer = setTimeout(function () {
        global.fetch('/api/search?q=' + encodeURIComponent(v)).then(function (r) { return r.json(); }).then(function (d) {
          var items = d.results || [];
          if (!items.length) { dd.classList.remove('open'); return; }
          dd.innerHTML = items.slice(0, 8).map(function (it) {
            return '<button type="button" class="term-dd-item" data-csym="' + esc(it.symbol) + '">' +
              '<span class="term-dd-sym">' + esc(it.symbol) + '</span>' +
              '<span class="term-dd-name">' + esc(it.name) + '</span>' +
            '</button>';
          }).join('');
          dd.classList.add('open');
          dd.querySelectorAll('[data-csym]').forEach(function (b) {
            b.addEventListener('click', function () {
              dd.classList.remove('open');
              inp.value = '';
              addTicker(b.getAttribute('data-csym'));
            });
          });
        }).catch(function () {});
      }, 180);
    });
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        dd.classList.remove('open');
        if (inp.value.trim()) { addTicker(inp.value); inp.value = ''; }
      }
    });
    if (btn) btn.addEventListener('click', function () {
      dd.classList.remove('open');
      if (inp.value.trim()) { addTicker(inp.value); inp.value = ''; }
    });
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('.term-search-wrap')) dd.classList.remove('open');
    });
  }

  function init() {
    try {
      var u = new URL(global.location.href);
      var q = u.searchParams.get('tickers');
      if (q) {
        var parsed = q.split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean).slice(0, 5);
        if (parsed.length) state.tickers = parsed;
      }
    } catch (e) {}

    initAutocomplete();

    document.querySelectorAll('[data-cmp-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tickers = b.getAttribute('data-cmp-preset').split(',');
        loadComparison();
      });
    });

    document.querySelectorAll('[data-cmp-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-cmp-tab]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.activeTab = b.getAttribute('data-cmp-tab');
        renderActiveView();
      });
    });

    var expBtn = document.getElementById('cmp-export-csv');
    if (expBtn) expBtn.addEventListener('click', exportCSV);

    loadComparison();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
