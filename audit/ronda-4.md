# Auditoría Adversarial · Ronda 4 (Tras Actualización 23-nov, Semáforos Completos y Calculadora Doble)

**Fecha de evaluación:** 23 de noviembre de 2026  
**Alcance:** Auditoría adversarial completa de las nuevas funciones solicitadas por el usuario (semáforos de consenso en todas las métricas, actualización de mercado al 23-nov-2026 y calculadora doble en `index.html`) y verificación de coherencia transversal en todo el sitio.

---

## Resumen de puntajes (Ronda 4)

| Auditor | Puntaje | Estado | Umbral requerido |
| --- | :---: | --- | :---: |
| 1. Auditor Financiero | **8.2 / 10** | 5 hallazgos abiertos | ≥ 9/10 y **0 hallazgos abiertos** |
| 2. Auditor de Diseño | **8.6 / 10** | 2 mejoras solicitadas | ≥ 9/10 |
| 3. Auditor de UX y Accesibilidad | **8.7 / 10** | 2 hallazgos abiertos | ≥ 9/10 |
| 4. Estudiante Hostil | **8.5 / 10** | 3 hallazgos abiertos | ≥ 9/10 |

**Dictamen Ronda 4:** **NO APROBADO AÚN.** Se detectaron incoherencias residuales con la antigua regla «Beta sin semáforo», desfases de fecha en Unidad 4 / Museo de Trampas y un matiz matemático en la línea promedio del simulador de renta variable cuando el usuario añade aportaciones mensuales. Se corrigen todos los puntos para **Ronda 5**.

---

## Hallazgos detallados (Ronda 4)

### 1. Auditor Financiero (8.2 / 10)
- **[F4-1] Regla obsoleta «sin semáforo» residual:** `data/glosario.js:29` (Beta) y `data/concepts.js:74` (Revenue CAGR 5a) aún mencionaban la regla anterior «sin semáforo», contradiciendo el nuevo sistema completo de semáforos de consenso.
- **[F4-2] Cortes previos sin actualizar en Unidad 4, Museo de Trampas y Calculadora P/E:** `unidad-4.html` (escenarios MU/GOOG/AAPL), `js/unit-ui.js` (selector Proyecto Final, precio precargado `$338.32` y Sala #7 de MU `$970B`) todavía mostraban los precios del 30-oct / 2-nov / 3-nov en vez del cierre actualizado al **23-nov-2026**. Además el comparador en `laboratorio.html` no incluía Market Cap ni Beta con sus nuevos semáforos.
- **[F4-3] Línea «Promedio» con aportaciones mensuales en Renta Variable (`js/investment-calc.js`):** Con `monthlyAmt > 0`, usar `stockCAGR` (punta a punta) hacía que la línea promedio terminara en un monto distinto al real por efecto de promediar compras (DCA). Debe calcularse la tasa anual compuesta efectiva (TIR/CAGR del portafolio) vía bisección numérica para que la trayectoria suavizada represente el promedio exacto de ese flujo de capital en esa ventana.
- **[F4-4] Transparencia de precio exacto vs. interpolado:** El simulador histórico debe indicar explícitamente si la fecha elegida coincide con un cierre verificado (`✔`) o usa interpolación lineal entre cierres verificados (`†`), y permitir seleccionar desde diciembre 2018.
- **[F4-5] Definición de Market Cap en `data/glosario.js:26`:** Actualizar con los 4 tramos de consenso (Mega/Large/Mid/Small) y referencia al 23-nov-2026.

### 2. Auditor de Diseño (8.6 / 10)
- **[D4-1] Gráficas interactivas con inspección de puntos:** Añadir lectura interactiva al deslizar un cursor/control de inspección sobre la gráfica SVG en ambos modos de la calculadora para comparar fecha exacta, valor Real vs. Promedio y brecha (`$` y `%`).
- **[D4-2] Micro-leyenda del semáforo completo:** Incluir leyenda compacta (`🔵 Excelente/Mega · ✅ Cumple · 🟡 Matiz/Moderado · 🚩 Alerta/Volatilidad · ⚪ Sin dato`) en `laboratorio.html`.

### 3. Auditor de UX y Accesibilidad (8.7 / 10)
- **[UX4-1] Días inválidos por mes en el selector de fecha (`#eq-day`):** Al elegir febrero o meses de 30 días, el selector permitía día 31 aunque internamente se recortaba. Debe actualizar dinámicamente los días del mes y bloquear fechas posteriores al 23-nov-2026.
- **[UX4-2] Escenarios rápidos y botón «Restablecer»:** Añadir botones de acceso rápido (*«Desde valle 2022»*, *«5 años»*, *«Desde 2019»*) y botón de reinicio en la calculadora doble.

### 4. Estudiante Hostil (8.5 / 10)
- **[EH4-1] Valores cero/extremos en Interés Compuesto:** Si `P = 0` y `mensual = 0` o `tasa > 40%`, mostrar advertencia clara en lugar de gráfica vacía o números irreales.
- **[EH4-2] Fechas futuras (> 23-nov-2026) en Renta Variable:** Evitar que el selector permita diciembre 2026 o días > 23 en noviembre 2026.
- **[EH4-3] Blindaje de fechas en exámenes:** Confirmar que toda pregunta que cite cortes del 30-oct / 2-nov / 3-nov declara esa fecha en el enunciado (revisado: 100% conformes).
