/* ==========================================================================
   FUNDAMENTA 3.0 · Shell Institucional (80% Plataforma de Mercado · 20% Academia)
   - Opción A: Inicio · Terminal · FIBRAs · Mapa · Herramientas ▾ | Academia
   - Buscador Global Ctrl+K con atajos de plataforma + +10,450 emisoras en vivo
   - Sub-barra compacta de Academia (Niveles 1–4, Examen Final y Recursos ▾)
   ========================================================================== */
(function (global) {
  'use strict';

  var MARKET_LINKS = [
    { href: 'index.html', label: 'Inicio', id: 'inicio' },
    { href: 'analizar.html', label: 'Terminal', id: 'terminal' },
    { href: 'fibras.html', label: 'FIBRAs', id: 'fibras' },
    { href: 'mapa.html', label: 'Mapa', id: 'mapa' }
  ];

  var TOOLS_MENU = [
    { href: 'watchlist.html', label: 'Watchlist y Calendario', desc: 'Listas multi-mercado, reportes trimestrales y agenda Fed/Banxico', id: 'watchlist' },
    { href: 'smart-money.html', label: '13F — Smart Money', desc: 'Portafolios oficiales SEC EDGAR de los 10 grandes fondos', id: 'smartmoney' },
    { href: 'comparador.html', label: 'Comparador Multi-Empresa', desc: 'Hasta 5 acciones en paralelo, Base 100 y dispersión', id: 'comparador' },
    { href: 'index.html#calculadoras-inicio', label: 'Simulador Interés Compuesto', desc: 'Convención Investor.gov + histórico real de renta variable', id: 'calculadoras' }
  ];

  var TOOLS_IDS = { watchlist: true, smartmoney: true, comparador: true };

  var ACADEMY_PAGES = {
    academia: true, u1: true, u2: true, u3: true, u4: true,
    radiografia: true, laboratorio: true, atlas: true,
    noticias: true, videos: true, glosario: true, examen: true
  };

  var ACADEMY_PRIMARY = [
    { href: 'academia.html', label: 'Resumen', id: 'academia' },
    { href: 'unidad-1.html', label: 'Nivel 1', id: 'u1', unit: 1 },
    { href: 'unidad-2.html', label: 'Nivel 2', id: 'u2', unit: 2 },
    { href: 'unidad-3.html', label: 'Nivel 3', id: 'u3', unit: 3 },
    { href: 'unidad-4.html', label: 'Nivel 4', id: 'u4', unit: 4 },
    { href: 'examen-final.html', label: 'Examen Final', id: 'examen' }
  ];

  var ACADEMY_RESOURCES = [
    { href: 'radiografia.html', label: 'Radiografía Contable', desc: 'Inspección línea por línea de estados de resultados', id: 'radiografia' },
    { href: 'laboratorio.html', label: 'Casos Documentados', desc: '6 empresas auditadas con semáforos y matices', id: 'laboratorio' },
    { href: 'atlas.html', label: 'Atlas Sectorial', desc: 'Modelos de negocio y métricas por industria', id: 'atlas' },
    { href: 'noticias.html', label: 'Noticias y Ejercicios', desc: 'Separar ruido mediático de impacto fundamental', id: 'noticias' },
    { href: 'videos.html', label: 'Videoteca Curada', desc: 'Clases seleccionadas de valuación y contabilidad', id: 'videos' },
    { href: 'glosario.html', label: 'Glosario SEC EDGAR', desc: 'Diccionario bilingüe 10-K, 10-Q, GAAP, FCF, SBC', id: 'glosario' }
  ];

  var ACADEMY_RES_IDS = { radiografia: true, laboratorio: true, atlas: true, noticias: true, videos: true, glosario: true };

  var QUICK_PAGES = [
    { title: 'Terminal Financiero (50 Métricas + DCF)', sub: 'Estados financieros, PER histórico, S&P 500 y Rivales', href: 'analizar.html', tag: 'Mercado', kw: 'terminal analizar acciones dcf pe valuacion estados' },
    { title: 'Fibrómetro México (23 FIBRAs y FIBRAs E)', sub: 'NAV, Desc./Premio, ISR 30%, YTD vs Benchmarks y Meta Pasiva', href: 'fibras.html', tag: 'México', kw: 'fibras fibra e fcfe funo nav cetes rentas pasivas isr' },
    { title: 'Mapa de Calor Completo', sub: 'S&P 500 (503), Nasdaq 100 (101), BMV (107) y 25 índices', href: 'mapa.html', tag: 'Mercado', kw: 'mapa heatmap calor sectores sp500 nasdaq bmv' },
    { title: '13F — Smart Money (Top 10 Fondos)', sub: 'Berkshire, Pershing Square, Scion, Duquesne y más (SEC)', href: 'smart-money.html', tag: '13F SEC', kw: '13f smart money buffett ackman burry fondos sec' },
    { title: 'Watchlist y Calendario de Resultados', sub: 'Listas multi-mercado y agenda Fed / Banxico', href: 'watchlist.html', tag: 'Seguimiento', kw: 'watchlist listas calendario resultados earnings fed banxico' },
    { title: 'Comparador Multi-Empresa', sub: 'Hasta 5 emisoras lado a lado, Base 100 y dispersión', href: 'comparador.html', tag: 'Herramienta', kw: 'comparador comparar rivales base 100 dispersion' },
    { title: 'Simulador de Interés Compuesto', sub: 'Convención Investor.gov + renta variable histórica', href: 'index.html#calculadoras-inicio', tag: 'Simulador', kw: 'calculadora interes compuesto simulador investor' },
    { title: 'Academia de Análisis Fundamental', sub: '4 niveles progresivos, laboratorios y certificación', href: 'academia.html', tag: 'Academia', kw: 'academia curso niveles examen certificado glosario' }
  ];

  var ICON_SEARCH = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_SUN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
  var ICON_MOON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  var ICON_MENU = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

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
      b.innerHTML = st.theme === 'dark' ? (ICON_SUN + '<span>Claro</span>') : (ICON_MOON + '<span>Oscuro</span>');
    });
    document.querySelectorAll('[data-bind="xp-pill"]').forEach(function (el) {
      el.textContent = 'Nivel ' + st.unlockedLevel + ' · ' + st.xp + ' XP';
    });

    var lockSvg = ' <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="margin-left:3px;opacity:0.75;flex-shrink:0" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    document.querySelectorAll('[data-nav-unit]').forEach(function (a) {
      var u = Number(a.getAttribute('data-nav-unit'));
      var baseLabel = a.getAttribute('data-nav-label') || a.textContent.trim();
      var locked = u > st.unlockedLevel && !st.freeExploreMode;
      a.innerHTML = locked ? (baseLabel + lockSvg) : baseLabel;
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
    var inTools = Boolean(TOOLS_IDS[pageId]);
    var inAcadRes = Boolean(ACADEMY_RES_IDS[pageId]);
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
            MARKET_LINKS.map(function (item) {
              var active = item.id === pageId ? ' aria-current="page"' : '';
              return '<li><a href="' + item.href + '"' + active + '>' + item.label + '</a></li>';
            }).join('') +
            '<li class="nav-dd" data-nav-dd="tools">' +
              '<button type="button" class="nav-dd-btn' + (inTools ? ' active' : '') + '" aria-expanded="false" aria-haspopup="true">Herramientas ▾</button>' +
              '<div class="nav-dd-menu" role="menu">' +
                TOOLS_MENU.map(function (t) {
                  var active = t.id === pageId ? ' aria-current="page"' : '';
                  return '<a class="nav-dd-item" role="menuitem" href="' + t.href + '"' + active + '><strong>' + t.label + '</strong><span>' + t.desc + '</span></a>';
                }).join('') +
              '</div>' +
            '</li>' +
            '<li aria-hidden="true"><div class="nav-divider"></div></li>' +
            '<li><a class="nav-acad-pill" href="academia.html"' + (inAcad ? ' aria-current="page"' : '') + '>Academia</a></li>' +
          '</ul>' +
        '</nav>' +
        '<div class="nav-controls">' +
          '<button type="button" class="cmdk-trigger-btn hide-sm" data-action="open-cmdk" title="Buscar acciones, FIBRAs o secciones (Ctrl+K)">' +
            '<span style="display:inline-flex;align-items:center;gap:6px">' + ICON_SEARCH + '<span>Buscar…</span></span><kbd>Ctrl+K</kbd>' +
          '</button>' +
          '<button type="button" class="ctrl-btn hide-sm" data-action="toggle-theme" aria-label="Cambiar tema" aria-pressed="' + (st.theme === 'dark' ? 'true' : 'false') + '">' + (st.theme === 'dark' ? (ICON_SUN + '<span>Claro</span>') : (ICON_MOON + '<span>Oscuro</span>')) + '</button>' +
          '<button type="button" class="menu-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Abrir menú">' + ICON_MENU + '</button>' +
        '</div>' +
      '</div>' +

      /* MENÚ MÓVIL AGRUPADO: 80% PLATAFORMA DE MERCADO / 20% ACADEMIA */
      '<div class="mobile-drawer" id="mobile-drawer">' +
        '<div class="mobile-drawer-lbl">Plataforma de Mercado</div>' +
        '<ul>' +
          MARKET_LINKS.map(function (item) {
            var active = item.id === pageId ? ' aria-current="page"' : '';
            return '<li><a href="' + item.href + '"' + active + '>' + item.label + '</a></li>';
          }).join('') +
          TOOLS_MENU.map(function (t) {
            var active = t.id === pageId ? ' aria-current="page"' : '';
            return '<li><a href="' + t.href + '"' + active + '>' + t.label.replace(' Multi-Empresa', '').replace('Simulador ', '') + '</a></li>';
          }).join('') +
        '</ul>' +
        '<div class="mobile-drawer-lbl">Academia de Inversión</div>' +
        '<ul>' +
          '<li><a href="academia.html"' + (pageId === 'academia' ? ' aria-current="page"' : '') + '>Hub Academia</a></li>' +
          '<li><a href="unidad-1.html"' + (pageId === 'u1' ? ' aria-current="page"' : '') + '>Niveles 1–4</a></li>' +
          '<li><a href="examen-final.html"' + (pageId === 'examen' ? ' aria-current="page"' : '') + '>Examen Final</a></li>' +
          '<li><a href="glosario.html"' + (pageId === 'glosario' ? ' aria-current="page"' : '') + '>Glosario y Casos</a></li>' +
        '</ul>' +
        '<div class="mobile-controls">' +
          '<button type="button" class="ctrl-btn" data-action="open-cmdk">' + ICON_SEARCH + '<span>Buscar (+10,450)</span></button>' +
          '<button type="button" class="ctrl-btn" data-action="toggle-theme" aria-label="Cambiar tema" aria-pressed="' + (st.theme === 'dark' ? 'true' : 'false') + '">' + (st.theme === 'dark' ? (ICON_SUN + '<span>Claro</span>') : (ICON_MOON + '<span>Oscuro</span>')) + '</button>' +
          (inAcad ? (
            '<button type="button" class="ctrl-btn" data-action="toggle-auditor" aria-pressed="' + (st.auditorMode ? 'true' : 'false') + '">Modo auditor</button>' +
            '<button type="button" class="ctrl-btn" data-action="toggle-free" aria-pressed="' + (st.freeExploreMode ? 'true' : 'false') + '">Modo profesor</button>'
          ) : '') +
        '</div>' +
      '</div>' +

      /* SUB-BARRA COMPACTA DE ACADEMIA (SIN DESBORDE HORIZONTAL) */
      (inAcad ? (
        '<div class="academy-subbar">' +
          '<div class="container academy-subbar-inner">' +
            '<nav aria-label="Navegación de Academia" class="academy-subnav-wrap">' +
              '<ul class="academy-subnav-list">' +
                ACADEMY_PRIMARY.map(function (sub) {
                  var active = sub.id === pageId ? ' aria-current="page"' : '';
                  var lockSvg = ' <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="margin-left:3px;opacity:0.75;flex-shrink:0" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
                  var lockIcon = (sub.unit && sub.unit > st.unlockedLevel && !st.freeExploreMode) ? lockSvg : '';
                  var unitAttrs = sub.unit ? ' data-nav-unit="' + sub.unit + '" data-nav-label="' + sub.label + '"' : '';
                  return '<li><a href="' + sub.href + '"' + active + unitAttrs + '>' + sub.label + lockIcon + '</a></li>';
                }).join('') +
              '</ul>' +
              '<div class="nav-dd" data-nav-dd="acad-res">' +
                '<button type="button" class="nav-dd-btn' + (inAcadRes ? ' active' : '') + '" aria-expanded="false" aria-haspopup="true">Recursos ▾</button>' +
                '<div class="nav-dd-menu" role="menu">' +
                  ACADEMY_RESOURCES.map(function (res) {
                    var active = res.id === pageId ? ' aria-current="page"' : '';
                    return '<a class="nav-dd-item" role="menuitem" href="' + res.href + '"' + active + '><strong>' + res.label + '</strong><span>' + res.desc + '</span></a>';
                  }).join('') +
                '</div>' +
              '</div>' +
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

    // Dropdowns accesibles (clic + cerrar al clic fuera / Escape)
    var closeAllDropdowns = function () {
      header.querySelectorAll('.nav-dd.open').forEach(function (dd) {
        dd.classList.remove('open');
        var b = dd.querySelector('.nav-dd-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    };
    header.querySelectorAll('.nav-dd').forEach(function (dd) {
      var btn = dd.querySelector('.nav-dd-btn');
      if (!btn) return;
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var wasOpen = dd.classList.contains('open');
        closeAllDropdowns();
        if (!wasOpen) {
          dd.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest('.nav-dd')) closeAllDropdowns();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeAllDropdowns();
    });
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

    /* BUSCADOR GLOBAL CTRL+K: ATAJOS DE PLATAFORMA + +10,450 EMISORAS EN VIVO */
    var cmdk = document.createElement('div');
    cmdk.className = 'modal-backdrop';
    cmdk.id = 'cmdk-modal';
    cmdk.setAttribute('role', 'dialog');
    cmdk.setAttribute('aria-modal', 'true');
    cmdk.setAttribute('aria-labelledby', 'cmdk-title');
    cmdk.innerHTML =
      '<div class="modal-panel cmdk-panel">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">' +
          '<h3 id="cmdk-title" style="margin:0;font-size:1.02rem">Comando Rápido · Acciones (+10,450), FIBRAs y Módulos</h3>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="cmdk-close" aria-label="Cerrar">✕</button>' +
        '</div>' +
        '<form id="cmdk-form" style="display:flex;gap:8px">' +
          '<input id="cmdk-input" class="input" type="search" autocomplete="off" placeholder="Escribe ticker o módulo (ej. AAPL, FCFE18.MX, fibras, 13f, mapa)...">' +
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
            '<p style="font-size:0.85rem;max-width:44ch;margin:0">Plataforma profesional de análisis fundamental (EE. UU., BMV México, 23 FIBRAs y FIBRAs E, portafolios SEC 13F) y Academia financiera estructurada.</p>' +
          '</div>' +
          '<div>' +
            '<h4>Plataforma de Mercado</h4>' +
            '<ul class="footer-links">' +
              '<li><a href="analizar.html">Terminal Financiero (+10,450 acciones · 50 métricas · DCF)</a></li>' +
              '<li><a href="fibras.html">Fibrómetro México (23 FIBRAs y FIBRAs E · NAV · ISR 30%)</a></li>' +
              '<li><a href="mapa.html">Mapa de Mercado (S&amp;P 500, Nasdaq 100, BMV, Mundo)</a></li>' +
              '<li><a href="smart-money.html">13F — Smart Money (Top 10 Fondos SEC EDGAR)</a></li>' +
              '<li><a href="watchlist.html">Watchlist y Calendario</a> · <a href="comparador.html">Comparador</a></li>' +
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
          'Información de mercado, métricas financieras y cálculos fiscales provistos con fines estrictamente analíticos y educativos. Fundamenta no ofrece asesoría financiera personalizada ni recomendaciones de compra o venta.' +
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

    function filterQuickPages(q) {
      var low = String(q || '').trim().toLowerCase();
      if (!low) return QUICK_PAGES.slice(0, 4);
      return QUICK_PAGES.filter(function (p) {
        return (p.title + ' ' + p.sub + ' ' + p.kw).toLowerCase().indexOf(low) >= 0;
      }).slice(0, 4);
    }

    function renderCmdkList(q, items) {
      if (!cmdkResults) return;
      var pages = filterQuickPages(q);
      var html = '';
      if (pages.length) {
        html += '<div class="cmdk-section-lbl">Módulos y Atajos</div>' + pages.map(function (p) {
          return '<a class="term-dd-item" href="' + p.href + '" style="text-decoration:none">' +
            '<div style="min-width:0"><strong style="font-size:0.84rem;color:var(--ink)">' + esc(p.title) + '</strong><div style="font-size:0.73rem;color:var(--ink-muted)">' + esc(p.sub) + '</div></div>' +
            '<span class="sig sig-neutral" style="font-size:0.66rem">' + esc(p.tag) + '</span>' +
          '</a>';
        }).join('');
      }
      if (items && items.length) {
        html += '<div class="cmdk-section-lbl">Emisoras en Vivo (+10,450)</div>' + items.slice(0, 10).map(function (it) {
          var cls = it.market === 'BMV México' ? 'sig-green' : 'sig-blue';
          return '<a class="term-dd-item" href="analizar.html?ticker=' + encodeURIComponent(it.symbol) + '" style="text-decoration:none">' +
            '<div style="min-width:0;display:flex;gap:10px;align-items:center">' +
              '<span class="term-dd-sym">' + esc(it.symbol) + '</span>' +
              '<span class="term-dd-name">' + esc(it.name) + '</span>' +
            '</div>' +
            '<span class="sig ' + cls + '" style="font-size:0.68rem">' + esc(it.market || it.exchange) + '</span>' +
          '</a>';
        }).join('');
      } else if (!pages.length) {
        html = '<div style="padding:12px;font-size:0.83rem;color:var(--ink-muted)">Sin coincidencias directas. Presiona Enter para consultar el ticker exacto en el Terminal.</div>';
      }
      cmdkResults.innerHTML = html;
    }

    function queryCmdk(q) {
      renderCmdkList(q, []);
      if (global.location.protocol === 'file:') return;
      global.fetch('/api/search?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (d) {
        renderCmdkList(q, d.results || []);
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
        renderCmdkList(v, []);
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
        var v = (cmdkInput && cmdkInput.value || '').trim();
        if (!v) return;
        var pageMatch = filterQuickPages(v);
        if (pageMatch.length && v.length >= 4 && !/^[A-Z0-9.\-^]{1,10}$/.test(v.toUpperCase())) {
          global.location.href = pageMatch[0].href;
          return;
        }
        global.location.href = 'analizar.html?ticker=' + encodeURIComponent(v.toUpperCase());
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
