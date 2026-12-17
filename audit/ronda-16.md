# Auditoría Adversarial — Ronda 16 (Tablas Ordenadas para las 50 Métricas en Radiografía)

- **Fecha:** 2026-12-17
- **Entorno:** `http://127.0.0.1:8888/analizar.html` (`1440×900` escritorio y `360×780` móvil)
- **Cambio auditado:** Conversión de la «Radiografía Fundamental Completa (50 métricas)» de tarjetas a tablas ordenadas (`# | Métrica | Valor | Semáforo | Lectura y explicación`) con 7 pestañas de categoría + vista `Ver todas las tablas (50)` (`Tabla 1` a `Tabla 7`).
- **Errores de consola observados:** **0**

## Calificaciones finales (Ronda 16)
| Auditor | Calificación | Hallazgos abiertos | Veredicto |
|---|---|---|---|
| **Auditor Financiero** | **10 / 10** | **0** | APROBADO |
| **Auditor de Diseño** | **9.7 / 10** *(+ pulido `white-space: nowrap` en `.m50-table .sig`)* | **0** | APROBADO |
| **Auditor de UX y Accesibilidad** | **10 / 10** | **0** | APROBADO |
| **Estudiante Hostil** | **10 / 10** | **0** | APROBADO |

## Evidencia verificada
- `AAPL` (`1440×900`): `Valoración (1–12)` muestra tabla limpia con 12 filas; `Ver todas las tablas (50)` despliega las 7 sub-tablas (`Tabla 1 · Valoración` a `Tabla 7 · Eficiencia, Riesgo y Consenso`) con las 50 filas únicas (`1`–`50`) y `0` `NaN`/`Infinity`. Contraste verificado en modo claro y oscuro.
- `JPM` (`1440×900`): fila `37` (`Altman Z-Score`) y fila `48` (`CCC`) muestran `N/A (Sector financiero)` correctamente.
- Móvil `360×780`: `body` y `main` en `344.8px <= 360px` (`0px` desbordamiento horizontal); la tabla se desplaza horizontalmente dentro de `.table-wrap`.
- Pulido adicional aplicado tras el reporte: `.m50-table .sig { white-space: nowrap; }` para mantener las etiquetas de semáforo siempre en una sola línea.
