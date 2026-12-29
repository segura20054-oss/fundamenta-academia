/* ==========================================================================
   FUNDAMENTA · Smoke Test Automático (Sintaxis, JSON, Seguridad y APIs)
   Uso:
     node scripts/smoke-test.mjs           (rápido, sin red: sintaxis + JSON + secretos)
     node scripts/smoke-test.mjs --live    (además prueba http://127.0.0.1:8888)
     node scripts/smoke-test.mjs --prod    (además prueba https://fundamenta-academia.netlify.app)
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const baseUrl = args.has('--prod')
  ? 'https://fundamenta-academia.netlify.app'
  : (args.has('--live') ? 'http://127.0.0.1:8888' : null);

let passed = 0;
let failed = 0;

function ok(msg) {
  passed++;
  console.log(`  [PASS] ${msg}`);
}
function fail(msg) {
  failed++;
  console.error(`  [FAIL] ${msg}`);
}

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, exts, out);
    else if (exts.includes(path.extname(ent.name).toLowerCase())) out.push(full);
  }
  return out;
}

console.log('\n=== FUNDAMENTA · SMOKE TEST ===');

// 1. Sintaxis JS/MJS en public/js, netlify/functions y scripts
console.log('\n1) Sintaxis JS/MJS:');
const jsFiles = [
  ...walkFiles(path.join(ROOT, 'public', 'js'), ['.js', '.mjs']),
  ...walkFiles(path.join(ROOT, 'netlify', 'functions'), ['.js', '.mjs']),
  ...walkFiles(path.join(ROOT, 'scripts'), ['.js', '.mjs'])
];
let syntaxErrs = 0;
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    syntaxErrs++;
    fail(`Error de sintaxis en ${path.relative(ROOT, f)}: ${e.stderr?.toString().trim() || e.message}`);
  }
}
if (syntaxErrs === 0) ok(`${jsFiles.length} archivos .js/.mjs validados sin errores de sintaxis.`);

// 2. Integridad de JSONs en public/data
console.log('\n2) Archivos JSON en public/data/:');
const jsonFiles = walkFiles(path.join(ROOT, 'public', 'data'), ['.json']);
for (const f of jsonFiles) {
  const rel = path.relative(ROOT, f);
  try {
    const parsed = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (path.basename(f) === 'fibras-base.json') {
      const list = parsed.fibras || [];
      const bad = list.filter((x) => !x.ticker || !Array.isArray(x.segmentos_filtro) || x.rf_cbfi < 0 || x.rc_cbfi < 0);
      if (list.length < 23 || bad.length > 0) fail(`${rel}: estructura inválida (${list.length} filas, ${bad.length} inválidas)`);
      else ok(`${rel} (${list.length} FIBRAs y FIBRAs E válidas)`);
    } else {
      ok(`${rel} (JSON válido)`);
    }
  } catch (e) {
    fail(`${rel}: JSON inválido (${e.message})`);
  }
}

// 3. Guardias de seguridad (sin .env en git ni llaves expuestas en public/)
console.log('\n3) Seguridad y Secretos:');
try {
  const trackedEnv = execFileSync('git', ['ls-files', '.env'], { cwd: ROOT, encoding: 'utf8' }).trim();
  if (trackedEnv) fail(`.env está rastreado en Git: ${trackedEnv}`);
  else ok('git ls-files .env vacío (sin secretos rastreados).');
} catch {
  ok('Verificación git omitida (git no disponible en este entorno).');
}

const publicFiles = walkFiles(path.join(ROOT, 'public'), ['.html', '.js', '.css', '.json']);
let secretHits = 0;
for (const f of publicFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/FINNHUB_API_KEY\s*[:=]\s*['"][A-Za-z0-9]{15,}['"]|FMP_API_KEY\s*[:=]\s*['"][A-Za-z0-9]{15,}['"]/.test(txt)) {
    secretHits++;
    fail(`Posible clave API hardcodeada en ${path.relative(ROOT, f)}`);
  }
}
if (secretHits === 0) ok(`${publicFiles.length} archivos en public/ limpios de claves API.`);

// 4. Pruebas opcionales de endpoints en vivo (--live o --prod)
if (baseUrl) {
  console.log(`\n4) Endpoints en vivo (${baseUrl}):`);
  const checkJson = async (label, relUrl, assertFn) => {
    try {
      const r = await fetch(`${baseUrl}${relUrl}`);
      if (!r.ok) { fail(`${label}: HTTP ${r.status}`); return; }
      const d = await r.json();
      const msg = assertFn(d);
      if (msg === true) ok(label);
      else fail(`${label}: ${msg}`);
    } catch (e) {
      fail(`${label}: ${e.message}`);
    }
  };

  await checkJson('GET /api/stock?ticker=MU', '/api/stock?ticker=MU', (d) => {
    const q9 = (d.financials?.quarterly || []).find((q) => q.period === '2026-09-03');
    if (!d.quote?.price) return 'sin precio';
    if (!q9 || !q9.revenue) return 'falta Q4 2026-09-03';
    if (!(d.metrics50?.flat?.fcf > 0)) return 'FCF inválido';
    return true;
  });

  await checkJson('GET /api/stock?ticker=JPM (guardia bancaria)', '/api/stock?ticker=JPM', (d) => {
    if (!d.metrics50?.flat?.isFinancial) return 'isFinancial debe ser true';
    return true;
  });

  await checkJson('GET /api/stock?ticker=AMZN (Owner Earnings CapEx)', '/api/stock?ticker=AMZN', (d) => {
    if (!d.metrics50?.flat?.dcfIsCapexCycle) return 'debe detectar ciclo CapEx';
    if (!(d.metrics50?.flat?.dcfFcfBase > 0)) return 'dcfFcfBase debe ser > 0';
    return true;
  });

  await checkJson('GET /api/fibras (23 FIBRAs BMV + Benchmarks)', '/api/fibras', (d) => {
    if ((d.loadedCount || 0) < 20) return `solo ${d.loadedCount} precios cargados`;
    if (!d.benchmarks?.ipc?.price || !d.benchmarks?.usdMxn?.price) return 'faltan benchmarks IPC/USD';
    return true;
  });

  await checkJson('GET /api/heatmap?index=dow30&tf=1y (escala % 1A)', '/api/heatmap?index=dow30&tf=1y', (d) => {
    const items = d.items || [];
    if (items.length < 25) return `solo ${items.length} emisoras`;
    const crazy = items.find((x) => Math.abs(x.changePct) > 400);
    if (crazy) return `porcentaje fuera de escala: ${crazy.symbol} ${crazy.changePct}%`;
    return true;
  });

  await checkJson('GET /api/market-overview (Inicio en vivo)', '/api/market-overview', (d) => {
    if ((d.indices || []).length < 5) return 'faltan índices';
    if ((d.macro || []).length < 4) return 'faltan datos macro';
    if (!d.sparks?.fibraIdx?.points?.length) return 'falta sparkline FIBRAs';
    return true;
  });

  await checkJson('GET /api/sec-13f (Top 10 fondos)', '/api/sec-13f', (d) => {
    if ((d.funds || []).length < 10) return 'menos de 10 fondos 13F';
    return true;
  });
}

console.log(`\nResultado: ${passed} PASS · ${failed} FAIL\n`);
process.exit(failed > 0 ? 1 : 0);
