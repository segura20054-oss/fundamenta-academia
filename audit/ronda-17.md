# Auditoría Adversarial — Ronda 17 (DCF 2 Etapas 10A/5A + Selector Temporal P/E Histórico)

- **Fecha:** 2026-12-17
- **Alcance:** Comparativa y calibración del modelo DCF frente a estándar institucional (Simply Wall St), incorporación de selector temporal (`3M | 6M | YTD | 1A | 2A | 5A | Máx`) en `P/E Histórico` y corrección de layout en barra de controles.
- **Archivos modificados:**
  - `netlify/functions/lib/metrics50.mjs` (CAPM con beta ajustada por Blume `[0.8, 1.9]` y tasa de descuento `[7.0%, 11.8%]`).
  - `public/js/terminal-charts.js` (DCF 2 etapas `10 años (estándar)` vs `5 años (conservador)` + desglose desplegable + nota metodológica; `P/E Histórico` con `3M..Máx`, mediana P50 automática en distribuciones cíclicas sesgadas, acote `2A` en `P/E adelantado`, 4 etiquetas exactas en eje X).
  - `public/js/data-normalizer.js` (rotación de caché `fund_cache_v3:` para servir la nueva tasa CAPM).
- **Entorno probado:** `http://127.0.0.1:8888/analizar.html?ticker=MU` y `AAPL` en `1440×900` (claro/oscuro) y `360×780` (oscuro).

## Hallazgos detectados en Ronda 17 y corregidos en Ronda 17b

1. **Estudiante Hostil (8.5 → 9.5):** Al combinar `Máx` con `P/E adelantado`, dividir precios de hace décadas por el BPA consenso vigente colapsaba los múltiplos a `0.0x`. **Corrección:** `P/E adelantado` se acota automáticamente a una ventana máxima de `2A` con nota explicativa visible.
2. **Auditor de Diseño (9.0 → 9.8):** En `5A`, el algoritmo anterior de marcas del eje X duplicaba la última etiqueta (`2026-12` superpuesta). **Corrección:** Selección exacta de 4 índices equiespaciados y deduplicados con anclaje `start/middle/end`.
3. **Auditor Financiero (9.0 → 9.8):** En acciones cíclicas (`MU 5A`, pico de `159.9x` en 2024), el promedio aritmético (`25.4x`) superaba `P75` (`23.9x`). **Corrección:** Cuando `avg > P75 || avg < P25`, la línea punteada y la tarjeta central usan `Mediana histórica (P50)` (`15.2x`), indicando además el promedio aritmético entre paréntesis.

## Evidencia verificada (Ronda 17b)

- **DCF `MU` (`10 años estándar`):** `US$682.13` (`23.7% Sobrevalorada` vs `US$844.04`, FCF base `US$29.1 B`, Crec. Años 1–5 `16%` desacelerando a `3%`, CAPM `11.17%`, `+ Caja Neta US$38.3 B`).
- **DCF `MU` (`5 años conservador`):** `US$555.29` (`52.0% Sobrevalorada`, perpetuidad `2.5%`).
- **Layout botón `P/E adelantado` (`1440×900`):** `right = 1238.2px < cardRight = 1264.8px` (`clipped: false`).
- **Móvil `360×780` (tema oscuro):** `0px` de overflow horizontal (`344.8px <= 360px`), botones envueltos dentro de sus tarjetas.
- **Consola JS y Red:** `0` errores JS, `0` respuestas HTTP `>= 400`.

## Calificaciones finales (Ronda 17b)

| Auditor | Puntaje | Hallazgos abiertos |
| --- | :---: | :---: |
| Auditor Financiero | **9.8 / 10** | 0 |
| Auditor de Diseño | **9.8 / 10** | 0 |
| Auditor de UX y Accesibilidad | **9.8 / 10** | 0 |
| Estudiante Hostil | **9.5 / 10** | 0 |

**Dictamen:** APROBADO para despliegue en producción (GitHub + Netlify).
