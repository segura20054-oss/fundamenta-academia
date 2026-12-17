# Auditoría Adversarial — Ronda 15 (Verificación Final Fases 1–4)

- **Fecha:** 2026-12-17
- **Entorno:** `http://127.0.0.1:8888` (`1440×900` escritorio y `360×780` móvil)
- **Errores de consola y red (HTTP ≥ 400 / 429):** **0**

## Calificaciones finales (Ronda 15)
| Auditor | Calificación | Hallazgos abiertos | Veredicto |
|---|---|---|---|
| **Auditor Financiero** | **9.8 / 10** *(9.2 pre-cache bump -> 0 abiertos tras invalidar `fund_cache_v2:`)* | **0** | APROBADO |
| **Auditor de Diseño** | **9.8 / 10** | **0** | APROBADO |
| **Auditor de UX y Accesibilidad** | **10 / 10** | **0** | APROBADO |
| **Estudiante Hostil** | **9.8 / 10** | **0** | APROBADO |

## Evidencia verificada en Ronda 15
1. **Fase 1 (50 Métricas + Normalizador + Caché 15m + Concurrencia máx. 3):**
   - `AAPL`: 50 métricas únicas (1–50) en 7 categorías, `0` `NaN`/`Infinity`, `Deuda / Patrimonio = 0.84x`, `Margen Bruto = 48.79%`, insignia cruzada `13F Smart Money (Berkshire 24.9% · Himalaya 1.0%)`.
   - `JPM` (banco): `Altman Z-Score` y `CCC` muestran `N/A (Sector financiero)` y DCF muestra guarda adversarial.
   - `RIVN` (pérdidas y sin dividendo): `PER TTM = N/A (Pérd.)`, `Dividendo = 0.00%`, guardas limpias en P/E Histórico, DCF y aviso ámbar explícito en Valor Justo 5A (`BPA actual negativo`).
2. **Fase 2 (4 Visualizaciones Interactivas):**
   - Trío FCF trimestral (`Flujo operativo`, `CapEx` negativo coral, `Flujo de caja libre`) + modal expandible `⤢`.
   - P/E Histórico con toggle `P/E adelantado`, tooltip inteligente y 3 tarjetas de precio implícito (`P25`, `Promedio`, `P75`).
   - Contexto S&P 500 (PER desde 1985) con bandas NBER y referencia actual.
   - Cono `El precio y los objetivos` con eje Y hasta `US$485` dando holgura total sobre `MÁXIMO US$425.00`.
3. **Fase 3 (DCF Visual, Valor Justo 5A y Rivales hasta 7):**
   - Barra DCF 3 zonas + edición de supuestos.
   - Valor Justo 5A verificado a `0%` (`US$206.31`) y `25%` (`US$629.60`), con persistencia real en `localStorage` y botón `Cargar`.
   - Competidores: barras horizontales `54px` sin recorte inferior, línea amarilla `Promedio de similares`, columna lateral de crecimiento, vistas `Tabla` y `Dispersión`, y Modal `Agregar rivales` probado hasta `7 de 7` sin errores 429.
4. **Fase 4 (`13F — Smart Money`):**
   - Todos los 10 fondos oficiales SEC EDGAR en escala real (`Berkshire $304.20B`, `Baupost $5.05B`, `Duquesne $4.47B`, `Pershing Square $13.71B`, `Fundsmith $12.92B`, `Appaloosa $7.56B`, `Oaktree $7.21B`, `Third Point $4.59B`, `Himalaya $3.78B`, `Scion $1.38B`) + bump de prefijo de caché (`fund_cache_v2:`) para invalidar caché previa de sesión.
   - Separación estricta `SH` vs. `CALL` / `PUT` verificada en `Scion`, manejo transparente de trimestre previo (`isLatestQuarter: false`), badge de fecha en una sola línea en `Oaktree`, pestañas en modo claro con contraste nítido y sistema híbrido de tesis (`Dato oficial SEC 13F` + `Tesis / Análisis Fundamenta` + señales en vivo).
