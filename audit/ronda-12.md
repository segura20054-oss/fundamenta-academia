# Auditoría Adversarial — Ronda 12 (Rediseño Institucional 50/50 y Universos Completos)

- **Fecha:** 2026-12-15
- **Entorno:** `http://127.0.0.1:8888` (`1440×900` escritorio y `360×780` móvil)
- **Alcance:** Portada 50/50 (`index.html`), Hub de Academia (`academia.html`), Terminal con Directorio `+10,450` y soporte a índices (`analizar.html`), Mapa completo (`503` S&P 500, `101` Nasdaq 100, `30` Dow 30, `107` BMV, `25` Índices País, `61` Líderes Mundo), Watchlist (`watchlist.html`), Comparador (`comparador.html`) y `unidad-1.html`.

## Calificaciones iniciales (Ronda 12)
| Auditor | Calificación | Estado |
|---|---|---|
| Auditor Financiero | **7 / 10** | Hallazgos abiertos (requiere corrección) |
| Auditor de Diseño | **6 / 10** | Hallazgos abiertos (requiere corrección) |
| Auditor de UX y Accesibilidad | **5 / 10** | Hallazgos críticos abiertos |
| Estudiante Hostil | **6 / 10** | Hallazgos abiertos |

## Hallazgos detectados en Ronda 12
1. **[CRÍTICO — UX / Financiero / Hostil]** `index.html`: al rediseñar la portada se omitieron `<script src="js/charts.js">` y `<script src="data/stock-history.js">`, produciendo `Uncaught TypeError: Cannot read properties of undefined (reading 'note')` en `js/investment-calc.js:422` que abortaba el script en línea de portada (bloqueando la cinta de índices globales, las 4 tarjetas de niveles en `#home-levels-preview`, el buscador hero con autocomplete y la pestaña 2 de renta variable histórica).
2. **[ALTO — Diseño / UX]** `design-system.css`: contraste de botones `.btn-secondary`, `.cmdk-trigger-btn` y `.ctrl-btn` al alternar entre modo claro y oscuro en `watchlist.html` y `comparador.html` sin `color-scheme` ni reglas explícitas para `[data-theme="dark"]`.
3. **[MEDIO — Financiero]** `netlify/functions/lib/universes.mjs`: `^IPSA` (Chile) devolvió `undefined` en Yahoo Finance, dejando `24` de `25` índices país visibles en `mapa.html`.
4. **[MEDIO — Diseño / UX / Hostil]** `mapa.html` / `design-system.css`: `.btn { display: inline-flex; }` sobreescribía el atributo HTML `hidden` en `#hm-zoom-reset`, manteniendo visible el botón `← Volver…` sin zoom activo y con texto residual al cambiar de pestaña.
5. **[MEDIO — Financiero]** `watchlist.html` / `watchlist.js`: tickers inválidos o sin cotización guardados en `localStorage` aparecían en el contador del selector `(7)` pero se omitían en la tabla (`5` filas) sin aviso ni forma de limpiarlos.
6. **[MEDIO — UX Móvil]** `unidad-1.html` (`360×780`): `.academy-subbar-ctrls.hide-sm` no se ocultaba por debajo de `1260px` (la media query solo apuntaba a `.nav-controls .hide-sm`), recortando `"Modo profesor"` y generando desbordamiento horizontal.
7. **[BAJO — UX]** `analizar.html` / `terminal.js`: al presionar `Enter` en `#term-search-input`, el dropdown `#term-search-dd` permanecía abierto cubriendo las pestañas de análisis.

## Remediación aplicada antes de Ronda 13
- Restaurados `js/charts.js` y `data/stock-history.js` en `public/index.html`, envuelto `FundamentaInvestCalc.init` en `try/catch` y añadida guarda `if (!stock)` en `public/js/investment-calc.js`.
- Añadidos `[hidden] { display: none !important; }`, `color-scheme: light/dark`, reglas explícitas de contraste en ambos temas y `.hide-sm { display: none !important; }` en `<1260px` en `public/css/design-system.css`.
- Reemplazado `^IPSA` por `FTSEMIB.MI` (FTSE MIB 40 · Italia) en `netlify/functions/lib/universes.mjs` -> **25/25** índices país en vivo.
- Limpieza de texto y visibilidad de `#hm-zoom-reset` en `public/js/heatmap.js`.
- Visibilidad y botón `"Quitar sin cotización"` para símbolos sin datos en `public/js/watchlist.js`.
- Cierre determinista (`closeDropdown`, `suppressUntil`, evento `search` y limpieza dentro de `loadTicker`) en `public/js/terminal.js` + `Cache-Control: no-store` en `scripts/dev-server.mjs`.
