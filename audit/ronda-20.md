# Auditoría Adversarial — Ronda 20 (Pre-Market / After-Hours en Vivo + Botón Actualizar `fresh=1`)

- **Fecha:** 2026-12-17
- **Alcance:** Exposición y renderizado en vivo de cotizaciones de horario extendido (`Pre-Market` / `After-Hours`) en la cabecera del terminal, más botón `↻ Actualizar` con invalidación de caché de navegador y salto de caché CDN (`fresh=1`) preservando la pestaña activa.
- **Archivos modificados:**
  - `netlify/functions/stock.mjs` (campos `marketState`, `preMarketPrice/Change/ChangePct`, `postMarketPrice/Change/ChangePct` y bypass de caché CDN cuando `fresh=1`).
  - `public/js/data-normalizer.js` (rotación `fund_cache_v6:` + helper `invalidatePrefix`).
  - `public/js/terminal.js` (píldora `.term-ext-hours`, botón `#term-refresh-btn` preservando `state.activeTab`, `aria-selected` en pestañas principales).
  - `public/css/terminal.css` (estilos `.term-ext-hours`, `.term-ext-tag` y alineación responsive `<= 640px`).
- **Entorno probado:** `http://127.0.0.1:8888/analizar.html` en `MU` (en sesión real `POST` After-Hours) y `WALMEX.MX` (BMV sin horario extendido), `1440×900` Claro y `360×780` Oscuro.

## Evidencia verificada

- **`MU` (`1440×900`, Tema Claro):** Precio regular `$859.81 (+7.24% · 1D)` + píldora `AFTER-HOURS $813.50 -46.31 (-5.39%)` alineada al borde derecho (`1242px`). Al cambiar a `Finanzas` y pulsar `↻ Actualizar`, disparó `/api/stock?ticker=MU&range=1y&fresh=1&_t=...` (`200`), actualizó en vivo a `$811.01 (-5.68%)` y mantuvo activa la pestaña `Finanzas`.
- **`WALMEX.MX` (`1440×900`):** Sin píldora `.term-ext-hours` fantasma (`count = 0`); `↻ Actualizar` recargó con `fresh=1` (`200`).
- **`MU` Móvil (`360×780`, Tema Oscuro):** `0px` de overflow horizontal (`344.8px <= 360px`), alineación limpia a la izquierda (`16.8px`) y contraste óptimo.
- **Consola y Red:** `0` errores JS, `0` HTTP `>= 400`.

## Calificaciones finales (Ronda 20)

| Auditor | Puntaje | Hallazgos abiertos |
| --- | :---: | :---: |
| Auditor Financiero | **10 / 10** | 0 |
| Auditor de Diseño | **10 / 10** | 0 |
| Auditor de UX y Accesibilidad | **9.5 / 10** *(+ `aria-selected` añadido)* | 0 |
| Estudiante Hostil | **10 / 10** | 0 |

**Dictamen:** APROBADO para despliegue en producción (GitHub + Netlify).
