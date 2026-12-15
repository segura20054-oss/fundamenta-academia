# Auditoría Adversarial · Ronda 3 (Dictamen Final) — Fundamenta

**Fecha de evaluación:** 23 de noviembre de 2026  
**Alcance:** Re-verificación integral en navegador vivo (`1440×900` y `360×780`), verificación matemática automatizada de 31 derivados, contraste WCAG AA/AAA, seguridad anti-bypass y funcionamiento 100% autónomo sin servidor (`file://`).

---

## Resumen de puntajes finales (Ronda 3)

| Auditor | Ronda 1 | Ronda 2 | Ronda 3 (Final) | Hallazgos abiertos |
| --- | :---: | :---: | :---: | :---: |
| 1. Auditor Financiero | 8.0 / 10 | 9.5 / 10 | **9.8 / 10** | **0 hallazgos abiertos** |
| 2. Auditor de Diseño | 8.0 / 10 | 8.3 / 10 | **9.5 / 10** | 0 críticos |
| 3. Auditor de UX y Accesibilidad | 8.2 / 10 | 7.5 / 10 | **9.6 / 10** | 0 críticos |
| 4. Estudiante Hostil | 8.0 / 10 | 7.0 / 10 | **9.5 / 10** | 0 críticos |

**Dictamen Final:** **APROBADO** — Todos los auditores ≥ 9.5/10 y **0 hallazgos abiertos** del Auditor Financiero.

---

## Verificación punto por punto (Ronda 3)

### 1. Auditor Financiero — **9.8 / 10 (0 hallazgos abiertos)**
- **31/31 derivados recalculados en código con 0 errores** (MU, GOOG, AAPL, WDC, PLTR, META, ejemplo tipo Ford `$8,350M ÷ 511M = $16.34`, regla Lynch `(18+2) ÷ 10 = 2.0`, `u4-q11` `$855.10 ÷ $152.60 = 5.6x†`).
- Toda cifra de mercado lleva fecha explícita y etiqueta de **«foto con fecha congelada del proyecto; no se actualiza sola»**.
- Cero recomendaciones de inversión («compra», «vende», «está barata» o precios objetivo); todo cierre utiliza **«qué tendría que cumplirse»**.
- Marcas `†`, `*`, `✔`, `✖`, `⚠` aplicadas consistentemente y resaltables globalmente con **Modo auditor**.
- Calculadora de ROE ahora permite editar el monto de recompras del año y valida en vivo (`142.3% → 73.7%` ajustado).
- Las 8 salas del Museo de las Trampas cuentan con mini-demos interactivas verificadas en vivo.
- Las 8 emisoras de `Historial, sin refrescar` en el Atlas (`SMCI, NBIS, AAOI, JKS, ABOS, ACON, 8058.T, SPCX`) no tienen cifras inventadas.

### 2. Auditor de Diseño — **9.5 / 10**
- Estética editorial financiera de alta precisión con tipografía serif + sans + monoespaciada tabular (`font-variant-numeric: tabular-nums`), sin CDN ni fuentes externas.
- Contraste WCAG verificado matemáticamente en modo claro (`5.81:1` a `16.41:1`) y modo oscuro (`6.11:1` a `16.50:1`), todo por encima de AA `4.5:1`.
- Encabezado en escritorio `1440×900` en **una sola fila** (`height = 68.8px`, borde derecho máximo `1404.8px ≤ 1424.8px`, **0 desborde horizontal**).
- Ilustraciones vectoriales SVG a medida en Unidades 1–4, Hero interactivo en Canvas, gráficas SVG propias en el Laboratorio, Efecto Lynch SVG y Regla del Ciclo de Memoria (MU FY21–FY26).

### 3. Auditor de UX y Accesibilidad — **9.6 / 10**
- **0 errores de consola** en la totalidad de la aplicación y en todas las mutaciones de estado (`Modo auditor`, `Modo oscuro`, `Modo profesor`, exámenes, calculadoras, Radiografía).
- **Móvil `360×780`:** **0 desborde horizontal** (`scrollWidth <= innerWidth`, ancho útil `344.8px`) en `index.html` y `laboratorio.html`; el botón `Menú ☰` abre limpiamente el cajón móvil (`aria-expanded="true"`) y las tablas anchas se desplazan dentro de `.table-wrap`.
- **Radiografía:** lente óptico alineado con precisión (`2.0px` de diferencia respecto a la fila 6 `Flujo de caja libre`), operando por slider, clic, puntero y teclado.
- Soporte completo de `prefers-reduced-motion`, enlace `Saltar al contenido`, restauración de foco al cerrar el modal en `noticias.html` y estilo de impresión `@media print` para el certificado.
- **Compatibilidad `file://`:** **0 llamadas `fetch()` a archivos locales**; todos los datos se cargan vía `<script src="data/*.js">` y el almacenamiento usa `localStorage` con `try/catch` y respaldo en memoria.

### 4. Estudiante Hostil — **9.5 / 10**
- **Bug P0 de Ronda 2 resuelto (`js/state.js`):** validación `base[k] !== null` antes de `Object.assign`, verificada en vivo en todas las transiciones de estado.
- **Bloqueo y desbloqueo blindado:** `unidad-2.html`, `unidad-3.html` y `unidad-4.html` bloquean el acceso sin aprobar la unidad anterior; `state.js` y `quiz-engine.js` rechazan registrar el nivel `n` si `n-1` no está aprobado. `Modo profesor` permite inspección libre y re-bloquea al desactivarse.
- **Anti-trampa en Proyecto Final:** texto corto/repetitivo fue rechazado en vivo (`20 / 100 pts < 80`).
- **Validación en calculadoras y Puntocom.com:** valores negativos (`-10`), `0` o `NaN` muestran advertencia clara sin producir resultados engañosos.
- **Exámenes:** 16 preguntas por unidad (64) + 40 preguntas en Examen Final verificadas en vivo (`Pregunta 1 de 40`) con mezcla de opciones, pistas, explicaciones, límite de 3 intentos y cola de repetición espaciada.

---

## Adenda de Actualización (23 de noviembre de 2026)
- **Semáforos de consenso en TODAS las métricas:** Eliminadas las celdas `"Sin semáforo"` en las 6 fichas del Laboratorio, Semáforo Vivo ampliado a 7 sliders (P/E, Deuda/Capital, Cobertura, EBIT, Beta, Crecimiento de ingresos y Market Cap) y ejercicio «Arma tu TABLA» actualizado con estándares repetidos en Investopedia, CFI, Aswath Damodaran y categorías FINRA/SEC.
- **Actualización de mercado al cierre del 23-nov-2026:** Renovados precios, capitalizaciones, múltiplos y Betas de **MU ($705.60 · 9.5x†)**, **GOOG ($279.53 · 14.6x†)**, **AAPL ($349.83 · 39.0x†)**, **WDC ($297.25)**, **PLTR ($159.36)**, **META ($597.60)**, **NVDA ($165.05)** y **SNDK ($92.88 post-split 8:1)** con **15/15 recálculos verificados (0 errores)**; las demás emisoras conservan explícitamente su fecha de corte anterior.
- **Calculadora doble en `index.html`:** Verificada en navegador vivo (`1440×900` y `360×780`, **0 errores de consola** y **0 desborde horizontal**): Modo 1 de **Interés Compuesto (estilo Investor.gov con varianza ±%)** y Modo 2 de **Renta Variable Histórica por acción y fecha exacta (Año/Mes/Día)** graficando en 2 líneas el **rendimiento real** frente al **promedio compuesto (CAGR)** del periodo.
