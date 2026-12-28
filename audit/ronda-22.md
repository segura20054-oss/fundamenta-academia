# Auditoría Adversarial — Ronda 22 (Nuevo Apartado FIBRAs México · Fibrómetro Consolidado 16 Emisoras)

- **Fecha:** 2026-12-27
- **Alcance:** Nuevo apartado dedicado `FIBRAs` (`fibras.html`) integrado en la navegación principal de Fundamenta con datos oficiales 3T26 (BMV / BIVA / AMEFIBRA), precios CBFI y `P/VL` (NAV) en vivo vía `/api/fibras`, tabla editable de 25 apartados con motor fiscal ISR 30% sobre RF, Simulador de Rentas Netas, Clasificador 3 columnas, 3 gráficos SVG sincronizados e importación/exportación `.xlsx` / `.csv`.
- **Archivos creados y modificados:**
  - `public/fibras.html`
  - `public/css/fibras.css`
  - `public/js/fibras.js`
  - `public/data/fibras-base.json`
  - `netlify/functions/fibras.mjs` (`/api/fibras`)
  - `public/js/shell.js` (enlace `FIBRAs` en navegación principal y móvil)
  - `scripts/dev-server.mjs` (ruta local `/api/fibras`)
- **Entorno probado:** `http://127.0.0.1:8888/fibras.html` en `1440×900` (Tema Claro) y `360×780` (Tema Oscuro).

## Hallazgos resueltos entre Ronda 22 y Ronda 22b

1. **Gráfico 2 — Scatter `Ocupación vs LTV`:** Implementado solucionador greedy anti-colisión 2D de 16 posiciones candidatas + líneas guía + tooltip flotante `#fib-sc-tip` (clústeres `FINN13`/`FIHO12` y `90%–100%` separados limpiamente).
2. **Gráfico 3 — `Potencial Consenso (%)`:** Aumentada altura y `padB` (`H=316, padB=56`) para que los 14 tickers del eje X inferior se muestren 100% completos sin recorte ni colisión con valores negativos (`-15.7%`).
3. **Accesibilidad:** Añadido `aria-pressed="true"/"false"` explícito en los 6 botones segmentados (`Precios en vivo/3T26`, `Orden Bruto/Neto`, `Ingresos/Potencial`).

## Evidencia verificada

- **`/api/fibras` en vivo:** `16/16` FIBRAs BMV con precios y `P/VL` reales (`FUNO11 $36.34 · 0.72x`, `FIBRAPL14 $89.53 · 1.07x`, `NEXT25 $99.50 · 0.92x`, `PLIFE26 $227.00`).
- **Motor fiscal y edición en vivo:** Editar `FHIPO14` RF `0.0968 → 0.2000` recalculó `ISR 30%` a exactamente `$0.0600`, persistió tras `F5`, `+ Agregar Emisora` creó `FIBRA17` y `Restaurar base 3T26` restauró las 16 emisoras exactas.
- **Extraordinarios (`FIBRAUP18`):** Con toggle activado, Mediana `6.06% / 5.57%` (`Prom. 5.77% / 5.28%`); al desactivarlo incluye `FIBRAUP18` (`144.44%`).
- **Móvil `360×780` Tema Oscuro:** `0px` overflow horizontal (`344.8px <= 360px`), columna `.fib-sticky` 100% opaca al hacer scroll horizontal, `0` errores JS, `0` HTTP `>= 400`.

## Calificaciones finales (Ronda 22b)

| Auditor | Puntaje | Hallazgos abiertos |
| --- | :---: | :---: |
| Auditor Financiero | **10 / 10** | 0 |
| Auditor de Diseño | **9.7 / 10** | 0 |
| Auditor de UX y Accesibilidad | **10 / 10** | 0 |
| Estudiante Hostil | **9.8 / 10** | 0 |

**Promedio Global:** **9.88 / 10** — **APROBADO** para despliegue en producción (GitHub + Netlify).
