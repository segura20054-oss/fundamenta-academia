/* ==========================================================================
   FUNDAMENTA 2.0 · Shell Institucional (50% Suite de Análisis / 50% Academia)
   - Barra global limpia de 6 secciones + Buscador Universal Ctrl+K en vivo
   - Sub-barra exclusiva para Academia (Niveles, Recursos, XP y Modo Profesor)
   ========================================================================== */
(function (global) {
  'use strict';

  var MAIN_NAV = [
    { href: 'index.html', label: 'Inicio', id: 'inicio' },
    { href: 'analizar.html', label: 'Terminal', id: 'terminal' },
    { href: 'mapa.html', label: 'Mapa', id: 'mapa' },
    { href: 'watchlist.html', label: 'Watchlist', id: 'watchlist' },
    { href: 'comparador.html', label: 'Comparador', id: 'comparador' },
    { href: 'smart-money.html', label: '13F Smart Money', id: 'smartmoney' },
    { href: 'fibras.html', label: 'FIBRAs', id: 'fibras' },
    { href: 'academia.html', label: 'Academia', id: 'academia', isAcademyRoot: true }
  ];

  var ACADEMY_PAGES = {
    academia: true, u1: true, u2: true, u3: true, u4: true,
    radiografia: true, laboratorio: true, atlas: true,
    noticias: true, videos: true, glosario: true, examen: true
  };

  var ACADEMY_SUBNAV = [
    { href: 'academia.html', label: 'Resumen', id: 'academia' },
    { href: 'unidad-1.html', label: 'Nivel 1', id: 'u1', unit: 1 },
    { href: 'unidad-2.html', label: 'Nivel 2', id: 'u2', unit: 2 },
    { href: 'unidad-3.html', label: 'Nivel 3', id: 'u3', unit: 3 },
    { href: 'unidad-4.html', label: 'Nivel 4', id: 'u4', unit: 4 },
    { href: 'radiografia.html', label: 'Radiografía', id: 'radiografia' },
    { href: 'laboratorio.html', label: 'Casos', id: 'laboratorio' },
    { href: 'atlas.html', label: 'Atlas', id: 'atlas' },
    { href: 'noticias.html', label: 'Noticias', id: 'noticias' },
    { href: 'videos.html', label: 'Videos', id: 'videos' },
    { href: 'glosario.html', label: 'Glosario', id: 'glosario' },
    { href: 'examen-final.html', label: 'Examen Final', id: 'examen' }
  ];

  var BRAND_SVG =
    '<svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">' +
    '<rect x="2" y="2" width="32" height="32" rx="8" fill="#0F172A" stroke="#3B82F6" stroke-width="1.5"/>' +
    '<path d="M9 24 L15 17 L20 20 L27 11" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="27" cy="11" r="2.5" fill="#10B981"/>' +
    '</svg>';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function currentPageId() {
    return document.body.getAttribute('data-page') || 'inicio';
  }

  function isAcademyContext() {
    return Boolean(ACADEMY_PAGES[currentPageId()]);
  }

  function applyThemeAndModes(st) {
    document.documentElement.setAttribute('data-theme', st.theme === 'dark' ? 'dark' : 'light');
    document.body.classList.toggle('auditor-mode', Boolean(st.auditorMode));
    document.body.classList.toggle('free-explore-mode', Boolean(st.freeExploreMode));

    document.querySelectorAll('[data-action="toggle-auditor"]').forEach(function (b) {
      b.setAttribute('aria-pressed', st.auditorMode ? 'true' : 'false');
    });
    document.querySelectorAll('[data-action="toggle-free"]').forEach(function (b) {
      b.setAttribute('aria-pressed', st.freeExploreMode ? 'true' : 'false');
      b.textContent = st.freeExploreMode ? 'Profesor: ON' : 'Modo profesor';
    });
    document.querySelectorAll('[data-action="toggle-theme"]').forEach(function (b) {
      b.setAttribute('aria-pressed', st.theme === 'dark' ? 'true' : 'false');
      b.textContent = st.theme === 'dark' ? '☀ Claro' : '☾ Oscuro';
    });
    document.querySelectorAll('[data-bind="xp-pill"]').forEach(function (el) {
      el.textContent = 'Nivel ' + st.unlockedLevel + ' · ' + st.xp + ' XP';
    });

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
    var inAcad = isAcademyContext();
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
            MAIN_NAV.map(function (item) {
              var isCurrent = item.id === pageId || (item.isAcademyRoot && inAcad);
              var active = isCurrent ? ' aria-current="page"' : '';
              return '<li><a href="' + item.href + '"' + active + '>' + item.label + '</a></li>';
            }).join('') +
          '</ul>' +
        '</nav>' +
        '<div class="nav-controls">' +
          '<button type="button" class="cmdk-trigger-btn hide-sm" data-action="open-cmdk" title="Buscar acciones o índices (Ctrl+K)">' +
            '<span>🔍 Buscar acción o índice…</span><kbd>Ctrl+K</kbd>' +
          '</button>' +
          '<button type="button" class="ctrl-btn hide-sm" data-action="toggle-theme" aria-pressed="' + (st.theme === 'dark' ? 'true' : 'false') + '">' + (st.theme === 'dark' ? '☀ Claro' : '☾ Oscuro') + '</button>' +
          '<button type="button" class="menu-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer">Menú ☰</button>' +
        '</div>' +
      '</div>' +

      /* MENÚ MÓVIL LIMPIO (SOLO LAS 6 SECCIONES PRINCIPALES, SIN SATURAR CON EL CURSO) */
      '<div class="mobile-drawer" id="mobile-drawer">' +
        '<ul>' +
          MAIN_NAV.map(function (item) {
            var isCurrent = item.id === pageId || (item.isAcademyRoot && inAcad);
            var active = isCurrent ? ' aria-current="page"' : '';
            return '<li><a href="' + item.href + '"' + active + '>' + item.label + '</a></li>';
          }).join('') +
        '</ul>' +
        '<div class="mobile-controls">' +
          '<button type="button" class="ctrl-btn" data-action="open-cmdk">🔍 Buscar acción (+10,450)</button>' +
          '<button type="button" class="ctrl-btn" data-action="toggle-theme" aria-pressed="' + (st.theme === 'dark' ? 'true' : 'false') + '">' + (st.theme === 'dark' ? '☀ Claro' : '☾ Oscuro') + '</button>' +
          (inAcad ? (
            '<button type="button" class="ctrl-btn" data-action="toggle-auditor" aria-pressed="' + (st.auditorMode ? 'true' : 'false') + '">Modo auditor</button>' +
            '<button type="button" class="ctrl-btn" data-action="toggle-free" aria-pressed="' + (st.freeExploreMode ? 'true' : 'false') + '">Modo profesor</button>'
          ) : '') +
        '</div>' +
      '</div>' +

      /* SUB-BARRA EXCLUSIVA CUANDO ESTÁS DENTRO DEL APARTADO ACADEMIA */
      (inAcad ? (
        '<div class="academy-subbar">' +
          '<div class="container academy-subbar-inner">' +
            '<nav aria-label="Navegación de Academia" class="academy-subnav-scroll">' +
              '<ul class="academy-subnav-list">' +
                ACADEMY_SUBNAV.map(function (sub) {
                  var active = sub.id === pageId ? ' aria-current="page"' : '';
                  var lockIcon = (sub.unit && sub.unit > st.unlockedLevel && !st.freeExploreMode) ? ' 🔒' : '';
                  var unitAttrs = sub.unit ? ' data-nav-unit="' + sub.unit + '" data-nav-label="' + sub.label + '"' : '';
                  return '<li><a href="' + sub.href + '"' + active + unitAttrs + '>' + sub.label + lockIcon + '</a></li>';
                }).join('') +
              '</ul>' +
            '</nav>' +
            '<div class="academy-subbar-ctrls hide-sm">' +
              '<span class="xp-pill" data-bind="xp-pill">Nivel ' + st.unlockedLevel + ' · ' + st.xp + ' XP</span>' +
              '<button type="button" class="ctrl-btn" data-action="toggle-auditor" aria-pressed="' + (st.auditorMode ? 'true' : 'false') + '">Modo auditor</button>' +
              '<button type="button" class="ctrl-btn" data-action="toggle-free" aria-pressed="' + (st.freeExploreMode ? 'true' : 'false') + '">Modo profesor</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      ) : '');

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
  }

  function buildModalsAndBars() {
    var bar = document.createElement('aside');
    bar.className = 'auditor-bar';
    bar.setAttribute('aria-label', 'Leyenda del Modo Auditor');
    bar.innerHTML =
      '<strong>Modo Auditor:</strong>' +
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
        '<p style="font-size:0.88rem;margin:10px 0 14px">Ingresa la contraseña docente para desbloquear todos los niveles de la Academia y visualizar claves de ejercicios.</p>' +
        '<form id="prof-auth-form" style="display:grid;gap:10px">' +
          '<div>' +
            '<label class="field-label" for="prof-auth-input">Contraseña</label>' +
            '<input id="prof-auth-input" class="input" type="password" autocomplete="off" required placeholder="Ingresa la contraseña">' +
          '</div>' +
          '<div id="prof-auth-err" style="color:var(--sig-red);font-size:0.84rem;font-weight:700" aria-live="polite" hidden>Contraseña incorrecta. Verifica mayúsculas y sin espacios.</div>' +
          '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="prof-auth-cancel">Cancelar</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">Activar</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);

    /* BUSCADOR GLOBAL CTRL+K CON AUTOCOMPLETE EN VIVO (+10,450 EMISORAS) */
    var cmdk = document.createElement('div');
    cmdk.className = 'modal-backdrop';
    cmdk.id = 'cmdk-modal';
    cmdk.setAttribute('role', 'dialog');
    cmdk.setAttribute('aria-modal', 'true');
    cmdk.setAttribute('aria-labelledby', 'cmdk-title');
    cmdk.innerHTML =
      '<div class="modal-panel cmdk-panel">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">' +
          '<h3 id="cmdk-title" style="margin:0;font-size:1.05rem">Buscar acción o índice (+10,450 EE. UU., BMV y Mundo)</h3>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="cmdk-close" aria-label="Cerrar">✕</button>' +
        '</div>' +
        '<form id="cmdk-form" style="display:flex;gap:8px">' +
          '<input id="cmdk-input" class="input" type="search" autocomplete="off" placeholder="Escribe ticker o nombre (ej. AAPL, COST, FUNO11.MX, ALSEA.MX, ^MXX)...">' +
          '<button type="submit" class="btn btn-primary btn-sm">Abrir</button>' +
        '</form>' +
        '<div id="cmdk-results" class="cmdk-results"></div>' +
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
            '<div class="brand-link" style="margin-bottom:8px">' + BRAND_SVG + '<span>Fundamenta</span></div>' +
            '<p style="font-size:0.85rem;max-width:44ch;margin:0">Plataforma de análisis fundamental de renta variable (EE. UU., BMV México e índices internacionales) y formación financiera estructurada.</p>' +
          '</div>' +
          '<div>' +
            '<h4>Suite de Análisis</h4>' +
            '<ul class="footer-links">' +
              '<li><a href="analizar.html">Terminal Financiero (+10,450 acciones)</a></li>' +
              '<li><a href="mapa.html">Mapa de Mercado (S&amp;P 500, Nasdaq 100, BMV, Mundo)</a></li>' +
              '<li><a href="watchlist.html">Watchlist y Calendario de Resultados</a></li>' +
              '<li><a href="comparador.html">Comparador Multi-Empresa</a></li>' +
              '<li><a href="smart-money.html">13F — Smart Money (Top 10 Fondos)</a></li>' +
            '</ul>' +
          '</div>' +
          '<div>' +
            '<h4>Academia de Inversión</h4>' +
            '<ul class="footer-links">' +
              '<li><a href="academia.html">Hub de la Academia (4 Niveles)</a></li>' +
              '<li><a href="radiografia.html">Radiografía Contable</a> · <a href="laboratorio.html">Casos</a></li>' +
              '<li><a href="atlas.html">Atlas Sectorial</a> · <a href="glosario.html">Glosario SEC</a></li>' +
              '<li><a href="examen-final.html">Examen Final y Certificación</a></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="footer-disclaimer">' +
          'Información de mercado y estados financieros provista con fines estrictamente analíticos e informativos. Fundamenta no ofrece asesoría personalizada ni recomendaciones de compra o venta.' +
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

    var cmdkModal = document.getElementById('cmdk-modal');
    var cmdkInput = document.getElementById('cmdk-input');
    var cmdkResults = document.getElementById('cmdk-results');
    var cmdkTimer = null;

    function renderCmdkList(items) {
      if (!cmdkResults) return;
      if (!items || !items.length) {
        cmdkResults.innerHTML = '<div style="padding:12px;font-size:0.83rem;color:var(--ink-muted)">Sin coincidencias directas. Presiona Enter para consultar el ticker exacto en el Terminal.</div>';
        return;
      }
      cmdkResults.innerHTML = items.slice(0, 12).map(function (it) {
        var cls = it.market === 'BMV México' ? 'sig-green' : 'sig-blue';
        return '<a class="term-dd-item" href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '" style="text-decoration:none">' +
          '<div style="min-width:0;display:flex;gap:10px;align-items:center">' +
            '<span class="term-dd-sym">' + esc(it.symbol) + '</span>' +
            '<span class="term-dd-name">' + esc(it.name) + '</span>' +
          '</div>' +
          '<span class="sig ' + cls + '" style="font-size:0.68rem">' + esc(it.market || it.exchange) + '</span>' +
        '</a>';
      }).join('');
    }

    function queryCmdk(q) {
      if (global.location.protocol === 'file:') return;
      global.fetch('/api/search?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (d) {
        renderCmdkList(d.results || []);
      }).catch(function () {});
    }

    function openCmdk() {
      if (!cmdkModal) return;
      cmdkModal.classList.add('open');
      if (cmdkInput) {
        cmdkInput.value = '';
        cmdkInput.focus();
      }
      queryCmdk('');
    }

    function closeCmdk() { if (cmdkModal) cmdkModal.classList.remove('open'); }

    if (cmdkInput) {
      cmdkInput.addEventListener('input', function () {
        clearTimeout(cmdkTimer);
        var v = cmdkInput.value.trim();
        cmdkTimer = setTimeout(function () { queryCmdk(v); }, 160);
      });
    }

    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      if (action === 'toggle-auditor') global.FundamentaState.toggleAuditorMode();
      else if (action === 'toggle-theme') global.FundamentaState.toggleTheme();
      else if (action === 'disable-free') global.FundamentaState.disableFreeExplore();
      else if (action === 'open-cmdk') openCmdk();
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
        if (ok) closeProfModal();
        else {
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

    var cmdkClose = document.getElementById('cmdk-close');
    var cmdkForm = document.getElementById('cmdk-form');
    if (cmdkClose) cmdkClose.addEventListener('click', closeCmdk);
    if (cmdkModal) cmdkModal.addEventListener('click', function (ev) { if (ev.target === cmdkModal) closeCmdk(); });
    if (cmdkForm) {
      cmdkForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = (cmdkInput && cmdkInput.value || '').trim().toUpperCase();
        if (v) global.location.href = 'analizar.html?ticker=' + encodeURIComponent(v);
      });
    }

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        openCmdk();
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

  function formatAuditMarks(text) {
    if (!text) return '';
    return String(text)
      .replace(/✔/g, '<span class="am am-ok" title="Verificado contra fuente primaria">✔</span>')
      .replace(/✖/g, '<span class="am am-err" title="Discrepancia documentada entre fuentes">✖</span>')
      .replace(/⚠/g, '<span class="am am-warn" title="No verificado o con conflicto entre fuentes">⚠</span>')
      .replace(/†/g, '<span class="am am-calc" title="Cálculo propio">†</span>')
      .replace(/\*/g, '<span class="am am-nuance" title="Matiz contable">*</span>');
  }

  function init() {
    buildHeader();
    buildModalsAndBars();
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
