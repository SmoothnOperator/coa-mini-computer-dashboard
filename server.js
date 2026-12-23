import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.map': 'application/json'
};

const STATIC_ASSET_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.webp',
  '.txt',
  '.xml',
  '.map'
]);

function logJson(level, payload) {
  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    ...payload
  });
  if (level === 'error') {
    console.error(entry);
  } else {
    console.log(entry);
  }
}

const server = http.createServer((req, res) => {
  const startNs = process.hrtime.bigint();
  const rawPath = (req.url || '/').split('?')[0];

  res.on('finish', () => {
    const durationMs = Math.round(Number(process.hrtime.bigint() - startNs) / 1e4) / 100;
    const level = res.statusCode >= 500 ? 'error' : 'info';
    logJson(level, {
      method: req.method || 'GET',
      path: rawPath,
      status: res.statusCode,
      durationMs
    });
  });

  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
  );
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  let reqPath;
  try {
    reqPath = decodeURI(rawPath);
  } catch {
    res.writeHead(400, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache'
    });
    res.end('400 Bad Request');
    return;
  }

  if (reqPath === '/health' && (req.method === 'GET' || req.method === 'HEAD')) {
    const body = JSON.stringify({
      status: 'ok',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString()
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache'
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }

  if (reqPath === '/') reqPath = '/index.html';

  const resolvedDistDir = path.resolve(DIST_DIR);
  const indexHtmlPath = path.join(resolvedDistDir, 'index.html');
  const safeRelativePath = reqPath.replace(/^[/\\]+/, '');
  let filePath = path.resolve(resolvedDistDir, safeRelativePath);

  // Security: prevent directory traversal
  if (filePath !== resolvedDistDir && !filePath.startsWith(resolvedDistDir + path.sep)) {
    res.writeHead(403, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache'
    });
    res.end('403 Forbidden');
    return;
  }

  const reqExt = path.extname(reqPath).toLowerCase();
  const isMissingOrDir = !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory();

  if (isMissingOrDir) {
    // Return 404 for missing static assets instead of SPA HTML fallback
    if (reqPath.startsWith('/assets/') || STATIC_ASSET_EXTENSIONS.has(reqExt)) {
      res.writeHead(404, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache'
      });
      res.end('404 Not Found');
      return;
    }
    // SPA fallback for extensionless page routes
    filePath = indexHtmlPath;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  let cacheControl = 'public, max-age=3600';
  if (filePath === indexHtmlPath) {
    cacheControl = 'no-cache';
  } else if (reqPath.startsWith('/assets/')) {
    cacheControl = 'public, max-age=31536000, immutable';
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      logJson('error', {
        method: req.method || 'GET',
        path: rawPath,
        status: 500,
        error: err.message
      });
      res.writeHead(500, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache'
      });
      res.end('500 Internal Server Error');
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': cacheControl
      });
      res.end(content);
    }
  });
});

function startServer(portToUse = PORT) {
  return server.listen(portToUse, () => {
    const address = server.address();
    const activePort = typeof address === 'object' && address ? address.port : portToUse;
    logJson('info', {
      event: 'server_started',
      port: activePort,
      url: `http://localhost:${activePort}`
    });
  });
}

const isMainModule = Boolean(process.argv[1]) && path.resolve(process.argv[1]) === __filename;

server.on('error', (err) => {
  if (isMainModule && err.code === 'EADDRINUSE') {
    const nextPort = PORT + 1;
    logJson('info', { event: 'port_in_use_retry', nextPort });
    startServer(nextPort);
  } else {
    logJson('error', { event: 'server_error', error: err.message });
  }
});

if (isMainModule) {
  startServer(PORT);
}

export { server, startServer };
