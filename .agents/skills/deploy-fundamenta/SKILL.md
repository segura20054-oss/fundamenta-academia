---
name: deploy-fundamenta
description: >-
  Procedimiento seguro de commit, push a GitHub main y verificación en vivo en
  Netlify para Fundamenta. Usar cada vez que una ronda de auditoría adversarial
  haya sido aprobada y se vaya a publicar a producción.
---

# Despliegue Seguro de Fundamenta (GitHub + Netlify)

Sigue estos pasos en orden exacto después de aprobar el skill `arbitro-adversarial`:

## 1. Validación previa al commit
1. Confirmar que `scripts/dev-server.mjs` local fue detenido.
2. Ejecutar verificación sintáctica y de integridad:
   ```powershell
   $env:Path = [System.Environment]::GetEnvironmentVariable('Path','User') + ';' + [System.Environment]::GetEnvironmentVariable('Path','Machine')
   Set-Location C:\Proyectos\Fundamenta
   fnm exec --using=lts-latest node scripts/smoke-test.mjs
   ```
3. **Regla de caché:** Si cambiaste algún campo o cálculo de `/api/stock` o `/api/fibras`, verificar que `PREFIX` en `public/js/data-normalizer.js` fue incrementado (`fund_cache_vN:`).
4. **Regla de secretos:** Confirmar que `git ls-files .env` no devuelve salida alguna.

## 2. Commit y Push
1. Agregar explícitamente los archivos modificados/nuevos (incluyendo `audit/ronda-N.md`), nunca `git add -A` ciego si existen archivos temporales.
2. Hacer `git commit -m "<tipo>(<modulo>): <resumen claro> (Ronda N)"`.
3. Hacer `git push origin main` (Netlify desplegará automáticamente desde `main`).

## 3. Verificación en producción (Netlify)
1. Esperar ~25 segundos usando la herramienta `schedule` (nunca `sleep` en shell).
2. Comprobar en vivo contra `https://fundamenta-academia.netlify.app`:
   - `HTTP 200` de la página/archivo JS actualizado (con `?v=Date.now()` para saltar caché).
   - Respuesta JSON válida y campos nuevos en el endpoint serverless afectado (`/api/stock?ticker=MU&fresh=1`, `/api/fibras?fresh=1`, `/api/sec-13f`, etc.).
3. Reportar al usuario el hash del commit, puntajes finales de la ronda y el enlace en vivo (recordando `Ctrl + F5` si tenía la pestaña abierta).
