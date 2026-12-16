# Auditoría Adversarial — Ronda 13 (Verificación Final y Cierre Institucional)

- **Fecha:** 2026-12-15
- **Entorno:** `http://127.0.0.1:8888` (`1440×900` escritorio y `360×780` móvil)
- **Errores de consola observados:** **0** en todas las rutas auditadas (`/`, `/analizar.html`, `/mapa.html`, `/watchlist.html`, `/comparador.html`, `/academia.html`, `/unidad-1.html`).

## Calificaciones finales (Ronda 13 / 13b)
| Auditor | Calificación | Hallazgos abiertos | Veredicto |
|---|---|---|---|
| **Auditor Financiero** | **10 / 10** | **0** | APROBADO |
| **Auditor de Diseño** | **10 / 10** | **0** | APROBADO |
| **Auditor de UX y Accesibilidad** | **10 / 10** | **0** | APROBADO |
| **Estudiante Hostil** | **10 / 10** | **0** | APROBADO |

## Evidencia verificada en navegador
1. **Portada 50/50 (`index.html`)**:
   - Cinta `#home-market-strip` con 9 índices globales en vivo (`S&P 500`, `Nasdaq 100`, `Dow Jones 30`, `S&P/BMV IPC`, etc.).
   - Tarjeta derecha de Academia (`#home-levels-preview`) muestra los 4 niveles con estado de desbloqueo real.
   - Buscador principal `#home-search-input`: al escribir `CAVA` abre autocomplete y al enviar navega a `/analizar.html?ticker=CAVA`.
   - Calculadora Pestaña 1 (Investor.gov): `$129,469.30` (default) y `$96,886.76` (mensual `$200`, `$46,000` aportado, `$50,886.76` interés); Pestaña 2 (`Renta variable histórica`) carga 7 series (`AAPL`, `GOOG`, `MSFT`, `NVDA`, `MU`, `META`, `SPY`) y grafica 2 líneas (`$26,003.02`, `+17.7%` CAGR) sin errores.
   - Móvil `360×780`: ancho `344.8px`, `0px` de desbordamiento horizontal y menú hamburguesa limpio de 6 secciones.
2. **Terminal Financiero (`analizar.html`)**:
   - Directorio `+10,450` (`S&P 500 (503)`, `Nasdaq 100 (101)`, `BMV México (107)`, `Todo EE. UU. (+10,400)`, `Índices y ADRs Mundo`) filtra por sector, texto, pagina y carga emisoras como `FUNO11.MX` y `CAVA`.
   - Símbolos de índice (`^MXX`) renderizan cotización en `pts`, tarjeta `Estadísticas del índice` y solo pestañas aplicables (`Resumen` y `Noticias`).
   - Al buscar `AAPL` y presionar `Enter`, `#term-search-dd` se cierra por completo (`isVisible: false`, sin clase `.open`) y las 5 pestañas (`Resumen`, `Finanzas`, `Competidores`, `Valuación`, `Resultados y Noticias`) quedan 100% visibles y sin obstrucciones.
   - Cero etiquetas `"Estilo TIKR/Companio/InvestingPro/Finviz"`, cero cabeceras ruidosas de fuentes y cero banners amarillos en herramientas de análisis.
3. **Mapa de Mercado (`mapa.html`)**:
   - Los 6 universos completos (`503`, `101`, `30`, `107`, `25`, `61`) cargan treemaps interactivos.
   - `Índices País (25)` muestra exactamente **`25`** índices en vivo, incluyendo `FTSEMIB.MI` (`FTSE MIB 40 (Italia)`).
   - `#hm-zoom-reset` permanece completamente oculto (`display: none`) sin zoom activo y se oculta limpiamente al cambiar de pestaña.
4. **Watchlist y Comparador (`watchlist.html`, `comparador.html`)**:
   - Contraste AAA/AA verificado en modo claro (`#FFFFFF` / `#0F172A`, `#EDF1F7` / `#334155`) y modo oscuro (`#1E293B` / `#F8FAFC`, `#2563EB` / `#FFFFFF`) en todos los botones y encabezados de tabla.
   - Símbolos inválidos en `localStorage` (`ZZZZZZ999`, `IMGSRCXONERRORALERT1`) se muestran en el aviso `"Sin cotización disponible"` y se eliminan en 1 clic con `"Quitar sin cotización"`, sincronizando el contador `(5)` con las 5 filas reales.
5. **Academia (`academia.html`, `unidad-1.html`, `unidad-2.html`)**:
   - Sub-barra `.academy-subbar` exclusiva de las páginas de la Academia.
   - En móvil `360×780`, `unidad-1.html` mide `344.8px` (`0px` overflow) y `.academy-subbar-ctrls` se oculta limpiamente.
   - Contraseña docente (`Profesor05`) desbloquea Niveles 2–4 y rechaza contraseñas inválidas.
