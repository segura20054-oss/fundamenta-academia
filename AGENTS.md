# Fundamenta — Reglas Permanentes del Proyecto

Proyecto web **Fundamenta** (`C:\Proyectos\Fundamenta`): Suite profesional de análisis bursátil (EE. UU. + BMV México + FIBRAs + 13F Smart Money) y Academia Financiera (50% / 50%).

- **Repositorio:** `https://github.com/segura20054-oss/fundamenta-academia` (rama `main`)
- **Producción (Netlify):** `https://fundamenta-academia.netlify.app` (`siteId: 9ef885c2-11b6-4609-81b1-b1e2689d425f`)
- **Stack:** HTML5 + CSS3 modular (`design-system.css`, `components.css`, `terminal.css`, `fibras.css`) + Vanilla JS + SVG interactivo + Netlify Functions (`.mjs`) en Node.js. **No introducir React, Tailwind ni bundlers pesados** salvo solicitud explícita.

---

## 1. Flujo de Trabajo Obligatorio (Loop + Árbitro Adversarial)

En **CADA** cambio sobre la página, ejecutar obligatoriamente:
`PLANIFICA -> CONSTRUYE -> SMOKE TEST -> PRUEBA EN NAVEGADOR -> AUDITA ADVERSARIALMENTE -> CORRIGE -> DESPLIEGA Y VERIFICA EN VIVO`

- Antes de dar por terminada cualquier tarea, activar el skill **`arbitro-adversarial`** y aprobar con los **4 auditores ≥ 9/10** (`Auditor Financiero`, `Auditor de Diseño`, `Auditor de UX y Accesibilidad`, `Estudiante Hostil`), `0` errores JS en consola, `0` HTTP `>= 400`, `0px` de overflow móvil en `360×780`, y guardar el reporte en `audit/ronda-N.md`.
- Antes de subir a producción, seguir el skill **`deploy-fundamenta`**.

---

## 2. Entorno Local (Windows + PowerShell + Node via `fnm`)

- Siempre ejecutar Node vía `fnm`:
  ```powershell
  $env:Path = [System.Environment]::GetEnvironmentVariable('Path','User') + ';' + [System.Environment]::GetEnvironmentVariable('Path','Machine')
  fnm exec --using=lts-latest node ...
  ```
- Servidor local de desarrollo: `fnm exec --using=lts-latest node scripts/dev-server.mjs` en `http://127.0.0.1:8888` (registrar toda nueva Netlify Function también en `apiRoutes` dentro de `scripts/dev-server.mjs`).
- Smoke test rápido antes de abrir navegador: `fnm exec --using=lts-latest node scripts/smoke-test.mjs` (o con `--live` cuando `dev-server.mjs` esté corriendo).
- Nunca envolver scripts de PowerShell con `$variables` dentro de `powershell -Command "..."` con comillas dobles; usar comandos directos o scripts `.mjs`.

---

## 3. Integridad Financiera y Reglas Anti-Regresión

1. **Nunca inventar datos ni emitir recomendaciones de compra/venta:** Mostrar `N/D` o `—` cuando falte un dato; etiquetar consenso externo (analistas/Monex/Yahoo) y DCF como referencias cuantitativas ilustrativas.
2. **FCF GAAP real y ciclos de CapEx (`stock.mjs` / `metrics50.mjs`):**
   - Priorizar siempre FCF GAAP de estados financieros (`OCF − CapEx`) antes que `financialData.freeCashflow` de Yahoo.
   - En `mergeSeries(primary, secondary)` cruzar periodos SEC/Yahoo por **proximidad ≤ 20 días** (tolera calendarios 52/53 semanas como `2026-09-03` vs `2026-08-31`) y derivar `epsDiluted` Q4 si falta.
   - En ADRs extranjeros (`financialCurrency !== currency`, ej. `TSM` en `TWD` → `USD`), convertir flujos y balance con `finToQuoteFx`.
   - En ciclos expansivos de CapEx (`CapEx > 1.3× D&A`, `NOPAT > 0`, `FCF < 65% NOPAT`), aplicar *Owner Earnings* (`OCF − CapEx Mant.`, tope `85% NOPAT`) en el DCF dejando intacto el FCF GAAP contable en las 50 métricas.
3. **Bancos y financieras (`isFinancialSector`):** Mostrar `N/A (Sector financiero)` en Altman Z-Score y CCC, y guardia bancaria en DCF.
4. **SEC EDGAR 13F (`sec-13f.mjs`):** Enviar siempre `User-Agent: FundamentaAcademia contacto@fundamenta.app`, separar estrictamente `SH`, `CALL` y `PUT` (`<putCall>`), y auto-escalar `×1000` si el precio implícito mediano es `< $0.85`.
5. **FIBRAs México (`fibras.mjs` / `fibras.js`):** Régimen fiscal `ISR = RF × 0.30`, `RC` libre de retención inmediata (`0%`), `segmentos_filtro` como arreglo multi-etiqueta, y toggle de exclusión de extraordinarios (`FIBRAUP18`) activado por defecto.
6. **Caché frontend (`public/js/data-normalizer.js`):** Siempre incrementar el prefijo `PREFIX` (`fund_cache_vN:`) cuando cambie la estructura o matemática de `/api/stock` o `/api/fibras`.

---

## 4. Diseño, UX y Seguridad

- **Temas Claro y Oscuro:** Validar ambos temas en `1440×900` y `360×780`.
- **Columnas sticky en tablas:** Usar siempre colores hex **100% opacos** (nunca `rgba` ni `color-mix` con alpha) en `th:first-child` y `td:first-child` (incluyendo filas seleccionadas) para evitar sangrado al hacer scroll horizontal.
- **Accesibilidad:** `aria-pressed` / `aria-selected` en botones toggle/pestañas, `aria-label` descriptivos en controles de icono/fecha, y `0px` de overflow horizontal en `360px`.
- **Secretos:** **Nunca** hacer `git add .env`, nunca exponer `FINNHUB_API_KEY` o `FMP_API_KEY` en `public/`, y comprobar siempre que `git ls-files .env` devuelva vacío antes de hacer `commit`.
- **Modo Profesor (Academia):** Contraseña configurada `Profesor05` (desbloquea unidades y marca respuestas correctas solo cuando está activo).
- **Skills del proyecto (`.agents/skills/`):** `arbitro-adversarial`, `deploy-fundamenta`, `corte-trimestral-fibras` y `diseno-fintech-fundamenta`.
