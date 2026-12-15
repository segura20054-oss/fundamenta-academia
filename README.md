# Fundamenta · Academia de Análisis Fundamental

**Fundamenta** es una aplicación web educativa 100% autónoma (HTML, CSS y JavaScript puros, sin build, sin npm, sin CDN y sin servidor) diseñada para aprender **análisis fundamental** de forma rigurosa, interactiva y verificable.

> **Aviso importante:** Material estrictamente educativo. No constituye asesoría financiera, legal ni fiscal, ni recomendación de compra o venta ni precio objetivo. Todas las cifras de mercado son **fotos con fecha congeladas del proyecto** (octubre–noviembre 2026) y no se actualizan solas.

---

## Cómo abrir el sitio

1. Abre la carpeta `C:\Proyectos\Fundamenta`.
2. Haz **doble clic en `index.html`** para abrirlo directamente en tu navegador (`file://`).
3. No requiere conexión a internet para funcionar (todos los módulos de datos se cargan mediante `<script>` en `data/*.js`, evitando bloqueos CORS de `fetch` sobre archivos locales).

---

## Estructura del proyecto

```text
Fundamenta/
├── index.html            # Portada editorial, Hero Canvas interactivo, Semáforo Vivo, Efecto Lynch, Ciclo MU
├── unidad-1.html         # Nivel 1: Entender el negocio, 6 categorías (Lynch), Clasificador (12), 25 conceptos, 8 ejercicios, Examen 1
├── unidad-2.html         # Nivel 2: Radiografía del estado de resultados (12 puntos), línea histórica, Puntocom.com, Examen 2
├── radiografia.html      # Laboratorio interactivo con lente óptico arrastrable/teclado + quiz "¿Por qué cayó una empresa buena?"
├── unidad-3.html         # Nivel 3: 3 tablas y umbrales exactos, Museo de Trampas (8), 6 calculadoras, 15 artefactos, Arma tu TABLA, Examen 3
├── unidad-4.html         # Nivel 4: Historia de 2 minutos, moats, Munger, escenarios MU/GOOG/AAPL, Proyecto Final con rúbrica, Examen 4
├── laboratorio.html      # 6 fichas reales congeladas (MU, GOOG, AAPL, WDC, PLTR, META) + comparador lado a lado
├── atlas.html            # Mapa de empresas filtrable por 7 sectores (22 activas + 8 "Historial, sin refrescar")
├── noticias.html         # Noticias verificadas + filtros + "Noticia → Ejercicio" + botón RSS opcional con fallback silencioso
├── videos.html           # Videoteca curada por nivel y tema (enlaces oficiales verificados o búsquedas explícitas en YouTube)
├── glosario.html         # Glosario bilingüe SEC EDGAR (inglés → español) + guía paso a paso de sec.gov/edgar
├── examen-final.html     # Examen Final (40 preguntas, 3 intentos, repetición espaciada) + Certificado imprimible (@media print)
├── css/
│   ├── design-system.css # Sistema editorial, semáforos, modo claro/oscuro, Modo Auditor, prefers-reduced-motion, impresión
│   └── components.css    # Estilos de componentes interactivos
├── js/
│   ├── state.js          # Estado persistente (localStorage con try/catch + respaldo en memoria), XP, racha, desbloqueo
│   ├── shell.js          # Navegación global, Modo Auditor, Modo Profesor, bloqueo de niveles y footer legal
│   ├── charts.js         # Hero Canvas animado, Semáforo Vivo, Efecto Lynch SVG, Regla del Ciclo MU SVG, gráficas de fichas
│   ├── quiz-engine.js    # Motor de exámenes (6 tipos de pregunta, mezcla, pistas, repetición espaciada)
│   └── unit-ui.js        # Interacciones de unidades (clasificador, 12 hotspots, lente, calculadoras, artefactos, proyecto final)
├── data/
│   ├── cases.js          # 6 fichas completas + 22 empresas activas del Atlas + 8 historial
│   ├── concepts.js       # 100 conceptos (25 por unidad)
│   ├── exams.js          # 64 preguntas de unidad (16 × 4) + banco de 40 preguntas del Examen Final
│   ├── glosario.js       # 38 términos SEC EDGAR + guía de 5 pasos
│   ├── noticias.js       # Noticias fechadas + mini-ejercicios contables
│   ├── unit-interactives.js # Categorías, hotspots, línea histórica, casos Radiografía, Museo de Trampas, 15 artefactos
│   └── videos.js         # Videoteca curada y verificada
├── audit/                # Reportes de auditoría adversarial por ronda (ronda-1.md, ronda-2.md, ...)
└── README.md
```

