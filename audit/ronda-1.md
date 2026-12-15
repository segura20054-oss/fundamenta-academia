# Auditoría Adversarial · Ronda 1 — Fundamenta

**Fecha de evaluación:** 23 de noviembre de 2026  
**Alcance:** 12 páginas HTML, 2 hojas CSS, 5 módulos JS, 7 módulos de datos (`data/*.js`), verificación matemática automatizada de 31 derivados y escaneo de contraste WCAG/estructura.

---

## Resumen de puntajes (Ronda 1)

| Auditor | Puntaje | Estado | Umbral requerido |
| --- | :---: | --- | :---: |
| 1. Auditor Financiero | **8.0 / 10** | 5 hallazgos abiertos | ≥ 9/10 y **0 hallazgos abiertos** |
| 2. Auditor de Diseño | **8.0 / 10** | 3 hallazgos abiertos | ≥ 9/10 |
| 3. Auditor de UX y Accesibilidad | **8.2 / 10** | 4 hallazgos abiertos | ≥ 9/10 |
| 4. Estudiante Hostil | **8.0 / 10** | 4 hallazgos abiertos | ≥ 9/10 |

**Dictamen Ronda 1:** **NO APROBADO AÚN.** Se ejecutan correcciones estructurales y se convoca a Ronda 2 con verificación en navegador vivo.

---

## 1. Hallazgos del Auditor Financiero (8.0 / 10)
- **Verificación matemática automatizada:** 31 de 31 derivados recalculados en código coinciden dentro de tolerancia (MU, GOOG, AAPL, PLTR, Ford, Lynch). 0 recomendaciones de compra/venta ni precios objetivo fuera de avisos/distractores de examen.
- **[F-1] Precisión en nota P/FCF de GOOG:** `$3.42T ÷ $19.747B = 173.2x` (`$3.42T ÷ $19.7B = 173.6x ≈ ~174x`). Falta explicitar la nota del redondeo en `data/cases.js`.
- **[F-2] Calculadora ROE con ajuste de recompras hardcodeada:** En `js/unit-ui.js`, el toggle «ajustar por recompras» sumaba siempre `$86.4B` fijo aunque el alumno cambiara los valores para otra empresa. Debe incluir un campo editable de recompras.
- **[F-3] Museo de las Trampas sin mini-demos interactivas manipulables:** En `unidad-3.html` las 8 trampas solo desplegaban texto en `<details>`. El diseño exige una mini-demo interactiva por trampa para ver cómo se deforma el ratio al mover variables.
- **[F-4] Etiqueta imprecisa en ROE de PLTR:** En `data/cases.js` decía `(9m: 32.9%† anualiz. no compar.)`; el 32.9% corresponde a 9 meses directos, no anualizado. Debe declararse limpio como `no disponible (el 8-K solo cubre 9m, no 12m completos)`.
- **[F-5] Enunciado de pregunta `u4-q11` (múltiplo MU guía FQ1):** Mezclaba `$970B ÷ $175B = 5.54x` con la cifra `5.6x†` de la ficha (`$855.10 ÷ $152.60`). Debe alinearse al cálculo exacto por acción (`5.6x†`).

## 2. Hallazgos del Auditor de Diseño (8.0 / 10)
- **[D-1] Falta de ilustraciones SVG editoriales a medida en Unidades 2, 3 y 4:** Solo Unidad 1 tenía un diagrama SVG de cabecera; Unidades 2, 3 y 4 necesitan ilustraciones vectoriales propias coherentes con el sistema editorial.
- **[D-2] Contraste de `--gold` y `--sig-amber` sobre fondo de papel `#F6F3EC`:** `#9A6B2F` sobre `#F6F3EC` da `4.14:1` (< 4.5:1 WCAG AA para texto pequeño `.eyebrow`). Oscurecer `--gold` a `#7D5218` (`6.4:1`) y `--sig-amber` a `#8F4E04` (`5.9:1`).
- **[D-3] Ritmo visual en portada:** Añadir franja de métricas editoriales de rigor académico (sin simular cotizaciones en vivo) para reforzar jerarquía Awwwards.

## 3. Hallazgos del Auditor de UX y Accesibilidad (8.2 / 10)
- **[UX-1] Gestión de foco en modal de `noticias.html`:** Al cerrar el modal «Noticia → Ejercicio», el foco no regresaba al botón disparador.
- **[UX-2] Experiencia móvil (360px) en Clasificador de Unidad 1:** Con 12 tarjetas arriba y 6 zonas abajo, falta un botón rápido de salto y resumen fijo para evitar scroll excesivo en móvil.
- **[UX-3] Examen Final (`examen-final.html`):** El botón de inicio permitía reiniciar el examen en curso accidentalmente; falta protección y un modo dedicado de repaso de preguntas falladas (repetición espaciada).
- **[UX-4] Prueba visual real en navegador pendiente:** El navegador webview bloqueó `file://`; se requiere servir localmente solo para la ronda de QA visual (1440px y 360px) manteniendo compatibilidad 100% `file://` en el código fuente.

## 4. Hallazgos del Estudiante Hostil (8.0 / 10)
- **[EH-1] Posible bypass de desbloqueo vía DevTools:** Si un usuario quita `.locked-content-hidden` en `unidad-2.html`, el examen ya estaba montado y `recordUnitExam(2, 100)` lo aceptaba sin verificar que la Unidad 1 estuviera aprobada. Debe bloquearse tanto en `state.js` como en `quiz-engine.js`.
- **[EH-2] Validación débil en «Puntocom.com» y calculadoras:** Valores `<= 0` o `NaN` en `unidad-2.html` hacían fallback silencioso (`|| 1`) en lugar de alertar al usuario.
- **[EH-3] Rúbrica del Proyecto Final burlable con texto repetitivo:** Repetir palabras clave para llegar a 140 caracteres pasaba la rúbrica. Debe exigirse diversidad léxica mínima (≥ 22 palabras distintas) y criterio de condiciones necesarias.
- **[EH-4] Redondeo ambiguo en `u4-q11`:** Coincide con F-5; se corrige para eliminar doble interpretación.

---

## Plan de correcciones para Ronda 2
Todas las correcciones [F-1..F-5], [D-1..D-3], [UX-1..UX-4] y [EH-1..EH-4] se aplican de inmediato antes de ejecutar la Ronda 2.
