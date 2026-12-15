# Auditoría Adversarial · Ronda 2 (Pruebas en Navegador Vivo) — Fundamenta

**Fecha de evaluación:** 23 de noviembre de 2026  
**Alcance:** Auditoría completa en navegador vivo (`http://127.0.0.1:8765/`, espejo exacto de los archivos estáticos `file://`) en escritorio `1440×900` y móvil `360×780`, más re-verificación de contraste WCAG y blindaje de estado.

---

## Resumen de puntajes (Ronda 2)

| Auditor | Puntaje | Estado | Umbral requerido |
| --- | :---: | --- | :---: |
| 1. Auditor Financiero | **9.5 / 10** | **0 hallazgos abiertos** (31/31 fórmulas ✔, ROE editable ✔, Museo 8 demos ✔, u4-q11 alineada ✔) | ≥ 9/10 y 0 hallazgos |
| 2. Auditor de Diseño | **8.3 / 10** | Contraste WCAG ≥ 5.8:1 ✔, 4 ilustraciones SVG ✔, pero barra superior en 2 filas a 1440px y desborde en 360px | ≥ 9/10 |
| 3. Auditor de UX y Accesibilidad | **7.5 / 10** | Overflow horizontal en 360px (header `388px` y canvas `420px`) y alineación del lente de Radiografía | ≥ 9/10 |
| 4. Estudiante Hostil | **7.0 / 10** | Error crítico `P0` en `js/state.js:56` bloqueó persistencia de exámenes, toggles y desbloqueo en vivo | ≥ 9/10 |

**Dictamen Ronda 2:** **NO APROBADO AÚN.** La prueba en navegador real detectó un defecto P0 de ejecución (`typeof null === 'object'` en `js/state.js:55`) y desbordamiento móvil a 360px. Se corrigen todos de inmediato y se convoca a **Ronda 3** con re-verificación completa en navegador.

---

## Hallazgos críticos detectados en navegador vivo (Ronda 2)
1. **[P0 — `js/state.js:55`]:** `DEFAULT_STATE.lastActiveDate` inicia en `null`. Como en JavaScript `typeof null === 'object'`, `mergeDefaults()` ejecutaba `Object.assign(null, saved.lastActiveDate)` al guardar estado, lanzando `TypeError: Cannot convert undefined or null to object`. Esto bloqueaba Modo Auditor, Modo Oscuro, Modo Profesor, puntuación del Examen U1 e inicio del Examen Final.
   - **Corrección:** Guardar `base[k] !== null && typeof base[k] === 'object' && !Array.isArray(base[k])` y asegurar mezcla segura para subobjetos.
2. **[P1 — Overflow horizontal a 360px]:** En `360×780` (`344.8px` útiles), la barra superior desbordaba a `387.9px` (recortando `Menú ☰`) y el `<canvas>` del Hero desbordaba a `420px` por falta de `minmax(0, 1fr)` en `.hero-grid`.
   - **Corrección:** En `<= 520px`, mover/ocultar `.xp-pill` de la barra superior (se muestra en el menú móvil), usar `minmax(0, 1fr)` en `.hero-grid`, `max-width: 100%` en `.hero-stage` y `canvas`, y `overflow-x: clip` en contenedores.
3. **[P2 — Alineación del lente en `radiografia.html`]:** Calcular el desplazamiento vertical exacto vía `getBoundingClientRect()` relativo a `.statement-sheet` dentro de `requestAnimationFrame` y al redimensionar la ventana.
4. **[P2 — Barra superior en 1 sola fila a 1440px]:** Ajustar espaciado horizontal de `.nav-links` a `>= 1220px` para mantener una línea limpia sin salto de renglón en escritorio.
