---
name: client-hp-generator
description: >-
  Automatically fetches the latest (or specified) client/staff hearing sheet submission from
  Daichi's Cloud Firestore CRM, OR reads a Google Meet transcript from Google Drive (`gdrive`),
  OR parses pasted hearing markdown/JSON/notes, then generates the complete agency proposal
  package: (1) auto-filled hearing summary (when from transcript), (2) matched industry benchmark
  & pattern analysis, (3) client-ready Proposal Rationale & Sales Talk Script (提案理由書),
  (4) print-ready A4 2-pattern estimate PDF (estimate.pdf), and (5) a high-polish, responsive,
  browser-ready prototype demo website (index.html).
  Use this skill whenever the user says things like "最新のヒアリングからHP作って", "デモサイト作って",
  "ヒアリング一覧見せて", "ヒアリングから提案書作って", "Meetの文字起こしからHP作って",
  "Googleドライブの議事録から作って", or pastes/uploads a hearing sheet or meeting transcript.
---

# クライアントHP＆提案理由書 自動生成システム（Step ②）

大智さんのヒアリングシート（お客様入力・スタッフ商談入力のどちらでもOK）をもとに、**「そのまま商談で見せられる試作デモHP」＋「なぜこの構成・色・機能にしたかの提案理由書＆2パターン見積り」** を一括生成するための実行手順。

---

## Step 1: ヒアリングデータの取得（4つの入力ルートすべて対応）

ユーザーの指示に応じて、以下のいずれかからヒアリング要件を取得する：

1. **データベースから自動取得（メイン・コピペ不要！）**:
   - 最新1件を取得する場合:
     `node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --latest`
   - 一覧から選びたい場合:
     `node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --list`
   - 特定IDや番号を指定する場合:
     `node .agents/skills/client-hp-generator/scripts/fetch-hearing.mjs --id <docId>` または `--index <n>`
   - ※このスクリプトは外部HTTPS通信を行うため、サンドボックス内でネットワークエラーになった場合のみ `BypassSandbox: true` で再実行する（最初は必ず標準サンドボックスで試す）。
2. **Google Meet 文字起こし（Googleドライブ直結・商談しながら全自動！）**:
   - `gdrive readonly recent --max 10` または `gdrive readonly search --name-contains "<相手名またはMeet>"` で文字起こしGoogleドキュメントを探す。
   - `gdrive readonly export <FILE_ID> /tmp/meet_transcript.md --format md` で本文を取得して読み込む（テキストファイルの場合は `gdrive readonly download`）。
   - 会話内容からヒアリングシート全項目（制作ジャンル・業種・ゴール・課題・ターゲット・3つの強み・デザイン方向性・参考サイト・NG事項・必要機能・ドメイン管理・予算・納期・決裁者）を自動抽出し、`demos/<YYYYMMDD>-<slug>/hearing-summary.md`（自動記入済みヒアリングシート）として保存する。
   - 会話で触れられなかった項目は「未確認（プロ仮案で補完）」として明記し、次回確認リストへ自動追加する。
3. **貼り付けテキスト / JSONファイル / 文字起こしテキスト**:
   - スタッフモードの「🤖 AI自動HP生成用にコピー」テキスト、`.json` ファイル、または貼り付けられた商談文字起こしテキストを直接読み取る。
4. **手書きメモ・スクショ画像**:
   - 添付画像がある場合は内容を構造化して読み取る。

**プライバシー厳守**: 回答や生成ファイル（`proposal.md`, `index.html` 等）にクライアントの生の個人メールアドレスや電話番号を勝手に公開記載しないこと（ダミーまたは「ご記入いただいた連絡先」表記にする）。

---

## Step 2: 業種パターン＆設計根拠の決定

1. [references/persona-patterns.md](./references/persona-patterns.md) を読み込み、以下を確定する：
   - **業種（ペルソナ）と勝ち構成**（`corp` / `shop` / `school` / `sports` / `personal` / `event` / `video`）
   - **デザイン方向性＆配色**（ヒアリングの希望カラー・テイストを反映しつつ、**NG事項を100%厳守**）
   - **不足情報の補完ルール**:
     - 「未記入」「未定・おまかせ」の項目は、業種・ターゲットからプロとして最も成果が出やすい仮案（`【仮案】`と明記）を自律的に設計し、提案書末尾の「次回MTG確認リスト」に3〜5問だけまとめる。
   - **地雷チェック**:
     - 「ドメイン・サーバー管理」が「わからない・前業者管理」等の場合、提案書に最優先確認アラートを必ず入れる。

---

## Step 3: 4点セットの生成（保存先: `demos/<YYYYMMDD>-<slug>/`）

すべての生成物はワークスペース直下の `demos/<YYYYMMDD>-<slug>/` フォルダ（`.gitignore` 対象＝公開ポートフォリオには一切混入しない安全なローカル領域）に保存する。

