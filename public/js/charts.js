/* ==========================================================================
   FUNDAMENTA · Visualizaciones Propias en Canvas y SVG
   Hero animado en loop, Semáforo Vivo, Efecto Lynch (Precio vs Beneficios),
   Regla del Ciclo de Memoria (MU FY21-FY26) y Gráficas del Laboratorio.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. HERO ANIMADO INTERACTIVO EN CANVAS
     Del caos de velas y cifras → semáforo que se enciende → estado de resultados
     → cierre visual "Fundamenta · Los números cuentan una historia. Aprende a leerla."
     Pausable por botón y automáticamente con prefers-reduced-motion.
     ------------------------------------------------------------------------ */
  function initHeroCanvas(canvasId) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paused = reduced;
    var phaseTime = reduced ? 10.5 : 0; // En reduced-motion muestra la escena final nítida
    var CYCLE = 14.0; // segundos por loop
    var lastTs = null;

    var particles = [];
    var labels = ['P/E', 'EBIT', 'FCF', 'EPS', 'ROE', '47.9%', '11.5x', '33.3%', 'GAAP', 'GUÍA', 'CAPEX', 'Z-SCORE'];
    for (var i = 0; i < 30; i++) {
      particles.push({
        x: (i * 37) % 100 / 100,
        y: (i * 53) % 100 / 100,
        vx: ((i % 5) - 2) * 0.014,
        vy: (((i + 2) % 5) - 2) * 0.012,
        text: labels[i % labels.length],
        h: 18 + (i % 4) * 14,
        up: i % 2 === 0
      });
    }

    function resize() {
      var parent = canvas.parentElement;
      var rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      var cssW = Math.max(240, Math.floor(rect.width));
      var cssH = Math.max(200, Math.floor(rect.height));
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(phaseTime);
    }

    function draw(t) {
      var w = canvas.getBoundingClientRect().width || 560;
      var h = canvas.getBoundingClientRect().height || 380;

      // Fondo editorial nocturno con cuadrícula sutil
      ctx.fillStyle = '#0E151E';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(229, 193, 133, 0.06)';
      ctx.lineWidth = 1;
      for (var gx = 28; gx < w; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (var gy = 28; gy < h; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      var p = t % CYCLE;

      // Fase 1 (0 - 4.2s): Caos de velas y cifras flotantes
      var chaosAlpha = p < 3.6 ? 1 : (p < 5.0 ? 1 - (p - 3.6) / 1.4 : 0.08);
      ctx.save();
      ctx.globalAlpha = Math.max(0.06, chaosAlpha);
      particles.forEach(function (pt, idx) {
        var px = ((pt.x + pt.vx * p + 2) % 1) * w;
        var py = ((pt.y + pt.vy * p + 2) % 1) * h;
        // Vela estilizada
        ctx.strokeStyle = pt.up ? 'rgba(45, 212, 136, 0.5)' : 'rgba(248, 113, 113, 0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px, py - pt.h * 0.7);
        ctx.lineTo(px, py + pt.h * 0.7);
        ctx.stroke();
        ctx.fillStyle = pt.up ? 'rgba(45, 212, 136, 0.35)' : 'rgba(248, 113, 113, 0.35)';
        ctx.fillRect(px - 4, py - pt.h * 0.3, 8, pt.h * 0.6);

        if (idx % 2 === 0) {
          ctx.fillStyle = 'rgba(242, 239, 233, 0.45)';
          ctx.font = '600 11px Consolas, monospace';
          ctx.fillText(pt.text, px + 8, py + 4);
        }
      });
      ctx.restore();

      // Fase 2 (3.5 - 8.5s): El Semáforo se enciende y ordena el ruido
      if (p >= 3.2 && p < 9.5) {
        var sAlpha = p < 4.4 ? (p - 3.2) / 1.2 : (p > 8.4 ? 1 - (p - 8.4) / 1.1 : 1);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, sAlpha));

        // Semáforo vertical a la izquierda
        var sx = w * 0.17;
        var sy = h * 0.24;
        ctx.fillStyle = '#18222F';
        ctx.strokeStyle = '#3B4D61';
        ctx.lineWidth = 1.5;
        roundRect(ctx, sx - 22, sy, 44, 128, 22);
        ctx.fill(); ctx.stroke();

        var activeLamp = p < 5.2 ? 0 : (p < 6.4 ? 1 : 2); // rojo -> ámbar -> verde
        var lampCols = ['#F87171', '#F5B546', '#2DD488'];
        for (var l = 0; l < 3; l++) {
          ctx.beginPath();
          ctx.arc(sx, sy + 26 + l * 38, 11, 0, Math.PI * 2);
          ctx.fillStyle = lampCols[l];
          ctx.globalAlpha = (l === activeLamp ? 1 : 0.22) * sAlpha;
          if (l === activeLamp) {
            ctx.shadowColor = lampCols[l];
            ctx.shadowBlur = 18;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.globalAlpha = sAlpha;

        // Estado de resultados en cascada a la derecha
        var bx = w * 0.31;
        var bw = w * 0.58;
        var rows = [
          { label: 'Ingresos', ratio: 1.0, col: '#68A4FF' },
          { label: 'Utilidad bruta', ratio: 0.62, col: '#E5C185' },
          { label: 'Utilidad operativa (lectura limpia)', ratio: 0.36, col: '#2DD488' },
          { label: 'Flujo de caja libre', ratio: 0.28, col: '#38D390' }
        ];
        ctx.font = '700 11px Consolas, monospace';
        ctx.fillStyle = '#E5C185';
        ctx.fillText('LECTURA ESTRUCTURADA · SIN RUIDO', bx, sy + 8);

        rows.forEach(function (r, ri) {
          var reveal = Math.max(0, Math.min(1, (p - (4.2 + ri * 0.55)) / 0.7));
          var ry = sy + 28 + ri * 30;
          ctx.fillStyle = 'rgba(242, 239, 233, 0.85)';
          ctx.font = '600 11px Segoe UI, sans-serif';
          ctx.fillText(r.label, bx, ry);
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(bx, ry + 6, bw, 8);
          ctx.fillStyle = r.col;
          ctx.fillRect(bx, ry + 6, bw * r.ratio * reveal, 8);
        });
        ctx.restore();
      }

      // Fase 3 (8.6 - 14.0s): Cierre visual editorial Fundamenta
      if (p >= 8.4) {
        var fAlpha = p < 9.5 ? (p - 8.4) / 1.1 : (p > 13.1 ? 1 - (p - 13.1) / 0.9 : 1);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, fAlpha));

        // 3 luces horizontales sobre el título
        var cx = w / 2;
        var cy = h * 0.36;
        ['#2DD488', '#F5B546', '#F87171'].forEach(function (c, i) {
          ctx.beginPath();
          ctx.arc(cx - 26 + i * 26, cy - 28, 6, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFDF8';
        ctx.font = '700 ' + Math.round(Math.min(44, w * 0.08)) + 'px Georgia, serif';
        ctx.fillText('Fundamenta', cx, cy + 16);

        ctx.strokeStyle = '#E5C185';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 54, cy + 32);
        ctx.lineTo(cx + 54, cy + 32);
        ctx.stroke();

        ctx.fillStyle = '#D7DEE6';
        ctx.font = 'italic ' + Math.round(Math.min(18, w * 0.033)) + 'px Georgia, serif';
        ctx.fillText('“Los números cuentan una historia. Aprende a leerla.”', cx, cy + 60);

        ctx.fillStyle = '#8F9AA6';
        ctx.font = '600 11px Consolas, monospace';
        ctx.fillText('ACADEMIA DE ANÁLISIS FUNDAMENTAL · USO EDUCATIVO', cx, cy + 88);
        ctx.textAlign = 'left';
        ctx.restore();
      }

      // Barra sutil de progreso del loop
      ctx.fillStyle = 'rgba(229, 193, 133, 0.25)';
      ctx.fillRect(0, h - 3, w * (p / CYCLE), 3);
    }

    function roundRect(c, x, y, width, height, radius) {
      c.beginPath();
      c.moveTo(x + radius, y);
      c.lineTo(x + width - radius, y);
      c.quadraticCurveTo(x + width, y, x + width, y + radius);
      c.lineTo(x + width, y + height - radius);
      c.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      c.lineTo(x + radius, y + height);
      c.quadraticCurveTo(x, y + height, x, y + height - radius);
      c.lineTo(x, y + radius);
      c.quadraticCurveTo(x, y, x + radius, y);
      c.closePath();
    }

    function tick(ts) {
      if (lastTs === null) lastTs = ts;
      var dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!paused) {
        phaseTime = (phaseTime + dt) % CYCLE;
        draw(phaseTime);
      }
      global.requestAnimationFrame(tick);
    }

    var toggleBtn = document.getElementById(canvasId + '-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = paused ? 'Reproducir' : 'Pausar';
      toggleBtn.addEventListener('click', function () {
        paused = !paused;
        toggleBtn.textContent = paused ? 'Reproducir' : 'Pausar';
      });
    }
    var skipBtn = document.getElementById(canvasId + '-phase');
    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        if (phaseTime < 3.6) phaseTime = 5.6;
        else if (phaseTime < 8.5) phaseTime = 10.5;
        else phaseTime = 1.0;
        draw(phaseTime);
      });
    }

    resize();
    global.addEventListener('resize', resize);
    global.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     2. SEMÁFORO VIVO COMPLETO (Todas las métricas con umbrales de consenso)
     ------------------------------------------------------------------------ */
  function initLiveSemaforo(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;

    el.innerHTML =
      '<div class="semaforo-shell">' +
        '<div>' +
          '<div class="slider-row">' +
            '<div class="slider-head"><label for="sl-pe">P/E (Precio ÷ Utilidad)</label><span class="num" id="val-pe">22.0x</span></div>' +
            '<input id="sl-pe" type="range" min="4" max="70" step="0.5" value="22">' +
          '</div>' +
          '<div class="slider-row">' +
            '<div class="slider-head"><label for="sl-debt">Deuda / Capital total</label><span class="num" id="val-debt">18%</span></div>' +
            '<input id="sl-debt" type="range" min="0" max="85" step="1" value="18">' +
          '</div>' +
          '<div class="slider-row">' +
            '<div class="slider-head"><label for="sl-cov">Cobertura de intereses (EBIT ÷ Intereses)</label><span class="num" id="val-cov">14.0x</span></div>' +
            '<input id="sl-cov" type="range" min="1" max="40" step="0.5" value="14">' +
          '</div>' +
          '<div class="slider-row">' +
            '<div class="slider-head"><label for="sl-ebit">Margen operativo (EBIT margin)</label><span class="num" id="val-ebit">24%</span></div>' +
            '<input id="sl-ebit" type="range" min="-5" max="60" step="1" value="24">' +
          '</div>' +
          '<div class="slider-row">' +
            '<div class="slider-head"><label for="sl-beta">Beta (5 años · volatilidad vs S&amp;P 500)</label><span class="num" id="val-beta">1.10</span></div>' +
            '<input id="sl-beta" type="range" min="0.3" max="2.8" step="0.05" value="1.10">' +
          '</div>' +
          '<div class="slider-row">' +
            '<div class="slider-head"><label for="sl-rev">Crecimiento de ingresos YoY / CAGR 5a</label><span class="num" id="val-rev">14%</span></div>' +
            '<input id="sl-rev" type="range" min="-15" max="50" step="1" value="14">' +
          '</div>' +
          '<div class="slider-row" style="margin-bottom:0">' +
            '<div class="slider-head"><label for="sl-mcap">Market Cap ($ miles de millones)</label><span class="num" id="val-mcap">$120B</span></div>' +
            '<input id="sl-mcap" type="range" min="1" max="500" step="1" value="120">' +
          '</div>' +
        '</div>' +
        '<div class="traffic-tower" aria-live="polite">' +
          '<div class="traffic-lamps">' +
            '<span class="lamp lamp-green" id="lamp-g" title="Cumple"></span>' +
            '<span class="lamp lamp-amber" id="lamp-a" title="Matiz / Cautela"></span>' +
            '<span class="lamp lamp-red" id="lamp-r" title="Alerta / Volatilidad o riesgo"></span>' +
            '<span class="lamp lamp-blue" id="lamp-b" title="Excelencia destacada"></span>' +
          '</div>' +
          '<div id="sem-badges" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>' +
          '<p id="sem-reading" style="color:#D7DEE6;font-size:0.85rem;text-align:center;margin:0"></p>' +
        '</div>' +
      '</div>';

    var pe = el.querySelector('#sl-pe');
    var debt = el.querySelector('#sl-debt');
    var cov = el.querySelector('#sl-cov');
    var ebit = el.querySelector('#sl-ebit');
    var beta = el.querySelector('#sl-beta');
    var rev = el.querySelector('#sl-rev');
    var mcap = el.querySelector('#sl-mcap');

    function update() {
      var vPe = parseFloat(pe.value);
      var vDebt = parseFloat(debt.value);
      var vCov = parseFloat(cov.value);
      var vEbit = parseFloat(ebit.value);
      var vBeta = parseFloat(beta.value);
      var vRev = parseFloat(rev.value);
      var vMcap = parseFloat(mcap.value);

      el.querySelector('#val-pe').textContent = vPe.toFixed(1) + 'x';
      el.querySelector('#val-debt').textContent = vDebt + '%';
      el.querySelector('#val-cov').textContent = vCov.toFixed(1) + 'x';
      el.querySelector('#val-ebit').textContent = vEbit + '%';
      el.querySelector('#val-beta').textContent = vBeta.toFixed(2);
      el.querySelector('#val-rev').textContent = (vRev >= 0 ? '+' : '') + vRev + '%';
      el.querySelector('#val-mcap').textContent = vMcap >= 500 ? '≥$500B' : '$' + vMcap + 'B';

      var peSig = vPe < 30 ? ['green', 'P/E ✅ <30x'] : (vPe <= 40 ? ['amber', 'P/E 🟡 30–40x'] : ['red', 'P/E 🚩 >40x']);
      var debtSig = vDebt < 30 ? ['green', 'Deuda ✅ <30%'] : (vDebt <= 60 ? ['amber', 'Deuda 🟡 30–60%'] : ['red', 'Deuda 🚩 >60%']);
      var covSig = vCov > 8 ? ['green', 'Cob. ✅ >8x'] : (vCov >= 3 ? ['amber', 'Cob. 🟡 3–8x'] : ['red', 'Cob. 🚩 <3x']);
      var ebitSig = vEbit > 20 ? ['blue', 'EBIT 🔵 >20%'] : (vEbit >= 10 ? ['green', 'EBIT ✅ 10–20%'] : (vEbit >= 0 ? ['amber', 'EBIT 🟡 0–10%'] : ['red', 'EBIT 🚩 <0%']));
      var betaSig = vBeta < 1.0 ? ['green', 'Beta ✅ <1.0'] : (vBeta <= 1.5 ? ['amber', 'Beta 🟡 1.0–1.5'] : ['red', 'Beta 🚩 >1.5*']);
      var revSig = vRev > 15 ? ['blue', 'Ventas 🔵 >15%'] : (vRev >= 10 ? ['green', 'Ventas ✅ 10–15%'] : (vRev >= 5 ? ['amber', 'Ventas 🟡 5–10%'] : ['red', 'Ventas 🚩 <5%']));
      var mcapSig = vMcap > 200 ? ['blue', 'Mega-cap 🔵'] : (vMcap >= 10 ? ['green', 'Large-cap ✅'] : (vMcap >= 2 ? ['amber', 'Mid-cap 🟡'] : ['red', 'Small-cap 🚩']));

      var allSigs = [peSig, debtSig, covSig, ebitSig, betaSig, revSig, mcapSig];
      var hasRed = allSigs.some(function (s) { return s[0] === 'red'; });
      var hasAmber = allSigs.some(function (s) { return s[0] === 'amber'; });
      var hasBlue = allSigs.some(function (s) { return s[0] === 'blue'; });

      el.querySelector('#lamp-g').classList.toggle('active', !hasRed && !hasAmber);
      el.querySelector('#lamp-a').classList.toggle('active', !hasRed && hasAmber);
      el.querySelector('#lamp-r').classList.toggle('active', hasRed);
      el.querySelector('#lamp-b').classList.toggle('active', hasBlue);

      el.querySelector('#sem-badges').innerHTML = allSigs.map(function (s) {
        return '<span class="sig sig-' + s[0] + '">' + s[1] + '</span>';
      }).join('');

      var msg = '';
      if (hasRed) {
        msg = 'Hay al menos una bandera roja (valuación >40x, deuda >60%, cobertura <3x, margen negativo, ventas <5%, small-cap o Beta >1.5*). Recuerda: Beta alta mide volatilidad de precio, no quiebra.';
      } else if (hasAmber) {
        msg = 'Lectura en zona amarilla: revisa matices (caja neta frente a deuda, volatilidad moderada de Beta 1.0–1.5 o múltiplo 30–40x).';
      } else {
        msg = 'Todos los filtros de consenso (valuación, balance, volatilidad y escala) están en verde/azul. Siguiente paso: verificar que no sea pico de ciclo ni artefacto contable.';
      }
      el.querySelector('#sem-reading').textContent = msg;
    }

    [pe, debt, cov, ebit, beta, rev, mcap].forEach(function (inp) { inp.addEventListener('input', update); });
    update();
  }

  /* ------------------------------------------------------------------------
     3. LÍNEA DE PRECIO VS LÍNEA DE BENEFICIOS (Efecto Lynch — SVG interactivo)
     Ejemplos didácticos: Avon, Shoney's y The Limited (paráfrasis pedagógica).
     ------------------------------------------------------------------------ */
  function initLynchChart(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;

    var CASES = {
      avon: {
        title: 'Avon (1972–1974): cuando el precio se despega demasiado de las utilidades',
        note: 'Ejemplo histórico clásico (paráfrasis de Peter Lynch): en 1972–73 el precio cotizaba a múltiplos extremos (~64x) muy por encima de la trayectoria real de sus beneficios; cuando el crecimiento se moderó, el precio regresó hacia la línea de utilidades.',
        years: ['1970', '1971', '1972', '1973', '1974', '1975', '1976'],
        earnings: [32, 37, 43, 46, 39, 44, 52],
        price: [48, 66, 98, 92, 24, 34, 48]
      },
      shoneys: {
        title: "Shoney's: utilidades constantes que jalan al precio con el tiempo",
        note: 'Ejemplo didáctico (paráfrasis de Lynch): cuando un negocio amplía sus utilidades año con año sin perder disciplina, las caídas temporales del mercado suelen ser ruido frente a la tendencia ascendente de los beneficios.',
        years: ['Año 1', 'Año 2', 'Año 3', 'Año 4', 'Año 5', 'Año 6', 'Año 7'],
        earnings: [20, 26, 33, 42, 53, 66, 81],
        price: [22, 19, 36, 35, 58, 60, 84]
      },
      limited: {
        title: 'The Limited: expansión fuerte, sobre-entusiasmo y reajuste',
        note: 'Ejemplo didáctico (paráfrasis de Lynch): incluso en grandes ganadoras de alto crecimiento, cuando el precio se adelanta demasiado a los beneficios, el ajuste suele esperar a que las ganancias alcancen la expectativa.',
        years: ['Año 1', 'Año 2', 'Año 3', 'Año 4', 'Año 5', 'Año 6', 'Año 7'],
        earnings: [15, 23, 35, 48, 56, 68, 82],
        price: [14, 29, 64, 92, 52, 66, 80]
      }
    };

    el.innerHTML =
      '<div class="tabs" role="tablist">' +
        '<button type="button" class="tab-btn active" data-lc="avon">Avon (exceso de P/E)</button>' +
        '<button type="button" class="tab-btn" data-lc="shoneys">Shoney\'s (constancia)</button>' +
        '<button type="button" class="tab-btn" data-lc="limited">The Limited (reajuste)</button>' +
      '</div>' +
      '<div class="chart-frame" id="' + containerId + '-svg"></div>' +
      '<p id="' + containerId + '-note" style="font-size:0.88rem;margin-top:10px"></p>';

    function drawCase(key) {
      var c = CASES[key];
      var W = 680, H = 260, padL = 44, padR = 24, padT = 24, padB = 34;
      var innerW = W - padL - padR;
      var innerH = H - padT - padB;
      var n = c.years.length;

      function xAt(i) { return padL + (i / (n - 1)) * innerW; }
      function yAt(v) { return padT + innerH - (v / 105) * innerH; }

      var earnPts = c.earnings.map(function (v, i) { return xAt(i).toFixed(1) + ',' + yAt(v).toFixed(1); }).join(' ');
      var pricePts = c.price.map(function (v, i) { return xAt(i).toFixed(1) + ',' + yAt(v).toFixed(1); }).join(' ');

      var grid = [20, 40, 60, 80, 100].map(function (g) {
        var y = yAt(g).toFixed(1);
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="currentColor" stroke-opacity="0.12"/>' +
          '<text x="' + (padL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="currentColor" opacity="0.6">' + g + '</text>';
      }).join('');

      var xLabels = c.years.map(function (yr, i) {
        return '<text x="' + xAt(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.72">' + yr + '</text>';
      }).join('');

      var dots = c.years.map(function (yr, i) {
        return '<circle cx="' + xAt(i).toFixed(1) + '" cy="' + yAt(c.earnings[i]).toFixed(1) + '" r="4.5" fill="#0E7A4B"/>' +
          '<circle cx="' + xAt(i).toFixed(1) + '" cy="' + yAt(c.price[i]).toFixed(1) + '" r="4.5" fill="#1B4DB8"/>';
      }).join('');

      el.querySelector('#' + containerId + '-svg').innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:0.84rem">' +
          '<strong>' + c.title + '</strong>' +
          '<span><span style="color:#0E7A4B;font-weight:700">● Beneficios (escala ilustrativa)</span> · <span style="color:#1B4DB8;font-weight:700">● Precio de la acción</span></span>' +
        '</div>' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfica comparativa de precio contra beneficios para ' + c.title + '">' +
          grid +
          '<polyline fill="none" stroke="#0E7A4B" stroke-width="3" points="' + earnPts + '"/>' +
          '<polyline fill="none" stroke="#1B4DB8" stroke-width="3" stroke-dasharray="6 4" points="' + pricePts + '"/>' +
          dots +
          xLabels +
        '</svg>';

      el.querySelector('#' + containerId + '-note').textContent = c.note + ' (Gráfica didáctica conceptual de tendencia, no serie de precios ajustados.)';
    }

    el.querySelectorAll('[data-lc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        el.querySelectorAll('[data-lc]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        drawCase(btn.getAttribute('data-lc'));
      });
    });
    drawCase('avon');
  }

  /* ------------------------------------------------------------------------
     4. REGLA DEL TIEMPO DEL CICLO DE MEMORIA (MU FY21–FY26, cifras verificadas)
     ------------------------------------------------------------------------ */
  function initMemoryCycleRuler(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;

    // Serie verificada del 10-K / ficha MU (cierre 3-nov-2026)
    var SERIES = [
      { fy: 'FY21', rev: 27705, margin: '22.7%', net: '$5,861M', eps: '$5.14†', phase: 'Expansión post-pandemia', lesson: 'Demanda alta de PCs y servidores. Margen operativo sólido de 22.7%.' },
      { fy: 'FY22', rev: 30758, margin: '31.5%', net: '$8,687M', eps: '$7.75', phase: 'Pico del ciclo anterior', lesson: 'Utilidad neta de $8.7B (+11.0% ventas). Quien compró creyendo que ese margen era permanente sufrió el giro.' },
      { fy: 'FY23', rev: 15540, margin: '-37.0%', net: '-$5,833M', eps: '-$5.34', phase: 'Valle severo del ciclo', lesson: 'Las ventas cayeron -49.5% y la empresa perdió $5.8B (rebajas de inventario incluidas en 10-K). Aquí los P/E dejan de existir.' },
      { fy: 'FY24', rev: 25111, margin: '5.2%', net: '$778M', eps: '$0.70', phase: 'Recuperación temprana', lesson: 'Ventas +61.6% al limpiarse inventarios y arrancar demanda de memoria HBM para IA.' },
      { fy: 'FY25', rev: 37378, margin: '26.1%', net: '$8,539M', eps: '$7.59', phase: 'Aceleración', lesson: 'Ventas +48.9%. Ilustración †: si la utilidad de MU regresara a $8.5B con capitalización de ~$0.80T (23-nov-2026), el P/E sería ~94x† (era ~114x† el 3-nov).' },
      { fy: 'FY26', rev: 133188, margin: '74.6%', net: '$84,969M', eps: '$74.33', phase: 'Pico extraordinario IA (act. 23-nov-2026)', lesson: 'Ventas +256.3%, FCF $59.0B†. Al cierre del 23-nov-2026 ($705.60): P/E trailing 9.5x† y forward guía FQ1 4.6x† (era 11.5x / 5.6x† el 3-nov). El múltiplo bajo descuenta posible normalización.' }
    ];

    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px">' +
        '<div><strong>Regla del ciclo de memoria · Micron (MU) FY21–FY26</strong></div>' +
        '<span class="snapshot-tag">Foto congelada · 3-nov-2026 · 10-K SEC</span>' +
      '</div>' +
      '<div class="chart-frame" id="' + containerId + '-chart"></div>' +
      '<div class="slider-row" style="margin-top:14px">' +
        '<div class="slider-head">' +
          '<label for="' + containerId + '-range">Arrastra la regla a lo largo del ciclo (FY21 → FY26)</label>' +
          '<strong class="num" id="' + containerId + '-fy">FY26</strong>' +
        '</div>' +
        '<input id="' + containerId + '-range" type="range" min="0" max="5" step="1" value="5">' +
      '</div>' +
      '<div class="card" id="' + containerId + '-detail" style="margin-top:10px;background:var(--bg-subtle)"></div>';

    var range = el.querySelector('#' + containerId + '-range');
    var chartHost = el.querySelector('#' + containerId + '-chart');
    var detailHost = el.querySelector('#' + containerId + '-detail');
    var fyLabel = el.querySelector('#' + containerId + '-fy');

    function render(selectedIdx) {
      var W = 680, H = 220, padL = 56, padR = 20, padT = 22, padB = 34;
      var innerW = W - padL - padR;
      var innerH = H - padT - padB;
      var maxRev = 140000;
      var barW = innerW / SERIES.length * 0.56;

      var bars = SERIES.map(function (d, i) {
        var cx = padL + (i + 0.5) * (innerW / SERIES.length);
        var bh = (d.rev / maxRev) * innerH;
        var y = padT + innerH - bh;
        var active = i === selectedIdx;
        var fill = d.fy === 'FY23' ? '#B42323' : (active ? '#1B4DB8' : '#9A6B2F');
        return '<g>' +
          '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="' + fill + '" opacity="' + (active ? '1' : '0.45') + '"/>' +
          '<text x="' + cx.toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">$' + (d.rev / 1000).toFixed(1) + 'B</text>' +
          '<text x="' + cx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" font-weight="' + (active ? '800' : '500') + '" fill="currentColor">' + d.fy + '</text>' +
        '</g>';
      }).join('');

      chartHost.innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ventas anuales de Micron FY21 a FY26 en miles de millones de dólares">' +
          '<line x1="' + padL + '" y1="' + (padT + innerH) + '" x2="' + (W - padR) + '" y2="' + (padT + innerH) + '" stroke="currentColor" stroke-opacity="0.25"/>' +
          bars +
        '</svg>';

      var item = SERIES[selectedIdx];
      fyLabel.textContent = item.fy + ' · ' + item.phase;
      detailHost.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:12px 20px;margin-bottom:8px;font-family:var(--font-mono);font-size:0.86rem">' +
          '<span><strong>Ventas:</strong> $' + item.rev.toLocaleString('en-US') + 'M</span>' +
          '<span><strong>Margen op. GAAP:</strong> ' + item.margin + '</span>' +
          '<span><strong>Utilidad neta:</strong> ' + item.net + '</span>' +
          '<span><strong>BPA GAAP:</strong> ' + item.eps + '</span>' +
        '</div>' +
        '<p style="margin:0;font-size:0.9rem">' + item.lesson + '</p>';
    }

    range.addEventListener('input', function () { render(Number(range.value)); });
    render(5);
  }

  /* ------------------------------------------------------------------------
     5. GRÁFICA DE SERIE HISTÓRICA PARA FICHAS DEL LABORATORIO (SVG)
     ------------------------------------------------------------------------ */
  function renderBarSeriesSVG(series, unitLabel) {
    if (!series || !series.length) return '';
    var W = 640, H = 210, padL = 48, padR = 20, padT = 26, padB = 32;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;
    var maxVal = Math.max.apply(null, series.map(function (s) { return Math.abs(s.value); })) || 1;
    maxVal *= 1.15;
    var barW = (innerW / series.length) * 0.52;

    var bars = series.map(function (s, i) {
      var cx = padL + (i + 0.5) * (innerW / series.length);
      var bh = (Math.abs(s.value) / maxVal) * innerH;
      var y = padT + innerH - bh;
      var fill = s.value < 0 ? '#B42323' : (s.highlight ? '#1B4DB8' : '#172A3A');
      return '<g>' +
        '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(3, bh).toFixed(1) + '" rx="4" fill="' + fill + '"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">' + s.display + '</text>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="currentColor">' + s.label + '</text>' +
      '</g>';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Serie histórica ' + (unitLabel || '') + '">' +
      '<line x1="' + padL + '" y1="' + (padT + innerH) + '" x2="' + (W - padR) + '" y2="' + (padT + innerH) + '" stroke="currentColor" stroke-opacity="0.25"/>' +
      bars +
    '</svg>';
  }

  global.FundamentaCharts = {
    initHeroCanvas: initHeroCanvas,
    initLiveSemaforo: initLiveSemaforo,
    initLynchChart: initLynchChart,
    initMemoryCycleRuler: initMemoryCycleRuler,
    renderBarSeriesSVG: renderBarSeriesSVG
  };
})(window);
