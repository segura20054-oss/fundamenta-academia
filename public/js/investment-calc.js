/* ==========================================================================
   FUNDAMENTA · Calculadora Doble de Inversión (Inicio · v2 Auditada Ronda 4)
   Modo 1: Interés Compuesto (estilo Investor.gov con varianza ±% y validación)
   Modo 2: Renta Variable Histórica por Acción (Año/Mes/Día exacto · 2 líneas:
           Real vs. Promedio CAGR/TIR exacto, inspector interactivo y presets)
   ========================================================================== */
(function (global) {
  'use strict';

  var MAX_END_ISO = '2026-11-23';
  var MIN_START_ISO = '2018-12-31';

  function fmtUSD(v) {
    return '$' + Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtShortUSD(v) {
    if (Math.abs(v) >= 1e9) return '$' + (v / 1e9).toFixed(2) + 'B';
    if (Math.abs(v) >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
    if (Math.abs(v) >= 1e3) return '$' + (v / 1e3).toFixed(1) + 'k';
    return '$' + v.toFixed(0);
  }
  function parseDateMs(iso) {
    var parts = iso.split('-').map(Number);
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }
  function formatISO(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function priceAtDate(points, targetMs) {
    var parsed = points.map(function (p) { return [parseDateMs(p[0]), p[1], p[0]]; });
    var exact = false;
    for (var j = 0; j < parsed.length; j++) {
      if (Math.abs(parsed[j][0] - targetMs) < 86400000) return { price: parsed[j][1], exact: true };
    }
    if (targetMs <= parsed[0][0]) return { price: parsed[0][1], exact: true };
    if (targetMs >= parsed[parsed.length - 1][0]) return { price: parsed[parsed.length - 1][1], exact: true };
    for (var i = 0; i < parsed.length - 1; i++) {
      var t0 = parsed[i][0], t1 = parsed[i + 1][0];
      if (targetMs >= t0 && targetMs <= t1) {
        var ratio = (targetMs - t0) / (t1 - t0 || 1);
        return { price: parsed[i][1] + (parsed[i + 1][1] - parsed[i][1]) * ratio, exact: exact };
      }
    }
    return { price: parsed[parsed.length - 1][1], exact: true };
  }

  /* Convención exacta de Investor.gov (SEC):
     - Capitalización anual (1), semestral (2), trimestral (4) o mensual (12):
       el interés r/n se aplica al saldo y las contribuciones del periodo (12/n × pmtMonthly)
       se suman al cierre de cada periodo de capitalización.
       Ej.: $10,000 + $300/mes a 8% Anual → Año 1 = $14,400.00, Año 15 = $129,469.30.
     - Capitalización diaria (365): factor mensual efectivo (1 + r/365)^(365/12) con aporte mensual al cierre. */
  function computeCompound(P, pmtMonthly, years, annualRatePct, compPerYear) {
    var r = annualRatePct / 100;
    var rows = [];
    var bal = P;
    var contrib = P;
    rows.push({ year: 0, balance: bal, contrib: contrib, interest: 0 });
    var n = Number(compPerYear) || 1;
    for (var y = 1; y <= years; y++) {
      if (n === 1 || n === 2 || n === 4 || n === 12) {
        var periodRate = r / n;
        var pmtPerPeriod = pmtMonthly * (12 / n);
        for (var p = 0; p < n; p++) {
          bal = bal * (1 + periodRate) + pmtPerPeriod;
          contrib += pmtPerPeriod;
        }
      } else {
        var effMonthly = Math.pow(1 + r / n, n / 12) - 1;
        for (var m = 1; m <= 12; m++) {
          bal = bal * (1 + effMonthly) + pmtMonthly;
          contrib += pmtMonthly;
        }
      }
      rows.push({ year: y, balance: bal, contrib: contrib, interest: bal - contrib });
    }
    return rows;
  }

  /* Resuelve por bisección la tasa anual compuesta exacta (TIR) tal que el camino suavizado
     con las mismas aportaciones termine en el mismo valor final real (corrección F4-3) */
  function solveEffectiveRate(timeline, initAmt, monthlyAmt, targetFinal) {
    function simFinal(rate) {
      var bal = initAmt;
      for (var i = 1; i < timeline.length; i++) {
        var dtYears = (timeline[i] - timeline[i - 1]) / (365.25 * 86400000);
        var dtMonths = (timeline[i] - timeline[i - 1]) / (30.4375 * 86400000);
        bal = bal * Math.pow(1 + rate, dtYears) + (monthlyAmt * dtMonths);
      }
      return bal;
    }
    var lo = -0.95, hi = 5.0;
    for (var iter = 0; iter < 40; iter++) {
      var mid = (lo + hi) / 2;
      if (simFinal(mid) < targetFinal) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function renderMultiLineSVG(seriesList, xLabels, ariaLabel, activeIdx) {
    var W = 720, H = 266, padL = 68, padR = 24, padT = 22, padB = 34;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;

    var allVals = [];
    seriesList.forEach(function (s) { s.values.forEach(function (v) { allVals.push(v); }); });
    var maxV = Math.max.apply(null, allVals) || 1;
    var minV = Math.min(0, Math.min.apply(null, allVals));
    var span = (maxV - minV) * 1.08 || 1;
    var n = xLabels.length;

    function xAt(i) { return padL + (n <= 1 ? 0 : (i / (n - 1)) * innerW); }
    function yAt(v) { return padT + innerH - ((v - minV) / span) * innerH; }

    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var val = minV + span * f;
      var y = yAt(val).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.12"/>' +
        '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.72">' + fmtShortUSD(val) + '</text>';
    }).join('');

    var stepX = Math.max(1, Math.ceil((n - 1) / 6));
    var xTicks = xLabels.map(function (lbl, i) {
      if (i !== 0 && i !== n - 1 && i % stepX !== 0) return '';
      return '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.78">' + lbl + '</text>';
    }).join('');

    var guide = '';
    if (typeof activeIdx === 'number' && activeIdx >= 0 && activeIdx < n) {
      var gx = xAt(activeIdx).toFixed(1);
      guide = '<line x1="' + gx + '" y1="' + padT + '" x2="' + gx + '" y2="' + (padT + innerH) + '" stroke="#7D5218" stroke-width="1.4" stroke-dasharray="3 3"/>';
    }

    var paths = seriesList.map(function (s) {
      var pts = s.values.map(function (v, i) { return xAt(i).toFixed(1) + ',' + yAt(v).toFixed(1); }).join(' ');
      var dash = s.dashed ? ' stroke-dasharray="7 5"' : '';
      var hiIdx = (typeof activeIdx === 'number' && activeIdx >= 0 && activeIdx < s.values.length) ? activeIdx : (s.values.length - 1);
      var hx = xAt(hiIdx).toFixed(1);
      var hy = yAt(s.values[hiIdx]).toFixed(1);
      return '<polyline fill="none" stroke="' + s.color + '" stroke-width="' + (s.width || 2.8) + '"' + dash + ' points="' + pts + '"/>' +
        '<circle cx="' + hx + '" cy="' + hy + '" r="5" fill="' + s.color + '" stroke="#FFFDF8" stroke-width="1.5"/>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + ariaLabel + '">' +
      grid + guide + paths + xTicks + '</svg>';
  }

  function initInvestmentCalculator(containerId) {
    var host = document.getElementById(containerId);
    if (!host) return;
    var stocks = global.FundamentaStockHistory || {};
    var tickers = Object.keys(stocks);

    host.innerHTML =
      '<div class="tabs" role="tablist" aria-label="Modo de calculadora">' +
        '<button type="button" class="tab-btn active" role="tab" aria-selected="true" data-ic-tab="compound">1. Interés compuesto (estilo Investor.gov)</button>' +
        '<button type="button" class="tab-btn" role="tab" aria-selected="false" data-ic-tab="equity">2. Renta variable histórica (por acción y fecha)</button>' +
      '</div>' +

      /* ==================== PANEL 1: INTERÉS COMPUESTO ==================== */
      '<div id="ic-panel-compound">' +
        '<div class="grid grid-2" style="align-items:start">' +
          '<div class="card" style="background:var(--bg-subtle)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
              '<span class="concept-tag">Paso 1 a 4 · Modelo Investor.gov</span>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="ic-reset">Restablecer</button>' +
            '</div>' +
            '<div style="display:grid;gap:10px;margin-top:8px">' +
              '<div class="grid grid-2">' +
                '<div><label class="field-label" for="ic-init">Inversión inicial ($)</label><input id="ic-init" class="input num" type="number" min="0" max="100000000" step="100" value="10000"></div>' +
                '<div><label class="field-label" for="ic-monthly">Contribución mensual ($)</label><input id="ic-monthly" class="input num" type="number" min="0" max="10000000" step="50" value="300"></div>' +
              '</div>' +
              '<div class="grid grid-2">' +
                '<div><label class="field-label" for="ic-years">Horizonte en años (1–50)</label><input id="ic-years" class="input num" type="number" min="1" max="50" step="1" value="15"></div>' +
                '<div><label class="field-label" for="ic-freq">Capitalización (fórmula Investor.gov)</label>' +
                  '<select id="ic-freq" class="input">' +
                    '<option value="1" selected>Anual (1/año · estándar Investor.gov)</option>' +
                    '<option value="2">Semestral (2/año)</option>' +
                    '<option value="4">Trimestral (4/año)</option>' +
                    '<option value="12">Mensual (12/año)</option>' +
                    '<option value="365">Diaria (365/año)</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="grid grid-2">' +
                '<div><label class="field-label" for="ic-rate">Tasa anual estimada (%)</label><input id="ic-rate" class="input num" type="number" min="0" max="40" step="0.5" value="8"></div>' +
                '<div><label class="field-label" for="ic-var">Rango de varianza (± %)</label><input id="ic-var" class="input num" type="number" min="0" max="15" step="0.5" value="2"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="grid grid-3" id="ic-comp-kpis" style="margin-bottom:12px"></div>' +
            '<div class="chart-frame" id="ic-comp-chart"></div>' +
            '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700;font-size:0.86rem;color:var(--sig-blue)">Ver tabla año por año</summary>' +
              '<div class="table-wrap" id="ic-comp-table" style="margin-top:8px;max-height:260px;overflow-y:auto"></div>' +
            '</details>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* ==================== PANEL 2: RENTA VARIABLE HISTÓRICA ==================== */
      '<div id="ic-panel-equity" hidden>' +
        '<div class="grid grid-2" style="align-items:start">' +
          '<div class="card" style="background:var(--bg-subtle)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<span class="concept-tag">Simulador real · 2018-12-31 a 2026-11-23</span>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="eq-reset">Restablecer</button>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px">' +
              '<button type="button" class="btn btn-ghost btn-sm" data-eq-preset="2019-01-02">Desde 2019</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-eq-preset="2022-12-30">Desde valle 2022</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-eq-preset="2021-11-23">Últimos 5 años</button>' +
            '</div>' +
            '<div style="display:grid;gap:10px">' +
              '<div><label class="field-label" for="eq-ticker">Selecciona la acción o índice</label>' +
                '<select id="eq-ticker" class="input">' +
                  tickers.map(function (t) { return '<option value="' + t + '">' + t + ' · ' + stocks[t].name + '</option>'; }).join('') +
                '</select>' +
              '</div>' +
              '<div class="grid grid-2">' +
                '<div><label class="field-label" for="eq-init">Inversión inicial ($)</label><input id="eq-init" class="input num" type="number" min="1" max="100000000" step="100" value="10000"></div>' +
                '<div><label class="field-label" for="eq-monthly">Aportación mensual opcional ($)</label><input id="eq-monthly" class="input num" type="number" min="0" max="10000000" step="50" value="0"></div>' +
              '</div>' +
              '<div>' +
                '<label class="field-label">Fecha de inicio (Año · Mes · Día)</label>' +
                '<div style="display:grid;grid-template-columns:1.1fr 1.2fr 0.8fr;gap:6px">' +
                  '<select id="eq-year" class="input" aria-label="Año de inicio">' +
                    [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map(function (y) {
                      return '<option value="' + y + '"' + (y === 2021 ? ' selected' : '') + '>' + y + '</option>';
                    }).join('') +
                  '</select>' +
                  '<select id="eq-month" class="input" aria-label="Mes de inicio">' +
                    ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].map(function (m, i) {
                      return '<option value="' + (i + 1) + '"' + (i === 0 ? ' selected' : '') + '>' + m + '</option>';
                    }).join('') +
                  '</select>' +
                  '<select id="eq-day" class="input" aria-label="Día de inicio"></select>' +
                '</div>' +
              '</div>' +
              '<div><label class="field-label" for="eq-end">Fecha final de comparación (máx. 23-nov-2026)</label>' +
                '<input id="eq-end" class="input num" type="date" min="2019-01-01" max="' + MAX_END_ISO + '" value="' + MAX_END_ISO + '">' +
              '</div>' +
              '<p id="eq-source-note" style="font-size:0.8rem;margin:0;color:var(--ink-muted)"></p>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="grid grid-3" id="eq-kpis" style="margin-bottom:12px"></div>' +
            '<div class="chart-frame" id="eq-chart"></div>' +
            '<div class="slider-row" id="eq-inspect-wrap" style="margin:10px 0 4px">' +
              '<div class="slider-head"><label for="eq-inspect" style="font-size:0.82rem">Inspeccionar fecha en la gráfica (Real vs. Promedio)</label><span class="num" id="eq-inspect-read" style="font-size:0.82rem"></span></div>' +
              '<input id="eq-inspect" type="range" min="0" max="1" step="1" value="1">' +
            '</div>' +
            '<p id="eq-insight" style="font-size:0.85rem;margin:8px 0 0"></p>' +
          '</div>' +
        '</div>' +
        '<div class="disclaimer-box" style="margin-top:14px">' +
          '<strong>Nota metodológica y educativa:</strong>' +
          '<span>Precios ajustados por splits hasta el <strong>23-nov-2026</strong> (con interpolación lineal† entre cierres verificados para días intermedios). No incluye dividendos reinvertidos ni impuestos. Rendimientos pasados no garantizan resultados futuros ni constituyen recomendación de inversión.</span>' +
        '</div>' +
      '</div>';

    var pComp = host.querySelector('#ic-panel-compound');
    var pEq = host.querySelector('#ic-panel-equity');
    host.querySelectorAll('[data-ic-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-ic-tab');
        host.querySelectorAll('[data-ic-tab]').forEach(function (b) {
          var act = b.getAttribute('data-ic-tab') === mode;
          b.classList.toggle('active', act);
          b.setAttribute('aria-selected', act ? 'true' : 'false');
        });
        pComp.hidden = mode !== 'compound';
        pEq.hidden = mode !== 'equity';
      });
    });

    /* ---------- Sincronización estricta de Año / Mes / Día válidos (UX4-1 / EH4-2) ---------- */
    var ySel = host.querySelector('#eq-year');
    var mSel = host.querySelector('#eq-month');
    var dSel = host.querySelector('#eq-day');

    function syncValidCalendar(desiredDay) {
      var yr = parseInt(ySel.value, 10);
      var mo = parseInt(mSel.value, 10);
      // Limitar meses disponibles en 2018 (solo Dic) y 2026 (Ene–Nov)
      Array.prototype.forEach.call(mSel.options, function (opt) {
        var mv = parseInt(opt.value, 10);
        opt.disabled = (yr === 2018 && mv < 12) || (yr === 2026 && mv > 11);
      });
      if (yr === 2018 && mo < 12) { mo = 12; mSel.value = '12'; }
      if (yr === 2026 && mo > 11) { mo = 11; mSel.value = '11'; }

      var maxD = new Date(Date.UTC(yr, mo, 0)).getUTCDate();
      var minD = (yr === 2018 && mo === 12) ? 31 : 1;
      if (yr === 2026 && mo === 11) maxD = Math.min(maxD, 22); // Al menos 1 día antes del cierre 23-nov

      var prevD = desiredDay !== undefined ? desiredDay : (parseInt(dSel.value, 10) || 15);
      var clamped = Math.max(minD, Math.min(maxD, prevD));
      var html = '';
      for (var d = minD; d <= maxD; d++) {
        html += '<option value="' + d + '"' + (d === clamped ? ' selected' : '') + '>' + d + '</option>';
      }
      dSel.innerHTML = html;
    }

    /* ---------- Modo 1: Interés compuesto ---------- */
    function updateCompound() {
      var P = parseFloat(host.querySelector('#ic-init').value);
      var pmt = parseFloat(host.querySelector('#ic-monthly').value);
      var yrs = parseInt(host.querySelector('#ic-years').value, 10);
      var rate = parseFloat(host.querySelector('#ic-rate').value);
      var vari = parseFloat(host.querySelector('#ic-var').value);
      var freq = parseInt(host.querySelector('#ic-freq').value, 10);

      var kpiEl = host.querySelector('#ic-comp-kpis');
      var chartEl = host.querySelector('#ic-comp-chart');
      var tblEl = host.querySelector('#ic-comp-table');

      if (isNaN(P) || isNaN(pmt) || isNaN(yrs) || isNaN(rate) || isNaN(vari) || P < 0 || pmt < 0 || (P + pmt) <= 0 || yrs < 1 || yrs > 50 || rate < 0 || rate > 40 || vari < 0 || vari > 15) {
        kpiEl.innerHTML = '';
        chartEl.innerHTML = '<span class="sig sig-red">Ingresa valores válidos (inversión o aportación &gt; $0, horizonte 1–50 años, tasa 0–40%, varianza 0–15%).</span>';
        tblEl.innerHTML = '';
        return;
      }

      var baseRows = computeCompound(P, pmt, yrs, rate, freq);
      var hiRows = computeCompound(P, pmt, yrs, rate + vari, freq);
      var loRows = computeCompound(P, pmt, yrs, Math.max(0, rate - vari), freq);
      var last = baseRows[baseRows.length - 1];

      kpiEl.innerHTML =
        '<div class="kpi-box"><div class="kpi-value" style="color:var(--sig-green)">' + fmtUSD(last.balance) + '</div><div class="kpi-label">Valor futuro (tasa ' + rate + '%)</div></div>' +
        '<div class="kpi-box"><div class="kpi-value">' + fmtUSD(last.contrib) + '</div><div class="kpi-label">Total aportado</div></div>' +
        '<div class="kpi-box"><div class="kpi-value" style="color:var(--sig-blue)">' + fmtUSD(last.interest) + '</div><div class="kpi-label">Interés compuesto ganado</div></div>';

      var xLabels = baseRows.map(function (r) { return 'Año ' + r.year; });
      var lines = [
        { color: '#5C656E', dashed: true, width: 2, values: baseRows.map(function (r) { return r.contrib; }) },
        { color: '#1B4DB8', dashed: false, width: 3, values: baseRows.map(function (r) { return r.balance; }) }
      ];
      if (vari > 0) {
        lines.push({ color: '#0B6B41', dashed: true, width: 2, values: hiRows.map(function (r) { return r.balance; }) });
        lines.push({ color: '#8F4E04', dashed: true, width: 2, values: loRows.map(function (r) { return r.balance; }) });
      }

      chartEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-size:0.79rem">' +
          '<strong>Crecimiento compuesto en ' + yrs + ' años</strong>' +
          '<span><span style="color:#1B4DB8;font-weight:700">● Base (' + rate + '%)</span>' +
            (vari > 0 ? ' · <span style="color:#0B6B41;font-weight:700">--- +' + vari + '% (' + fmtShortUSD(hiRows[hiRows.length - 1].balance) + ')</span> · <span style="color:#8F4E04;font-weight:700">--- −' + vari + '% (' + fmtShortUSD(loRows[loRows.length - 1].balance) + ')</span>' : '') +
            ' · <span style="color:#5C656E;font-weight:700">--- Aportado</span></span>' +
        '</div>' +
        renderMultiLineSVG(lines, xLabels, 'Gráfica de interés compuesto estilo Investor.gov');

      tblEl.innerHTML =
        '<table><thead><tr><th>Año</th><th style="text-align:right">Aportado</th><th style="text-align:right">Base (' + rate + '%)</th><th style="text-align:right">Interés ganado</th></tr></thead><tbody>' +
        baseRows.map(function (r) {
          return '<tr><td>Año ' + r.year + '</td><td class="td-num">' + fmtUSD(r.contrib) + '</td><td class="td-num">' + fmtUSD(r.balance) + '</td><td class="td-num">' + fmtUSD(r.interest) + '</td></tr>';
        }).join('') +
        '</tbody></table>';
    }

    host.querySelector('#ic-reset').addEventListener('click', function () {
      host.querySelector('#ic-init').value = '10000';
      host.querySelector('#ic-monthly').value = '300';
      host.querySelector('#ic-years').value = '15';
      host.querySelector('#ic-rate').value = '8';
      host.querySelector('#ic-var').value = '2';
      host.querySelector('#ic-freq').value = '1';
      updateCompound();
    });

    ['ic-init', 'ic-monthly', 'ic-years', 'ic-rate', 'ic-var', 'ic-freq'].forEach(function (id) {
      host.querySelector('#' + id).addEventListener('input', updateCompound);
      host.querySelector('#' + id).addEventListener('change', updateCompound);
    });

    /* ---------- Modo 2: Renta variable histórica (2 líneas + inspector interactivo) ---------- */
    var lastEqState = null;

    function paintEquityChart(activeIdx) {
      if (!lastEqState) return;
      var s = lastEqState;
      var i = Math.max(0, Math.min(s.timeline.length - 1, activeIdx));
      var rVal = s.realVals[i];
      var aVal = s.avgVals[i];
      var diff = rVal - aVal;
      host.querySelector('#eq-inspect-read').innerHTML =
        '<strong>' + formatISO(s.timeline[i]) + '</strong> · Real: <strong style="color:var(--sig-blue)">' + fmtUSD(rVal) + '</strong> vs Promedio: <strong style="color:var(--sig-amber)">' + fmtUSD(aVal) + '</strong> (' + (diff >= 0 ? '+' : '') + fmtUSD(diff) + ')';

      host.querySelector('#eq-chart').innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-size:0.8rem">' +
          '<strong>' + s.ticker + ' (' + formatISO(s.startMs) + ' → ' + formatISO(s.endMs) + ')</strong>' +
          '<span><span style="color:#1B4DB8;font-weight:700">● Rendimiento REAL de ' + s.ticker + '</span> · <span style="color:#8F4E04;font-weight:700">--- Promedio constante (' + (s.effRate * 100).toFixed(1) + '% anual)</span></span>' +
        '</div>' +
        renderMultiLineSVG(s.lines, s.xLabels, 'Comparativa entre rendimiento real y promedio CAGR de ' + s.ticker, i);
    }

    function updateEquity() {
      syncValidCalendar();
      var ticker = host.querySelector('#eq-ticker').value;
      var stock = stocks[ticker];
      var initAmt = parseFloat(host.querySelector('#eq-init').value);
      var monthlyAmt = Math.max(0, parseFloat(host.querySelector('#eq-monthly').value) || 0);
      var yr = parseInt(ySel.value, 10);
      var mo = parseInt(mSel.value, 10);
      var day = parseInt(dSel.value, 10);
      var endIso = host.querySelector('#eq-end').value || MAX_END_ISO;

      var startMs = Date.UTC(yr, mo - 1, day);
      var minMs = parseDateMs(MIN_START_ISO);
      var maxMs = parseDateMs(MAX_END_ISO);
      var endMs = Math.min(maxMs, Math.max(minMs, parseDateMs(endIso)));

      var kpiEl = host.querySelector('#eq-kpis');
      var chartEl = host.querySelector('#eq-chart');
      var insightEl = host.querySelector('#eq-insight');
      var inspectWrap = host.querySelector('#eq-inspect-wrap');
      if (!stock) {
        if (chartEl) chartEl.innerHTML = '<span class="sig sig-amber">Datos históricos no disponibles.</span>';
        return;
      }
      host.querySelector('#eq-source-note').textContent = stock.note;

      if (isNaN(initAmt) || initAmt <= 0 || startMs >= endMs) {
        lastEqState = null;
        inspectWrap.style.display = 'none';
        kpiEl.innerHTML = '';
        chartEl.innerHTML = '<span class="sig sig-red">Elige inversión inicial &gt; $0 y fecha de inicio anterior a la fecha final (máx. 23-nov-2026).</span>';
        insightEl.textContent = '';
        return;
      }

      inspectWrap.style.display = 'block';
      var milestoneSet = [startMs];
      var totalDays = (endMs - startMs) / 86400000;
      var steps = Math.min(36, Math.max(12, Math.round(totalDays / 60)));
      for (var s = 1; s < steps; s++) {
        milestoneSet.push(Math.round(startMs + (endMs - startMs) * (s / steps)));
      }
      stock.points.forEach(function (pt) {
        var ms = parseDateMs(pt[0]);
        if (ms > startMs && ms < endMs) milestoneSet.push(ms);
      });
      milestoneSet.push(endMs);
      milestoneSet.sort(function (a, b) { return a - b; });

      var timeline = [milestoneSet[0]];
      for (var k = 1; k < milestoneSet.length - 1; k++) {
        if (milestoneSet[k] - timeline[timeline.length - 1] >= 5 * 86400000) timeline.push(milestoneSet[k]);
      }
      timeline.push(milestoneSet[milestoneSet.length - 1]);

      var startInfo = priceAtDate(stock.points, startMs);
      var endInfo = priceAtDate(stock.points, endMs);
      var startPrice = startInfo.price;
      var endPrice = endInfo.price;

      var shares = initAmt / startPrice;
      var totalInvested = initAmt;
      var realVals = [];
      var prevMs = startMs;
      var peak = 0;
      var maxDD = 0;

      timeline.forEach(function (ms, idx) {
        var p = priceAtDate(stock.points, ms).price;
        if (idx > 0 && monthlyAmt > 0) {
          var monthsElapsed = (ms - prevMs) / (30.4375 * 86400000);
          var added = monthlyAmt * monthsElapsed;
          shares += added / p;
          totalInvested += added;
        }
        prevMs = ms;
        var val = shares * p;
        realVals.push(val);
        if (val > peak) peak = val;
        if (peak > 0) {
          var dd = ((val - peak) / peak) * 100;
          if (dd < maxDD) maxDD = dd;
        }
      });

      var finalReal = realVals[realVals.length - 1];
      var yearsSpan = Math.max(1 / 365, (endMs - startMs) / (365.25 * 86400000));
      var stockCAGR = Math.pow(endPrice / startPrice, 1 / yearsSpan) - 1;
      // Si hay aportaciones mensuales, resolver la tasa anual compuesta efectiva exacta (TIR)
      var effRate = monthlyAmt > 0 ? solveEffectiveRate(timeline, initAmt, monthlyAmt, finalReal) : stockCAGR;

      var avgVals = [initAmt];
      var avgBal = initAmt;
      for (var a = 1; a < timeline.length; a++) {
        var dtYears = (timeline[a] - timeline[a - 1]) / (365.25 * 86400000);
        var dtMonths = (timeline[a] - timeline[a - 1]) / (30.4375 * 86400000);
        avgBal = avgBal * Math.pow(1 + effRate, dtYears) + (monthlyAmt * dtMonths);
        avgVals.push(avgBal);
      }

      var totalGain = finalReal - totalInvested;
      var totalRetPct = ((finalReal / totalInvested) - 1) * 100;

      kpiEl.innerHTML =
        '<div class="kpi-box"><div class="kpi-value" style="color:' + (totalGain >= 0 ? 'var(--sig-green)' : 'var(--sig-red)') + '">' + fmtUSD(finalReal) + '</div><div class="kpi-label">Valor final real (' + (totalRetPct >= 0 ? '+' : '') + totalRetPct.toFixed(1) + '%†)</div></div>' +
        '<div class="kpi-box"><div class="kpi-value" style="color:var(--sig-blue)">' + (effRate * 100 >= 0 ? '+' : '') + (effRate * 100).toFixed(1) + '%</div><div class="kpi-label">' + (monthlyAmt > 0 ? 'Promedio anual efectivo (TIR†)' : 'Promedio anual (CAGR†)') + '</div></div>' +
        '<div class="kpi-box"><div class="kpi-value" style="color:var(--sig-red)">' + maxDD.toFixed(1) + '%</div><div class="kpi-label">Peor caída temporal (Max Drawdown†)</div></div>';

      var xLabels = timeline.map(function (ms) { return formatISO(ms).slice(0, 7); });
      var lines = [
        { color: '#1B4DB8', dashed: false, width: 3.0, values: realVals },
        { color: '#8F4E04', dashed: true, width: 2.5, values: avgVals }
      ];

      lastEqState = {
        ticker: ticker, startMs: startMs, endMs: endMs, effRate: effRate,
        timeline: timeline, realVals: realVals, avgVals: avgVals, xLabels: xLabels, lines: lines
      };

      var inspectSl = host.querySelector('#eq-inspect');
      inspectSl.max = String(timeline.length - 1);
      inspectSl.value = String(timeline.length - 1);
      paintEquityChart(timeline.length - 1);

      var startTag = startInfo.exact ? 'cierre verificado ✔' : 'interpolado entre cierres verificados †';
      insightEl.innerHTML =
        'Precio inicio (' + formatISO(startMs) + ' · <em>' + startTag + '</em>): <strong>' + fmtUSD(startPrice) + '</strong> → Cierre final (' + formatISO(endMs) + '): <strong>' + fmtUSD(endPrice) + '</strong>. ' +
        'Total invertido: <strong>' + fmtUSD(totalInvested) + '</strong> · Ganancia/Pérdida: <strong>' + (totalGain >= 0 ? '+' : '') + fmtUSD(totalGain) + '</strong>. ' +
        '<em>Desliza el inspector arriba para comparar la trayectoria real contra el crecimiento promedio constante en cualquier punto del periodo.</em>';
    }

    host.querySelector('#eq-inspect').addEventListener('input', function (ev) {
      paintEquityChart(parseInt(ev.target.value, 10));
    });

    host.querySelectorAll('[data-eq-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-eq-preset').split('-').map(Number);
        ySel.value = String(parts[0]);
        mSel.value = String(parts[1]);
        syncValidCalendar(parts[2]);
        host.querySelector('#eq-end').value = MAX_END_ISO;
        updateEquity();
      });
    });

    host.querySelector('#eq-reset').addEventListener('click', function () {
      host.querySelector('#eq-ticker').value = 'AAPL';
      host.querySelector('#eq-init').value = '10000';
      host.querySelector('#eq-monthly').value = '0';
      ySel.value = '2021';
      mSel.value = '1';
      syncValidCalendar(15);
      host.querySelector('#eq-end').value = MAX_END_ISO;
      updateEquity();
    });

    ['eq-ticker', 'eq-init', 'eq-monthly', 'eq-year', 'eq-month', 'eq-day', 'eq-end'].forEach(function (id) {
      host.querySelector('#' + id).addEventListener('input', updateEquity);
      host.querySelector('#' + id).addEventListener('change', updateEquity);
    });

    syncValidCalendar(15);
    updateCompound();
    updateEquity();
  }

  global.FundamentaInvestCalc = { init: initInvestmentCalculator };
})(window);
