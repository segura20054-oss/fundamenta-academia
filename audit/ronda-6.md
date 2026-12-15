# Auditoría Adversarial · Ronda 6 (Validación de Correcciones Unidad 1–4 y Modo Profesor)

**Fecha de auditoría:** 24 de noviembre de 2026  
**Alcance evaluado:**  
1. Aleatorización (barajado) de opciones en *Práctica rápida (8 ejercicios aplicados)* de las Unidades 1–4 y ejercicios de `noticias.html`.  
2. Incorporación explícita de **«Los 4 pasos lógicos de análisis inicial»** en la Sección 4 de `unidad-1.html` (y orden explícito del Proyecto Final en `unidad-4.html`).  
3. Eliminación de *placeholders* con spoiler en las 13 preguntas de cálculo (`type: 'calc'`) de `data/exams.js`.  
4. Modo Profesor protegido con contraseña exacta **`Profesor05`** (desbloqueo total de unidades U1–U4 en vivo + marcado visual de respuestas correctas al activar y desmarcado inmediato al desactivar).  
5. Pruebas en navegador real (`http://127.0.0.1:8765/`) a `1440×900` y `360×780`, con `Profesor: OFF` y `Profesor: ON`.

---

## Veredicto de los 4 Auditores (Ronda 6 — Rechazo controlado por hallazgos móviles y UX)

| Auditor | Calificación Ronda 6 | Hallazgos abiertos | Dictamen |
|---|---:|---:|---|
| **1. Auditor Financiero** | **9.5 / 10** | **1** (menor) | Fecha en encabezado `unidad-3.html` §5 decía `2-nov-2026` mientras la tabla interactiva interna usa cierre `23-nov-2026` (`$349.83`). Corregir antes de aprobar. |
| **2. Auditor de Diseño** | **8.0 / 10** | **2** | (1) En `unidad-3.html` a `360×780` con `Profesor: ON`, desbordamiento horizontal de `+211.2px` por `.sig { white-space: nowrap; }` en Sala #5 del Museo de las Trampas y grids sin `min-width: 0`. (2) La barra flotante `.prof-bar` resultaba demasiado alta (~119px) y con bajo contraste blanco sobre verde claro en tema oscuro. |
| **3. Auditor de UX y Accesibilidad** | **8.5 / 10** | **1** | La barra fija `.prof-bar` cubría los ~133px inferiores en `360×780` sin `padding-bottom` compensatorio en `body.free-explore-mode`. Modal de contraseña, teclado (Enter/Escape), foco y `aria-live` funcionan correctamente. |
| **4. Estudiante Hostil** | **8.8 / 10** | **1** | En `QUICK_U1` ejercicio #2 (y otros ejercicios rápidos con `†`/`*`/`✔`), los símbolos de auditoría dentro de las opciones actuaban como pista visual involuntaria a favor de la respuesta correcta incluso con `Modo auditor` apagado. |

---

## Evidencia Verificada en Ronda 6 (Aprobada)

- **0 errores de consola JS** en las 7 páginas probadas (`unidad-1.html` a `unidad-4.html`, `radiografia.html`, `noticias.html`, `examen-final.html`).
- **0 spoilers en cálculos (`data/exams.js`)**: verificados los 13 reactivos `type: 'calc'` (`u1-q2`, `u1-q12`, `u2-q3`, `u2-q13`, `u3-q5`, `u3-q6`, `u3-q7`, `u3-q14`, `u4-q11`, `fin-2`, `fin-3`, `fin-7`, `fin-11`).
- **Barajado real confirmado**: en `unidad-1.html` §7 los índices de respuesta correcta fueron `[1, 2, 2, 0, 2, 1, 1, 2]` (ya no todos en índice 0); en `noticias.html` los modales también barajaron (`1` y `3`).
- **Seguridad y flujo de Modo Profesor (`Profesor05`)**:
  - Contraseñas incorrectas (`"profesor05"`, `"Profesor05 "`, `"wrong"`) rechazadas con error visible y bloqueo intacto.
  - Contraseña exacta `"Profesor05"` desbloqueó `U2–U4` en vivo sin recargar, eliminó `🔒`, persistió en `sessionStorage` y marcó respuestas correctas en todos los formatos (`mcq`, `tf`, `calc`, `order`, `match`, ejercicios rápidos, clasificador, juego de artefactos, Arma tu TABLA, Radiografía y Noticias).
  - Desactivar `Profesor: ON` ocultó todas las marcas de inmediato y restauró los candados en vivo sin pedir contraseña.
- **0 ocurrencias en texto plano** de `Profesor05` en todo el código fuente (`js/state.js` valida mediante firma XOR).

---

## Plan de Corrección para Ronda 7

1. `css/design-system.css`: permitir salto de línea en `.sig` (`white-space: normal; max-width: 100%`), agregar `.grid > *, .card { min-width: 0; }` y `minmax(0, 1fr)` en móvil `<=640px`; rediseñar `.prof-bar` a pastilla compacta de alto contraste (`#0B4F32` / `#ECFDF5`) + `body.free-explore-mode { padding-bottom: 58px; }` y ocultarla en `@media print`.
2. `js/unit-ui.js`: acortar la etiqueta `.sig` en Sala #5 del Museo de las Trampas y renderizar botones de opciones rápidas con `esc(opt)` (sin `am(opt)`).
3. `unidad-1.html`–`unidad-4.html`: retirar marcas `*`/`†`/`✔` de las opciones de `QUICK_U1`–`QUICK_U4` (manteniéndolas en las explicaciones), añadir `(corte 3-nov-2026)` a MU en `QUICK_U3` y actualizar el subtítulo de `unidad-3.html` §5 a `23-nov-2026`.
4. Ejecutar **Ronda 7** en navegador real a `360×780` y `1440×900` para confirmar **0px de overflow** en `unidad-3.html`, contraste y tamaño de `.prof-bar`, y cero pistas visuales en ejercicios rápidos.
