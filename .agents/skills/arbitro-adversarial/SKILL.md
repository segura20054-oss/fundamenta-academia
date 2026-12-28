---
name: arbitro-adversarial
description: >-
  Ejecuta la auditoría adversarial obligatoria de 4 perfiles (Auditor Financiero,
  Auditor de Diseño, Auditor de UX y Accesibilidad, Estudiante Hostil) sobre
  Fundamenta en navegador real (1440x900 Claro y 360x780 Oscuro) y genera el
  reporte audit/ronda-N.md. Usar siempre antes de dar por terminado o desplegar
  cualquier cambio en la página.
---

# Árbitro Adversarial de Fundamenta (4 Auditores)

Usa este procedimiento al finalizar cada nueva función, corrección o módulo de Fundamenta.

## 1. Pre-vuelo rápido
1. Ejecuta el smoke test local:
   ```powershell
   $env:Path = [System.Environment]::GetEnvironmentVariable('Path','User') + ';' + [System.Environment]::GetEnvironmentVariable('Path','Machine')
   fnm exec --using=lts-latest node scripts/smoke-test.mjs
   ```
2. Inicia `scripts/dev-server.mjs` en `http://127.0.0.1:8888` como proceso daemon (en Windows fuera del sandbox para que el navegador pueda conectar).

## 2. Auditoría en vivo en navegador
Lanza o reutiliza el subagente `browser` (o Chrome DevTools) probando en:
- **Escritorio `1440×900` (Tema Claro)** con `sessionStorage` limpio.
- **Móvil `360×780` (Tema Oscuro)** verificando `document.documentElement.scrollWidth <= 360` (`0px` overflow horizontal).

Evalúa estrictamente los **4 perfiles**:
1. **Auditor Financiero:** Exactitud matemática, fórmulas transparentes, `0` `NaN`/`Infinity`, bancos protegidos (`JPM`), ADRs con FX (`TSM`), ciclos CapEx (`AMZN`), 13F sin mezclar `SH`/`CALL`/`PUT`, FIBRAs `ISR 30% RF` vs `0% RC`, y cero recomendaciones de compra/venta inventadas.
2. **Auditor de Diseño:** Jerarquía visual, contraste Claro/Oscuro, `0` textos/botones/SVG cortados o encimados, columnas sticky 100% opacas al scrollear horizontalmente.
3. **Auditor de UX y Accesibilidad:** Flujos reversibles, `aria-pressed`/`aria-selected`/`aria-label`, persistencia tras `F5` si aplica, `0` errores JS en consola y `0` HTTP `>= 400`.
4. **Estudiante Hostil:** Pruebas destructivas (entradas vacías/extremas, filtros con 0 resultados, cambio rápido de pestañas/rangos/modos, `F5`, scroll horizontal agresivo en `360px`).

## 3. Criterio de aprobación y reporte
- **Umbral obligatorio:** Todos los auditores **≥ 9.0 / 10**, `0` hallazgos críticos abiertos, `0` errores JS, `0` HTTP `>= 400`, `0px` overflow móvil.
- Si algún auditor puntúa `< 9.0 / 10`, corregir **todos** los hallazgos y ejecutar una re-verificación (`Ronda Nb`) hasta aprobar.
- Detener el servidor local (`dev-server.mjs`) al aprobar.
- Guardar el reporte en `C:\Proyectos\Fundamenta\audit\ronda-N.md` (incrementando `N` sobre el último archivo en `audit/`) con: alcance, archivos modificados, hallazgos resueltos, evidencia verificada y tabla de puntajes `/10`.
