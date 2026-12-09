'use strict';

const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const sqlite = require('node:sqlite');

const Database = sqlite.Database || sqlite.DatabaseSync;
const scrypt = promisify(crypto.scrypt);
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, '.private-data'));
const DB_PATH = path.join(DATA_DIR, 'clutch.sqlite');
const COOKIE_NAME = 'clutch_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PASSWORD_MIN = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 12;
const rateBuckets = new Map();

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(DB_PATH, { timeout: 5000 });
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);
`);
db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const PUBLIC_ROOT_FILES = new Set([
  'index.html', 'privacy.html', 'styles.css', 'script.js', 'data.js', 'auth.js', 'favicon.svg'
]);

function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data:",
    "connect-src 'self'"
  ].join('; '));
  if (IS_PRODUCTION) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders
  });
  res.end(body);
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try { out[key] = decodeURIComponent(value); } catch { out[key] = value; }
  }
  return out;
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function sessionCookie(token) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (IS_PRODUCTION) parts.push('Secure');
  return parts.join('; ');
}

function clearCookie() {
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (IS_PRODUCTION) parts.push('Secure');
  return parts.join('; ');
}

function requireSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    if (parsed.host !== req.headers.host) return false;
    if (IS_PRODUCTION && parsed.protocol !== 'https:') return false;
    return true;
  } catch {
    return false;
  }
}

function getCurrentUser(req) {
  const token = parseCookies(req)[COOKIE_NAME];
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) return null;
  const tokenHash = sha256(token);
  const row = db.prepare(`
    SELECT u.id, u.email, s.expires_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash);
  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return { id: row.id, email: row.email, tokenHash };
}

async function createPasswordHash(password, saltHex) {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const derived = await scrypt(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024
  });
  return { salt: salt.toString('hex'), hash: Buffer.from(derived).toString('hex') };
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?').run(userId, now);
  db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(sha256(token), userId, now, now + SESSION_TTL_MS);
  return token;
}

function validateCredentials(emailValue, password) {
  if (typeof emailValue !== 'string' || typeof password !== 'string') return 'Введи email и пароль.';
  const email = emailValue.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Проверь формат электронной почты.';
  if (password.length < PASSWORD_MIN) return `Пароль должен содержать минимум ${PASSWORD_MIN} символов.`;
  if (password.length > 128) return 'Пароль слишком длинный. Максимум — 128 символов.';
  return null;
}

function checkRateLimit(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const current = rateBuckets.get(ip);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  current.count += 1;
  return current.count <= RATE_LIMIT_MAX;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 16 * 1024) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      body += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        const parsed = JSON.parse(body);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return reject(new Error('INVALID_JSON'));
        resolve(parsed);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function publicOrigin(req) {
  const configured = process.env.SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const protocol = IS_PRODUCTION ? (forwardedProto || 'https') : 'http';
  return `${protocol}://${req.headers.host}`;
}

function serveText(res, status, contentType, text, cacheControl = 'no-cache') {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'Content-Length': Buffer.byteLength(text)
  });
  res.end(text);
}

function isPublicFile(relativePath) {
  if (PUBLIC_ROOT_FILES.has(relativePath)) return true;
  if (relativePath.startsWith(`assets${path.sep}`)) {
    const parts = relativePath.split(path.sep);
    return parts.length === 2 && !parts[1].startsWith('.') && Boolean(MIME_TYPES[path.extname(parts[1]).toLowerCase()]);
  }
  return false;
}

