/**
 * Vercel Serverless Function: /api/contact
 * Sends portfolio inquiry emails securely via Amazon SES v2 (AWS Signature V4)
 * Zero external dependencies — uses built-in Node.js crypto & fetch.
 */

const crypto = require('crypto');

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function hmacHex(key, data) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest('hex');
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

async function sendViaAwsSes({
  accessKeyId,
  secretAccessKey,
  region,
  fromEmail,
  toEmail,
  replyToEmail,
  subject,
  textBody,
  htmlBody
}) {
  const host = `email.${region}.amazonaws.com`;
  const canonicalUri = '/v2/email/outbound-emails';
  const endpoint = `https://${host}${canonicalUri}`;

  const payloadObj = {
    FromEmailAddress: fromEmail,
    Destination: {
      ToAddresses: [toEmail]
    },
    Content: {
      Simple: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: {
          Text: { Data: textBody, Charset: 'UTF-8' },
          Html: { Data: htmlBody, Charset: 'UTF-8' }
        }
      }
    }
  };

  if (replyToEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyToEmail)) {
    payloadObj.ReplyToAddresses = [replyToEmail];
  }

  const payload = JSON.stringify(payloadObj);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const service = 'ses';

  const payloadHash = sha256Hex(payload);
  const canonicalHeaders =
    `content-type:application/json\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-date';

  const canonicalRequest = [
    'POST',
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = hmacHex(kSigning, stringToSign);

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Amz-Date': amzDate,
      Authorization: authorization
    },
    body: payload
  });

  const rawText = await response.text();
  let parsed = {};
  try {
    parsed = JSON.parse(rawText);
  } catch (_) {
    parsed = { raw: rawText };
  }

  if (!response.ok) {
    const errMsg = parsed.message || parsed.Message || rawText || `SES HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  return parsed;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  const accessKeyId = (process.env.AWS_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (process.env.AWS_SECRET_ACCESS_KEY || '').trim();
  const region = (process.env.AWS_REGION || 'ap-southeast-2').trim();
  const recipientEmail = (process.env.SES_RECIPIENT_EMAIL || '').trim();

  if (!accessKeyId || !secretAccessKey || !recipientEmail) {
    res.status(500).json({ ok: false, error: 'AWS SES environment variables are not configured.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (_) {
      res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
      return;
    }
  }
  if (!body || typeof body !== 'object') {
    res.status(400).json({ ok: false, error: 'Missing request body' });
    return;
  }

  const name = sanitizeLine(body.name, 100);
  const email = sanitizeLine(body.email, 200);
  const org = sanitizeLine(body.org, 150) || '個人（未記入）';
  const sns = sanitizeLine(body.sns, 150) || '未記入';
  const category = sanitizeLine(body.category, 100) || 'お問い合わせ';
  const itemsText = sanitizeMultiline(body.itemsText, 3000) || '未選択（ご相談のみ）';
  const message = sanitizeMultiline(body.message, 5000) || '未記入';

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ ok: false, error: 'お名前と有効なメールアドレスを入力してください。' });
    return;
  }

  const subject = `【ポートフォリオ問い合わせ】${name}様（${category}）`;
  const sentAtJst = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });

  const textBody = [
    '公式ポートフォリオサイトから新しいお問い合わせが届きました。',
    '（※このメールにそのまま「返信」すると、お客様宛てに返信できます）',
    '',
    `■ 受信日時：${sentAtJst} (JST)`,
    `■ ご相談種別：${category}`,
    `■ お名前：${name} 様`,
    `■ 貴社名 / チーム名：${org}`,
    `■ メールアドレス：${email}`,
    `■ Instagram ID / 電話番号：${sns}`,
    '',
    '■ ご希望要件・構成仕様書：',
    itemsText,
    '',
    '■ ご相談内容・ご要望詳細：',
    message,
    '',
    '----------------------------------------',
    'Sent securely via Amazon SES (DAICHI SHIMAHARA #33 Official Portfolio)'
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif; background:#0B0E14; color:#F0F6FC; padding:28px 18px;">
      <div style="max-width:640px; margin:0 auto; background:#121820; border:1px solid #2A3544; border-radius:16px; overflow:hidden;">
        <div style="background:linear-gradient(135deg,#1A2230,#0B0E14); padding:22px 24px; border-bottom:2px solid #E0A96D;">
          <div style="font-size:11px; letter-spacing:2px; color:#E0A96D; font-weight:700;">DAICHI SHIMAHARA #33 // AMAZON SES</div>
          <h2 style="margin:6px 0 0; font-size:19px; color:#FFFFFF;">新しいお問い合わせが届きました</h2>
          <p style="margin:6px 0 0; font-size:12px; color:#9EA9B6;">受信日時：${escapeHtml(sentAtJst)}（このまま「返信」でお客様へ直接返せます）</p>
        </div>
        <div style="padding:20px 24px;">
          <table style="width:100%; border-collapse:collapse; font-size:14px;">
            <tr><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#E0A96D; font-weight:700; width:170px; vertical-align:top;">ご相談種別</td><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#F0F6FC;">${escapeHtml(category)}</td></tr>
            <tr><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#E0A96D; font-weight:700; vertical-align:top;">お名前</td><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#F0F6FC;">${escapeHtml(name)} 様</td></tr>
            <tr><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#E0A96D; font-weight:700; vertical-align:top;">貴社名 / チーム名</td><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#F0F6FC;">${escapeHtml(org)}</td></tr>
            <tr><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#E0A96D; font-weight:700; vertical-align:top;">メールアドレス</td><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#F0F6FC;"><a href="mailto:${escapeHtml(email)}" style="color:#E0A96D;">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#E0A96D; font-weight:700; vertical-align:top;">Instagram / 電話番号</td><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#F0F6FC;">${escapeHtml(sns)}</td></tr>
            <tr><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#E0A96D; font-weight:700; vertical-align:top;">ご希望要件・仕様書</td><td style="padding:10px 8px; border-bottom:1px solid #212B36; color:#C9D1D9; line-height:1.7;">${escapeHtml(itemsText).replace(/\n/g, '<br>')}</td></tr>
            <tr><td style="padding:10px 8px; color:#E0A96D; font-weight:700; vertical-align:top;">ご相談内容・詳細</td><td style="padding:10px 8px; color:#F0F6FC; line-height:1.75;">${escapeHtml(message).replace(/\n/g, '<br>')}</td></tr>
          </table>
        </div>
      </div>
    </div>
  `;

  try {
    const sesResult = await sendViaAwsSes({
      accessKeyId,
      secretAccessKey,
      region,
      fromEmail: recipientEmail,
      toEmail: recipientEmail,
      replyToEmail: email,
      subject,
      textBody,
      htmlBody
    });

    res.status(200).json({
      ok: true,
      provider: 'aws-ses',
      messageId: sesResult.MessageId || null
    });
  } catch (err) {
    console.error('AWS SES send error:', err);
    res.status(502).json({
      ok: false,
      error: 'メール送信に失敗しました。',
      detail: err && err.message ? err.message : 'Unknown SES error'
    });
  }
};
