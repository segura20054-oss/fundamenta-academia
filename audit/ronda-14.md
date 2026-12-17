# Auditoría Adversarial — Ronda 14 (Fases 1–4: 50 Métricas, Visualizaciones, DCF/Valor Justo/Rivales y 13F Smart Money)

- **Fecha:** 2026-12-17
- **Entorno:** `http://127.0.0.1:8888` (`1440×900` escritorio y `360×780` móvil)
- **Errores de consola y red (HTTP ≥ 400 / 429):** **0**

## Calificaciones iniciales (Ronda 14)
| Auditor | Calificación | Estado |
|---|---|---|
| Auditor Financiero | **8.5 / 10** | 1 hallazgo abierto (escala XML 13F en 2 fondos) |
| Auditor de Diseño | **7.5 / 10** | Contraste de pestañas en modo claro + 3 ajustes menores de recorte |
| Auditor de UX y Accesibilidad | **9.0 / 10** | Aprobado (0 errores consola, 0 overflow móvil 360px) |
| Estudiante Hostil | **8.5 / 10** | 1 hallazgo menor (aviso de BPA base hipotético en RIVN) |

## Hallazgos detectados en Ronda 14
1. **[ALTO — Financiero]** `netlify/functions/sec-13f.mjs`: Baupost Group y Duquesne Family Office seguían reportando `<value>` en miles de dólares (`$1000s`) en su XML posterior a 2023, apareciendo como `$5.0M` y `$4.5M` en lugar de `~$5.05B` y `~$4.47B`.
2. **[ALTO — Diseño]** `public/css/components.css` / `public/js/smart-money.js`: contraste de `.tab-btn` al cambiar de pestaña en modo claro por transición intermedia de color/fondo y falta de sincronización `aria-selected`.
3. **[MENOR — Diseño]** `public/js/terminal-charts.js`: margen superior justo en el Cono `El precio y los objetivos` para el objetivo `MÁXIMO`.
4. **[MENOR — Diseño]** `public/css/terminal.css`: barras horizontales de `Competidores` (`44px`) rozaban el borde inferior de la etiqueta amarilla del ticker analizado.
5. **[MENOR — Diseño]** `public/js/smart-money.js`: el pill de fecha de `Oaktree Capital Management` saltaba a 2 líneas en tarjetas de escritorio.
6. **[MENOR — Hostil]** `public/js/terminal-charts.js`: en emisoras con BPA negativo (`RIVN`), la calculadora de Valor Justo a 5 años precargaba `$1.00` sin un aviso explícito de que es una base hipotética normalizada.

## Remediación aplicada antes de Ronda 15
- Detección matemática robusta de escala en `parse13FInfoTableXml` mediante la mediana de precio implícito por acción (`value/shares < $0.85` -> escalar `×1000`), verificada en los 10 fondos (`Baupost $5.05B`, `Duquesne $4.47B`).
- Reglas explícitas de alto contraste y sin transición intermedia en `.tab-btn` + sincronización de `aria-selected`.
- Ampliado `padL = 68`, `padT = 32` y techo `maxV * 1.14` en el Cono de Objetivos; altura `54px` en `.peer-vs-row`/`.peer-vs-side-cell`; `white-space: nowrap; flex-shrink: 0` en el badge de fecha de tarjetas 13F.
- Aviso ámbar explícito en Valor Justo a 5 años cuando el BPA o FCF actual es negativo.
