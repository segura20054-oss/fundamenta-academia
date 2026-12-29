/* ==========================================================================
   FUNDAMENTA · Módulo 13F — Smart Money (SEC EDGAR Oficial)
   Pestaña A: Noticias, Anuncios y Radar 13F + Calendario (rezago 45 días)
   Pestaña B: Portafolios de los 10 Fondos + Razones Híbridas (Curadas + Señales)
   ========================================================================== */
(function (global) {
  'use strict';

  var state = {
    tab: 'portfolios', // 'portfolios' | 'radar'
    listData: null,
    newsData: null,
    thesesData: null,
    activeCik: '0001067983',
    activeFund: null,
    moveFilter: 'all', // 'all' | 'NUEVA' | 'AUMENTA' | 'REDUCE' | 'CIERRA'
    instFilter: 'all', // 'all' | 'SH' | 'OPT'
    radarFundFilter: 'all',
    radarMoveFilter: 'all',
    expandedRowKey: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtUsd(v) {
    if (v == null || !isFinite(v)) return '—';
    var a = Math.abs(v);
    var sign = v < 0 ? '−' : '';
    if (a >= 1e9) return sign + '$' + (a / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return sign + '$' + (a / 1e3).toFixed(0) + 'K';
    return sign + '$' + a.toFixed(0);
  }

  function moveBadge(st) {
    if (st === 'NUEVA') return '<span class="sig sig-green" style="font-size:0.68rem;padding:1px 7px">NUEVA</span>';
    if (st === 'AUMENTA') return '<span class="sig sig-blue" style="font-size:0.68rem;padding:1px 7px">AUMENTA</span>';
    if (st === 'REDUCE') return '<span class="sig sig-amber" style="font-size:0.68rem;padding:1px 7px">REDUCE</span>';
    if (st === 'CIERRA') return '<span class="sig sig-red" style="font-size:0.68rem;padding:1px 7px">CIERRA</span>';
    return '<span class="sig sig-neutral" style="font-size:0.68rem;padding:1px 7px">MANTIENE</span>';
  }

  function instBadge(inst) {
    if (inst === 'CALL') return '<span class="sig sm-inst-call" style="font-size:0.66rem;padding:1px 6px">CALL</span>';
    if (inst === 'PUT') return '<span class="sig sm-inst-put" style="font-size:0.66rem;padding:1px 6px">PUT</span>';
    return '<span class="sig sm-inst-sh" style="font-size:0.66rem;padding:1px 6px">Acción</span>';
  }

  function fetchApi(url, cacheKey) {
    if (global.FundamentaData) return global.FundamentaData.fetchQueued(url, { cacheKey: cacheKey });
    return global.fetch(url).then(function (r) {
      return r.json().then(function (body) { return { ok: r.ok, status: r.status, body: body }; });
    });
  }

  function loadInitial() {
    var app = document.getElementById('sm-app');
    if (global.location.protocol === 'file:') {
      app.innerHTML = '<div class="card"><span class="sig sig-amber">Requiere servidor / Netlify</span><h3 style="margin-top:8px">Datos 13F en vivo</h3><p style="margin:0">Abre esta sección desde <code>https://fundamenta-academia.netlify.app/smart-money.html</code> o inicia <code>npm run dev</code> localmente.</p></div>';
      return;
    }

    app.innerHTML =
      '<div class="term-loading" style="display:grid;gap:14px">' +
        '<div style="font-weight:700;font-size:0.9rem;color:var(--ink-secondary)">Consultando Form 13F-HR oficiales en SEC EDGAR (10 fondos)…</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px">' +
          '<div class="skel" style="height:108px;border-radius:12px"></div>' +
          '<div class="skel" style="height:108px;border-radius:12px"></div>' +
          '<div class="skel" style="height:108px;border-radius:12px"></div>' +
          '<div class="skel" style="height:108px;border-radius:12px"></div>' +
        '</div>' +
      '</div>';

    var thesesP = global.fetch('data/superinvestors-theses.json').then(function (r) { return r.json(); }).catch(function () { return { funds: {} }; });
    var listP = fetchApi('/api/sec-13f?mode=list', '13f:list');
    var fundP = fetchApi('/api/sec-13f?cik=' + encodeURIComponent(state.activeCik), '13f:fund:' + state.activeCik);
    var newsP = fetchApi('/api/sec-13f?mode=news', '13f:news');

    Promise.all([thesesP, listP, fundP, newsP]).then(function (arr) {
      state.thesesData = arr[0] || { funds: {} };
      state.listData = arr[1] && arr[1].ok ? arr[1].body : null;
      state.activeFund = arr[2] && arr[2].ok ? arr[2].body : null;
      state.newsData = arr[3] && arr[3].ok ? arr[3].body : { news: [] };

      var meta = document.getElementById('sm-meta');
      if (meta && state.listData) {
        meta.textContent = '10 fondos SEC 13F · Corte ' + (state.listData.expectedCutoff || 'vigente');
      }
      render();
    }).catch(function () {
      app.innerHTML = '<div class="card"><p style="margin:0">No se pudo conectar con SEC EDGAR en este momento. Intenta recargar en unos segundos.</p></div>';
    });
  }

  function selectFund(cik) {
    state.activeCik = cik;
    state.moveFilter = 'all';
    state.instFilter = 'all';
    state.expandedRowKey = null;
    try {
      var u = new URL(global.location.href);
      u.searchParams.set('cik', cik);
      global.history.replaceState({}, '', u.toString());
    } catch (e) {}

    var detailHost = document.getElementById('sm-fund-detail');
    if (detailHost) {
      detailHost.innerHTML = '<div class="term-loading" style="display:grid;gap:10px"><div class="skel" style="height:22px;width:220px"></div><div class="skel" style="height:180px;width:100%;border-radius:10px"></div></div>';
    }
    fetchApi('/api/sec-13f?cik=' + encodeURIComponent(cik), '13f:fund:' + cik).then(function (res) {
      state.activeFund = res && res.ok ? res.body : null;
      render();
      var dh = document.getElementById('sm-fund-detail');
      if (dh && dh.scrollIntoView) dh.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function render() {
    var app = document.getElementById('sm-app');
    if (!app) return;
    if (state.tab === 'radar') renderRadarTab(app);
    else renderPortfoliosTab(app);
  }

  /* ==================== PESTAÑA B: 10 FONDOS + RAZONES HÍBRIDAS ==================== */
  function renderPortfoliosTab(app) {
    var funds = (state.listData && state.listData.funds) || [];
    var f = state.activeFund;
    var tInfo = (state.thesesData && state.thesesData.funds && f) ? state.thesesData.funds[f.cik] : null;

    var cardsHtml =
      '<div class="sm-fund-grid" style="margin-bottom:20px">' +
        funds.map(function (item) {
          var isAct = item.cik === state.activeCik;
          return '<button type="button" class="card sm-fund-card' + (isAct ? ' active' : '') + '" data-pick-cik="' + esc(item.cik) + '" style="padding:14px 16px">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;margin-bottom:4px">' +
              '<strong style="font-size:0.95rem">' + esc(item.name) + '</strong>' +
              '<span class="sig ' + (item.isLatestQuarter === false ? 'sig-amber' : 'sig-green') + '" style="font-size:0.65rem;padding:1px 6px;white-space:nowrap;flex-shrink:0">' + esc(item.reportDate || 'N/D') + '</span>' +
            '</div>' +
            '<div style="font-size:0.79rem;color:var(--ink-secondary);margin-bottom:6px">' + esc(item.manager) + '</div>' +
            '<div style="font-size:0.74rem;color:var(--ink-muted);margin-bottom:8px">' + esc(item.style) + '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;padding-top:8px;border-top:1px solid var(--border)">' +
              '<span class="num"><strong>' + fmtUsd(item.totalValueUsd) + '</strong></span>' +
              '<span style="color:var(--ink-muted)">' + (item.positionsCount || 0) + ' pos. · Top 5: ' + (item.top5Pct || 0) + '%</span>' +
            '</div>' +
          '</button>';
        }).join('') +
      '</div>';

    var detailHtml = '';
    if (!f || f.error) {
      detailHtml = '<div id="sm-fund-detail" class="card"><p style="margin:0">' + esc((f && f.error) || 'Selecciona un fondo arriba para consultar su último Form 13F-HR.') + '</p></div>';
    } else {
      var holdings = (f.holdings || []).filter(function (h) {
        if (state.moveFilter !== 'all' && h.status !== state.moveFilter) return false;
        if (state.instFilter === 'SH' && h.instrument !== 'SH') return false;
        if (state.instFilter === 'OPT' && h.instrument === 'SH') return false;
        return true;
      });

      detailHtml =
        '<section id="sm-fund-detail">' +
          /* PERFIL DEL GESTOR + MÉTRICAS DEL 13F */
          '<div class="card" style="margin-bottom:16px">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:10px">' +
              '<div>' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px">' +
                  '<span class="sig sig-blue" style="font-size:0.7rem">Dato oficial SEC 13F</span>' +
                  '<span class="snapshot-tag">CIK ' + esc(f.cik) + '</span>' +
                  '<span class="snapshot-tag">Trimestre: ' + esc(f.reportDate) + ' (presentado ' + esc(f.filingDate) + ')</span>' +
                  (f.isLatestQuarter === false ? '<span class="sig sig-amber" style="font-size:0.7rem">Último 13F disponible (trimestre previo)</span>' : '') +
                '</div>' +
                '<h2 style="margin:0 0 3px">' + esc(f.name) + '</h2>' +
                '<div style="font-size:0.86rem;color:var(--ink-secondary)"><strong>Gestor:</strong> ' + esc(tInfo ? tInfo.manager : f.manager) + ' · <strong>Estilo:</strong> ' + esc(f.style) + '</div>' +
              '</div>' +
              '<a class="btn btn-ghost btn-sm" href="' + esc(f.secUrl) + '" target="_blank" rel="noopener noreferrer">Ver en SEC EDGAR</a>' +
            '</div>' +

            (tInfo ? (
              '<div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);margin-bottom:12px">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">' +
                  '<strong style="font-size:0.84rem">Filosofía de inversión</strong>' +
                  '<span class="snapshot-tag" style="font-size:0.68rem">Tesis / Análisis Fundamenta</span>' +
                '</div>' +
                '<p style="font-size:0.84rem;margin:0 0 8px">' + esc(tInfo.philosophy) + '</p>' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
                  (tInfo.criteria || []).map(function (c) { return '<span class="sig sig-neutral" style="font-size:0.72rem">' + esc(c) + '</span>'; }).join('') +
                '</div>' +
              '</div>'
            ) : '') +

            '<div class="grid grid-4" style="gap:10px">' +
              miniStat('Valor cartera 13F', fmtUsd(f.totalValueUsd)) +
              miniStat('Posiciones activas', String(f.positionsCount) + (f.counts && f.counts.options ? (' (' + f.counts.options + ' opciones)') : '')) +
              miniStat('Concentración Top 5', f.top5Pct + '%') +
              miniStat('Movimientos vs. ' + (f.prevReportDate || 'prev.'),
                '<span class="sig-summary-inline">' +
                  '<span class="sig-summary-item" title="Nuevas"><span class="sig-dot sig-dot-green"></span>' + (f.counts ? f.counts.nueva : 0) + '</span>' +
                  '<span class="sig-summary-item" title="Aumentó"><span class="sig-dot sig-dot-blue"></span>' + (f.counts ? f.counts.aumenta : 0) + '</span>' +
                  '<span class="sig-summary-item" title="Redujo"><span class="sig-dot sig-dot-amber"></span>' + (f.counts ? f.counts.reduce : 0) + '</span>' +
                  '<span class="sig-summary-item" title="Cerró"><span class="sig-dot sig-dot-red"></span>' + (f.counts ? f.counts.cierra : 0) + '</span>' +
                '</span>', true) +
            '</div>' +
          '</div>' +

          /* FILTROS Y TABLA DE POSICIONES */
          '<div class="card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
              '<div class="term-tf-group" role="tablist" aria-label="Filtrar por movimiento">' +
                [
                  { id: 'all', lbl: 'Todo (' + (f.holdings || []).length + ')' },
                  { id: 'NUEVA', lbl: 'Nuevas (' + (f.counts ? f.counts.nueva : 0) + ')' },
                  { id: 'AUMENTA', lbl: 'Aumentó (' + (f.counts ? f.counts.aumenta : 0) + ')' },
                  { id: 'REDUCE', lbl: 'Redujo (' + (f.counts ? f.counts.reduce : 0) + ')' },
                  { id: 'CIERRA', lbl: 'Cerró (' + (f.counts ? f.counts.cierra : 0) + ')' }
                ].map(function (m) {
                  return '<button type="button" class="term-tf-btn' + (state.moveFilter === m.id ? ' active' : '') + '" data-sm-mv="' + m.id + '">' + esc(m.lbl) + '</button>';
                }).join('') +
              '</div>' +
              '<div class="term-tf-group" aria-label="Filtrar instrumento">' +
                '<button type="button" class="term-tf-btn' + (state.instFilter === 'all' ? ' active' : '') + '" data-sm-inst="all">Todos</button>' +
                '<button type="button" class="term-tf-btn' + (state.instFilter === 'SH' ? ' active' : '') + '" data-sm-inst="SH">Acciones (SH)</button>' +
                '<button type="button" class="term-tf-btn' + (state.instFilter === 'OPT' ? ' active' : '') + '" data-sm-inst="OPT">Opciones (CALL/PUT)</button>' +
              '</div>' +
            '</div>' +

            (holdings.length ? (
              '<div class="table-wrap"><table><thead><tr><th>Emisora / Ticker</th><th>Inst.</th><th>Movimiento</th><th style="text-align:right">% Cartera</th><th style="text-align:right">Valor USD</th><th style="text-align:right">Acciones</th><th style="text-align:right">Cambio %</th><th style="text-align:right">¿Por qué?</th></tr></thead><tbody>' +
                holdings.slice(0, 80).map(function (h) {
                  var rowKey = h.cusip + '::' + h.instrument;
                  var isExp = state.expandedRowKey === rowKey;
                  var curatedTxt = (tInfo && tInfo.holdings && h.ticker) ? tInfo.holdings[h.ticker] : null;
                  var tickerHtml = h.ticker
                    ? '<a href="analizar.html?ticker=' + encodeURIComponent(h.ticker) + '" style="font-family:var(--font-mono);font-weight:800;text-decoration:none">' + esc(h.ticker) + '</a> <span style="font-size:0.78rem;color:var(--ink-muted)">' + esc(h.issuer) + '</span>'
                    : '<strong>' + esc(h.issuer) + '</strong> <span style="font-size:0.72rem;color:var(--ink-muted)">CUSIP ' + esc(h.cusip) + '</span>';

                  var mainRow = '<tr>' +
                    '<td>' + tickerHtml + '</td>' +
                    '<td>' + instBadge(h.instrument) + '</td>' +
                    '<td>' + moveBadge(h.status) + '</td>' +
                    '<td class="td-num">' + (h.portfolioPct ? h.portfolioPct.toFixed(2) + '%' : '0.00%') + '</td>' +
                    '<td class="td-num">' + (h.status === 'CIERRA' ? ('<span style="color:var(--ink-muted)">(prev. ' + fmtUsd(h.prevValueUsd) + ')</span>') : fmtUsd(h.valueUsd)) + '</td>' +
                    '<td class="td-num">' + Number(h.shares || 0).toLocaleString('en-US') + '</td>' +
                    '<td class="td-num" style="color:' + (h.changePct > 0 ? 'var(--sig-green)' : (h.changePct < 0 ? 'var(--sig-red)' : 'var(--ink-muted)')) + '">' + (h.status === 'NUEVA' ? 'Nueva' : (h.status === 'CIERRA' ? '−100%' : ((h.changePct > 0 ? '+' : '') + h.changePct.toFixed(1) + '%'))) + '</td>' +
                    '<td style="text-align:right"><button type="button" class="btn btn-ghost btn-sm" data-sm-why="' + esc(rowKey) + '" data-sm-sym="' + esc(h.ticker || '') + '" style="padding:3px 8px;font-size:0.76rem">' + (isExp ? 'Ocultar' : (curatedTxt ? 'Tesis ▾' : 'Señales ▾')) + '</button></td>' +
                  '</tr>';

                  if (!isExp) return mainRow;
                  return mainRow +
                    '<tr><td colspan="8" style="background:var(--bg-subtle);padding:12px 14px">' +
                      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">' +
                        '<strong style="font-size:0.84rem">' + (curatedTxt ? 'Tesis clave del gestor en ' : 'Señales fundamentales alineadas en ') + esc(h.ticker || h.issuer) + '</strong>' +
                        '<div style="display:flex;gap:6px"><span class="sig sig-blue" style="font-size:0.66rem">Dato oficial SEC 13F</span><span class="snapshot-tag" style="font-size:0.66rem">Tesis / Análisis Fundamenta</span></div>' +
                      '</div>' +
                      (curatedTxt ? '<p style="font-size:0.84rem;margin:0 0 8px">' + esc(curatedTxt) + '</p>' : '') +
                      '<div id="sm-live-signals-' + esc(rowKey.replace(/[^a-zA-Z0-9]/g, '_')) + '" style="font-size:0.82rem;color:var(--ink-secondary)">' +
                        (h.ticker ? 'Cargando señales fundamentales en vivo y noticias recientes…' : 'Sin ticker bursátil mapeado para consulta automática.') +
                      '</div>' +
                    '</td></tr>';
                }).join('') +
              '</tbody></table></div>'
            ) : '<p style="font-size:0.86rem;color:var(--ink-muted);margin:0">Ninguna posición coincide con el filtro seleccionado.</p>') +
            '<p style="font-size:0.76rem;color:var(--ink-muted);margin:10px 0 0">Las opciones PUT y CALL se presentan separadas de las acciones comunes (SH) conforme al nodo &lt;putCall&gt; del XML oficial de la SEC y nunca alteran el conteo de acciones.</p>' +
          '</div>' +
        '</section>';
    }

    app.innerHTML = cardsHtml + detailHtml;

    app.querySelectorAll('[data-pick-cik]').forEach(function (b) {
      b.addEventListener('click', function () { selectFund(b.getAttribute('data-pick-cik')); });
    });
    app.querySelectorAll('[data-sm-mv]').forEach(function (b) {
      b.addEventListener('click', function () { state.moveFilter = b.getAttribute('data-sm-mv'); render(); });
    });
    app.querySelectorAll('[data-sm-inst]').forEach(function (b) {
      b.addEventListener('click', function () { state.instFilter = b.getAttribute('data-sm-inst'); render(); });
    });
    app.querySelectorAll('[data-sm-why]').forEach(function (b) {
      b.addEventListener('click', function () {
        var rk = b.getAttribute('data-sm-why');
        var sym = b.getAttribute('data-sm-sym');
        state.expandedRowKey = state.expandedRowKey === rk ? null : rk;
        render();
        if (state.expandedRowKey && sym) loadSignalsForHolding(rk, sym, f);
      });
    });
    if (state.expandedRowKey && f) {
      var match = (f.holdings || []).find(function (h) { return (h.cusip + '::' + h.instrument) === state.expandedRowKey; });
      if (match && match.ticker) loadSignalsForHolding(state.expandedRowKey, match.ticker, f);
    }
  }

  function loadSignalsForHolding(rowKey, sym, fund) {
    var slot = document.getElementById('sm-live-signals-' + rowKey.replace(/[^a-zA-Z0-9]/g, '_'));
    if (!slot) return;
    fetchApi('/api/stock?ticker=' + encodeURIComponent(sym) + '&range=1y', 'stock:' + sym + ':1y').then(function (res) {
      if (!res || !res.ok || !res.body) {
        slot.textContent = 'No se pudieron consultar métricas en vivo para ' + sym + '.';
        return;
      }
      var flat = (res.body.metrics50 && res.body.metrics50.flat) || {};
      var news = (res.body.news || []).slice(0, 2);
      var pills = [
        flat.roic != null ? ('ROIC: ' + flat.roic.toFixed(1) + '%') : null,
        flat.opMargin != null ? ('Margen EBIT: ' + flat.opMargin.toFixed(1) + '%') : null,
        flat.peTtm != null && flat.peTtm > 0 ? ('P/E: ' + flat.peTtm.toFixed(1) + 'x') : null,
        flat.fcfYield != null ? ('FCF Yield: ' + flat.fcfYield.toFixed(1) + '%') : null
      ].filter(Boolean);

      slot.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px">' +
          '<strong style="font-size:0.78rem">Señales fundamentales alineadas (' + esc(fund.style) + '):</strong>' +
          (pills.length ? pills.map(function (p) { return '<span class="snapshot-tag">' + esc(p) + '</span>'; }).join('') : '<span>Sin métricas completas</span>') +
          '<a class="btn btn-primary btn-sm" href="analizar.html?ticker=' + encodeURIComponent(sym) + '" style="margin-left:auto;padding:3px 10px;font-size:0.76rem">Abrir en Terminal →</a>' +
        '</div>' +
        (news.length ? (
          '<div style="display:grid;gap:4px">' +
            news.map(function (n) {
              return '<div>• <a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer" style="font-weight:600">' + esc(n.title) + ' ↗</a> <span style="color:var(--ink-muted);font-size:0.75rem">(' + esc(n.source) + ' · ' + esc(n.date) + ')</span></div>';
            }).join('') +
          '</div>'
        ) : '');
    }).catch(function () {
      slot.textContent = 'Consulta en vivo temporalmente no disponible.';
    });
  }

  /* ==================== PESTAÑA A: NOTICIAS, ANUNCIOS Y RADAR 13F ==================== */
  function renderRadarTab(app) {
    var d = state.listData || { recentFilings: [], topBuys: [], topExits: [], funds: [] };
    var news = (state.newsData && state.newsData.news) || [];

    var filterMove = function (arr) {
      return arr.filter(function (m) {
        if (state.radarFundFilter !== 'all' && m.cik !== state.radarFundFilter) return false;
        return true;
      });
    };
    var buys = (state.radarMoveFilter === 'all' || state.radarMoveFilter === 'NUEVA') ? filterMove(d.topBuys || []) : [];
    var exits = (state.radarMoveFilter === 'all' || state.radarMoveFilter === 'CIERRA') ? filterMove(d.topExits || []) : [];

    app.innerHTML =
      /* CALENDARIO DE TEMPORADA 13F + RECORDATORIO REZAGO 45 DÍAS */
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:10px">' +
          '<div>' +
            '<span class="concept-tag" style="margin:0">Calendario regulatorio SEC Form 13F-HR</span>' +
            '<h3 style="margin:4px 0 4px">Temporada de reportes 13F y reglas clave</h3>' +
            '<p style="font-size:0.84rem;margin:0;color:var(--ink-secondary)">Los gestores con más de US$100M en renta variable EE. UU. disponen de hasta <strong>45 días calendario</strong> tras el cierre de cada trimestre para publicar su 13F. Solo incluye <strong>posiciones largas en EE. UU. (y opciones CALL/PUT listadas)</strong>; no reporta ventas en corto, efectivo ni acciones compradas directamente en bolsas extranjeras.</p>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-4" style="gap:10px">' +
          miniStat('Q1 (cierre 31 mar)', 'Límite: 15 de mayo') +
          miniStat('Q2 (cierre 30 jun)', 'Límite: 14 de agosto') +
          miniStat('Q3 (cierre 30 sep)', 'Límite: 14 de noviembre') +
          miniStat('Q4 (cierre 31 dic)', 'Límite: 14 de febrero') +
        '</div>' +
      '</div>' +

      /* ÚLTIMOS ANUNCIOS CRONOLÓGICOS DE LOS 10 FONDOS */
      '<div class="card" style="margin-bottom:16px">' +
        '<span class="concept-tag">Actividad oficial SEC EDGAR</span>' +
        '<h3 style="margin:4px 0 10px">Últimos reportes 13F-HR presentados</h3>' +
        '<div class="table-wrap"><table><thead><tr><th>Presentado</th><th>Fondo</th><th>Gestor</th><th>Trimestre</th><th style="text-align:right">Valor 13F</th><th style="text-align:right">Nuevas / Salidas</th><th style="text-align:right">Detalle</th></tr></thead><tbody>' +
          (d.recentFilings || []).map(function (f) {
            return '<tr>' +
              '<td class="num"><strong>' + esc(f.filingDate) + '</strong></td>' +
              '<td><strong>' + esc(f.name) + '</strong></td>' +
              '<td style="font-size:0.82rem">' + esc(f.manager) + '</td>' +
              '<td class="num">' + esc(f.reportDate) + (f.isLatestQuarter === false ? ' <span class="sig sig-amber" style="font-size:0.64rem;padding:1px 5px">Previo</span>' : '') + '</td>' +
              '<td class="td-num">' + fmtUsd(f.totalValueUsd) + '</td>' +
              '<td class="td-num"><span class="sig-summary-inline" style="justify-content:flex-end"><span class="sig-summary-item"><span class="sig-dot sig-dot-green"></span>' + (f.counts ? f.counts.nueva : 0) + '</span><span style="opacity:0.4">/</span><span class="sig-summary-item"><span class="sig-dot sig-dot-red"></span>' + (f.counts ? f.counts.cierra : 0) + '</span></span></td>' +
              '<td style="text-align:right"><button type="button" class="btn btn-ghost btn-sm" data-open-fund="' + esc(f.cik) + '" style="padding:3px 9px">Abrir cartera</button></td>' +
            '</tr>';
          }).join('') +
        '</tbody></table></div>' +
      '</div>' +

      /* MAYORES COMPRAS NUEVAS Y SALIDAS DEL TRIMESTRE (CON FILTROS) */
      '<div class="card" style="margin-bottom:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">' +
          '<h3 style="margin:0">Mayores compras nuevas y salidas del trimestre</h3>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<select id="sm-radar-fund" class="input" style="width:auto;padding:5px 9px" aria-label="Filtrar por fondo">' +
              '<option value="all">Todos los fondos (10)</option>' +
              (d.funds || []).map(function (f) {
                return '<option value="' + esc(f.cik) + '"' + (state.radarFundFilter === f.cik ? ' selected' : '') + '>' + esc(f.short) + '</option>';
              }).join('') +
            '</select>' +
            '<div class="term-tf-group">' +
              '<button type="button" class="term-tf-btn' + (state.radarMoveFilter === 'all' ? ' active' : '') + '" data-rmv="all">Todos</button>' +
              '<button type="button" class="term-tf-btn' + (state.radarMoveFilter === 'NUEVA' ? ' active' : '') + '" data-rmv="NUEVA">Compras nuevas</button>' +
              '<button type="button" class="term-tf-btn' + (state.radarMoveFilter === 'CIERRA' ? ' active' : '') + '" data-rmv="CIERRA">Salidas</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-2" style="align-items:start">' +
          '<div>' +
            '<h4 style="margin:0 0 8px;color:var(--sig-green)">Mayores compras nuevas</h4>' +
            (buys.length ? '<div style="display:grid;gap:8px">' + buys.map(renderMoveItem).join('') + '</div>' : '<p style="font-size:0.84rem;color:var(--ink-muted)">Sin compras nuevas con este filtro.</p>') +
          '</div>' +
          '<div>' +
            '<h4 style="margin:0 0 8px;color:var(--sig-red)">Mayores salidas (posiciones cerradas)</h4>' +
            (exits.length ? '<div style="display:grid;gap:8px">' + exits.map(renderMoveItem).join('') + '</div>' : '<p style="font-size:0.84rem;color:var(--ink-muted)">Sin salidas con este filtro.</p>') +
          '</div>' +
        '</div>' +
      '</div>' +

      /* FEED DE NOTICIAS 13F */
      '<div class="card">' +
        '<span class="concept-tag">Cobertura informativa</span>' +
        '<h3 style="margin:4px 0 12px">Noticias recientes sobre 13F y superinversores</h3>' +
        (news.length ? (
          '<div class="grid grid-2">' +
            news.map(function (n) {
              return '<article style="padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg-subtle)">' +
                '<div style="font-size:0.75rem;color:var(--ink-muted);margin-bottom:4px"><strong>' + esc(n.source) + '</strong> · ' + esc(n.date) + '</div>' +
                '<a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer" style="font-weight:700;font-size:0.9rem;color:var(--ink);text-decoration:none">' + esc(n.title) + ' ↗</a>' +
                (n.summary ? '<p style="font-size:0.8rem;color:var(--ink-secondary);margin:6px 0 0">' + esc(n.summary) + '</p>' : '') +
              '</article>';
            }).join('') +
          '</div>'
        ) : '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0">Sin noticias filtradas de 13F en la ventana actual.</p>') +
      '</div>';

    app.querySelectorAll('[data-open-fund]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = 'portfolios';
        syncTabButtons();
        selectFund(b.getAttribute('data-open-fund'));
      });
    });
    var rf = app.querySelector('#sm-radar-fund');
    if (rf) rf.addEventListener('change', function () { state.radarFundFilter = rf.value; render(); });
    app.querySelectorAll('[data-rmv]').forEach(function (b) {
      b.addEventListener('click', function () { state.radarMoveFilter = b.getAttribute('data-rmv'); render(); });
    });
  }

  function renderMoveItem(m) {
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 11px;border-radius:9px;background:var(--bg-subtle);border:1px solid var(--border);font-size:0.82rem">' +
      '<div style="min-width:0">' +
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' +
          (m.ticker ? '<a href="analizar.html?ticker=' + encodeURIComponent(m.ticker) + '" style="font-family:var(--font-mono);font-weight:800;text-decoration:none">' + esc(m.ticker) + '</a>' : '<strong>' + esc(m.issuer) + '</strong>') +
          instBadge(m.instrument) +
          moveBadge(m.type) +
        '</div>' +
        '<div style="font-size:0.75rem;color:var(--ink-muted);margin-top:2px">' + esc(m.fund) + ' (' + esc(m.reportDate) + ')</div>' +
      '</div>' +
      '<strong class="num" style="white-space:nowrap">' + fmtUsd(m.valueUsd) + '</strong>' +
    '</div>';
  }

  function miniStat(label, val, isHtml) {
    return '<div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border)">' +
      '<div style="font-size:0.72rem;color:var(--ink-muted);font-weight:700;text-transform:uppercase;letter-spacing:0.03em">' + esc(label) + '</div>' +
      '<div class="num" style="font-size:0.94rem;font-weight:800;margin-top:3px">' + (isHtml ? val : esc(val)) + '</div>' +
    '</div>';
  }

  function syncTabButtons() {
    document.querySelectorAll('[data-sm-tab]').forEach(function (b) {
      var isOn = b.getAttribute('data-sm-tab') === state.tab;
      b.classList.toggle('active', isOn);
      b.setAttribute('aria-selected', isOn ? 'true' : 'false');
    });
  }

  function init() {
    try {
      var u = new URL(global.location.href);
      var qCik = u.searchParams.get('cik');
      if (qCik) state.activeCik = qCik.replace(/\D/g, '').padStart(10, '0');
      var qTab = u.searchParams.get('tab');
      if (qTab === 'radar') state.tab = 'radar';
    } catch (e) {}

    syncTabButtons();
    document.querySelectorAll('[data-sm-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = b.getAttribute('data-sm-tab');
        syncTabButtons();
        render();
      });
    });

    loadInitial();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
