/* ==========================================================================
   FUNDAMENTA 2.0 · Watchlist Personalizada y Calendario (Estilo InvestingPro)
   Soporta múltiples listas locales, EE. UU. + BMV México, 4 vistas, ordenamiento,
   exportación CSV y Calendario de Earnings (Finnhub) + Macro (Fed & Banxico).
   ========================================================================== */
(function (global) {
  'use strict';

  var CUSTOM_LISTS_KEY = 'fundamenta_custom_lists_v1';

  var PRESET_LISTS = {
    bmv: {
      name: 'BMV México · Líderes (.MX)',
      tickers: ['WALMEX.MX', 'AMXB.MX', 'GMEXICOB.MX', 'GFNORTEO.MX', 'FEMSAUBD.MX', 'BIMBOA.MX', 'CEMEXCPO.MX', 'GAPB.MX']
    },
    tech: {
      name: 'Semiconductores e IA (EE. UU.)',
      tickers: ['NVDA', 'MU', 'AAPL', 'MSFT', 'GOOGL', 'META', 'PANW', 'TSM', 'AVGO', 'PLTR']
    }
  };

  var state = {
    activeListId: 'main', // 'main' (FundamentaState.watchlist) | 'bmv' | 'tech' | custom id
    view: 'market', // 'market' | 'risk' | 'profit' | 'signals'
    marketFilter: 'all',
    textFilter: '',
    sortKey: 'marketCap',
    sortDir: -1,
    rows: [],
    calTab: 'all',
    calData: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadCustomLists() {
    try {
      var raw = global.localStorage.getItem(CUSTOM_LISTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveCustomLists(obj) {
    try { global.localStorage.setItem(CUSTOM_LISTS_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  function getAllLists() {
    var st = global.FundamentaState.get();
    var mainTickers = (st.watchlist && st.watchlist.length) ? st.watchlist : ['AAPL', 'MU', 'GOOGL', 'WALMEX.MX', 'AMXB.MX'];
    var lists = {
      main: { id: 'main', name: 'Mi Watchlist (sincronizada)', tickers: mainTickers, editable: true, deletable: false },
      bmv: { id: 'bmv', name: PRESET_LISTS.bmv.name, tickers: PRESET_LISTS.bmv.tickers.slice(), editable: false, deletable: false },
      tech: { id: 'tech', name: PRESET_LISTS.tech.name, tickers: PRESET_LISTS.tech.tickers.slice(), editable: false, deletable: false }
    };
    var custom = loadCustomLists();
    Object.keys(custom).forEach(function (k) {
      lists[k] = { id: k, name: custom[k].name, tickers: custom[k].tickers || [], editable: true, deletable: true };
    });
    return lists;
  }

  function getActiveList() {
    var all = getAllLists();
    if (!all[state.activeListId]) state.activeListId = 'main';
    return all[state.activeListId];
  }

  function addTickerToActive(sym) {
    var s = String(sym || '').trim().toUpperCase().replace(/[^A-Z0-9.\-^&]/g, '');
    if (!s) return;
    var active = getActiveList();
    if (!active.editable) {
      // Si estaba en una lista preset, agregar a Mi Watchlist y cambiar a ella
      state.activeListId = 'main';
      active = getActiveList();
    }
    if (active.id === 'main') {
      if (active.tickers.indexOf(s) < 0) global.FundamentaState.toggleWatchlist(s);
    } else {
      var custom = loadCustomLists();
      if (custom[active.id]) {
        if (custom[active.id].tickers.indexOf(s) < 0) custom[active.id].tickers.unshift(s);
        saveCustomLists(custom);
      }
    }
    renderListSelector();
    loadWatchlistData();
  }

  function removeTickerFromActive(sym) {
    var active = getActiveList();
    if (!active.editable) return;
    if (active.id === 'main') {
      global.FundamentaState.toggleWatchlist(sym);
    } else {
      var custom = loadCustomLists();
      if (custom[active.id]) {
        custom[active.id].tickers = (custom[active.id].tickers || []).filter(function (t) { return t !== sym; });
        saveCustomLists(custom);
      }
    }
    loadWatchlistData();
  }

  function fmtPrice(v, cur) {
    if (v == null || !isFinite(v)) return '—';
    return (cur === 'MXN' ? 'MX$' : '$') + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtCompact(v, cur) {
    if (v == null || !isFinite(v)) return '—';
    var sym = cur === 'MXN' ? 'MX$' : '$';
    var a = Math.abs(v);
    if (a >= 1e12) return sym + (v / 1e12).toFixed(2) + 'T';
    if (a >= 1e9) return sym + (v / 1e9).toFixed(1) + 'B';
    if (a >= 1e6) return sym + (v / 1e6).toFixed(0) + 'M';
    return sym + v.toFixed(0);
  }

  function fmtPct(v, plus) {
    if (v == null || !isFinite(v)) return '—';
    return (plus && v > 0 ? '+' : '') + v.toFixed(1) + '%';
  }

  function renderListSelector() {
    var sel = document.getElementById('wl-list-select');
    var delBtn = document.getElementById('wl-del-list');
    if (!sel) return;
    var all = getAllLists();
    sel.innerHTML = Object.values(all).map(function (l) {
      return '<option value="' + esc(l.id) + '"' + (l.id === state.activeListId ? ' selected' : '') + '>' + esc(l.name) + ' (' + l.tickers.length + ')</option>';
    }).join('');
    if (delBtn) delBtn.style.display = all[state.activeListId] && all[state.activeListId].deletable ? 'inline-flex' : 'none';
  }

  function loadWatchlistData() {
    var host = document.getElementById('wl-table-host');
    var meta = document.getElementById('wl-meta');
    if (!host) return;
    var active = getActiveList();

    if (global.location.protocol === 'file:') {
      host.innerHTML = '<div class="card"><span class="sig sig-amber">Requiere servidor / Netlify</span><h3 style="margin-top:8px">Watchlist en vivo</h3><p style="margin:0">Ábrelo desde <code>https://fundamenta-academia.netlify.app/watchlist.html</code> o ejecuta <code>npm run dev</code> localmente.</p></div>';
      return;
    }

    if (!active.tickers.length) {
      host.innerHTML = '<div class="card"><p style="margin:0">Esta lista está vacía. Agrega un ticker arriba (por ejemplo <code>AAPL</code> o <code>WALMEX.MX</code>).</p></div>';
      state.rows = [];
      return;
    }

    host.innerHTML = '<div class="term-loading"><span class="eyebrow" style="justify-content:center">Consultando cotizaciones y ratios…</span><h3 style="margin:6px 0">Cargando ' + active.tickers.length + ' emisoras</h3></div>';

    global.fetch('/api/watchlist?tickers=' + encodeURIComponent(active.tickers.join(',')))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        state.rows = data.rows || [];
        var returnedMap = {};
        state.rows.forEach(function (r) { returnedMap[String(r.symbol || '').toUpperCase()] = true; });
        state.missingTickers = active.tickers.filter(function (t) { return !returnedMap[String(t).toUpperCase()]; });
        if (meta && data.fetchedAt) {
          var cntTxt = state.missingTickers.length
            ? (state.rows.length + ' de ' + active.tickers.length + ' cotizados')
            : (state.rows.length + ' emisoras');
          meta.textContent = cntTxt + ' · Corte ' + new Date(data.fetchedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
        }
        renderListSelector();
        paintTable();
      })
      .catch(function () {
        host.innerHTML = '<div class="card"><p style="margin:0">No se pudo actualizar la watchlist en este momento.</p></div>';
      });
  }

  function getColumnsForView() {
    if (state.view === 'risk') {
      return [
        { key: 'price', lbl: 'Precio', fmt: function (r) { return fmtPrice(r.price, r.currency); } },
        { key: 'pctHigh52', lbl: 'vs. Máx 52s', fmt: function (r) { return fmtPct(r.pctHigh52, false); } },
        { key: 'peTrailing', lbl: 'P/E', fmt: function (r) { return r.peTrailing != null ? r.peTrailing + 'x' : '—'; } },
        { key: 'peForward', lbl: 'P/E Fwd', fmt: function (r) { return r.peForward != null ? r.peForward + 'x' : '—'; } },
        { key: 'priceToBook', lbl: 'P/Valor Libros', fmt: function (r) { return r.priceToBook != null ? r.priceToBook + 'x' : '—'; } },
        { key: 'beta', lbl: 'Beta 5a', fmt: function (r) { return r.beta != null ? r.beta.toFixed(2) : '—'; } }
      ];
    }
    if (state.view === 'profit') {
      return [
        { key: 'grossMargin', lbl: 'Margen Bruto', fmt: function (r) { return fmtPct(r.grossMargin, false); } },
        { key: 'ebitMargin', lbl: 'Margen EBIT', fmt: function (r) { return fmtPct(r.ebitMargin, false); } },
        { key: 'roe', lbl: 'ROE', fmt: function (r) { return fmtPct(r.roe, false); } },
        { key: 'revGrowth', lbl: 'Crec. Ing. YoY', fmt: function (r) { return fmtPct(r.revGrowth, true); } },
        { key: 'ret1y', lbl: 'Retorno 1A', fmt: function (r) { return fmtPct(r.ret1y, true); }, colorSign: true }
      ];
    }
    if (state.view === 'signals') {
      return [
        { key: 'peTrailing', lbl: 'Semáforo P/E', html: function (r) {
          if (r.peTrailing == null) return '<span class="sig sig-neutral"><span class="sig-dot sig-dot-neutral"></span> N/D</span>';
          if (r.peTrailing <= 0) return '<span class="sig sig-red"><span class="sig-dot sig-dot-red"></span> Pérdidas</span>';
          if (r.peTrailing < 30) return '<span class="sig sig-green"><span class="sig-dot sig-dot-green"></span> ' + r.peTrailing + 'x</span>';
          if (r.peTrailing <= 40) return '<span class="sig sig-amber"><span class="sig-dot sig-dot-amber"></span> ' + r.peTrailing + 'x</span>';
          return '<span class="sig sig-red"><span class="sig-dot sig-dot-red"></span> ' + r.peTrailing + 'x</span>';
        }},
        { key: 'ebitMargin', lbl: 'EBIT (>20%)', html: function (r) {
          if (r.ebitMargin == null) return '<span class="sig sig-neutral"><span class="sig-dot sig-dot-neutral"></span> N/D</span>';
          var cls = r.ebitMargin > 20 ? 'sig-blue' : (r.ebitMargin >= 10 ? 'sig-green' : (r.ebitMargin >= 0 ? 'sig-amber' : 'sig-red'));
          return '<span class="sig ' + cls + '">' + r.ebitMargin + '%</span>';
        }},
        { key: 'roe', lbl: 'ROE (>15%)', html: function (r) {
          if (r.roe == null) return '<span class="sig sig-neutral"><span class="sig-dot sig-dot-neutral"></span> N/D</span>';
          var cls = r.roe > 15 ? 'sig-blue' : (r.roe >= 8 ? 'sig-green' : (r.roe >= 0 ? 'sig-amber' : 'sig-red'));
          return '<span class="sig ' + cls + '">' + r.roe + '%' + (r.roe > 60 ? '*' : '') + '</span>';
        }},
        { key: 'beta', lbl: 'Volatilidad (Beta)', html: function (r) {
          if (r.beta == null) return '<span class="sig sig-neutral"><span class="sig-dot sig-dot-neutral"></span> N/D</span>';
          var cls = r.beta < 1 ? 'sig-green' : (r.beta <= 1.5 ? 'sig-amber' : 'sig-red');
          return '<span class="sig ' + cls + '">' + r.beta.toFixed(2) + '</span>';
        }},
        { key: 'signal', lbl: 'Lectura rápida', html: function (r) {
          var cleanLbl = String((r.signal && r.signal.label) || '—').replace(/^[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/u, '').trim();
          var col = (r.signal && r.signal.color) ? r.signal.color : 'neutral';
          return '<span class="sig sig-' + esc(col) + '"><span class="sig-dot sig-dot-' + esc(col) + '"></span> ' + esc(cleanLbl) + '</span>';
        }}
      ];
    }
    // Vista Mercado (default estilo InvestingPro)
    return [
      { key: 'price', lbl: 'Precio', fmt: function (r) { return fmtPrice(r.price, r.currency); } },
      { key: 'change1d', lbl: 'Var. 1D', fmt: function (r) { return fmtPct(r.change1d, true); }, colorSign: true },
      { key: 'marketCap', lbl: 'Cap. Mercado', fmt: function (r) { return fmtCompact(r.marketCap, r.currency); } },
      { key: 'divYield', lbl: 'Dividendo %', fmt: function (r) { return r.divYield != null ? r.divYield.toFixed(2) + '%' : '0.00%'; } },
      { key: 'rsi14', lbl: 'RSI (14d)', fmt: function (r) { return r.rsi14 != null ? r.rsi14.toFixed(1) : '—'; } },
      { key: 'peTrailing', lbl: 'P/E', fmt: function (r) { return r.peTrailing != null ? r.peTrailing + 'x' : '—'; } },
      { key: 'nextEarnings', lbl: 'Próx. reporte', fmt: function (r) { return r.nextEarnings || '—'; } }
    ];
  }

  function paintTable() {
    var host = document.getElementById('wl-table-host');
    if (!host) return;
    var active = getActiveList();
    var term = (state.textFilter || '').trim().toLowerCase();

    var filtered = state.rows.filter(function (r) {
      if (state.marketFilter !== 'all' && r.market !== state.marketFilter) return false;
      if (term && (r.symbol + ' ' + r.name + ' ' + r.sector).toLowerCase().indexOf(term) < 0) return false;
      return true;
    });

    filtered.sort(function (a, b) {
      var av = a[state.sortKey], bv = b[state.sortKey];
      if (typeof av === 'string' || typeof bv === 'string') {
        return String(av || '').localeCompare(String(bv || '')) * state.sortDir;
      }
      var na = av == null ? -Infinity : Number(av);
      var nb = bv == null ? -Infinity : Number(bv);
      return (na - nb) * state.sortDir;
    });

    if (!filtered.length) {
      host.innerHTML = '<div class="card"><p style="margin:0">No hay empresas que coincidan con el filtro seleccionado.</p></div>';
      return;
    }

    var cols = getColumnsForView();
    var arrow = function (k) { return state.sortKey === k ? (state.sortDir > 0 ? ' ▲' : ' ▼') : ''; };

    host.innerHTML =
      '<div class="table-wrap"><table><thead><tr>' +
        '<th class="wl-th-sort" data-sort="symbol">Empresa' + arrow('symbol') + '</th>' +
        cols.map(function (c) {
          return '<th class="wl-th-sort" data-sort="' + esc(c.key) + '" style="text-align:right">' + esc(c.lbl) + arrow(c.key) + '</th>';
        }).join('') +
        '<th style="text-align:right">Acciones</th>' +
      '</tr></thead><tbody>' +
        filtered.map(function (r) {
          return '<tr>' +
            '<td>' +
              '<div style="display:flex;align-items:center;gap:8px">' +
                '<a href="analizar.html?ticker=' + encodeURIComponent(r.symbol) + '" style="font-family:var(--font-mono);font-weight:800;text-decoration:none">' + esc(r.symbol) + '</a>' +
                '<span class="sig ' + (r.market === 'BMV México' ? 'sig-green' : 'sig-blue') + '" style="font-size:0.65rem;padding:1px 6px">' + (r.market === 'BMV México' ? 'BMV' : 'US') + '</span>' +
              '</div>' +
              '<div style="font-size:0.78rem;color:var(--ink-muted)">' + esc(r.name) + '</div>' +
            '</td>' +
            cols.map(function (c) {
              if (c.html) return '<td style="text-align:right">' + c.html(r) + '</td>';
              var v = r[c.key];
              var cls = 'td-num';
              if (c.colorSign && v != null) cls += (v >= 0 ? ' wl-pos' : ' wl-neg');
              return '<td class="' + cls + '">' + esc(c.fmt(r)) + '</td>';
            }).join('') +
            '<td style="text-align:right;white-space:nowrap">' +
              '<a class="btn btn-ghost btn-sm" href="analizar.html?ticker=' + encodeURIComponent(r.symbol) + '" style="padding:4px 8px">Analizar →</a>' +
              (active.editable ? ' <button type="button" class="btn btn-ghost btn-sm" data-wl-rm="' + esc(r.symbol) + '" aria-label="Quitar ' + esc(r.symbol) + '" style="padding:4px 7px;color:var(--sig-red)">✕</button>' : '') +
            '</td>' +
          '</tr>';
        }).join('') +
      '</tbody></table></div>' +
      ((state.missingTickers && state.missingTickers.length) ? (
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding:9px 12px;border-radius:8px;background:var(--bg-subtle);border:1px solid var(--border);font-size:0.8rem">' +
          '<span style="color:var(--ink-muted)">Sin cotización disponible para: <strong style="color:var(--ink)">' + esc(state.missingTickers.join(', ')) + '</strong></span>' +
          (active.editable ? '<button type="button" class="btn btn-ghost btn-sm" id="wl-clean-missing" style="padding:3px 9px">Quitar sin cotización</button>' : '') +
        '</div>'
      ) : '');

    var cleanBtn = host.querySelector('#wl-clean-missing');
    if (cleanBtn) {
      cleanBtn.addEventListener('click', function () {
        (state.missingTickers || []).slice().forEach(function (sym) {
          if (active.id === 'main') global.FundamentaState.toggleWatchlist(sym);
          else {
            var custom = loadCustomLists();
            if (custom[active.id]) {
              custom[active.id].tickers = (custom[active.id].tickers || []).filter(function (t) { return t !== sym; });
              saveCustomLists(custom);
            }
          }
        });
        renderListSelector();
        loadWatchlistData();
      });
    }

    host.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (state.sortKey === k) state.sortDir *= -1;
        else { state.sortKey = k; state.sortDir = k === 'symbol' ? 1 : -1; }
        paintTable();
      });
    });

    host.querySelectorAll('[data-wl-rm]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeTickerFromActive(btn.getAttribute('data-wl-rm'));
      });
    });
  }

  /* ---------------- CALENDARIO DE RESULTADOS Y MACRO ---------------- */
  function loadCalendar() {
    var host = document.getElementById('cal-host');
    if (!host) return;
    if (global.location.protocol === 'file:') {
      host.innerHTML = '<div class="card"><p style="margin:0">El calendario de resultados en vivo requiere servidor / Netlify.</p></div>';
      return;
    }
    var st = global.FundamentaState.get();
    var syms = (st.watchlist || []).join(',');
    host.innerHTML = '<div class="term-loading"><span class="eyebrow" style="justify-content:center">Cargando calendario de resultados…</span></div>';
    global.fetch('/api/calendar?tickers=' + encodeURIComponent(syms))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        state.calData = data;
        paintCalendar();
      })
      .catch(function () {
        host.innerHTML = '<div class="card"><p style="margin:0">No se pudo cargar el calendario de resultados.</p></div>';
      });
  }

  function paintCalendar() {
    var host = document.getElementById('cal-host');
    var d = state.calData;
    if (!host || !d) return;

    if (state.calTab === 'macro') {
      host.innerHTML =
        '<div class="grid grid-2">' +
          (d.macro || []).map(function (m) {
            return '<article class="card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">' +
                '<span class="sig ' + (m.region === 'México' ? 'sig-green' : 'sig-blue') + '">' + esc(m.region) + '</span>' +
                '<span class="sig ' + (m.impact === 'Alto' ? 'sig-red' : 'sig-amber') + '">Impacto: ' + esc(m.impact) + '</span>' +
              '</div>' +
              '<h4 style="margin:0 0 4px">' + esc(m.event) + '</h4>' +
              '<p style="font-size:0.8rem;color:var(--ink-muted);margin:0 0 6px"><strong>Frecuencia:</strong> ' + esc(m.cadence) + '</p>' +
              '<p style="font-size:0.85rem;margin:0">' + esc(m.why) + '</p>' +
            '</article>';
          }).join('') +
        '</div>';
      return;
    }

    var list = d.earnings || [];
    if (state.calTab === 'mine') {
      list = list.filter(function (e) { return e.inWatchlist; });
    }

    if (!list.length) {
      host.innerHTML = '<div class="card"><p style="margin:0">' +
        (state.calTab === 'mine'
          ? 'Ninguna de las empresas de tu Watchlist de EE. UU. reporta en las próximas 3 semanas (' + esc(d.from) + ' a ' + esc(d.to) + ').'
          : 'Sin reportes programados en esta ventana (' + esc(d.from) + ' a ' + esc(d.to) + ').') +
      '</p></div>';
      return;
    }

    host.innerHTML =
      '<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Empresa</th><th>Horario</th><th>Trimestre</th><th style="text-align:right">BPA Estimado</th><th style="text-align:right">Ingresos Est.</th><th style="text-align:right">Terminal</th></tr></thead><tbody>' +
        list.map(function (e) {
          return '<tr style="' + (e.inWatchlist ? 'background:var(--brand-soft)' : '') + '">' +
            '<td class="num"><strong>' + esc(e.date) + '</strong></td>' +
            '<td><strong>' + esc(e.symbol) + '</strong> ' + (e.inWatchlist ? '<span class="sig sig-blue" style="font-size:0.68rem">★ Tu lista</span>' : '') + '</td>' +
            '<td style="font-size:0.82rem">' + esc(e.hour) + '</td>' +
            '<td style="font-size:0.82rem">' + esc(e.quarter || '—') + '</td>' +
            '<td class="td-num">' + (e.epsEstimate != null ? ('$' + Number(e.epsEstimate).toFixed(2)) : '—') + '</td>' +
            '<td class="td-num">' + (e.revenueEstimate != null ? fmtCompact(e.revenueEstimate, 'USD') : '—') + '</td>' +
            '<td style="text-align:right"><a class="btn btn-ghost btn-sm" href="analizar.html?ticker=' + encodeURIComponent(e.symbol) + '" style="padding:3px 8px">Ver →</a></td>' +
          '</tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<p style="font-size:0.78rem;color:var(--ink-muted);margin:8px 0 0">Ventana: ' + esc(d.from) + ' a ' + esc(d.to) + '.</p>';
  }

  /* ---------------- AUTOCOMPLETE AGREGAR TICKER ---------------- */
  function initAddAutocomplete() {
    var inp = document.getElementById('wl-add-input');
    var dd = document.getElementById('wl-add-dd');
    var btn = document.getElementById('wl-add-btn');
    if (!inp || !dd) return;

    var timer = null;
    function runSearch(q) {
      if (global.location.protocol === 'file:') return;
      global.fetch('/api/search?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (d) {
        var items = d.results || [];
        if (!items.length) { dd.classList.remove('open'); return; }
        dd.innerHTML = items.slice(0, 8).map(function (it) {
          return '<button type="button" class="term-dd-item" data-add-sym="' + esc(it.symbol) + '">' +
            '<span class="term-dd-sym">' + esc(it.symbol) + '</span>' +
            '<span class="term-dd-name">' + esc(it.name) + '</span>' +
          '</button>';
        }).join('');
        dd.classList.add('open');
        dd.querySelectorAll('[data-add-sym]').forEach(function (b) {
          b.addEventListener('click', function () {
            dd.classList.remove('open');
            inp.value = '';
            addTickerToActive(b.getAttribute('data-add-sym'));
          });
        });
      }).catch(function () {});
    }

    inp.addEventListener('input', function () {
      clearTimeout(timer);
      var v = inp.value.trim();
      if (!v) { dd.classList.remove('open'); return; }
      timer = setTimeout(function () { runSearch(v); }, 180);
    });
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        dd.classList.remove('open');
        if (inp.value.trim()) { addTickerToActive(inp.value.trim()); inp.value = ''; }
      }
    });
    if (btn) {
      btn.addEventListener('click', function () {
        dd.classList.remove('open');
        if (inp.value.trim()) { addTickerToActive(inp.value.trim()); inp.value = ''; }
      });
    }
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('.term-search-wrap')) dd.classList.remove('open');
    });
  }

  function exportCSV() {
    if (!state.rows.length) return;
    var hdr = 'Ticker,Nombre,Mercado,Moneda,Precio,Var1D%,MarketCap,P/E,P/E_Fwd,Beta,Div%,RSI14,MargenBruto%,MargenEBIT%,ROE%,CrecIng%,Retorno1A%';
    var lines = state.rows.map(function (r) {
      return [
        r.symbol, '"' + String(r.name || '').replace(/"/g, '""') + '"', r.market, r.currency,
        r.price, r.change1d, r.marketCap, r.peTrailing, r.peForward, r.beta, r.divYield,
        r.rsi14, r.grossMargin, r.ebitMargin, r.roe, r.revGrowth, r.ret1y
      ].map(function (x) { return x == null ? '' : x; }).join(',');
    });
    var blob = new Blob([[hdr].concat(lines).join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Fundamenta_Watchlist_' + state.activeListId + '.csv';
    a.click();
  }

  function init() {
    renderListSelector();
    initAddAutocomplete();

    var sel = document.getElementById('wl-list-select');
    if (sel) {
      sel.addEventListener('change', function () {
        state.activeListId = sel.value;
        renderListSelector();
        loadWatchlistData();
      });
    }

    var newBtn = document.getElementById('wl-new-list');
    if (newBtn) {
      newBtn.addEventListener('click', function () {
        var name = global.prompt('Nombre para tu nueva Watchlist (ej. Dividendos MX, Calidad US):');
        if (!name || !name.trim()) return;
        var id = 'wl_' + Date.now().toString(36);
        var custom = loadCustomLists();
        custom[id] = { name: name.trim(), tickers: ['AAPL', 'WALMEX.MX'] };
        saveCustomLists(custom);
        state.activeListId = id;
        renderListSelector();
        loadWatchlistData();
      });
    }

    var delBtn = document.getElementById('wl-del-list');
    if (delBtn) {
      delBtn.addEventListener('click', function () {
        var active = getActiveList();
        if (!active.deletable) return;
        if (!global.confirm('¿Eliminar la lista «' + active.name + '»?')) return;
        var custom = loadCustomLists();
        delete custom[active.id];
        saveCustomLists(custom);
        state.activeListId = 'main';
        renderListSelector();
        loadWatchlistData();
      });
    }

    var expBtn = document.getElementById('wl-export-csv');
    if (expBtn) expBtn.addEventListener('click', exportCSV);

    document.querySelectorAll('[data-wl-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-wl-view]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.view = b.getAttribute('data-wl-view');
        paintTable();
      });
    });

    document.querySelectorAll('[data-wl-mkt]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-wl-mkt]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.marketFilter = b.getAttribute('data-wl-mkt');
        paintTable();
      });
    });

    var flt = document.getElementById('wl-filter-input');
    if (flt) flt.addEventListener('input', function () { state.textFilter = flt.value; paintTable(); });

    document.querySelectorAll('[data-cal-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-cal-tab]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.calTab = b.getAttribute('data-cal-tab');
        paintCalendar();
      });
    });

    loadWatchlistData();
    loadCalendar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
