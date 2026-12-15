/* ==========================================================================
   FUNDAMENTA · Componentes Interactivos de las Unidades 1–4 y Radiografía
   ========================================================================== */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function am(s) {
    return global.FundamentaShell ? global.FundamentaShell.formatAuditMarks(esc(s)) : esc(s);
  }

  /* ---------------- 25 TARJETAS DE CONCEPTOS CON FILTRO ---------------- */
  function renderConceptDeck(containerId, unitNum) {
    var host = document.getElementById(containerId);
    if (!host || !global.FundamentaConcepts) return;
    var list = global.FundamentaConcepts[unitNum] || [];

    host.innerHTML =
      '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px">' +
        '<span class="snapshot-tag">' + list.length + ' conceptos clave · Nivel ' + unitNum + '</span>' +
        '<input type="search" class="input" id="' + containerId + '-q" placeholder="Filtrar conceptos de la unidad..." style="max-width:300px" aria-label="Filtrar conceptos">' +
      '</div>' +
      '<div class="concept-grid" id="' + containerId + '-grid"></div>';

    var grid = host.querySelector('#' + containerId + '-grid');
    var input = host.querySelector('#' + containerId + '-q');

    function paint(q) {
      var term = (q || '').trim().toLowerCase();
      var filtered = list.filter(function (c) {
        return !term || (c.term + ' ' + c.def + ' ' + c.why + ' ' + c.ex).toLowerCase().indexOf(term) >= 0;
      });
      if (!filtered.length) {
        grid.innerHTML = '<p>No hay conceptos que coincidan con «' + esc(q) + '».</p>';
        return;
      }
      grid.innerHTML = filtered.map(function (c, i) {
        return '<article class="concept-card">' +
          '<span class="concept-tag">Concepto #' + (i + 1) + '</span>' +
          '<h4 style="margin:0">' + esc(c.term) + '</h4>' +
          '<p style="font-size:0.89rem;margin:0">' + am(c.def) + '</p>' +
          '<details>' +
            '<summary>Por qué importa, ejemplo y error común</summary>' +
            '<div style="margin-top:8px;font-size:0.85rem;display:grid;gap:6px">' +
              '<div><strong>Por qué importa:</strong> ' + am(c.why) + '</div>' +
              '<div><strong>Ejemplo:</strong> ' + am(c.ex) + '</div>' +
              '<div style="color:var(--sig-red)"><strong>Error común:</strong> ' + am(c.err) + '</div>' +
            '</div>' +
          '</details>' +
        '</article>';
      }).join('');
    }
    input.addEventListener('input', function () { paint(input.value); });
    paint('');
  }

  function shuffleList(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------------- 8 EJERCICIOS PRÁCTICOS RÁPIDOS POR UNIDAD (BARAJADOS) ---------------- */
  function renderQuickExercises(containerId, exercises, unitNum) {
    var host = document.getElementById(containerId);
    if (!host || !exercises || !exercises.length) return;

    var prepared = exercises.map(function (ex) {
      var tagged = ex.opts.map(function (text, i) { return { text: text, isAns: i === ex.ans }; });
      tagged = shuffleList(tagged);
      return {
        q: ex.q,
        exp: ex.exp,
        opts: tagged.map(function (t) { return t.text; }),
        ans: tagged.findIndex(function (t) { return t.isAns; })
      };
    });

    host.innerHTML = '<div class="grid grid-2">' +
      prepared.map(function (ex, idx) {
        return '<article class="card" id="' + containerId + '-ex-' + idx + '">' +
          '<span class="concept-tag">Ejercicio práctico #' + (idx + 1) + '</span>' +
          '<h4 style="margin-top:4px">' + am(ex.q) + '</h4>' +
          '<div style="display:grid;gap:6px;margin:10px 0">' +
            ex.opts.map(function (opt, oi) {
              var profAttr = oi === ex.ans ? ' data-prof-correct="1"' : '';
              return '<button type="button" class="quiz-opt" data-ex="' + idx + '" data-opt="' + oi + '"' + profAttr + ' style="padding:9px 12px;font-size:0.87rem">' + esc(opt) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="ex-fb" aria-live="polite"></div>' +
        '</article>';
      }).join('') +
    '</div>';

    host.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ei = Number(btn.getAttribute('data-ex'));
        var oi = Number(btn.getAttribute('data-opt'));
        var ex = prepared[ei];
        var card = host.querySelector('#' + containerId + '-ex-' + ei);
        if (card.getAttribute('data-done') === '1') return;
        card.setAttribute('data-done', '1');
        var ok = oi === ex.ans;
        card.querySelectorAll('.quiz-opt').forEach(function (b) {
          b.disabled = true;
          var bi = Number(b.getAttribute('data-opt'));
          if (bi === ex.ans) b.classList.add('is-correct');
          else if (bi === oi && !ok) b.classList.add('is-wrong');
        });
        card.querySelector('.ex-fb').innerHTML =
          '<div class="quiz-feedback ' + (ok ? 'ok' : 'bad') + '" style="margin-top:8px;font-size:0.85rem">' +
          '<strong>' + (ok ? '✔ Bien hecho.' : '✖ Revisa el concepto.') + '</strong> ' + am(ex.exp) + '</div>';
        if (ok) global.FundamentaState.addXP(15, 'u' + unitNum + '-quick-' + ei);
      });
    });
  }

  /* ---------------- UNIDAD 1: CLASIFICA LA EMPRESA (12 ítems · Drag + Teclado/Clic) ---------------- */
  function initClassifier(containerId) {
    var host = document.getElementById(containerId);
    if (!host || !global.FundamentaInteractives) return;
    var cats = global.FundamentaInteractives.lynchCategories;
    var items = global.FundamentaInteractives.classifierItems;
    var placements = {};
    var selectedId = null;

    function render() {
      var unassigned = items.filter(function (it) { return !placements[it.id]; });
      var placedCount = items.length - unassigned.length;

      host.innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px">' +
          '<p style="margin:0;font-size:0.9rem"><strong>Instrucciones accesibles:</strong> Arrastra cada empresa a su categoría o elige su categoría en el selector de cada tarjeta.</p>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<span class="snapshot-tag">Clasificadas: ' + placedCount + ' / ' + items.length + '</span>' +
            '<a class="btn btn-ghost btn-sm" href="#clf-zones-anchor">Ver zonas ↓</a>' +
          '</div>' +
        '</div>' +
        '<div class="classifier-pool" id="clf-pool">' +
          (unassigned.length ? unassigned.map(function (it) {
            var sel = selectedId === it.id;
            var rightCat = cats.find(function (x) { return x.id === it.cat; });
            return '<div class="clf-card' + (sel ? ' selected' : '') + '" draggable="true" tabindex="0" data-item="' + it.id + '">' +
              '<p style="margin:0 0 8px;font-size:0.88rem">' + esc(it.text) + '</p>' +
              '<div style="display:flex;gap:6px;align-items:center">' +
                '<select class="input" data-assign-select="' + it.id + '" aria-label="Asignar categoría a esta empresa" style="padding:5px 8px;font-size:0.8rem">' +
                  '<option value="">Mover a categoría...</option>' +
                  cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') +
                '</select>' +
              '</div>' +
              '<div class="prof-answer-tag">✓ Clave profesor: ' + esc(rightCat ? rightCat.name : it.cat) + '</div>' +
            '</div>';
          }).join('') : '<div class="card" style="grid-column:1/-1;text-align:center"><strong>¡Todas las empresas fueron ubicadas!</strong> Presiona «Comprobar respuestas» abajo.</div>') +
        '</div>' +
        '<div class="clf-zones" id="clf-zones-anchor">' +
          cats.map(function (c) {
            var inZone = items.filter(function (it) { return placements[it.id] === c.id; });
            return '<div class="clf-zone" data-zone="' + c.id + '">' +
              '<div class="clf-zone-head"><span>' + esc(c.name) + '</span>' +
                (selectedId ? '<button type="button" class="btn btn-primary btn-sm" data-drop-selected="' + c.id + '">Colocar aquí</button>' : '<span class="snapshot-tag">' + inZone.length + '</span>') +
              '</div>' +
              '<div style="display:grid;gap:6px">' +
                inZone.map(function (it) {
                  var statusCls = it._checked ? (it._ok ? ' correct' : ' wrong') : '';
                  return '<div class="clf-card' + statusCls + '" style="padding:8px 10px;font-size:0.82rem;cursor:default">' +
                    '<div>' + esc(it.text) + '</div>' +
                    (it._checked ? '<div style="margin-top:4px;font-weight:700">' + (it._ok ? '✔ Correcto' : '✖ Era: ' + cats.find(function (x) { return x.id === it.cat; }).name) + ' — ' + esc(it.why) + '</div>' : '') +
                    '<button type="button" class="btn btn-ghost btn-sm" data-remove="' + it.id + '" style="margin-top:6px;padding:3px 8px;font-size:0.74rem">Devolver</button>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;align-items:center">' +
          '<button type="button" class="btn btn-primary" id="clf-check"' + (placedCount === 0 ? ' disabled' : '') + '>Comprobar respuestas</button>' +
          '<button type="button" class="btn btn-secondary" id="clf-reset">Reiniciar ejercicio</button>' +
          '<span id="clf-score" style="font-weight:700"></span>' +
        '</div>';

      // Drag events + click select
      host.querySelectorAll('[data-item]').forEach(function (el) {
        el.addEventListener('dragstart', function (ev) {
          ev.dataTransfer.setData('text/plain', el.getAttribute('data-item'));
        });
        el.addEventListener('click', function (ev) {
          if (ev.target.tagName === 'SELECT') return;
          var id = el.getAttribute('data-item');
          selectedId = selectedId === id ? null : id;
          render();
        });
        el.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            if (ev.target.tagName === 'SELECT') return;
            ev.preventDefault();
            var id = el.getAttribute('data-item');
            selectedId = selectedId === id ? null : id;
            render();
          }
        });
      });

      host.querySelectorAll('[data-assign-select]').forEach(function (sel) {
        sel.addEventListener('change', function () {
          if (!sel.value) return;
          var id = sel.getAttribute('data-assign-select');
          placements[id] = sel.value;
          selectedId = null;
          items.forEach(function (it) { if (it.id === id) it._checked = false; });
          render();
        });
      });

      host.querySelectorAll('[data-drop-selected]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!selectedId) return;
          placements[selectedId] = btn.getAttribute('data-drop-selected');
          selectedId = null;
          render();
        });
      });

      host.querySelectorAll('[data-zone]').forEach(function (z) {
        z.addEventListener('dragover', function (ev) { ev.preventDefault(); z.classList.add('drag-over'); });
        z.addEventListener('dragleave', function () { z.classList.remove('drag-over'); });
        z.addEventListener('drop', function (ev) {
          ev.preventDefault();
          z.classList.remove('drag-over');
          var id = ev.dataTransfer.getData('text/plain');
          if (id) {
            placements[id] = z.getAttribute('data-zone');
            selectedId = null;
            render();
          }
        });
      });

      host.querySelectorAll('[data-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-remove');
          delete placements[id];
          items.forEach(function (it) { if (it.id === id) it._checked = false; });
          render();
        });
      });

      var checkBtn = host.querySelector('#clf-check');
      if (checkBtn) {
        checkBtn.addEventListener('click', function () {
          var hits = 0;
          items.forEach(function (it) {
            if (placements[it.id]) {
              it._checked = true;
              it._ok = placements[it.id] === it.cat;
              if (it._ok) hits += 1;
            }
          });
          render();
          var sc = host.querySelector('#clf-score');
          if (sc) sc.textContent = 'Resultado: ' + hits + ' aciertos de ' + items.length + (hits >= 10 ? ' · ¡Excelente ojo de analista!' : ' · Revisa las explicaciones en rojo.');
          if (hits >= 10) global.FundamentaState.addXP(60, 'u1-classifier-done');
        });
      }

      var resetBtn = host.querySelector('#clf-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          placements = {};
          selectedId = null;
          items.forEach(function (it) { it._checked = false; it._ok = false; });
          render();
        });
      }
    }
    render();
  }

  /* ---------------- UNIDAD 2: ESTADO DE RESULTADOS INTERACTIVO (12 PUNTOS) ---------------- */
  function initIncomeHotspots(containerId) {
    var host = document.getElementById(containerId);
    if (!host || !global.FundamentaInteractives) return;
    var spots = global.FundamentaInteractives.incomeHotspots;
    var activeIdx = 4; // Arranca destacando Utilidad operativa (lectura limpia)

    host.innerHTML =
      '<div class="xray-container">' +
        '<div class="statement-sheet" role="listbox" aria-label="Estado de resultados interactivo con 12 puntos calientes">' +
          spots.map(function (s, i) {
            return '<button type="button" class="stmt-line' + (s.subtotal ? ' is-subtotal' : '') + (i === activeIdx ? ' active' : '') + '" data-hs="' + i + '">' +
              '<span><span class="hotspot-dot" aria-hidden="true"></span>' + esc(s.line) + '</span>' +
              '<span class="num" style="font-family:var(--font-mono);font-size:0.84rem">' + am(s.value) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="card" id="' + containerId + '-panel" aria-live="polite" style="position:sticky;top:84px"></div>' +
      '</div>';

    var panel = host.querySelector('#' + containerId + '-panel');

    function show(i) {
      activeIdx = i;
      host.querySelectorAll('[data-hs]').forEach(function (b, bi) {
        b.classList.toggle('active', bi === i);
      });
      var s = spots[i];
      panel.innerHTML =
        '<span class="sig sig-blue">' + esc(s.badge) + '</span>' +
        '<h3 style="margin-top:10px">' + esc(s.line) + '</h3>' +
        '<p><strong>Qué vigilar:</strong> ' + am(s.what) + '</p>' +
        '<div style="background:var(--bg-subtle);padding:12px 14px;border-radius:10px;border-left:4px solid var(--gold)">' +
          '<strong>Caso real fechado:</strong> ' + am(s.real) +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:14px">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="hs-prev">← Anterior</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="hs-next">Siguiente punto →</button>' +
        '</div>';
      panel.querySelector('#hs-prev').addEventListener('click', function () { show((activeIdx - 1 + spots.length) % spots.length); });
      panel.querySelector('#hs-next').addEventListener('click', function () { show((activeIdx + 1) % spots.length); });
    }

    host.querySelectorAll('[data-hs]').forEach(function (b) {
      b.addEventListener('click', function () { show(Number(b.getAttribute('data-hs'))); });
    });
    show(activeIdx);
  }

  /* ---------------- RADIOGRAFÍA: LENTE ARRASTRABLE / TECLADO ---------------- */
  function initXRayLab(containerId) {
    var host = document.getElementById(containerId);
    if (!host || !global.FundamentaInteractives) return;
    var cases = global.FundamentaInteractives.xrayCases;
    var currentCase = 0;
    var lensIdx = 0;

    function renderCase() {
      var c = cases[currentCase];
      lensIdx = 0;

      host.innerHTML =
        '<div class="tabs" role="tablist">' +
          cases.map(function (cs, i) {
            return '<button type="button" class="tab-btn' + (i === currentCase ? ' active' : '') + '" data-xrc="' + i + '">Caso ' + (i + 1) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="card" style="margin-bottom:14px">' +
          '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center">' +
            '<div><h3 style="margin:0">' + am(c.title) + '</h3><p style="margin:4px 0 0;font-size:0.86rem">' + am(c.subtitle) + '</p></div>' +
            '<span class="sig sig-red">' + am(c.reaction) + '</span>' +
          '</div>' +
          '<div class="slider-row" style="margin:14px 0 4px">' +
            '<div class="slider-head"><label for="xray-slider">Mueve el lente de radiografía (arrastra o usa teclas ← →)</label><strong class="num" id="xray-pos">Línea 1 / ' + c.lines.length + '</strong></div>' +
            '<input id="xray-slider" type="range" min="0" max="' + (c.lines.length - 1) + '" step="1" value="0">' +
          '</div>' +
        '</div>' +
        '<div class="xray-container">' +
          '<div class="statement-sheet" id="xray-sheet">' +
            '<div class="xray-lens" id="xray-lens" style="top:14px"></div>' +
            c.lines.map(function (ln, i) {
              var profAttr = i === c.culpritIdx ? ' data-prof-correct="1"' : '';
              return '<button type="button" class="stmt-line" data-xrl="' + i + '"' + profAttr + '>' +
                '<span>' + esc(ln.label) + '</span>' +
                '<strong class="num" style="font-family:var(--font-mono);font-size:0.85rem">' + am(ln.val) + '</strong>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="card" id="xray-inspector" aria-live="polite"></div>' +
        '</div>';

      var slider = host.querySelector('#xray-slider');
      var lens = host.querySelector('#xray-lens');
      var sheet = host.querySelector('#xray-sheet');
      var inspector = host.querySelector('#xray-inspector');
      var posEl = host.querySelector('#xray-pos');

      function focusLine(i) {
        lensIdx = Math.max(0, Math.min(c.lines.length - 1, i));
        slider.value = String(lensIdx);
        posEl.textContent = 'Línea ' + (lensIdx + 1) + ' / ' + c.lines.length;
        var rows = host.querySelectorAll('[data-xrl]');
        rows.forEach(function (r, ri) {
          r.classList.toggle('lens-hit', ri === lensIdx);
          r.classList.toggle('is-culprit', ri === lensIdx && ri === c.culpritIdx);
        });
        var targetRow = rows[lensIdx];
        if (targetRow && lens && sheet) {
          global.requestAnimationFrame(function () {
            var sRect = sheet.getBoundingClientRect();
            var rRect = targetRow.getBoundingClientRect();
            lens.style.top = Math.round(rRect.top - sRect.top - 3) + 'px';
            lens.style.height = Math.round(rRect.height + 6) + 'px';
          });
        }
        var ln = c.lines[lensIdx];
        var isHit = lensIdx === c.culpritIdx;
        inspector.innerHTML =
          '<span class="sig ' + (isHit ? 'sig-red' : 'sig-blue') + '">' + (isHit ? 'DETONADOR DEL PRECIO DETECTADO' : 'Línea bajo el lente') + '</span>' +
          '<h3 style="margin-top:10px">' + esc(ln.label) + '</h3>' +
          '<div class="kpi-value" style="margin:6px 0 12px">' + am(ln.val) + '</div>' +
          '<p>' + am(ln.note) + '</p>' +
          (isHit ? '<div class="quiz-feedback ok"><strong>¡Radiografía completa!</strong> Encontraste exactamente qué línea explicó la reacción del mercado.</div>' : '<p style="font-size:0.84rem;color:var(--ink-muted)">Sigue deslizando el lente hasta encontrar la línea que realmente movió el precio.</p>');
        if (isHit) global.FundamentaState.addXP(25, 'xray-' + c.id);
      }

      slider.addEventListener('input', function () { focusLine(Number(slider.value)); });
      host.querySelectorAll('[data-xrl]').forEach(function (btn) {
        btn.addEventListener('click', function () { focusLine(Number(btn.getAttribute('data-xrl'))); });
      });
      // Permitir arrastrar con mouse/touch sobre la hoja
      var dragging = false;
      function pickFromY(clientY) {
        var rows = Array.prototype.slice.call(host.querySelectorAll('[data-xrl]'));
        for (var r = 0; r < rows.length; r++) {
          var rect = rows[r].getBoundingClientRect();
          if (clientY >= rect.top && clientY <= rect.bottom) { focusLine(r); break; }
        }
      }
      sheet.addEventListener('pointerdown', function (ev) { dragging = true; pickFromY(ev.clientY); });
      sheet.addEventListener('pointermove', function (ev) { if (dragging) pickFromY(ev.clientY); });
      global.addEventListener('pointerup', function () { dragging = false; });

      host.querySelectorAll('[data-xrc]').forEach(function (t) {
        t.addEventListener('click', function () {
          currentCase = Number(t.getAttribute('data-xrc'));
          renderCase();
        });
      });

      setTimeout(function () { focusLine(0); }, 20);
    }
    renderCase();
  }

  /* ---------------- UNIDAD 3: 9 CALCULADORAS + ARTIFACT GAME + ARMA TU TABLA ---------------- */
  function initCalculators(containerId) {
    var host = document.getElementById(containerId);
    if (!host) return;

    host.innerHTML =
      '<div class="grid grid-3">' +
        // 1. P/E & PEG
        '<div class="card">' +
          '<h4>1. P/E y PEG</h4>' +
          '<p style="font-size:0.8rem">Fórmulas: <code>P/E = Precio ÷ BPA</code> · <code>PEG = P/E ÷ Crec.%</code></p>' +
          '<label class="field-label">Precio ($ · ej. AAPL 23-nov)</label><input class="input num" id="c-pe-p" type="number" step="any" value="349.83">' +
          '<label class="field-label" style="margin-top:6px">BPA ($)</label><input class="input num" id="c-pe-e" type="number" step="any" value="8.98">' +
          '<label class="field-label" style="margin-top:6px">Crecimiento BPA (%)</label><input class="input num" id="c-pe-g" type="number" step="any" value="15">' +
          '<div class="calc-output" id="out-pe" style="margin-top:10px;font-size:0.88rem"></div>' +
        '</div>' +
        // 2. Deuda / Capital & Cobertura
        '<div class="card">' +
          '<h4>2. Deuda/Capital y Cobertura</h4>' +
          '<p style="font-size:0.8rem"><code>D/C = Deuda ÷ (Deuda+Patrimonio)</code> · <code>Cob = EBIT ÷ Intereses</code></p>' +
          '<label class="field-label">Deuda ($B)</label><input class="input num" id="c-dc-d" type="number" step="any" value="125.1">' +
          '<label class="field-label" style="margin-top:6px">Patrimonio ($B)</label><input class="input num" id="c-dc-eq" type="number" step="any" value="677.5">' +
          '<label class="field-label" style="margin-top:6px">EBIT ($B) / Intereses ($B)</label>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><input class="input num" id="c-dc-eb" type="number" step="any" value="40.8"><input class="input num" id="c-dc-in" type="number" step="any" value="1.28"></div>' +
          '<div class="calc-output" id="out-dc" style="margin-top:10px;font-size:0.88rem"></div>' +
        '</div>' +
        // 3. ROE (con toggle recompras editable) & ROA
        '<div class="card">' +
          '<h4>3. ROE (con ajuste recompras) y ROA</h4>' +
          '<p style="font-size:0.8rem"><code>ROE = Utilidad ÷ Patrimonio</code> · <code>ROA = Utilidad ÷ Activos</code></p>' +
          '<label class="field-label">Utilidad neta ($B)</label><input class="input num" id="c-r-ni" type="number" step="any" value="132.2">' +
          '<label class="field-label" style="margin-top:6px">Patrimonio prom. ($B) / Activos prom. ($B)</label>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><input class="input num" id="c-r-eq" type="number" step="any" value="92.9"><input class="input num" id="c-r-as" type="number" step="any" value="381.9"></div>' +
          '<label class="field-label" style="margin-top:6px">Recompras del año ($B, editable)</label><input class="input num" id="c-r-bb" type="number" step="any" min="0" value="86.4">' +
          '<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:0.82rem;cursor:pointer"><input type="checkbox" id="c-r-adj"> Ajustar patrimonio sumando recompras</label>' +
          '<div class="calc-output" id="out-roe" style="margin-top:10px;font-size:0.88rem"></div>' +
        '</div>' +
        // 4. FCF & Precio/FCF
        '<div class="card">' +
          '<h4>4. FCF y Precio / FCF</h4>' +
          '<p style="font-size:0.8rem"><code>FCF = Flujo op. − Capex</code> · <code>P/FCF = Market Cap ÷ FCF</code></p>' +
          '<label class="field-label">Flujo operativo ($B)</label><input class="input num" id="c-f-op" type="number" step="any" value="145.1">' +
          '<label class="field-label" style="margin-top:6px">Capex ($B)</label><input class="input num" id="c-f-cx" type="number" step="any" value="9.04">' +
          '<label class="field-label" style="margin-top:6px">Market Cap ($B)</label><input class="input num" id="c-f-mc" type="number" step="any" value="4916">' +
          '<div class="calc-output" id="out-fcf" style="margin-top:10px;font-size:0.88rem"></div>' +
        '</div>' +
        // 5. Caja neta por acción (ejemplo tipo Ford)
        '<div class="card">' +
          '<h4>5. Caja neta por acción (tipo Ford)</h4>' +
          '<p style="font-size:0.8rem"><code>Caja neta/acc = (Caja − Deuda) ÷ Acciones</code></p>' +
          '<label class="field-label">Caja neta ($M)</label><input class="input num" id="c-nc-c" type="number" step="any" value="8350">' +
          '<label class="field-label" style="margin-top:6px">Acciones en circulación (M)</label><input class="input num" id="c-nc-s" type="number" step="any" value="511">' +
          '<div class="calc-output" id="out-nc" style="margin-top:10px;font-size:0.88rem"></div>' +
        '</div>' +
        // 6. Fórmula de Lynch: (Crecimiento + Dividendo) ÷ P/E
        '<div class="card">' +
          '<h4>6. Regla Lynch: (Crec. + Div.) ÷ P/E</h4>' +
          '<p style="font-size:0.8rem"><code>&gt;1.5 aceptable · ≥2 atractivo</code> (paráfrasis Lynch)</p>' +
          '<label class="field-label">Crecimiento anual esperado (%)</label><input class="input num" id="c-ly-g" type="number" step="any" value="18">' +
          '<label class="field-label" style="margin-top:6px">Rendimiento por dividendo (%)</label><input class="input num" id="c-ly-d" type="number" step="any" value="2">' +
          '<label class="field-label" style="margin-top:6px">P/E (x)</label><input class="input num" id="c-ly-p" type="number" step="any" value="10">' +
          '<div class="calc-output" id="out-ly" style="margin-top:10px;font-size:0.88rem"></div>' +
        '</div>' +
      '</div>';

    function recalc() {
      // 1. P/E & PEG
      var p = parseFloat(host.querySelector('#c-pe-p').value);
      var e = parseFloat(host.querySelector('#c-pe-e').value);
      var g = parseFloat(host.querySelector('#c-pe-g').value);
      if (e > 0 && p >= 0) {
        var pe = p / e;
        var peTag = pe < 30 ? '<span class="sig sig-green">✅ &lt;30x</span>' : (pe <= 40 ? '<span class="sig sig-amber">🟡 30–40x</span>' : '<span class="sig sig-red">🚩 &gt;40x</span>');
        var pegHtml = '';
        if (g <= 0) pegHtml = '<span class="sig sig-neutral">PEG inservible (crecimiento ≤ 0)</span>';
        else {
          var peg = pe / g;
          var pegTag = peg < 1 ? 'sig-green">✅ &lt;1' : (peg <= 2 ? 'sig-amber">🟡 1–2' : 'sig-red">🚩 &gt;2');
          pegHtml = 'PEG: <strong>' + peg.toFixed(2) + '</strong> <span class="sig ' + pegTag + '</span>';
        }
        host.querySelector('#out-pe').innerHTML = 'P/E: <strong>' + pe.toFixed(1) + 'x</strong> ' + peTag + '<br>' + pegHtml;
      } else {
        host.querySelector('#out-pe').innerHTML = '<span class="sig sig-red">Ingresa BPA &gt; 0 (con pérdidas el P/E no aplica).</span>';
      }

      // 2. Deuda / Capital & Cobertura
      var d = parseFloat(host.querySelector('#c-dc-d').value);
      var eq = parseFloat(host.querySelector('#c-dc-eq').value);
      var eb = parseFloat(host.querySelector('#c-dc-eb').value);
      var intr = parseFloat(host.querySelector('#c-dc-in').value);
      var dc = (d + eq) > 0 ? (d / (d + eq)) * 100 : NaN;
      var dcHtml = !isNaN(dc) ? 'D/C: <strong>' + dc.toFixed(1) + '%</strong> ' + (dc < 30 ? '<span class="sig sig-green">✅ &lt;30%</span>' : '<span class="sig sig-amber">🟡 ≥30% (revisa caja neta*)</span>') : 'Datos inválidos';
      var covHtml = intr > 0 ? 'Cobertura: <strong>' + (eb / intr).toFixed(1) + 'x</strong> ' + ((eb / intr) > 8 ? '<span class="sig sig-green">✅ &gt;8x</span>' : '<span class="sig sig-red">🚩 ≤8x</span>') : '<span class="sig sig-neutral">Interés ≤ 0: revisa si hay caja neta (artefacto*)</span>';
      host.querySelector('#out-dc').innerHTML = dcHtml + '<br>' + covHtml;

      // 3. ROE & ROA
      var ni = parseFloat(host.querySelector('#c-r-ni').value);
      var req = parseFloat(host.querySelector('#c-r-eq').value);
      var ras = parseFloat(host.querySelector('#c-r-as').value);
      var bb = Math.max(0, parseFloat(host.querySelector('#c-r-bb').value) || 0);
      var adj = host.querySelector('#c-r-adj').checked;
      var effEq = adj ? (req + bb) : req;
      var roe = (!isNaN(ni) && effEq > 0) ? (ni / effEq) * 100 : NaN;
      var roa = (!isNaN(ni) && ras > 0) ? (ni / ras) * 100 : NaN;
      host.querySelector('#out-roe').innerHTML =
        (isNaN(roe) ? '<span class="sig sig-red">Patrimonio debe ser &gt; 0</span>' : 'ROE' + (adj ? ' ajustado†' : '') + ': <strong>' + roe.toFixed(1) + '%</strong> ' + (roe > 15 ? '<span class="sig sig-blue">🔵 &gt;15%</span>' : '')) +
        '<br>' + (isNaN(roa) ? '<span class="sig sig-red">Activos deben ser &gt; 0</span>' : 'ROA: <strong>' + roa.toFixed(1) + '%</strong> ' + (roa > 8 ? '<span class="sig sig-green">✅ &gt;8%</span>' : ''));

      // 4. FCF & P/FCF
      var op = parseFloat(host.querySelector('#c-f-op').value);
      var cx = parseFloat(host.querySelector('#c-f-cx').value);
      var mc = parseFloat(host.querySelector('#c-f-mc').value);
      if (isNaN(op) || isNaN(cx) || isNaN(mc) || cx < 0 || mc < 0) {
        host.querySelector('#out-fcf').innerHTML = '<span class="sig sig-red">Ingresa cifras válidas (Capex y Market Cap ≥ 0).</span>';
      } else {
        var fcf = op - cx;
        var pfcf = fcf > 0 ? (mc / fcf).toFixed(1) + 'x' : 'No aplica (FCF ≤ 0)';
        host.querySelector('#out-fcf').innerHTML = 'FCF: <strong>$' + fcf.toFixed(2) + 'B</strong><br>Precio / FCF: <strong>' + pfcf + '</strong>';
      }

      // 5. Net cash per share
      var ncc = parseFloat(host.querySelector('#c-nc-c').value);
      var ncs = parseFloat(host.querySelector('#c-nc-s').value);
      var ncps = (!isNaN(ncc) && ncs > 0) ? (ncc / ncs) : NaN;
      host.querySelector('#out-nc').innerHTML = isNaN(ncps) ? '<span class="sig sig-red">Acciones deben ser &gt; 0</span>' : 'Caja neta por acción: <strong>$' + ncps.toFixed(2) + '</strong> (piso analítico ilustrativo)';

      // 6. Lynch
      var lg = parseFloat(host.querySelector('#c-ly-g').value);
      var ld = parseFloat(host.querySelector('#c-ly-d').value);
      var lp = parseFloat(host.querySelector('#c-ly-p').value);
      if (!isNaN(lg) && !isNaN(ld) && lp > 0 && ld >= 0) {
        var r = (lg + ld) / lp;
        var lTag = r >= 2 ? '<span class="sig sig-green">≥ 2 · Atractivo</span>' : (r > 1.5 ? '<span class="sig sig-amber">&gt; 1.5 · Aceptable</span>' : '<span class="sig sig-red">≤ 1.5 · Exigente</span>');
        host.querySelector('#out-ly').innerHTML = 'Ratio Lynch: <strong>' + r.toFixed(2) + '</strong> ' + lTag;
      } else {
        host.querySelector('#out-ly').innerHTML = '<span class="sig sig-red">Ingresa P/E &gt; 0 y dividendo ≥ 0</span>';
      }
    }

    host.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', recalc);
      inp.addEventListener('change', recalc);
    });
    recalc();
  }

  function initArtifactGame(containerId) {
    var host = document.getElementById(containerId);
    if (!host || !global.FundamentaInteractives) return;
    var items = global.FundamentaInteractives.artifactGame;
    var idx = 0, score = 0;

    function paint() {
      if (idx >= items.length) {
        host.innerHTML =
          '<div class="quiz-box"><h4>¡Mini-juego completado!</h4>' +
          '<p>Detectaste correctamente <strong>' + score + ' de ' + items.length + '</strong> casos entre artefactos contables y riesgos reales.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="ag-restart">Jugar de nuevo</button></div>';
        host.querySelector('#ag-restart').addEventListener('click', function () { idx = 0; score = 0; paint(); });
        if (score >= 12) global.FundamentaState.addXP(60, 'u3-artifact-game');
        return;
      }
      var it = items[idx];
      host.innerHTML =
        '<div class="quiz-box">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center">' +
            '<span class="eyebrow" style="margin:0">Ratio ' + (idx + 1) + ' de ' + items.length + '</span>' +
            '<span class="snapshot-tag">Aciertos: ' + score + '</span>' +
          '</div>' +
          '<h4 style="margin:10px 0">' + am(it.text) + '</h4>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px">' +
            '<button type="button" class="btn btn-secondary" data-ag="true"' + (it.isArtifact ? ' data-prof-correct="1"' : '') + '>Es un artefacto / matiz *</button>' +
            '<button type="button" class="btn btn-secondary" data-ag="false"' + (!it.isArtifact ? ' data-prof-correct="1"' : '') + '>Es un riesgo real a vigilar</button>' +
          '</div>' +
          '<div id="ag-fb" style="margin-top:12px" aria-live="polite"></div>' +
        '</div>';

      host.querySelectorAll('[data-ag]').forEach(function (b) {
        b.addEventListener('click', function () {
          var pick = b.getAttribute('data-ag') === 'true';
          var ok = pick === it.isArtifact;
          if (ok) score += 1;
          host.querySelectorAll('[data-ag]').forEach(function (x) { x.disabled = true; });
          host.querySelector('#ag-fb').innerHTML =
            '<div class="quiz-feedback ' + (ok ? 'ok' : 'bad') + '">' +
              '<strong>' + (ok ? '✔ Correcto.' : '✖ Cuidado.') + '</strong> ' + am(it.explain) +
              '<div style="margin-top:10px"><button type="button" class="btn btn-primary btn-sm" id="ag-next">Siguiente →</button></div>' +
            '</div>';
          host.querySelector('#ag-next').addEventListener('click', function () { idx += 1; paint(); });
        });
      });
    }
    paint();
  }

  function initBuildTableExercise(containerId) {
    var host = document.getElementById(containerId);
    if (!host) return;
    // Datos actualizados verificados de Apple (cierre 23-nov-2026 + 8-K FY26) con semáforo en TODAS las métricas
    var rows = [
      { id: 'mcap', name: 'Market Cap ($349.83 × 14.53B acc.)', val: '≈ $5.08T†', ans: 'blue', nuance: 'Mega-cap (>$200B 🔵): máxima liquidez y escala consolidada según estándar FINRA/CFI.' },
      { id: 'pe', name: 'P/E trailing ($349.83 ÷ $8.98)', val: '39.0x†', ans: 'amber', nuance: 'Zona amarilla (30–40x), rozando alerta (>40x). Exige sostener crecimiento y márgenes.' },
      { id: 'beta', name: 'Beta 5 años (consenso nov-2026)', val: '~1.10 ⚠', ans: 'amber', nuance: 'Volatilidad moderada (1.0–1.5 🟡): oscila ligeramente más que el S&P 500 (no mide quiebra*).' },
      { id: 'z', name: 'Altman Z-Score', val: '≈ 12.6†', ans: 'green', nuance: 'Cumple (>3 ✅), aunque influido por la gran capitalización de mercado*.' },
      { id: 'dc', name: 'Deuda / Capital total ($80.1B ÷ $192.2B)', val: '41.7%†', ans: 'amber', nuance: 'Marca 🟡 (30–60%), pero es un matiz clásico: posee ~$57B† de caja neta*.' },
      { id: 'ebit', name: 'EBIT margin FY26 ($158.1B ÷ $478.8B)', val: '33.0%†', ans: 'blue', nuance: 'Excelente (>20% 🔵). Confirma poder de marca y peso de Services.' },
      { id: 'roe', name: 'ROE FY26 ($132.2B ÷ patrimonio prom. $92.9B)', val: '142%†', ans: 'blue', nuance: 'Supera >15% 🔵, pero está muy inflado* por $86.4B de recompras.' },
      { id: 'roa', name: 'ROA FY26 ($132.2B ÷ activos prom. $381.9B)', val: '34.6%†', ans: 'green', nuance: 'Cumple (>8% ✅) y valida la rentabilidad sin la distorsión de recompras.' },
      { id: 'rev', name: 'Crecimiento de ingresos FY26 (ref. CAGR*)', val: '+15.1%†', ans: 'blue', nuance: 'Supera >15% 🔵 («Excelente» en consenso CFI/Fundamenta; se marca * al no haber consenso a 5 años).' }
    ];

    host.innerHTML =
      '<div class="disclaimer-box"><strong>Ejercicio con datos actualizados (Apple · cierre 23-nov-2026):</strong><span> Asigna el semáforo de consenso para cada métrica y compara contra la solución con matices. No es recomendación de inversión.</span></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Métrica</th><th>Valor (23-nov-2026)</th><th>Tu semáforo</th><th>Revisión y matiz</th></tr></thead><tbody>' +
        rows.map(function (r) {
          var ansLabels = { blue: '🔵 Azul (Excelente / Mega-cap)', green: '✅ Verde (Cumple / Sólido)', amber: '🟡 Amarillo (Matiz / Moderado)', red: '🚩 Rojo (Alerta / Alta volatilidad)' };
          return '<tr><td>' + esc(r.name) + '</td><td class="td-num">' + am(r.val) + '</td>' +
            '<td><select class="input" data-bt="' + r.id + '" aria-label="Semáforo para ' + esc(r.name) + '">' +
              '<option value="">Elige...</option>' +
              '<option value="blue">🔵 Azul (Excelente / Mega-cap)</option>' +
              '<option value="green">✅ Verde (Cumple / Sólido)</option>' +
              '<option value="amber">🟡 Amarillo (Matiz / Moderado)</option>' +
              '<option value="red">🚩 Rojo (Alerta / Alta volatilidad)</option>' +
            '</select>' +
            '<div class="prof-answer-tag">✓ Clave profesor: ' + esc(ansLabels[r.ans] || r.ans) + '</div></td>' +
            '<td id="bt-fb-' + r.id + '" style="font-size:0.84rem;color:var(--ink-muted)">Pendiente</td></tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<button type="button" class="btn btn-primary" id="bt-check">Evaluar mi TABLA</button>' +
        '<span id="bt-summary" style="font-weight:700"></span>' +
      '</div>';

    host.querySelector('#bt-check').addEventListener('click', function () {
      var hits = 0;
      rows.forEach(function (r) {
        var val = host.querySelector('[data-bt="' + r.id + '"]').value;
        var ok = val === r.ans;
        if (ok) hits += 1;
        var cell = host.querySelector('#bt-fb-' + r.id);
        cell.innerHTML = (ok ? '<strong style="color:var(--sig-green)">✔ Exacto.</strong> ' : '<strong style="color:var(--sig-red)">✖ Revisar.</strong> ') + am(r.nuance);
      });
      host.querySelector('#bt-summary').textContent = hits + ' de ' + rows.length + ' semáforos correctos.';
      if (hits >= 6) global.FundamentaState.addXP(50, 'u3-build-table');
    });
  }

  /* ---------------- UNIDAD 4: PROYECTO FINAL CON RÚBRICA AUTOMÁTICA ---------------- */
  function initFinalProject(containerId) {
    var host = document.getElementById(containerId);
    if (!host) return;

    host.innerHTML =
      '<div class="disclaimer-box"><strong>Proyecto Final Educativo:</strong><span> Elige uno de los casos congelados del Laboratorio, redacta tu historia de 2 minutos, condiciones necesarias («qué tendría que cumplirse») y tu registro de verificación ✔ ✖ ⚠. Prohibido dar precios objetivo o «compra/vende».</span></div>' +
      '<form id="fp-form" class="card" style="display:grid;gap:14px">' +
        '<div class="grid grid-2">' +
          '<div><label class="field-label" for="fp-case">1. Caso elegido del Laboratorio (act. 23-nov-2026)</label>' +
            '<select id="fp-case" class="input"><option value="MU">MU · Micron (23-nov-2026)</option><option value="GOOG">GOOG · Alphabet (23-nov-2026)</option><option value="AAPL">AAPL · Apple (23-nov-2026)</option><option value="WDC">WDC · Western Digital (23-nov-2026)</option><option value="PLTR">PLTR · Palantir (23-nov-2026)</option><option value="META">META · Meta (23-nov-2026)</option></select>' +
          '</div>' +
          '<div><label class="field-label" for="fp-cat">2. Categoría Lynch asignada</label>' +
            '<select id="fp-cat" class="input"><option value="ciclica">Cíclica</option><option value="estable">Estable (Stalwart)</option><option value="alto">Alto crecimiento</option><option value="bajo">Bajo crecimiento</option><option value="recuperable">Recuperable</option><option value="oculto">Activos ocultos</option></select>' +
          '</div>' +
        '</div>' +
        '<div><label class="field-label" for="fp-story">3. Historia de 2 minutos (modelo de negocio + qué tiene que cumplirse + qué puede salir mal)</label>' +
          '<textarea id="fp-story" placeholder="Ej.: Micron es una empresa cíclica de memoria DRAM/NAND. Al cierre del 3-nov-2026 ($855.10, P/E 11.5x)... Para sostener sus ganancias tendría que cumplirse que... Lo que puede salir mal es..."></textarea>' +
        '</div>' +
        '<div><label class="field-label" for="fp-table">4. Resumen de tu TABLA 1–3 y matiz principal (*)</label>' +
          '<textarea id="fp-table" placeholder="Ej.: P/E trailing, EBIT margin, Deuda/Capital, FCF y el artefacto o matiz más importante (*) que detectaste..."></textarea>' +
        '</div>' +
        '<div><label class="field-label" for="fp-audit">5. Registro de verificación (incluye al menos una marca ✔, una ✖ o ⚠ y la fecha del dato)</label>' +
          '<textarea id="fp-audit" placeholder="Ej.: ✔ Verificado en 8-K/10-K del 30-sep-2026... ✖ Discrepancia en Stocklake... ⚠ Consenso de una sola fuente..."></textarea>' +
        '</div>' +
        '<div><button type="submit" class="btn btn-primary">Evaluar Proyecto con Rúbrica Automática</button></div>' +
      '</form>' +
      '<div id="fp-rubric" style="margin-top:16px" aria-live="polite"></div>';

    host.querySelector('#fp-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var story = host.querySelector('#fp-story').value.trim();
      var tbl = host.querySelector('#fp-table').value.trim();
      var aud = host.querySelector('#fp-audit').value.trim();
      var all = (story + ' ' + tbl + ' ' + aud).toLowerCase();

      var distinctWords = {};
      story.toLowerCase().replace(/[^a-záéíóúñ0-9\s]/g, ' ').split(/\s+/).forEach(function (w) {
        if (w.length > 2) distinctWords[w] = true;
      });
      var vocabCount = Object.keys(distinctWords).length;

      var checks = [
        { label: 'Historia de 2 minutos sustancial (≥ 140 caracteres y ≥ 22 palabras distintas)', ok: story.length >= 140 && vocabCount >= 22, pts: 20 },
        { label: 'Incluye condiciones necesarias («qué tendría que cumplirse») y riesgos concretos', ok: /(cumplir|sostener|requier|necesit|condici)/.test(story.toLowerCase()) && /(riesgo|mal|caer|ciclo|desaceler|compet|deuda|capex|satur)/.test(story.toLowerCase()), pts: 15 },
        { label: 'Resume métricas de las 3 tablas y al menos un matiz/artefacto (*)', ok: tbl.length >= 60 && /(p\/e|ebit|roe|roa|fcf|deuda|z-score|margen|\*|artefacto|matiz)/.test(tbl.toLowerCase()), pts: 20 },
        { label: 'Registro de verificación con marcas (✔ y ✖ o ⚠) y fecha', ok: /✔/.test(aud) && (/[✖⚠]/.test(aud)) && /(2026|2025|oct|nov|sep)/.test(aud.toLowerCase()), pts: 25 },
        { label: 'Cumple disciplina ética (cero «compra», «vende», «está barata» ni «precio objetivo»)', ok: !/(recomiendo comprar|compra ya|vende ya|está barata|precio objetivo de \$)/.test(all), pts: 20 }
      ];

      var total = checks.reduce(function (s, c) { return s + (c.ok ? c.pts : 0); }, 0);
      host.querySelector('#fp-rubric').innerHTML =
        '<div class="card">' +
          '<h3>Rúbrica automática: ' + total + ' / 100 pts</h3>' +
          '<ul style="list-style:none;padding:0;display:grid;gap:8px">' +
            checks.map(function (c) {
              return '<li><span class="sig ' + (c.ok ? 'sig-green' : 'sig-red') + '">' + (c.ok ? '✔ +' + c.pts : '✖ 0/' + c.pts) + '</span> ' + esc(c.label) + '</li>';
            }).join('') +
          '</ul>' +
          '<p style="margin-top:10px">' + (total >= 80 ? '¡Proyecto aprobado con nivel de analista! Ganaste +100 XP.' : 'Afina los criterios marcados en rojo y vuelve a evaluar para obtener ≥ 80/100.') + '</p>' +
        '</div>';
      if (total >= 80) global.FundamentaState.addXP(100, 'u4-final-project');
    });
  }

  /* ---------------- UNIDAD 3: MUSEO DE LAS TRAMPAS (8 MINI-DEMOS INTERACTIVAS) ---------------- */
  function initTrapMuseum(containerId) {
    var host = document.getElementById(containerId);
    if (!host || !global.FundamentaInteractives) return;
    var traps = global.FundamentaInteractives.trapMuseum;

    var DEMOS = {
      zscore: {
        label: 'Simula pasivos totales ($B) frente a Market Cap $200B:',
        min: 1, max: 120, val: 2, step: 1,
        calc: function (v) {
          var z = 2.6 + 0.6 * (200 / v);
          return 'Pasivos: $' + v + 'B → Z-Score ilustrativo ≈ <strong>' + z.toFixed(1) + '</strong> ' + (z > 20 ? '<span class="sig sig-amber">Artefacto &gt;20*</span>' : (z > 3 ? '<span class="sig sig-green">Zona normal &gt;3</span>' : '<span class="sig sig-red">Alerta ≤3</span>'));
        }
      },
      roe: {
        label: 'Simula recompras acumuladas que encogen el patrimonio ($B):',
        min: 0, max: 110, val: 86, step: 2,
        calc: function (v) {
          var eq = Math.max(15, 180 - v);
          var roe = (132 / eq) * 100;
          return 'Patrimonio restante: $' + eq + 'B → ROE ≈ <strong>' + roe.toFixed(0) + '%</strong> (con la misma utilidad operativa de $132B).';
        }
      },
      netcash: {
        label: 'Simula caja e inversiones ($B) frente a $80B de deuda bruta (D/C 41.7%):',
        min: 10, max: 160, val: 137, step: 5,
        calc: function (v) {
          var net = v - 80;
          return 'Caja $' + v + 'B − Deuda $80B = <strong>' + (net >= 0 ? '+$' + net + 'B caja neta ✅' : '−$' + Math.abs(net) + 'B deuda neta 🟡') + '</strong>.';
        }
      },
      peg: {
        label: 'Simula crecimiento anual (%) con P/E fijo de 25x:',
        min: -10, max: 200, val: 1, step: 1,
        calc: function (v) {
          if (v <= 0) return 'Crecimiento ' + v + '% → <span class="sig sig-neutral">PEG inservible (negativo o cero, caso HIMX)</span>.';
          var peg = 25 / v;
          return 'Crecimiento +' + v + '% → PEG = <strong>' + peg.toFixed(2) + '</strong> ' + (v >= 100 ? '<span class="sig sig-amber">Artefacto ≈0 (pico de ciclo)</span>' : (peg > 10 ? '<span class="sig sig-amber">Artefacto base diminuta (ROKU)</span>' : '<span class="sig sig-green">Rango interpretable</span>'));
        }
      },
      coverage: {
        label: 'Simula resultado financiero neto ($M; negativo = ganas más intereses de los que pagas):',
        min: -90, max: 80, val: -60, step: 10,
        calc: function (v) {
          if (v <= 0) return 'Ingreso neto por intereses ($' + Math.abs(v) + 'M) → <span class="sig sig-green">Caja neta saludable</span> (artefacto de signo si el portal muestra cobertura negativa*).';
          var cov = 500 / v;
          return 'Gasto neto $' + v + 'M (EBIT $500M) → Cobertura = <strong>' + cov.toFixed(1) + 'x</strong> ' + (cov > 8 ? '✅' : '🚩');
        }
      },
      divergence: {
        label: 'Desliza la expansión del múltiplo narrativo sobre ventas estancadas (+2%):',
        min: 10, max: 60, val: 38, step: 2,
        calc: function (v) {
          var pct = Math.round(((v / 10) - 1) * 100);
          return 'Múltiplo pasa de 10x a ' + v + 'x → Precio sube <strong>+' + pct + '%</strong> aunque la utilidad casi no haya crecido (patrón TER/AEHR).';
        }
      },
      cycle: {
        label: 'Simula utilidad anual de MU ($B) sobre Market Cap ~$804B (cierre 23-nov-2026):',
        min: 8.5, max: 85, val: 85, step: 8.5,
        calc: function (v) {
          var pe = 804 / v;
          return 'Utilidad $' + v.toFixed(1) + 'B → P/E ilustrativo = <strong>' + pe.toFixed(1) + 'x†</strong> ' + (v <= 10 ? '<span class="sig sig-red">Nivel FY25 (~94x†)</span>' : '<span class="sig sig-amber">Pico de ciclo</span>');
        }
      },
      tcv: {
        label: 'Compara crecimiento de TCV (contratos nuevos %) frente a ingresos actuales (+96%):',
        min: 0, max: 120, val: 6, step: 6,
        calc: function (v) {
          var gap = 96 - v;
          return 'TCV +' + v + '% vs Ingresos +96% (brecha ' + (gap >= 0 ? '−' + gap : '+' + Math.abs(gap)) + ' pts) → ' + (v < 30 ? '<span class="sig sig-amber">Señal de cautela en cartera futura*</span>' : '<span class="sig sig-green">Contratación acompañando ingresos</span>');
        }
      }
    };

    host.innerHTML = traps.map(function (t, i) {
      var d = DEMOS[t.demoType];
      return '<article class="card">' +
        '<span class="concept-tag">Sala #' + (i + 1) + ' · Trampa documentada</span>' +
        '<h3 style="margin-top:4px">' + esc(t.title) + '</h3>' +
        '<p style="font-size:0.86rem"><strong>Casos:</strong> ' + am(t.cases) + '</p>' +
        '<p style="font-size:0.86rem"><strong>Contraste:</strong> ' + am(t.contrast) + '</p>' +
        '<div style="margin-top:10px;padding:12px;background:var(--bg-subtle);border-radius:10px;border:1px solid var(--border)">' +
          '<label class="field-label" for="tm-sl-' + i + '" style="font-size:0.8rem">' + esc(d.label) + '</label>' +
          '<input id="tm-sl-' + i + '" type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + d.val + '" style="width:100%;accent-color:var(--brand)">' +
          '<div id="tm-out-' + i + '" class="num" style="font-size:0.84rem;margin-top:6px"></div>' +
        '</div>' +
      '</article>';
    }).join('');

    traps.forEach(function (t, i) {
      var d = DEMOS[t.demoType];
      var sl = host.querySelector('#tm-sl-' + i);
      var out = host.querySelector('#tm-out-' + i);
      function upd() { out.innerHTML = d.calc(parseFloat(sl.value)); }
      sl.addEventListener('input', upd);
      upd();
    });
  }

  global.FundamentaUnitUI = {
    renderConceptDeck: renderConceptDeck,
    renderQuickExercises: renderQuickExercises,
    initClassifier: initClassifier,
    initIncomeHotspots: initIncomeHotspots,
    initXRayLab: initXRayLab,
    initTrapMuseum: initTrapMuseum,
    initCalculators: initCalculators,
    initArtifactGame: initArtifactGame,
    initBuildTableExercise: initBuildTableExercise,
    initFinalProject: initFinalProject
  };
})(window);
