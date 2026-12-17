# Auditoría Adversarial — Ronda 19 (DCF Adaptativo · Normalización Owner Earnings para Ciclos de CapEx)

- **Fecha:** 2026-12-17
- **Alcance:** Detección adaptativa de ciclos expansivos de CapEx (`CapEx > 1.3× D&A` con negocio operativo rentable y FCF GAAP deprimido `< 65% NOPAT`), aplicación automática de *Owner Earnings* (`OCF − CapEx de mantenimiento`, acotado al `85% NOPAT`) con botón de comparación directa frente a `FCF GAAP crudo`, mensajes específicos de error en `5 años` (sin falso `"FCF negativo"`), y `min-width` + nota contextual para múltiplos extremos (`TSLA`).
- **Archivos modificados:**
  - `netlify/functions/lib/metrics50.mjs` (cálculo de `nopat`, `capexToDa`, `dcfIsCapexCycle`, `dcfFcfBase`).
  - `public/js/terminal-charts.js` (aviso transparente de ciclo CapEx + toggle `Comparar con FCF GAAP crudo` / `Usar Flujo Normalizado`, errores diferenciados `financial / highDebt / waccLow / negFcf`, barra mínima `118px` y nota para brechas `> 200%`).
  - `public/js/data-normalizer.js` (rotación de caché `fund_cache_v5:`).
- **Entorno probado:** `http://127.0.0.1:8888/analizar.html` en `AMZN`, `META`, `MU`, `TSLA` y `JPM` (`1440×900` Claro y `360×780` Oscuro).

## Evidencia verificada (7/7 PASS)

- **`AMZN`:** Detecta `Ciclo expansivo de CapEx (2× D&A)` (`FCF GAAP US$7.7 B` → `Owner Earnings US$71.2 B`): `10A = US$163.67`, `5A = US$129.64` (sin falso error `"FCF negativo"`). Toggle `Comparar con FCF GAAP crudo` alterna a `US$17.69` y regresa limpiamente a `US$163.67`.
- **`META`:** Detecta `Ciclo expansivo de CapEx (2.67× D&A)` (`Owner Earnings US$47.5 B` vs GAAP `US$28.6 B`) → `US$703.31` (`0.1% Infravalorada` · zona `Adecuado`).
- **`MU`:** No dispara falso positivo de CapEx; usa `FCF GAAP US$59.0 B` directo → `US$957.18` (`12.3% Infravalorada`).
- **`TSLA`:** Barra `"Valor del flujo de caja"` (`US$19.92`) mantiene ancho legible (`182.64px >= 118px`) y muestra nota explicativa de múltiplos elevados.
- **`JPM`:** Guardia específica `Sector financiero (bancos / aseguradoras)` intacta.
- **Móvil `360×780` (Tema Oscuro en `AMZN`):** `0px` overflow horizontal (`344.8px <= 360px`), excelente contraste.
- **Consola y Red:** `0` errores JS, `0` HTTP `>= 400`.

## Calificaciones finales (Ronda 19)

| Auditor | Puntaje | Hallazgos abiertos |
| --- | :---: | :---: |
| Auditor Financiero | **9.8 / 10** | 0 |
| Auditor de Diseño | **9.7 / 10** | 0 |
| Auditor de UX y Accesibilidad | **9.6 / 10** | 0 |
| Estudiante Hostil | **9.5 / 10** | 0 |

**Dictamen:** APROBADO para despliegue en producción (GitHub + Netlify).
