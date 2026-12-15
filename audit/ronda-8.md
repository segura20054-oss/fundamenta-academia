# Auditoría Adversarial · Ronda 8 (Fase 1 · Terminal en Vivo EE. UU. + BMV)

**Fecha de auditoría:** 14 de diciembre de 2026  
**Alcance evaluado en navegador real (`http://127.0.0.1:8888/`):**  
- Nueva arquitectura con `public/` + `netlify/functions/` (`/api/health`, `/api/search`, `/api/stock`, `/api/chart`).
- Terminal en vivo (`analizar.html`): Companio (Resumen, Medición de tramo, Técnico SMA50/200 + RSI14, Sankey, Segmentos, Valuación 3 escenarios) + TIKR (Tablas clicables hasta 6 series + PNG/CSV) + InvestingPro (Estadísticas clave, Pares con barra de posición, Reportes) + 3 Tablas/Semáforos Fundamenta.
- Pruebas en vivo sobre **EE. UU. (`AAPL`)** y **BMV México (`WALMEX.MX`)** en `1440×900` y `360×780`.
- Reorganización de navegación **Terminal vs. Academia** + buscador global `Ctrl+K`.

---

## Veredicto de los 4 Auditores (Ronda 8 — 2 hallazgos financieros corregidos para Ronda 9)

| Auditor | Calificación Ronda 8 | Hallazgos abiertos | Dictamen |
|---|---:|---:|---|
| **1. Auditor Financiero** | **8.2 / 10** | **2** | (1) La variación mostrada junto al precio en cabecera tomaba `chartPreviousClose` (1 año) en lugar de la variación de la última sesión (`1D`), sin etiqueta temporal. (2) `Cobertura de intereses†` en `WALMEX.MX` salía `N/D` cuando `LTM` carecía de un trimestre de intereses, pese a existir EBIT e intereses completos en 2025 (`8.6x`). Además se agrega nota contable IFRS para SG&A vs OpEx neto. |
| **2. Auditor de Diseño** | **9.6 / 10** | **0** | `0px` overflow en `1440×900` y `360×780` (incluyendo `index.html`, `analizar.html`, TIKR y Sankey). Header de una sola línea (`68.8px`). |
| **3. Auditor de UX y Accesibilidad** | **9.5 / 10** | **0** | `0` errores de consola JS, `Academia ▾`, `Ctrl+K`, Watchlist toggle, tablas clicables TIKR y guardado de escenarios funcionando limpiamente. |
| **4. Estudiante Hostil** | **9.2 / 10** | **1** (menor) | Noticia principal de `AAPL` desde Yahoo Search RSS incluía un ETF tangencial (`QYLD`); se filtra primero por `relatedTickers` exacto. |

---

## Correcciones Aplicadas Inmediatamente (Verificadas en Ronda 9)

1. `netlify/functions/stock.mjs`: la variación de cabecera usa `regularMarketChange` / `regularMarketChangePercent` (con respaldo de los dos últimos cierres diarios) y `terminal.js` la etiqueta explícitamente como **`· 1D`**.
2. `netlify/functions/stock.mjs`: `interestCoverage` se calcula buscando el periodo más reciente donde coexisten `operatingIncome` e `interestExpense` (evitando mezclar LTM con anual y resolviendo `8.6x ✅` en `WALMEX.MX`).
3. `netlify/functions/lib/providers.mjs`: `fetchYahooNewsFallback` prioriza noticias cuyo `relatedTickers` contiene el símbolo exacto consultado.
4. `public/js/terminal.js`: se agrega nota contable transparente sobre US-GAAP vs. IFRS debajo de la tabla financiera TIKR.
