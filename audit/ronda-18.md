# Auditoría Adversarial — Ronda 18 (Modelo FCFE 2 Etapas Estándar Simply Wall St + FCF GAAP LTM + Conversión ADR)

- **Fecha:** 2026-12-17
- **Alcance:** Adopción de supuestos base alineados a Simply Wall St (FCFE 2 etapas 10 años, FCF GAAP real `OCF − CapEx`, CAPM con beta acotada `[0.8, 2.0]`, tasa perpetua ligada al bono a 10 años `3.5%` USD / `4.5%` MXN), corrección de fusión de Q4 implícito en series trimestrales SEC/Yahoo y conversión automática de divisa financiera en ADRs extranjeros (`financialCurrency !== currency`).
- **Archivos modificados:**
  - `netlify/functions/stock.mjs` (fusión de periodos trimestrales más recientes de Yahoo ausentes en SEC 10-Q como Q4, frescura de `refRow` frente a `latestAnnual`, conversión FX `finToQuoteFx` para ADRs extranjeros, priorización de FCF GAAP).
  - `netlify/functions/lib/metrics50.mjs` (FCF GAAP prioritario sobre `financialData.freeCashflow`, conversión FX de estados financieros a moneda de cotización, parámetros Simply Wall St `swsBeta`, `waccDefault`, `dcfGrowth1`, `dcfTermG`).
  - `public/js/terminal-charts.js` (`Modelo FCFE 2 Etapas (10 años · Estándar Simply Wall St)` con desaceleración suave Año 1 → Año 10, botón `Restaurar supuestos base`, desglose CAPM y nota FX).
  - `public/js/data-normalizer.js` (rotación de caché `fund_cache_v4:`).
- **Entorno probado:** `http://127.0.0.1:8888/analizar.html` con `MU`, `TSM` y `JPM` en `1440×900` (claro) y `360×780` (oscuro).

## Evidencia verificada

- **`MU` (`Valuación`):** `US$957.18` (`11.6% Infravalorada` vs `US$846.27`; FCF GAAP base `US$59.0 B`, Crec. Año 1 `15.4%` → `3.5%`, CAPM `12.4%`; `VP Flujos US$563.9 B`, `VP Terminal US$522.4 B`).
  - Edición en vivo (`15.4%` → `10%`): recalculó a `US$778.50`; `Restaurar supuestos base` regresó exactamente a `US$957.18`.
  - Toggle `5 años (conservador)`: `US$928.64` (`8.9% Infravalorada`).
  - `Finanzas` (`Trío trimestral`): incluye `3T 26` (`2026-08-31`) con OCF `US$44.0 B`, CapEx `-US$11.1 B` y FCF `US$32.9 B`.
- **`TSM` (`Valuación`):** `US$283.75` con `FCF GAAP base US$44.0 B (convertido de TWD a USD)`.
- **`JPM` (`Valuación`):** Guardia bancaria activa (`FCF negativo o sector financiero`) con botón `Ingresar FCF normalizado`.
- **Móvil `360×780` (tema oscuro):** `0px` overflow horizontal (`344.8px <= 360px`), botones y desglose legibles.
- **Consola y Red:** `0` errores JS, `0` respuestas HTTP `>= 400` de 43 peticiones.

## Calificaciones finales (Ronda 18)

| Auditor | Puntaje | Hallazgos abiertos |
| --- | :---: | :---: |
| Auditor Financiero | **10 / 10** | 0 |
| Auditor de Diseño | **10 / 10** | 0 |
| Auditor de UX y Accesibilidad | **10 / 10** | 0 |
| Estudiante Hostil | **10 / 10** | 0 |

**Dictamen:** APROBADO para despliegue en producción (GitHub + Netlify).
