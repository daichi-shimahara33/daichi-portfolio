/**
 * Vercel Serverless Function: /api/inquiries
 * Protected Admin API for reading, updating, and deleting portfolio inquiries stored in Cloud Firestore.
 * Zero external dependencies.
 */

const crypto = require('crypto');
const {
  isFirestoreConfigured,
  listInquiries,
  updateInquiry,
  deleteInquiry
} = require('../lib/firestore');

const ALLOWED_HOSTS = new Set([
  'daichi-portfolio-lmgl.vercel.app',
  'daichi-portfolio-seven.vercel.app',
  'localhost',
  '127.0.0.1'
]);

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

function parseJsonBody(req) {
  if (!req.body) return {};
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

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (!isAllowedOrigin(req)) {
    res.status(403).json({ ok: false, error: '正規の管理画面以外からのアクセスはブロックされました。' });
    return;
  }

  const passcode = req.headers['x-admin-passcode'];
  if (!isValidPasscode(passcode)) {
    res.status(401).json({ ok: false, error: '管理者パスコード認証に失敗しました。' });
    return;
  }

  if (!isFirestoreConfigured()) {
    if (req.method === 'GET') {
      res.status(200).json({
        ok: true,
        configured: false,
        inquiries: [],
        message: 'FIREBASE_SERVICE_ACCOUNT_JSON がまだ設定されていません。'
      });
      return;
    }
    res.status(503).json({
      ok: false,
      error: 'データベース接続情報（FIREBASE_SERVICE_ACCOUNT_JSON）が未設定です。'
    });
    return;
  }

  try {
    if (req.method === 'GET') {
      const limit = Number(req.query && req.query.limit) || 100;
      const inquiries = await listInquiries(limit);
      res.status(200).json({
        ok: true,
        configured: true,
        inquiries
      });
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseJsonBody(req);
      if (!body || !body.id) {
        res.status(400).json({ ok: false, error: '更新対象のお問い合わせIDが指定されていません。' });
        return;
      }
      const updated = await updateInquiry(body.id, {
        status: body.status,
        memo: body.memo
      });
      res.status(200).json({ ok: true, inquiry: updated });
      return;
    }

    if (req.method === 'DELETE') {
      const body = parseJsonBody(req) || {};
      const docId = (req.query && req.query.id) || body.id;
      if (!docId) {
        res.status(400).json({ ok: false, error: '削除対象のお問い合わせIDが指定されていません。' });
        return;
      }
      const result = await deleteInquiry(docId);
      res.status(200).json({ ok: true, ...result });
      return;
    }

    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  } catch (err) {
    console.error('Firestore /api/inquiries error:', err);
    res.status(502).json({
      ok: false,
      error: 'データベース通信でエラーが発生しました。',
      detail: err && err.message ? err.message : 'Unknown Firestore error'
    });
  }
};
