/**
 * Zero-dependency Google Cloud Firestore REST v1 client for Vercel Serverless Functions.
 * Authenticates via Firebase Service Account JSON (RS256 JWT -> Google OAuth2 access token)
 * using only Node.js built-in crypto & fetch.
 */

const crypto = require('crypto');

const FIRESTORE_SCOPE = 'https://www.googleapis.com/auth/datastore';
const DEFAULT_TOKEN_URI = 'https://oauth2.googleapis.com/token';
const COLLECTION_INQUIRIES = 'inquiries';

let tokenCache = {
  accessToken: null,
  expiresAtMs: 0,
  clientEmail: null
};

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function parseServiceAccountJson(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;

  // 1. Standard JSON parse
  try {
    return JSON.parse(trimmed);
  } catch (_) {
    // continue to fallback attempts
  }

  // 2. If base64-encoded JSON was stored
  if (!trimmed.startsWith('{')) {
    try {
      const decoded = Buffer.from(trimmed, 'base64').toString('utf8');
      if (decoded.trim().startsWith('{')) {
        return JSON.parse(decoded);
      }
    } catch (_) {
      // ignore
    }
  }

  // 3. Handle accidentally wrapped quotes around JSON
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    try {
      const unwrapped = trimmed.slice(1, -1);
      return JSON.parse(unwrapped);
    } catch (_) {
      // ignore
    }
  }

  return null;
}

function getServiceAccount() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  let sa = parseServiceAccountJson(rawJson);

  if (!sa) {
    const projectId = (process.env.FIREBASE_PROJECT_ID || '').trim();
    const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || '').trim();
    const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').trim();
    if (projectId && clientEmail && privateKey) {
      sa = {
        project_id: projectId,
        client_email: clientEmail,
        private_key: privateKey,
        token_uri: DEFAULT_TOKEN_URI
      };
    }
  }

  if (!sa || !sa.project_id || !sa.client_email || !sa.private_key) {
    return null;
  }

  return {
    projectId: String(sa.project_id).trim(),
    clientEmail: String(sa.client_email).trim(),
    privateKey: String(sa.private_key).replace(/\\n/g, '\n'),
    tokenUri: String(sa.token_uri || DEFAULT_TOKEN_URI).trim()
  };
}

function isFirestoreConfigured() {
  return Boolean(getServiceAccount());
}

async function getAccessToken(sa) {
  const nowMs = Date.now();
  if (
    tokenCache.accessToken &&
    tokenCache.clientEmail === sa.clientEmail &&
    nowMs < tokenCache.expiresAtMs - 5 * 60 * 1000
  ) {
    return tokenCache.accessToken;
  }

  const nowSec = Math.floor(nowMs / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: sa.clientEmail,
      scope: FIRESTORE_SCOPE,
      aud: sa.tokenUri,
      iat: nowSec,
      exp: nowSec + 3600
    })
  );

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(sa.privateKey));
  const assertion = `${signingInput}.${signature}`;

  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion
  }).toString();

  const res = await fetch(sa.tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });

  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch (_) {
    json = { raw: text };
  }

  if (!res.ok || !json.access_token) {
    throw new Error(json.error_description || json.error || `OAuth token error (${res.status})`);
  }

  const expiresInSec = Number(json.expires_in) || 3600;
  tokenCache = {
    accessToken: json.access_token,
    expiresAtMs: nowMs + expiresInSec * 1000,
    clientEmail: sa.clientEmail
  };

  return json.access_token;
}

function toFirestoreValue(val) {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined) continue;
    fields[key] = toFirestoreValue(val);
  }
  return fields;
}

function fromFirestoreValue(v) {
  if (!v || typeof v !== 'object') return '';
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return '';
  return '';
}

function fromFirestoreDoc(doc) {
  const namePath = String(doc.name || '');
  const id = namePath.split('/').pop() || '';
  const f = doc.fields || {};
  const out = { id };
  for (const [key, val] of Object.entries(f)) {
    out[key] = fromFirestoreValue(val);
  }
  if (!out.createdAt && doc.createTime) {
    out.createdAt = doc.createTime;
  }
  if (!out.status) {
    out.status = 'new';
  }
  if (typeof out.memo !== 'string') {
    out.memo = '';
  }
  return out;
}

