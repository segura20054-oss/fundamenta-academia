/* ==========================================================================
   FUNDAMENTA 2.0 · Motor del Terminal en Vivo (Fase 1)
   Fusiona: Companio (Resumen, Medición de tramo, Sankey, Segmentos, Escenarios)
          + TIKR (Tablas financieras graficables al clic hasta 6 series + PNG/CSV)
          + InvestingPro (Estadísticas clave, Pares con barra de rango, Reportes)
          + Fundamenta (3 Tablas oficiales, semáforos de consenso y artefactos *)
   Soporta: EE. UU. (NYSE/NASDAQ) y BMV México (.MX)
   ========================================================================== */
(function (global) {
  'use strict';

  var SERIES_COLORS = ['#E87A3E', '#10B981', '#8B5CF6', '#3B82F6', '#D97706', '#EC4899'];

  var FIN_TABLES = {
    is: [
      { key: 'revenue', label: 'Ingresos totales', isSubtotal: true },
      { key: 'costOfRevenue', label: 'Costo de ventas', absNeg: true },
      { key: 'grossProfit', label: 'Utilidad bruta', isSubtotal: true },
      { key: 'grossMargin', label: 'Margen bruto (%)', isPct: true },
      { key: 'rd', label: 'Investigación y desarrollo (R&D)', absNeg: true },
      { key: 'sga', label: 'Ventas, generales y adm. (SG&A)', absNeg: true },
      { key: 'operatingExpenses', label: 'Gastos operativos totales', absNeg: true },
      { key: 'operatingIncome', label: 'Utilidad operativa (EBIT)', isSubtotal: true },
      { key: 'ebitMargin', label: 'Margen operativo EBIT (%)', isPct: true },
      { key: 'interestExpense', label: 'Gastos por intereses', absNeg: true },
      { key: 'incomeTax', label: 'Impuestos sobre la renta', absNeg: true },
      { key: 'netIncome', label: 'Utilidad neta', isSubtotal: true },
      { key: 'netMargin', label: 'Margen neto (%)', isPct: true },
      { key: 'epsDiluted', label: 'BPA diluido (EPS)', isPerShare: true }
    ],
    bs: [
      { key: 'cashAndSt', label: 'Efectivo e inversiones CP', isSubtotal: true },
      { key: 'currentAssets', label: 'Activos circulantes' },
      { key: 'totalAssets', label: 'Activos totales', isSubtotal: true },
      { key: 'currentLiabilities', label: 'Pasivos circulantes' },
      { key: 'totalLiabilities', label: 'Pasivos totales', isSubtotal: true },
      { key: 'totalDebt', label: 'Deuda total', isSubtotal: true },
      { key: 'netCash', label: 'Caja neta (Efectivo − Deuda)†', isSubtotal: true },
      { key: 'retainedEarnings', label: 'Utilidades retenidas' },
      { key: 'stockholdersEquity', label: 'Patrimonio contable', isSubtotal: true }
    ],
    cf: [
      { key: 'operatingCashFlow', label: 'Flujo de efectivo operativo', isSubtotal: true },
      { key: 'capex', label: 'Gastos de capital (CapEx)', absNeg: true },
      { key: 'freeCashFlow', label: 'Flujo de Caja Libre (FCF)', isSubtotal: true },
      { key: 'fcfMargin', label: 'Margen FCF (%)', isPct: true },
      { key: 'da', label: 'Depreciación y amortización' },
      { key: 'buybacks', label: 'Recompra de acciones' },
      { key: 'dividendsPaid', label: 'Dividendos pagados' }
    ],
    ratios: [
      { key: 'grossMargin', label: 'Margen bruto (%)', isPct: true },
      { key: 'ebitMargin', label: 'Margen operativo EBIT (%)', isPct: true },
      { key: 'netMargin', label: 'Margen neto (%)', isPct: true },
      { key: 'fcfMargin', label: 'Margen FCF (%)', isPct: true },
      { key: 'roe', label: 'ROE (%)', isPct: true, isSubtotal: true },
      { key: 'roa', label: 'ROA (%)', isPct: true },
      { key: 'debtToCapital', label: 'Deuda / Capital total (%)', isPct: true }
    ]
  };

  var state = {
    ticker: 'AAPL',
    range: '1y',
    data: null,
    activeTab: 'resumen',
    chartMode: 'price', // 'price' | 'tech'
    measure: null, // { i0, i1 }
    finSubTab: 'is', // 'is' | 'bs' | 'cf' | 'ratios' | 'sankey'
    finFreq: 'annual', // 'annual' | 'quarterly' | 'ltm'
    finUnit: 'MM', // 'K' | 'MM' | 'B'
    excludedPeriods: {}, // { annual: { '2020-09-03': true }, quarterly: { ... } }
    showLabels: true,
    plottedSeries: [
      { key: 'revenue', label: 'Ingresos totales', type: 'bar', color: SERIES_COLORS[0] },
      { key: 'grossProfit', label: 'Utilidad bruta', type: 'bar', color: SERIES_COLORS[1] },
      { key: 'operatingIncome', label: 'Utilidad operativa (EBIT)', type: 'bar', color: SERIES_COLORS[2] },
      { key: 'netIncome', label: 'Utilidad neta', type: 'bar', color: SERIES_COLORS[3] }
    ],
    sankeyYearIdx: -1,
    sankeyMode: 'usd', // 'usd' | 'pct'
    valScenario: 'base',
    m50Cat: 'valoracion',
    rivalView: 'bar', // 'bar' | 'table' | 'scatter'
    rivalMetric: 'peTrailing',
    customPeers: null,
    sp500Open: false
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function curSym(currency) {
    return currency === 'MXN' ? 'MX$' : '$';
  }

  function fmtPrice(v, currency) {
    if (v == null || !isFinite(v)) return 'N/D';
    return (state.isIndex ? '' : curSym(currency)) + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtCompact(v, currency) {
    if (v == null || !isFinite(v)) return 'N/D';
    var sign = v < 0 ? '−' : '';
    var a = Math.abs(v);
    var sym = curSym(currency);
    if (a >= 1e12) return sign + sym + (a / 1e12).toFixed(2) + 'T';
    if (a >= 1e9) return sign + sym + (a / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return sign + sym + (a / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return sign + sym + (a / 1e3).toFixed(1) + 'K';
    return sign + sym + a.toFixed(2);
  }

  function fmtFinCell(v, meta, unit) {
    if (v == null || !isFinite(v)) return '—';
    if (meta.isPct) return v.toFixed(1) + '%';
    if (meta.isPerShare) return (v < 0 ? '(' + Math.abs(v).toFixed(2) + ')' : v.toFixed(2));
    var div = unit === 'B' ? 1e9 : (unit === 'K' ? 1e3 : 1e6);
    var scaled = v / div;
    var formatted = Math.abs(scaled).toLocaleString('en-US', { minimumFractionDigits: scaled >= 100 ? 0 : 1, maximumFractionDigits: scaled >= 100 ? 1 : 2 });
    return scaled < 0 ? '(' + formatted + ')' : formatted;
  }

  function getActiveFinRows() {
    if (!state.data || !state.data.financials) return [];
    var f = state.data.financials;
    if (state.finFreq === 'quarterly') {
      var qAll = (f.quarterly || []).filter(function (r) {
        return r.revenue != null || r.netIncome != null || r.operatingCashFlow != null;
      });
      return (qAll.length ? qAll : (f.quarterly || [])).slice(-10);
    }
    if (state.finFreq === 'ltm') {
      var arr = (f.annual || []).slice(-7);
      if (f.ltm) arr = arr.concat([f.ltm]);
      return arr;
    }
    return (f.annual || []).slice(-8);
  }

  function getSelectedFinRows(rows) {
    var ex = state.excludedPeriods[state.finFreq] || {};
    return rows.filter(function (r) { return !ex[r.period]; });
  }

  function updateUrlTicker(sym) {
    try {
      var u = new URL(global.location.href);
      u.searchParams.set('ticker', sym);
      global.history.replaceState({}, '', u.toString());
    } catch (e) { /* file:// */ }
  }

  function highlightActiveChip() {
    document.querySelectorAll('.term-chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-pick') === state.ticker);
    });
  }

  /* ---------------- UTILIDADES DE ÍNDICES ---------------- */
  function isIndexSymbol(sym) {
    var s = String(sym || '').toUpperCase();
    return s.charAt(0) === '^' || /^\d{6}\.(SS|SZ)$/.test(s);
  }

  function monogram(sym) {
    var s = String(sym || '').replace(/^\^/, '').replace(/\.[A-Z]+$/, '');
    return s.slice(0, s.length > 4 ? 3 : 4) || '—';
  }

  /* ---------------- EXPLORADOR DE DIRECTORIO (+10,450) ---------------- */
  var dirState = { market: 'sp500', sector: '', q: '', page: 1, totalPages: 1, loadedSectorsFor: '' };

  function initDirectoryExplorer() {
    var toggle = document.getElementById('term-dir-toggle');
    var panel = document.getElementById('term-dir-panel');
    if (!toggle || !panel) return;
    var secSel = document.getElementById('term-dir-sector');
    var qInp = document.getElementById('term-dir-q');
    var prev = document.getElementById('term-dir-prev');
    var next = document.getElementById('term-dir-next');
    var qTimer = null;

    toggle.addEventListener('click', function () {
      var open = panel.hasAttribute('hidden');
      if (open) {
        panel.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.textContent = 'Cerrar directorio ▴';
        if (!dirState.loadedSectorsFor) loadDirectory();
      } else {
        panel.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Explorar Directorio (+10,450) ▾';
      }
    });

    panel.querySelectorAll('[data-dir-mkt]').forEach(function (b) {
      b.addEventListener('click', function () {
        panel.querySelectorAll('[data-dir-mkt]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        dirState.market = b.getAttribute('data-dir-mkt');
        dirState.sector = '';
        dirState.page = 1;
        if (secSel) secSel.value = '';
        loadDirectory();
      });
    });
    if (secSel) secSel.addEventListener('change', function () { dirState.sector = secSel.value; dirState.page = 1; loadDirectory(); });
    if (qInp) qInp.addEventListener('input', function () {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { dirState.q = qInp.value.trim(); dirState.page = 1; loadDirectory(); }, 220);
    });
    if (prev) prev.addEventListener('click', function () { if (dirState.page > 1) { dirState.page--; loadDirectory(); } });
    if (next) next.addEventListener('click', function () { if (dirState.page < dirState.totalPages) { dirState.page++; loadDirectory(); } });
  }

  function loadDirectory() {
    var grid = document.getElementById('term-dir-grid');
    var info = document.getElementById('term-dir-info');
    var secSel = document.getElementById('term-dir-sector');
    var prev = document.getElementById('term-dir-prev');
    var next = document.getElementById('term-dir-next');
    if (!grid) return;
    if (global.location.protocol === 'file:') {
      grid.innerHTML = '<p style="margin:0;color:var(--ink-muted);font-size:0.86rem">El directorio requiere el servidor en línea.</p>';
      return;
    }
    grid.innerHTML = '<p style="margin:0;color:var(--ink-muted);font-size:0.86rem">Cargando emisoras…</p>';
    var url = '/api/directory?market=' + encodeURIComponent(dirState.market) +
      '&sector=' + encodeURIComponent(dirState.sector) +
      '&q=' + encodeURIComponent(dirState.q) +
      '&page=' + dirState.page + '&limit=60';
    global.fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      dirState.totalPages = d.totalPages || 1;
      if (secSel && dirState.loadedSectorsFor !== dirState.market) {
        var secs = d.sectors || [];
        secSel.innerHTML = '<option value="">Todos los sectores</option>' +
          secs.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join('');
        secSel.disabled = secs.length <= 1;
        dirState.loadedSectorsFor = dirState.market;
      }
      var items = d.items || [];
      if (!items.length) {
        grid.innerHTML = '<p style="margin:0;color:var(--ink-muted);font-size:0.86rem">Sin coincidencias en este universo.</p>';
      } else {
        grid.innerHTML = items.map(function (it) {
          return '<button type="button" class="dir-stock-btn" data-dir-sym="' + esc(it.symbol) + '" title="Analizar ' + esc(it.name) + '">' +
            '<span class="dir-stock-top"><span class="dir-stock-sym">' + esc(it.symbol) + '</span><span class="dir-stock-mkt">' + esc(it.market) + '</span></span>' +
            '<span class="dir-stock-name">' + esc(it.name) + '</span>' +
            (it.sector && it.sector !== 'SEC Listed' && it.sector !== 'EE. UU.' ? '<span class="dir-stock-sec">' + esc(it.sector) + '</span>' : '') +
          '</button>';
        }).join('');
        grid.querySelectorAll('[data-dir-sym]').forEach(function (b) {
          b.addEventListener('click', function () {
            var sym = b.getAttribute('data-dir-sym');
            var inp = document.getElementById('term-search-input');
            if (inp) inp.value = sym;
            var panel = document.getElementById('term-dir-panel');
            var toggle = document.getElementById('term-dir-toggle');
            if (panel) panel.setAttribute('hidden', '');
            if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Explorar Directorio (+10,450) ▾'; }
            state.activeTab = 'resumen';
            loadTicker(sym);
            var app = document.getElementById('term-app');
            if (app && app.scrollIntoView) app.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      }
      if (info) info.textContent = Number(d.total || 0).toLocaleString('es-MX') + ' emisoras · Página ' + d.page + ' de ' + dirState.totalPages;
      if (prev) prev.disabled = dirState.page <= 1;
      if (next) next.disabled = dirState.page >= dirState.totalPages;
    }).catch(function () {
      grid.innerHTML = '<p style="margin:0;color:var(--sig-red);font-size:0.86rem">No se pudo cargar el directorio.</p>';
    });
  }

  /* ---------------- BUSCADOR AUTOCOMPLETE ---------------- */
  function initSearch() {
    var inp = document.getElementById('term-search-input');
    var dd = document.getElementById('term-search-dd');
    var goBtn = document.getElementById('term-search-go');
    if (!inp || !dd) return;

    var timer = null;
    var searchSeq = 0;
    var suppressUntil = 0;
    function closeDropdown(clearHtml) {
      clearTimeout(timer);
      searchSeq++;
      suppressUntil = Date.now() + 450;
      dd.classList.remove('open');
      if (clearHtml) dd.innerHTML = '';
    }
    function renderDropdown(items) {
      if (Date.now() < suppressUntil) return;
      if (!items || !items.length) {
        dd.innerHTML = '<div style="padding:10px 14px;font-size:0.84rem;color:var(--ink-muted)">Sin coincidencias. Para BMV agrega <code>.MX</code> (ej. WALMEX.MX).</div>';
        dd.classList.add('open');
        return;
      }
      dd.innerHTML = items.map(function (it) {
        var mBadge = it.market === 'BMV México' ? 'sig-green' : 'sig-blue';
        return '<button type="button" class="term-dd-item" role="option" data-dd-sym="' + esc(it.symbol) + '">' +
          '<div style="min-width:0;display:flex;gap:10px;align-items:center">' +
            '<span class="term-dd-sym">' + esc(it.symbol) + '</span>' +
            '<span class="term-dd-name">' + esc(it.name) + '</span>' +
          '</div>' +
          '<span class="sig ' + mBadge + '" style="font-size:0.68rem">' + esc(it.market || it.exchange) + '</span>' +
        '</button>';
      }).join('');
      dd.classList.add('open');
      dd.querySelectorAll('[data-dd-sym]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sym = btn.getAttribute('data-dd-sym');
          closeDropdown(true);
          inp.value = sym;
          inp.blur();
          loadTicker(sym);
        });
      });
    }

    function doSearch(q) {
      if (global.location.protocol === 'file:' || Date.now() < suppressUntil) return;
      var seq = ++searchSeq;
      global.fetch('/api/search?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (d) {
        if (seq !== searchSeq || document.activeElement !== inp || Date.now() < suppressUntil) return;
        renderDropdown(d.results || []);
      }).catch(function () {});
    }

    inp.addEventListener('input', function () {
      clearTimeout(timer);
      if (Date.now() < suppressUntil) return;
      var v = inp.value.trim();
      timer = setTimeout(function () { doSearch(v); }, 180);
    });
    inp.addEventListener('focus', function () {
      if (Date.now() < suppressUntil) return;
      if (!dd.innerHTML) doSearch(inp.value.trim());
      else dd.classList.add('open');
    });
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.keyCode === 13) {
        ev.preventDefault();
        closeDropdown(true);
        inp.blur();
        var v = inp.value.trim().toUpperCase();
        if (v) loadTicker(v);
      } else if (ev.key === 'Escape') {
        closeDropdown(false);
      }
    });
    inp.addEventListener('search', function () {
      closeDropdown(true);
    });
    if (goBtn) {
      goBtn.addEventListener('click', function () {
        closeDropdown(true);
        inp.blur();
        var v = inp.value.trim().toUpperCase();
        if (v) loadTicker(v);
      });
    }
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('.term-search-wrap')) dd.classList.remove('open');
    });

    document.querySelectorAll('.term-chip').forEach(function (c) {
      c.addEventListener('click', function () {
        var sym = c.getAttribute('data-pick');
        inp.value = sym;
        loadTicker(sym);
      });
    });
  }

  /* ---------------- CARGA PRINCIPAL DE TICKER ---------------- */
  function loadTicker(ticker, range, forceFresh) {
    var app = document.getElementById('term-app');
    if (!app) return;
    var ddEl = document.getElementById('term-search-dd');
    if (ddEl) { ddEl.classList.remove('open'); ddEl.innerHTML = ''; }
    state.ticker = String(ticker || 'AAPL').trim().toUpperCase();
    state.range = range || state.range || '1y';
    state.measure = null;
    if (!forceFresh) {
      state.customPeers = null;
      state.excludedPeriods = {};
    }
    updateUrlTicker(state.ticker);
    highlightActiveChip();

    if (global.location.protocol === 'file:') {
      renderOfflineNotice(app);
      return;
    }

    if (forceFresh && global.FundamentaData && global.FundamentaData.invalidatePrefix) {
      global.FundamentaData.invalidatePrefix('stock:' + state.ticker + ':');
      global.FundamentaData.invalidatePrefix('chart:' + state.ticker + ':');
    }

    if (!forceFresh || !state.data) {
      app.innerHTML =
        '<div class="term-loading" style="display:grid;gap:14px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
            '<div style="display:flex;align-items:center;gap:12px">' +
              '<div class="skel" style="width:46px;height:46px;border-radius:11px"></div>' +
              '<div style="display:grid;gap:6px">' +
                '<div style="font-weight:800;font-size:1rem">Analizando ' + esc(state.ticker) + '…</div>' +
                '<div style="font-size:0.8rem;color:var(--ink-muted)">Sincronizando cotización, 50 métricas, estados financieros y pares</div>' +
              '</div>' +
            '</div>' +
            '<div class="skel" style="width:120px;height:34px"></div>' +
          '</div>' +
          '<div class="skel" style="width:100%;height:260px;border-radius:12px"></div>' +
        '</div>';
    }

    var stockUrl = '/api/stock?ticker=' + encodeURIComponent(state.ticker) + '&range=' + encodeURIComponent(state.range) + (forceFresh ? '&fresh=1&_t=' + Date.now() : '');
    var fetcher = global.FundamentaData
      ? global.FundamentaData.fetchQueued(stockUrl, { cacheKey: 'stock:' + state.ticker + ':' + state.range, bypassCache: Boolean(forceFresh) })
      : global.fetch(stockUrl).then(function (r) {
          return r.json().then(function (body) { return { ok: r.ok, status: r.status, body: body }; });
        });

    fetcher
      .then(function (res) {
        if (!res.ok) {
          app.innerHTML =
            '<div class="card" style="border-color:var(--sig-red-border)">' +
              '<h3>No se pudo cargar «' + esc(state.ticker) + '»</h3>' +
              '<p>' + esc(res.body && res.body.error ? res.body.error : 'Error al consultar la API.') + '</p>' +
              '<p style="font-size:0.84rem;color:var(--ink-muted)">Consejo: para acciones de la BMV de México agrega <code>.MX</code> al final (por ejemplo <code>WALMEX.MX</code>, <code>AMXB.MX</code>, <code>GFNORTEO.MX</code>).</p>' +
            '</div>';
          return;
        }
        state.data = res.body;
        state.sankeyYearIdx = (res.body.sankey && res.body.sankey.length) ? (res.body.sankey.length - 1) : 0;
        renderTerminal();
        load13FPresence(res.body.profile.symbol);
      })
      .catch(function (err) {
        renderOfflineNotice(app, err && err.message);
      });
  }

  function load13FPresence(symbol) {
    if (!symbol || isIndexSymbol(symbol) || symbol.indexOf('.') >= 0 || global.location.protocol === 'file:') return;
    var url = '/api/sec-13f?mode=ticker&symbol=' + encodeURIComponent(symbol);
    var req = global.FundamentaData
      ? global.FundamentaData.fetchQueued(url, { cacheKey: '13f:ticker:' + symbol })
      : global.fetch(url).then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); });
    req.then(function (res) {
      if (!res.ok || !res.body || !res.body.matches || !res.body.matches.length) return;
      if (state.ticker !== symbol) return;
      var slot = document.getElementById('term-13f-presence');
      if (!slot) return;
      var list = res.body.matches;
      slot.hidden = false;
      slot.innerHTML =
        '<span class="sig sig-blue" style="font-size:0.7rem">13F Smart Money</span>' +
        '<span>En cartera de: ' + list.slice(0, 4).map(function (m) {
          var instTag = m.instrument !== 'SH' ? (' · ' + m.instrument) : '';
          return '<a href="smart-money.html?cik=' + encodeURIComponent(m.cik) + '" style="font-weight:700;text-decoration:none">' + esc(m.short) + '</a> <span class="num" style="color:var(--ink-muted)">(' + m.portfolioPct.toFixed(1) + '%' + instTag + ')</span>';
        }).join(' · ') + (list.length > 4 ? (' y ' + (list.length - 4) + ' más') : '') + '</span>' +
        '<a href="smart-money.html?cik=' + encodeURIComponent(list[0].cik) + '" style="margin-left:auto;font-weight:700;font-size:0.78rem">Ver 13F →</a>';
    }).catch(function () {});
  }

  function renderOfflineNotice(app, detail) {
    app.innerHTML =
      '<div class="card">' +
        '<span class="sig sig-amber">Terminal en vivo requiere servidor / Netlify</span>' +
        '<h3 style="margin-top:8px">Estás abriendo el archivo de forma local sin servidor de funciones</h3>' +
        '<p>Las <strong>4 Unidades del curso, el Laboratorio de 6 casos, el Atlas y los exámenes</strong> funcionan 100% sin conexión. Para usar el <strong>Terminal en vivo (EE. UU. + BMV)</strong>, ábrelo desde tu enlace público en Netlify (<code>https://fundamenta-academia.netlify.app/analizar.html</code>) o ejecuta <code>npm run dev</code> localmente.</p>' +
        (detail ? '<p style="font-size:0.8rem;color:var(--ink-muted)">Detalle técnico: ' + esc(detail) + '</p>' : '') +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' +
          '<a class="btn btn-primary btn-sm" href="laboratorio.html">Ir al Laboratorio de 6 casos offline →</a>' +
          '<a class="btn btn-ghost btn-sm" href="unidad-1.html">Ir a la Academia (Unidad 1)</a>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- RENDER MAESTRO DEL TERMINAL ---------------- */
  function renderTerminal() {
    var app = document.getElementById('term-app');
    var d = state.data;
    if (!app || !d) return;

    var p = d.profile;
    var q = d.quote;
    var cur = p.currency || 'USD';
    var up = (q.change || 0) >= 0;
    var st = global.FundamentaState.get();
    var inWl = (st.watchlist || []).indexOf(p.symbol) >= 0;
    var fetchDate = d.fetchedAt ? new Date(d.fetchedAt).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '';

    var isIdx = isIndexSymbol(p.symbol);
    state.isIndex = isIdx;
    if (isIdx && state.activeTab !== 'resumen' && state.activeTab !== 'reportes') state.activeTab = 'resumen';
    var marketLbl = isIdx ? 'Índice bursátil' : (p.market + (p.exchange ? ' · ' + p.exchange : ''));
    var priceTxt = isIdx
      ? (q.price != null ? Number(q.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' pts' : 'N/D')
      : fmtPrice(q.price, cur);

    // Cotización en horario extendido (Pre-Market / After-Hours) si está disponible fuera de sesión regular
    var extHtml = '';
    if (!isIdx) {
      var mState = String(q.marketState || '').toUpperCase();
      var extLabel = null, extPrice = null, extChg = null, extPct = null;
      if ((mState === 'PRE' || mState === 'PREPRE') && q.preMarketPrice != null && isFinite(q.preMarketPrice)) {
        extLabel = 'Pre-Market';
        extPrice = q.preMarketPrice;
        extChg = q.preMarketChange;
        extPct = q.preMarketChangePct;
      } else if (mState !== 'REGULAR' && q.postMarketPrice != null && isFinite(q.postMarketPrice)) {
        extLabel = 'After-Hours';
        extPrice = q.postMarketPrice;
        extChg = q.postMarketChange;
        extPct = q.postMarketChangePct;
      }
      if (extLabel && extPrice != null) {
        var extUp = (extChg != null ? extChg : (extPct || 0)) >= 0;
        var extChgStr = (extChg != null && isFinite(extChg))
          ? ((extUp ? '+' : '') + extChg.toFixed(2) + (extPct != null && isFinite(extPct) ? ' (' + (extUp ? '+' : '') + extPct.toFixed(2) + '%)' : ''))
          : (extPct != null && isFinite(extPct) ? ((extUp ? '+' : '') + extPct.toFixed(2) + '%') : '');
        extHtml =
          '<div class="term-ext-hours" aria-label="Cotización ' + esc(extLabel) + '">' +
            '<span class="term-ext-tag">' + esc(extLabel) + '</span>' +
            '<strong class="num">' + esc(fmtPrice(extPrice, cur)) + '</strong>' +
            (extChgStr ? '<span class="num ' + (extUp ? 'term-chg-up' : 'term-chg-down') + '" style="font-size:0.8rem">' + esc(extChgStr) + '</span>' : '') +
          '</div>';
      }
    }

    app.innerHTML =
      '<section class="term-hero">' +
        '<div class="term-hero-left" style="display:flex;gap:14px;align-items:flex-start">' +
          '<div class="term-monogram" aria-hidden="true">' + esc(monogram(p.symbol)) + '</div>' +
          '<div style="min-width:0">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px">' +
              '<span class="concept-tag" style="margin:0">' + esc(p.symbol) + '</span>' +
              '<span class="sig ' + (p.market === 'BMV México' ? 'sig-green' : 'sig-blue') + '">' + esc(marketLbl) + '</span>' +
              (isIdx ? '' : '<span class="snapshot-tag">' + esc(cur) + '</span>') +
              (!isIdx && p.sector && p.sector !== 'No especificado' ? '<span class="snapshot-tag">' + esc(p.sector) + '</span>' : '') +
            '</div>' +
            '<h2 style="margin:0 0 4px">' + esc(p.name) + '</h2>' +
            '<div style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.8rem;color:var(--ink-muted)">' +
              '<span>Actualizado: ' + esc(fetchDate) + '</span>' +
              (p.nextEarningsDate && !isIdx ? '<span>Próx. resultados: <strong>' + esc(p.nextEarningsDate) + '</strong></span>' : '') +
            '</div>' +
            '<div id="term-13f-presence" class="sm-presence-strip" hidden></div>' +
          '</div>' +
        '</div>' +
        '<div class="term-hero-right">' +
          '<div class="term-price-big">' + priceTxt + '</div>' +
          '<div class="' + (up ? 'term-chg-up' : 'term-chg-down') + '">' +
            (q.change != null ? ((up ? '+' : '') + q.change.toFixed(2) + ' (' + (up ? '+' : '') + (q.changePct || 0).toFixed(2) + '%) · 1D') : '') +
          '</div>' +
          extHtml +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;justify-content:flex-end">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="term-refresh-btn" title="Actualizar cotización y datos en vivo desde el servidor">↻ Actualizar</button>' +
            '<button type="button" class="btn ' + (inWl ? 'btn-primary' : 'btn-secondary') + ' btn-sm" id="term-wl-btn">' + (inWl ? '★ En Watchlist' : '☆ Seguir') + '</button>' +
            (p.cik && !isIdx ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.sec.gov/edgar/browse/?CIK=' + esc(p.cik) + '">Reportes SEC ↗</a>' : '') +
          '</div>' +
        '</div>' +
      '</section>' +

      '<div class="tabs" role="tablist" aria-label="Secciones de análisis">' +
        '<button type="button" class="tab-btn' + (state.activeTab === 'resumen' ? ' active' : '') + '" role="tab" aria-selected="' + (state.activeTab === 'resumen' ? 'true' : 'false') + '" data-ttab="resumen">Resumen</button>' +
        (isIdx ? '' :
          '<button type="button" class="tab-btn' + (state.activeTab === 'finanzas' ? ' active' : '') + '" role="tab" aria-selected="' + (state.activeTab === 'finanzas' ? 'true' : 'false') + '" data-ttab="finanzas">Finanzas</button>' +
          '<button type="button" class="tab-btn' + (state.activeTab === 'rivales' ? ' active' : '') + '" role="tab" aria-selected="' + (state.activeTab === 'rivales' ? 'true' : 'false') + '" data-ttab="rivales">Competidores</button>' +
          '<button type="button" class="tab-btn' + (state.activeTab === 'valuacion' ? ' active' : '') + '" role="tab" aria-selected="' + (state.activeTab === 'valuacion' ? 'true' : 'false') + '" data-ttab="valuacion">Valuación</button>') +
        '<button type="button" class="tab-btn' + (state.activeTab === 'reportes' ? ' active' : '') + '" role="tab" aria-selected="' + (state.activeTab === 'reportes' ? 'true' : 'false') + '" data-ttab="reportes">' + (isIdx ? 'Noticias' : 'Resultados y Noticias') + '</button>' +
      '</div>' +

      '<div id="term-tab-body"></div>';

    // Wire Refresh button (salta caché de navegador y CDN)
    var refBtn = document.getElementById('term-refresh-btn');
    if (refBtn) {
      refBtn.addEventListener('click', function () {
        refBtn.disabled = true;
        refBtn.textContent = '↻ Actualizando…';
        loadTicker(p.symbol, state.range, true);
      });
    }

    // Wire Watchlist button
    var wlBtn = document.getElementById('term-wl-btn');
    if (wlBtn) {
      wlBtn.addEventListener('click', function () {
        global.FundamentaState.toggleWatchlist(p.symbol);
        renderTerminal();
      });
    }

    // Wire main tabs
    app.querySelectorAll('[data-ttab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.activeTab = b.getAttribute('data-ttab');
        renderTerminal();
      });
    });

    var body = document.getElementById('term-tab-body');
    if (state.activeTab === 'resumen') renderResumenTab(body);
    else if (state.activeTab === 'finanzas') renderFinanzasTab(body);
    else if (state.activeTab === 'rivales') renderRivalesTab(body);
    else if (state.activeTab === 'valuacion') renderValuacionTab(body);
    else if (state.activeTab === 'reportes') renderReportesTab(body);
  }

  /* ==================== TAB 1: RESUMEN, GRÁFICA + 3 TABLAS ==================== */
  function renderResumenTab(host) {
    var d = state.data;
    var cur = d.profile.currency || 'USD';
    var t = d.tables;
    var q = d.quote;
    var p = d.profile;

    var timeframes = [
      { id: '1d', lbl: '1D' }, { id: '5d', lbl: '5D' }, { id: '1mo', lbl: '1M' },
      { id: '3mo', lbl: '3M' }, { id: '6mo', lbl: '6M' }, { id: 'ytd', lbl: 'YTD' },
      { id: '1y', lbl: '1A' }, { id: '5y', lbl: '5A' }, { id: 'max', lbl: 'Máx' }
    ];

    function renderFundTable(title, eyebrow, rows) {
      return '<div class="card" style="margin-bottom:14px">' +
        '<span class="concept-tag">' + esc(eyebrow) + '</span>' +
        '<h3 style="margin:4px 0 10px">' + esc(title) + '</h3>' +
        '<div class="table-wrap"><table><thead><tr><th>Métrica</th><th>Valor</th><th>Semáforo</th><th>Lectura y matiz</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr>' +
              '<td><strong>' + esc(r.name) + '</strong></td>' +
              '<td class="td-num">' + esc(r.value) + '</td>' +
              '<td><span class="sig sig-' + esc(r.sig.color) + '">' + esc(r.sig.icon) + ' ' + esc(r.sig.text) + '</span></td>' +
              '<td style="font-size:0.83rem;color:var(--ink-secondary)">' + esc(r.note) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>' +
      '</div>';
    }

    host.innerHTML =
      /* GRÁFICA DE PRECIO / TÉCNICO CON MEDICIÓN DE TRAMO (COMPANIO) */
      '<div class="card" style="margin-bottom:16px">' +
        '<div class="term-chart-toolbar">' +
          '<div class="term-tf-group" role="group" aria-label="Rango temporal">' +
            timeframes.map(function (tf) {
              return '<button type="button" class="term-tf-btn' + (state.range === tf.id ? ' active' : '') + '" data-tf="' + tf.id + '">' + tf.lbl + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            '<div class="term-tf-group">' +
              '<button type="button" class="term-tf-btn' + (state.chartMode === 'price' ? ' active' : '') + '" data-cmode="price">Precio</button>' +
              '<button type="button" class="term-tf-btn' + (state.chartMode === 'tech' ? ' active' : '') + '" data-cmode="tech">Técnico (SMA 50/200 + RSI)</button>' +
            '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="clear-measure-btn" style="display:none">Limpiar tramo</button>' +
          '</div>' +
        '</div>' +
        '<div id="term-measure-out" class="term-measure-banner" style="display:none"></div>' +
        '<p style="font-size:0.78rem;color:var(--ink-muted);margin:0 0 8px">Arrastra sobre la gráfica para medir un tramo exacto (variación %, CAGR anualizado y caída máxima).</p>' +
        '<div class="term-svg-host" id="term-price-svg"></div>' +
      '</div>' +

      (state.isIndex ? renderIndexStats(q) : (
      '<div class="card" style="margin-bottom:16px">' +
        '<span class="concept-tag">Resumen de mercado</span>' +
        '<h3 style="margin:4px 0 12px">Estadísticas clave</h3>' +
        '<div class="grid grid-4" style="gap:10px">' +
          statBox('Capitalización', fmtCompact(q.marketCap, cur)) +
          statBox('Rango 52 semanas', (q.low52 != null && q.high52 != null) ? (fmtPrice(q.low52, cur) + ' – ' + fmtPrice(q.high52, cur)) : 'N/D') +
          statBox('BPA TTM / Est.', (q.epsTtm != null ? fmtPrice(q.epsTtm, cur) : 'N/D') + ' / ' + (q.forwardEps != null ? fmtPrice(q.forwardEps, cur) : 'N/D')) +
          statBox('Volumen diario', q.volume != null ? Number(q.volume).toLocaleString('en-US') : 'N/D') +
          statBox('Precio / Valor libros', q.priceToBook != null ? q.priceToBook.toFixed(2) + 'x' : 'N/D') +
          statBox('EV / EBITDA', q.evToEbitda != null ? q.evToEbitda.toFixed(1) + 'x' : 'N/D') +
          statBox('Dividendo anual', q.dividendYield != null ? q.dividendYield.toFixed(2) + '%' : '0.00%') +
          statBox('Resumen semáforos',
            '<span class="sig-summary-inline">' +
              '<span class="sig-summary-item" title="Excelente"><span class="sig-dot sig-dot-blue"></span>' + Number(t.counts.blue || 0) + '</span>' +
              '<span class="sig-summary-item" title="Sano"><span class="sig-dot sig-dot-green"></span>' + Number(t.counts.green || 0) + '</span>' +
              '<span class="sig-summary-item" title="Vigilancia"><span class="sig-dot sig-dot-amber"></span>' + Number(t.counts.amber || 0) + '</span>' +
              '<span class="sig-summary-item" title="Alerta"><span class="sig-dot sig-dot-red"></span>' + Number(t.counts.red || 0) + '</span>' +
            '</span>', true) +
        '</div>' +
      '</div>' +

      /* DETECTOR DE ARTEFACTOS (*) */
      (t.artifacts && t.artifacts.length ? (
        '<div class="card" style="margin-bottom:16px;border-left:4px solid var(--sig-amber)">' +
          '<span class="concept-tag">Alertas contables</span>' +
          '<h3 style="margin:4px 0 10px">Alertas contables detectadas en ' + esc(p.symbol) + '</h3>' +
          '<div style="display:grid;gap:8px">' +
            t.artifacts.map(function (a) {
              return '<div style="padding:10px 12px;border-radius:8px;background:var(--bg-subtle);border:1px solid var(--border)">' +
                '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px">' +
                  '<span class="sig sig-' + esc(a.severity) + '">' + esc(a.metric) + '</span>' +
                  '<strong>' + esc(a.title) + '</strong>' +
                '</div>' +
                '<p style="margin:0;font-size:0.84rem;color:var(--ink-secondary)">' + esc(a.detail) + '</p>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>'
      ) : '') +

      /* CATÁLOGO EXACTO DE 50 MÉTRICAS NORMALIZADAS EN 7 CATEGORÍAS */
      renderMetrics50Card(d.metrics50) +

      /* PERFIL DE LA EMPRESA (¿QUIÉN ES?) */
      '<div class="card" style="margin-top:14px">' +
        '<span class="concept-tag">Perfil corporativo</span>' +
        '<h3 style="margin:4px 0 8px">¿Quién es ' + esc(p.name) + '?</h3>' +
        '<div style="display:flex;flex-wrap:wrap;gap:14px;font-size:0.84rem;margin-bottom:10px;color:var(--ink-secondary)">' +
          '<span><strong>Sector:</strong> ' + esc(p.sector) + '</span>' +
          '<span><strong>Industria:</strong> ' + esc(p.industry) + '</span>' +
          (p.city ? '<span><strong>Sede:</strong> ' + esc(p.city) + ', ' + esc(p.country) + '</span>' : '<span><strong>País:</strong> ' + esc(p.country) + '</span>') +
          (p.employees ? '<span><strong>Empleados:</strong> ' + Number(p.employees).toLocaleString('en-US') + '</span>' : '') +
          (p.website ? '<a href="' + esc(p.website) + '" target="_blank" rel="noopener noreferrer">Sitio oficial ↗</a>' : '') +
        '</div>' +
        '<p style="font-size:0.87rem;line-height:1.55;margin:0">' + esc(p.summary || 'Resumen corporativo no disponible en esta fuente gratuita.') + '</p>' +
      '</div>'));

    // Wire timeframe buttons (carga rápida /api/chart)
    host.querySelectorAll('[data-tf]').forEach(function (b) {
      b.addEventListener('click', function () {
        var newTf = b.getAttribute('data-tf');
        if (newTf === state.range) return;
        state.range = newTf;
        state.measure = null;
        global.fetch('/api/chart?ticker=' + encodeURIComponent(state.ticker) + '&range=' + encodeURIComponent(newTf))
          .then(function (r) { return r.json(); })
          .then(function (ch) {
            if (ch && ch.points) {
              state.data.chart = {
                range: ch.range, interval: ch.interval, points: ch.points,
                dividends: ch.dividends, indicators: ch.indicators
              };
              renderResumenTab(host);
            }
          }).catch(function () {});
      });
    });

    host.querySelectorAll('[data-cmode]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.chartMode = b.getAttribute('data-cmode');
        renderResumenTab(host);
      });
    });

    var clrBtn = host.querySelector('#clear-measure-btn');
    if (clrBtn) {
      clrBtn.addEventListener('click', function () {
        state.measure = null;
        paintPriceSVG();
      });
    }

    host.querySelectorAll('[data-m50-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.m50Cat = b.getAttribute('data-m50-cat');
        renderResumenTab(host);
      });
    });

    paintPriceSVG();
  }

  function renderMetrics50Card(m50) {
    if (!m50 || !m50.categories || !m50.categories.length) return '';
    var cats = m50.categories;
    var active = state.m50Cat || 'valoracion';
    var visibleCats = active === 'all' ? cats : cats.filter(function (c) { return c.id === active; });
    if (!visibleCats.length) visibleCats = [cats[0]];

    function buildCatTable(c, idxNum) {
      return '<div style="' + (active === 'all' ? 'margin-top:16px' : '') + '">' +
        (active === 'all'
          ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">' +
              '<h4 style="margin:0;font-size:0.96rem">Tabla ' + idxNum + ' · ' + esc(c.title) + '</h4>' +
              '<span class="snapshot-tag">Métricas ' + esc(c.range) + '</span>' +
            '</div>'
          : '') +
        '<div class="table-wrap">' +
          '<table class="m50-table">' +
            '<thead><tr>' +
              '<th style="width:42px">#</th>' +
              '<th style="min-width:190px">Métrica</th>' +
              '<th style="text-align:right;min-width:110px">Valor</th>' +
              '<th style="min-width:130px">Semáforo</th>' +
              '<th>Lectura y explicación</th>' +
            '</tr></thead>' +
            '<tbody>' +
              c.metrics.map(function (m) {
                return '<tr title="' + esc(m.tip) + '">' +
                  '<td class="num" style="color:var(--ink-muted);font-size:0.78rem">' + m.id + '</td>' +
                  '<td><strong>' + esc(m.name) + '</strong></td>' +
                  '<td class="td-num">' + esc(m.value) + '</td>' +
                  '<td><span class="sig sig-' + esc(m.sig.color) + '">' + esc(m.sig.icon) + ' ' + esc(m.sig.text) + '</span></td>' +
                  '<td style="font-size:0.83rem;color:var(--ink-secondary)">' + esc(m.tip) + '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
    }

    return '<div class="card" style="margin-bottom:16px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
        '<div>' +
          '<span class="concept-tag" style="margin:0">Catálogo institucional · ' + (m50.totalCount || 50) + ' métricas normalizadas en 7 tablas</span>' +
          '<h3 style="margin:4px 0 0">Radiografía Fundamental Completa</h3>' +
        '</div>' +
        '<span style="font-size:0.76rem;color:var(--ink-muted)">Selecciona una categoría o visualiza las 7 tablas completas</span>' +
      '</div>' +
      '<div class="m50-cat-bar" role="tablist" aria-label="Categorías de métricas">' +
        cats.map(function (c) {
          var isOn = active === c.id;
          return '<button type="button" class="term-tf-btn' + (isOn ? ' active' : '') + '" style="border:1px solid var(--border)" role="tab" aria-selected="' + (isOn ? 'true' : 'false') + '" data-m50-cat="' + esc(c.id) + '">' + esc(c.title) + ' (' + esc(c.range) + ')</button>';
        }).join('') +
        '<button type="button" class="term-tf-btn' + (active === 'all' ? ' active' : '') + '" style="border:1px solid var(--border)" role="tab" aria-selected="' + (active === 'all' ? 'true' : 'false') + '" data-m50-cat="all">Ver todas las tablas (50)</button>' +
      '</div>' +
      visibleCats.map(function (c) {
        var realIdx = cats.indexOf(c) + 1;
        return buildCatTable(c, realIdx);
      }).join('') +
    '</div>';
  }

  function renderIndexStats(q) {
    var pts = (state.data.chart && state.data.chart.points) || [];
    var first = pts.length ? pts[0].close : null;
    var last = pts.length ? pts[pts.length - 1].close : null;
    var rangeRet = (first && last) ? ((last - first) / first) * 100 : null;
    var pos52 = (q.low52 != null && q.high52 != null && q.price != null && q.high52 > q.low52)
      ? ((q.price - q.low52) / (q.high52 - q.low52)) * 100 : null;
    var offHigh = (q.high52 && q.price) ? ((q.price - q.high52) / q.high52) * 100 : null;
    return '<div class="card" style="margin-bottom:16px">' +
      '<span class="concept-tag">Índice bursátil</span>' +
      '<h3 style="margin:4px 0 12px">Estadísticas del índice</h3>' +
      '<div class="grid grid-4" style="gap:10px">' +
        statBox('Nivel actual', fmtPrice(q.price) + ' pts') +
        statBox('Rango 52 semanas', (q.low52 != null && q.high52 != null) ? (fmtPrice(q.low52) + ' – ' + fmtPrice(q.high52)) : 'N/D') +
        statBox('Distancia al máximo 52s', offHigh != null ? offHigh.toFixed(1) + '%' : 'N/D') +
        statBox('Posición en rango 52s', pos52 != null ? pos52.toFixed(0) + '%' : 'N/D') +
        statBox('Variación en el rango mostrado', rangeRet != null ? (rangeRet >= 0 ? '+' : '') + rangeRet.toFixed(2) + '%' : 'N/D') +
        statBox('Variación 1D', q.changePct != null ? (q.changePct >= 0 ? '+' : '') + q.changePct.toFixed(2) + '%' : 'N/D') +
      '</div>' +
      '<p style="font-size:0.8rem;color:var(--ink-muted);margin:12px 0 0">Los índices no publican estados financieros propios; las pestañas de Finanzas, Competidores y Valuación aplican a empresas individuales. Explora sus componentes en el <a href="mapa.html">Mapa de mercado</a>.</p>' +
    '</div>';
  }

  function statBox(label, val, isHtml) {
    return '<div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border)">' +
      '<div style="font-size:0.74rem;color:var(--ink-muted);font-weight:700;text-transform:uppercase;letter-spacing:0.03em">' + esc(label) + '</div>' +
      '<div class="num" style="font-size:0.96rem;font-weight:800;margin-top:3px">' + (isHtml ? val : esc(val)) + '</div>' +
    '</div>';
  }

  function paintPriceSVG() {
    var host = document.getElementById('term-price-svg');
    var mOut = document.getElementById('term-measure-out');
    var clrBtn = document.getElementById('clear-measure-btn');
    if (!host || !state.data || !state.data.chart) return;

    var ch = state.data.chart;
    var pts = ch.points || [];
    if (pts.length < 2) {
      host.innerHTML = '<p style="font-size:0.86rem;color:var(--ink-muted)">Sin suficientes puntos de precio para este rango.</p>';
      return;
    }

    var cur = state.data.profile.currency || 'USD';
    var isTech = state.chartMode === 'tech';
    var W = 820, H = isTech ? 370 : 270;
    var padL = 68, padR = 20, padT = 18, padB = isTech ? 116 : 30;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;

    var closes = pts.map(function (p) { return p.close; });
    var sma50 = (ch.indicators && ch.indicators.sma50) || [];
    var sma200 = (ch.indicators && ch.indicators.sma200) || [];
    var rsi14 = (ch.indicators && ch.indicators.rsi14) || [];

    var minP = Math.min.apply(null, closes);
    var maxP = Math.max.apply(null, closes);
    if (isTech) {
      sma50.concat(sma200).forEach(function (v) {
        if (v != null) { if (v < minP) minP = v; if (v > maxP) maxP = v; }
      });
    }
    var span = (maxP - minP) || 1;
    minP -= span * 0.06;
    maxP += span * 0.06;
    span = maxP - minP;

    function xAt(i) { return padL + (i / (pts.length - 1)) * innerW; }
    function yAt(v) { return padT + innerH - ((v - minP) / span) * innerH; }

    var lineColor = pts[pts.length - 1].close >= pts[0].close ? '#10B981' : '#EF4444';
    var pathPts = pts.map(function (p, i) { return xAt(i).toFixed(1) + ',' + yAt(p.close).toFixed(1); }).join(' ');
    var areaPts = pathPts + ' ' + xAt(pts.length - 1).toFixed(1) + ',' + (padT + innerH).toFixed(1) + ' ' + padL + ',' + (padT + innerH).toFixed(1);

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var v = minP + span * f;
      var y = yAt(v).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.72">' + fmtPrice(v, cur) + '</text>';
    }).join('');

    var stepX = Math.max(1, Math.floor((pts.length - 1) / 5));
    var xTicks = pts.map(function (p, i) {
      if (i !== 0 && i !== pts.length - 1 && i % stepX !== 0) return '';
      return '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.75">' + p.date + '</text>';
    }).join('');

    // Overlays técnicos SMA50 / SMA200 + panel RSI14
    var techSvg = '';
    if (isTech) {
      function buildOverlay(arr, color) {
        var seg = [];
        for (var i = 0; i < arr.length; i++) {
          if (arr[i] != null) seg.push(xAt(i).toFixed(1) + ',' + yAt(arr[i]).toFixed(1));
        }
        return seg.length >= 2 ? '<polyline fill="none" stroke="' + color + '" stroke-width="1.6" stroke-dasharray="5 3" points="' + seg.join(' ') + '"/>' : '';
      }
      techSvg += buildOverlay(sma50, '#F59E0B') + buildOverlay(sma200, '#6366F1');
      // Leyenda técnica
      techSvg += '<text x="' + (padL + 6) + '" y="' + (padT + 12) + '" font-size="10" font-weight="700" fill="#F59E0B">--- SMA 50</text>' +
        '<text x="' + (padL + 74) + '" y="' + (padT + 12) + '" font-size="10" font-weight="700" fill="#6366F1">--- SMA 200</text>';

      // Panel RSI (14)
      var rsiTop = padT + innerH + 18;
      var rsiH = 70;
      var yRsi = function (val) { return rsiTop + rsiH - (val / 100) * rsiH; };
      var rsiPts = [];
      for (var r = 0; r < rsi14.length; r++) {
        if (rsi14[r] != null) rsiPts.push(xAt(r).toFixed(1) + ',' + yRsi(rsi14[r]).toFixed(1));
      }
      var lastRsi = null;
      for (var k = rsi14.length - 1; k >= 0; k--) { if (rsi14[k] != null) { lastRsi = rsi14[k]; break; } }
      techSvg +=
        '<rect x="' + padL + '" y="' + rsiTop + '" width="' + innerW + '" height="' + rsiH + '" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.12"/>' +
        '<line x1="' + padL + '" y1="' + yRsi(70).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yRsi(70).toFixed(1) + '" stroke="#EF4444" stroke-opacity="0.45" stroke-dasharray="4 4"/>' +
        '<line x1="' + padL + '" y1="' + yRsi(30).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yRsi(30).toFixed(1) + '" stroke="#10B981" stroke-opacity="0.45" stroke-dasharray="4 4"/>' +
        '<text x="' + (padL - 8) + '" y="' + (yRsi(70) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#EF4444">70</text>' +
        '<text x="' + (padL - 8) + '" y="' + (yRsi(30) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#10B981">30</text>' +
        '<text x="' + (padL + 6) + '" y="' + (rsiTop + 12) + '" font-size="10" font-weight="700" fill="currentColor" opacity="0.8">RSI (14): ' + (lastRsi != null ? lastRsi.toFixed(1) : 'N/D') + '</text>' +
        (rsiPts.length >= 2 ? '<polyline fill="none" stroke="#3B82F6" stroke-width="1.8" points="' + rsiPts.join(' ') + '"/>' : '');
    }

    // Banda de medición de tramo si existe
    var measureSvg = '';
    if (state.measure && state.measure.i0 !== state.measure.i1) {
      var aIdx = Math.min(state.measure.i0, state.measure.i1);
      var bIdx = Math.max(state.measure.i0, state.measure.i1);
      var x0 = xAt(aIdx), x1 = xAt(bIdx);
      measureSvg = '<rect x="' + x0.toFixed(1) + '" y="' + padT + '" width="' + Math.max(2, x1 - x0).toFixed(1) + '" height="' + innerH + '" fill="#3B82F6" fill-opacity="0.16" stroke="#3B82F6" stroke-width="1"/>';

      var p0 = pts[aIdx], p1 = pts[bIdx];
      var pct = ((p1.close - p0.close) / p0.close) * 100;
      var years = Math.max(1 / 365, (p1.t - p0.t) / (365.25 * 86400000));
      var cagr = years >= 0.25 ? ((Math.pow(p1.close / p0.close, 1 / years) - 1) * 100) : null;
      var peak = p0.close, maxDd = 0;
      for (var m = aIdx; m <= bIdx; m++) {
        if (pts[m].close > peak) peak = pts[m].close;
        var dd = ((pts[m].close - peak) / peak) * 100;
        if (dd < maxDd) maxDd = dd;
      }
      if (mOut) {
        mOut.style.display = 'flex';
        mOut.innerHTML =
          '<span><strong>Tramo:</strong> ' + p0.date + ' → ' + p1.date + '</span>' +
          '<span><strong>Precio:</strong> ' + fmtPrice(p0.close, cur) + ' → ' + fmtPrice(p1.close, cur) + '</span>' +
          '<span style="color:' + (pct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '"><strong>Variación:</strong> ' + (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%</span>' +
          (cagr != null ? '<span><strong>CAGR:</strong> ' + (cagr >= 0 ? '+' : '') + cagr.toFixed(1) + '%/año</span>' : '') +
          '<span><strong>Caída máx.:</strong> ' + maxDd.toFixed(1) + '%</span>';
      }
      if (clrBtn) clrBtn.style.display = 'inline-flex';
    } else {
      if (mOut) mOut.style.display = 'none';
      if (clrBtn) clrBtn.style.display = 'none';
    }

    host.innerHTML =
      '<svg id="price-svg-el" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfica interactiva de precio de ' + esc(state.ticker) + '">' +
        '<defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + lineColor + '" stop-opacity="0.22"/>' +
          '<stop offset="100%" stop-color="' + lineColor + '" stop-opacity="0.01"/>' +
        '</linearGradient></defs>' +
        grid +
        '<polygon points="' + areaPts + '" fill="url(#areaGrad)"/>' +
        '<polyline fill="none" stroke="' + lineColor + '" stroke-width="2.4" points="' + pathPts + '"/>' +
        measureSvg + techSvg + xTicks +
      '</svg>';

    // Interacción drag-to-measure estilo Companio
    var svgEl = host.querySelector('#price-svg-el');
    if (svgEl) {
      var dragging = false;
      function idxFromEvent(ev) {
        var rect = svgEl.getBoundingClientRect();
        var svgX = ((ev.clientX - rect.left) / rect.width) * W;
        var norm = Math.max(0, Math.min(1, (svgX - padL) / innerW));
        return Math.round(norm * (pts.length - 1));
      }
      svgEl.addEventListener('pointerdown', function (ev) {
        dragging = true;
        var i = idxFromEvent(ev);
        state.measure = { i0: i, i1: i };
      });
      svgEl.addEventListener('pointermove', function (ev) {
        if (!dragging || !state.measure) return;
        state.measure.i1 = idxFromEvent(ev);
        paintPriceSVG();
      });
      global.addEventListener('pointerup', function () { dragging = false; }, { once: true });
    }
  }

  /* ==================== TAB 2: FINANZAS INTERACTIVAS (TIKR + SANKEY) ==================== */
  function renderFinanzasTab(host) {
    var d = state.data;
    var cur = d.profile.currency || 'USD';
    var rows = getActiveFinRows();
    var chartRows = getSelectedFinRows(rows);
    var totalCnt = rows.length;
    var selCnt = chartRows.length;
    var isLast4 = totalCnt > 4 && selCnt === 4 && rows.slice(-4).every(function (r) { return !(state.excludedPeriods[state.finFreq] || {})[r.period]; });
    var isLast6 = totalCnt > 6 && selCnt === 6 && rows.slice(-6).every(function (r) { return !(state.excludedPeriods[state.finFreq] || {})[r.period]; });
    var isAll = totalCnt > 0 && selCnt === totalCnt;

    host.innerHTML =
      /* TRÍO DE TARJETAS DE FLUJO DE CAJA TRIMESTRAL (OCF | CAPEX | FCF) */
      '<div id="term-cf-trio" style="margin-bottom:18px"></div>' +

      /* CONSTRUCTOR DE GRÁFICAS ESTILO TIKR */
      '<div class="tikr-builder-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Gráfica interactiva · clic en filas (métricas) y columnas (reportes)</span>' +
            '<h3 style="margin:4px 0 0">' + esc(d.profile.symbol) + ' — ' + esc(d.profile.name) + '</h3>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="tikr-toggle-lbl">' + (state.showLabels ? 'Ocultar etiquetas' : 'Mostrar etiquetas') + '</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="tikr-clear">Borrar gráfico</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="tikr-export-png">Exportar PNG</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="tikr-export-csv">CSV</button>' +
          '</div>' +
        '</div>' +
        '<div class="tikr-series-pills" id="tikr-pills"></div>' +
        '<div id="tikr-chart-kpis" style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.8rem;margin-bottom:8px;color:var(--ink-secondary)"></div>' +
        '<div class="term-svg-host" id="tikr-chart-svg"></div>' +

        /* CONTROLES TIKR: PERIODO, REPORTES EN GRÁFICA Y UNIDADES */
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--border)">' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<span style="font-size:0.78rem;font-weight:700;color:var(--ink-muted)">Periodo:</span>' +
            '<div class="term-tf-group">' +
              '<button type="button" class="term-tf-btn' + (state.finFreq === 'annual' ? ' active' : '') + '" data-ffreq="annual">Anual</button>' +
              '<button type="button" class="term-tf-btn' + (state.finFreq === 'quarterly' ? ' active' : '') + '" data-ffreq="quarterly">Trimestral</button>' +
              '<button type="button" class="term-tf-btn' + (state.finFreq === 'ltm' ? ' active' : '') + '" data-ffreq="ltm">Anual + LTM</button>' +
            '</div>' +
          '</div>' +
          (totalCnt > 1 ? (
            '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
              '<span style="font-size:0.78rem;font-weight:700;color:var(--ink-muted)">Reportes (' + selCnt + '/' + totalCnt + '):</span>' +
              '<div class="term-tf-group" role="group" aria-label="Seleccionar cantidad de reportes en gráfica">' +
                (totalCnt > 4 ? '<button type="button" class="term-tf-btn' + (isLast4 ? ' active' : '') + '" data-fkeep="4">Últ. 4</button>' : '') +
                (totalCnt > 6 ? '<button type="button" class="term-tf-btn' + (isLast6 ? ' active' : '') + '" data-fkeep="6">Últ. 6</button>' : '') +
                '<button type="button" class="term-tf-btn' + (isAll ? ' active' : '') + '" data-fkeep="all">Todos</button>' +
              '</div>' +
            '</div>'
          ) : '') +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<span style="font-size:0.78rem;font-weight:700;color:var(--ink-muted)">Unidades (' + esc(cur) + '):</span>' +
            '<div class="term-tf-group">' +
              '<button type="button" class="term-tf-btn' + (state.finUnit === 'K' ? ' active' : '') + '" data-funit="K">K</button>' +
              '<button type="button" class="term-tf-btn' + (state.finUnit === 'MM' ? ' active' : '') + '" data-funit="MM">MM</button>' +
              '<button type="button" class="term-tf-btn' + (state.finUnit === 'B' ? ' active' : '') + '" data-funit="B">B</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* SUB-PESTAÑAS FINANCIERAS (TIKR + SANKEY/SEGMENTOS COMPANIO) */
      '<div class="tabs" role="tablist">' +
        '<button type="button" class="tab-btn' + (state.finSubTab === 'is' ? ' active' : '') + '" data-fsub="is">Cuenta de Resultados</button>' +
        '<button type="button" class="tab-btn' + (state.finSubTab === 'bs' ? ' active' : '') + '" data-fsub="bs">Balance General</button>' +
        '<button type="button" class="tab-btn' + (state.finSubTab === 'cf' ? ' active' : '') + '" data-fsub="cf">Flujo de Efectivo</button>' +
        '<button type="button" class="tab-btn' + (state.finSubTab === 'ratios' ? ' active' : '') + '" data-fsub="ratios">Ratios Históricos</button>' +
        '<button type="button" class="tab-btn' + (state.finSubTab === 'sankey' ? ' active' : '') + '" data-fsub="sankey">Sankey y Segmentos</button>' +
      '</div>' +
      '<div id="fin-sub-body"></div>';

    // Wire controles
    host.querySelectorAll('[data-ffreq]').forEach(function (b) {
      b.addEventListener('click', function () { state.finFreq = b.getAttribute('data-ffreq'); renderFinanzasTab(host); });
    });
    host.querySelectorAll('[data-fkeep]').forEach(function (b) {
      b.addEventListener('click', function () {
        var keep = b.getAttribute('data-fkeep');
        var nextEx = {};
        if (keep !== 'all') {
          var n = parseInt(keep, 10) || 4;
          rows.slice(0, Math.max(0, rows.length - n)).forEach(function (r) { nextEx[r.period] = true; });
        }
        state.excludedPeriods[state.finFreq] = nextEx;
        renderFinanzasTab(host);
      });
    });
    host.querySelectorAll('[data-funit]').forEach(function (b) {
      b.addEventListener('click', function () { state.finUnit = b.getAttribute('data-funit'); renderFinanzasTab(host); });
    });
    host.querySelectorAll('[data-fsub]').forEach(function (b) {
      b.addEventListener('click', function () { state.finSubTab = b.getAttribute('data-fsub'); renderFinanzasTab(host); });
    });
    host.querySelector('#tikr-toggle-lbl').addEventListener('click', function () {
      state.showLabels = !state.showLabels;
      renderFinanzasTab(host);
    });
    host.querySelector('#tikr-clear').addEventListener('click', function () {
      state.plottedSeries = [];
      renderFinanzasTab(host);
    });
    host.querySelector('#tikr-export-png').addEventListener('click', exportTikrPNG);
    host.querySelector('#tikr-export-csv').addEventListener('click', exportTikrCSV);

    if (global.FundamentaCharts) {
      global.FundamentaCharts.renderCashflowTrio(host.querySelector('#term-cf-trio'), d);
    }

    paintTikrChart(chartRows, totalCnt);

    var subBody = host.querySelector('#fin-sub-body');
    if (state.finSubTab === 'sankey') renderSankeyAndSegments(subBody);
    else renderClickableFinTable(subBody, rows, FIN_TABLES[state.finSubTab] || FIN_TABLES.is);
  }

  function paintTikrChart(rows, totalAvailable) {
    var pillsHost = document.getElementById('tikr-pills');
    var kpiHost = document.getElementById('tikr-chart-kpis');
    var svgHost = document.getElementById('tikr-chart-svg');
    if (!pillsHost || !svgHost) return;

    if (!state.plottedSeries.length) {
      pillsHost.innerHTML = '<span style="font-size:0.82rem;color:var(--ink-muted)">Haz clic en cualquier fila de la tabla inferior para agregarla a la gráfica.</span>';
      kpiHost.innerHTML = '';
      svgHost.innerHTML = '<div style="padding:26px;text-align:center;color:var(--ink-muted);font-size:0.86rem;border:1px dashed var(--border);border-radius:10px">Gráfica vacía · Selecciona de 1 a 6 métricas abajo para compararlas.</div>';
      return;
    }

    pillsHost.innerHTML = state.plottedSeries.map(function (s, idx) {
      return '<span class="tikr-pill">' +
        '<span class="tikr-dot" style="background:' + s.color + '"></span>' +
        '<span>' + esc(s.label) + '</span>' +
        '<button type="button" data-stype="' + idx + '" title="Cambiar Barras / Línea" aria-label="Cambiar tipo de serie" style="display:inline-flex;align-items:center">' +
          (s.type === 'bar'
            ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>'
            : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>') +
        '</button>' +
        '<button type="button" data-sdel="' + idx + '" aria-label="Quitar ' + esc(s.label) + '">✕</button>' +
      '</span>';
    }).join('');

    pillsHost.querySelectorAll('[data-stype]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-stype'));
        state.plottedSeries[i].type = state.plottedSeries[i].type === 'bar' ? 'line' : 'bar';
        paintTikrChart(rows);
      });
    });
    pillsHost.querySelectorAll('[data-sdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-sdel'));
        state.plottedSeries.splice(i, 1);
        renderFinanzasTab(document.getElementById('term-tab-body'));
      });
    });

    if (!rows.length) {
      kpiHost.innerHTML = '';
      svgHost.innerHTML = totalAvailable > 0
        ? '<div style="padding:24px;text-align:center;color:var(--ink-muted);font-size:0.86rem;border:1px dashed var(--border);border-radius:10px">' +
            '<div>Ningún reporte seleccionado · Marca al menos una fecha con <strong>✓</strong> en la cabecera de la tabla.</div>' +
            '<div style="margin-top:10px"><button type="button" class="btn btn-secondary btn-sm" id="tikr-restore-all-btn">Restaurar todos los reportes</button></div>' +
          '</div>'
        : '<p style="font-size:0.86rem;color:var(--ink-muted)">No hay periodos financieros disponibles en esta frecuencia.</p>';
      var restAll = svgHost.querySelector('#tikr-restore-all-btn');
      if (restAll) {
        restAll.addEventListener('click', function () {
          state.excludedPeriods[state.finFreq] = {};
          renderFinanzasTab(document.getElementById('term-tab-body'));
        });
      }
      return;
    }

    var div = state.finUnit === 'B' ? 1e9 : (state.finUnit === 'K' ? 1e3 : 1e6);
    var cur = state.data.profile.currency || 'USD';

    // KPIs de la serie principal
    var s0 = state.plottedSeries[0];
    var s0Vals = rows.map(function (r) { return r[s0.key]; }).filter(function (v) { return v != null && isFinite(v); });
    if (s0Vals.length >= 2) {
      var first = s0Vals[0], last = s0Vals[s0Vals.length - 1], prev = s0Vals[s0Vals.length - 2];
      var yoy = prev !== 0 ? ((last - prev) / Math.abs(prev)) * 100 : null;
      var tot = first !== 0 ? ((last - first) / Math.abs(first)) * 100 : null;
      kpiHost.innerHTML =
        '<span><strong>' + esc(s0.label) + ':</strong></span>' +
        (yoy != null ? '<span>Último cambio: <strong style="color:' + (yoy >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (yoy >= 0 ? '+' : '') + yoy.toFixed(1) + '%</strong></span>' : '') +
        (tot != null ? '<span>Cambio total en rango: <strong>' + (tot >= 0 ? '+' : '') + tot.toFixed(1) + '%</strong></span>' : '');
    } else {
      kpiHost.innerHTML = '';
    }

    // Construir SVG multi-serie (barras agrupadas + líneas)
    var W = 820, H = 290, padL = 72, padR = 20, padT = 28, padB = 34;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;

    var allScaled = [0];
    var isOnlyPct = state.plottedSeries.every(function (s) { return s.isPct; });
    state.plottedSeries.forEach(function (s) {
      rows.forEach(function (r) {
        var v = r[s.key];
        if (v != null && isFinite(v)) {
          allScaled.push((s.isPct || s.isPerShare) ? v : (v / div));
        }
      });
    });

    var maxV = Math.max.apply(null, allScaled);
    var minV = Math.min.apply(null, allScaled);
    if (maxV === minV) { maxV += 10; minV -= 10; }
    var padSpan = (maxV - minV) * 0.12;
    maxV += padSpan;
    if (minV < 0) minV -= padSpan;
    var span = maxV - minV || 1;

    function yAt(v) { return padT + innerH - ((v - minV) / span) * innerH; }
    var zeroY = yAt(0);

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var val = minV + span * f;
      var y = yAt(val).toFixed(1);
      var lbl = isOnlyPct ? (val.toFixed(0) + '%') : (val.toLocaleString('en-US', { maximumFractionDigits: 1 }) + (state.plottedSeries[0].isPerShare ? '' : state.finUnit));
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.72">' + lbl + '</text>';
    }).join('');

    var groupW = innerW / rows.length;
    var barSeries = state.plottedSeries.filter(function (s) { return s.type === 'bar'; });
    var barW = barSeries.length ? Math.min(34, (groupW * 0.76) / barSeries.length) : 0;

    var barsSvg = '';
    var xLabels = '';
    rows.forEach(function (r, ri) {
      var cx = padL + ri * groupW + groupW / 2;
      xLabels += '<text x="' + cx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.82">' + esc(r.period === 'LTM' ? 'LTM' : r.period.slice(0, 7)) + '</text>';

      var totalBarsW = barSeries.length * barW + Math.max(0, barSeries.length - 1) * 3;
      var startX = cx - totalBarsW / 2;
      barSeries.forEach(function (s, bi) {
        var raw = r[s.key];
        if (raw == null || !isFinite(raw)) return;
        var val = (s.isPct || s.isPerShare) ? raw : (raw / div);
        var bx = startX + bi * (barW + 3);
        var by = val >= 0 ? yAt(val) : zeroY;
        var bh = Math.max(2, Math.abs(yAt(val) - zeroY));
        barsSvg += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + s.color + '" opacity="0.92"/>';
        if (state.showLabels && barSeries.length <= 4 && barW >= 20) {
          var txt = (s.isPct ? val.toFixed(1) + '%' : val.toLocaleString('en-US', { maximumFractionDigits: Math.abs(val) >= 100 ? 0 : 1 }));
          var ly = val >= 0 ? (by - 4) : (by + bh + 11);
          barsSvg += '<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" opacity="0.88">' + txt + '</text>';
        }
      });
    });

    // Series en línea
    var linesSvg = '';
    state.plottedSeries.filter(function (s) { return s.type === 'line'; }).forEach(function (s) {
      var pts = [];
      rows.forEach(function (r, ri) {
        var raw = r[s.key];
        if (raw == null || !isFinite(raw)) return;
        var val = (s.isPct || s.isPerShare) ? raw : (raw / div);
        var cx = padL + ri * groupW + groupW / 2;
        var cy = yAt(val);
        pts.push({ x: cx, y: cy, val: val });
      });
      if (pts.length >= 2) {
        linesSvg += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.6" points="' + pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ') + '"/>';
      }
      pts.forEach(function (p) {
        linesSvg += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4" fill="' + s.color + '" stroke="#FFFDF8" stroke-width="1.5"/>';
        if (state.showLabels) {
          var txt = s.isPct ? p.val.toFixed(1) + '%' : p.val.toLocaleString('en-US', { maximumFractionDigits: 1 });
          linesSvg += '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 8).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" fill="' + s.color + '">' + txt + '</text>';
        }
      });
    });

    svgHost.innerHTML =
      '<svg id="tikr-export-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfica financiera interactiva de ' + esc(state.ticker) + '">' +
        grid +
        '<line x1="' + padL + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + zeroY.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.35"/>' +
        barsSvg + linesSvg + xLabels +
        '<text x="' + (W - padR) + '" y="14" text-anchor="end" font-size="9" fill="currentColor" opacity="0.55">Fundamenta · ' + esc(cur) + ' (' + esc(state.finUnit) + ')</text>' +
      '</svg>';
  }

  function renderClickableFinTable(host, rows, schema) {
    if (!rows.length) {
      host.innerHTML = '<div class="card"><p style="margin:0">No hay estados financieros disponibles para esta frecuencia en las fuentes gratuitas actuales.</p></div>';
      return;
    }
    var plottedKeys = {};
    state.plottedSeries.forEach(function (s) { plottedKeys[s.key] = s.color; });
    var exMap = state.excludedPeriods[state.finFreq] || {};

    host.innerHTML =
      '<div class="table-wrap"><table class="tikr-table"><thead><tr><th>Métrica (clic para graficar)</th>' +
        rows.map(function (r) {
          var colOn = !exMap[r.period];
          var lbl = r.period === 'LTM' ? 'LTM' : r.period;
          return '<th style="text-align:right">' +
            '<button type="button" class="tikr-col-btn' + (colOn ? ' is-on' : '') + '" data-fperiod="' + esc(r.period) + '" aria-pressed="' + (colOn ? 'true' : 'false') + '" aria-label="' + (colOn ? 'Excluir reporte ' + esc(lbl) + ' de la gráfica' : 'Incluir reporte ' + esc(lbl) + ' en la gráfica') + '" title="' + (colOn ? 'Quitar ' + esc(lbl) + ' de la gráfica' : 'Incluir ' + esc(lbl) + ' en la gráfica') + '">' +
              '<span class="tikr-check" aria-hidden="true">' + (colOn ? '✓' : '') + '</span>' +
              '<span>' + esc(lbl) + '</span>' +
            '</button>' +
          '</th>';
        }).join('') +
      '</tr></thead><tbody>' +
        schema.map(function (meta) {
          var isOn = Boolean(plottedKeys[meta.key]);
          var cells = rows.map(function (r) {
            var v = r[meta.key];
            var negCls = (v != null && v < 0) ? ' td-neg' : '';
            var offCls = exMap[r.period] ? ' is-col-off' : '';
            return '<td class="td-num' + negCls + offCls + '">' + esc(fmtFinCell(v, meta, state.finUnit)) + '</td>';
          }).join('');
          return '<tr data-fkey="' + esc(meta.key) + '" class="' + (isOn ? 'is-plotted ' : '') + (meta.isSubtotal ? 'is-subtotal' : '') + '">' +
            '<td><span class="tikr-check">' + (isOn ? '✓' : '') + '</span>' + esc(meta.label) + '</td>' +
            cells +
          '</tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<p style="font-size:0.78rem;color:var(--ink-muted);margin:8px 0 0">Consejo: haz clic en el cuadro <strong>✓</strong> junto a cada fecha en la cabecera para incluir o excluir ese reporte de la gráfica. EE. UU. reporta en US-GAAP y la BMV en IFRS.</p>';

    host.querySelectorAll('[data-fperiod]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var per = btn.getAttribute('data-fperiod');
        if (!state.excludedPeriods[state.finFreq]) state.excludedPeriods[state.finFreq] = {};
        if (state.excludedPeriods[state.finFreq][per]) delete state.excludedPeriods[state.finFreq][per];
        else state.excludedPeriods[state.finFreq][per] = true;
        renderFinanzasTab(document.getElementById('term-tab-body'));
      });
    });

    host.querySelectorAll('tr[data-fkey]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var key = tr.getAttribute('data-fkey');
        var meta = schema.find(function (m) { return m.key === key; });
        var exists = state.plottedSeries.findIndex(function (s) { return s.key === key; });
        if (exists >= 0) {
          state.plottedSeries.splice(exists, 1);
        } else {
          if (state.plottedSeries.length >= 6) state.plottedSeries.shift();
          var usedColors = state.plottedSeries.map(function (s) { return s.color; });
          var freeColor = SERIES_COLORS.find(function (c) { return usedColors.indexOf(c) < 0; }) || SERIES_COLORS[0];
          state.plottedSeries.push({
            key: key,
            label: meta ? meta.label : key,
            type: (meta && meta.isPct) ? 'line' : 'bar',
            isPct: Boolean(meta && meta.isPct),
            isPerShare: Boolean(meta && meta.isPerShare),
            color: freeColor
          });
        }
        renderFinanzasTab(document.getElementById('term-tab-body'));
      });
    });
  }

  /* ---------------- SANKEY INTERACTIVO + SEGMENTOS (COMPANIO) ---------------- */
  function renderSankeyAndSegments(host) {
    var d = state.data;
    var cur = d.profile.currency || 'USD';
    var sankeyList = d.sankey || [];
    var idx = Math.max(0, Math.min(state.sankeyYearIdx, sankeyList.length - 1));
    var sk = sankeyList[idx] || null;

    var sankeyHtml = '';
    if (sk) {
      var rev = sk.revenue;
      var fmtNode = function (val) {
        if (val == null) return 'N/D';
        if (state.sankeyMode === 'pct') return ((val / rev) * 100).toFixed(1) + '%';
        return fmtCompact(val, cur);
      };
      var hTotal = 180;
      var hGross = sk.grossProfit != null ? Math.max(24, Math.min(hTotal - 16, (Math.max(0, sk.grossProfit) / rev) * hTotal)) : hTotal * 0.5;
      var hCost = Math.max(16, hTotal - hGross);
      var hEbit = sk.operatingIncome != null ? Math.max(18, Math.min(hGross - 10, (Math.max(0, sk.operatingIncome) / rev) * hTotal)) : hGross * 0.5;
      var hOpex = Math.max(14, hGross - hEbit);
      var hNet = sk.netIncome != null ? Math.max(16, Math.min(hEbit, (Math.max(0, sk.netIncome) / rev) * hTotal)) : hEbit * 0.7;

      sankeyHtml =
        '<div class="card" style="margin-bottom:16px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">' +
            '<div>' +
              '<span class="concept-tag" style="margin:0">Flujo de resultados</span>' +
              '<h3 style="margin:4px 0 0">Diagrama Sankey: ¿En qué se convierte cada peso/dólar vendido?</h3>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<div class="term-tf-group">' +
                sankeyList.map(function (s, i) {
                  return '<button type="button" class="term-tf-btn' + (i === idx ? ' active' : '') + '" data-skyr="' + i + '">' + esc(s.period.slice(0, 4)) + '</button>';
                }).join('') +
              '</div>' +
              '<div class="term-tf-group">' +
                '<button type="button" class="term-tf-btn' + (state.sankeyMode === 'usd' ? ' active' : '') + '" data-skm="usd">Montos</button>' +
                '<button type="button" class="term-tf-btn' + (state.sankeyMode === 'pct' ? ' active' : '') + '" data-skm="pct">En %</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="term-svg-host">' +
            '<svg viewBox="0 0 820 260" role="img" aria-label="Diagrama Sankey de resultados">' +
              /* Flujos suaves */
              '<path d="M 150,30 C 230,30 230,30 310,30 L 310,' + (30 + hGross).toFixed(1) + ' C 230,' + (30 + hGross).toFixed(1) + ' 230,' + (30 + hGross).toFixed(1) + ' 150,' + (30 + hGross).toFixed(1) + ' Z" fill="#10B981" fill-opacity="0.22"/>' +
              '<path d="M 150,' + (30 + hGross).toFixed(1) + ' C 230,' + (30 + hGross).toFixed(1) + ' 230,' + (44 + hGross).toFixed(1) + ' 310,' + (44 + hGross).toFixed(1) + ' L 310,' + (44 + hGross + hCost).toFixed(1) + ' C 230,' + (44 + hGross + hCost).toFixed(1) + ' 230,' + (30 + hTotal).toFixed(1) + ' 150,' + (30 + hTotal).toFixed(1) + ' Z" fill="#EF4444" fill-opacity="0.20"/>' +
              '<path d="M 430,30 C 495,30 495,30 555,30 L 555,' + (30 + hEbit).toFixed(1) + ' C 495,' + (30 + hEbit).toFixed(1) + ' 495,' + (30 + hEbit).toFixed(1) + ' 430,' + (30 + hEbit).toFixed(1) + ' Z" fill="#3B82F6" fill-opacity="0.24"/>' +
              '<path d="M 430,' + (30 + hEbit).toFixed(1) + ' C 495,' + (30 + hEbit).toFixed(1) + ' 495,' + (44 + hEbit).toFixed(1) + ' 555,' + (44 + hEbit).toFixed(1) + ' L 555,' + (44 + hEbit + hOpex).toFixed(1) + ' C 495,' + (44 + hEbit + hOpex).toFixed(1) + ' 495,' + (30 + hGross).toFixed(1) + ' 430,' + (30 + hGross).toFixed(1) + ' Z" fill="#F59E0B" fill-opacity="0.22"/>' +
              '<path d="M 655,30 C 685,30 685,30 705,30 L 705,' + (30 + hNet).toFixed(1) + ' C 685,' + (30 + hNet).toFixed(1) + ' 685,' + (30 + hNet).toFixed(1) + ' 655,' + (30 + hNet).toFixed(1) + ' Z" fill="#059669" fill-opacity="0.28"/>' +
              /* Nodos */
              '<rect x="20" y="30" width="130" height="' + hTotal + '" rx="8" fill="#172A3A"/>' +
              '<text x="85" y="108" text-anchor="middle" fill="#FFFDF8" font-size="11" font-weight="700">INGRESOS</text>' +
              '<text x="85" y="128" text-anchor="middle" fill="#E5C185" font-size="13" font-weight="800">' + esc(fmtNode(sk.revenue)) + '</text>' +

              '<rect x="310" y="30" width="120" height="' + hGross.toFixed(1) + '" rx="8" fill="#0B6B41"/>' +
              '<text x="370" y="' + (30 + hGross / 2 - 4).toFixed(1) + '" text-anchor="middle" fill="#FFFDF8" font-size="10" font-weight="700">UTILIDAD BRUTA</text>' +
              '<text x="370" y="' + (30 + hGross / 2 + 12).toFixed(1) + '" text-anchor="middle" fill="#D7F7E7" font-size="11" font-weight="800">' + esc(fmtNode(sk.grossProfit)) + '</text>' +

              '<rect x="310" y="' + (44 + hGross).toFixed(1) + '" width="120" height="' + hCost.toFixed(1) + '" rx="8" fill="#B91C1C"/>' +
              '<text x="370" y="' + (44 + hGross + hCost / 2 + 4).toFixed(1) + '" text-anchor="middle" fill="#FFFDF8" font-size="10" font-weight="700">COSTO: ' + esc(fmtNode(sk.costOfRevenue)) + '</text>' +

              '<rect x="555" y="30" width="100" height="' + hEbit.toFixed(1) + '" rx="8" fill="#1D4ED8"/>' +
              '<text x="605" y="' + (30 + hEbit / 2 + 3).toFixed(1) + '" text-anchor="middle" fill="#FFFDF8" font-size="10" font-weight="700">EBIT ' + esc(fmtNode(sk.operatingIncome)) + '</text>' +

              '<rect x="555" y="' + (44 + hEbit).toFixed(1) + '" width="100" height="' + hOpex.toFixed(1) + '" rx="8" fill="#B45309"/>' +
              '<text x="605" y="' + (44 + hEbit + hOpex / 2 + 4).toFixed(1) + '" text-anchor="middle" fill="#FFFDF8" font-size="9" font-weight="700">OPEX ' + esc(fmtNode(sk.operatingExpenses)) + '</text>' +

              '<rect x="705" y="30" width="98" height="' + hNet.toFixed(1) + '" rx="8" fill="' + ((sk.netIncome || 0) >= 0 ? '#047857' : '#991B1B') + '"/>' +
              '<text x="754" y="' + (30 + hNet / 2 + 3).toFixed(1) + '" text-anchor="middle" fill="#FFFDF8" font-size="10" font-weight="800">NETA ' + esc(fmtNode(sk.netIncome)) + '</text>' +
            '</svg>' +
          '</div>' +
          '<div class="grid grid-3" style="margin-top:10px;gap:10px">' +
            statBox('Margen Bruto', sk.grossMargin != null ? sk.grossMargin.toFixed(1) + '%' : 'N/D') +
            statBox('Margen Operativo (EBIT)', sk.ebitMargin != null ? sk.ebitMargin.toFixed(1) + '%' : 'N/D') +
            statBox('Margen Neto', sk.netMargin != null ? sk.netMargin.toFixed(1) + '%' : 'N/D') +
          '</div>' +
        '</div>';
    } else {
      sankeyHtml = '<div class="card" style="margin-bottom:16px"><p style="margin:0">No hay suficientes datos anuales de ingresos para construir el diagrama Sankey.</p></div>';
    }

    // Segmentos por producto y geografía (FMP Free)
    function renderSegBlock(title, list) {
      if (!list || !list.length) {
        var needsKey = !(d.keysStatus && d.keysStatus.fmp);
        return '<div class="card">' +
          '<h4 style="margin-top:0">' + esc(title) + '</h4>' +
          '<span class="sig sig-neutral"><span class="sig-dot sig-dot-neutral"></span> Sin desglose disponible</span>' +
          '<p style="font-size:0.84rem;color:var(--ink-secondary);margin:8px 0 0">' +
            (needsKey
              ? 'Agrega tu clave gratuita <code>FMP_API_KEY</code> en las variables de entorno de Netlify (o <code>.env</code> local) para desbloquear el desglose oficial por productos y regiones de emisoras compatibles.'
              : 'Esta emisora no reporta este desglose en la API gratuita de FMP. Fundamenta nunca inventa cifras de segmentos.') +
          '</p>' +
        '</div>';
      }
      var latest = list[0];
      var total = latest.items.reduce(function (s, it) { return s + it.value; }, 0) || 1;
      var sorted = latest.items.slice().sort(function (a, b) { return b.value - a.value; });
      return '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
          '<h4 style="margin:0">' + esc(title) + '</h4>' +
          '<span class="snapshot-tag">Corte: ' + esc(latest.period) + '</span>' +
        '</div>' +
        sorted.map(function (it) {
          var pct = (it.value / total) * 100;
          return '<div class="seg-bar-row">' +
            '<div style="display:flex;justify-content:space-between;font-size:0.84rem"><strong>' + esc(it.name) + '</strong><span class="num">' + fmtCompact(it.value, cur) + ' (' + pct.toFixed(1) + '%)</span></div>' +
            '<div class="seg-bar-bg"><div class="seg-bar-fill" style="width:' + Math.min(100, pct).toFixed(1) + '%"></div></div>' +
          '</div>';
        }).join('') +
      '</div>';
    }

    host.innerHTML =
      sankeyHtml +
      '<div class="grid grid-2">' +
        renderSegBlock('Ingresos por Producto / Línea de Negocio', d.segments && d.segments.product) +
        renderSegBlock('Ingresos por Región Geográfica', d.segments && d.segments.geographic) +
      '</div>';

    host.querySelectorAll('[data-skyr]').forEach(function (b) {
      b.addEventListener('click', function () { state.sankeyYearIdx = Number(b.getAttribute('data-skyr')); renderSankeyAndSegments(host); });
    });
    host.querySelectorAll('[data-skm]').forEach(function (b) {
      b.addEventListener('click', function () { state.sankeyMode = b.getAttribute('data-skm'); renderSankeyAndSegments(host); });
    });
  }

  function exportTikrPNG() {
    var svg = document.getElementById('tikr-export-svg');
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
      ctx.drawImage(img, 40, 60, 1120, 560);
      URL.revokeObjectURL(url);
      var a = document.createElement('a');
      a.download = 'Fundamenta_' + state.ticker + '_finanzas.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  function exportTikrCSV() {
    var rows = getActiveFinRows();
    if (!rows.length || !state.plottedSeries.length) return;
    var header = ['Metrica'].concat(rows.map(function (r) { return r.period; })).join(',');
    var lines = state.plottedSeries.map(function (s) {
      return ['"' + s.label.replace(/"/g, '""') + '"'].concat(rows.map(function (r) { return r[s.key] != null ? r[s.key] : ''; })).join(',');
    });
    var csv = [header].concat(lines).join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Fundamenta_' + state.ticker + '_finanzas.csv';
    a.click();
  }

  /* ==================== TAB 3: COMPETIDORES (BARRAS VS. SIMILARES + TABLA + DISPERSIÓN + MODAL HASTA 7) ==================== */
  var RIVAL_METRICS = [
    { key: 'peTrailing', label: 'Precio-beneficio (P/E)', fmt: function (v) { return v.toFixed(1) + 'x'; } },
    { key: 'peForward', label: 'Forward P/E', fmt: function (v) { return v.toFixed(1) + 'x'; } },
    { key: 'evToEbitda', label: 'EV / EBITDA', fmt: function (v) { return v.toFixed(1) + 'x'; } },
    { key: 'priceToSales', label: 'Precio / Ventas (P/S)', fmt: function (v) { return v.toFixed(1) + 'x'; } },
    { key: 'pFcf', label: 'Precio / FCF (P/FCF)', fmt: function (v) { return v.toFixed(1) + 'x'; } },
    { key: 'roic', label: 'ROIC / Retorno (%)', allowNeg: true, fmt: function (v) { return v.toFixed(1) + '%'; } }
  ];

  function renderRivalesTab(host) {
    var d = state.data;
    var flat = (d.metrics50 && d.metrics50.flat) || {};
    var peers = state.customPeers != null ? state.customPeers : (d.peers || []);
    var selfRow = {
      symbol: d.profile.symbol,
      name: d.profile.name,
      sector: d.profile.sector,
      industry: d.profile.industry,
      currency: d.profile.currency,
      price: d.quote.price,
      marketCap: d.quote.marketCap,
      peTrailing: flat.peTtm != null ? flat.peTtm : d.metrics.peTrailing,
      peForward: flat.peFwd != null ? flat.peFwd : d.metrics.peForward,
      evToEbitda: flat.evEbitda != null ? flat.evEbitda : d.quote.evToEbitda,
      priceToSales: flat.ps != null ? flat.ps : null,
      pFcf: flat.pfcf != null ? flat.pfcf : null,
      roic: flat.roic != null ? flat.roic : d.metrics.roa,
      grossMargin: flat.grossMargin != null ? flat.grossMargin : d.metrics.grossMargin,
      ebitMargin: flat.opMargin != null ? flat.opMargin : d.metrics.ebitMargin,
      roe: flat.roe != null ? flat.roe : d.metrics.roe,
      revGrowth: flat.revYoY != null ? flat.revYoY : d.metrics.revYoY,
      isSelf: true
    };
    var all = [selfRow].concat(peers);
    var activeM = RIVAL_METRICS.find(function (m) { return m.key === state.rivalMetric; }) || RIVAL_METRICS[0];

    host.innerHTML =
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Comparativa competitiva · hasta 7 rivales</span>' +
            '<h3 style="margin:4px 0 0">' + esc(activeM.label) + ' de ' + esc(d.profile.symbol) + ' vs. Similares</h3>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="rival-edit-btn" style="display:inline-flex;align-items:center;gap:6px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><span>Editar similares (' + peers.length + '/7)</span></button>' +
            (state.rivalView === 'bar' ? (
              '<select id="rival-metric-sel" class="input" style="width:auto;padding:6px 10px" aria-label="Seleccionar métrica de comparación">' +
                RIVAL_METRICS.map(function (m) {
                  return '<option value="' + m.key + '"' + (m.key === state.rivalMetric ? ' selected' : '') + '>' + esc(m.label) + '</option>';
                }).join('') +
              '</select>'
            ) : '') +
            '<div class="term-tf-group">' +
              '<button type="button" class="term-tf-btn' + (state.rivalView === 'bar' ? ' active' : '') + '" data-rview="bar">Gráfica de barras</button>' +
              '<button type="button" class="term-tf-btn' + (state.rivalView === 'table' ? ' active' : '') + '" data-rview="table">Tabla</button>' +
              '<button type="button" class="term-tf-btn' + (state.rivalView === 'scatter' ? ' active' : '') + '" data-rview="scatter">Dispersión</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="rival-view-body"></div>' +
      '</div>';

    var vBody = host.querySelector('#rival-view-body');
    if (!peers.length) {
      vBody.innerHTML = '<div style="padding:18px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);font-size:0.86rem">Sin rivales cargados todavía. Pulsa <strong>«Editar empresas similares»</strong> para elegir hasta 7 competidores del directorio (+10,450 emisoras).</div>';
    } else if (state.rivalView === 'bar') {
      if (global.FundamentaCharts) {
        global.FundamentaCharts.renderPeersBarChart(vBody, selfRow, peers, activeM);
      }
    } else if (state.rivalView === 'table') {
      vBody.innerHTML =
        '<div style="display:flex;justify-content:flex-end;margin-bottom:10px">' +
          '<a class="btn btn-primary btn-sm" href="comparador.html?tickers=' + encodeURIComponent(all.map(function (x) { return x.symbol; }).slice(0, 5).join(',')) + '">Abrir en Comparador completo →</a>' +
        '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>Empresa</th><th>Market Cap</th><th>P/E</th><th>Fwd P/E</th><th>EV/EBITDA</th><th>Margen EBIT</th><th>ROE</th><th>Crec. Ing.</th></tr></thead><tbody>' +
          all.map(function (r) {
            return '<tr style="' + (r.isSelf ? 'background:var(--brand-soft);font-weight:700' : '') + '">' +
              '<td>' + (r.isSelf
                ? '<strong>' + esc(r.symbol) + '</strong> · ' + esc(r.name)
                : '<button type="button" class="btn btn-ghost btn-sm" data-open-peer="' + esc(r.symbol) + '" style="padding:3px 8px">' + esc(r.symbol) + ' →</button> <span style="font-size:0.82rem">' + esc(r.name) + '</span>') + '</td>' +
              '<td class="td-num">' + fmtCompact(r.marketCap, r.currency) + '</td>' +
              '<td class="td-num">' + (r.peTrailing != null ? r.peTrailing.toFixed(1) + 'x' : 'N/D') + '</td>' +
              '<td class="td-num">' + (r.peForward != null ? r.peForward.toFixed(1) + 'x' : 'N/D') + '</td>' +
              '<td class="td-num">' + (r.evToEbitda != null ? r.evToEbitda.toFixed(1) + 'x' : 'N/D') + '</td>' +
              '<td class="td-num">' + (r.ebitMargin != null ? r.ebitMargin.toFixed(1) + '%' : 'N/D') + '</td>' +
              '<td class="td-num">' + (r.roe != null ? r.roe.toFixed(1) + '%' : 'N/D') + '</td>' +
              '<td class="td-num">' + (r.revGrowth != null ? ((r.revGrowth >= 0 ? '+' : '') + r.revGrowth.toFixed(1) + '%') : 'N/D') + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>';
    } else {
      paintRivalsScatter(vBody, all);
    }

    host.querySelectorAll('[data-rview]').forEach(function (b) {
      b.addEventListener('click', function () { state.rivalView = b.getAttribute('data-rview'); renderRivalesTab(host); });
    });
    var mSel = host.querySelector('#rival-metric-sel');
    if (mSel) {
      mSel.addEventListener('change', function () { state.rivalMetric = mSel.value; renderRivalesTab(host); });
    }
    var edBtn = host.querySelector('#rival-edit-btn');
    if (edBtn) edBtn.addEventListener('click', function () { openRivalsModal(host, d, peers); });

    host.querySelectorAll('[data-open-peer]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sym = b.getAttribute('data-open-peer');
        var inp = document.getElementById('term-search-input');
        if (inp) inp.value = sym;
        loadTicker(sym);
      });
    });
  }

  function paintRivalsScatter(host, all) {
    var pts = all.filter(function (x) {
      return x.peTrailing != null && isFinite(x.peTrailing) && x.peTrailing > 0 && x.peTrailing < 150 && x.revGrowth != null && isFinite(x.revGrowth);
    });
    if (pts.length < 2) {
      host.innerHTML = '<p style="font-size:0.84rem;color:var(--ink-muted)">Se requieren al menos 2 empresas con P/E positivo y crecimiento de ingresos disponible para el gráfico de dispersión.</p>';
      return;
    }
    var W = 800, H = 310, padL = 62, padR = 30, padT = 26, padB = 40;
    var iW = W - padL - padR, iH = H - padT - padB;
    var xs = pts.map(function (p) { return p.peTrailing; });
    var ys = pts.map(function (p) { return p.revGrowth; });
    var minX = Math.max(0, Math.min.apply(null, xs) * 0.8), maxX = Math.max.apply(null, xs) * 1.15;
    var minY = Math.min.apply(null, ys) - 5, maxY = Math.max.apply(null, ys) + 6;
    var spX = (maxX - minX) || 10, spY = (maxY - minY) || 10;
    var xAt = function (v) { return padL + ((v - minX) / spX) * iW; };
    var yAt = function (v) { return padT + iH - ((v - minY) / spY) * iH; };
    var avgX = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
    var avgY = ys.reduce(function (a, b) { return a + b; }, 0) / ys.length;

    host.innerHTML =
      '<div class="term-svg-host">' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Dispersión crecimiento vs P/E">' +
          '<line x1="' + xAt(avgX).toFixed(1) + '" y1="' + padT + '" x2="' + xAt(avgX).toFixed(1) + '" y2="' + (padT + iH) + '" stroke="currentColor" stroke-opacity="0.25" stroke-dasharray="4 4"/>' +
          '<line x1="' + padL + '" y1="' + yAt(avgY).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yAt(avgY).toFixed(1) + '" stroke="currentColor" stroke-opacity="0.25" stroke-dasharray="4 4"/>' +
          pts.map(function (p) {
            var cx = xAt(p.peTrailing), cy = yAt(p.revGrowth);
            var col = p.isSelf ? '#EAB308' : '#3B82F6';
            return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (p.isSelf ? 12 : 9) + '" fill="' + col + '" fill-opacity="0.82" stroke="#FFFFFF" stroke-width="2"/>' +
              '<text x="' + cx.toFixed(1) + '" y="' + (cy - 14).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">' + esc(p.symbol) + ' (' + p.peTrailing.toFixed(1) + 'x, ' + p.revGrowth.toFixed(1) + '%)</text>';
          }).join('') +
          '<text x="' + (padL + iW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">P/E trailing (x)</text>' +
          '<text x="16" y="' + (padT + iH / 2).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" transform="rotate(-90 16 ' + (padT + iH / 2).toFixed(1) + ')">Crecimiento ingresos YoY (%)</text>' +
        '</svg>' +
      '</div>';
  }

  function openRivalsModal(tabHost, d, currentPeers) {
    var old = document.getElementById('rivals-modal');
    if (old) old.remove();

    var selected = currentPeers.map(function (p) { return p.symbol; }).slice(0, 7);
    var catalog = currentPeers.map(function (p) {
      return { symbol: p.symbol, name: p.name, industry: p.industry || p.sector || d.profile.sector || 'Competidor', desc: 'Competidor sugerido en ' + (p.industry || d.profile.industry || d.profile.sector || 'el mismo sector') + '.', isSuggested: true };
    });

    var modal = document.createElement('div');
    modal.id = 'rivals-modal';
    modal.className = 'modal-backdrop open';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="modal-panel" style="max-width:600px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:4px">' +
          '<h3 style="margin:0">Agregar rivales</h3>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="rv-close" aria-label="Cerrar">✕</button>' +
        '</div>' +
        '<p style="font-size:0.83rem;color:var(--ink-muted);margin:0 0 12px">Elige con quién comparas ' + esc(d.profile.symbol) + '. Hasta 7 empresas a la vez.</p>' +
        '<input id="rv-search" class="input" type="search" placeholder="Buscar por nombre o ticker (+10,450 emisoras)..." autocomplete="off" style="margin-bottom:12px">' +
        '<div id="rv-list" style="display:grid;gap:8px;max-height:330px;overflow-y:auto;padding-right:4px"></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--border)">' +
          '<span id="rv-count" style="font-size:0.82rem;color:var(--ink-muted)"></span>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="rv-reset">↻ Restaurar</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="rv-done">Listo</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    var listHost = modal.querySelector('#rv-list');
    var countEl = modal.querySelector('#rv-count');
    var qInp = modal.querySelector('#rv-search');

    function renderList(items) {
      countEl.textContent = selected.length + ' de 7 rivales';
      if (!items.length) {
        listHost.innerHTML = '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0">Sin coincidencias. Escribe otro nombre o ticker (ej. MSFT, AMD, WALMEX.MX).</p>';
        return;
      }
      listHost.innerHTML = items.map(function (it) {
        var on = selected.indexOf(it.symbol) >= 0;
        var disabled = !on && selected.length >= 7;
        return '<label class="rival-modal-row" style="cursor:' + (disabled ? 'not-allowed' : 'pointer') + ';opacity:' + (disabled ? '0.55' : '1') + '">' +
          '<div style="display:flex;gap:10px;align-items:flex-start;min-width:0">' +
            '<input type="checkbox" data-rv-chk="' + esc(it.symbol) + '"' + (on ? ' checked' : '') + (disabled ? ' disabled' : '') + ' style="margin-top:4px;accent-color:var(--sig-green)">' +
            '<div style="min-width:0">' +
              '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' +
                '<strong>' + esc(it.name) + '</strong>' +
                '<span class="snapshot-tag" style="padding:1px 6px">' + esc(it.symbol) + '</span>' +
                (it.isSuggested ? '<span class="sig sig-green" style="font-size:0.66rem;padding:1px 6px">Rival</span>' : '') +
              '</div>' +
              '<div style="font-size:0.77rem;color:var(--ink-muted);margin-top:2px">' + esc(it.industry || '') + '</div>' +
              (it.desc ? '<div style="font-size:0.78rem;color:var(--ink-secondary);margin-top:3px">' + esc(it.desc) + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<a href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '" style="font-size:0.76rem;white-space:nowrap;flex-shrink:0">Ver ficha</a>' +
        '</label>';
      }).join('');

      listHost.querySelectorAll('[data-rv-chk]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          var sym = chk.getAttribute('data-rv-chk');
          if (chk.checked) {
            if (selected.indexOf(sym) < 0 && selected.length < 7) selected.push(sym);
          } else {
            selected = selected.filter(function (x) { return x !== sym; });
          }
          renderList(items);
        });
      });
    }

    renderList(catalog);

    var qTimer = null;
    qInp.addEventListener('input', function () {
      clearTimeout(qTimer);
      var q = qInp.value.trim();
      if (!q) { renderList(catalog); return; }
      qTimer = setTimeout(function () {
        var req = global.FundamentaData
          ? global.FundamentaData.fetchQueued('/api/search?q=' + encodeURIComponent(q), { cacheKey: 'search:' + q.toLowerCase() })
          : global.fetch('/api/search?q=' + encodeURIComponent(q)).then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); });
        req.then(function (res) {
          var items = ((res.body && res.body.results) || [])
            .filter(function (x) { return x.symbol !== d.profile.symbol; })
            .slice(0, 14)
            .map(function (x) {
              return { symbol: x.symbol, name: x.name, industry: x.market || x.exchange || '', desc: 'Disponible para comparación directa contra ' + d.profile.symbol + '.', isSuggested: false };
            });
          renderList(items);
        }).catch(function () {});
      }, 200);
    });

    modal.querySelector('#rv-close').addEventListener('click', function () { modal.remove(); });
    modal.addEventListener('click', function (ev) { if (ev.target === modal) modal.remove(); });
    modal.querySelector('#rv-reset').addEventListener('click', function () {
      selected = (d.peers || []).map(function (p) { return p.symbol; }).slice(0, 7);
      qInp.value = '';
      renderList(catalog);
    });
    modal.querySelector('#rv-done').addEventListener('click', function () {
      var doneBtn = modal.querySelector('#rv-done');
      doneBtn.disabled = true;
      doneBtn.textContent = 'Cargando…';
      if (!selected.length) {
        state.customPeers = [];
        modal.remove();
        renderRivalesTab(tabHost);
        return;
      }
      // Cargar en grupos de máx 3 usando la cola de concurrencia + caché 15m
      var chunks = [];
      for (var i = 0; i < selected.length; i += 3) chunks.push(selected.slice(i, i + 3));
      Promise.all(chunks.map(function (ch) {
        var url = '/api/peers?symbols=' + encodeURIComponent(ch.join(','));
        return global.FundamentaData
          ? global.FundamentaData.fetchQueued(url, { cacheKey: 'peers:' + ch.join(',') })
          : global.fetch(url).then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); });
      })).then(function (responses) {
        var merged = [];
        responses.forEach(function (r) {
          if (r && r.ok && r.body && Array.isArray(r.body.peers)) merged = merged.concat(r.body.peers);
        });
        state.customPeers = merged;
        modal.remove();
        renderRivalesTab(tabHost);
      }).catch(function () {
        modal.remove();
        renderRivalesTab(tabHost);
      });
    });
  }

  /* ==================== TAB 4: VALUACIÓN (P/E HISTÓRICO + S&P 500 1985 + CONO + DCF + VALOR JUSTO 5A) ==================== */
  function renderValuacionTab(host) {
    var d = state.data;
    host.innerHTML =
      '<div id="val-pe-hist-host"></div>' +
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Referencia histórica de mercado</span>' +
            '<h3 style="margin:4px 0 0">Contexto S&amp;P 500 (PER desde 1985 con recesiones)</h3>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="val-sp500-toggle">' + (state.sp500Open ? 'Ocultar contexto S&P 500 ▴' : 'Ver Contexto S&P 500 (1985–hoy) ▾') + '</button>' +
        '</div>' +
        '<div id="val-sp500-host" style="margin-top:14px"' + (state.sp500Open ? '' : ' hidden') + '></div>' +
      '</div>' +
      '<div id="val-cone-host"></div>' +
      '<div id="val-dcf-host"></div>' +
      '<div id="val-fv5y-host"></div>';

    if (global.FundamentaCharts) {
      global.FundamentaCharts.renderHistoricalPEChart(host.querySelector('#val-pe-hist-host'), d);
      global.FundamentaCharts.renderPriceTargetsCone(host.querySelector('#val-cone-host'), d);
      global.FundamentaCharts.renderDCFVisual(host.querySelector('#val-dcf-host'), d);
      global.FundamentaCharts.renderFairValue5Y(host.querySelector('#val-fv5y-host'), d);
      if (state.sp500Open) {
        global.FundamentaCharts.renderSP500PEContext(host.querySelector('#val-sp500-host'));
      }
    }

    var spBtn = host.querySelector('#val-sp500-toggle');
    var spHost = host.querySelector('#val-sp500-host');
    if (spBtn && spHost) {
      spBtn.addEventListener('click', function () {
        state.sp500Open = !state.sp500Open;
        if (state.sp500Open) {
          spHost.removeAttribute('hidden');
          spBtn.textContent = 'Ocultar contexto S&P 500 ▴';
          if (global.FundamentaCharts) global.FundamentaCharts.renderSP500PEContext(spHost);
        } else {
          spHost.setAttribute('hidden', '');
          spBtn.textContent = 'Ver Contexto S&P 500 (1985–hoy) ▾';
        }
      });
    }
  }

  /* ==================== TAB 5: REPORTES, CONSENSO Y NOTICIAS ==================== */
  function renderReportesTab(host) {
    var d = state.data;
    var cur = d.profile.currency || 'USD';
    var eh = d.earningsHistory || [];
    var ac = d.analystConsensus;
    var news = d.news || [];

    var earnHtml = eh.length ? (
      '<div class="table-wrap"><table><thead><tr><th>Trimestre</th><th>BPA Real</th><th>Estimado</th><th>Sorpresa</th></tr></thead><tbody>' +
        eh.map(function (e) {
          var beat = e.surprisePct != null && e.surprisePct >= 0;
          return '<tr>' +
            '<td>' + esc(e.period) + '</td>' +
            '<td class="td-num">' + (e.actual != null ? fmtPrice(e.actual, cur) : 'N/D') + '</td>' +
            '<td class="td-num">' + (e.estimate != null ? fmtPrice(e.estimate, cur) : 'N/D') + '</td>' +
            '<td>' + (e.surprisePct != null ? '<span class="sig ' + (beat ? 'sig-green' : 'sig-red') + '">' + (beat ? '+' : '') + e.surprisePct + '%</span>' : '<span class="sig sig-neutral">—</span>') + '</td>' +
          '</tr>';
        }).join('') +
      '</tbody></table></div>'
    ) : '<p style="font-size:0.86rem;color:var(--ink-muted);margin:0">Sin historial de sorpresas de BPA en las fuentes gratuitas para esta emisora.</p>';

    var consHtml = '';
    if (ac) {
      var tot = (ac.strongBuy + ac.buy + ac.hold + ac.sell + ac.strongSell) || 0;
      consHtml =
        '<p style="font-size:0.78rem;color:var(--ink-muted);margin:0 0 10px">Fuente externa: <strong>' + esc(ac.source) + '</strong>. Dato informativo de consenso de mercado — Fundamenta NO emite recomendaciones ni precios objetivo.</p>' +
        (tot > 0 ? (
          '<div class="grid grid-3" style="gap:8px;margin-bottom:10px">' +
            statBox('Compra / Fuerte', String(ac.strongBuy + ac.buy)) +
            statBox('Mantener', String(ac.hold)) +
            statBox('Venta / Fuerte', String(ac.sell + ac.strongSell)) +
          '</div>'
        ) : '') +
        (ac.targetMean != null ? (
          '<div class="grid grid-3" style="gap:8px">' +
            statBox('Rango bajo externo', fmtPrice(ac.targetLow, cur)) +
            statBox('Promedio externo', fmtPrice(ac.targetMean, cur)) +
            statBox('Rango alto externo', fmtPrice(ac.targetHigh, cur)) +
          '</div>'
        ) : '');
    } else {
      consHtml = '<p style="font-size:0.86rem;color:var(--ink-muted);margin:0">Sin consenso de analistas disponible para esta emisora en fuentes gratuitas.</p>';
    }

    host.innerHTML =
      '<div class="grid grid-2" style="align-items:start;margin-bottom:16px">' +
        '<div class="card">' +
          '<span class="concept-tag">Resultados trimestrales</span>' +
          '<h3 style="margin:4px 0 10px">BPA Real vs. Estimado</h3>' +
          earnHtml +
        '</div>' +
        '<div class="card">' +
          '<span class="concept-tag">Consenso externo de mercado (solo referencia)</span>' +
          '<h3 style="margin:4px 0 10px">Distribución de analistas</h3>' +
          consHtml +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<span class="concept-tag">Actualidad de la empresa</span>' +
        '<h3 style="margin:4px 0 12px">Noticias recientes de ' + esc(d.profile.symbol) + '</h3>' +
        (news.length ? (
          '<div class="grid grid-2">' +
            news.map(function (n) {
              return '<article style="padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg-subtle)">' +
                '<div style="font-size:0.75rem;color:var(--ink-muted);margin-bottom:4px"><strong>' + esc(n.source) + '</strong> · ' + esc(n.date) + '</div>' +
                '<a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer" style="font-weight:700;font-size:0.9rem;color:var(--ink);text-decoration:none">' + esc(n.title) + ' ↗</a>' +
                (n.summary ? '<p style="font-size:0.8rem;color:var(--ink-secondary);margin:6px 0 0">' + esc(n.summary.slice(0, 160)) + '…</p>' : '') +
              '</article>';
            }).join('') +
          '</div>'
        ) : '<p style="font-size:0.86rem;color:var(--ink-muted);margin:0">Sin titulares recientes disponibles para este ticker.</p>') +
      '</div>';
  }

  /* ---------------- BOOT ---------------- */
  function init() {
    initDirectoryExplorer();
    initSearch();
    var initialTicker = 'AAPL';
    try {
      var u = new URL(global.location.href);
      var qT = u.searchParams.get('ticker');
      if (qT) initialTicker = qT.toUpperCase();
    } catch (e) {}
    var inp = document.getElementById('term-search-input');
    if (inp) inp.value = initialTicker;
    loadTicker(initialTicker, '1y');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
