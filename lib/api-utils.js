/**
 * Shared zero-dependency security, authentication, and request helpers
 * for Vercel Serverless Functions (/api/*).
 */

const crypto = require('crypto');

const ALLOWED_HOSTS = new Set([
  'daichi-portfolio-lmgl.vercel.app',
  'daichi-portfolio-seven.vercel.app',
  'localhost',
  '127.0.0.1'
]);

function setJsonHeaders(res, { noStore = false } = {}) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (noStore) {
    res.setHeader('Cache-Control', 'no-store');
  }
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isAllowedOrigin(req) {
  const customHost = (process.env.ALLOWED_ORIGIN_HOST || '').trim().toLowerCase();
  const origin = req.headers.origin || '';
  const referer = req.headers.referer || '';
  const source = origin || referer;
  if (!source) return false;

  try {
    const parsed = new URL(source);
    const hostname = parsed.hostname.toLowerCase();
    if (ALLOWED_HOSTS.has(hostname)) return true;
    if (customHost && (hostname === customHost || hostname === `www.${customHost}`)) return true;
    return false;
  } catch (_) {
    return false;
  }
}

function isValidPasscode(provided) {
  const expected = (process.env.ADMIN_PASSCODE || '3333').trim();
  const candidate = String(provided || '').trim();
  if (!expected || !candidate) return false;

  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Verifies Origin allowlist + X-Admin-Passcode header for admin endpoints.
 * Writes the appropriate 403/401 JSON response and returns false on failure.
 */
function requireAdminAuth(req, res) {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({
      ok: false,
      error: '正規の管理画面以外からのアクセスはブロックされました。'
    });
    return false;
  }

  const passcode = req.headers['x-admin-passcode'];
  if (!isValidPasscode(passcode)) {
    res.status(401).json({
      ok: false,
      error: '管理者パスコード認証に失敗しました。'
    });
    return false;
  }

  return true;
}

function getPayloadByteSize(body) {
  if (typeof body === 'string') {
    return Buffer.byteLength(body, 'utf8');
  }
  return Buffer.byteLength(JSON.stringify(body || {}), 'utf8');
}

function parseJsonBody(req) {
  if (!req.body) return null;
  if (typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (_) {
      return null;
    }
  }
  return null;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeLine(str, maxLen = 300) {
  return String(str || '').replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeMultiline(str, maxLen = 5000) {
  return String(str || '').trim().slice(0, maxLen);
}

module.exports = {
  ALLOWED_HOSTS,
  setJsonHeaders,
  getClientIp,
  isAllowedOrigin,
  isValidPasscode,
  requireAdminAuth,
  getPayloadByteSize,
  parseJsonBody,
  escapeHtml,
  sanitizeLine,
  sanitizeMultiline
};