async function handleApi(req, res, url) {
  if (url.pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, service: 'CLUTCH CS2 server', time: new Date().toISOString() });
  }

  if (url.pathname === '/api/auth/me' && req.method === 'GET') {
    const user = getCurrentUser(req);
    return sendJson(res, 200, { user: user ? { email: user.email } : null });
  }

  if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
    if (!requireSameOrigin(req)) return sendJson(res, 403, { error: 'Запрос отклонён. Обнови страницу и попробуй ещё раз.' });
    const user = getCurrentUser(req);
    if (user) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(user.tokenHash);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });
  }

  if (url.pathname === '/api/auth/delete' && req.method === 'POST') {
    if (!requireSameOrigin(req)) return sendJson(res, 403, { error: 'Запрос отклонён из-за проверки источника.' });
    if (!checkRateLimit(req)) return sendJson(res, 429, { error: 'Слишком много попыток. Попробуй позже.' });
    const user = getCurrentUser(req);
    if (!user) return sendJson(res, 401, { error: 'Сначала войди в аккаунт.' });
    let body;
    try { body = await readJson(req); }
    catch { return sendJson(res, 400, { error: 'Не удалось прочитать запрос.' }); }
    if (typeof body.password !== 'string' || body.password.length > 128) {
      return sendJson(res, 400, { error: 'Введи текущий пароль.' });
    }
    const account = db.prepare('SELECT password_salt, password_hash FROM users WHERE id = ?').get(user.id);
    if (!account) return sendJson(res, 404, { error: 'Аккаунт не найден.' }, { 'Set-Cookie': clearCookie() });
    const candidate = await createPasswordHash(body.password, account.password_salt);
    const expected = Buffer.from(account.password_hash, 'hex');
    const actual = Buffer.from(candidate.hash, 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      return sendJson(res, 401, { error: 'Неверный пароль. Аккаунт не удалён.' });
    }
    db.prepare('DELETE FROM users WHERE id = ?').run(user.id);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });
  }

  if ((url.pathname === '/api/auth/register' || url.pathname === '/api/auth/login') && req.method === 'POST') {
    if (!requireSameOrigin(req)) return sendJson(res, 403, { error: 'Запрос отклонён из-за проверки источника.' });
    if (!checkRateLimit(req)) return sendJson(res, 429, { error: 'Слишком много попыток входа или регистрации. Попробуй позже.' });

    let body;
    try { body = await readJson(req); }
    catch (error) {
      const status = error.message === 'BODY_TOO_LARGE' ? 413 : 400;
      return sendJson(res, status, { error: status === 413 ? 'Слишком большой запрос.' : 'Проверь отправленные данные.' });
    }

    const { email: rawEmail, password } = body;
    const validation = validateCredentials(rawEmail, password);
    if (validation) return sendJson(res, 400, { error: validation });
    const email = rawEmail.trim().toLowerCase();

    if (url.pathname === '/api/auth/register') {
      try {
        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) return sendJson(res, 409, { error: 'Этот email уже зарегистрирован. Попробуй войти.' });
        const passwordData = await createPasswordHash(password);
        const result = db.prepare('INSERT INTO users (email, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?)')
          .run(email, passwordData.salt, passwordData.hash, Date.now());
        const token = createSession(Number(result.lastInsertRowid));
        return sendJson(res, 201, { user: { email }, message: 'Аккаунт создан.' }, { 'Set-Cookie': sessionCookie(token) });
      } catch (error) {
        if (String(error.code || '').includes('CONSTRAINT_UNIQUE')) {
          return sendJson(res, 409, { error: 'Этот email уже зарегистрирован. Попробуй войти.' });
        }
        throw error;
      }
    }

    const user = db.prepare('SELECT id, email, password_salt, password_hash FROM users WHERE email = ?').get(email);
    if (!user) return sendJson(res, 401, { error: 'Неверный email или пароль.' });
    const candidate = await createPasswordHash(password, user.password_salt);
    const expected = Buffer.from(user.password_hash, 'hex');
    const actual = Buffer.from(candidate.hash, 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      return sendJson(res, 401, { error: 'Неверный email или пароль.' });
    }
    const token = createSession(user.id);
    return sendJson(res, 200, { user: { email: user.email }, message: 'Вход выполнен.' }, { 'Set-Cookie': sessionCookie(token) });
  }

  return sendJson(res, 404, { error: 'API endpoint не найден.' });
}

async function handleRequest(req, res) {
  securityHeaders(res);
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname.startsWith('/api/')) {
    try { return await handleApi(req, res, url); }
    catch (error) {
      console.error('API request failed:', error && error.message ? error.message : 'unknown error');
      if (!res.headersSent) return sendJson(res, 500, { error: 'Внутренняя ошибка сервера. Попробуй позже.' });
      return res.destroy();
    }
  }

  if (url.pathname === '/robots.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
    const origin = publicOrigin(req);
    const body = `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
    return serveText(res, 200, 'text/plain; charset=utf-8', body);
  }

  if (url.pathname === '/sitemap.xml' && (req.method === 'GET' || req.method === 'HEAD')) {
    const origin = publicOrigin(req);
    const locs = [`${origin}/`, `${origin}/privacy.html`];
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n')}\n</urlset>`;
    return serveText(res, 200, 'application/xml; charset=utf-8', body);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return serveText(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed');
  }

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return serveText(res, 400, 'text/plain; charset=utf-8', 'Bad Request'); }
  if (pathname === '/') pathname = '/index.html';
  const relative = pathname.replace(/^\/+/, '').split('/').join(path.sep);
  if (!isPublicFile(relative)) return serveText(res, 404, 'text/plain; charset=utf-8', 'Not Found');
  const filePath = path.resolve(ROOT, relative);
  if (!filePath.startsWith(`${ROOT}${path.sep}`)) return serveText(res, 403, 'text/plain; charset=utf-8', 'Forbidden');

  let stat;
  try { stat = fs.statSync(filePath); }
  catch { return serveText(res, 404, 'text/plain; charset=utf-8', 'Not Found'); }
  if (!stat.isFile()) return serveText(res, 404, 'text/plain; charset=utf-8', 'Not Found');

  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': path.basename(filePath) === 'index.html' ? 'no-cache' : 'public, max-age=3600'
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    console.error('Request failed:', error && error.message ? error.message : 'unknown error');
    if (!res.headersSent) sendJson(res, 500, { error: 'Внутренняя ошибка сервера.' });
    else res.destroy();
  });
});

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  try { db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now); }
  catch (error) { console.error('Session cleanup failed:', error.message); }
  for (const [ip, bucket] of rateBuckets) if (bucket.resetAt <= now) rateBuckets.delete(ip);
}, 60 * 60 * 1000);
cleanupTimer.unref();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`CLUTCH CS2 server is running on http://localhost:${PORT}`);
  console.log(`Account database: ${DB_PATH}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
