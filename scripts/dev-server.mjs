/* ==========================================================================
   FUNDAMENTA 2.0 · Servidor Local de Desarrollo (sin dependencias externas)
   Sirve public/ y ejecuta localmente las Netlify Functions de netlify/functions/
   Carga automáticamente variables de .env si existe.
   ========================================================================== */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 8888);

// Cargar .env local si existe (sin sobrescribir env vars ya definidas)
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const apiRoutes = {
  '/api/health': () => import('../netlify/functions/health.mjs'),
  '/api/search': () => import('../netlify/functions/search.mjs'),
  '/api/chart': () => import('../netlify/functions/chart.mjs'),
  '/api/stock': () => import('../netlify/functions/stock.mjs'),
  '/api/heatmap': () => import('../netlify/functions/heatmap.mjs'),
  '/api/watchlist': () => import('../netlify/functions/watchlist.mjs'),
  '/api/calendar': () => import('../netlify/functions/calendar.mjs'),
  '/api/compare': () => import('../netlify/functions/compare.mjs'),
  '/api/directory': () => import('../netlify/functions/directory.mjs'),
  '/api/peers': () => import('../netlify/functions/peers.mjs'),
  '/api/sec-13f': () => import('../netlify/functions/sec-13f.mjs'),
  '/api/fibras': () => import('../netlify/functions/fibras.mjs'),
  '/api/market-overview': () => import('../netlify/functions/market-overview.mjs')
};

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    const pathname = reqUrl.pathname;

    // 1. Netlify Functions (/api/*)
    if (apiRoutes[pathname]) {
      const mod = await apiRoutes[pathname]();
      const webReq = new Request(reqUrl.toString(), {
        method: req.method,
        headers: req.headers
      });
      const webRes = await mod.default(webReq, {});
      res.statusCode = webRes.status;
      webRes.headers.forEach((v, k) => res.setHeader(k, v));
      const buf = Buffer.from(await webRes.arrayBuffer());
      res.end(buf);
      return;
    }

    // 2. Archivos estáticos en public/
    const cleanRel = decodeURIComponent(pathname === '/' ? '/index.html' : pathname).replace(/^\/+/, '');
    let filePath = path.join(PUBLIC_DIR, cleanRel);
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      if (fs.existsSync(filePath + '.html')) filePath += '.html';
      else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Error interno en dev-server', detail: err?.message }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`READY http://127.0.0.1:${PORT}/`);
});
