---
name: corte-trimestral-fibras
description: >-
  Guía paso a paso para actualizar el corte trimestral (4T26, 1T27, etc.) del
  Fibrómetro Consolidado (16 FIBRAs mexicanas en public/data/fibras-base.json)
  usando reportes oficiales BMV/BIVA/AMEFIBRA y cotizaciones en vivo de Yahoo
  Finance sin introducir cifras inventadas ni distorsiones fiscales.
---

# Actualización Trimestral de FIBRAs (BMV / BIVA)

Activar este skill cuando el usuario pida actualizar los datos operativos y fiscales de `fibras.html` al cierre de un nuevo trimestre (ej. `4T26`, `1T27`).

## 1. Recopilación de datos oficiales (sin inventar)
Para las 16 emisoras de `public/data/fibras-base.json`:
1. Consultar reportes trimestrales oficiales en BMV/BIVA/Relación con Inversionistas (`Ingresos`, `NOI`, `FFO/AFFO` en millones de MXN, `Ocupación %`, `LTV %`, `ABR`).
2. Verificar los **Avisos a Tenedores** para el desglose fiscal exacto por CBFI:
   - `rf_cbfi`: porción de **Resultado Fiscal** (sujeta a retención automática de 30% ISR).
   - `rc_cbfi`: porción de **Reembolso de Capital** (0% retención inmediata).
   - **Emisoras de pago mensual (`FMTY14`, etc.):** Capturar la **suma trimestral de los 3 meses** para que `Yield Trim. × 4` sea homogéneo y conservar `"pago_mensual": true`.
3. Si alguna métrica aún no ha sido publicada por la emisora, colocar `null` (nunca estimarla ni copiar datos de un año distinto sin avisar).

## 2. Reglas de control de calidad
- Marcar `"es_extraordinario": true` en cualquier FIBRA que pague una distribución atípica extraordinaria (ej. venta de portafolio / reembolso masivo) para que el interruptor de exclusión mantenga limpia la mediana sectorial y la escala de barras.
- Mantener `segmentos_filtro` como arreglo multi-etiqueta en emisoras híbridas (`FIBRAHD15`, `FMTY14`, `FIBRAMQ12`).
- Actualizar `metadata.periodo` (ej. `"4T26"`) y la etiqueta del hero en `public/fibras.html`.
- Verificar que todos los tickers `.MX` siguen respondiendo en `/api/fibras?fresh=1`.

## 3. Validación y despliegue
1. Ejecutar `fnm exec --using=lts-latest node scripts/smoke-test.mjs` para validar JSON y sintaxis.
2. Seguir el skill `arbitro-adversarial` (Ronda N) y luego `deploy-fundamenta`.
