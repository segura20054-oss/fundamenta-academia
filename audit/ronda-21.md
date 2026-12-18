# Auditoría Adversarial — Ronda 21 (Fusión Fiscal 20 Días Q4 Mes 9 + Checkboxes por Reporte en Finanzas)

- **Fecha:** 2026-12-18
- **Alcance:** Corrección de fusión SEC/Yahoo para calendarios fiscales 52/53 semanas (`2026-09-03` vs `2026-08-31`), derivación de BPA diluido en trimestres Q4, filtrado de filas fantasma sin flujos, incorporación de checkboxes azules (`✓`) en cada columna de fecha + botones rápidos (`Últ. 4 | Últ. 6 | Todos`), fondo 100% opaco en columna sticky y control de densidad de etiquetas en gráfica.
- **Archivos modificados:**
  - `netlify/functions/stock.mjs` (fusión por proximidad real `<= 20 días` en `mergeSeries`, derivación de `epsDiluted` Q4 con acciones diluidas vecinas/reportadas).
  - `public/js/terminal.js` (checkboxes `.tikr-col-btn` con `aria-label` y `aria-pressed`, botones rápidos `Últ. 4 | Últ. 6 | Todos` por frecuencia independiente, botón directo `Restaurar todos los reportes` en estado `0`, ocultamiento automático de etiquetas sobre barras `< 20px`, filtro de filas trimestrales fantasma).
  - `public/css/terminal.css` (estilos `.tikr-col-btn`, `td.is-col-off`, `th:first-child` sticky y fondo RGB 100% opaco en `tr.is-plotted td:first-child` en temas Claro y Oscuro).
  - `public/js/data-normalizer.js` (rotación `fund_cache_v7:`).
- **Entorno probado:** `http://127.0.0.1:8888/analizar.html?ticker=MU` (`1440×900` Claro y `360×780` Oscuro).

## Hallazgos resueltos entre Ronda 21 y Ronda 21c

1. **Columna fantasma `2024-08-29` y BPA `—` en Q4:** Filtradas filas trimestrales sin datos de resultados/flujos y completado `epsDiluted` en `2025-08-28` (`2.85`) y `2026-09-03` (`32.93`).
2. **Transparencia en columna fija `td:first-child` de filas graficadas:** Reemplazado `color-mix` con alpha por hex sólidos 100% opacos (`#EFF6FF` Claro / `#17243D` Oscuro) + `th:first-child` sticky.
3. **Colisión de etiquetas en `Todos` (10 trimestres × 4 barras):** Ocultamiento automático cuando `barW < 20px` manteniendo las 16 etiquetas nítidas en `Últ. 4` (`34px`).
4. **Accesibilidad y recuperación directa:** `aria-label` contextual en cada `.tikr-col-btn` + botón `#tikr-restore-all-btn` en estado `0/10`.

## Calificaciones finales (Ronda 21c)

| Auditor | Puntaje | Hallazgos abiertos |
| --- | :---: | :---: |
| Auditor Financiero | **10 / 10** | 0 |
| Auditor de Diseño | **10 / 10** | 0 |
| Auditor de UX y Accesibilidad | **10 / 10** | 0 |
| Estudiante Hostil | **10 / 10** | 0 |

**Dictamen:** APROBADO para despliegue en producción (GitHub + Netlify).
