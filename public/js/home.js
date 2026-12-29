/* ==========================================================================
   FUNDAMENTA · Motor del Nuevo Inicio (GBM + TIKR + TradingView)
   - Resumen de Mercado con gráfica de área SVG interactiva (crosshair hover)
   - Watchlist lateral + Inspector rápido (Rango del día y Rango 52 semanas)
   - Panel tabular estilo TIKR (Mi Watchlist | Top FIBRAs | Líderes EE.UU. | BMV)
   - Pulso de Mercados: Índices, Fibrómetro 23 FIBRAs, Macro/Commodities, Módulos
   ========================================================================== */
(function (global) {
  'use strict';

  var STAGE_ASSETS = [
    { key: '^GSPC', label: 'S&P 500', emblem: '500', color: '#DC2626', unit: 'pts', tag: 'SPX' },
    { key: '^MXX', label: 'IPC MX', emblem: 'IPC', color: '#059669', unit: 'pts', tag: 'BMV' },
    { key: '^NDX', label: 'Nasdaq 100', emblem: '100', color: '#0284C7', unit: 'pts', tag: 'NDX' },
    { key: 'FIBRATC14.MX', label: 'FIBRAs IDX', emblem: 'FIB', color: '#10B981', unit: 'MXN', tag: 'BMV' },
    { key: 'MXN=X', label: 'USD/MXN', emblem: 'FX', color: '#4F46E5', unit: 'MXN', tag: 'FOREX' }
  ];

  var RANGES = [
    { id: '1d', lbl: '1D' },
    { id: '5d', lbl: '5D' },
    { id: '1mo', lbl: '1M' },
    { id: '6mo', lbl: '6M' },
    { id: '1y', lbl: '1A' }
  ];

  var state = {
    overview: null,
    fibrasBase: [],
    stageSymbol: '^GSPC',
    stageRange: '1mo',
    stageChart: null,
    selectedWlSym: null,
    tikrTab: 'watchlist', // 'watchlist' | 'fibras' | 'us' | 'bmv'
    chartCache: {}
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtPrice(v, cur) {
    if (v == null || !isFinite(v)) return '—';
    if (cur === 'pts' || cur === 'PTS') return fmtNum(v, 2);
    if (cur === '%') return fmtNum(v, 2) + '%';
    var prefix = cur === 'MXN' ? 'MX$' : '$';
    return prefix + fmtNum(v, 2);
  }

  function fmtSignedPct(v, dec) {
    if (v == null || !isFinite(v)) return '—';
    var d = dec != null ? dec : 2;
    return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d) + '%';
  }

  function fmtCap(v) {
    if (v == null || !isFinite(v) || v <= 0) return '—';
    if (v >= 1e12) return '$' + (v / 1e12).toFixed(2) + 'T';
    if (v >= 1e9) return '$' + (v / 1e9).toFixed(1) + 'B';
    if (v >= 1e6) return '$' + (v / 1e6).toFixed(0) + 'M';
    return '$' + fmtNum(v, 0);
  }

  function colorClass(v) {
    if (v == null || !isFinite(v)) return 'hm-muted';
    return v >= 0 ? 'hm-pos' : 'hm-neg';
  }

  /* ---------------- 1. GRÁFICA DE ÁREA INTERACTIVA (RESUMEN DE MERCADO) ---------------- */
  function loadStageChart(sym, range) {
    state.stageSymbol = sym;
    state.stageRange = range;
    syncStageButtons();

    var key = sym + '|' + range;
    if (state.chartCache[key]) {
      state.stageChart = state.chartCache[key];
      renderStageChart();
      return;
    }

    var host = document.getElementById('hm-stage-chart');
    if (host) {
      host.innerHTML = '<div class="skel" style="width:100%;height:285px;border-radius:12px"></div>';
    }

    if (global.location.protocol === 'file:') {
      if (host) host.innerHTML = '<p class="hm-muted" style="padding:36px 0;text-align:center;font-size:0.86rem">Inicia el servidor local o abre el sitio publicado para ver cotizaciones en vivo.</p>';
      return;
    }

    global.fetch('/api/chart?ticker=' + encodeURIComponent(sym) + '&range=' + encodeURIComponent(range))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && Array.isArray(d.points) && d.points.length >= 2) {
          state.chartCache[key] = d;
          if (state.stageSymbol === sym && state.stageRange === range) {
            state.stageChart = d;
            renderStageChart();
          }
        } else if (host) {
          host.innerHTML = '<p class="hm-muted" style="padding:36px 0;text-align:center;font-size:0.86rem">Sin serie histórica disponible para ' + esc(sym) + ' en este periodo.</p>';
        }
      })
      .catch(function () {
        if (host) host.innerHTML = '<p class="hm-muted" style="padding:36px 0;text-align:center;font-size:0.86rem">No se pudo cargar la gráfica en este momento.</p>';
      });
  }

  function syncStageButtons() {
    document.querySelectorAll('[data-stage-sym]').forEach(function (b) {
      var on = b.getAttribute('data-stage-sym') === state.stageSymbol;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-stage-range]').forEach(function (b) {
      var on = b.getAttribute('data-stage-range') === state.stageRange;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderStageChart() {
    var d = state.stageChart;
    var host = document.getElementById('hm-stage-chart');
    var hdrHost = document.getElementById('hm-stage-header');
    if (!d || !host || !hdrHost) return;

    var spec = STAGE_ASSETS.find(function (a) { return a.key === state.stageSymbol; }) || STAGE_ASSETS[0];
    var pts = (d.points || []).filter(function (p) { return p && isFinite(p.close); });
    if (pts.length < 2) return;

    var first = pts[0].close;
    var last = d.price != null ? d.price : pts[pts.length - 1].close;
    var diff = last - first;
    var pct = first > 0 ? (diff / first) * 100 : (d.changePct || 0);
    var isUp = diff >= 0;
    var strokeCol = isUp ? '#10B981' : '#EF4444';
    var gradId = 'hmAreaGrad_' + state.stageSymbol.replace(/[^A-Za-z0-9]/g, '');

    hdrHost.innerHTML =
      '<div class="hm-asset-id">' +
        '<span class="hm-emblem" style="background:' + spec.color + '">' + esc(spec.emblem) + '</span>' +
        '<div>' +
          '<div class="hm-asset-name"><span>' + esc(spec.label) + '</span><span class="hm-tag-pill">' + esc(spec.tag) + '</span></div>' +
          '<div class="hm-price-line">' +
            '<span class="hm-price-big num">' + fmtPrice(last, spec.unit) + '</span>' +
            '<span class="hm-delta-big num ' + (isUp ? 'hm-pos' : 'hm-neg') + '">' +
              (diff >= 0 ? '+' : '−') + fmtNum(Math.abs(diff), 2) + ' (' + fmtSignedPct(pct, 2) + ')' +
            '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:12px">' +
        '<span id="hm-scrub-txt" class="hm-scrub-readout">Pasa el cursor sobre la curva</span>' +
        '<a class="btn btn-ghost btn-sm" href="analizar.html?ticker=' + encodeURIComponent(state.stageSymbol) + '">Ver en Terminal</a>' +
      '</div>';

    var W = 760, H = 290, padL = 10, padR = 64, padT = 16, padB = 26;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var vals = pts.map(function (p) { return p.close; });
    var minV = Math.min.apply(null, vals);
    var maxV = Math.max.apply(null, vals);
    var span = (maxV - minV) || (maxV * 0.02) || 1;
    minV -= span * 0.08;
    maxV += span * 0.08;
    var spanPad = maxV - minV;

    var xAt = function (i) { return padL + (i / (pts.length - 1)) * innerW; };
    var yAt = function (v) { return padT + innerH - ((v - minV) / spanPad) * innerH; };

    var linePath = pts.map(function (p, i) {
      return (i === 0 ? 'M' : 'L') + xAt(i).toFixed(1) + ',' + yAt(p.close).toFixed(1);
    }).join(' ');
    var areaPath = linePath + ' L' + xAt(pts.length - 1).toFixed(1) + ',' + (padT + innerH).toFixed(1) +
      ' L' + padL + ',' + (padT + innerH).toFixed(1) + ' Z';

    var yTicks = [0, 0.33, 0.66, 1].map(function (f) {
      var v = minV + spanPad * f;
      var y = yAt(v).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 3"/>' +
        '<text x="' + (W - padR + 8) + '" y="' + (Number(y) + 3) + '" font-size="10" font-family="var(--font-mono)" fill="currentColor" opacity="0.6">' + fmtNum(v, v >= 100 ? 0 : 2) + '</text>';
    }).join('');

    var xSteps = Math.min(5, pts.length - 1);
    var xTicks = '';
    for (var s = 0; s <= xSteps; s++) {
      var idx = Math.round((s / xSteps) * (pts.length - 1));
      var x = xAt(idx).toFixed(1);
      var lbl = state.stageRange === '1d'
        ? new Date(pts[idx].t).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
        : pts[idx].date.slice(5);
      xTicks += '<text x="' + x + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="currentColor" opacity="0.58">' + esc(lbl) + '</text>';
    }

    var baseLineY = yAt(first).toFixed(1);

    host.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfica de área de ' + esc(spec.label) + '">' +
        '<defs>' +
          '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + strokeCol + '" stop-opacity="0.26"/>' +
            '<stop offset="100%" stop-color="' + strokeCol + '" stop-opacity="0.0"/>' +
          '</linearGradient>' +
        '</defs>' +
        yTicks + xTicks +
        '<line x1="' + padL + '" y1="' + baseLineY + '" x2="' + (W - padR) + '" y2="' + baseLineY + '" stroke="currentColor" stroke-opacity="0.2" stroke-dasharray="4 4"/>' +
        '<path d="' + areaPath + '" fill="url(#' + gradId + ')"/>' +
        '<path d="' + linePath + '" fill="none" stroke="' + strokeCol + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<line id="hm-cross-x" x1="0" y1="' + padT + '" x2="0" y2="' + (padT + innerH) + '" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="3 3" visibility="hidden"/>' +
        '<circle id="hm-cross-dot" cx="0" cy="0" r="4.5" fill="' + strokeCol + '" stroke="#FFFFFF" stroke-width="2" visibility="hidden"/>' +
        '<rect id="hm-scrub-hit" x="' + padL + '" y="' + padT + '" width="' + innerW + '" height="' + innerH + '" fill="transparent" style="cursor:crosshair"/>' +
      '</svg>' +
      '<div id="hm-chart-tip" class="hm-chart-tip" hidden></div>';

    var hit = host.querySelector('#hm-scrub-hit');
    var crossX = host.querySelector('#hm-cross-x');
    var crossDot = host.querySelector('#hm-cross-dot');
    var tip = host.querySelector('#hm-chart-tip');
    var scrubTxt = document.getElementById('hm-scrub-txt');
    var svg = host.querySelector('svg');

    if (hit && svg) {
      var updateHover = function (clientX) {
        var rect = svg.getBoundingClientRect();
        var relX = ((clientX - rect.left) / rect.width) * W;
        var norm = Math.max(0, Math.min(1, (relX - padL) / innerW));
        var i = Math.round(norm * (pts.length - 1));
        var p = pts[i];
        if (!p) return;
        var cx = xAt(i), cy = yAt(p.close);
        crossX.setAttribute('x1', cx.toFixed(1));
        crossX.setAttribute('x2', cx.toFixed(1));
        crossX.setAttribute('visibility', 'visible');
        crossDot.setAttribute('cx', cx.toFixed(1));
        crossDot.setAttribute('cy', cy.toFixed(1));
        crossDot.setAttribute('visibility', 'visible');
        var dLbl = state.stageRange === '1d'
          ? new Date(p.t).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
          : p.date;
        var pChg = first > 0 ? ((p.close - first) / first) * 100 : 0;
        if (scrubTxt) scrubTxt.textContent = dLbl + ' · ' + fmtPrice(p.close, spec.unit) + ' (' + fmtSignedPct(pChg, 2) + ')';
        if (tip) {
          tip.hidden = false;
          tip.innerHTML = '<div>' + esc(dLbl) + '</div><strong style="font-size:0.86rem">' + fmtPrice(p.close, spec.unit) + '</strong> <span style="color:' + (pChg >= 0 ? '#34D399' : '#F87171') + '">' + fmtSignedPct(pChg, 2) + '</span>';
          var leftPx = Math.max(8, Math.min(rect.width - 170, (cx / W) * rect.width - 70));
          tip.style.left = leftPx + 'px';
        }
      };
      hit.addEventListener('pointermove', function (ev) { updateHover(ev.clientX); });
      hit.addEventListener('pointerleave', function () {
        crossX.setAttribute('visibility', 'hidden');
        crossDot.setAttribute('visibility', 'hidden');
        if (tip) tip.hidden = true;
        if (scrubTxt) scrubTxt.textContent = 'Pasa el cursor sobre la curva';
      });
    }
  }

  /* ---------------- 2. WATCHLIST LATERAL + INSPECTOR (TRADINGVIEW) ---------------- */
  function renderSideWatchlist() {
    var listHost = document.getElementById('hm-wl-list');
    var inspHost = document.getElementById('hm-inspector');
    if (!listHost || !inspHost || !state.overview) return;

    var rows = (state.overview.lists && state.overview.lists.watchlist) || [];
    if (!rows.length) rows = (state.overview.lists && state.overview.lists.us) || [];
    if (!rows.length) {
      listHost.innerHTML = '<div style="padding:18px 16px;font-size:0.82rem;color:var(--ink-muted)">Agrega emisoras en Watchlist para seguirlas aquí.</div>';
      inspHost.innerHTML = '';
      return;
    }

    var selected = rows.find(function (r) { return r.symbol === state.selectedWlSym; }) || rows[0];
    state.selectedWlSym = selected.symbol;

    listHost.innerHTML = rows.slice(0, 8).map(function (r) {
      var active = r.symbol === selected.symbol ? ' active' : '';
      return '<button type="button" class="hm-wl-row' + active + '" data-wl-pick="' + esc(r.symbol) + '">' +
        '<div style="min-width:0">' +
          '<span class="hm-wl-sym">' + esc(r.symbol.replace('.MX', '')) + (r.symbol.indexOf('.MX') > 0 ? '<span class="hm-tag-pill" style="margin-left:5px">MX</span>' : '') + '</span>' +
          '<span class="hm-wl-sub">' + esc(r.name) + '</span>' +
        '</div>' +
        '<span class="hm-wl-px num">' + fmtPrice(r.price, r.currency) + '</span>' +
        '<span class="hm-wl-chg num ' + colorClass(r.changePct) + '">' + fmtSignedPct(r.changePct, 2) + '</span>' +
      '</button>';
    }).join('');

    listHost.querySelectorAll('[data-wl-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.selectedWlSym = btn.getAttribute('data-wl-pick');
        renderSideWatchlist();
      });
    });

    function rangeBar(label, lo, hi, cur, currency) {
      if (lo == null || hi == null || cur == null || hi <= lo) {
        return '<div class="hm-range-block"><div class="hm-range-lbls"><span>' + esc(label) + '</span><span>—</span></div></div>';
      }
      var pct = Math.max(0, Math.min(100, ((cur - lo) / (hi - lo)) * 100));
      return '<div class="hm-range-block">' +
        '<div class="hm-range-lbls"><span>' + fmtPrice(lo, currency) + '</span><span style="color:var(--ink-secondary);font-weight:700">' + esc(label) + '</span><span>' + fmtPrice(hi, currency) + '</span></div>' +
        '<div class="hm-range-track"><div class="hm-range-fill" style="width:' + pct.toFixed(1) + '%"></div><div class="hm-range-pin" style="left:' + pct.toFixed(1) + '%"></div></div>' +
      '</div>';
    }

    inspHost.innerHTML =
      '<div class="hm-insp-top">' +
        '<div style="min-width:0">' +
          '<div style="display:flex;align-items:center;gap:6px">' +
            '<strong style="font-family:var(--font-mono);font-size:0.98rem">' + esc(selected.symbol) + '</strong>' +
            '<span class="hm-tag-pill">' + esc(selected.currency) + '</span>' +
          '</div>' +
          '<div style="font-size:0.75rem;color:var(--ink-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(selected.name) + '</div>' +
        '</div>' +
        '<div style="text-align:right;font-family:var(--font-mono)">' +
          '<div style="font-weight:800;font-size:0.98rem">' + fmtPrice(selected.price, selected.currency) + '</div>' +
          '<div class="' + colorClass(selected.changePct) + '" style="font-size:0.76rem;font-weight:700">' + fmtSignedPct(selected.changePct, 2) + '</div>' +
        '</div>' +
      '</div>' +
      rangeBar('Rango del día', selected.dayLow, selected.dayHigh, selected.price, selected.currency) +
      rangeBar('Rango 52 semanas', selected.low52, selected.high52, selected.price, selected.currency) +
      '<div style="display:flex;gap:8px;margin-top:2px">' +
        '<a class="btn btn-primary btn-sm" style="flex:1;justify-content:center" href="analizar.html?ticker=' + encodeURIComponent(selected.symbol) + '">Abrir Terminal</a>' +
        '<a class="btn btn-ghost btn-sm" href="comparador.html">Comparar</a>' +
      '</div>';
  }

  /* ---------------- HELPER ÚNICO DE FIBRAS (100% CONSISTENTE EN TODO EL INICIO) ---------------- */
  function computeFibrasRanked() {
    var liveMap = {};
    var ov = state.overview;
    if (ov && ov.lists && Array.isArray(ov.lists.fibras)) {
      ov.lists.fibras.forEach(function (q) { liveMap[q.symbol.replace('.MX', '')] = q; });
    }
    return state.fibrasBase.filter(function (r) { return !r.es_extraordinario; }).map(function (r) {
      var lq = liveMap[r.ticker] || {};
      var px = lq.price != null ? lq.price : r.precio_cbfi;
      var distNeta = (Number(r.rf_cbfi) || 0) * 0.70 + (Number(r.rc_cbfi) || 0);
      var yNeto = px > 0 ? ((distNeta / px) * (r.frecuencia_anual || 4) * 100) : 0;
      var nav = r.nav_cbfi || null;
      var disc = (nav && px > 0) ? ((px - nav) / nav) * 100 : null;
      return {
        ticker: r.ticker,
        yahoo: r.yahoo,
        nombre: r.nombre,
        sector: r.sector,
        px: px,
        chg1d: lq.changePct != null ? lq.changePct : null,
        nav: nav,
        disc: disc,
        yNeto: yNeto
      };
    }).sort(function (a, b) { return b.yNeto - a.yNeto; });
  }

  /* ---------------- 3. PANEL PERSONALIZADO TABULAR (TIKR) ---------------- */
  function renderTikrPanel() {
    var host = document.getElementById('hm-tikr-body');
    var cta = document.getElementById('hm-tikr-cta');
    if (!host || !state.overview) return;

    document.querySelectorAll('[data-tikr-tab]').forEach(function (b) {
      var on = b.getAttribute('data-tikr-tab') === state.tikrTab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (cta) {
      if (state.tikrTab === 'fibras') { cta.href = 'fibras.html'; cta.textContent = 'Abrir Fibrómetro (23)'; }
      else if (state.tikrTab === 'watchlist') { cta.href = 'watchlist.html'; cta.textContent = 'Administrar Watchlist'; }
      else { cta.href = 'comparador.html'; cta.textContent = 'Comparar emisoras'; }
    }

    if (state.tikrTab === 'fibras' && state.fibrasBase.length) {
      var topFib = computeFibrasRanked().slice(0, 6);

      host.innerHTML = '<table class="hm-tbl"><thead><tr>' +
        '<th>FIBRA</th><th>Precio</th><th>1D</th><th>NAV x CBFI</th><th>Desc. / Prem.</th><th>Yield Neto</th>' +
      '</tr></thead><tbody>' + topFib.map(function (f) {
        var dCls = f.disc == null ? 'hm-muted' : (f.disc <= 0 ? 'hm-pos' : 'hm-neg');
        return '<tr data-go="fibras.html">' +
          '<td><span class="hm-tbl-sym">' + esc(f.ticker) + '</span><span class="hm-tbl-name">' + esc(f.nombre) + ' · ' + esc(f.sector) + '</span></td>' +
          '<td class="num">' + fmtPrice(f.px, 'MXN') + '</td>' +
          '<td class="num ' + colorClass(f.chg1d) + '" style="font-weight:700">' + fmtSignedPct(f.chg1d, 2) + '</td>' +
          '<td class="num">' + fmtPrice(f.nav, 'MXN') + '</td>' +
          '<td class="num ' + dCls + '" style="font-weight:700">' + fmtSignedPct(f.disc, 1) + '</td>' +
          '<td class="num hm-pos" style="font-weight:800">' + f.yNeto.toFixed(2) + '%</td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
    } else {
      var list = (state.overview.lists && state.overview.lists[state.tikrTab]) || [];
      if (!list.length) {
        host.innerHTML = '<div style="padding:20px;font-size:0.84rem;color:var(--ink-muted)">Sin cotizaciones disponibles en esta lista.</div>';
        return;
      }
      host.innerHTML = '<table class="hm-tbl"><thead><tr>' +
        '<th>Emisora</th><th>Precio</th><th>1D</th><th>1A</th><th>Cap. Mercado</th><th>Máx. 52S</th><th>P/E</th>' +
      '</tr></thead><tbody>' + list.map(function (r) {
        return '<tr data-go="analizar.html?ticker=' + encodeURIComponent(r.symbol) + '">' +
          '<td><span class="hm-tbl-sym">' + esc(r.symbol) + '</span><span class="hm-tbl-name">' + esc(r.name) + '</span></td>' +
          '<td class="num" style="font-weight:700">' + fmtPrice(r.price, r.currency) + '</td>' +
          '<td class="num ' + colorClass(r.changePct) + '" style="font-weight:700">' + fmtSignedPct(r.changePct, 2) + '</td>' +
          '<td class="num ' + colorClass(r.ret1y) + '" style="font-weight:700">' + fmtSignedPct(r.ret1y, 1) + '</td>' +
          '<td class="num">' + fmtCap(r.marketCap) + '</td>' +
          '<td class="num">' + fmtPrice(r.high52, r.currency) + '</td>' +
          '<td class="num">' + (r.pe != null ? r.pe.toFixed(1) + 'x' : '—') + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
    }

    host.querySelectorAll('tr[data-go]').forEach(function (tr) {
      tr.addEventListener('click', function () { global.location.href = tr.getAttribute('data-go'); });
    });
  }

  /* ---------------- 4. PULSO DE MERCADOS (TARJETAS 2x2 TRADINGVIEW + GBM) ---------------- */
  function buildMiniSparkSvg(spark, uid) {
    if (!spark || !spark.points || spark.points.length < 2) return '';
    var pts = spark.points;
    var vals = pts.map(function (p) { return p.c; });
    var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals);
    var span = (maxV - minV) || 1;
    var W = 440, H = 74, pad = 4;
    var xAt = function (i) { return pad + (i / (pts.length - 1)) * (W - pad * 2); };
    var yAt = function (v) { return pad + (H - pad * 2) - ((v - minV) / span) * (H - pad * 2); };
    var col = (spark.pct1m || 0) >= 0 ? '#10B981' : '#EF4444';
    var dLine = pts.map(function (p, i) { return (i === 0 ? 'M' : 'L') + xAt(i).toFixed(1) + ',' + yAt(p.c).toFixed(1); }).join(' ');
    var dArea = dLine + ' L' + xAt(pts.length - 1).toFixed(1) + ',' + (H - pad) + ' L' + pad + ',' + (H - pad) + ' Z';
    return '<div class="hm-spark-wrap"><svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + col + '" stop-opacity="0.28"/>' +
        '<stop offset="100%" stop-color="' + col + '" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      '<path d="' + dArea + '" fill="url(#' + uid + ')"/>' +
      '<path d="' + dLine + '" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg></div>';
  }

  function renderPulseCards() {
    var ov = state.overview;
    if (!ov) return;

    // Card A: Principales Índices
    var idxHost = document.getElementById('hm-indices-list');
    if (idxHost && ov.indices) {
      idxHost.innerHTML = ov.indices.map(function (it) {
        return '<a class="hm-idx-row" href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '">' +
          '<div class="hm-idx-left">' +
            '<span class="hm-emblem hm-emblem-sm" style="background:' + it.color + '">' + esc(it.short) + '</span>' +
            '<div>' +
              '<div style="font-weight:700;font-size:0.86rem">' + esc(it.name) + '</div>' +
              '<span class="hm-tag-pill">' + esc(it.tag) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="hm-idx-right">' +
            '<div style="font-weight:800;font-size:0.88rem">' + fmtNum(it.price, 2) + ' <span style="font-size:0.68rem;color:var(--ink-muted)">PTS</span></div>' +
            '<div class="' + colorClass(it.changePct) + '" style="font-size:0.78rem;font-weight:700">' + fmtSignedPct(it.changePct, 2) + '</div>' +
          '</div>' +
        '</a>';
      }).join('');
    }

    // Card B: Fibrómetro México (Sparkline FIBRATC14 + Barra CETES + Top 3 usando la MISMA fuente viva que TIKR)
    var fibHost = document.getElementById('hm-fibras-card-body');
    if (fibHost) {
      var spF = ov.sparks && ov.sparks.fibraIdx;
      var cetes = 6.20;
      var scored = computeFibrasRanked();

      var beat = scored.filter(function (x) { return x.yNeto >= cetes; }).length;
      var mod = scored.filter(function (x) { return x.yNeto >= 3.0 && x.yNeto < cetes; }).length;
      var low = Math.max(0, scored.length - beat - mod);
      var tot = scored.length || 1;

      fibHost.innerHTML =
        '<div style="display:flex;align-items:baseline;gap:10px;margin-bottom:4px;flex-wrap:wrap">' +
          '<strong class="num" style="font-family:var(--font-mono);font-size:1.25rem">' + (spF ? fmtPrice(spF.price, 'MXN') : '—') + '</strong>' +
          '<span class="num ' + colorClass(spF ? spF.pct1m : null) + '" style="font-family:var(--font-mono);font-size:0.82rem;font-weight:700">' + (spF ? (fmtSignedPct(spF.pct1m, 2) + ' (1M)') : '') + '</span>' +
          '<span class="hm-tag-pill">ETF FIBRATC14</span>' +
        '</div>' +
        buildMiniSparkSvg(spF, 'hmFibSpark') +
        '<div class="hm-share-legend">' +
          '<span><strong style="color:var(--sig-green)">' + beat + '</strong> ≥ CETES ' + cetes.toFixed(1) + '%</span>' +
          '<span><strong style="color:var(--sig-blue)">' + mod + '</strong> Moderado</span>' +
          '<span><strong style="color:var(--ink-muted)">' + low + '</strong> Bajo (' + scored.length + ' reg.)</span>' +
        '</div>' +
        '<div class="hm-share-bar" aria-label="Distribución de Yield Neto de FIBRAs regulares frente a CETES">' +
          '<div class="hm-share-seg" style="width:' + ((beat / tot) * 100).toFixed(1) + '%;background:var(--sig-green)"></div>' +
          '<div class="hm-share-seg" style="width:' + ((mod / tot) * 100).toFixed(1) + '%;background:var(--sig-blue)"></div>' +
          '<div class="hm-share-seg" style="width:' + ((low / tot) * 100).toFixed(1) + '%;background:var(--border-strong)"></div>' +
        '</div>' +
        '<div class="hm-idx-list">' + scored.slice(0, 3).map(function (f, i) {
          return '<a class="hm-idx-row" href="fibras.html">' +
            '<div class="hm-idx-left">' +
              '<span class="hm-emblem hm-emblem-sm" style="background:' + (i === 0 ? '#059669' : '#0284C7') + '">#' + (i + 1) + '</span>' +
              '<div><div style="font-weight:700;font-size:0.84rem;font-family:var(--font-mono)">' + esc(f.ticker) + '</div><div style="font-size:0.72rem;color:var(--ink-muted)">' + esc(f.nombre) + '</div></div>' +
            '</div>' +
            '<div class="hm-idx-right">' +
              '<div class="hm-pos" style="font-weight:800;font-size:0.86rem">' + f.yNeto.toFixed(2) + '% neto</div>' +
              '<div style="font-size:0.72rem;color:var(--ink-muted)">NAV ' + fmtSignedPct(f.disc, 1) + '</div>' +
            '</div>' +
          '</a>';
        }).join('') + '</div>';
    }

    // Card C: Divisas, Materias Primas y Tasas (Sparkline USD/MXN + Macro rows)
    var macroHost = document.getElementById('hm-macro-card-body');
    if (macroHost && ov.macro) {
      var spFx = ov.sparks && ov.sparks.usdMxn;
      var rest = ov.macro.filter(function (m) { return m.symbol !== 'MXN=X'; });
      macroHost.innerHTML =
        '<div style="display:flex;align-items:baseline;gap:10px;margin-bottom:4px">' +
          '<strong class="num" style="font-family:var(--font-mono);font-size:1.25rem">' + (spFx ? ('$' + fmtNum(spFx.price, 2) + ' MXN') : '—') + '</strong>' +
          '<span class="num ' + colorClass(spFx ? spFx.pct1m : null) + '" style="font-family:var(--font-mono);font-size:0.82rem;font-weight:700">' + (spFx ? (fmtSignedPct(spFx.pct1m, 2) + ' (1M)') : '') + '</span>' +
          '<span class="hm-tag-pill">USD/MXN</span>' +
        '</div>' +
        buildMiniSparkSvg(spFx, 'hmFxSpark') +
        '<div class="hm-idx-list">' + rest.map(function (m) {
          return '<a class="hm-idx-row" href="analizar.html?ticker=' + encodeURIComponent(m.symbol) + '">' +
            '<div class="hm-idx-left">' +
              '<span class="hm-emblem hm-emblem-sm" style="background:' + m.color + '">' + esc(m.short) + '</span>' +
              '<div><div style="font-weight:700;font-size:0.84rem">' + esc(m.name) + '</div><span class="hm-tag-pill">' + esc(m.tag) + '</span></div>' +
            '</div>' +
            '<div class="hm-idx-right">' +
              '<div style="font-weight:800;font-size:0.86rem">' + fmtNum(m.price, 2) + ' <span style="font-size:0.68rem;color:var(--ink-muted)">' + esc(m.unit) + '</span></div>' +
              '<div class="' + colorClass(m.changePct) + '" style="font-size:0.76rem;font-weight:700">' + fmtSignedPct(m.changePct, 2) + '</div>' +
            '</div>' +
          '</a>';
        }).join('') + '</div>';
    }
  }

  function renderHeroDevice() {
    var ov = state.overview;
    if (!ov) return;
    var spx = (ov.indices || []).find(function (x) { return x.symbol === '^GSPC'; });
    var ipc = (ov.indices || []).find(function (x) { return x.symbol === '^MXX'; });
    var usd = (ov.macro || []).find(function (x) { return x.symbol === 'MXN=X'; });
    var fib = ov.fibraIdx;
    var topFib = state.fibrasBase.length ? computeFibrasRanked()[0] : null;

    var spxEl = document.getElementById('hm-dev-spx');
    var chgEl = document.getElementById('hm-dev-spx-chg');
    var rowsEl = document.getElementById('hm-dev-rows');
    if (spxEl && spx && spx.price != null) spxEl.textContent = fmtNum(spx.price, 2) + ' pts';
    if (chgEl && spx && spx.changePct != null) {
      var up = spx.changePct >= 0;
      chgEl.innerHTML = '<span style="color:' + (up ? '#34D399' : '#F87171') + ';font-weight:700">' + fmtSignedPct(spx.changePct, 2) + '</span><span style="color:#94A3B8">hoy</span>';
    }
    if (rowsEl) {
      var items = [
        { lbl: 'IPC México', val: ipc && ipc.price != null ? fmtNum(ipc.price, 0) : '—', sub: ipc ? fmtSignedPct(ipc.changePct, 2) : '', up: ipc && (ipc.changePct || 0) >= 0, href: 'mapa.html' },
        { lbl: 'FIBRAs IDX', val: fib && fib.price != null ? fmtPrice(fib.price, 'MXN') : '—', sub: fib ? fmtSignedPct(fib.changePct, 2) : '', up: fib && (fib.changePct || 0) >= 0, href: 'fibras.html' },
        { lbl: 'USD / MXN', val: usd && usd.price != null ? ('$' + fmtNum(usd.price, 2)) : '—', sub: usd ? fmtSignedPct(usd.changePct, 2) : '', up: usd && (usd.changePct || 0) >= 0, href: 'fibras.html' }
      ];
      if (topFib) {
        items.push({ lbl: topFib.ticker + ' (Top)', val: topFib.yNeto.toFixed(2) + '%', sub: 'neto', up: true, href: 'fibras.html' });
      }
      rowsEl.innerHTML = items.map(function (it) {
        return '<a class="hm-dev-row" href="' + it.href + '">' +
          '<span style="font-weight:700;color:#E2E8F0">' + esc(it.lbl) + '</span>' +
          '<span class="num" style="font-family:var(--font-mono);display:inline-flex;gap:7px;align-items:center">' +
            '<strong style="color:#FFFFFF">' + esc(it.val) + '</strong>' +
            '<span style="font-size:0.71rem;font-weight:700;color:' + (it.up ? '#34D399' : '#F87171') + '">' + esc(it.sub) + '</span>' +
          '</span>' +
        '</a>';
      }).join('');
    }
  }

  /* ---------------- 5. FRANJA ACADEMIA + BUSCADOR PORTADA ---------------- */
  function paintAcademyStrip(st) {
    var bdg = document.getElementById('hm-acad-badge');
    var pills = document.getElementById('hm-acad-pills');
    var passed = [1, 2, 3, 4].filter(function (n) { return st.unitExams[n] && st.unitExams[n].passed; }).length;
    if (bdg) bdg.textContent = passed + ' / 4 niveles · ' + (st.xp || 0) + ' XP';
    if (pills) {
      var levels = [
        { n: 1, t: 'Nivel 1 · Negocio', href: 'unidad-1.html' },
        { n: 2, t: 'Nivel 2 · Resultados', href: 'unidad-2.html' },
        { n: 3, t: 'Nivel 3 · Semáforos', href: 'unidad-3.html' },
        { n: 4, t: 'Nivel 4 · Valuación', href: 'unidad-4.html' }
      ];
      pills.innerHTML = levels.map(function (lv) {
        var unlocked = global.FundamentaState.canAccessUnit(lv.n);
        var ex = st.unitExams[lv.n] || {};
        var dotCol = ex.passed ? 'var(--sig-green)' : (unlocked ? 'var(--sig-blue)' : 'var(--border-strong)');
        return '<a class="hm-acad-chip" href="' + lv.href + '"><span style="width:7px;height:7px;border-radius:50%;background:' + dotCol + '"></span>' + lv.t + '</a>';
      }).join('');
    }
  }

  function wireSearch() {
    var inp = document.getElementById('home-search-input');
    var dd = document.getElementById('home-search-dd');
    var form = document.getElementById('home-hero-search');
    var tmr = null;
    if (inp && dd) {
      inp.addEventListener('input', function () {
        clearTimeout(tmr);
        var v = inp.value.trim();
        if (!v || global.location.protocol === 'file:') { dd.classList.remove('open'); return; }
        tmr = setTimeout(function () {
          global.fetch('/api/search?q=' + encodeURIComponent(v)).then(function (r) { return r.json(); }).then(function (d) {
            var items = d.results || [];
            if (!items.length) { dd.classList.remove('open'); return; }
            dd.innerHTML = items.slice(0, 10).map(function (it) {
              return '<a class="term-dd-item" href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '" style="text-decoration:none">' +
                '<div style="display:flex;gap:8px;align-items:center;min-width:0"><span class="term-dd-sym">' + esc(it.symbol) + '</span><span class="term-dd-name">' + esc(it.name) + '</span></div>' +
                '<span class="sig ' + (it.market === 'BMV México' ? 'sig-green' : 'sig-blue') + '" style="font-size:0.66rem">' + esc(it.market || '') + '</span>' +
              '</a>';
            }).join('');
            dd.classList.add('open');
          }).catch(function () {});
        }, 160);
      });
      document.addEventListener('click', function (ev) { if (!ev.target.closest('#home-hero-search')) dd.classList.remove('open'); });
    }
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = (inp && inp.value || '').trim().toUpperCase();
        if (v) global.location.href = 'analizar.html?ticker=' + encodeURIComponent(v);
      });
    }
  }

  function init() {
    try { if (global.FundamentaInvestCalc) global.FundamentaInvestCalc.init('home-invest-calc'); } catch (e) {}
    wireSearch();

    var st = global.FundamentaState.get();
    paintAcademyStrip(st);
    global.addEventListener('fundamenta:statechange', function (ev) { paintAcademyStrip(ev.detail); });

    document.querySelectorAll('[data-stage-sym]').forEach(function (b) {
      b.addEventListener('click', function () { loadStageChart(b.getAttribute('data-stage-sym'), state.stageRange); });
    });
    document.querySelectorAll('[data-stage-range]').forEach(function (b) {
      b.addEventListener('click', function () { loadStageChart(state.stageSymbol, b.getAttribute('data-stage-range')); });
    });
    document.querySelectorAll('[data-tikr-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.tikrTab = b.getAttribute('data-tikr-tab'); renderTikrPanel(); });
    });

    // Cargar base de FIBRAs + Overview en vivo + Gráfica protagonista en paralelo
    var wlParam = (st.watchlist && st.watchlist.length) ? st.watchlist.slice(0, 8).join(',') : 'AAPL,NVDA,MU,WALMEX.MX,FUNO11.MX,FCFE18.MX';

    global.fetch('data/fibras-base.json').then(function (r) { return r.json(); }).then(function (j) {
      state.fibrasBase = (j && j.fibras) || [];
      if (state.overview) { renderHeroDevice(); renderPulseCards(); renderTikrPanel(); }
    }).catch(function () {});

    loadStageChart(state.stageSymbol, state.stageRange);

    if (global.location.protocol !== 'file:') {
      global.fetch('/api/market-overview?watchlist=' + encodeURIComponent(wlParam))
        .then(function (r) { return r.json(); })
        .then(function (ov) {
          state.overview = ov;
          var metaEl = document.getElementById('hm-live-time');
          if (metaEl && ov.fetchedAt) {
            var tStr = new Date(ov.fetchedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
            metaEl.textContent = 'En vivo · ' + tStr;
          }
          renderHeroDevice();
          renderSideWatchlist();
          renderTikrPanel();
          renderPulseCards();
        })
        .catch(function () {
          var metaEl = document.getElementById('hm-live-time');
          if (metaEl) metaEl.textContent = 'Modo sin conexión';
        });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
