/* ==========================================================================
   FUNDAMENTA · Motor de Exámenes, Ejercicios y Repetición Espaciada
   Soporta 6 tipos: mcq, tf, calc, artifact, order, match.
   Mezcla preguntas/opciones, pista opcional, explicación y control de intentos.
   ========================================================================== */
(function (global) {
  'use strict';

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mountQuiz(container, config) {
    if (!container || !config || !config.questions || !config.questions.length) return;

    var isFinal = Boolean(config.isFinal);
    var unitNum = config.unit || 0;
    var passThreshold = config.passThreshold || 75;
    var questions = [];
    var idx = 0;
    var correctCount = 0;
    var answered = false;
    var orderState = [];
    var sessionWrong = [];

    function prepareQuestions() {
      var st = global.FundamentaState.get();
      var missedIds = {};
      (st.missedQuestions || []).forEach(function (m) { missedIds[m.id] = m.misses; });

      // Priorizar preguntas previamente falladas para repetición espaciada
      var missedFirst = [];
      var rest = [];
      config.questions.forEach(function (q) {
        var copy = JSON.parse(JSON.stringify(q));
        if (copy.options && (copy.type === 'mcq' || copy.type === 'artifact')) {
          var tagged = copy.options.map(function (opt, i) {
            return { text: opt, isAnswer: i === copy.answer };
          });
          tagged = shuffle(tagged);
          copy.options = tagged.map(function (t) { return t.text; });
          copy.answer = tagged.findIndex(function (t) { return t.isAnswer; });
        }
        if (missedIds[copy.id]) {
          copy._spacedReview = true;
          missedFirst.push(copy);
        } else {
          rest.push(copy);
        }
      });
      questions = shuffle(missedFirst).concat(shuffle(rest));
      idx = 0;
      correctCount = 0;
      sessionWrong = [];
    }

    function renderStartOrBlocked() {
      if (isFinal) {
        var st = global.FundamentaState.get();
        if (st.finalExam.attemptsUsed >= st.finalExam.maxAttempts && !st.finalExam.passed) {
          container.innerHTML =
            '<div class="quiz-box">' +
              '<h3>Intentos del examen final agotados (3/3)</h3>' +
              '<p>Tu mejor calificación registrada fue <strong>' + st.finalExam.bestScore + '%</strong>. Repasa las unidades y tus tarjetas de errores frecuentes; si deseas reiniciar tu progreso completo para volver a intentarlo, usa el botón de reinicio.</p>' +
              '<button type="button" class="btn btn-secondary" id="reset-final-btn">Reiniciar progreso completo</button>' +
            '</div>';
          var rb = container.querySelector('#reset-final-btn');
          if (rb) rb.addEventListener('click', function () {
            if (global.confirm('¿Seguro que deseas reiniciar tu progreso e intentos en Fundamenta?')) {
              global.FundamentaState.resetProgress();
              prepareQuestions();
              renderQuestion();
            }
          });
          return;
        }
      }
      prepareQuestions();
      renderQuestion();
    }

    function renderQuestion() {
      answered = false;
      var q = questions[idx];
      var pct = Math.round((idx / questions.length) * 100);
      var typeLabels = {
        mcq: 'Opción múltiple',
        tf: 'Verdadero / Falso',
        calc: 'Calcula y responde',
        artifact: 'Encuentra el artefacto',
        order: 'Ordena los pasos',
        match: 'Empareja conceptos'
      };

      var html =
        '<div class="quiz-box">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
            '<span class="eyebrow" style="margin:0">Pregunta ' + (idx + 1) + ' de ' + questions.length + ' · ' + (typeLabels[q.type] || 'Práctica') + '</span>' +
            '<div style="display:flex;gap:6px;align-items:center">' +
              (q._spacedReview ? '<span class="sig sig-amber">Repaso espaciado</span>' : '') +
              '<span class="snapshot-tag">Aciertos: ' + correctCount + '/' + idx + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="quiz-progress" aria-hidden="true"><div class="quiz-progress-fill" style="width:' + pct + '%"></div></div>' +
          '<h3 style="margin-bottom:10px">' + escapeHTML(q.prompt) + '</h3>' +
          (q.context ? '<p style="font-size:0.9rem;background:var(--bg-subtle);padding:10px 12px;border-radius:8px">' + escapeHTML(q.context) + '</p>' : '') +
          '<div id="quiz-interaction-area"></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px">' +
            (q.hint ? '<button type="button" class="btn btn-ghost btn-sm" id="quiz-hint-btn">Ver pista</button>' : '') +
            '<span id="quiz-hint-text" style="font-size:0.86rem;color:var(--ink-muted)" hidden></span>' +
          '</div>' +
          '<div id="quiz-feedback-area" aria-live="polite"></div>' +
        '</div>';

      container.innerHTML = html;

      var hintBtn = container.querySelector('#quiz-hint-btn');
      var hintTxt = container.querySelector('#quiz-hint-text');
      if (hintBtn && hintTxt) {
        hintBtn.addEventListener('click', function () {
          hintTxt.textContent = 'Pista: ' + q.hint;
          hintTxt.hidden = false;
          hintBtn.disabled = true;
        });
      }

      var area = container.querySelector('#quiz-interaction-area');
      if (q.type === 'mcq' || q.type === 'artifact') {
        renderMCQ(area, q);
      } else if (q.type === 'tf') {
        renderTF(area, q);
      } else if (q.type === 'calc') {
        renderCalc(area, q);
      } else if (q.type === 'order') {
        renderOrder(area, q);
      } else if (q.type === 'match') {
        renderMatch(area, q);
      }
    }

    function renderMCQ(area, q) {
      var letters = ['A', 'B', 'C', 'D'];
      area.innerHTML = '<div class="quiz-options">' +
        q.options.map(function (opt, i) {
          var profAttr = i === q.answer ? ' data-prof-correct="1"' : '';
          return '<button type="button" class="quiz-opt" data-opt="' + i + '"' + profAttr + '>' +
            '<strong>' + letters[i] + '.</strong><span>' + escapeHTML(opt) + '</span></button>';
        }).join('') +
      '</div>';

      area.querySelectorAll('.quiz-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (answered) return;
          var chosen = Number(btn.getAttribute('data-opt'));
          var ok = chosen === q.answer;
          area.querySelectorAll('.quiz-opt').forEach(function (b) {
            b.disabled = true;
            var bi = Number(b.getAttribute('data-opt'));
            if (bi === q.answer) b.classList.add('is-correct');
            else if (bi === chosen && !ok) b.classList.add('is-wrong');
          });
          finishQuestion(ok, q);
        });
      });
    }

    function renderTF(area, q) {
      var ansBool = Boolean(q.answer);
      area.innerHTML =
        '<div class="quiz-options">' +
          '<button type="button" class="quiz-opt" data-tf="true"' + (ansBool ? ' data-prof-correct="1"' : '') + '><strong>V.</strong><span>Verdadero</span></button>' +
          '<button type="button" class="quiz-opt" data-tf="false"' + (!ansBool ? ' data-prof-correct="1"' : '') + '><strong>F.</strong><span>Falso</span></button>' +
        '</div>';
      area.querySelectorAll('.quiz-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (answered) return;
          var val = btn.getAttribute('data-tf') === 'true';
          var ok = val === Boolean(q.answer);
          area.querySelectorAll('.quiz-opt').forEach(function (b) {
            b.disabled = true;
            var bv = b.getAttribute('data-tf') === 'true';
            if (bv === Boolean(q.answer)) b.classList.add('is-correct');
            else if (bv === val && !ok) b.classList.add('is-wrong');
          });
          finishQuestion(ok, q);
        });
      });
    }

    function renderCalc(area, q) {
      area.innerHTML =
        '<form id="calc-q-form" style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin:14px 0">' +
          '<div style="flex:1;min-width:180px">' +
            '<label class="field-label" for="calc-q-input">Tu resultado (' + escapeHTML(q.unitLabel || 'número') + ')</label>' +
            '<input id="calc-q-input" class="input num" type="number" step="any" required placeholder="' + escapeHTML(q.placeholder || 'Ingresa tu cálculo (ej. 12.5)') + '">' +
          '</div>' +
          '<button type="submit" class="btn btn-primary">Comprobar cálculo</button>' +
        '</form>' +
        '<div class="prof-answer-tag">✓ Clave profesor: ' + escapeHTML(String(q.answer)) + (q.unitLabel ? ' ' + escapeHTML(q.unitLabel) : '') + '</div>';
      var form = area.querySelector('#calc-q-form');
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (answered) return;
        var raw = area.querySelector('#calc-q-input').value;
        var val = parseFloat(raw);
        if (isNaN(val)) return;
        var tol = q.tolerance !== undefined ? q.tolerance : 0.25;
        var ok = Math.abs(val - q.answer) <= tol;
        area.querySelector('#calc-q-input').disabled = true;
        area.querySelector('button[type="submit"]').disabled = true;
        finishQuestion(ok, q, 'Respuesta esperada: ' + q.answer + (q.unitLabel ? ' ' + q.unitLabel : '') + '.');
      });
    }

    function renderOrder(area, q) {
      orderState = shuffle(q.items.map(function (txt, i) { return { txt: txt, orig: i }; }));
      // Evitar que salga ya ordenado idénticamente
      if (orderState.every(function (it, i) { return it.orig === i; }) && orderState.length > 1) {
        var t = orderState[0]; orderState[0] = orderState[1]; orderState[1] = t;
      }

      function paintOrder() {
        area.innerHTML =
          '<p style="font-size:0.85rem;margin-bottom:8px">Usa los botones ↑ y ↓ para dejar los pasos en el orden correcto:</p>' +
          '<div style="display:grid;gap:8px;margin-bottom:12px">' +
            orderState.map(function (it, i) {
              return '<div class="order-item">' +
                '<span><strong>' + (i + 1) + '.</strong> ' + escapeHTML(it.txt) + '</span>' +
                '<div class="order-btns">' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-move="' + i + '" data-dir="-1" aria-label="Subir paso ' + (i + 1) + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-move="' + i + '" data-dir="1" aria-label="Bajar paso ' + (i + 1) + '"' + (i === orderState.length - 1 ? ' disabled' : '') + '>↓</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
          '<button type="button" class="btn btn-primary" id="check-order-btn">Verificar orden</button>' +
          '<div><span class="prof-answer-tag">✓ Orden correcto (Profesor): ' + escapeHTML(q.items.map(function (t, n) { return (n + 1) + ') ' + t; }).join(' → ')) + '</span></div>';

        area.querySelectorAll('[data-move]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (answered) return;
            var i = Number(b.getAttribute('data-move'));
            var d = Number(b.getAttribute('data-dir'));
            var ni = i + d;
            if (ni < 0 || ni >= orderState.length) return;
            var tmp = orderState[i]; orderState[i] = orderState[ni]; orderState[ni] = tmp;
            paintOrder();
          });
        });

        area.querySelector('#check-order-btn').addEventListener('click', function () {
          if (answered) return;
          var ok = orderState.every(function (it, i) { return it.orig === i; });
          area.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
          finishQuestion(ok, q, 'Orden correcto: ' + q.items.join(' → ') + '.');
        });
      }
      paintOrder();
    }

    function renderMatch(area, q) {
      var rightOptions = shuffle(q.pairs.map(function (p) { return p.right; }));
      area.innerHTML =
        '<div style="margin:12px 0">' +
          q.pairs.map(function (p, i) {
            return '<div class="match-row">' +
              '<div style="font-weight:600">' + escapeHTML(p.left) + '</div>' +
              '<select class="input" data-match-idx="' + i + '" aria-label="Emparejar ' + escapeHTML(p.left) + '">' +
                '<option value="">— Selecciona —</option>' +
                rightOptions.map(function (r) {
                  return '<option value="' + escapeHTML(r) + '">' + escapeHTML(r) + '</option>';
                }).join('') +
              '</select>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="check-match-btn">Verificar parejas</button>' +
        '<div><span class="prof-answer-tag">✓ Clave profesor: ' + escapeHTML(q.pairs.map(function (p) { return p.left + ' = ' + p.right; }).join(' · ')) + '</span></div>';

      area.querySelector('#check-match-btn').addEventListener('click', function () {
        if (answered) return;
        var selects = area.querySelectorAll('select[data-match-idx]');
        var ok = true;
        selects.forEach(function (sel) {
          var i = Number(sel.getAttribute('data-match-idx'));
          if (sel.value !== q.pairs[i].right) ok = false;
          sel.disabled = true;
        });
        area.querySelector('#check-match-btn').disabled = true;
        var summary = q.pairs.map(function (p) { return p.left + ' = ' + p.right; }).join(' · ');
        finishQuestion(ok, q, summary);
      });
    }

    function finishQuestion(ok, q, extraNote) {
      answered = true;
      if (ok) {
        correctCount += 1;
        global.FundamentaState.clearMissedQuestion(q.id);
      } else {
        sessionWrong.push(q);
        global.FundamentaState.recordMissedQuestion({ id: q.id, unit: unitNum, prompt: q.prompt });
      }

      var fb = container.querySelector('#quiz-feedback-area');
      var isLast = idx === questions.length - 1;
      fb.innerHTML =
        '<div class="quiz-feedback ' + (ok ? 'ok' : 'bad') + '">' +
          '<strong>' + (ok ? '✔ Correcto.' : '✖ No exactamente.') + '</strong> ' +
          escapeHTML(q.explanation) +
          (extraNote ? '<div style="margin-top:6px;font-size:0.85rem;color:var(--ink-secondary)">' + escapeHTML(extraNote) + '</div>' : '') +
          '<div style="margin-top:12px">' +
            '<button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">' +
              (isLast ? 'Ver resultado final' : 'Siguiente pregunta →') +
            '</button>' +
          '</div>' +
        '</div>';

      fb.querySelector('#quiz-next-btn').addEventListener('click', function () {
        if (isLast) renderSummary();
        else { idx += 1; renderQuestion(); }
      });
    }

    function renderSummary() {
      var scorePct = Math.round((correctCount / questions.length) * 100);
      var passed = scorePct >= passThreshold;

      var stBefore = global.FundamentaState.get();
      var prevUnlocked = unitNum <= 1 || (stBefore.unitExams[unitNum - 1] && stBefore.unitExams[unitNum - 1].passed);

      if (isFinal) {
        var nameInput = document.getElementById('final-student-name');
        var sName = nameInput ? nameInput.value : '';
        global.FundamentaState.recordFinalExam(scorePct, sName);
      } else if (unitNum > 0 && prevUnlocked) {
        global.FundamentaState.recordUnitExam(unitNum, scorePct);
      } else if (config.xpKey) {
        global.FundamentaState.addXP(passed ? 50 : 15, config.xpKey);
      }

      var modeNote = (!isFinal && unitNum > 1 && !prevUnlocked)
        ? ' (Evaluado en Modo profesor: para desbloquear oficialmente este avance en tu progreso normal, aprueba primero la Unidad ' + (unitNum - 1) + '.)'
        : '';

      var nextUnitLink = '';
      if (!isFinal && unitNum >= 1 && unitNum <= 3 && passed) {
        nextUnitLink = '<a class="btn btn-primary" href="unidad-' + (unitNum + 1) + '.html">Ir al Nivel ' + (unitNum + 1) + ' →</a>';
      } else if (!isFinal && unitNum === 4 && passed) {
        nextUnitLink = '<a class="btn btn-primary" href="examen-final.html">Ir al Examen Final →</a>';
      }

      container.innerHTML =
        '<div class="quiz-box">' +
          '<span class="eyebrow">Resultado de la evaluación</span>' +
          '<h2>' + scorePct + '% (' + correctCount + ' de ' + questions.length + ' aciertos)</h2>' +
          '<p>' + (passed
            ? '¡Excelente trabajo! Superaste el umbral de ' + passThreshold + '%. ' + (unitNum >= 1 && unitNum <= 3 && prevUnlocked ? 'El Nivel ' + (unitNum + 1) + ' quedó desbloqueado.' : 'Tu avance quedó registrado.') + modeNote
            : 'Necesitas al menos ' + passThreshold + '% para aprobar. Las preguntas falladas quedaron guardadas en tu cola de repetición espaciada para tu próximo intento.') +
          '</p>' +
          (sessionWrong.length ? '<div style="margin:14px 0"><strong>Temas a repasar (' + sessionWrong.length + '):</strong><ul>' +
            sessionWrong.map(function (w) { return '<li>' + escapeHTML(w.prompt) + '</li>'; }).join('') +
            '</ul></div>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">' +
            nextUnitLink +
            '<button type="button" class="btn btn-secondary" id="quiz-retry-btn">Intentar de nuevo (preguntas mezcladas)</button>' +
          '</div>' +
        '</div>';

      var retry = container.querySelector('#quiz-retry-btn');
      if (retry) retry.addEventListener('click', function () {
        renderStartOrBlocked();
      });

      if (typeof config.onComplete === 'function') {
        config.onComplete({ scorePct: scorePct, passed: passed, correctCount: correctCount, total: questions.length });
      }
    }

    renderStartOrBlocked();
  }

  global.FundamentaQuiz = { mount: mountQuiz };
})(window);
