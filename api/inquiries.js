/**
 * Vercel Serverless Function: /api/inquiries
 * Protected Admin API for reading, updating, and deleting portfolio inquiries stored in Cloud Firestore.
 * Zero external dependencies.
 */

const { setJsonHeaders, requireAdminAuth, parseJsonBody } = require('../lib/api-utils');
const {
  isFirestoreConfigured,
  listInquiries,
  updateInquiry,
  deleteInquiry
} = require('../lib/firestore');

module.exports = async function handler(req, res) {
  setJsonHeaders(res, { noStore: true });

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (!requireAdminAuth(req, res)) return;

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
      res.status(200).json({ ok: true, configured: true, inquiries });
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
