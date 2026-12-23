import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { server } from '../server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const distIndexPath = path.join(distDir, 'index.html');

function requestRaw(port, reqPath, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8')
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

describe('COA Mini-Computer Production Server', () => {
  let port;
  let createdTempDist = false;
  let createdTempIndex = false;

  before(async () => {
    if (!fs.existsSync(distDir)) {
      fs.mkdirSync(distDir, { recursive: true });
      createdTempDist = true;
    }
    if (!fs.existsSync(distIndexPath)) {
      fs.writeFileSync(distIndexPath, '<!doctype html><html lang="en"><body><div id="root"></div></body></html>');
      createdTempIndex = true;
    }
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        port = addr.port;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    if (createdTempIndex && fs.existsSync(distIndexPath)) {
      fs.unlinkSync(distIndexPath);
    }
    if (createdTempDist && fs.existsSync(distDir)) {
      fs.rmdirSync(distDir);
    }
  });

  it('GET /health returns 200 with ok status and no-cache header', async () => {
    const res = await requestRaw(port, '/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers['cache-control'], 'no-cache');
    assert.match(res.headers['content-type'], /application\/json/);
    const data = JSON.parse(res.body);
    assert.equal(data.status, 'ok');
    assert.equal(typeof data.uptimeSeconds, 'number');
    assert.ok(!Number.isNaN(Date.parse(data.timestamp)));
  });

  it('GET / returns 200 with Cache-Control and security headers', async () => {
    const res = await requestRaw(port, '/');
    assert.equal(res.status, 200);
    assert.equal(res.headers['cache-control'], 'no-cache');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(res.headers['referrer-policy'], 'strict-origin-when-cross-origin');
    assert.equal(
      res.headers['content-security-policy'],
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
    );
    assert.equal(
      res.headers['permissions-policy'],
      'camera=(), microphone=(), geolocation=(), payment=()'
    );
    assert.match(res.headers['content-type'], /text\/html/);
  });

  it('GET /%ZZ returns 400 Bad Request', async () => {
    const res = await requestRaw(port, '/%ZZ');
    assert.equal(res.status, 400);
  });

  it('GET /../package.json returns 403 Forbidden', async () => {
    const res = await requestRaw(port, '/../package.json');
    assert.equal(res.status, 403);
  });

  it('GET /assets/missing.js returns 404 Not Found', async () => {
    const res = await requestRaw(port, '/assets/missing.js');
    assert.equal(res.status, 404);
  });
});
