/**
 * Vercel Serverless Function: /api/publish
 * Commits admin console JSON data (photos, texts, news, works, media_catalog)
 * directly to GitHub in ONE atomic commit via the GitHub Git Data API,
 * triggering an automatic Vercel production deployment.
 * Zero external dependencies — uses built-in Node.js crypto & fetch.
 */

const crypto = require('crypto');

const ALLOWED_HOSTS = new Set([
  'daichi-portfolio-lmgl.vercel.app',
  'daichi-portfolio-seven.vercel.app',
  'localhost',
  '127.0.0.1'
]);

const DEFAULT_GITHUB_REPO = 'daichi-shimahara33/daichi-portfolio';
const DEFAULT_GITHUB_BRANCH = 'main';
const MAX_PAYLOAD_BYTES = 2 * 1024 * 1024; // 2MB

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

async function githubRequest(path, token, options = {}) {
  const url = `https://api.github.com${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'daichi-portfolio-admin-publisher',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });

  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch (_) {
    json = { raw: text };
  }

  if (!res.ok) {
    const msg = (json && json.message) || `GitHub API HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json;
}

function buildFilesToCommit(body) {
  const files = [];

  if (body.photos && typeof body.photos === 'object' && body.photos.slots && Array.isArray(body.photos.gallery)) {
    files.push({
      path: 'data/photos.json',
      content: JSON.stringify(body.photos, null, 2) + '\n'
    });
  }

  if (body.texts && typeof body.texts === 'object' && !Array.isArray(body.texts)) {
    files.push({
      path: 'data/site_texts.json',
      content: JSON.stringify(body.texts, null, 2) + '\n'
    });
  }

  if (Array.isArray(body.news)) {
    files.push({
      path: 'data/news.json',
      content: JSON.stringify(body.news, null, 2) + '\n'
    });
  }

  if (Array.isArray(body.works)) {
    files.push({
      path: 'data/works.json',
      content: JSON.stringify(body.works, null, 2) + '\n'
    });
  }

  if (Array.isArray(body.mediaCatalog)) {
    files.push({
      path: 'data/media_catalog.json',
      content: JSON.stringify(body.mediaCatalog, null, 2) + '\n'
    });
  }

  return files;
}

async function commitFilesToGitHub({ token, repo, branch, files, message }) {
  // 1. Get latest commit SHA on branch
  const refData = await githubRequest(`/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`, token);
  const latestCommitSha = refData && refData.object && refData.object.sha;
  if (!latestCommitSha) {
    throw new Error('対象ブランチの最新コミットを取得できませんでした。');
  }

  // 2. Get base tree SHA
  const commitData = await githubRequest(`/repos/${repo}/git/commits/${latestCommitSha}`, token);
  const baseTreeSha = commitData && commitData.tree && commitData.tree.sha;
  if (!baseTreeSha) {
    throw new Error('ベースツリーの取得に失敗しました。');
  }

  // 3. Create blobs for each updated JSON file
  const treeEntries = [];
  for (const file of files) {
    const blob = await githubRequest(`/repos/${repo}/git/blobs`, token, {
      method: 'POST',
      body: JSON.stringify({
        content: file.content,
        encoding: 'utf-8'
      })
    });
    treeEntries.push({
      path: file.path,
      mode: '100644',
      type: 'blob',
      sha: blob.sha
    });
  }

  // 4. Create new tree
  const newTree = await githubRequest(`/repos/${repo}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries
    })
  });

  // 5. Create commit
  const newCommit = await githubRequest(`/repos/${repo}/git/commits`, token, {
    method: 'POST',
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [latestCommitSha]
    })
  });

  // 6. Fast-forward branch ref
  await githubRequest(`/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: newCommit.sha,
      force: false
    })
  });

  return newCommit.sha;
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

  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const repo = (process.env.GITHUB_REPO || DEFAULT_GITHUB_REPO).trim();
  const branch = (process.env.GITHUB_BRANCH || DEFAULT_GITHUB_BRANCH).trim();

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      mode: 'cloud',
      configured: Boolean(githubToken),
      repo,
      branch
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  if (!githubToken) {
    res.status(503).json({
      ok: false,
      error: 'Vercel の環境変数 GITHUB_TOKEN が未設定のため、クラウド公開を実行できません。'
    });
    return;
  }

  const rawSize = typeof req.body === 'string'
    ? Buffer.byteLength(req.body, 'utf8')
    : Buffer.byteLength(JSON.stringify(req.body || {}), 'utf8');
  if (rawSize > MAX_PAYLOAD_BYTES) {
    res.status(413).json({ ok: false, error: 'データサイズが大きすぎます。' });
    return;
  }

  const body = parseJsonBody(req);
  if (!body || typeof body !== 'object') {
    res.status(400).json({ ok: false, error: '公開データが見つかりません。' });
    return;
  }

  const files = buildFilesToCommit(body);
  if (files.length === 0) {
    res.status(400).json({ ok: false, error: '有効な更新データが含まれていません。' });
    return;
  }

  const nowJst = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
  const commitMessage = `chore(admin): update site data via cloud console (${nowJst})`;

  try {
    const commitSha = await commitFilesToGitHub({
      token: githubToken,
      repo,
      branch,
      files,
      message: commitMessage
    });

    res.status(200).json({
      ok: true,
      mode: 'cloud',
      commitSha,
      filesUpdated: files.map((f) => f.path),
      message: '🚀 本番サイトへ公開しました！約20秒後に全端末へ反映されます✨'
    });
  } catch (err) {
    console.error('Cloud publish GitHub error:', err);
    res.status(502).json({
      ok: false,
      error: 'GitHub への公開処理でエラーが発生しました。',
      detail: err && err.message ? err.message : 'Unknown GitHub API error'
    });
  }
};
