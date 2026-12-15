/* ==========================================================================
   FUNDAMENTA · Shell Global (Navegación, Modo Auditor, Bloqueo, Footer)
   ========================================================================== */
(function (global) {
  'use strict';

  var NAV_ITEMS = [
    { href: 'index.html', label: 'Inicio', title: 'Portada de Fundamenta', id: 'inicio' },
    { href: 'analizar.html', label: 'Terminal', title: 'Terminal en vivo · EE. UU. + BMV México', id: 'terminal', isLive: true },
    { href: 'mapa.html', label: 'Mapa', title: 'Mapa de calor estilo Finviz (EE. UU. + BMV + Mundo)', id: 'mapa' },
    { href: 'watchlist.html', label: 'Watchlist', title: 'Watchlist y Calendario estilo InvestingPro', id: 'watchlist' },
    { href: 'comparador.html', label: 'Comparar', title: 'Comparador multi-empresa estilo Companio', id: 'comparador' }
  ];

  var ACADEMY_MORE = [
    { href: 'unidad-1.html', label: 'Nivel 1 · Entender el negocio (U1)', id: 'u1', unit: 1 },
    { href: 'unidad-2.html', label: 'Nivel 2 · Radiografía (U2)', id: 'u2', unit: 2 },
    { href: 'unidad-3.html', label: 'Nivel 3 · Semáforos (U3)', id: 'u3', unit: 3 },
    { href: 'unidad-4.html', label: 'Nivel 4 · Valuación y juicio (U4)', id: 'u4', unit: 4 },
    { href: 'radiografia.html', label: 'Radiografía interactiva', id: 'radiografia' },
    { href: 'laboratorio.html', label: 'Laboratorio (6 casos)', id: 'laboratorio' },
    { href: 'atlas.html', label: 'Atlas por sector', id: 'atlas' },
    { href: 'noticias.html', label: 'Noticias + ejercicios', id: 'noticias' },
    { href: 'videos.html', label: 'Videoteca curada', id: 'videos' },
    { href: 'glosario.html', label: 'Glosario SEC EDGAR', id: 'glosario' },
    { href: 'examen-final.html', label: 'Examen Final y Certificado', id: 'examen' }
  ];

  var BRAND_SVG =
    '<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">' +
    '<rect x="2" y="2" width="32" height="32" rx="8" fill="#172A3A" stroke="#9A6B2F" stroke-width="1.6"/>' +
    '<circle cx="11" cy="11" r="3" fill="#2DD488"/>' +
    '<circle cx="18" cy="11" r="3" fill="#F5B546"/>' +
    '<circle cx="25" cy="11" r="3" fill="#F87171"/>' +
    '<path d="M8 26 L14 20 L19 23 L28 16" fill="none" stroke="#FFFDF8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  function currentPageId() {
    return document.body.getAttribute('data-page') || 'inicio';
  }

  function applyThemeAndModes(st) {
    document.documentElement.setAttribute('data-theme', st.theme === 'dark' ? 'dark' : 'light');
    document.body.classList.toggle('auditor-mode', Boolean(st.auditorMode));
    document.body.classList.toggle('free-explore-mode', Boolean(st.freeExploreMode));

    var audBtns = document.querySelectorAll('[data-action="toggle-auditor"]');
    audBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', st.auditorMode ? 'true' : 'false');
    });
    var freeBtns = document.querySelectorAll('[data-action="toggle-free"]');
    freeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', st.freeExploreMode ? 'true' : 'false');
      b.textContent = st.freeExploreMode ? 'Profesor: ON' : 'Modo profesor';
    });
    var themeBtns = document.querySelectorAll('[data-action="toggle-theme"]');
    themeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', st.theme === 'dark' ? 'true' : 'false');
      b.textContent = st.theme === 'dark' ? 'Claro' : 'Oscuro';
    });
    var xpEls = document.querySelectorAll('[data-bind="xp-pill"]');
    xpEls.forEach(function (el) {
      el.textContent = 'N' + st.unlockedLevel + ' · ' + st.xp + ' XP · ' + st.streakDays + 'd';
    });

    // Actualizar íconos de candado en enlaces de unidades en tiempo real
    document.querySelectorAll('[data-nav-unit]').forEach(function (a) {
      var u = Number(a.getAttribute('data-nav-unit'));
      var baseLabel = a.getAttribute('data-nav-label') || a.textContent.replace(/\s*🔒\s*$/, '');
      var locked = u > st.unlockedLevel && !st.freeExploreMode;
      a.textContent = locked ? (baseLabel + ' 🔒') : baseLabel;
    });

    enforceUnitLock(st);
  }

  function enforceUnitLock(st) {
    var requiredUnit = Number(document.body.getAttribute('data-unit-lock') || 0);
    if (!requiredUnit || requiredUnit <= 1) return;
    var allowed = st.freeExploreMode || requiredUnit <= st.unlockedLevel;
    var lockBanner = document.getElementById('unit-lock-banner');
    var unitContent = document.getElementById('unit-protected-content');
    if (!lockBanner || !unitContent) return;

    if (allowed) {
      lockBanner.hidden = true;
      unitContent.classList.remove('locked-content-hidden');
      unitContent.removeAttribute('aria-hidden');
    } else {
      lockBanner.hidden = false;
      unitContent.classList.add('locked-content-hidden');
      unitContent.setAttribute('aria-hidden', 'true');
    }
  }

  function buildHeader() {
    var pageId = currentPageId();
    var st = global.FundamentaState.get();

    var skip = document.createElement('a');
    skip.href = '#main-content';
    skip.className = 'skip-link';
    skip.textContent = 'Saltar al contenido principal';
    document.body.insertBefore(skip, document.body.firstChild);

    var header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML =
      '<div class="container nav-inner">' +
        '<a class="brand-link" href="index.html">' +
          '<span class="brand-mark">' + BRAND_SVG + '</span>' +
          '<span>Fundamenta</span>' +
        '</a>' +
        '<nav aria-label="Navegación principal">' +
          '<ul class="nav-links">' +
            NAV_ITEMS.map(function (item) {
              var active = item.id === pageId ? ' aria-current="page"' : '';
              var lockIcon = (item.unit && item.unit > st.unlockedLevel && !st.freeExploreMode) ? ' 🔒' : '';
              var unitAttrs = item.unit ? ' data-nav-unit="' + item.unit + '" data-nav-label="' + item.label + '"' : '';
              var dot = item.isLive ? '<span class="live-dot" aria-hidden="true"></span>' : '';
              return '<li><a href="' + item.href + '"' + active + unitAttrs + ' title="' + (item.title || item.label) + '">' + dot + item.label + lockIcon + '</a></li>';
            }).join('') +
            '<li class="nav-dropdown-wrap" id="academy-dd-wrap">' +
              '<button type="button" class="nav-dropdown-btn" id="academy-dd-btn" aria-expanded="false" aria-controls="academy-dd-menu">Academia ▾</button>' +
              '<ul class="nav-dropdown-menu" id="academy-dd-menu" style="min-width:255px">' +
                ACADEMY_MORE.map(function (sub) {
                  var active = sub.id === pageId ? ' aria-current="page"' : '';
                  var lockIcon = (sub.unit && sub.unit > st.unlockedLevel && !st.freeExploreMode) ? ' 🔒' : '';
                  var unitAttrs = sub.unit ? ' data-nav-unit="' + sub.unit + '" data-nav-label="' + sub.label + '"' : '';
                  return '<li><a href="' + sub.href + '"' + active + unitAttrs + '>' + sub.label + lockIcon + '</a></li>';
                }).join('') +
              '</ul>' +
            '</li>' +
          '</ul>' +
        '</nav>' +
        '<div class="nav-controls">' +
          '<button type="button" class="ctrl-btn hide-sm" data-action="open-cmdk" title="Buscar cualquier acción EE. UU. o BMV (Ctrl+K)">🔍 Ctrl+K</button>' +
          '<span class="xp-pill" data-bind="xp-pill" title="Nivel desbloqueado, experiencia y racha">N' + st.unlockedLevel + ' · ' + st.xp + ' XP</span>' +
          '<button type="button" class="ctrl-btn hide-sm" data-action="toggle-auditor" aria-pressed="' + (st.auditorMode ? 'true' : 'false') + '" title="Resalta marcas ✔ ✖ ⚠ † * sobre cifras y textos">Modo auditor</button>' +
          '<button type="button" class="ctrl-btn hide-sm" data-action="toggle-free" aria-pressed="' + (st.freeExploreMode ? 'true' : 'false') + '" title="Modo exploración libre / profesor para revisar niveles sin romper tu avance normal">Modo profesor</button>' +
          '<button type="button" class="ctrl-btn hide-sm" data-action="toggle-theme" aria-pressed="' + (st.theme === 'dark' ? 'true' : 'false') + '" title="Cambiar tema claro/oscuro">Oscuro</button>' +
          '<button type="button" class="menu-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer">Menú ☰</button>' +
        '</div>' +
      '</div>' +
      '<div class="mobile-drawer" id="mobile-drawer">' +
        '<ul>' +
          NAV_ITEMS.concat(ACADEMY_MORE).map(function (item) {
            var active = item.id === pageId ? ' aria-current="page"' : '';
            var lockIcon = (item.unit && item.unit > st.unlockedLevel && !st.freeExploreMode) ? ' 🔒' : '';
            var unitAttrs = item.unit ? ' data-nav-unit="' + item.unit + '" data-nav-label="' + item.label + '"' : '';
            var dot = item.isLive ? '<span class="live-dot" aria-hidden="true"></span>' : '';
            return '<li><a href="' + item.href + '"' + active + unitAttrs + '>' + dot + item.label + lockIcon + '</a></li>';
          }).join('') +
        '</ul>' +
        '<div class="mobile-controls">' +
          '<span class="xp-pill" data-bind="xp-pill">N' + st.unlockedLevel + ' · ' + st.xp + ' XP</span>' +
          '<button type="button" class="ctrl-btn" data-action="open-cmdk">🔍 Buscar acción</button>' +
          '<button type="button" class="ctrl-btn" data-action="toggle-auditor" aria-pressed="' + (st.auditorMode ? 'true' : 'false') + '">Modo auditor</button>' +
          '<button type="button" class="ctrl-btn" data-action="toggle-free" aria-pressed="' + (st.freeExploreMode ? 'true' : 'false') + '">Modo profesor</button>' +
          '<button type="button" class="ctrl-btn" data-action="toggle-theme" aria-pressed="' + (st.theme === 'dark' ? 'true' : 'false') + '">Oscuro</button>' +
        '</div>' +
      '</div>';

    var mount = document.getElementById('site-header-mount');
    if (mount) mount.replaceWith(header);
    else document.body.insertBefore(header, skip.nextSibling);

    var menuBtn = header.querySelector('#mobile-menu-btn');
    var drawer = header.querySelector('#mobile-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', function () {
        var open = drawer.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    var ddWrap = header.querySelector('#academy-dd-wrap');
    var ddBtn = header.querySelector('#academy-dd-btn');
    if (ddWrap && ddBtn) {
      ddBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var open = ddWrap.classList.toggle('open');
        ddBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function (ev) {
        if (!ddWrap.contains(ev.target)) {
          ddWrap.classList.remove('open');
          ddBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function buildAuditorBar() {
    var bar = document.createElement('aside');
    bar.className = 'auditor-bar';
    bar.setAttribute('aria-label', 'Leyenda del Modo Auditor');
    bar.innerHTML =
      '<strong>Modo Auditor activo:</strong>' +
      '<span><strong style="color:#38D390">✔</strong> Verificado</span>' +
      '<span><strong style="color:#F87171">✖</strong> Discrepancia</span>' +
      '<span><strong style="color:#F5B546">⚠</strong> No verificado</span>' +
      '<span><strong style="color:#68A4FF">†</strong> Cálculo propio</span>' +
      '<span><strong style="color:#E5C185">*</strong> Matiz</span>';
    document.body.appendChild(bar);

    var profBar = document.createElement('aside');
    profBar.className = 'prof-bar';
    profBar.setAttribute('aria-label', 'Indicador de Modo Profesor');
    profBar.innerHTML =
      '<strong>Profesor ON</strong>' +
      '<span>· Unidades abiertas y claves marcadas</span>' +
      '<button type="button" data-action="disable-free">Desactivar</button>';
    document.body.appendChild(profBar);

    var modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'prof-auth-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'prof-auth-title');
    modal.innerHTML =
      '<div class="modal-panel" style="max-width:440px">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">' +
          '<div>' +
            '<span class="eyebrow" style="margin-bottom:4px">Acceso docente</span>' +
            '<h3 id="prof-auth-title" style="margin:0">Activar Modo Profesor</h3>' +
          '</div>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="prof-auth-close" aria-label="Cerrar">✕</button>' +
        '</div>' +
        '<p style="font-size:0.88rem;margin:10px 0 14px">Ingresa la contraseña de profesor para desbloquear todas las unidades y marcar las respuestas correctas de los ejercicios.</p>' +
        '<form id="prof-auth-form" style="display:grid;gap:10px">' +
          '<div>' +
            '<label class="field-label" for="prof-auth-input">Contraseña</label>' +
            '<input id="prof-auth-input" class="input" type="password" autocomplete="off" required placeholder="Ingresa la contraseña">' +
          '</div>' +
          '<div id="prof-auth-err" style="color:var(--sig-red);font-size:0.84rem;font-weight:700" aria-live="polite" hidden>Contraseña incorrecta. Verifica mayúsculas y sin espacios.</div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="prof-auth-cancel">Cancelar</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">Activar Modo Profesor</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);

    var cmdk = document.createElement('div');
    cmdk.className = 'modal-backdrop';
    cmdk.id = 'cmdk-modal';
    cmdk.setAttribute('role', 'dialog');
    cmdk.setAttribute('aria-modal', 'true');
    cmdk.setAttribute('aria-labelledby', 'cmdk-title');
    cmdk.innerHTML =
      '<div class="modal-panel" style="max-width:520px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">' +
          '<h3 id="cmdk-title" style="margin:0">Buscar acción en el Terminal (EE. UU. + BMV)</h3>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="cmdk-close" aria-label="Cerrar">✕</button>' +
        '</div>' +
        '<form id="cmdk-form" style="display:flex;gap:8px">' +
          '<input id="cmdk-input" class="input" type="search" autocomplete="off" required placeholder="Ej. AAPL, NVDA, MU, PANW, WALMEX.MX, AMXB.MX...">' +
          '<button type="submit" class="btn btn-primary btn-sm">Ir</button>' +
        '</form>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;font-size:0.78rem">' +
          ['AAPL','NVDA','MU','PANW','WALMEX.MX','AMXB.MX','GMEXICOB.MX','GFNORTEO.MX'].map(function (t) {
            return '<a class="btn btn-ghost btn-sm" style="padding:4px 8px;font-family:var(--font-mono)" href="analizar.html?ticker=' + t + '">' + t + '</a>';
          }).join('') +
        '</div>' +
      '</div>';
    document.body.appendChild(cmdk);
  }

  function buildFooter() {
    var footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div>' +
            '<div class="brand-link" style="margin-bottom:8px">' + BRAND_SVG + '<span>Fundamenta · Academia de Análisis Fundamental</span></div>' +
            '<p style="font-size:0.86rem;max-width:46ch">Los números cuentan una historia. Aprende a leerla con rigor contable, semáforos objetivos y criterio propio.</p>' +
          '</div>' +
          '<div>' +
            '<h4>Ruta de estudio</h4>' +
            '<ul style="list-style:none;padding:0;margin:0;display:grid;gap:4px">' +
              '<li><a href="unidad-1.html">Nivel 1 · Entender el negocio</a></li>' +
              '<li><a href="unidad-2.html">Nivel 2 · Radiografía de resultados</a></li>' +
              '<li><a href="unidad-3.html">Nivel 3 · Tablero y semáforos</a></li>' +
              '<li><a href="unidad-4.html">Nivel 4 · Valuación, ciclos y juicio</a></li>' +
              '<li><a href="examen-final.html">Examen Final y Certificado</a></li>' +
            '</ul>' +
          '</div>' +
          '<div>' +
            '<h4>Herramientas y fuentes</h4>' +
            '<ul style="list-style:none;padding:0;margin:0;display:grid;gap:4px">' +
              '<li><a href="radiografia.html">Radiografía interactiva</a></li>' +
              '<li><a href="laboratorio.html">Laboratorio de 6 casos fechados</a></li>' +
              '<li><a href="atlas.html">Atlas de empresas</a></li>' +
              '<li><a href="noticias.html">Noticias financieras + ejercicios</a></li>' +
              '<li><a href="videos.html">Videoteca curada</a> · <a href="glosario.html">Glosario EDGAR</a></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="footer-disclaimer">' +
          '<strong>Aviso importante (no es asesoría financiera ni fiscal):</strong> Fundamenta es material estrictamente educativo. Ningún caso, tabla, métrica ni escenario constituye recomendación de compra, venta o precio objetivo. ' +
          'Todas las cifras de mercado son <strong>fotos con fecha (actualizadas al 23-nov-2026 en casos principales)</strong> y <strong>no se actualizan solas</strong>. ' +
          'Registro de marcas: <strong>†</strong> cálculo propio · <strong>*</strong> matiz · <strong>✔</strong> verificado · <strong>✖</strong> discrepancia · <strong>⚠</strong> no verificado.' +
        '</div>' +
      '</div>';

    var mount = document.getElementById('site-footer-mount');
    if (mount) mount.replaceWith(footer);
    else document.body.appendChild(footer);
  }

  function wireGlobalControls() {
    var lastProfTrigger = null;

    function openProfModal(trigger) {
      lastProfTrigger = trigger || document.activeElement;
      var modal = document.getElementById('prof-auth-modal');
      var inp = document.getElementById('prof-auth-input');
      var err = document.getElementById('prof-auth-err');
      if (!modal || !inp) return;
      inp.value = '';
      if (err) err.hidden = true;
      modal.classList.add('open');
      inp.focus();
    }

    function closeProfModal() {
      var modal = document.getElementById('prof-auth-modal');
      if (modal) modal.classList.remove('open');
      if (lastProfTrigger && typeof lastProfTrigger.focus === 'function') lastProfTrigger.focus();
    }

    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      if (action === 'toggle-auditor') global.FundamentaState.toggleAuditorMode();
      else if (action === 'toggle-theme') global.FundamentaState.toggleTheme();
      else if (action === 'disable-free') global.FundamentaState.disableFreeExplore();
      else if (action === 'open-cmdk') {
        var cm = document.getElementById('cmdk-modal');
        var ci = document.getElementById('cmdk-input');
        if (cm) { cm.classList.add('open'); if (ci) { ci.value = ''; ci.focus(); } }
      }
      else if (action === 'toggle-free') {
        var st = global.FundamentaState.get();
        if (st.freeExploreMode) global.FundamentaState.disableFreeExplore();
        else openProfModal(btn);
      }
    });

    var form = document.getElementById('prof-auth-form');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var inp = document.getElementById('prof-auth-input');
        var err = document.getElementById('prof-auth-err');
        var ok = global.FundamentaState.enableFreeExplore(inp ? inp.value : '');
        if (ok) {
          closeProfModal();
        } else {
          if (err) err.hidden = false;
          if (inp) { inp.value = ''; inp.focus(); }
        }
      });
    }

    var closeBtn = document.getElementById('prof-auth-close');
    var cancelBtn = document.getElementById('prof-auth-cancel');
    var modal = document.getElementById('prof-auth-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeProfModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeProfModal);
    if (modal) modal.addEventListener('click', function (ev) { if (ev.target === modal) closeProfModal(); });
    var cmdkModal = document.getElementById('cmdk-modal');
    var cmdkClose = document.getElementById('cmdk-close');
    var cmdkForm = document.getElementById('cmdk-form');
    function closeCmdk() { if (cmdkModal) cmdkModal.classList.remove('open'); }
    if (cmdkClose) cmdkClose.addEventListener('click', closeCmdk);
    if (cmdkModal) cmdkModal.addEventListener('click', function (ev) { if (ev.target === cmdkModal) closeCmdk(); });
    if (cmdkForm) {
      cmdkForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = (document.getElementById('cmdk-input').value || '').trim().toUpperCase();
        if (v) global.location.href = 'analizar.html?ticker=' + encodeURIComponent(v);
      });
    }

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (cmdkModal) {
          cmdkModal.classList.add('open');
          var ci = document.getElementById('cmdk-input');
          if (ci) { ci.value = ''; ci.focus(); }
        }
      }
      if (ev.key === 'Escape') {
        if (modal && modal.classList.contains('open')) closeProfModal();
        if (cmdkModal && cmdkModal.classList.contains('open')) closeCmdk();
      }
    });
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    if (!('IntersectionObserver' in global)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  // Helper público para enriquecer marcas de auditoría en HTML
  function formatAuditMarks(text) {
    if (!text) return '';
    return String(text)
      .replace(/✔/g, '<span class="am am-ok" title="Verificado contra fuente primaria">✔</span>')
      .replace(/✖/g, '<span class="am am-err" title="Discrepancia documentada entre fuentes">✖</span>')
      .replace(/⚠/g, '<span class="am am-warn" title="No verificado o con conflicto entre fuentes">⚠</span>')
      .replace(/†/g, '<span class="am am-calc" title="Cálculo propio del proyecto">†</span>')
      .replace(/\*/g, '<span class="am am-nuance" title="Matiz importante: revisa la nota">*</span>');
  }

  function init() {
    buildHeader();
    buildAuditorBar();
    buildFooter();
    wireGlobalControls();
    applyThemeAndModes(global.FundamentaState.get());
    initReveal();
    global.addEventListener('fundamenta:statechange', function (ev) {
      applyThemeAndModes(ev.detail);
    });
  }

  global.FundamentaShell = {
    init: init,
    formatAuditMarks: formatAuditMarks
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
