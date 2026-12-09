const http = require('http');
const https = require('https');

const HOST = '127.0.0.1';
const PORT = 3131;
const MAX_BODY_BYTES = 1024 * 1024;
const ALLOWED_HOSTS = new Set(['localhost', '127.0.0.1']);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;

  // This proxy is intentionally for local development only.
  if (origin) {
    let parsedOrigin;
    try { parsedOrigin = new URL(origin); } catch {
      sendJson(res, 403, { error: 'Origin not allowed' });
      return;
    }
    if (parsedOrigin.protocol !== 'http:' || !ALLOWED_HOSTS.has(parsedOrigin.hostname)) {
      sendJson(res, 403, { error: 'Origin not allowed' });
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'POST' || req.url !== '/v1/messages') {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }

  if (!req.headers['content-type']?.includes('application/json')) {
    sendJson(res, 415, { error: 'Content-Type must be application/json' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    sendJson(res, 503, { error: 'Configure ANTHROPIC_API_KEY in the environment' });
    return;
  }

  let body = '';
  let bodyBytes = 0;
  req.on('data', chunk => {
    bodyBytes += chunk.length;
    if (bodyBytes > MAX_BODY_BYTES) {
      sendJson(res, 413, { error: 'Request body too large' });
      req.destroy();
      return;
    }
    body += chunk;
  });

  req.on('end', () => {
    if (res.writableEnded) return;
    try { JSON.parse(body); } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return;
    }

    const upstream = https.request({
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      timeout: 30000,
    }, apiRes => {
      res.writeHead(apiRes.statusCode || 502, {
        'Content-Type': apiRes.headers['content-type'] || 'application/json',
      });
      apiRes.pipe(res);
    });

    upstream.on('timeout', () => upstream.destroy(new Error('Upstream timeout')));
    upstream.on('error', () => {
      if (!res.headersSent) sendJson(res, 502, { error: 'Unable to reach the AI provider' });
      else res.destroy();
    });
    upstream.end(body);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Local AI proxy running at http://${HOST}:${PORT}`);
  console.log('Keep this proxy local; do not expose it to the public internet.');
});
