/* ==========================================================================
   FUNDAMENTA · Visualizaciones Institucionales Interactivas (Fases 2 y 3)
   1. Trío de Tarjetas de Flujo de Caja Trimestral (OCF | CapEx | FCF)
   2. Gráfica de P/E Histórico del Ticker con Bandas y Precio Implícito
   3. Contexto de Mercado: PER del S&P 500 desde 1985 con Recesiones NBER
   4. Cono "Precio y Objetivos" (Consenso a 12 meses)
   5. Barra Horizontal DCF 2 Etapas (Precio vs. Valor del Flujo de Caja)
   6. Calculadora "Valor Justo Hoy a 5 Años" + Termómetro + Tesis Guardadas
   7. Gráfica Horizontal "Múltiplo vs. Similares" con Línea de Promedio
   ========================================================================== */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function curSym(cur) { return cur === 'MXN' ? 'MX$' : 'US$'; }

  function fmtCompact(v, cur) {
    if (v == null || !isFinite(v)) return 'N/D';
    var sign = v < 0 ? '−' : '';
    var a = Math.abs(v);
    var s = curSym(cur);
    if (a >= 1e12) return sign + s + (a / 1e12).toFixed(2) + ' T';
    if (a >= 1e9) return sign + s + (a / 1e9).toFixed(1) + ' B';
    if (a >= 1e6) return sign + s + (a / 1e6).toFixed(1) + ' M';
    if (a >= 1e3) return sign + s + (a / 1e3).toFixed(1) + ' K';
    return sign + s + a.toFixed(0);
  }

  function fmtPrice(v, cur) {
    if (v == null || !isFinite(v)) return 'N/D';
    return (v < 0 ? '−' : '') + curSym(cur) + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtQuarterLbl(iso) {
    if (!iso || iso.length < 7) return iso || '';
    var y = iso.slice(2, 4);
    var m = parseInt(iso.slice(5, 7), 10) || 1;
    var q = Math.ceil(m / 3);
    return q + 'T ' + y;
  }

  function fmtMonthYear(iso) {
    if (!iso || iso.length < 7) return iso || '';
    var months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    var m = (parseInt(iso.slice(5, 7), 10) || 1) - 1;
    return (months[m] || '') + ' ' + iso.slice(0, 4);
  }

  function percentile(sorted, p) {
    if (!sorted.length) return null;
    var idx = (sorted.length - 1) * p;
    var lo = Math.floor(idx);
    var hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  }

  /* ========================================================================
     1. TRÍO DE TARJETAS DE FLUJO DE CAJA TRIMESTRAL (OCF | CAPEX | FCF)
     ======================================================================== */
  function buildTrioSVG(series, opts) {
    var W = opts.expanded ? 760 : 340;
    var H = opts.expanded ? 280 : 185;
    var padL = 42, padR = 10, padT = 22, padB = 26;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;
    var maxAbs = Math.max.apply(null, series.map(function (x) { return Math.abs(x.val); }).concat([1]));
    var scaleDiv = maxAbs >= 1e9 ? 1e9 : (maxAbs >= 1e6 ? 1e6 : 1);
    var unitLbl = scaleDiv === 1e9 ? 'B' : (scaleDiv === 1e6 ? 'M' : '');
    var vals = series.map(function (x) { return x.val / scaleDiv; });
    var maxV = Math.max(0, Math.max.apply(null, vals));
    var minV = Math.min(0, Math.min.apply(null, vals));
    var span = (maxV - minV) || 1;
    maxV += span * 0.14;
    if (minV < 0) minV -= span * 0.16;
    span = maxV - minV;

    var yAt = function (v) { return padT + innerH - ((v - minV) / span) * innerH; };
    var zeroY = yAt(0);
    var slotW = innerW / Math.max(1, series.length);
    var barW = Math.max(8, Math.min(opts.expanded ? 38 : 20, slotW * 0.68));

    var grid = [0, 0.5, 1].map(function (f) {
      var v = minV + span * f;
      var y = yAt(v).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.1"/>' +
        '<text x="' + (padL - 5) + '" y="' + (Number(y) + 3) + '" text-anchor="end" font-size="9" fill="currentColor" opacity="0.65">' + v.toFixed(Math.abs(v) >= 10 ? 0 : 1) + '</text>';
    }).join('');

    var labelStep = series.length > 9 && !opts.expanded ? 2 : 1;
    var bars = series.map(function (pt, i) {
      var v = vals[i];
      var cx = padL + i * slotW + slotW / 2;
      var bx = cx - barW / 2;
      var by = v >= 0 ? yAt(v) : zeroY;
      var bh = Math.max(2, Math.abs(yAt(v) - zeroY));
      var fill = opts.isCapex ? '#F45B69' : (v >= 0 ? '#22C55E' : '#F45B69');
      var showVal = opts.expanded || i === 0 || i === series.length - 1 || i % labelStep === 0;
      var valTxt = showVal
        ? '<text x="' + cx.toFixed(1) + '" y="' + (v >= 0 ? (by - 4) : (by + bh + 10)).toFixed(1) + '" text-anchor="middle" font-size="' + (opts.expanded ? '10' : '8.5') + '" font-weight="700" fill="currentColor" opacity="0.9">' + v.toFixed(Math.abs(v) >= 10 ? 1 : 1) + '</text>'
        : '';
      var showX = opts.expanded || i === 0 || i === series.length - 1 || i === Math.floor(series.length / 2);
      var xTxt = showX
        ? '<text x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.72">' + esc(pt.lbl) + '</text>'
        : '';
      return '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + fill + '"><title>' + esc(pt.lbl + ': ' + fmtCompact(pt.val, opts.cur)) + '</title></rect>' + valTxt + xTxt;
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.title) + '">' +
      grid +
      '<line x1="' + padL + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + zeroY.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.3"/>' +
      '<text x="8" y="' + (padT + innerH / 2) + '" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.55" transform="rotate(-90 8 ' + (padT + innerH / 2) + ')">' + esc(opts.cur + (unitLbl ? ' · ' + unitLbl : '')) + '</text>' +
      bars +
    '</svg>';
  }

  function renderCashflowTrio(host, data) {
    if (!host || !data || !data.financials) return;
    var cur = data.profile.currency || 'USD';
    var qRows = (data.financials.quarterly || []).filter(function (r) {
      return r.operatingCashFlow != null || r.capex != null || r.freeCashFlow != null;
    }).slice(-12);
    var isQuarterly = qRows.length >= 4;
    var rows = isQuarterly ? qRows : (data.financials.annual || []).slice(-8);

    if (rows.length < 2) {
      host.innerHTML = '';
      return;
    }

    var cards = [
      { id: 'ocf', title: 'Flujo operativo', key: 'operatingCashFlow', isCapex: false },
      { id: 'capex', title: 'CapEx', key: 'capex', isCapex: true },
      { id: 'fcf', title: 'Flujo de caja libre', key: 'freeCashFlow', isCapex: false }
    ];

    var cardsHtml = cards.map(function (c) {
      var series = rows.map(function (r) {
        var raw = r[c.key];
        if (raw == null && c.id === 'fcf' && r.operatingCashFlow != null && r.capex != null) {
          raw = r.operatingCashFlow - Math.abs(r.capex);
        }
        if (raw == null || !isFinite(raw)) return null;
        var val = c.isCapex ? -Math.abs(raw) : raw;
        return { period: r.period, lbl: isQuarterly ? fmtQuarterLbl(r.period) : r.period.slice(0, 4), val: val };
      }).filter(Boolean);

      if (!series.length) {
        return '<article class="card cf-trio-card"><div class="cf-trio-hdr"><span>' + esc(c.title) + '</span></div><div class="cf-trio-big">N/D</div><p style="font-size:0.8rem;color:var(--ink-muted)">Sin serie histórica disponible.</p></article>';
      }

      var latest = series[series.length - 1];
      var first = series[0];
      var yoyIdx = isQuarterly ? (series.length - 5) : (series.length - 2);
      var yoyRef = yoyIdx >= 0 ? series[yoyIdx] : null;
      var yoyPct = (yoyRef && Math.abs(yoyRef.val) > 0) ? ((latest.val - yoyRef.val) / Math.abs(yoyRef.val)) * 100 : null;
      var totalPct = (Math.abs(first.val) > 0) ? ((latest.val - first.val) / Math.abs(first.val)) * 100 : null;
      var yrs = Math.max(0.5, isQuarterly ? (series.length - 1) / 4 : (series.length - 1));
      var cagr = (!c.isCapex && first.val > 0 && latest.val > 0 && yrs >= 1) ? ((Math.pow(latest.val / first.val, 1 / yrs) - 1) * 100) : null;

      var subMeta = c.isCapex
        ? '<div class="cf-trio-sub"><span>Último periodo: <strong>' + esc(latest.lbl) + '</strong></span></div>'
        : '<div class="cf-trio-sub">' +
            (yoyPct != null ? '<span>vs año anterior <strong style="color:' + (yoyPct >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (yoyPct >= 0 ? '+' : '') + yoyPct.toFixed(1) + '%</strong></span>' : '') +
            (cagr != null ? '<span>Crec. anual <strong>' + (cagr >= 0 ? '+' : '') + cagr.toFixed(1) + '%</strong></span>' : '') +
            (totalPct != null ? '<span>Cambio total <strong>' + (totalPct >= 0 ? '+' : '') + totalPct.toFixed(1) + '%</strong></span>' : '') +
          '</div>';

      var insight = '';
      if (!c.isCapex && yoyPct != null) {
        insight = (yoyPct >= 0 ? 'Creció ' : 'Cayó ') + Math.abs(yoyPct).toFixed(1) + '% contra el mismo periodo del año anterior.';
      } else if (c.isCapex && yoyPct != null) {
        insight = 'Inversión en capital ' + (Math.abs(latest.val) >= Math.abs(yoyRef.val) ? 'aumentó ' : 'disminuyó ') + Math.abs(((Math.abs(latest.val) - Math.abs(yoyRef.val)) / Math.abs(yoyRef.val)) * 100).toFixed(1) + '% interanual.';
      } else {
        insight = 'Serie ' + (isQuarterly ? 'trimestral' : 'anual') + ' (' + first.lbl + ' – ' + latest.lbl + ').';
      }

      return '<article class="card cf-trio-card">' +
        '<div class="cf-trio-hdr">' +
          '<span style="font-weight:700;font-size:0.86rem">' + esc(c.title) + '</span>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-cf-expand="' + c.id + '" title="Ampliar gráfica" aria-label="Ampliar ' + esc(c.title) + '" style="padding:2px 7px;font-size:0.76rem">⤢</button>' +
        '</div>' +
        '<div class="cf-trio-big num">' + esc(fmtCompact(latest.val, cur)) + '</div>' +
        subMeta +
        '<div class="term-svg-host" style="margin-top:8px">' + buildTrioSVG(series, { title: c.title, isCapex: c.isCapex, cur: cur, expanded: false }) + '</div>' +
        '<div class="cf-trio-foot">' + esc(insight) + '</div>' +
      '</article>';
    }).join('');

    host.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
        '<h3 style="margin:0">Flujo de Caja ' + (isQuarterly ? 'Trimestral' : 'Anual') + '</h3>' +
        '<span style="font-size:0.78rem;color:var(--ink-muted)">Flujo Operativo · CapEx · Flujo de Caja Libre</span>' +
      '</div>' +
      '<div class="grid grid-3 cf-trio-grid">' + cardsHtml + '</div>';

    // Modal de expansión
    host.querySelectorAll('[data-cf-expand]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-cf-expand');
        var def = cards.find(function (x) { return x.id === cid; });
        if (!def) return;
        var series = rows.map(function (r) {
          var raw = r[def.key];
          if (raw == null && def.id === 'fcf' && r.operatingCashFlow != null && r.capex != null) raw = r.operatingCashFlow - Math.abs(r.capex);
          if (raw == null || !isFinite(raw)) return null;
          return { period: r.period, lbl: isQuarterly ? fmtQuarterLbl(r.period) : r.period.slice(0, 4), val: def.isCapex ? -Math.abs(raw) : raw };
        }).filter(Boolean);
        openChartModal(def.title + ' — ' + data.profile.symbol,
          '<div class="term-svg-host">' + buildTrioSVG(series, { title: def.title, isCapex: def.isCapex, cur: cur, expanded: true }) + '</div>');
      });
    });
  }

  function openChartModal(title, bodyHtml) {
    var ex = document.getElementById('fund-chart-modal');
    if (ex) ex.remove();
    var m = document.createElement('div');
    m.id = 'fund-chart-modal';
    m.className = 'modal-backdrop open';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML =
      '<div class="modal-panel" style="max-width:860px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">' +
          '<h3 style="margin:0">' + esc(title) + '</h3>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="fund-chart-modal-x" aria-label="Cerrar">✕</button>' +
        '</div>' +
        bodyHtml +
      '</div>';
    document.body.appendChild(m);
    var close = function () { m.remove(); };
    m.querySelector('#fund-chart-modal-x').addEventListener('click', close);
    m.addEventListener('click', function (ev) { if (ev.target === m) close(); });
  }

  /* ========================================================================
     2. GRÁFICA DE PER HISTÓRICO DEL TICKER CON SELECTOR TEMPORAL (3M–MÁX)
     ======================================================================== */
  function renderHistoricalPEChart(host, data) {
    if (!host || !data) return;
    var cur = data.profile.currency || 'USD';
    var sym = data.profile.symbol;
    var hist2y = data.priceHistory2y || (data.chart && data.chart.points ? data.chart.points.map(function (p) { return { d: p.date, c: p.close }; }) : []);
    var histByRange = { '2y': hist2y };
    var qFin = (data.financials && data.financials.quarterly) || [];
    var aFin = (data.financials && data.financials.annual) || [];
    var epsTtmNow = data.quote && data.quote.epsTtm;
    var fwdEpsNow = data.quote && data.quote.forwardEps;

    var mode = (fwdEpsNow && fwdEpsNow > 0 && (!epsTtmNow || epsTtmNow <= 0)) ? 'fwd' : 'ttm';
    var peRange = '2y'; // '3mo' | '6mo' | 'ytd' | '1y' | '2y' | '5y' | 'max'
    var loadingRange = false;

    var PE_RANGES = [
      { id: '3mo', lbl: '3M' }, { id: '6mo', lbl: '6M' }, { id: 'ytd', lbl: 'YTD' },
      { id: '1y', lbl: '1A' }, { id: '2y', lbl: '2A' }, { id: '5y', lbl: '5A' }, { id: 'max', lbl: 'Máx' }
    ];

    function sliceLocalRange(pts, rId) {
      if (!pts.length || rId === '2y' || rId === '5y' || rId === 'max') return pts;
      var lastIso = pts[pts.length - 1].d;
      var lastMs = Date.parse(lastIso);
      var cutoffIso = '';
      if (rId === 'ytd') cutoffIso = lastIso.slice(0, 4) + '-01-01';
      else {
        var days = rId === '3mo' ? 92 : (rId === '6mo' ? 183 : 366);
        cutoffIso = new Date(lastMs - days * 86400000).toISOString().slice(0, 10);
      }
      return pts.filter(function (p) { return p.d >= cutoffIso; });
    }

    function getActiveHistory() {
      if (peRange === '5y' || peRange === 'max') return histByRange[peRange] || hist2y;
      return sliceLocalRange(hist2y, peRange);
    }

    function fetchExtendedRange(rId) {
      if (histByRange[rId] || global.location.protocol === 'file:') {
        peRange = rId;
        paint();
        return;
      }
      peRange = rId;
      loadingRange = true;
      paint();
      var url = '/api/chart?ticker=' + encodeURIComponent(sym) + '&range=' + encodeURIComponent(rId);
      var req = global.FundamentaData
        ? global.FundamentaData.fetchQueued(url, { cacheKey: 'chart:' + sym + ':' + rId })
        : global.fetch(url).then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); });
      req.then(function (res) {
        loadingRange = false;
        if (res && res.ok && res.body && Array.isArray(res.body.points) && res.body.points.length) {
          histByRange[rId] = res.body.points.map(function (p) { return { d: p.date, c: p.close }; });
        }
        paint();
      }).catch(function () {
        loadingRange = false;
        paint();
      });
    }

    function buildPeSeries(selectedMode) {
      var fwdClampedTo2y = selectedMode === 'fwd' && (peRange === '5y' || peRange === 'max');
      var hist = fwdClampedTo2y ? hist2y : getActiveHistory();
      var activeEps = selectedMode === 'fwd' ? fwdEpsNow : epsTtmNow;
      if (activeEps == null || !isFinite(activeEps) || activeEps <= 0) {
        return { error: 'La emisora registra BPA negativo o no disponible (' + (selectedMode === 'fwd' ? 'adelantado' : 'TTM') + '). El múltiplo P/E no aplica cuando no existen utilidades positivas.' };
      }
      // Construir tabla escalonada combinando anuales (para 5A/Máx) y suma móvil 4 trimestres (para últimos 2-3 años)
      var epsTimeline = [];
      var qWithEps = qFin.filter(function (r) { return r.epsDiluted != null && isFinite(r.epsDiluted); });
      var qTimeline = [];
      if (selectedMode === 'ttm' && qWithEps.length >= 4) {
        for (var i = 3; i < qWithEps.length; i++) {
          var sum4 = qWithEps[i].epsDiluted + qWithEps[i - 1].epsDiluted + qWithEps[i - 2].epsDiluted + qWithEps[i - 3].epsDiluted;
          if (sum4 > 0) qTimeline.push({ d: qWithEps[i].period, eps: sum4 });
        }
      }
      var earliestQ = qTimeline.length ? qTimeline[0].d : '9999-99-99';
      var latestQ = qTimeline.length ? qTimeline[qTimeline.length - 1].d : '0000-00-00';
      if (selectedMode === 'ttm') {
        aFin.forEach(function (r) {
          if (r.epsDiluted != null && r.epsDiluted > 0 && (r.period < earliestQ || r.period > latestQ)) {
            epsTimeline.push({ d: r.period, eps: r.epsDiluted });
          }
        });
        epsTimeline = epsTimeline.concat(qTimeline).sort(function (a, b) { return a.d.localeCompare(b.d); });
      }
      var partialHistory = selectedMode === 'fwd' || epsTimeline.length < 4;
      // Limitar P/E TTM a fechas cubiertas por el histórico real de BPA (evitar extrapolar décadas sin datos de utilidades)
      var earliestCoveredIso = null;
      if (selectedMode === 'ttm' && epsTimeline.length) {
        var firstMs = Date.parse(epsTimeline[0].d);
        if (isFinite(firstMs)) earliestCoveredIso = new Date(firstMs - 365 * 86400000).toISOString().slice(0, 10);
      }

      function epsForDate(iso) {
        if (selectedMode === 'fwd' || !epsTimeline.length) return activeEps;
        var chosen = epsTimeline[0].eps;
        for (var k = 0; k < epsTimeline.length; k++) {
          if (epsTimeline[k].d <= iso) chosen = epsTimeline[k].eps;
          else break;
        }
        return chosen;
      }

      var pts = [];
      for (var j = 0; j < hist.length; j++) {
        var hp = hist[j];
        if (earliestCoveredIso && hp.d < earliestCoveredIso) continue;
        var e = epsForDate(hp.d);
        if (!e || e <= 0) continue;
        var pe = hp.c / e;
        if (pe > 0 && pe < 200) {
          pts.push({ d: hp.d, price: hp.c, pe: pe, eps: e });
        }
      }
      if (pts.length < 5) {
        return { error: 'Insuficientes puntos históricos válidos (múltiplos extremos o negativos filtrados) para graficar el P/E histórico en este rango.' };
      }
      // Alinear el último punto con el múltiplo vigente
      var lastP = pts[pts.length - 1];
      lastP.pe = lastP.price / activeEps;
      var pes = pts.map(function (p) { return p.pe; });
      var sorted = pes.slice().sort(function (a, b) { return a - b; });
      var avg = pes.reduce(function (a, b) { return a + b; }, 0) / pes.length;
      var p25 = percentile(sorted, 0.25);
      var p50 = percentile(sorted, 0.5);
      var p75 = percentile(sorted, 0.75);
      var isSkewed = avg > p75 || avg < p25;
      var centerRef = isSkewed ? p50 : avg;
      var minPt = pts[0], maxPt = pts[0];
      pts.forEach(function (p) {
        if (p.pe < minPt.pe) minPt = p;
        if (p.pe > maxPt.pe) maxPt = p;
      });
      return { pts: pts, avg: avg, p50: p50, centerRef: centerRef, isSkewed: isSkewed, p25: p25, p75: p75, minPt: minPt, maxPt: maxPt, activeEps: activeEps, partialHistory: partialHistory, fwdClampedTo2y: fwdClampedTo2y };
    }

    function paint() {
      var rangeHtml =
        '<div class="term-tf-group" role="group" aria-label="Rango temporal de P/E">' +
          PE_RANGES.map(function (tf) {
            return '<button type="button" class="term-tf-btn' + (peRange === tf.id ? ' active' : '') + '" data-perng="' + tf.id + '">' + tf.lbl + '</button>';
          }).join('') +
        '</div>';

      var toggleHtml =
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
          rangeHtml +
          '<div class="term-tf-group">' +
            '<button type="button" class="term-tf-btn' + (mode === 'ttm' ? ' active' : '') + '" data-pemode="ttm">P/E TTM</button>' +
            (fwdEpsNow && fwdEpsNow > 0 ? '<button type="button" class="term-tf-btn' + (mode === 'fwd' ? ' active' : '') + '" data-pemode="fwd">P/E adelantado</button>' : '') +
          '</div>' +
        '</div>';

      if (loadingRange) {
        host.innerHTML =
          '<div class="card" style="margin-bottom:16px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">' +
              '<h3 style="margin:0">P/E Histórico de ' + esc(sym) + '</h3>' + toggleHtml +
            '</div>' +
            '<div style="padding:26px;text-align:center;color:var(--ink-muted);font-size:0.86rem">Cargando serie histórica (' + esc(peRange.toUpperCase()) + ')…</div>' +
          '</div>';
        wireToggles();
        return;
      }

      var res = buildPeSeries(mode);

      if (res.error) {
        host.innerHTML =
          '<div class="card" style="margin-bottom:16px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px">' +
              '<div><h3 style="margin:0">P/E Histórico y Bandas de Valoración</h3><p style="font-size:0.82rem;color:var(--ink-muted);margin:3px 0 0">Cada punto es el cierre del periodo; la línea punteada es el promedio.</p></div>' +
              toggleHtml +
            '</div>' +
            '<div style="padding:16px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);font-size:0.86rem;color:var(--ink-secondary)">' + esc(res.error) + '</div>' +
          '</div>';
        wireToggles();
        return;
      }

      var pts = res.pts;
      var W = 860, H = 310, padL = 18, padR = 62, padT = 32, padB = 30;
      var innerW = W - padL - padR, innerH = H - padT - padB;
      var minV = Math.max(0, res.minPt.pe * 0.9);
      var maxV = res.maxPt.pe * 1.08;
      var span = (maxV - minV) || 1;

      var xAt = function (i) { return padL + (i / (pts.length - 1)) * innerW; };
      var yAt = function (v) { return padT + innerH - ((v - minV) / span) * innerH; };
      var curPt = pts[pts.length - 1];
      var curZone = curPt.pe > res.p75 ? 'over' : (curPt.pe < res.p25 ? 'under' : 'normal');
      var strokeCol = curZone === 'over' ? '#EF4444' : (curZone === 'under' ? '#22C55E' : '#F59E0B');

      var poly = pts.map(function (p, i) { return xAt(i).toFixed(1) + ',' + yAt(p.pe).toFixed(1); }).join(' ');
      var area = poly + ' ' + xAt(pts.length - 1).toFixed(1) + ',' + (padT + innerH).toFixed(1) + ' ' + padL + ',' + (padT + innerH).toFixed(1);
      var avgY = yAt(res.centerRef);

      var yTicks = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
        var v = minV + span * f;
        var y = yAt(v).toFixed(1);
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.08"/>' +
          '<text x="' + (W - padR + 8) + '" y="' + (Number(y) + 3) + '" font-size="10" fill="currentColor" opacity="0.65">' + v.toFixed(1) + 'x</text>';
      }).join('');

      var maxI = pts.indexOf(res.maxPt);
      var minI = pts.indexOf(res.minPt);
      var maxX = Math.max(padL + 75, Math.min(W - padR - 75, xAt(maxI)));
      var minX = Math.max(padL + 75, Math.min(W - padR - 75, xAt(minI)));

      var tickIdxSet = {};
      [0, Math.round((pts.length - 1) / 3), Math.round(((pts.length - 1) * 2) / 3), pts.length - 1].forEach(function (idx) {
        tickIdxSet[Math.max(0, Math.min(pts.length - 1, idx))] = true;
      });
      var xTicks = Object.keys(tickIdxSet).map(Number).sort(function (a, b) { return a - b; }).map(function (i) {
        var anchor = i === 0 ? 'start' : (i === pts.length - 1 ? 'end' : 'middle');
        return '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + anchor + '" font-size="10" fill="currentColor" opacity="0.7">' + esc(pts[i].d.slice(0, 7)) + '</text>';
      }).join('');

      var curY = yAt(curPt.pe);
      var pillY = Math.max(padT + 8, Math.min(padT + innerH - 8, curY));
      var modeNote = mode === 'fwd'
        ? (res.fwdClampedTo2y
          ? ' (P/E adelantado usa BPA consenso vigente ' + fmtPrice(fwdEpsNow, cur) + ' y se acota a 2A máximo para evitar distorsión con precios antiguos.)'
          : ' (Precio histórico ÷ BPA adelantado consenso vigente: ' + fmtPrice(fwdEpsNow, cur) + '.)')
        : (peRange === 'max' && pts.length
          ? ' (Serie P/E TTM disponible desde ' + pts[0].d.slice(0, 4) + ' según histórico de BPA reportado.)'
          : (res.partialHistory ? ' (Base BPA TTM escalonada disponible.)' : ''));
      var centerTag = res.isSkewed
        ? ('Línea punteada: mediana ' + res.centerRef.toFixed(1) + 'x (promedio ' + res.avg.toFixed(1) + 'x con picos cíclicos)')
        : ('Línea punteada: promedio ' + res.centerRef.toFixed(1) + 'x');
      var centerCardTitle = res.isSkewed ? 'Mediana histórica (P50)' : 'Promedio histórico';

      host.innerHTML =
        '<div class="card" style="margin-bottom:16px">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px">' +
            '<div>' +
              '<h3 style="margin:0">P/E Histórico de ' + esc(sym) + '</h3>' +
              '<p style="font-size:0.82rem;color:var(--ink-muted);margin:3px 0 0">Cada punto es el cierre del periodo; la línea punteada es el promedio.' + esc(modeNote) + '</p>' +
            '</div>' +
            toggleHtml +
          '</div>' +
          '<div class="chart-rel-wrap" id="pe-hist-wrap">' +
            '<svg id="pe-hist-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="P/E histórico de ' + esc(sym) + '">' +
              '<defs><linearGradient id="peGrad" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="' + strokeCol + '" stop-opacity="0.22"/>' +
                '<stop offset="100%" stop-color="' + strokeCol + '" stop-opacity="0.01"/>' +
              '</linearGradient></defs>' +
              yTicks +
              '<rect x="' + padL + '" y="' + yAt(res.p75).toFixed(1) + '" width="' + innerW + '" height="' + Math.max(1, yAt(res.p25) - yAt(res.p75)).toFixed(1) + '" fill="#F59E0B" fill-opacity="0.05"/>' +
              '<line x1="' + padL + '" y1="' + avgY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + avgY.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.45" stroke-dasharray="4 4"/>' +
              '<polygon points="' + area + '" fill="url(#peGrad)"/>' +
              '<polyline fill="none" stroke="' + strokeCol + '" stroke-width="2" points="' + poly + '"/>' +
              '<circle cx="' + xAt(maxI).toFixed(1) + '" cy="' + yAt(res.maxPt.pe).toFixed(1) + '" r="3.5" fill="#F8FAFC" stroke="' + strokeCol + '" stroke-width="2"/>' +
              '<text x="' + maxX.toFixed(1) + '" y="' + Math.max(14, yAt(res.maxPt.pe) - 8).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Máximo ' + res.maxPt.pe.toFixed(1) + 'x · ' + esc(fmtMonthYear(res.maxPt.d)) + '</text>' +
              '<circle cx="' + xAt(minI).toFixed(1) + '" cy="' + yAt(res.minPt.pe).toFixed(1) + '" r="3.5" fill="#F8FAFC" stroke="' + strokeCol + '" stroke-width="2"/>' +
              '<text x="' + minX.toFixed(1) + '" y="' + Math.min(H - 18, yAt(res.minPt.pe) + 14).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Mínimo ' + res.minPt.pe.toFixed(1) + 'x · ' + esc(fmtMonthYear(res.minPt.d)) + '</text>' +
              '<rect x="' + (W - padR + 4) + '" y="' + (pillY - 10).toFixed(1) + '" width="54" height="20" rx="5" fill="' + strokeCol + '"/>' +
              '<text x="' + (W - padR + 31) + '" y="' + (pillY + 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">' + curPt.pe.toFixed(1) + 'x</text>' +
              '<line id="pe-crosshair" x1="0" y1="' + padT + '" x2="0" y2="' + (padT + innerH) + '" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="3 3" style="display:none"/>' +
              '<circle id="pe-dot" cx="0" cy="0" r="4.5" fill="' + strokeCol + '" stroke="#FFFFFF" stroke-width="2" style="display:none"/>' +
              xTicks +
            '</svg>' +
            '<div id="pe-tooltip" class="chart-float-tip" hidden></div>' +
          '</div>' +

          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px;font-size:0.78rem">' +
            '<span class="sig sig-red">● Sobre lo habitual (&gt;' + res.p75.toFixed(1) + 'x)</span>' +
            '<span class="sig sig-amber">● Rango habitual (' + res.p25.toFixed(1) + 'x–' + res.p75.toFixed(1) + 'x)</span>' +
            '<span class="sig sig-green">● Bajo lo habitual (&lt;' + res.p25.toFixed(1) + 'x)</span>' +
            '<span class="snapshot-tag">' + esc(centerTag) + '</span>' +
          '</div>' +

          '<div class="grid grid-3" style="gap:10px">' +
            impliedCard('Parte baja del rango (P25)', res.p25, sym, res.p25 * res.activeEps, cur) +
            impliedCard(centerCardTitle, res.centerRef, sym, res.centerRef * res.activeEps, cur) +
            impliedCard('Parte alta del rango (P75)', res.p75, sym, res.p75 * res.activeEps, cur) +
          '</div>' +
        '</div>';

      wireToggles();
      wireTooltip(pts, W, padL, innerW, xAt, yAt);
    }

    function impliedCard(label, mult, ticker, priceVal, curCode) {
      return '<div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border)">' +
        '<div style="font-size:0.76rem;color:var(--ink-muted);font-weight:700">' + esc(label) + '</div>' +
        '<div class="num" style="font-size:1.3rem;font-weight:800;margin:4px 0 2px">' + mult.toFixed(1) + 'x</div>' +
        '<div style="font-size:0.8rem;color:var(--ink-secondary)">' + esc(ticker) + ' estaría en <strong class="num">' + esc(fmtPrice(priceVal, curCode)) + '</strong></div>' +
      '</div>';
    }

    function wireToggles() {
      host.querySelectorAll('[data-pemode]').forEach(function (b) {
        b.addEventListener('click', function () { mode = b.getAttribute('data-pemode'); paint(); });
      });
      host.querySelectorAll('[data-perng]').forEach(function (b) {
        b.addEventListener('click', function () {
          var rId = b.getAttribute('data-perng');
          if (rId === peRange) return;
          if (rId === '5y' || rId === 'max') fetchExtendedRange(rId);
          else { peRange = rId; paint(); }
        });
      });
    }

    function wireTooltip(pts, W, padL, innerW, xAt, yAt) {
      var wrap = host.querySelector('#pe-hist-wrap');
      var svg = host.querySelector('#pe-hist-svg');
      var tip = host.querySelector('#pe-tooltip');
      var line = host.querySelector('#pe-crosshair');
      var dot = host.querySelector('#pe-dot');
      if (!wrap || !svg || !tip) return;

      function move(ev) {
        var rect = svg.getBoundingClientRect();
        var relX = ev.clientX - rect.left;
        var svgX = (relX / rect.width) * W;
        var norm = Math.max(0, Math.min(1, (svgX - padL) / innerW));
        var idx = Math.round(norm * (pts.length - 1));
        var pt = pts[idx];
        var cx = xAt(idx), cy = yAt(pt.pe);
        line.setAttribute('x1', cx.toFixed(1));
        line.setAttribute('x2', cx.toFixed(1));
        line.style.display = '';
        dot.setAttribute('cx', cx.toFixed(1));
        dot.setAttribute('cy', cy.toFixed(1));
        dot.style.display = '';

        tip.hidden = false;
        tip.innerHTML =
          '<div style="font-size:0.72rem;opacity:0.78">' + esc(pt.d) + ' · ' + (mode === 'fwd' ? 'P/E adelantado' : 'P/E TTM') + '</div>' +
          '<div class="num" style="margin-top:3px;font-weight:800">Precio ' + esc(fmtPrice(pt.price, cur)) + ' · <span style="color:#34D399">' + pt.pe.toFixed(1) + 'x</span></div>';

        // Evitar que el tooltip se corte en los bordes izquierdo/derecho
        var wrapW = wrap.clientWidth || rect.width;
        var tipW = tip.offsetWidth || 180;
        var leftPx = Math.max(8, Math.min(wrapW - tipW - 8, relX - tipW / 2));
        tip.style.left = leftPx + 'px';
        tip.style.top = '10px';
      }
      svg.addEventListener('pointermove', move);
      svg.addEventListener('pointerleave', function () {
        tip.hidden = true;
        if (line) line.style.display = 'none';
        if (dot) dot.style.display = 'none';
      });
    }

    paint();
  }

  /* ========================================================================
     3. CONTEXTO DE MERCADO — PER HISTÓRICO DEL S&P 500 DESDE 1985 (NBER)
     ======================================================================== */
  var sp500Cache = null;

  function renderSP500PEContext(host) {
    if (!host) return;
    host.innerHTML = '<div style="padding:16px;font-size:0.84rem;color:var(--ink-muted)">Cargando serie histórica del S&amp;P 500 (1985–hoy)…</div>';

    var fetchSeries = sp500Cache
      ? Promise.resolve(sp500Cache)
      : global.fetch('data/sp500-pe-history.json').then(function (r) { return r.json(); }).then(function (d) { sp500Cache = d; return d; });

    var fetchLiveSpy = (global.location.protocol !== 'file:' && global.FundamentaData)
      ? global.FundamentaData.fetchQueued('/api/stock?ticker=SPY&range=1mo', { cacheKey: 'sp500:livepe' }).then(function (r) {
          return (r.ok && r.body && r.body.metrics50 && r.body.metrics50.flat) ? r.body.metrics50.flat.peTtm : null;
        }).catch(function () { return null; })
      : Promise.resolve(null);

    Promise.all([fetchSeries, fetchLiveSpy]).then(function (arr) {
      var d = arr[0];
      var livePe = arr[1];
      if (!d || !d.series || !d.series.length) {
        host.innerHTML = '<p style="font-size:0.84rem;color:var(--ink-muted)">Serie histórica no disponible.</p>';
        return;
      }
      var series = d.series.slice();
      if (livePe != null && isFinite(livePe) && livePe > 8 && livePe < 45) {
        var todayYm = new Date().toISOString().slice(0, 7);
        series.push([todayYm, Number(livePe.toFixed(1))]);
      }

      var toYr = function (ym) {
        var parts = ym.split('-');
        return parseInt(parts[0], 10) + ((parseInt(parts[1], 10) || 1) - 1) / 12;
      };
      var minYr = toYr(series[0][0]);
      var maxYr = toYr(series[series.length - 1][0]);
      var yrSpan = (maxYr - minYr) || 1;
      var W = 860, H = 290, padL = 44, padR = 68, padT = 24, padB = 30;
      var innerW = W - padL - padR, innerH = H - padT - padB;
      var minV = 8, maxV = 26;
      series.forEach(function (pt) { if (pt[1] > maxV - 1) maxV = Math.ceil(pt[1] + 2); });
      var vSpan = maxV - minV;

      var xOfYr = function (yr) { return padL + ((yr - minYr) / yrSpan) * innerW; };
      var yOfV = function (v) { return padT + innerH - ((v - minV) / vSpan) * innerH; };

      var recBands = (d.recessions || []).map(function (rc) {
        var x0 = xOfYr(toYr(rc.start));
        var x1 = xOfYr(toYr(rc.end));
        return '<rect x="' + x0.toFixed(1) + '" y="' + padT + '" width="' + Math.max(3, x1 - x0).toFixed(1) + '" height="' + innerH + '" fill="currentColor" fill-opacity="0.11"><title>' + esc(rc.label) + '</title></rect>';
      }).join('');

      var gridVals = [8, 14, 20, 26];
      if (maxV > 26) gridVals.push(maxV);
      var yGrid = gridVals.map(function (v) {
        var y = yOfV(v).toFixed(1);
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.1"/>' +
          '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10.5" fill="currentColor" opacity="0.72">' + v + 'x</text>';
      }).join('');

      var xYears = [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025];
      var xTicks = xYears.map(function (yr) {
        if (yr < minYr || yr > maxYr) return '';
        return '<text x="' + xOfYr(yr).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="currentColor" opacity="0.75">' + yr + '</text>';
      }).join('');

      var poly = series.map(function (pt) { return xOfYr(toYr(pt[0])).toFixed(1) + ',' + yOfV(pt[1]).toFixed(1); }).join(' ');
      var last = series[series.length - 1];
      var lx = xOfYr(toYr(last[0])), ly = yOfV(last[1]);
      var avgY = yOfV(d.average || 16.5);

      host.innerHTML =
        '<div style="margin-bottom:10px">' +
          '<h4 style="margin:0 0 3px">' + esc(d.title) + ' <span style="font-weight:400;color:var(--ink-muted)">(en gris, recesiones NBER)</span></h4>' +
          '<p style="font-size:0.8rem;color:var(--ink-muted);margin:0">Promedio histórico desde 1985: <strong>' + (d.average || 16.5).toFixed(1) + 'x</strong> · Referencia vigente: <strong class="num">' + last[1].toFixed(1) + 'x</strong></p>' +
        '</div>' +
        '<div class="term-svg-host">' +
          '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="PER histórico del S&P 500 desde 1985 con recesiones">' +
            yGrid + recBands +
            '<line x1="' + padL + '" y1="' + avgY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + avgY.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="6 5"/>' +
            '<polyline fill="none" stroke="var(--sig-blue)" stroke-width="2.3" points="' + poly + '"/>' +
            '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="5.5" fill="var(--sig-blue)" stroke="var(--bg-elevated)" stroke-width="2"/>' +
            '<text x="' + (lx + 10).toFixed(1) + '" y="' + (ly + 5).toFixed(1) + '" font-size="14" font-weight="800" fill="var(--sig-blue)">' + last[1].toFixed(1).replace('.', ',') + 'x</text>' +
            xTicks +
          '</svg>' +
        '</div>';
    }).catch(function () {
      host.innerHTML = '<p style="font-size:0.84rem;color:var(--ink-muted)">No se pudo cargar la serie histórica del S&amp;P 500.</p>';
    });
  }

  /* ========================================================================
     4. GRÁFICA "PRECIO Y OBJETIVOS" (CONO DE CONSENSO A 12 MESES)
     ======================================================================== */
  function renderPriceTargetsCone(host, data) {
    if (!host || !data) return;
    var cur = data.profile.currency || 'USD';
    var sym = data.profile.symbol;
    var ac = data.analystConsensus;
    var hist = data.priceHistory2y || [];
    var curPrice = data.quote && data.quote.price;

    if (!ac || ac.targetMean == null || !curPrice || !hist.length) {
      host.innerHTML =
        '<div class="card" style="margin-bottom:16px">' +
          '<h3 style="margin:0 0 4px">El precio y los objetivos de ' + esc(sym) + '</h3>' +
          '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0">Sin cobertura suficiente de precios objetivo de analistas para esta emisora. Fundamenta nunca inventa objetivos de mercado.</p>' +
        '</div>';
      return;
    }

    var tHigh = ac.targetHigh != null ? ac.targetHigh : ac.targetMean;
    var tMean = ac.targetMean;
    var tLow = ac.targetLow != null ? ac.targetLow : ac.targetMean;
    var upHigh = ((tHigh - curPrice) / curPrice) * 100;
    var upMean = ((tMean - curPrice) / curPrice) * 100;
    var upLow = ((tLow - curPrice) / curPrice) * 100;

    // Reducir a ~140 puntos limpios para SVG fluido
    var step = Math.max(1, Math.floor(hist.length / 140));
    var pts = hist.filter(function (_, i) { return i % step === 0 || i === hist.length - 1; });

    var W = 680, H = 295, padL = 68, padR = 16, padT = 32, padB = 32;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var splitX = padL + innerW * 0.56;
    var endX = W - padR;

    var allVals = pts.map(function (p) { return p.c; }).concat([tHigh, tMean, tLow, curPrice]);
    var minV = Math.max(0, Math.min.apply(null, allVals) * 0.88);
    var maxV = Math.max.apply(null, allVals) * 1.14;
    var span = (maxV - minV) || 1;
    var yAt = function (v) { return padT + innerH - ((v - minV) / span) * innerH; };
    var xHist = function (i) { return padL + (i / Math.max(1, pts.length - 1)) * (splitX - padL); };

    var yGrid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var v = minV + span * f;
      var y = yAt(v).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + endX + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.08"/>' +
        '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.7">' + esc(curSym(cur) + Math.round(v).toLocaleString('en-US')) + '</text>';
    }).join('');

    var histPoly = pts.map(function (p, i) { return xHist(i).toFixed(1) + ',' + yAt(p.c).toFixed(1); }).join(' ');
    var histArea = histPoly + ' ' + splitX.toFixed(1) + ',' + (padT + innerH).toFixed(1) + ' ' + padL + ',' + (padT + innerH).toFixed(1);

    var yCur = yAt(curPrice);
    var yHigh = yAt(tHigh), yMean = yAt(tMean), yLow = yAt(tLow);
    var coneUpper = splitX.toFixed(1) + ',' + yCur.toFixed(1) + ' ' + endX.toFixed(1) + ',' + yHigh.toFixed(1) + ' ' + endX.toFixed(1) + ',' + yMean.toFixed(1);
    var coneLower = splitX.toFixed(1) + ',' + yCur.toFixed(1) + ' ' + endX.toFixed(1) + ',' + yMean.toFixed(1) + ' ' + endX.toFixed(1) + ',' + yLow.toFixed(1);

    function targetCard(lbl, val, pct, accent) {
      var pos = pct >= 0;
      return '<div class="cone-target-card" style="border-color:' + accent + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
          '<span style="font-size:0.72rem;font-weight:800;letter-spacing:0.05em;color:var(--ink-muted)">' + lbl + '</span>' +
          '<span class="num" style="font-size:0.78rem;font-weight:800;color:' + (pos ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (pos ? '+' : '') + pct.toFixed(1) + '%</span>' +
        '</div>' +
        '<div class="num" style="font-size:1.18rem;font-weight:800;margin-top:3px">' + esc(fmtPrice(val, cur)) + '</div>' +
      '</div>';
    }

    host.innerHTML =
      '<div class="card" style="margin-bottom:16px">' +
        '<span class="concept-tag">Precio y objetivos externos (12 meses · referencia)</span>' +
        '<h3 style="margin:4px 0 3px">El precio y los objetivos de ' + esc(sym) + '</h3>' +
        '<p style="font-size:0.82rem;color:var(--ink-muted);margin:0 0 12px">Hasta dos años de precio y los tres objetivos publicados: mínimo, promedio y máximo.' + (ac.numberOfAnalysts ? ' (' + ac.numberOfAnalysts + ' analistas)' : '') + '</p>' +
        '<div class="cone-layout">' +
          '<div class="term-svg-host">' +
            '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Precio histórico y cono de objetivos de ' + esc(sym) + '">' +
              '<defs><linearGradient id="coneHistGrad" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="#22C55E" stop-opacity="0.22"/>' +
                '<stop offset="100%" stop-color="#22C55E" stop-opacity="0.01"/>' +
              '</linearGradient></defs>' +
              yGrid +
              '<rect x="' + splitX.toFixed(1) + '" y="' + padT + '" width="' + (endX - splitX).toFixed(1) + '" height="' + innerH + '" fill="currentColor" fill-opacity="0.03"/>' +
              '<polygon points="' + histArea + '" fill="url(#coneHistGrad)"/>' +
              '<polyline fill="none" stroke="#22C55E" stroke-width="2" points="' + histPoly + '"/>' +
              /* Cono proyectado */
              '<polygon points="' + coneUpper + '" fill="#22C55E" fill-opacity="0.16"/>' +
              '<polygon points="' + coneLower + '" fill="' + (upLow >= 0 ? '#22C55E' : '#EF4444') + '" fill-opacity="0.12"/>' +
              '<line x1="' + splitX.toFixed(1) + '" y1="' + yCur.toFixed(1) + '" x2="' + endX.toFixed(1) + '" y2="' + yHigh.toFixed(1) + '" stroke="#22C55E" stroke-width="1.4" stroke-dasharray="3 4"/>' +
              '<line x1="' + splitX.toFixed(1) + '" y1="' + yCur.toFixed(1) + '" x2="' + endX.toFixed(1) + '" y2="' + yMean.toFixed(1) + '" stroke="#22C55E" stroke-width="2.2" stroke-dasharray="7 5"/>' +
              '<line x1="' + splitX.toFixed(1) + '" y1="' + yCur.toFixed(1) + '" x2="' + endX.toFixed(1) + '" y2="' + yLow.toFixed(1) + '" stroke="' + (upLow >= 0 ? '#94A3B8' : '#EF4444') + '" stroke-width="1.4" stroke-dasharray="3 4"/>' +
              '<circle cx="' + endX.toFixed(1) + '" cy="' + yHigh.toFixed(1) + '" r="3.5" fill="#22C55E"/>' +
              '<circle cx="' + endX.toFixed(1) + '" cy="' + yMean.toFixed(1) + '" r="4.5" fill="#22C55E"/>' +
              '<circle cx="' + endX.toFixed(1) + '" cy="' + yLow.toFixed(1) + '" r="3.5" fill="' + (upLow >= 0 ? '#94A3B8' : '#EF4444') + '"/>' +
              /* Punto último cierre + píldora */
              '<circle cx="' + splitX.toFixed(1) + '" cy="' + yCur.toFixed(1) + '" r="6" fill="#0F172A" stroke="#FFFFFF" stroke-width="2.5"/>' +
              '<rect x="' + (splitX - 42).toFixed(1) + '" y="' + Math.max(4, yCur - 30).toFixed(1) + '" width="84" height="20" rx="10" fill="#F8FAFC" stroke="#CBD5E1"/>' +
              '<text x="' + splitX.toFixed(1) + '" y="' + Math.max(17, yCur - 16).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">' + esc(fmtPrice(curPrice, cur)) + '</text>' +
              /* Etiquetas X */
              '<text x="' + padL + '" y="' + (H - 8) + '" font-size="10" fill="currentColor" opacity="0.7">' + esc(fmtMonthYear(pts[0].d)) + '</text>' +
              '<text x="' + splitX.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">Último cierre</text>' +
              '<text x="' + endX.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.7">Objetivos (12m)</text>' +
            '</svg>' +
          '</div>' +
          '<div class="cone-cards-col">' +
            targetCard('MÁXIMO', tHigh, upHigh, 'var(--border-strong)') +
            targetCard('PROMEDIO', tMean, upMean, 'var(--sig-green-border)') +
            targetCard('MÍNIMO', tLow, upLow, 'var(--border)') +
          '</div>' +
        '</div>' +
        '<details style="margin-top:12px;border-top:1px solid var(--border);padding-top:10px;font-size:0.82rem;color:var(--ink-secondary)">' +
          '<summary style="cursor:pointer;font-weight:700;color:var(--ink)">Cómo leer este gráfico</summary>' +
          '<p style="margin:8px 0 0">La mitad izquierda muestra la cotización histórica real de los últimos dos años. La mitad derecha proyecta el rango de precios objetivo a 12 meses recopilados de analistas institucionales (mínimo, promedio y máximo). Estos objetivos son una referencia externa de expectativas de mercado, no una garantía ni recomendación de inversión.</p>' +
        '</details>' +
      '</div>';
  }

  /* ========================================================================
     5. BARRA HORIZONTAL DCF 2 ETAPAS (PRECIO ACTUAL VS. FLUJO DE CAJA FUTURO)
     ======================================================================== */
  function renderDCFVisual(host, data) {
    if (!host || !data) return;
    var cur = data.profile.currency || 'USD';
    var sym = data.profile.symbol;
    var flat = (data.metrics50 && data.metrics50.flat) || {};
    var curPrice = data.quote && data.quote.price;
    var shares = data.quote && data.quote.shares;
    var fcfGaap = flat.fcf != null ? flat.fcf : (data.metrics && data.metrics.fcf);
    var fcfNorm = flat.dcfFcfBase != null ? flat.dcfFcfBase : fcfGaap;
    var isCapexCycle = Boolean(flat.dcfIsCapexCycle && fcfNorm != null && fcfNorm > 0);
    var capexToDa = flat.dcfCapexToDa;
    var netDebt = flat.netDebt != null ? flat.netDebt : 0;
    var isFin = Boolean(flat.isFinancial);

    var defaultG = flat.dcfGrowth1 != null && isFinite(flat.dcfGrowth1)
      ? flat.dcfGrowth1
      : (flat.expectedEpsGrowth != null && flat.expectedEpsGrowth > 0
        ? Math.max(2, Math.min(18, Number(flat.expectedEpsGrowth.toFixed(1))))
        : Math.max(2, Math.min(18, Number((flat.revCagr != null ? flat.revCagr : 8).toFixed(1)))));
    var defaultWacc = flat.waccDefault || (cur === 'MXN' ? 13.0 : 8.5);
    var defaultTermG = flat.dcfTermG || (cur === 'MXN' ? 4.5 : 3.5);
    var defaultFcf = (!isFin && fcfNorm != null && fcfNorm > 0) ? fcfNorm : null;
    var swsBeta = flat.swsBeta != null ? flat.swsBeta : 1.0;
    var swsRf = flat.swsRf != null ? flat.swsRf : (cur === 'MXN' ? 8.5 : 3.8);
    var swsErp = flat.swsErp != null ? flat.swsErp : (cur === 'MXN' ? 4.5 : 4.3);
    var fxConverted = flat.finCurrency && flat.finCurrency !== cur && flat.finToQuoteFx && flat.finToQuoteFx !== 1;

    var dcf = {
      horizon: 10, // 10 (FCFE 2 etapas estilo Simply Wall St) | 5 (Conservador)
      fcfBase: defaultFcf,
      useNormalized: isCapexCycle,
      manualEdited: false,
      growth: defaultG,
      wacc: defaultWacc,
      termG: defaultTermG,
      editOpen: false
    };

    function computeDCF() {
      if (isFin && !dcf.manualEdited) return { errorReason: 'financial' };
      if (!dcf.fcfBase || dcf.fcfBase <= 0 || !shares || shares <= 0) return { errorReason: 'negFcf' };
      if (dcf.wacc <= dcf.termG + 0.5) return { errorReason: 'waccLow' };
      var r = dcf.wacc / 100;
      var g = dcf.growth / 100;
      var tg = dcf.termG / 100;
      var pvSum = 0;
      var fcfN = dcf.fcfBase;
      var yearly = [];
      for (var t = 1; t <= dcf.horizon; t++) {
        // En 10 años (estilo Simply Wall St): desaceleración progresiva desde Año 1 (g) hasta Año 10 (tg)
        var stepG = dcf.horizon === 10
          ? (g - ((g - tg) * (t - 1)) / 9)
          : g;
        fcfN = fcfN * (1 + stepG);
        var pv = fcfN / Math.pow(1 + r, t);
        pvSum += pv;
        yearly.push({ year: t, rate: stepG * 100, fcf: fcfN, pv: pv });
      }
      var termVal = (fcfN * (1 + tg)) / (r - tg);
      var pvTerm = termVal / Math.pow(1 + r, dcf.horizon);
      // 10A usa FCFE puro descontado a Costo de Capital CAPM; 5A conserva ajuste de caja/deuda neta
      var eqVal = dcf.horizon === 10 ? (pvSum + pvTerm) : ((pvSum + pvTerm) - (netDebt || 0));
      var perShare = eqVal / shares;
      if (!isFinite(perShare) || perShare <= 0) {
        return { errorReason: dcf.horizon === 5 ? 'highDebt' : 'negFcf' };
      }
      return { fairPerShare: perShare, pvSum: pvSum, pvTerm: pvTerm, eqVal: eqVal, yearly: yearly };
    }

    function paint() {
      var res = computeDCF();
      var capexNoticeHtml = '';
      if (isCapexCycle && !dcf.manualEdited) {
        var gaapLbl = (fcfGaap != null && isFinite(fcfGaap)) ? fmtCompact(fcfGaap, cur) : 'N/D';
        var canToggleGaap = (fcfGaap != null && fcfGaap > 0);
        capexNoticeHtml =
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:9px 12px;border-radius:9px;background:var(--bg-subtle);border:1px solid var(--border);margin-bottom:12px;font-size:0.78rem;color:var(--ink-secondary)">' +
            '<span><strong style="color:var(--ink)">Ciclo expansivo de CapEx' + (capexToDa ? ' (' + capexToDa + '× D&A)' : '') + ':</strong> ' +
              (dcf.useNormalized
                ? 'El FCF GAAP (' + esc(gaapLbl) + ') está temporalmente deprimido por inversión en crecimiento; se aplica <strong>Flujo Normalizado (Owner Earnings: ' + esc(fmtCompact(fcfNorm, cur)) + ')</strong>.'
                : 'Mostrando <strong>FCF GAAP crudo (' + esc(gaapLbl) + ')</strong> sin ajustar por CapEx de crecimiento (Owner Earnings estimado: ' + esc(fmtCompact(fcfNorm, cur)) + ').') +
            '</span>' +
            (canToggleGaap
              ? '<button type="button" class="btn btn-ghost btn-sm" id="dcf-toggle-norm" style="font-size:0.74rem;padding:4px 9px">' + (dcf.useNormalized ? 'Comparar con FCF GAAP crudo' : 'Usar Flujo Normalizado') + '</button>'
              : '') +
          '</div>';
      }

      var formHtml = dcf.editOpen ? (
        '<div style="padding:12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);margin-bottom:14px">' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">' +
            '<div><label class="field-label" for="dcf-fcf-in">FCF base (en MM ' + esc(cur) + ')</label><input id="dcf-fcf-in" class="input num" type="number" step="10" value="' + (dcf.fcfBase ? (dcf.fcfBase / 1e6).toFixed(0) : '') + '" placeholder="Ej. 5000"></div>' +
            '<div><label class="field-label" for="dcf-g-in">' + (dcf.horizon === 10 ? 'Crec. inicial Año 1 (%)' : 'Crec. Años 1–5 (%)') + '</label><input id="dcf-g-in" class="input num" type="number" step="0.5" min="-5" max="35" value="' + dcf.growth + '"></div>' +
            '<div><label class="field-label" for="dcf-wacc-in">Costo Capital CAPM (%)</label><input id="dcf-wacc-in" class="input num" type="number" step="0.1" min="5" max="20" value="' + dcf.wacc + '"></div>' +
            '<div><label class="field-label" for="dcf-tg-in">Crec. perpetuo (%)</label><input id="dcf-tg-in" class="input num" type="number" step="0.1" min="0" max="5.5" value="' + dcf.termG + '"></div>' +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end;margin-top:10px">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="dcf-reset-btn">Restaurar supuestos base</button>' +
          '</div>' +
        '</div>'
      ) : '';

      var bodyHtml = '';
      if (!res || res.errorReason) {
        var reason = res ? res.errorReason : 'negFcf';
        var errTitle = reason === 'financial' ? 'Sector financiero (bancos / aseguradoras):'
          : (reason === 'highDebt' ? 'Deuda neta superior al flujo a 5 años:'
            : (reason === 'waccLow' ? 'Tasa de descuento demasiado baja:' : 'FCF negativo o no disponible:'));
        var errMsg = reason === 'financial'
          ? 'Los bancos y servicios financieros no se valúan con DCF tradicional de flujo libre. Ingresa un flujo normalizado manualmente si deseas simular un escenario.'
          : (reason === 'highDebt'
            ? 'Bajo el escenario conservador de 5 años, la deuda neta supera el valor presente descontado. Usa el horizonte estándar de 10 años o ajusta los supuestos.'
            : (reason === 'waccLow'
              ? 'La tasa de descuento CAPM debe superar el crecimiento perpetuo en al menos 0.5 puntos porcentuales.'
              : 'Esta emisora registra Flujo de Caja Libre TTM negativo o no disponible. Ingresa un FCF normalizado manualmente para activar el modelo DCF ilustrativo.'));
        bodyHtml =
          '<div style="padding:16px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);font-size:0.86rem">' +
            '<strong>' + esc(errTitle) + '</strong> ' +
            '<span style="color:var(--ink-secondary)">' + esc(errMsg) + '</span>' +
            '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn btn-secondary btn-sm" id="dcf-activate-manual">' + (reason === 'highDebt' ? 'Editar supuestos DCF' : 'Ingresar FCF normalizado') + '</button>' +
              (reason === 'highDebt' ? '<button type="button" class="btn btn-ghost btn-sm" id="dcf-switch-10y">Volver a 10 años (estándar)</button>' : '') +
            '</div>' +
          '</div>';
      } else {
        var fair = res.fairPerShare;
        var diffPct = ((fair - curPrice) / fair) * 100; // >0 = infravalorada
        var isUnder = diffPct > 20;
        var isOver = diffPct < -20;
        var statusTxt = diffPct > 0
          ? (diffPct.toFixed(1) + '% Infravalorada')
          : (Math.abs(diffPct).toFixed(1) + '% Sobrevalorada');
        var statusCol = isUnder ? 'var(--sig-green)' : (isOver ? 'var(--sig-red)' : 'var(--sig-amber)');

        var maxScale = Math.max(fair * 1.45, curPrice * 1.15);
        var pctOf = function (v) { return Math.max(4, Math.min(98, (v / maxScale) * 100)); };
        var pPrice = pctOf(curPrice);
        var pFair = pctOf(fair);
        var pPriceBar = Math.max(15, pPrice);
        var pFairBar = Math.max(15, pFair);
        var zUnder = pctOf(fair * 0.8);
        var zFairHi = pctOf(fair * 1.2);
        var brLeft = Math.min(pPriceBar, pFairBar);
        var brWidth = Math.max(2, Math.abs(pFairBar - pPriceBar));

        var thirdKpi = dcf.horizon === 10
          ? '<div class="fv-kpi"><div class="fv-kpi-lbl">Costo Capital CAPM (Ke)</div><div class="fv-kpi-val num" style="font-size:1rem">' + dcf.wacc + '%</div></div>'
          : '<div class="fv-kpi"><div class="fv-kpi-lbl">' + ((netDebt || 0) <= 0 ? '+ Caja Neta' : '− Deuda Neta') + '</div><div class="fv-kpi-val num" style="font-size:1rem">' + esc(fmtCompact(-(netDebt || 0), cur)) + '</div></div>';

        var baseKindLabel = (dcf.useNormalized && isCapexCycle && !dcf.manualEdited)
          ? 'Owner Earnings normalizado '
          : (dcf.manualEdited ? 'FCF manual ' : 'FCF GAAP base ');

        var extremeNote = Math.abs(diffPct) > 200
          ? '<div style="font-size:0.75rem;color:var(--ink-muted);margin-top:6px">Nota: Cuando una emisora cotiza a múltiplos muy elevados sobre su generación de caja actual (p. ej. expectativas de nuevos negocios), el DCF tradicional refleja una brecha amplia respecto al precio de mercado.</div>'
          : '';

        bodyHtml =
          '<div class="dcf-stage">' +
            '<div class="dcf-bracket-row">' +
              '<div class="dcf-bracket" style="left:' + brLeft.toFixed(1) + '%;width:' + brWidth.toFixed(1) + '%;border-color:' + statusCol + '">' +
                '<span class="dcf-bracket-lbl num" style="color:' + statusCol + '">' + esc(statusTxt) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="dcf-zones-box">' +
              '<div class="dcf-z-green" style="width:' + zUnder.toFixed(1) + '%"></div>' +
              '<div class="dcf-z-amber" style="width:' + Math.max(6, zFairHi - zUnder).toFixed(1) + '%"></div>' +
              '<div class="dcf-z-red" style="flex:1"></div>' +
              '<div class="dcf-bars-overlay">' +
                '<div class="dcf-bar-item" style="width:' + pPriceBar.toFixed(1) + '%;min-width:118px;background:#0F172A;border-right:3px solid #FBBF24">' +
                  '<div class="dcf-bar-txt"><span>Precio actual</span><strong class="num">' + esc(fmtPrice(curPrice, cur)) + '</strong></div>' +
                '</div>' +
                '<div class="dcf-bar-item" style="width:' + pFairBar.toFixed(1) + '%;min-width:118px;background:rgba(15,23,42,0.78);border-right:3px solid #FFFFFF">' +
                  '<div class="dcf-bar-txt"><span>Valor del flujo de caja</span><strong class="num">' + esc(fmtPrice(fair, cur)) + '</strong></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="dcf-axis-labels">' +
              '<span style="color:var(--sig-green)">20% Infravalorada</span>' +
              '<span style="color:var(--sig-amber)">Adecuado (±20%)</span>' +
              '<span style="color:var(--sig-red)">20% Sobrevalorada</span>' +
            '</div>' +
            '<div style="font-size:0.76rem;color:var(--ink-muted);margin-top:10px">Supuestos FCFE (' + dcf.horizon + ' años): ' + esc(baseKindLabel) + esc(fmtCompact(dcf.fcfBase, cur)) + (fxConverted ? ' (convertido de ' + esc(flat.finCurrency) + ' a ' + esc(cur) + ')' : '') + ' · Crec. Año 1: ' + dcf.growth + '%' + (dcf.horizon === 10 ? ' → desacelera a ' + dcf.termG + '% en Año 10' : '') + ' · CAPM (Ke): ' + dcf.wacc + '% · Perpetuidad: ' + dcf.termG + '%.</div>' +
            extremeNote +
            '<details style="margin-top:10px;border-top:1px solid var(--border);padding-top:8px;font-size:0.8rem;color:var(--ink-secondary)">' +
              '<summary style="cursor:pointer;font-weight:700;color:var(--ink)">Ver desglose del cálculo DCF (VP flujos, valor terminal y CAPM)</summary>' +
              '<div class="grid grid-4" style="gap:8px;margin-top:8px">' +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">VP Flujos (Años 1–' + dcf.horizon + ')</div><div class="fv-kpi-val num" style="font-size:1rem">' + esc(fmtCompact(res.pvSum, cur)) + '</div></div>' +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">VP Valor Terminal</div><div class="fv-kpi-val num" style="font-size:1rem">' + esc(fmtCompact(res.pvTerm, cur)) + '</div></div>' +
                thirdKpi +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">Valor Equidad ÷ Acciones</div><div class="fv-kpi-val num" style="font-size:1rem">' + esc(fmtPrice(fair, cur)) + '</div></div>' +
              '</div>' +
              '<p style="margin:8px 0 0;font-size:0.75rem;color:var(--ink-muted)">Metodología FCFE 2 Etapas (alineada a Simply Wall St): parte del FCF GAAP real LTM (o de <em>Owner Earnings</em> = OCF − CapEx de mantenimiento, acotado al 85% del NOPAT, cuando una empresa rentable atraviesa un ciclo extraordinario de inversión en CapEx &gt; 1.3× D&A), proyecta 10 años desacelerando suavemente hasta la tasa perpetua (' + dcf.termG + '%) y descuenta al Costo de Capital CAPM = Rf (' + swsRf + '%) + β acotada (' + swsBeta + ') × ERP (' + swsErp + '%). Estimación cuantitativa ilustrativa, editable en "Editar supuestos DCF".</p>' +
            '</details>' +
          '</div>';
      }

      host.innerHTML =
        '<div class="card" style="margin-bottom:16px">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px">' +
            '<div>' +
              '<span class="concept-tag">Modelo FCFE 2 Etapas (' + (dcf.horizon === 10 ? '10 años · Estándar Simply Wall St' : '5 años · Conservador') + ')</span>' +
              '<h3 style="margin:4px 0 2px">Precio de la acción vs. Valor del flujo de caja futuro</h3>' +
              '<p style="font-size:0.82rem;color:var(--ink-muted);margin:0">Estimación del valor intrínseco de ' + esc(sym) + ' descontando sus flujos de caja libres proyectados.</p>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
              '<div class="term-tf-group" aria-label="Horizonte DCF">' +
                '<button type="button" class="term-tf-btn' + (dcf.horizon === 10 ? ' active' : '') + '" data-dcf-h="10">10 años (estándar)</button>' +
                '<button type="button" class="term-tf-btn' + (dcf.horizon === 5 ? ' active' : '') + '" data-dcf-h="5">5 años (conservador)</button>' +
              '</div>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="dcf-edit-btn">' + (dcf.editOpen ? 'Ocultar supuestos' : 'Editar supuestos DCF') + '</button>' +
            '</div>' +
          '</div>' +
          capexNoticeHtml + formHtml + bodyHtml +
        '</div>';

      host.querySelectorAll('[data-dcf-h]').forEach(function (b) {
        b.addEventListener('click', function () {
          dcf.horizon = parseInt(b.getAttribute('data-dcf-h'), 10) || 10;
          dcf.termG = dcf.horizon === 10 ? defaultTermG : 2.5;
          paint();
        });
      });
      var editBtn = host.querySelector('#dcf-edit-btn');
      if (editBtn) editBtn.addEventListener('click', function () { dcf.editOpen = !dcf.editOpen; paint(); });
      var actBtn = host.querySelector('#dcf-activate-manual');
      if (actBtn) actBtn.addEventListener('click', function () { dcf.editOpen = true; paint(); });
      var sw10Btn = host.querySelector('#dcf-switch-10y');
      if (sw10Btn) sw10Btn.addEventListener('click', function () { dcf.horizon = 10; dcf.termG = defaultTermG; paint(); });
      var togNormBtn = host.querySelector('#dcf-toggle-norm');
      if (togNormBtn) togNormBtn.addEventListener('click', function () {
        dcf.useNormalized = !dcf.useNormalized;
        dcf.fcfBase = dcf.useNormalized ? fcfNorm : fcfGaap;
        paint();
      });
      var rstBtn = host.querySelector('#dcf-reset-btn');
      if (rstBtn) rstBtn.addEventListener('click', function () {
        dcf.horizon = 10;
        dcf.useNormalized = isCapexCycle;
        dcf.manualEdited = false;
        dcf.fcfBase = defaultFcf;
        dcf.growth = defaultG;
        dcf.wacc = defaultWacc;
        dcf.termG = defaultTermG;
        paint();
      });

      ['dcf-fcf-in', 'dcf-g-in', 'dcf-wacc-in', 'dcf-tg-in'].forEach(function (id) {
        var el = host.querySelector('#' + id);
        if (!el) return;
        el.addEventListener('change', function () {
          var vFcf = parseFloat(host.querySelector('#dcf-fcf-in').value);
          var vG = parseFloat(host.querySelector('#dcf-g-in').value);
          var vW = parseFloat(host.querySelector('#dcf-wacc-in').value);
          var vT = parseFloat(host.querySelector('#dcf-tg-in').value);
          if (isFinite(vFcf) && vFcf > 0) { dcf.fcfBase = vFcf * 1e6; dcf.manualEdited = true; }
          if (isFinite(vG)) dcf.growth = Math.max(-5, Math.min(35, vG));
          if (isFinite(vW)) dcf.wacc = Math.max(5, Math.min(20, vW));
          if (isFinite(vT)) dcf.termG = Math.max(0, Math.min(5.5, vT));
          paint();
        });
      });
    }

    paint();
  }

  /* ========================================================================
     6. VALOR JUSTO HOY SEGÚN TUS SUPUESTOS A 5 AÑOS + TESIS GUARDADAS
     ======================================================================== */
  var FV_STORAGE_KEY = 'fundamenta_fair_values_v2';

  function loadSavedFV(sym) {
    try {
      var raw = global.localStorage.getItem(FV_STORAGE_KEY);
      var all = raw ? JSON.parse(raw) : {};
      return Array.isArray(all[sym]) ? all[sym] : [];
    } catch (e) { return []; }
  }

  function saveFVEntry(sym, entry) {
    try {
      var raw = global.localStorage.getItem(FV_STORAGE_KEY);
      var all = raw ? JSON.parse(raw) : {};
      if (!Array.isArray(all[sym])) all[sym] = [];
      all[sym].unshift(entry);
      all[sym] = all[sym].slice(0, 12);
      global.localStorage.setItem(FV_STORAGE_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  function deleteFVEntry(sym, id) {
    try {
      var raw = global.localStorage.getItem(FV_STORAGE_KEY);
      var all = raw ? JSON.parse(raw) : {};
      if (Array.isArray(all[sym])) {
        all[sym] = all[sym].filter(function (x) { return x.id !== id; });
        global.localStorage.setItem(FV_STORAGE_KEY, JSON.stringify(all));
      }
    } catch (e) {}
  }

  function renderFairValue5Y(host, data) {
    if (!host || !data) return;
    var cur = data.profile.currency || 'USD';
    var sym = data.profile.symbol;
    var curPrice = (data.quote && data.quote.price) || 1;
    var flat = (data.metrics50 && data.metrics50.flat) || {};
    var rawEps = data.quote && data.quote.epsTtm;
    var rawFwd = data.quote && data.quote.forwardEps;
    var isEpsPlaceholder = !(rawEps > 0) && !(rawFwd > 0);
    var epsBase = (rawEps > 0) ? rawEps : ((rawFwd > 0) ? rawFwd : 1);
    var isFcfPlaceholder = !(flat.fcf > 0 && data.quote && data.quote.shares > 0);
    var fcfPerShare = !isFcfPlaceholder ? (flat.fcf / data.quote.shares) : epsBase;
    var curPe = (flat.peTtm > 0 && flat.peTtm < 80) ? Math.round(flat.peTtm) : 20;
    var curPfcf = (flat.pfcf > 0 && flat.pfcf < 80) ? Math.round(flat.pfcf) : 22;
    var defG = flat.revCagr != null ? Math.max(0, Math.min(25, Math.round(flat.revCagr))) : 10;

    var st = {
      basis: 'pe', // 'pe' | 'pfcf'
      scenario: 'Base',
      metricVal: epsBase,
      g: defG,
      mult: curPe,
      req: 10
    };

    function applyPreset(name) {
      st.scenario = name;
      var baseM = st.basis === 'pfcf' ? curPfcf : curPe;
      if (name === 'Pesimista') { st.g = Math.max(0, defG - 5); st.mult = Math.max(8, Math.round(baseM * 0.75)); st.req = 12; }
      else if (name === 'Optimista') { st.g = Math.min(35, defG + 5); st.mult = Math.min(60, Math.round(baseM * 1.15)); st.req = 10; }
      else { st.g = defG; st.mult = baseM; st.req = 10; }
      st.metricVal = st.basis === 'pfcf' ? fcfPerShare : epsBase;
    }

    function paint() {
      var saved = loadSavedFV(sym);
      var m5 = st.metricVal * Math.pow(1 + st.g / 100, 5);
      var price5 = m5 * st.mult;
      var fvToday = price5 / Math.pow(1 + st.req / 100, 5);
      var retAnnual = (price5 > 0 && curPrice > 0) ? ((Math.pow(price5 / curPrice, 1 / 5) - 1) * 100) : 0;
      var totalRet5 = (curPrice > 0) ? (((price5 / curPrice) - 1) * 100) : 0;
      var earnGrowth5 = (Math.pow(1 + st.g / 100, 5) - 1) * 100;
      var gapPct = fvToday > 0 ? ((curPrice - fvToday) / fvToday) * 100 : 0; // negativo = precio abajo del valor justo

      var zoneCls = gapPct <= -10 ? 'sig-green' : (gapPct <= 10 ? 'sig-amber' : 'sig-red');
      var zoneTxt = gapPct <= -10 ? 'Por debajo de tu valor justo' : (gapPct <= 10 ? 'Cerca de tu valor justo' : 'Por encima de tu valor justo');
      var gapLine = gapPct < 0
        ? 'El precio está ' + Math.abs(gapPct).toFixed(0) + '% abajo de tu valor justo'
        : 'El precio está ' + Math.abs(gapPct).toFixed(0) + '% arriba de tu valor justo';

      // Posición del pin "Precio hoy" en la barra de 3 zonas (50% = Tu valor justo)
      var pinPct = fvToday > 0 ? Math.max(4, Math.min(96, 50 + (gapPct * 0.9))) : 50;

      host.innerHTML =
        '<div class="card" style="margin-bottom:16px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
            '<div>' +
              '<span class="concept-tag" style="margin:0">Escenarios a 5 años · Supuestos propios</span>' +
              '<h3 style="margin:4px 0 0">Valor justo hoy según tus supuestos</h3>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<div class="term-tf-group">' +
                '<button type="button" class="term-tf-btn' + (st.basis === 'pe' ? ' active' : '') + '" data-fv-basis="pe">Base P/E</button>' +
                '<button type="button" class="term-tf-btn' + (st.basis === 'pfcf' ? ' active' : '') + '" data-fv-basis="pfcf">Base P/FCF</button>' +
              '</div>' +
              '<div class="term-tf-group">' +
                ['Pesimista', 'Base', 'Optimista'].map(function (sc) {
                  return '<button type="button" class="term-tf-btn' + (st.scenario === sc ? ' active' : '') + '" data-fv-pre="' + sc + '">' + sc + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="grid grid-2" style="align-items:start;gap:20px">' +
            /* CONTROLES IZQUIERDA */
            '<div style="display:grid;gap:12px">' +
              '<div><label class="field-label" for="fv-base">' + (st.basis === 'pfcf' ? 'FCF por acción actual' : 'BPA actual') + ' (' + esc(cur) + ')</label><input id="fv-base" class="input num" type="number" step="0.01" min="0.01" value="' + st.metricVal.toFixed(2) + '">' +
                ((st.basis === 'pe' && isEpsPlaceholder) ? '<div style="font-size:0.74rem;color:var(--sig-amber);margin-top:4px">Aviso: el BPA actual es negativo (' + (rawEps != null ? fmtPrice(rawEps, cur) : 'N/D') + '). Se precargó $1.00 como base hipotética para simular utilidades normalizadas.</div>' : '') +
                ((st.basis === 'pfcf' && isFcfPlaceholder) ? '<div style="font-size:0.74rem;color:var(--sig-amber);margin-top:4px">Aviso: FCF TTM negativo o no disponible. Ajusta un FCF/acción normalizado manualmente.</div>' : '') +
              '</div>' +
              '<div><label class="field-label" for="fv-g">Crecimiento anual esperado: <strong class="num" id="fv-g-lbl">' + st.g + '%</strong></label><input id="fv-g" type="range" min="0" max="40" step="0.5" value="' + st.g + '" style="width:100%;accent-color:var(--sig-blue)"></div>' +
              '<div><label class="field-label" for="fv-mult">Múltiplo ' + (st.basis === 'pfcf' ? 'P/FCF' : 'P/E') + ' de salida (año 5): <strong class="num" id="fv-m-lbl">' + st.mult + 'x</strong></label><input id="fv-mult" type="range" min="5" max="60" step="1" value="' + st.mult + '" style="width:100%;accent-color:var(--sig-blue)"></div>' +
              '<div><label class="field-label" for="fv-req">Retorno anual requerido: <strong class="num" id="fv-r-lbl">' + st.req + '%</strong></label><input id="fv-req" type="range" min="5" max="25" step="0.5" value="' + st.req + '" style="width:100%;accent-color:var(--sig-blue)"></div>' +
            '</div>' +

            /* SALIDA VISUAL DERECHA (FIEL A IMAGEN 6) */
            '<div>' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
                '<div>' +
                  '<div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;color:var(--sig-green);text-transform:uppercase">VALOR JUSTO HOY SEGÚN TUS SUPUESTOS A 5 AÑOS</div>' +
                  '<div class="num" id="fv-big" style="font-size:clamp(1.9rem,3.2vw,2.5rem);font-weight:800;line-height:1.08;margin:4px 0 6px">' + esc(fmtPrice(fvToday, cur)) + '</div>' +
                  '<span class="sig ' + zoneCls + '" id="fv-zone-pill">● ' + esc(zoneTxt) + '</span>' +
                  '<div id="fv-gap-txt" style="font-size:0.84rem;margin-top:6px;font-weight:600">' + esc(gapLine) + '</div>' +
                  '<div style="font-size:0.78rem;color:var(--ink-muted)">Precio hoy ' + esc(fmtPrice(curPrice, cur)) + '</div>' +
                '</div>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="fv-save-btn" style="display:inline-flex;align-items:center;gap:6px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><span>Guardar</span></button>' +
              '</div>' +

              /* TERMÓMETRO HORIZONTAL DE 3 SEGMENTOS */
              '<div class="fv-thermo-wrap">' +
                '<div class="fv-pin" id="fv-pin" style="left:' + pinPct.toFixed(1) + '%"><span>Precio hoy</span><div class="fv-pin-dot"></div></div>' +
                '<div class="fv-thermo-bar">' +
                  '<div class="fv-seg-green"></div>' +
                  '<div class="fv-seg-amber"><div class="fv-fair-tick"></div></div>' +
                  '<div class="fv-seg-red"></div>' +
                '</div>' +
                '<div class="fv-thermo-labels"><span>Por debajo</span><span>Tu valor justo</span><span>Por encima</span></div>' +
              '</div>' +

              /* 4 TARJETAS KPI */
              '<div class="grid grid-2" style="gap:10px;margin-top:14px">' +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">Retorno anual con el precio de hoy</div><div class="fv-kpi-val num" id="fv-k-ret" style="color:' + (retAnnual >= st.req ? 'var(--sig-green)' : 'var(--sig-amber)') + '">' + retAnnual.toFixed(1) + '%</div><div class="fv-kpi-sub" id="fv-k-req">contra tu retorno requerido de ' + st.req.toFixed(1) + '%</div></div>' +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">Rendimiento total (5 años)</div><div class="fv-kpi-val num" id="fv-k-tot" style="color:' + (totalRet5 >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + (totalRet5 >= 0 ? '+' : '') + totalRet5.toFixed(0) + '%</div><div class="fv-kpi-sub">en 5 años</div></div>' +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">Precio en 5 años</div><div class="fv-kpi-val num" id="fv-k-p5">' + esc(fmtPrice(price5, cur)) + '</div><div class="fv-kpi-sub">con tus supuestos</div></div>' +
                '<div class="fv-kpi"><div class="fv-kpi-lbl">Crecimiento de ganancias (5 años)</div><div class="fv-kpi-val num" id="fv-k-eg" style="color:var(--sig-green)">+' + earnGrowth5.toFixed(0) + '%</div><div class="fv-kpi-sub">acumulado compuesto</div></div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          /* TUS VALORES JUSTOS GUARDADOS */
          '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
              '<div><h4 style="margin:0">Tus valores justos guardados</h4><span style="font-size:0.78rem;color:var(--ink-muted)">Para comparar cómo cambia tu tesis con el tiempo</span></div>' +
              '<span class="snapshot-tag">' + saved.length + ' guardado' + (saved.length === 1 ? '' : 's') + '</span>' +
            '</div>' +
            (saved.length ? (
              '<div style="display:grid;gap:8px">' +
                saved.map(function (sv) {
                  var svGap = sv.fvToday > 0 ? ((curPrice - sv.fvToday) / sv.fvToday) * 100 : 0;
                  var svCls = svGap <= -10 ? 'sig-green' : (svGap <= 10 ? 'sig-amber' : 'sig-red');
                  var svLbl = svGap < 0 ? ('Precio ' + Math.abs(svGap).toFixed(0) + '% abajo') : ('Precio ' + Math.abs(svGap).toFixed(0) + '% arriba');
                  return '<div class="fv-saved-row">' +
                    '<div><div style="font-size:0.74rem;color:var(--ink-muted)">' + esc(sv.date) + '</div><strong class="num" style="font-size:1.02rem">' + esc(fmtPrice(sv.fvToday, cur)) + '</strong></div>' +
                    '<div><span class="sig ' + svCls + '" style="font-size:0.72rem">● ' + esc(svLbl) + '</span><div style="font-size:0.74rem;color:var(--ink-muted);margin-top:2px">Hoy ' + esc(fmtPrice(curPrice, cur)) + ' · al guardar ' + esc(fmtPrice(sv.priceAtSave, cur)) + '</div></div>' +
                    '<div style="font-size:0.78rem"><strong>' + esc(sv.scenario) + ' · ' + (sv.basis === 'pfcf' ? 'P/FCF' : 'P/E') + '</strong><div style="color:var(--ink-muted)">Crece ' + sv.g + '% al año · ' + sv.mult + 'x · retorno ' + sv.req + '% · 5 años</div></div>' +
                    '<div style="display:flex;gap:6px"><button type="button" class="btn btn-secondary btn-sm" data-fv-load="' + esc(sv.id) + '" style="padding:4px 10px">Cargar</button><button type="button" class="btn btn-ghost btn-sm" data-fv-del="' + esc(sv.id) + '" style="padding:4px 10px">Borrar</button></div>' +
                  '</div>';
                }).join('') +
              '</div>'
            ) : '<p style="font-size:0.82rem;color:var(--ink-muted);margin:0">Aún no has guardado tesis para ' + esc(sym) + '. Ajusta tus supuestos arriba y pulsa «Guardar».</p>') +
          '</div>' +
        '</div>';

      // Wire events
      host.querySelectorAll('[data-fv-basis]').forEach(function (b) {
        b.addEventListener('click', function () {
          st.basis = b.getAttribute('data-fv-basis');
          st.metricVal = st.basis === 'pfcf' ? fcfPerShare : epsBase;
          st.mult = st.basis === 'pfcf' ? curPfcf : curPe;
          paint();
        });
      });
      host.querySelectorAll('[data-fv-pre]').forEach(function (b) {
        b.addEventListener('click', function () { applyPreset(b.getAttribute('data-fv-pre')); paint(); });
      });

      function liveUpdate() {
        var bVal = parseFloat(host.querySelector('#fv-base').value);
        if (isFinite(bVal) && bVal > 0) st.metricVal = bVal;
        st.g = parseFloat(host.querySelector('#fv-g').value) || 0;
        st.mult = parseFloat(host.querySelector('#fv-mult').value) || 10;
        st.req = parseFloat(host.querySelector('#fv-req').value) || 10;
        host.querySelector('#fv-g-lbl').textContent = st.g + '%';
        host.querySelector('#fv-m-lbl').textContent = st.mult + 'x';
        host.querySelector('#fv-r-lbl').textContent = st.req + '%';

        var nm5 = st.metricVal * Math.pow(1 + st.g / 100, 5);
        var np5 = nm5 * st.mult;
        var nfv = np5 / Math.pow(1 + st.req / 100, 5);
        var nret = (np5 > 0 && curPrice > 0) ? ((Math.pow(np5 / curPrice, 1 / 5) - 1) * 100) : 0;
        var ntot = (curPrice > 0) ? (((np5 / curPrice) - 1) * 100) : 0;
        var neg = (Math.pow(1 + st.g / 100, 5) - 1) * 100;
        var ngap = nfv > 0 ? ((curPrice - nfv) / nfv) * 100 : 0;
        var npin = nfv > 0 ? Math.max(4, Math.min(96, 50 + (ngap * 0.9))) : 50;

        host.querySelector('#fv-big').textContent = fmtPrice(nfv, cur);
        var zp = host.querySelector('#fv-zone-pill');
        zp.className = 'sig ' + (ngap <= -10 ? 'sig-green' : (ngap <= 10 ? 'sig-amber' : 'sig-red'));
        zp.textContent = '● ' + (ngap <= -10 ? 'Por debajo de tu valor justo' : (ngap <= 10 ? 'Cerca de tu valor justo' : 'Por encima de tu valor justo'));
        host.querySelector('#fv-gap-txt').textContent = ngap < 0
          ? ('El precio está ' + Math.abs(ngap).toFixed(0) + '% abajo de tu valor justo')
          : ('El precio está ' + Math.abs(ngap).toFixed(0) + '% arriba de tu valor justo');
        host.querySelector('#fv-pin').style.left = npin.toFixed(1) + '%';
        var kr = host.querySelector('#fv-k-ret');
        kr.textContent = nret.toFixed(1) + '%';
        kr.style.color = nret >= st.req ? 'var(--sig-green)' : 'var(--sig-amber)';
        host.querySelector('#fv-k-req').textContent = 'contra tu retorno requerido de ' + st.req.toFixed(1) + '%';
        var kt = host.querySelector('#fv-k-tot');
        kt.textContent = (ntot >= 0 ? '+' : '') + ntot.toFixed(0) + '%';
        kt.style.color = ntot >= 0 ? 'var(--sig-green)' : 'var(--sig-red)';
        host.querySelector('#fv-k-p5').textContent = fmtPrice(np5, cur);
        host.querySelector('#fv-k-eg').textContent = '+' + neg.toFixed(0) + '%';
      }

      ['fv-base', 'fv-g', 'fv-mult', 'fv-req'].forEach(function (id) {
        host.querySelector('#' + id).addEventListener('input', liveUpdate);
      });

      host.querySelector('#fv-save-btn').addEventListener('click', function () {
        var nm5 = st.metricVal * Math.pow(1 + st.g / 100, 5);
        var np5 = nm5 * st.mult;
        var nfv = np5 / Math.pow(1 + st.req / 100, 5);
        saveFVEntry(sym, {
          id: Date.now().toString(36),
          date: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
          basis: st.basis,
          scenario: st.scenario,
          metricVal: st.metricVal,
          g: st.g,
          mult: st.mult,
          req: st.req,
          fvToday: nfv,
          priceAtSave: curPrice
        });
        paint();
      });

      host.querySelectorAll('[data-fv-load]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-fv-load');
          var item = loadSavedFV(sym).find(function (x) { return x.id === id; });
          if (!item) return;
          st.basis = item.basis || 'pe';
          st.scenario = item.scenario || 'Base';
          st.metricVal = item.metricVal || epsBase;
          st.g = item.g;
          st.mult = item.mult;
          st.req = item.req;
          paint();
        });
      });

      host.querySelectorAll('[data-fv-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          deleteFVEntry(sym, b.getAttribute('data-fv-del'));
          paint();
        });
      });
    }

    paint();
  }

  /* ========================================================================
     7. GRÁFICA HORIZONTAL "MÚLTIPLO VS. SIMILARES" (FIEL A IMAGEN 8)
     ======================================================================== */
  function renderPeersBarChart(host, selfRow, peers, metricDef) {
    if (!host) return;
    var all = [selfRow].concat(peers || []);
    var valid = all.filter(function (x) {
      var v = x[metricDef.key];
      return v != null && isFinite(v) && (metricDef.allowNeg || v > 0);
    }).sort(function (a, b) { return b[metricDef.key] - a[metricDef.key]; });

    if (!valid.length) {
      host.innerHTML = '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0">Sin datos comparables suficientes para graficar ' + esc(metricDef.label) + '.</p>';
      return;
    }

    var peerOnly = valid.filter(function (x) { return !x.isSelf; });
    var avgSrc = peerOnly.length ? peerOnly : valid;
    var avg = avgSrc.reduce(function (s, x) { return s + x[metricDef.key]; }, 0) / avgSrc.length;
    var maxVal = Math.max(avg * 1.35, Math.max.apply(null, valid.map(function (x) { return x[metricDef.key]; }))) * 1.08;
    var avgPct = Math.max(8, Math.min(88, (avg / maxVal) * 100));

    host.innerHTML =
      '<div class="peer-vs-wrap">' +
        '<div class="peer-vs-main">' +
          '<div class="peer-vs-flag-row">' +
            '<div class="peer-vs-avg-flag" style="left:' + avgPct.toFixed(1) + '%">Promedio de similares <strong class="num">' + esc(metricDef.fmt(avg)) + '</strong></div>' +
          '</div>' +
          '<div class="peer-vs-canvas">' +
            '<div class="peer-vs-z-cheap" style="width:' + avgPct.toFixed(1) + '%"></div>' +
            '<div class="peer-vs-z-rich" style="left:' + avgPct.toFixed(1) + '%;width:' + (100 - avgPct).toFixed(1) + '%"></div>' +
            '<div class="peer-vs-avg-line" style="left:' + avgPct.toFixed(1) + '%"></div>' +
            '<div class="peer-vs-rows">' +
              valid.map(function (r) {
                var v = r[metricDef.key];
                var wPct = Math.max(8, Math.min(99, (v / maxVal) * 100));
                return '<div class="peer-vs-row">' +
                  '<div class="peer-vs-bar' + (r.isSelf ? ' is-self' : '') + '" style="width:' + wPct.toFixed(1) + '%">' +
                    '<strong class="num">' + esc(metricDef.fmt(v)) + '</strong>' +
                    '<span class="peer-vs-lbl' + (r.isSelf ? ' is-self-tag' : '') + '">' + esc(r.name || r.symbol) + '</span>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="peer-vs-side">' +
          '<div class="peer-vs-side-hdr">Crec. ingresos</div>' +
          valid.map(function (r) {
            var g = r.revGrowth;
            return '<div class="peer-vs-side-cell num" style="color:' + (g != null && g >= 0 ? 'var(--sig-green)' : (g != null ? 'var(--sig-red)' : 'var(--ink-muted)')) + '">' +
              (g != null && isFinite(g) ? ((g >= 0 ? '+' : '') + g.toFixed(1) + '%') : 'N/D') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  global.FundamentaCharts = {
    renderCashflowTrio: renderCashflowTrio,
    renderHistoricalPEChart: renderHistoricalPEChart,
    renderSP500PEContext: renderSP500PEContext,
    renderPriceTargetsCone: renderPriceTargetsCone,
    renderDCFVisual: renderDCFVisual,
    renderFairValue5Y: renderFairValue5Y,
    renderPeersBarChart: renderPeersBarChart
  };
})(window);
