#!/usr/bin/env node
/**
 * Fetch client or staff hearing sheet submissions from Daichi's production Firestore CRM
 * via https://daichi-portfolio-lmgl.vercel.app/api/inquiries (zero dependencies).
 *
 * Usage:
 *   node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --list
 *   node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --latest
 *   node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --latest --json
 *   node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --id <docId>
 *   node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --index <1-based>
 */

const BASE_URL = (process.env.HEARING_API_BASE || 'https://daichi-portfolio-lmgl.vercel.app').replace(/\/+$/, '');
const PASSCODE = (process.env.ADMIN_PASSCODE || '3333').trim();

function parseArgs(argv) {
  const opts = {
    mode: 'latest',
    id: '',
    index: 1,
    json: false,
    all: false,
    limit: 50
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--list' || a === '-l') opts.mode = 'list';
    else if (a === '--latest') opts.mode = 'latest';
    else if (a === '--json') opts.json = true;
    else if (a === '--all') opts.all = true;
    else if (a === '--id' && argv[i + 1]) {
      opts.mode = 'id';
      opts.id = argv[++i];
    } else if (a === '--index' && argv[i + 1]) {
      opts.mode = 'index';
      opts.index = Math.max(1, Number(argv[++i]) || 1);
    } else if (a === '--limit' && argv[i + 1]) {
      opts.limit = Math.min(200, Math.max(1, Number(argv[++i]) || 50));
    }
  }
  return opts;
}

function maskEmail(email) {
  const s = String(email || '').trim();
  if (!s) return '未記入';
  if (s === 'staff-hearing-memo@example.com') return 'スタッフ商談記録（メール未入力）';
  return '（記載あり・非表示）';
}

function maskContact(val) {
  const s = String(val || '').trim();
  if (!s || s === '未記入') return '未記入';
  // Mask raw phone numbers or email-like strings for safe logs
  if (/@/.test(s) || /\d{2,4}[-\s]?\d{3,4}[-\s]?\d{3,4}/.test(s)) {
    return '（連絡先記載あり・非表示）';
  }
  return s;
}

function formatJst(iso) {
  if (!iso) return '不明';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
}

/**
 * Parses structured 【キー】値 lines from itemsText and ■ キー: 値 blocks from message.
 */
function parseStructuredHearing(doc) {
  const fields = {};
  const itemsText = String(doc.itemsText || '');
  const message = String(doc.message || '');

  for (const line of itemsText.split(/\r?\n/)) {
    const m = line.match(/^【([^】]+)】\s*(.*)$/);
    if (m) {
      fields[m[1].trim()] = m[2].trim();
    }
  }

  let currentKey = '';
  for (const rawLine of message.split(/\r?\n/)) {
    const m = rawLine.match(/^■\s*([^:：]+)[:：]\s*(.*)$/);
    if (m) {
      currentKey = m[1].trim();
      fields[currentKey] = m[2].trim();
    } else if (currentKey && rawLine.trim()) {
      fields[currentKey] = fields[currentKey]
        ? `${fields[currentKey]}\n${rawLine}`
        : rawLine.trim();
    }
  }

  const category = String(doc.category || '');
  const isHearingSheet = category.includes('ヒアリングシート');
  const isStaffMemo =
    doc.email === 'staff-hearing-memo@example.com' ||
    String(doc.name || '').includes('（商談メモ）') ||
    Boolean(fields['商談メモ（非公開）']);

  return {
    id: doc.id,
    createdAt: doc.createdAt || '',
    createdAtJst: formatJst(doc.createdAt),
    status: doc.status || 'new',
    category,
    isHearingSheet,
    sourceMode: isStaffMemo ? 'staff' : 'client',
    client: {
      org: doc.org || '未記入',
      name: doc.name || '未記入',
      emailStatus: maskEmail(doc.email),
      sns: maskContact(doc.sns)
    },
    adminMemo: doc.memo || '',
    parsed: fields,
    rawItemsText: itemsText,
    rawMessage: message
  };
}