function getBaseDocumentsUrl(projectId) {
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents`;
}

async function firestoreFetch(url, options, sa) {
  const token = await getAccessToken(sa);
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options && options.headers ? options.headers : {})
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
    const msg =
      (json && json.error && json.error.message) ||
      (Array.isArray(json) && json[0] && json[0].error && json[0].error.message) ||
      `Firestore HTTP ${res.status}`;
    throw new Error(msg);
  }

  return json;
}

function isValidDocId(docId) {
  return typeof docId === 'string' && /^[A-Za-z0-9_-]{4,128}$/.test(docId);
}

async function addInquiry(record) {
  const sa = getServiceAccount();
  if (!sa) {
    throw new Error('Firebase service account is not configured.');
  }

  const nowIso = new Date().toISOString();
  const payload = {
    name: String(record.name || '').slice(0, 100),
    email: String(record.email || '').slice(0, 200),
    org: String(record.org || '個人（未記入）').slice(0, 150),
    sns: String(record.sns || '未記入').slice(0, 150),
    category: String(record.category || 'お問い合わせ').slice(0, 100),
    itemsText: String(record.itemsText || '未選択（ご相談のみ）').slice(0, 3000),
    message: String(record.message || '未記入').slice(0, 5000),
    status: 'new',
    memo: '',
    sentAtJst: String(record.sentAtJst || ''),
    sesMessageId: String(record.sesMessageId || ''),
    source: String(record.source || 'works-form'),
    createdAt: record.createdAt || nowIso,
    updatedAt: record.createdAt || nowIso
  };

  const url = `${getBaseDocumentsUrl(sa.projectId)}/${COLLECTION_INQUIRIES}`;
  const doc = await firestoreFetch(
    url,
    {
      method: 'POST',
      body: JSON.stringify({ fields: toFirestoreFields(payload) })
    },
    sa
  );

  return fromFirestoreDoc(doc);
}

async function listInquiries(limit = 100) {
  const sa = getServiceAccount();
  if (!sa) {
    throw new Error('Firebase service account is not configured.');
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 200);
  const url = `${getBaseDocumentsUrl(sa.projectId)}:runQuery`;
  const rows = await firestoreFetch(
    url,
    {
      method: 'POST',
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: COLLECTION_INQUIRIES }],
          orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
          limit: safeLimit
        }
      })
    },
    sa
  );

  if (!Array.isArray(rows)) return [];
  return rows
    .filter((row) => row && row.document)
    .map((row) => fromFirestoreDoc(row.document));
}

async function updateInquiry(docId, patch) {
  const sa = getServiceAccount();
  if (!sa) {
    throw new Error('Firebase service account is not configured.');
  }
  if (!isValidDocId(docId)) {
    throw new Error('Invalid inquiry ID.');
  }

  const allowedStatuses = new Set(['new', 'replied', 'done']);
  const updateObj = {
    updatedAt: new Date().toISOString()
  };

  if (typeof patch.status === 'string') {
    if (!allowedStatuses.has(patch.status)) {
      throw new Error('Invalid status value.');
    }
    updateObj.status = patch.status;
  }

  if (typeof patch.memo === 'string') {
    updateObj.memo = patch.memo.trim().slice(0, 2000);
  }

  const maskParams = Object.keys(updateObj)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&');

  const url = `${getBaseDocumentsUrl(sa.projectId)}/${COLLECTION_INQUIRIES}/${encodeURIComponent(docId)}?${maskParams}`;
  const doc = await firestoreFetch(
    url,
    {
      method: 'PATCH',
      body: JSON.stringify({ fields: toFirestoreFields(updateObj) })
    },
    sa
  );

  return fromFirestoreDoc(doc);
}

async function deleteInquiry(docId) {
  const sa = getServiceAccount();
  if (!sa) {
    throw new Error('Firebase service account is not configured.');
  }
  if (!isValidDocId(docId)) {
    throw new Error('Invalid inquiry ID.');
  }

  const url = `${getBaseDocumentsUrl(sa.projectId)}/${COLLECTION_INQUIRIES}/${encodeURIComponent(docId)}`;
  await firestoreFetch(url, { method: 'DELETE' }, sa);
  return { deleted: true, id: docId };
}

module.exports = {
  isFirestoreConfigured,
  addInquiry,
  listInquiries,
  updateInquiry,
  deleteInquiry
};