---

## Cómo actualizar noticias y datos

### Actualizar `data/noticias.js`
1. Abre `data/noticias.js` con cualquier editor de texto.
2. Agrega un nuevo objeto al arreglo `NOTICIAS` siguiendo el esquema existente:
   - `id`, `title` (propio), `summary` (resumen con tus palabras), `date` (fecha exacta), `source`, `url` (verificada), `category`, `unit` (`1`–`4`), `unitLink`, `lesson` («qué lección de análisis fundamental enseña») y `exercise` (`question`, `options`, `answer`, `explanation`).
3. Guarda el archivo y recarga `noticias.html` en tu navegador.

### Actualizar `data/cases.js`
1. Verifica primero cada cifra contra el comunicado oficial en **SEC EDGAR** (`8-K Exhibit 99.1`, `10-Q` o `10-K`).
2. Actualiza siempre `dateLabel` y `snapshotNote` con la nueva fecha de corte.
3. Marca cálculos propios con `†`, matices con `*`, datos verificados con `✔`, discrepancias con `✖` y datos pendientes con `⚠`. Si un dato no existe en fuente confiable, escribe `"no disponible"`.

---

## Fuentes y fechas de corte

- **Micron Technology (MU):** Comunicado oficial FQ4/FY26 (30-sep-2026), extractos 10-K FY21–FY26 (SEC EDGAR), Stocklake cierre 3-nov-2026, Reuters / TrendForce (29-oct a 3-nov-2026).
- **Alphabet Inc. (GOOG):** Comunicados 8-K/10-Q T4-2025 (4-feb-2026), T2-2026 (22-jul-2026) y T3-2026 (28-oct-2026), Stocklake cierre 30-oct-2026, MarketScreener, AlphaSense, Investing.com, Vested.
- **Apple Inc. (AAPL):** Form 8-K Exhibit 99.1 Q4 FY26 (2-nov-2026, cierre fiscal 26-sep-2026, SEC EDGAR) y notas de cierre 2-nov-2026.
- **Western Digital (WDC):** Notas congeladas T1 FY27 (22-oct-2026) y referencia de escisión de Sandisk (feb-2025).
- **Palantir Technologies (PLTR):** Form 8-K Exhibit 99.1 Q3 2026 (2-nov-2026, cierre 30-sep-2026, SEC EDGAR) y referencia de valuación RBC.
- **Meta Platforms (META):** Notas congeladas T3 2026 (22-oct-2026).
- **NVIDIA (NVDA) y Sandisk (SNDK):** Form 8-K Exhibit 99.1 Q3 FY27 (17-nov-2026) y Q1 FY27 (29-oct-2026), SEC EDGAR.
- **Contexto macro (noviembre 2026):** Reporte de Estabilidad Financiera de la Reserva Federal (nov-2026) y cobertura financiera Reuters/CNBC sobre capex IA (~$800B) y tasas del Tesoro (>5%).
- **Referencias educativas (paráfrasis):** Peter Lynch (*One Up on Wall Street*), Charlie Munger (*Poor Charlie's Almanack* y charla en Harvard 1995), Aswath Damodaran (NYU Stern), Khan Academy, Investopedia, CNBC Warren Buffett Archive y SEC EDGAR.