async function fetchInquiries(limit) {
  const url = `${BASE_URL}/api/inquiries?limit=${encodeURIComponent(limit)}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Origin: BASE_URL,
      'X-Admin-Passcode': PASSCODE
    }
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (_) {
    throw new Error(`API returned non-JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }

  if (!res.ok || !data.ok) {
    throw new Error(`API error (HTTP ${res.status}): ${data.error || data.detail || 'Unknown error'}`);
  }
  return Array.isArray(data.inquiries) ? data.inquiries : [];
}

function printMarkdownBrief(item) {
  const lines = [
    `# 取得したヒアリングデータ`,
    `- **ID**: \`${item.id}\``,
    `- **受信日時（JST）**: ${item.createdAtJst}`,
    `- **ステータス**: ${item.status}`,
    `- **入力元**: ${item.sourceMode === 'staff' ? 'スタッフ商談モード' : 'お客様フォーム'}`,
    `- **カテゴリ**: ${item.category}`,
    `- **貴社名・チーム名**: ${item.client.org}`,
    `- **ご担当者名**: ${item.client.name}`,
    `- **メール**: ${item.client.emailStatus}`,
    `- **SNS/連絡手段**: ${item.client.sns}`,
    ''
  ];

  if (Object.keys(item.parsed).length > 0) {
    lines.push('## 構造化ヒアリング項目');
    for (const [k, v] of Object.entries(item.parsed)) {
      if (v.includes('\n')) {
        lines.push(`- **${k}**:\n${v.split('\n').map((l) => `  ${l}`).join('\n')}`);
      } else {
        lines.push(`- **${k}**: ${v}`);
      }
    }
    lines.push('');
  } else {
    lines.push('## 項目テキスト', item.rawItemsText || '（なし）', '', '## メッセージ', item.rawMessage || '（なし）', '');
  }

  if (item.adminMemo) {
    lines.push(`## 管理画面メモ`, item.adminMemo, '');
  }

  console.log(lines.join('\n'));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rawList = await fetchInquiries(opts.limit);
  const parsedList = rawList.map(parseStructuredHearing);
  const hearingOnly = parsedList.filter((x) => x.isHearingSheet);
  const targetPool = opts.all || hearingOnly.length === 0 ? parsedList : hearingOnly;

  if (opts.mode === 'list') {
    if (opts.json) {
      console.log(JSON.stringify(targetPool, null, 2));
      return;
    }
    if (targetPool.length === 0) {
      console.log('保存されているヒアリングデータはまだありません。');
      return;
    }
    console.log(`取得件数: ${targetPool.length}件（${opts.all ? '全お問い合わせ' : 'ヒアリングシートのみ'}）\n`);
    targetPool.forEach((item, idx) => {
      const src = item.sourceMode === 'staff' ? '商談' : '顧客';
      const genre = item.parsed['制作ジャンル'] || item.category;
      const industry = item.parsed['業種'] || '-';
      console.log(
        `[${idx + 1}] ${item.createdAtJst} | ${item.status} | ${src} | ${item.client.org} / ${item.client.name} | ${genre} (${industry}) | ID: ${item.id}`
      );
    });
    return;
  }

  let selected = null;
  if (opts.mode === 'id') {
    selected = parsedList.find((x) => x.id === opts.id);
    if (!selected) {
      throw new Error(`指定されたIDが見つかりませんでした: ${opts.id}`);
    }
  } else if (opts.mode === 'index') {
    selected = targetPool[opts.index - 1];
    if (!selected) {
      throw new Error(`指定された番号（${opts.index}）のデータがありません（全${targetPool.length}件）。`);
    }
  } else {
    selected = targetPool[0];
    if (!selected) {
      throw new Error('データベースにヒアリングデータがまだありません。');
    }
  }

  if (opts.json) {
    console.log(JSON.stringify(selected, null, 2));
  } else {
    printMarkdownBrief(selected);
  }
}

main().catch((err) => {
  console.error(`[fetch-hearing] ERROR: ${err.message}`);
  process.exit(1);
});
