/* ==========================================================================
   FUNDAMENTA 2.0 · Mapa de Calor Interactivo estilo Finviz (Treemap Real)
   Soporta: S&P 500, Nasdaq 100, Dow 30, BMV IPC México (.MX) y ADRs Mundo
   ========================================================================== */
(function (global) {
  'use strict';

  var state = {
    index: 'sp500',
    tf: '1d',
    sizeMode: 'mcap', // 'mcap' | 'equal'
    filter: '',
    data: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function scaleLimit(tf) {
    if (tf === '1d') return 3.5;
    if (tf === '1w') return 6;
    if (tf === '1m') return 10;
    if (tf === '3m') return 18;
    if (tf === 'ytd') return 25;
    return 35; // 1y
  }

  function colorForPct(pct, tf) {
    if (pct == null || !isFinite(pct)) return '#334155';
    var lim = scaleLimit(tf);
    var norm = Math.max(-1, Math.min(1, pct / lim));
    if (Math.abs(norm) < 0.06) return '#374151';
    if (norm > 0) {
      // Escala Finviz verdes (#2E5A3E -> #16A34A -> #22C55E)
      if (norm < 0.33) return '#276749';
      if (norm < 0.66) return '#15803D';
      return '#16A34A';
    }
    // Escala Finviz rojos (#7F1D1D -> #B91C1C -> #DC2626)
    if (norm > -0.33) return '#8B2635';
    if (norm > -0.66) return '#B91C1C';
    return '#DC2626';
  }

  function fmtPrice(v, cur) {
    if (v == null) return 'N/D';
    return (cur === 'MXN' ? 'MX$' : '$') + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ---------------- ALGORITMO SQUARIFIED TREEMAP (PURO JS) ---------------- */
  function layoutTreemap(items, x, y, w, h) {
    var total = items.reduce(function (s, it) { return s + Math.max(0.1, it._val); }, 0);
    if (!items.length || total <= 0 || w <= 0 || h <= 0) return [];

    var sorted = items.slice().sort(function (a, b) { return b._val - a._val; });
    var area = w * h;
    var scaled = sorted.map(function (it) {
      return { item: it, a: (Math.max(0.1, it._val) / total) * area };
    });

    var rects = [];
    var rx = x, ry = y, rw = w, rh = h;

    function worstRatio(row, side) {
      if (!row.length || side <= 0) return Infinity;
      var sum = row.reduce(function (s, r) { return s + r.a; }, 0);
      var maxA = row[0].a, minA = row[row.length - 1].a;
      var s2 = side * side;
      return Math.max((s2 * maxA) / (sum * sum), (sum * sum) / (s2 * minA));
    }

    function commitRow(row, horizontal) {
      var sum = row.reduce(function (s, r) { return s + r.a; }, 0);
      if (horizontal) {
        var rowH = rw > 0 ? sum / rw : 0;
        var cx = rx;
        row.forEach(function (r) {
          var cw = rowH > 0 ? r.a / rowH : 0;
          rects.push({ item: r.item, x: cx, y: ry, w: cw, h: rowH });
          cx += cw;
        });
        ry += rowH;
        rh = Math.max(0, rh - rowH);
      } else {
        var colW = rh > 0 ? sum / rh : 0;
        var cy = ry;
        row.forEach(function (r) {
          var ch = colW > 0 ? r.a / colW : 0;
          rects.push({ item: r.item, x: rx, y: cy, w: colW, h: ch });
          cy += ch;
        });
        rx += colW;
        rw = Math.max(0, rw - colW);
      }
    }

    var row = [];
    for (var i = 0; i < scaled.length; i++) {
      var next = scaled[i];
      var shortSide = Math.min(rw, rh);
      if (!row.length) {
        row.push(next);
      } else {
        var cand = row.concat([next]);
        if (worstRatio(cand, shortSide) <= worstRatio(row, shortSide)) {
          row = cand;
        } else {
          commitRow(row, rw < rh);
          row = [next];
        }
      }
    }
    if (row.length) commitRow(row, rw < rh);
    return rects;
  }

  function renderLegend() {
    var host = document.getElementById('hm-legend');
    if (!host) return;
    var lim = scaleLimit(state.tf);
    var steps = [
      { lbl: '≤ −' + lim + '%', bg: '#DC2626' },
      { lbl: '−' + (lim / 2).toFixed(0) + '%', bg: '#B91C1C' },
      { lbl: '0%', bg: '#374151' },
      { lbl: '+' + (lim / 2).toFixed(0) + '%', bg: '#15803D' },
      { lbl: '≥ +' + lim + '%', bg: '#16A34A' }
    ];
    host.innerHTML = steps.map(function (st) {
      return '<span class="hm-leg-chip" style="background:' + st.bg + '">' + st.lbl + '</span>';
    }).join('');
  }

  function loadHeatmap() {
    var stage = document.getElementById('hm-stage-wrap');
    var meta = document.getElementById('hm-meta');
    if (!stage) return;
    renderLegend();

    if (global.location.protocol === 'file:') {
      stage.innerHTML = '<div class="card"><span class="sig sig-amber">Requiere servidor / Netlify</span><h3 style="margin-top:8px">El Mapa de Calor en vivo necesita conexión al API</h3><p style="margin:0">Ábrelo desde <code>https://fundamenta-academia.netlify.app/mapa.html</code> o ejecuta <code>npm run dev</code> localmente.</p></div>';
      return;
    }

    stage.innerHTML = '<div class="term-loading"><span class="eyebrow" style="justify-content:center">Construyendo mapa de calor en vivo…</span><h3 style="margin:6px 0">Consultando cotizaciones de ' + esc(state.index.toUpperCase()) + ' (' + esc(state.tf.toUpperCase()) + ')</h3></div>';

    global.fetch('/api/heatmap?index=' + encodeURIComponent(state.index) + '&tf=' + encodeURIComponent(state.tf))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        state.data = data;
        if (meta) {
          var dt = data.fetchedAt ? new Date(data.fetchedAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : '';
          meta.textContent = data.title + ' · ' + dt;
        }
        paintHeatmap();
      })
      .catch(function () {
        stage.innerHTML = '<div class="card"><p style="margin:0">No se pudo cargar el mapa de calor. Intenta recargar en unos segundos.</p></div>';
      });
  }

  function paintHeatmap() {
    var d = state.data;
    var stage = document.getElementById('hm-stage-wrap');
    var statsHost = document.getElementById('hm-stats');
    if (!d || !stage) return;

    var term = (state.filter || '').trim().toLowerCase();
    var items = (d.items || []).filter(function (it) {
      if (!term) return true;
      return (it.symbol + ' ' + it.name + ' ' + it.group).toLowerCase().indexOf(term) >= 0;
    });

    // Estadísticas de amplitud
    if (statsHost) {
      var up = items.filter(function (x) { return x.changePct > 0; }).length;
      var down = items.filter(function (x) { return x.changePct < 0; }).length;
      var sorted = items.slice().sort(function (a, b) { return b.changePct - a.changePct; });
      var best = sorted[0];
      var worst = sorted[sorted.length - 1];
      var tfLabelMap = { '1d': '1D', '1w': '1S', '1m': '1M', '3m': '3M', 'ytd': 'YTD', '1y': '1A' };
      var tfLbl = tfLabelMap[d.tf] || d.tf.toUpperCase();
      statsHost.innerHTML =
        kpiMini('Emisoras visibles', items.length + ' · ' + tfLbl, '') +
        kpiMini('Amplitud (Suben / Bajan)', up + ' ↑ · ' + down + ' ↓', up >= down ? 'var(--sig-green)' : 'var(--sig-red)') +
        kpiMini('Líder del periodo', best ? (best.symbol + ' (' + (best.changePct >= 0 ? '+' : '') + best.changePct.toFixed(2) + '%)') : '—', 'var(--sig-green)') +
        kpiMini('Mayor caída', worst ? (worst.symbol + ' (' + (worst.changePct >= 0 ? '+' : '') + worst.changePct.toFixed(2) + '%)') : '—', 'var(--sig-red)');
    }

    if (!items.length) {
      stage.innerHTML = '<div class="card"><p style="margin:0">Ninguna emisora coincide con «' + esc(state.filter) + '».</p></div>';
      return;
    }

    // Agrupar por Sector o País
    var groupsMap = {};
    items.forEach(function (it) {
      if (!groupsMap[it.group]) groupsMap[it.group] = { group: it.group, items: [], _val: 0 };
      var w = state.sizeMode === 'equal' ? 10 : Math.max(1, it.weight || 10);
      var copy = Object.assign({}, it, { _val: w });
      groupsMap[it.group].items.push(copy);
      groupsMap[it.group]._val += w;
    });
    var groups = Object.values(groupsMap);

    var isMobile = global.innerWidth <= 700;
    if (isMobile) {
      // Vista móvil limpia sin overflow horizontal (cuadrícula por sector)
      stage.innerHTML = '<div class="hm-mobile-wrap">' +
        groups.sort(function (a, b) { return b._val - a._val; }).map(function (g) {
          return '<section class="hm-mob-sector">' +
            '<h3 class="hm-mob-title">' + esc(g.group) + ' <span>(' + g.items.length + ')</span></h3>' +
            '<div class="hm-mob-grid">' +
              g.items.sort(function (a, b) { return b._val - a._val; }).map(function (it) {
                var bg = colorForPct(it.changePct, state.tf);
                var sign = it.changePct >= 0 ? '+' : '';
                return '<a class="hm-mob-tile" href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '" style="background:' + bg + '">' +
                  '<strong class="hm-sym">' + esc(it.symbol.replace('.MX', '')) + '</strong>' +
                  '<span class="hm-pct">' + sign + it.changePct.toFixed(2) + '%</span>' +
                '</a>';
              }).join('') +
            '</div>' +
          '</section>';
        }).join('') +
      '</div>';
      return;
    }

    // Vista Escritorio: Treemap Squarified estilo Finviz (1000 x 620 espacio normalizado a %)
    var W = 1000, H = 620;
    var sectorRects = layoutTreemap(groups, 0, 0, W, H);
    var html = '<div class="hm-canvas" style="height:620px">';

    sectorRects.forEach(function (sr) {
      var g = sr.item;
      var headerH = 22;
      var innerH = Math.max(10, sr.h - headerH - 4);
      var innerW = Math.max(10, sr.w - 4);
      var tileRects = layoutTreemap(g.items, 0, 0, innerW, innerH);

      html += '<div class="hm-sector-box" style="left:' + (sr.x / W * 100).toFixed(3) + '%;top:' + (sr.y / H * 100).toFixed(3) + '%;width:' + (sr.w / W * 100).toFixed(3) + '%;height:' + (sr.h / H * 100).toFixed(3) + '%">' +
        '<div class="hm-sector-hdr">' + esc(g.group) + '</div>' +
        '<div class="hm-sector-body">';

      tileRects.forEach(function (tr) {
        var it = tr.item;
        var bg = colorForPct(it.changePct, state.tf);
        var sign = it.changePct >= 0 ? '+' : '';
        var areaPx = tr.w * tr.h;
        var compact = tr.w < 54 || tr.h < 34;
        var showName = tr.w > 100 && tr.h > 58;
        var symLabel = it.symbol.replace('.MX', '');
        var fontSz = areaPx > 14000 ? '1.15rem' : (areaPx > 5500 ? '0.92rem' : (areaPx > 2200 ? '0.78rem' : '0.68rem'));

        html += '<a class="hm-tile" href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '" ' +
          'data-hm-tip="' + esc(JSON.stringify({ s: it.symbol, n: it.name, g: it.group, p: fmtPrice(it.price, it.currency), c: sign + it.changePct.toFixed(2) + '%' })) + '" ' +
          'style="left:' + (tr.x / innerW * 100).toFixed(3) + '%;top:' + (tr.y / innerH * 100).toFixed(3) + '%;width:' + (tr.w / innerW * 100).toFixed(3) + '%;height:' + (tr.h / innerH * 100).toFixed(3) + '%;background:' + bg + '">' +
          '<span class="hm-tile-sym" style="font-size:' + fontSz + '">' + esc(symLabel) + '</span>' +
          (!compact ? '<span class="hm-tile-pct">' + sign + it.changePct.toFixed(2) + '%</span>' : '') +
          (showName ? '<span class="hm-tile-name">' + esc(it.name) + '</span>' : '') +
        '</a>';
      });

      html += '</div></div>';
    });

    html += '</div>';
    stage.innerHTML = html;
    wireTooltips(stage);
  }

  function wireTooltips(stage) {
    var tip = document.getElementById('hm-tooltip');
    if (!tip) return;
    stage.querySelectorAll('.hm-tile').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        try {
          var info = JSON.parse(el.getAttribute('data-hm-tip'));
          tip.innerHTML =
            '<div style="font-family:var(--font-mono);font-weight:800;font-size:0.9rem">' + esc(info.s) + ' · ' + esc(info.c) + '</div>' +
            '<div style="font-size:0.8rem">' + esc(info.n) + '</div>' +
            '<div style="font-size:0.75rem;opacity:0.8;margin-top:2px">' + esc(info.g) + ' · ' + esc(info.p) + '</div>' +
            '<div style="font-size:0.72rem;color:#93C5FD;margin-top:4px">Clic para abrir en el Terminal →</div>';
          tip.hidden = false;
        } catch (e) {}
      });
      el.addEventListener('mousemove', function (ev) {
        var tx = Math.min(global.innerWidth - 230, ev.clientX + 14);
        var ty = Math.min(global.innerHeight - 105, ev.clientY + 14);
        tip.style.left = tx + 'px';
        tip.style.top = ty + 'px';
      });
      el.addEventListener('mouseleave', function () { tip.hidden = true; });
    });
  }

  function kpiMini(label, val, color) {
    return '<div class="card" style="padding:10px 14px">' +
      '<div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--ink-muted)">' + esc(label) + '</div>' +
      '<div class="num" style="font-size:0.98rem;font-weight:800;margin-top:2px' + (color ? ';color:' + color : '') + '">' + esc(val) + '</div>' +
    '</div>';
  }

  function init() {
    document.querySelectorAll('[data-hm-idx]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-hm-idx]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.index = b.getAttribute('data-hm-idx');
        loadHeatmap();
      });
    });
    document.querySelectorAll('[data-hm-tf]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-hm-tf]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.tf = b.getAttribute('data-hm-tf');
        loadHeatmap();
      });
    });
    document.querySelectorAll('[data-hm-size]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-hm-size]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.sizeMode = b.getAttribute('data-hm-size');
        paintHeatmap();
      });
    });
    var flt = document.getElementById('hm-filter');
    if (flt) {
      flt.addEventListener('input', function () {
        state.filter = flt.value;
        paintHeatmap();
      });
    }
    var resizeTimer = null;
    global.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (state.data) paintHeatmap(); }, 180);
    });

    loadHeatmap();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