### 成果物 A: `demos/<YYYYMMDD>-<slug>/proposal.md`
以下の4章をわかりやすく、IT専門用語ゼロでまとめる：
1. **① 似た業種パターン＆ベンチマーク整理**
   - 選んだ勝ち構成パターン、競合との差別化軸、ターゲット心理の整理
2. **② お客様向け「提案理由書」（そのまま読める商談トーク付き）**
   - なぜこのファーストビュー＆キャッチコピーにしたのか
   - なぜこのセクション順番にしたのか
   - なぜこの配色・雰囲気にしたのか（NG事項の回避理由も含む）
   - なぜこの機能・運用（月額維持費ほぼ¥0の強み）をおすすめするのか
   - **そのまま読める30秒プレゼン台本**（大智さんがZoom/対面でそのまま話せる口調で）
3. **③ 2パターンお見積書案（A案：シンプル最小 vs B案：★おすすめ本命）**
   - モニター価格（通常価格の打消し線アンカー付き）と通常価格を明記
   - 含まれるもの（無料範囲）／別途オプション（有料範囲）／公開後の維持費目安
   - 制作スケジュール目安（着工〜公開までの流れ）
4. **④ 次回ヒアリング確認リスト（不足項目・地雷チェック）**
   - 未記入だった項目や、ドメイン権限・写真素材・決裁フローなど着工前に聞くべき3〜5点

### 成果物 B: `demos/<YYYYMMDD>-<slug>/index.html`（＋必要に応じ `styles.css` / `script.js`）
そのままブラウザで開いてお客様に画面共有できる**高品質・レスポンシブ試作デモHP**を作成する。

#### 試作デモHPの品質基準（必須チェックリスト）
- **1ファイル完結 or 同フォルダ相対参照**で、ローカルの `file://` でも `http://localhost` でも崩れず動くこと。
- **壊れた画像ゼロ（No Broken Images）**: 外部の不安定な画像URLに依存せず、業種・配色に合わせた洗練されたインラインSVGイラスト・幾何学アート・データ可視化カード・CSSタイポグラフィ演出でプロの見た目を完結させること（写真差し替え予定枠がある場合は、安っぽい灰色ボックスではなく美しいアートディレクション済みプレースホルダーカードにすること）。
- **デザイン方向性＆NG事項の完全遵守**: ヒアリングで選ばれたテーマカラー・テイストを忠実に再現し、NG項目（黒背景NG、派手すぎNG等）は絶対に入れない。
- **リアルな日本語コピー**: 「テキストが入ります」「Lorem ipsum」等のダミー文は一切禁止！ヒアリングの強み・業種・ターゲットから本当にそのまま使いたくなるプロの日本語コピーを書く。
- **実動くインタラクション**:
  - スムーズスクロール＆モバイルハンバーガーメニュー
  - アコーディオン式FAQ
  - 主CTA（お問い合わせ／無料相談／体験申込）のデモモーダル（送信を押すとプレビュー完了メッセージが出る）
  - **「📋 提案理由ガイド ON/OFF」トグルボタン**（画面右下に控えめに配置。デフォルトOFFでお客様に純粋な完成イメージを見せられ、大智さんがONにすると各セクションに「なぜここにこれを置いたか」の吹き出しバッジが表示され、商談プレゼンの武器になる！）

### 成果物 C: `demos/<YYYYMMDD>-<slug>/estimate.html` ＆ **`estimate.pdf`**（そのまま送れるA4正式見積書PDF）
1. [resources/estimate-template.html](./resources/estimate-template.html) と [references/estimate-and-contract-guide.md](./references/estimate-and-contract-guide.md) をもとに、案件内容・金額（A案 vs B案・モニター/通常価格）・内訳・無料/有料範囲を埋め込んだ `demos/<YYYYMMDD>-<slug>/estimate.html` を作成する。
2. 続けて以下コマンドで A4・2ページの綺麗なPDFへ自動変換する：
   `node .agents/skills/client-hp-generator/scripts/render-pdf.mjs demos/<YYYYMMDD>-<slug>/estimate.html demos/<YYYYMMDD>-<slug>/estimate.pdf`
3. 生成した `estimate.pdf` を `read_file` で目視確認し、ページ溢れ・文字切れがないことを確認する。

---

## Step 4: 動作確認と大智さんへの報告

1. 別JSファイルがある場合は `node --check` で構文エラーゼロを確認する。
2. `estimate.pdf` のレイアウト・余白を `read_file` で目視確認する。
3. 報告では以下を簡潔かつわかりやすく伝える：
   - 取得したヒアリング案件の要約（誰の・どのモードの入力か）
   - 作成した [proposal.md](file://...)・[estimate.pdf](file://...)・[index.html](file://...) へのクリック可能なリンク
   - 試作デモHPをブラウザですぐ開く方法（またはプレビュー案内）
   - お客様へそのまま送れる送付文（[estimate-and-contract-guide.md](./references/estimate-and-contract-guide.md) 準拠）
   - 今回「未記入」だったため仮案で補完したポイント＆次回確認すべき質問
