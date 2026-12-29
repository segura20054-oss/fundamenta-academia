---
name: diseno-fintech-fundamenta
description: Sistema de diseño visual, UX y criterio anti-plantilla para pantallas financieras de Fundamenta (HTML/CSS/JS vanilla, modo Claro editorial estilo GBM/TIKR y modo Oscuro terminal estilo TradingView). Úsalo al diseñar, rediseñar o pulir el Inicio, dashboards, tablas, gráficas interactivas y componentes de mercado.
---

# Diseño Fintech · Fundamenta

Guía unificada de dirección de arte, visualización financiera y pulido UX para **Fundamenta** (HTML, CSS propio con tokens en `public/css/design-system.css` y JavaScript vanilla sin frameworks pesados).

---

## 1. Principios de Dashboard Financiero (First Glance · Quiet · Wordless · Honest)

1. **First Glance (3 segundos):** El usuario debe entender el estado del mercado y detectar qué requiere atención en 3 segundos, sin pasar el cursor ni leer párrafos.
   - Flujo natural: **Resumen vivo → Qué cambió / qué destaca → Inspección rápida → Acción en 1 clic** (abrir Terminal, Fibrómetro o Mapa).
2. **Quiet (Calma visual):**
   - Superficies neutras y **un solo color de acento institucional** por vista (azul `--sig-blue`); el verde y el rojo se reservan estrictamente para variaciones reales, señales financieras o descuentos/premios.
   - Sin degradados decorativos multicolores, sin brillos neón como adorno y sin saturar tarjetas con badges repetitivos.
3. **Wordless (Cero ruido verbal):**
   - En pantallas operativas (`Operate`): nombres, cifras, unidades, variaciones y referencias cortas de 1–2 palabras (`1D`, `YTD`, `vs CETES`, `Rango 52S`).
   - **Prohibido escribir párrafos explicativos debajo de cada número o tarjeta.** Cualquier definición o fórmula vive en un `tooltip` (`title`/popover) o en una sección colapsable de metodología.
4. **Honest (Integridad numérica):**
   - Siempre `font-variant-numeric: tabular-nums` y alineación a la derecha en columnas numéricas.
   - Si falta un dato, mostrar `—` (nunca inventar `$0` ni `0.00%`).
   - El mismo dato debe coincidir exactamente en todas las tarjetas/tablas donde aparezca.
   - Nunca depender solo del color: acompañar las variaciones con signo (`+` / `−`) y etiquetas claras.

---

## 2. Identidad Visual de Referencia (GBM + TIKR + TradingView)

- **Modo Claro (Editorial limpio estilo GBM / TIKR):**
  - Aire generoso, superficies blancas puras sobre fondo gris muy suave (`--bg`), bordes sutiles (`1px solid var(--border)`), radios limpios (`12px–18px`), botones primarios en píldora y tablas densas ultra-legibles.
- **Modo Oscuro (Terminal de mercado estilo TradingView):**
  - Fondo profundo (`#0A0F18` / `#111827`), gráficas de área interactivas con degradado verde/rojo translúcido bajo la línea, paneles laterales de seguimiento con barras de **Rango del día** y **Rango 52 semanas**, y listas de índices con insignias circulares compactas.
- **Un solo protagonista visual por pantalla:**
  - En el **Inicio (`index.html`)**, el protagonista es el **Resumen de Mercado vivo** (gráfica de área interactiva + Watchlist lateral con inspección rápida), complementado por el panel tabular accionable (estilo TIKR), tarjetas limpias de pulso (Índices, FIBRAs México, Macro/Commodities), simuladores y una franja minimalista de Academia.
- **Rediseñar reemplaza, no maquilla:** Cuando se rediseña una vista, se sustituye la estructura vieja por el nuevo patrón en lugar de encimar estilos sobre tarjetas heredadas.

---

## 3. Radar Anti-Plantilla IA (Qué EVITAR siempre)

1. **No al "SaaS-card kit":** No picar toda la página en 6–8 cajas rectangulares idénticas con la misma sombra, el mismo radio y un párrafo de 3 líneas en cada una. Variar ritmo y densidad entre secciones adyacentes.
2. **No a la decoración de plantilla:**
   - Evitar poner un `EYEBROW EN MAYÚSCULAS` con rayita encima de absolutamente cada título.
   - Evitar cadenas largas de metadatos con puntos medios (`A · B · C · D`) y evitar poner flechas `→` al final de cada botón o enlace.
   - Evitar números decorativos (`1.`, `2.`, `3.`) en tarjetas que no representan una secuencia obligatoria.
3. **No usar emojis como íconos de interfaz:** Usar **SVGs limpios** (trazo `1.5px`, `16–18px`, `aria-hidden="true"`) o badges circulares tipográficos (ej. `500`, `100`, `IPC`).
4. **Copy directo y del usuario:** Verbos activos y claros (`Abrir Terminal`, `Guardar`, `Comparar`), nunca jerga interna ni relleno de marketing.
5. **Regla de edición ("quitar un accesorio"):** Antes de cerrar una pantalla, revisar qué elemento decorativo no paga renta y eliminarlo.

---

## 4. Piso Técnico Obligatorio (Stack Vanilla Fundamenta)

- **Tokens CSS primero:** Todo color, borde, sombra y radio debe venir de `public/css/design-system.css` con soporte completo para `[data-theme="light"]` y `[data-theme="dark"]` (contraste mínimo **4.5:1** en texto normal y **3:1** en texto grande/gráficas).
- **Tipografía:** `text-wrap: balance` en encabezados (`h1`, `h2`), `text-wrap: pretty` en subtítulos, cuerpo ≥ `14px`–`15.5px`, líneas ≤ `75–80ch`.
- **Interacción y Micro-animaciones:**
  - Animar únicamente `transform` y `opacity` (`≤ 200ms`, `ease-out`); nunca animar `width`, `height`, `margin` ni grandes superficies con `blur()`.
  - Respetar siempre `@media (prefers-reduced-motion: reduce)`.
  - Botones de solo ícono deben incluir `aria-label`. Targets táctiles en móvil `≥ 44×44px` en acciones primarias.
  - Nunca bloquear `paste` en inputs.
- **Estados obligatorios:** Diseñar siempre **carga (skeleton estructural que evita CLS)**, **estado vacío con 1 acción clara** y **error discreto sin romper la página**.
- **Tablas con columnas sticky:** Fondo **100% sólido opaco** en Claro y Oscuro (nunca `rgba` ni transparencias).

---

## 5. Flujo de Trabajo y Verificación Visual

1. **Definir antes de tocar código:** Pregunta principal de la pantalla, 1 protagonista visual, jerarquía de secciones y fuente de datos real (`/api/*` o `public/data/*`).
2. **Construir** sobre tokens existentes sin agregar dependencias ni librerías pesadas.
3. **Auditar con `@skill:arbitro-adversarial`:**
   - Capturas reales en escritorio (`1280px`/`1440px`) y móvil (`390px`), en **Tema Claro** y **Tema Oscuro**.
   - Verificar: `0` errores de consola, `0` `NaN`/`undefined`, `0` desborde horizontal en documento, contraste legible y que el ojo aterrice en el protagonista visual en < 3 segundos.
