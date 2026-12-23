/**
 * DAICHI SHIMAHARA #33 - VISUAL SITE-MAP PHOTO & AI COPYWRITING ADMIN LOGIC (Refactored)
 */

(function () {
  'use strict';

  const API_NEWS_URL = '/api/news';
  const API_PHOTOS_URL = '/api/photos';
  const API_TEXTS_URL = '/api/texts';
  const API_WORKS_URL = '/api/works';
  const API_MEDIA_CATALOG_URL = '/api/media-catalog';
  const API_AI_WRITE_URL = '/api/ai-write';
  const API_IMAGES_META_URL = '/api/images/meta';
  const API_UPLOAD_URL = '/api/upload';
  const API_DELETE_IMAGE_URL = '/api/delete-image';
  const API_PUBLISH_URL = '/api/publish';
  const API_INQUIRIES_URL = '/api/inquiries';

  const LS_NEWS_KEY = 'ds_portfolio_news_data';
  const LS_PHOTOS_KEY = 'ds_portfolio_photos_data';
  const LS_TEXTS_KEY = 'ds_portfolio_texts_data';
  const LS_WORKS_KEY = 'ds_portfolio_works_data';
  const LS_MEDIA_CATALOG_KEY = 'ds_portfolio_media_catalog';
  const LS_CLOUD_DIRTY_KEY = 'ds_admin_cloud_dirty_v1';
  const LS_CLOUD_PUBLISHED_AT_KEY = 'ds_admin_cloud_published_at_v1';
  const LS_CLOUDINARY_KEY = 'ds_cloudinary_config';
  const DEFAULT_CLOUDINARY_CONFIG = {
    cloudName: 'gsdhsesj',
    uploadPreset: 'daichi_upload'
  };
  const SESSION_AUTH_KEY = 'ds_admin_unlocked_v1';
  const SESSION_PASSCODE_KEY = 'ds_admin_passcode_v1';
  const ADMIN_PASSCODE = '3333';

  const FALLBACK_IMAGES = [
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093955/avfuiwgqjdvtjwek0hhc.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093977/iqrowpa9htxwktfcaxar.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093984/pjru7l6lymhjlces2ocj.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093992/qn6zcfruofjaf3mjxgfn.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093979/ec7ihvvbhikopxdasq3y.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795094013/ulpkaykbvpdnp5butsdf.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795094016/mr9nmb5remzronek0mpe.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093948/aizf7h9kfycdquseaij7.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093972/v8rzrdl7k6ycrten7nsx.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093990/ddfqw4qhrmtgrzg36zjv.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093982/b35jw5dvrhhkbicshf6y.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093970/f9mdcjgxjvj8wmbufqqb.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093950/hictt18ticspdyty6nlb.jpg',
    'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093987/wfkeoywnaxmdi9fmw2bu.jpg'
  ];

  const DEFAULT_PHOTOS_DATA = {
    slots: {
      hero: {
        label: '① トップ画面（ABOUT）右側のメイン写真',
        section: '① ABOUT（トップ画面）',
        src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093955/avfuiwgqjdvtjwek0hhc.jpg',
        alt: '島原大智 ポートレート写真'
      },
      statement_1: {
        label: '② STATEMENT【左カード】背景写真',
        section: '② STATEMENT（3つの柱）',
        src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093990/ddfqw4qhrmtgrzg36zjv.jpg',
        alt: 'EXCELLENCEでの試合・チーム風景'
      },
      statement_2: {
        label: '② STATEMENT【真ん中カード】背景写真',
        section: '② STATEMENT（3つの柱）',
        src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093982/b35jw5dvrhhkbicshf6y.jpg',
        alt: '愛媛県クラブチームとの練習・交流風景'
      },
      statement_3: {
        label: '② STATEMENT【右カード】背景写真',
        section: '② STATEMENT（3つの柱）',
        src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093970/f9mdcjgxjvj8wmbufqqb.jpg',
        alt: 'チームの熱量とストーリーを表現する一枚'
      },
      vision_1: {
        label: '④ VISION【左：地方遠征カード】写真',
        section: '④ VISION（今後の展望）',
        src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093950/hictt18ticspdyty6nlb.jpg',
        alt: '地方遠征 & 海辺での一枚'
      },
      vision_2: {
        label: '④ VISION【右：チーム募集カード】写真',
        section: '④ VISION（今後の展望）',
        src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093987/wfkeoywnaxmdi9fmw2bu.jpg',
        alt: '黒ユニフォーム チーム集合写真'
      }
    },
    gallery: [
      { id: 'gal-1', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093977/iqrowpa9htxwktfcaxar.jpg', alt: '島原大智 オフショット写真 1（練習・遠征風景）' },
      { id: 'gal-2', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093984/pjru7l6lymhjlces2ocj.jpg', alt: '島原大智 オフショット写真 2（チームメイトとの交流）' },
      { id: 'gal-3', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093992/qn6zcfruofjaf3mjxgfn.jpg', alt: '島原大智 オフショット写真 3（体育館でのワンシーン）' },
      { id: 'gal-4', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093979/ec7ihvvbhikopxdasq3y.jpg', alt: '島原大智 愛媛遠征オフショット（蛇口みかんジュース）' },
      { id: 'gal-5', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795094013/ulpkaykbvpdnp5butsdf.jpg', alt: '島原大智 オフショット写真 5（遠征先でのスナップ）' },
      { id: 'gal-6', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795094016/mr9nmb5remzronek0mpe.jpg', alt: '島原大智 オフショット写真 6（バスケ仲間との記念撮影）' },
      { id: 'gal-7', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093948/aizf7h9kfycdquseaij7.jpg', alt: '島原大智 オフショット写真 7（コートサイド風景）' },
      { id: 'gal-8', src: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093972/v8rzrdl7k6ycrten7nsx.jpg', alt: '島原大智 オフショット写真 8（試合後のオフショット）' }
    ]
  };

  const DEFAULT_TEXTS_DATA = {
    hero_tag: 'EXCELLENCE // #33',
    hero_desc: 'インサイド・アウトサイドともに対応できるオールラウンドプレイヤー。高い運動量とフィジカルを活かしたトランジション、ゴール下でのリバウンドでチームの勝利に貢献する。',
    statement_sub: 'コートの上で流した汗も、コートの外で創る熱狂も。\nすべては、バスケットボールを通じて人と繋がり、本気で生きる証。',
    statement_1_title: '192cmの肉体を張り、\n大人になっても本気で勝利に飢える。',
    statement_1_text: '久我山高校でIH3年連続出場、大学、そして社会人クラブ『EXCELLENCE』へ。大人になってもバスケは趣味で終わらない。192cmのサイズでゴール下を死守し、泥臭くルーズボールへ飛び込む瞬間に情熱を燃やしています。',
    statement_2_title: '東京から愛媛、全国へ。\n1つのボールが世代の壁を溶かす。',
    statement_2_text: '所属や肩書き、地域の枠なんて関係ない。愛媛をはじめ全国各地の体育館へ赴き、初対面の仲間とも全力のパス1本で本音で繋がる。バスケが持つ“人と人を爆発的に結びつける引力”を、自らの足で広げています。',
    statement_3_title: 'スポーツから企業案件まで、\n想いが伝わるWebと映像を創る。',
    statement_3_text: 'スポーツ領域にとどまらず、企業のコーポレートサイト、ブランドLP、プロモーション動画まであらゆる分野に対応。机上のテンプレに頼らず、理念や熱量を深く汲み取り、企画からデザイン・実装までワンストップで形にします。',
    vision_1_title: '地方遠征 & チーム訪問活動',
    vision_1_text: '現在は東京のチーム（EXCELLENCE）に所属しながら、都内だけでなく地方のチームや練習現場にも積極的に足を運んでいます。\n\n特に愛媛県にはよくお邪魔させていただいており、バスケをしていなければ出会えなかった素晴らしい仲間や指導者の方々と貴重な縁を築いています。',
    vision_2_title: 'チーム関係者の皆様へ & 今後の夢',
    vision_2_text: '【練習参加・交流チーム随時募集中】\n練習参加や合同練習を受け入れていただける社会人・クラブチーム様がございましたら、ぜひお気軽にご連絡ください！\n\n【FUTURE VISION】\n将来的には自身のYouTubeチャンネルを開設し、「全国の社会人バスケチーム訪問旅」プロジェクトを始動予定。各地のチームの魅力やバスケの楽しさを発信していきます。',
    gallery_lead: 'コート上の真剣勝負から、遠征先でのリラックスした一コマまで。\nバスケを通じて生まれる、かけがえのない思い出と仲間との絆を大切にしています。',
    gallery_place: '都内・愛媛県・各遠征先体育館',
    gallery_activity: '練習試合・地方遠征・グルメ食べ歩き',
    gallery_contact: '合同練習・見学・体験 随時受付中',
    profile_height: '192',
    profile_weight: '88',
    profile_position: 'CF',
    profile_hometown: '東京都',
    profile_jersey: '#33',
    profile_age: '26',
    profile_shoes: 'ASICS',
    profile_team: 'EXCELLENCE',
    profile_strength_1_title: 'インサイド & アウトサイド対応',
    profile_strength_1_desc: '192cmの高さを活かしたゴール下の攻防だけでなく、外からのドライブや合わせにも柔軟に対応できるオールラウンドなプレイエリアを持つ。',
    profile_strength_2_title: 'トランジションからのポストアップ',
    profile_strength_2_desc: '攻守の切り替えの速さを活かし、相手ディフェンスの陣形が整う前に素早くインサイドへ侵入。有利な体勢からの強力なポストプレーで確実に得点を狙う。',
    profile_strength_3_title: 'ゴール下を制するリバウンド',
    profile_strength_3_desc: 'オフェンス・ディフェンス問わず、粘り強いポジショニングとスクリーンアウトでボールを確保。セカンドチャンスを生み出すインサイドの柱。',
    profile_achievements: [
      { icon: '🏆', team: '木場レッドシャークス', badge: '東京都ベスト8', sub: '関東招待大会 出場', highlight: false },
      { icon: '⭐', team: '深川第五中学校', badge: '学校史上初 東京都ベスト8', sub: '歴史を塗り替える快挙進出', highlight: false },
      { icon: '🔥', team: '國學院大學久我山高校', badge: 'インターハイ 3年連続出場', sub: '全国高校総体（3大会連続）', highlight: true }
    ]
  };

  // 各セクションのAIモーダル設定（ラベル・ワンタップ例文）
  const AI_SECTION_CONFIG = {
    hero: {
      modalTitle: '① トップ画面（ABOUT）の自己紹介文をAIで作成・変更',
      titleKey: 'hero_tag',
      bodyKey: 'hero_desc',
      titleLabel: '肩書きタグ（英語・背番号など）',
      bodyLabel: 'メイン自己紹介文',
      chips: [
        '192cmのオールラウンダーとしてゴール下とリバウンドで勝利に貢献',
        '社会人バスケEXCELLENCEで戦いつつ、Web・映像クリエイターとしても活動',
        'バスケの情熱とクリエイティブの力でコート内外に熱狂を創る'
      ]
    },
    statement_1: {
      modalTitle: '② STATEMENT【左カード：ON THE COURT】の文章をAIで作成',
      titleKey: 'statement_1_title',
      bodyKey: 'statement_1_text',
      titleLabel: 'カード見出し（改行すると2行になります）',
      bodyLabel: 'カード本文',
      chips: [
        '192cmのフィジカルでゴール下を支配し、大人になっても本気で勝利を目指す',
        '久我山高校から大学、社会人EXCELLENCEまで一貫して泥臭いリバウンドにこだわる',
        '週末のコートで流す汗と勝利への執念が人生の原動力'
      ]
    },
    statement_2: {
      modalTitle: '② STATEMENT【真ん中カード：BEYOND BORDERS】の文章をAIで作成',
      titleKey: 'statement_2_title',
      bodyKey: 'statement_2_text',
      titleLabel: 'カード見出し',
      bodyLabel: 'カード本文',
      chips: [
        '東京から愛媛、全国の体育館へ足を運び、バスケを通じて世代や地域を超えて繋がる',
        '初対面の仲間ともパス1本で本音で語り合えるバスケの引力を広げる',
        '全国のクラブチームとの合同練習や交流を通じて一生モノの仲間を作る'
      ]
    },
    statement_3: {
      modalTitle: '② STATEMENT【右カード：CREATIVE & WEB】の文章をAIで作成',
      titleKey: 'statement_3_title',
      bodyKey: 'statement_3_text',
      titleLabel: 'カード見出し',
      bodyLabel: 'カード本文',
      chips: [
        'スポーツチームから一般企業・店舗まで、想いと熱量が伝わるWebサイトと動画を制作',
        'テンプレに頼らず企画からデザイン・実装までワンストップで形にする',
        '卒団記念ムービーやコーポレートサイトなど、心を動かすクリエイティブを提供'
      ]
    },
    vision_1: {
      modalTitle: '④ VISION【左：地方遠征カード】の文章をAIで作成',
      titleKey: 'vision_1_title',
      bodyKey: 'vision_1_text',
      titleLabel: 'カードタイトル',
      bodyLabel: 'カード本文',
      chips: [
        '東京のEXCELLENCEで活動しながら愛媛など全国各地のチームへ遠征・交流している',
        '地方遠征での熱いマッチアップと現地の仲間との出会いが最高の財産',
        'これからも全国各地のコートへ足を運び、バスケの輪を広げていきたい'
      ]
    },
    vision_2: {
      modalTitle: '④ VISION【右：チーム募集＆今後の夢カード】の文章をAIで作成',
      titleKey: 'vision_2_title',
      bodyKey: 'vision_2_text',
      titleLabel: 'カードタイトル',
      bodyLabel: 'カード本文',
      chips: [
        '合同練習や練習参加を受け入れてくださるチームを随時募集中！将来はYouTubeで全国バスケ旅を発信したい',
        'バスケの交流もWeb・動画制作のご相談もいつでも大歓迎！一緒に面白いことを創りたい',
        '全国の社会人バスケチームの魅力を映像とWebで発信するプロジェクトを始動予定'
      ]
    },
    gallery: {
      modalTitle: '⑤ GALLERY（オフショット）の紹介文・項目をAIで作成',
      titleKey: null,
      bodyKey: 'gallery_lead',
      titleLabel: '',
      bodyLabel: 'オフショット紹介リード文',
      chips: [
        '試合の真剣勝負から遠征先でのグルメや仲間との笑顔まで、バスケがある日常の思い出',
        '都内や愛媛遠征での練習風景と、コートを離れたリラックスしたオフショット集',
        'バスケを通じて出会った仲間との絆と、全力で楽しむ日々の記録'
      ]
    },
    profile_strength_1: {
      modalTitle: '🏀 PROFILE【強み 01】をAIで作成・書き換え',
      titleKey: 'profile_strength_1_title',
      bodyKey: 'profile_strength_1_desc',
      titleLabel: '強みタイトル（01）',
      bodyLabel: 'プレイスタイル解説文',
      chips: [
        '192cmの高さを活かしつつアウトサイドからのドライブや合わせもできるオールラウンド性',
        '内外どちらからも得点を狙える柔軟なオフェンス力と広いシュートレンジ',
        'サイズと機動力でミスマッチを突き続ける万能型フォワード'
      ]
    },
    profile_strength_2: {
      modalTitle: '🏀 PROFILE【強み 02】をAIで作成・書き換え',
      titleKey: 'profile_strength_2_title',
      bodyKey: 'profile_strength_2_desc',
      titleLabel: '強みタイトル（02）',
      bodyLabel: 'プレイスタイル解説文',
      chips: [
        '速攻・トランジションから素早くペイントへ飛び込みポストアップで得点する',
        '攻守の切り替えの速さで相手より先にゴール下を取り切る走力とフィジカル',
        'ビッグマンでありながら先頭を走ってチャンスを作るスピード＆パワー'
      ]
    },
    profile_strength_3: {
      modalTitle: '🏀 PROFILE【強み 03】をAIで作成・書き換え',
      titleKey: 'profile_strength_3_title',
      bodyKey: 'profile_strength_3_desc',
      titleLabel: '強みタイトル（03）',
      bodyLabel: 'プレイスタイル解説文',
      chips: [
        '粘り強いボックスアウトと嗅覚でオフェンス・ディフェンス両方のリバウンドを制圧',
        'ルーズボールやセカンドチャンスに泥臭く飛び込みチームに勢いをもたらす柱',
        'ペイントエリアを守り抜き、味方に安心感を与えるディフェンス＆リバウンド'
      ]
    }
  };

  const CATEGORY_MAP = {
    SPECIAL: { label: 'SPECIAL', badgeClass: 'badge-special' },
    PRIVATE: { label: 'PRIVATE', badgeClass: 'badge-private' },
    TEAM: { label: 'TEAM', badgeClass: 'badge-team' },
    GAME: { label: 'GAME', badgeClass: 'badge-game' },
    VISIT: { label: 'VISIT', badgeClass: 'badge-visit' },
    CREATIVE: { label: 'CREATIVE', badgeClass: 'badge-creative' },
    INFO: { label: 'INFO', badgeClass: 'badge-game' }
  };

  let photosData = JSON.parse(JSON.stringify(DEFAULT_PHOTOS_DATA));
  let textsData = JSON.parse(JSON.stringify(DEFAULT_TEXTS_DATA));
  let newsList = [];
  let worksList = [];
  let mediaCatalog = [];
  let availableImages = [];
  let imagesMetaList = [];
  let isServerOnline = false;
  let editingItemId = null;
  let activePickerCallback = null;
  let activeAiTargetKey = null;

  // 3,000枚対応：アルバム絞り込み・検索・ページネーション状態
  let currentLibraryAlbum = 'all';
  let currentLibrarySearch = '';
  let libraryVisibleLimit = 24;
  let currentPickerAlbum = 'all';
  let currentPickerSearch = '';
  let currentPickerSelectedUrl = '';

  // DOM要素
  const authGate = document.getElementById('admin-auth-gate');
  const authForm = document.getElementById('auth-gate-form');
  const authInput = document.getElementById('auth-passcode');
  const authError = document.getElementById('auth-error');
  const btnLockAdmin = document.getElementById('btn-lock-admin');
  const btnUndoAdmin = document.getElementById('btn-undo-admin');
  const btnPublishLive = document.getElementById('btn-publish-live');
  const btnPublishLiveText = document.getElementById('btn-publish-live-text');
  const unsavedDot = document.getElementById('unsaved-dot');
  const serverStatus = document.getElementById('server-status');
  const toast = document.getElementById('admin-toast');

  // ⑤ 保存＆公開1ボタン化 ＆ Undo履歴スタック
  const MAX_UNDO_HISTORY = 15;
  let undoHistory = [];
  let lastSnapshotJson = '';
  let isRestoringUndo = false;
  let hasUnpublishedChanges = false;

  const galleryTopGrid = document.getElementById('admin-gallery-top-grid');
  const galleryExtraGrid = document.getElementById('admin-gallery-extra-grid');
  const btnAddGalleryPhoto = document.getElementById('btn-add-gallery-photo');

  const vmapNewsCardsGrid = document.getElementById('vmap-news-cards-grid');
  const vmapNewsEditorBox = document.getElementById('vmap-news-editor-box');
  const btnToggleNewsForm = document.getElementById('btn-toggle-news-form');

  const libraryDropzone = document.getElementById('library-dropzone');
  const libraryFileInput = document.getElementById('library-file-input');
  const libraryUploadStatus = document.getElementById('library-upload-status');
  const libraryUploadStatusText = document.getElementById('library-upload-status-text');
  const libraryMediaGrid = document.getElementById('library-media-grid');
  const libraryCountBadge = document.getElementById('library-count-badge');

  // Photo Picker Modal DOM
  const pickerModal = document.getElementById('photo-picker-modal');
  const pickerBackdrop = document.getElementById('photo-picker-backdrop');
  const pickerCloseBtn = document.getElementById('picker-close-btn');
  const pickerTitle = document.getElementById('picker-modal-title');
  const pickerGrid = document.getElementById('picker-photos-grid');
  const pickerFileInput = document.getElementById('picker-file-input');
  const btnPickerUploadTrigger = document.getElementById('btn-picker-upload-trigger');
  const pickerUploadHint = document.getElementById('picker-upload-hint');

  // AI Writer Modal DOM
  const aiModal = document.getElementById('ai-writer-modal');
  const aiBackdrop = document.getElementById('ai-writer-backdrop');
  const aiCloseBtn = document.getElementById('ai-modal-close-btn');
  const aiModalTitle = document.getElementById('ai-modal-title');
  const aiModalNuance = document.getElementById('ai-modal-nuance');
  const btnAiModalGenerate = document.getElementById('btn-ai-modal-generate');
  const aiModalChips = document.getElementById('ai-modal-chips');
  const aiModalProposals = document.getElementById('ai-modal-proposals');
  const aiModalTitleGroup = document.getElementById('ai-modal-title-group');
  const aiModalTitleLabel = document.getElementById('ai-modal-title-label');
  const aiModalEditTitle = document.getElementById('ai-modal-edit-title');
  const aiModalBodyLabel = document.getElementById('ai-modal-body-label');
  const aiModalEditBody = document.getElementById('ai-modal-edit-body');
  const aiModalGalleryExtra = document.getElementById('ai-modal-gallery-extra');
  const aiModalGalPlace = document.getElementById('ai-modal-gal-place');
  const aiModalGalActivity = document.getElementById('ai-modal-gal-activity');
  const aiModalGalContact = document.getElementById('ai-modal-gal-contact');
  const btnAiModalCancel = document.getElementById('btn-ai-modal-cancel');
  const btnAiModalSave = document.getElementById('btn-ai-modal-save');

  // NEWS Form & Inline AI DOM
  const newsAiNuanceInput = document.getElementById('news-ai-nuance-input');
  const btnNewsAiGenerate = document.getElementById('btn-news-ai-generate');
  const newsAiProposalsList = document.getElementById('news-ai-proposals-list');
  const form = document.getElementById('news-form');
  const editIdInput = document.getElementById('edit-item-id');
  const dateInput = document.getElementById('news-date');
  const categorySelect = document.getElementById('news-category');
  const titleInput = document.getElementById('news-title');
  const imageSelect = document.getElementById('news-image');
  const btnPickNewsPhoto = document.getElementById('btn-pick-news-photo');
  const descTextarea = document.getElementById('news-desc');
  const formModeTitle = document.getElementById('form-mode-title');
  const btnSubmitText = document.getElementById('btn-submit-text');
  const btnCancelEdit = document.getElementById('btn-cancel-edit');
  const btnResetForm = document.getElementById('btn-reset-form');

  const prevImg = document.getElementById('prev-img');
  const prevBadge = document.getElementById('prev-badge');
  const prevDate = document.getElementById('prev-date');
  const prevTitle = document.getElementById('prev-title');
  const prevDesc = document.getElementById('prev-desc');

  document.addEventListener('DOMContentLoaded', async () => {
    initAuthGate();
    initDefaultDate();
    initEventListeners();
    await checkServerAndLoadData();
    updateLivePreview();
    if (sessionStorage.getItem(SESSION_AUTH_KEY) === 'true') {
      checkCloudPublishCapability();
      loadInquiriesFromCloud(true);
    }
  });

  function initAuthGate() {
    if (!authGate) return;
    if (sessionStorage.getItem(SESSION_AUTH_KEY) === 'true') {
      authGate.classList.add('is-unlocked');
    }

    if (authForm) {
      authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = (authInput.value || '').trim();
        if (code === ADMIN_PASSCODE) {
          sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
          sessionStorage.setItem(SESSION_PASSCODE_KEY, code);
          authGate.classList.add('is-unlocked');
          authError.style.display = 'none';
          authInput.value = '';
          showToast('ロックを解除しました！', 'success');
          checkCloudPublishCapability();
          loadInquiriesFromCloud(true);
        } else {
          authError.style.display = 'block';
          authInput.select();
        }
      });
    }

    if (btnLockAdmin) {
      btnLockAdmin.addEventListener('click', () => {
        sessionStorage.removeItem(SESSION_AUTH_KEY);
        sessionStorage.removeItem(SESSION_PASSCODE_KEY);
        authGate.classList.remove('is-unlocked');
        if (authInput) authInput.focus();
      });
    }
  }

  function initDefaultDate() {
    if (!dateInput) return;
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  function initEventListeners() {
    if (btnUndoAdmin) {
      btnUndoAdmin.addEventListener('click', restorePreviousSnapshot);
    }

    if (btnPublishLive) {
      btnPublishLive.addEventListener('click', publishToGitHub);
    }

    // 入力欄以外で Cmd+Z / Ctrl+Z を押したときも Undo に対応
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        if (undoHistory.length > 0) {
          e.preventDefault();
          restorePreviousSnapshot();
        }
      }
    });

    // 📸 写真変更ボタン
    document.querySelectorAll('[data-slot-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotKey = btn.getAttribute('data-slot-trigger');
        const slotObj = photosData.slots && photosData.slots[slotKey];
        if (!slotObj) return;

        openPhotoPicker(`${slotObj.label} を選ぶ`, slotObj.src, async (newUrl) => {
          slotObj.src = newUrl;
          await savePhotosData();
          renderVisualSlots();
          renderLibraryAdmin();
          showToast(`「${slotObj.label}」の写真を変更しました！`, 'success');
        });
      });
    });

    // 🔼⏺🔽 写真の上下位置（トリミング）ワンクリック調整ボタン（固定スロット）
    document.querySelectorAll('[data-slot-pos-slot]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slotKey = btn.getAttribute('data-slot-pos-slot');
        const pos = btn.getAttribute('data-pos') || 'center';
        const slotObj = photosData.slots && photosData.slots[slotKey];
        if (!slotObj) return;
        slotObj.position = pos;
        await savePhotosData();
        renderVisualSlots();
        const labelMap = { top: '上寄り（顔・上部重視）', center: '中央', bottom: '下寄り（下部重視）' };
        showToast(`写真の位置を「${labelMap[pos] || pos}」に調整しました！`, 'success');
      });
    });

    // ✨ AI文章作成・変更ボタン（① ABOUT / ② STATEMENT / ④ VISION / ⑤ GALLERY）
    document.querySelectorAll('[data-ai-text-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetKey = btn.getAttribute('data-ai-text-trigger');
        openAiTextModal(targetKey);
      });
    });

    // ⑤ GALLERY 写真追加ボタン
    if (btnAddGalleryPhoto) {
      btnAddGalleryPhoto.addEventListener('click', () => {
        openPhotoPicker('⑤ オフショット（GALLERY）に新しい写真を追加', '', async (selectedUrl) => {
          photosData.gallery.push({
            id: 'gal-' + Date.now(),
            src: selectedUrl,
            alt: `島原大智 オフショット写真 ${photosData.gallery.length + 1}`
          });
          await savePhotosData();
          renderGalleryAdmin();
          renderLibraryAdmin();
          showToast('オフショット写真を追加しました！', 'success');
        });
      });
    }

    // ③ NEWS 新規投稿フォーム開閉
    if (btnToggleNewsForm && vmapNewsEditorBox) {
      btnToggleNewsForm.addEventListener('click', () => {
        const isHidden = vmapNewsEditorBox.style.display === 'none';
        if (isHidden) {
          cancelEdit();
          vmapNewsEditorBox.style.display = 'block';
          vmapNewsEditorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (newsAiNuanceInput) newsAiNuanceInput.focus();
        } else {
          vmapNewsEditorBox.style.display = 'none';
        }
      });
    }

    // ③ NEWS フォーム内のAI記事生成
    if (btnNewsAiGenerate) {
      btnNewsAiGenerate.addEventListener('click', async () => {
        const nuance = (newsAiNuanceInput && newsAiNuanceInput.value.trim()) || '最近のバスケの試合や活動の近況報告';
        await runNewsInlineAi(nuance);
      });
    }

    document.querySelectorAll('[data-news-chip]').forEach((chip) => {
      chip.addEventListener('click', async () => {
        const text = chip.getAttribute('data-news-chip') || '';
        if (newsAiNuanceInput) newsAiNuanceInput.value = text;
        await runNewsInlineAi(text);
      });
    });

    initLibraryUploader();
    initPickerModal();
    initAiWriterModal();
    initWorksAdminEvents();
    initCloudAndAlbumFilters();
    initNewsSnsFeature();
    initProfileAdminEvents();
    initInquiriesAdminEvents();
    initBookmarkCopyButtons();

    if (form) {
      dateInput.addEventListener('input', updateLivePreview);
      categorySelect.addEventListener('change', updateLivePreview);
      titleInput.addEventListener('input', updateLivePreview);
      imageSelect.addEventListener('change', updateLivePreview);
      descTextarea.addEventListener('input', updateLivePreview);
      form.addEventListener('submit', handleFormSubmit);
    }

    if (btnPickNewsPhoto) {
      btnPickNewsPhoto.addEventListener('click', () => {
        openPhotoPicker('③ お知らせのアイキャッチ写真を選択', imageSelect.value, (selectedUrl) => {
          addImageOption(selectedUrl, true);
          updateLivePreview();
        });
      });
    }

    if (btnCancelEdit) {
      btnCancelEdit.addEventListener('click', () => {
        cancelEdit();
        if (vmapNewsEditorBox) vmapNewsEditorBox.style.display = 'none';
      });
    }

    if (btnResetForm) {
      btnResetForm.addEventListener('click', () => {
        cancelEdit();
        form.reset();
        initDefaultDate();
        updateLivePreview();
      });
    }
  }

  /**
   * 共通データ読み込み・保存ヘルパー（DRYリファクタリング済）
   */
  async function loadResourceWithFallback(apiUrl, staticPath, lsKey) {
    try {
      const res = await fetch(isServerOnline ? apiUrl : staticPath, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch (e) {}
    const saved = localStorage.getItem(lsKey);
    if (saved) {
      try { return JSON.parse(saved); } catch (err) {}
    }
    try {
      const sRes = await fetch(staticPath, { cache: 'no-store' });
      if (sRes.ok) return await sRes.json();
    } catch (err) {}
    return null;
  }

  async function persistResource(apiUrl, lsKey, dataObj) {
    localStorage.setItem(lsKey, JSON.stringify(dataObj));
    if (isServerOnline) {
      try {
        await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataObj)
        });
      } catch (e) {}
    } else {
      localStorage.setItem(LS_CLOUD_DIRTY_KEY, '1');
    }
  }

  function readLocalStorageJson(lsKey) {
    try {
      const raw = localStorage.getItem(lsKey);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function collectPhotoUrls(photosObj) {
    const urls = new Set();
    if (!photosObj || typeof photosObj !== 'object') return urls;
    if (photosObj.slots && typeof photosObj.slots === 'object') {
      Object.values(photosObj.slots).forEach((s) => {
        if (s && s.src) urls.add(s.src);
      });
    }
    if (Array.isArray(photosObj.gallery)) {
      photosObj.gallery.forEach((g) => {
        if (g && g.src) urls.add(g.src);
      });
    }
    return urls;
  }

  function hasUnsyncedBrowserPhotos(localPhotos, staticPhotos, localCat, staticCat) {
    const staticCatUrls = new Set(
      (Array.isArray(staticCat) ? staticCat : []).map((c) => c && c.url).filter(Boolean)
    );
    if (Array.isArray(localCat) && localCat.some((c) => c && c.url && !staticCatUrls.has(c.url))) {
      return true;
    }
    const staticPhotoUrls = collectPhotoUrls(staticPhotos);
    const localPhotoUrls = collectPhotoUrls(localPhotos);
    for (const url of localPhotoUrls) {
      if (!staticPhotoUrls.has(url)) return true;
    }
    return false;
  }

  function isLocalPreviewHost() {
    const host = (window.location && window.location.hostname) || '';
    return host === 'localhost' || host === '127.0.0.1';
  }

  /**
   * 管理者用クラウドAPI共通フェッチヘルパー（パスコード認証・JSON検証・統一エラー処理）
   */
  async function adminApiFetch(url, { method = 'GET', body } = {}) {
    const headers = { 'X-Admin-Passcode': getActiveAdminPasscode() };
    const init = { method, cache: 'no-store', headers };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }

    const res = await fetch(url, init);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return { res, isJson: false, data: null };
    }

    const data = await res.json();
    return { res, isJson: true, data };
  }

  async function checkCloudPublishCapability() {
    if (isServerOnline) return;
    try {
      const { res, isJson, data } = await adminApiFetch(API_PUBLISH_URL);
      if (!isJson || !res.ok || !data || !data.ok || data.mode !== 'cloud') return;
      if (data.configured) {
        setServerStatus(true, '☁️ クラウド本番直結中（PC・スマホからそのまま本番公開OK）');
      } else {
        setServerStatus(false, '☁️ クラウド公開準備中（VercelへGITHUB_TOKEN登録で有効化）');
      }
    } catch (_) {
      // keep existing status
    }
  }

  /**
   * サーバー＆ローカルデータの読み込み
   */
  async function checkServerAndLoadData() {
    let staticPhotos = null;
    if (isLocalPreviewHost()) {
      try {
        const res = await fetch(API_PHOTOS_URL, { cache: 'no-store' });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          const loadedPhotos = await res.json();
          if (loadedPhotos && loadedPhotos.slots && Array.isArray(loadedPhotos.gallery)) {
            photosData = loadedPhotos;
          }
          isServerOnline = true;
          setServerStatus(true, 'AIエンジン＆サーバー接続中（変更すると即サイトに反映）');
        }
      } catch (_) {
        isServerOnline = false;
      }
    }

    if (!isServerOnline) {
      setServerStatus(false, 'ブラウザAI＆保存モード');
      staticPhotos = await loadResourceWithFallback(API_PHOTOS_URL, 'data/photos.json', LS_PHOTOS_KEY);
      if (staticPhotos && staticPhotos.slots && Array.isArray(staticPhotos.gallery)) {
        photosData = staticPhotos;
      }
    }

    const loadedTexts = await loadResourceWithFallback(API_TEXTS_URL, 'data/site_texts.json', LS_TEXTS_KEY);
    if (loadedTexts && typeof loadedTexts === 'object') {
      textsData = { ...DEFAULT_TEXTS_DATA, ...loadedTexts };
    }

    const loadedNews = await loadResourceWithFallback(API_NEWS_URL, 'data/news.json', LS_NEWS_KEY);
    if (Array.isArray(loadedNews)) newsList = loadedNews;

    const loadedWorks = await loadResourceWithFallback(API_WORKS_URL, 'data/works.json', LS_WORKS_KEY);
    if (Array.isArray(loadedWorks)) worksList = loadedWorks;

    const loadedCat = await loadResourceWithFallback(API_MEDIA_CATALOG_URL, 'data/media_catalog.json', LS_MEDIA_CATALOG_KEY);
    if (Array.isArray(loadedCat)) mediaCatalog = loadedCat;

    // クラウドモード時：未公開のブラウザ下書き（またはさっきアップした未同期写真）があれば自動復元！
    let restoredCloudDraft = false;
    if (!isServerOnline) {
      const localPhotos = readLocalStorageJson(LS_PHOTOS_KEY);
      const localTexts = readLocalStorageJson(LS_TEXTS_KEY);
      const localNews = readLocalStorageJson(LS_NEWS_KEY);
      const localWorks = readLocalStorageJson(LS_WORKS_KEY);
      const localCat = readLocalStorageJson(LS_MEDIA_CATALOG_KEY);

      const isDirty = localStorage.getItem(LS_CLOUD_DIRTY_KEY) === '1';
      const publishedAt = Number(localStorage.getItem(LS_CLOUD_PUBLISHED_AT_KEY) || 0);
      const recentlyPublished = publishedAt > 0 && Date.now() - publishedAt < 90 * 1000;
      const hasNewLocalPhotos = hasUnsyncedBrowserPhotos(localPhotos, staticPhotos, localCat, loadedCat);

      if (isDirty || recentlyPublished || hasNewLocalPhotos) {
        if (localPhotos && localPhotos.slots && Array.isArray(localPhotos.gallery)) {
          photosData = localPhotos;
        }
        if (localTexts && typeof localTexts === 'object') {
          textsData = { ...DEFAULT_TEXTS_DATA, ...localTexts };
        }
        if (Array.isArray(localNews)) newsList = localNews;
        if (Array.isArray(localWorks)) worksList = localWorks;
        if (Array.isArray(localCat)) mediaCatalog = localCat;
        if (isDirty || hasNewLocalPhotos) {
          restoredCloudDraft = true;
          localStorage.setItem(LS_CLOUD_DIRTY_KEY, '1');
        }
      }
    }

    await loadImagesList();
    renderVisualSlots();
    renderVisualTexts();
    renderVisualNewsCards();
    renderVisualWorksCards();
    renderGalleryAdmin();
    renderLibraryAdmin();
    initUndoBaseline();

    if (restoredCloudDraft) {
      hasUnpublishedChanges = true;
      updateUndoAndPublishUI();
      showToast('📦 ブラウザに残っていた未公開の写真・変更を復元しました！「🚀 保存して本番公開」で反映できます', 'info');
    }
  }

  async function loadImagesList() {
    availableImages = [...FALLBACK_IMAGES];
    imagesMetaList = [];

    if (isServerOnline) {
      try {
        const metaRes = await fetch(API_IMAGES_META_URL, { cache: 'no-store' });
        if (metaRes.ok) {
          imagesMetaList = await metaRes.json();
          if (imagesMetaList.length > 0) {
            availableImages = imagesMetaList.map((m) => m.url);
          }
        }
      } catch (e) { }
    }

    if (imagesMetaList.length === 0) {
      imagesMetaList = availableImages.map((url) => ({
        filename: url.replace(/^images\//, ''),
        url: url,
        size_kb: null
      }));
    }

    // mediaCatalog のアルバム分類・メモ・外部クラウド写真をマージ
    const catMap = {};
    mediaCatalog.forEach((entry) => {
      if (entry && entry.url) catMap[entry.url] = entry;
    });

    // Cloudinary などの外部URLが imagesMetaList にまだ無ければ先頭に追加
    mediaCatalog.forEach((entry) => {
      if (entry && entry.url && !imagesMetaList.some((m) => m.url === entry.url)) {
        imagesMetaList.unshift({
          filename: entry.filename || entry.url.split('/').pop(),
          url: entry.url,
          size_kb: entry.size_kb || null,
          category: entry.category || 'offshot',
          memo: entry.memo || '',
          source: entry.source || (entry.url.startsWith('http') ? 'cloudinary' : 'local')
        });
      }
    });

    imagesMetaList.forEach((meta) => {
      const c = catMap[meta.url];
      if (c) {
        meta.category = c.category || meta.category || 'offshot';
        meta.memo = c.memo != null ? c.memo : (meta.memo || '');
        meta.source = c.source || meta.source || 'local';
      } else {
        meta.category = meta.category || 'offshot';
        meta.memo = meta.memo || '';
        meta.source = meta.source || 'local';
      }
    });
    availableImages = imagesMetaList.map((m) => m.url);

    if (imageSelect) {
      const currentVal = imageSelect.value;
      imageSelect.innerHTML = '';
      availableImages.forEach((img) => {
        const opt = document.createElement('option');
        opt.value = img;
        opt.textContent = img.replace(/^images\//, '');
        imageSelect.appendChild(opt);
      });
      if (currentVal && availableImages.includes(currentVal)) {
        imageSelect.value = currentVal;
      } else if (availableImages.length > 0) {
        imageSelect.value = availableImages[0];
      }
    }
  }

  function resolvePhotoObjectPosition(pos) {
    if (pos === 'top') return 'center 15%';
    if (pos === 'bottom') return 'center 85%';
    return 'center center';
  }

  function renderVisualSlots() {
    if (!photosData.slots) return;
    Object.entries(photosData.slots).forEach(([slotKey, slotInfo]) => {
      const imgEl = document.getElementById(`vmap-img-${slotKey}`);
      const pos = (slotInfo && slotInfo.position) || 'center';
      if (imgEl && slotInfo && slotInfo.src) {
        imgEl.src = slotInfo.src;
        imgEl.style.objectPosition = resolvePhotoObjectPosition(pos);
      }
      const posBar = document.querySelector(`[data-slot-pos-bar="${slotKey}"]`);
      if (posBar) {
        posBar.querySelectorAll('.photo-pos-btn').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-pos') === pos);
        });
      }
    });
  }

  /**
   * 画面上の各セクションテキストプレビュー（#vmap-txt-*）を最新状態に更新
   */
  function renderVisualTexts() {
    Object.entries(textsData).forEach(([key, val]) => {
      if (typeof val !== 'string' && typeof val !== 'number') return;
      const el = document.getElementById(`vmap-txt-${key}`);
      if (el) {
        el.innerHTML = escapeHtml(String(val)).replace(/\n/g, '<br>');
      }
    });
    renderProfileAdmin();
  }

  /**
   * 🤖 クライアント・サーバー共通 AIコピーライティング生成関数
   */
  async function requestAiProposals(target, nuance) {
    if (isServerOnline) {
      try {
        const res = await fetch(API_AI_WRITE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target, nuance })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.proposals)) return data.proposals;
        }
      } catch (e) { }
    }
    return generateLocalAiCopy(target, nuance);
  }

  function generateLocalAiCopy(target, nuance) {
    const clean = (nuance || '').trim().replace(/\s+/g, ' ') || 'コートでの挑戦と仲間との繋がり';
    const shortCore = clean.length > 28 ? clean.slice(0, 28) + '…' : clean;

    const isGame = /試合|勝|負|大会|得点|点|リバウンド|バスケ|EXCELLENCE|トーナメント/.test(clean);
    const isTrip = /遠征|愛媛|訪問|地方|旅|合宿|練習参加|交流|仲間|体育館/.test(clean);
    const isWork = /Web|WEB|サイト|動画|映像|ムービー|制作|仕事|依頼|企業|LP|卒団/.test(clean);
    const isPrivate = /休日|オフ|ご飯|グルメ|みかん|カフェ|散歩|プライベート/.test(clean);

    let inferredCat = 'INFO';
    if (isGame) inferredCat = 'GAME';
    else if (isTrip) inferredCat = 'VISIT';
    else if (isWork) inferredCat = 'CREATIVE';
    else if (isPrivate) inferredCat = 'PRIVATE';

    if (target === 'hero') {
      return [
        {
          badge: '🔥 パターンA：熱量＆アスリート重視',
          title: 'EXCELLENCE // #33',
          body: `${clean}を体現する192cmのオールラウンドプレイヤー。高い運動量とフィジカルを活かしたトランジション、ゴール下での泥臭いリバウンドでチームの勝利に貢献し、コート内外で熱狂を創り出す。`
        },
        {
          badge: '🤝 パターンB：親しみ＆二刀流ストーリー重視',
          title: 'ATHLETE & CREATOR // #33',
          body: `社会人バスケ『EXCELLENCE』で汗を流しながら、${clean}を大切に活動中。192cmのインサイドプレーで勝利を掴み、Web・映像クリエイティブの力で人やチームの魅力を形にします。`
        },
        {
          badge: '💼 パターンC：スマート＆プロフェッショナル',
          title: 'TOKYO / EXCELLENCE #33',
          body: `競技者としてのストイックな視点と、Web・映像制作の実践力を兼ね備えたハイブリッドプレイヤー。${clean}を軸に、スポーツからビジネス領域まで確かな成果と熱量を届けます。`
        }
      ];
    }

    if (target.startsWith('statement')) {
      return [
        {
          badge: '🔥 パターンA：熱いステートメント風',
          title: `${shortCore}\n本気で挑み続けるからこそ見える景色がある。`,
          body: `${clean}。大人になっても情熱は決して色褪せない。192cmの身体を張ってコートで戦い抜き、バスケを通じて出会うすべての人と本気で向き合い、最高の価値を創り続けます。`
        },
        {
          badge: '🤝 パターンB：共感・ストーリー風',
          title: `バスケが繋ぐ縁と、\n${shortCore}`,
          body: `${clean}という想いを胸に、東京から全国へと活動の幅を広げています。世代や地域の垣根を越えて1つのボールで繋がり、そこで生まれた絆やストーリーを大切に育てています。`
        },
        {
          badge: '💼 パターンC：クリエイティブ＆信頼感風',
          title: `想いをカタチにし、\n${shortCore}`,
          body: `${clean}。テンプレートな表現ではなく、現場の空気感や一人ひとりの情熱を深く汲み取り、見る人の心を動かすWebサイトや映像作品へと昇華させます。`
        }
      ];
    }

    if (target.startsWith('vision')) {
      return [
        {
          badge: '🔥 パターンA：情熱・挑戦スタイル',
          title: shortCore,
          body: `${clean}。\n\n東京（EXCELLENCE）での競技活動にとどまらず、全国のコートや新しいフィールドへ自ら足を運び、バスケとクリエイティブが持つ可能性をこれからも全力で広げていきます。`
        },
        {
          badge: '🤝 パターンB：ウェルカム・交流重視スタイル',
          title: 'バスケの輪を広げる活動 & 今後の展望',
          body: `${clean}。\n\n練習参加や合同練習、またWeb・動画制作のご相談もいつでも大歓迎です！バスケを通じて出会う皆様と一緒に、ワクワクする新しい企画やご縁を創っていければ嬉しいです。`
        },
        {
          badge: '⚡ パターンC：すっきり簡潔スタイル',
          title: `NEXT VISION // ${shortCore}`,
          body: `${clean}をテーマに、コート上のプレーもクリエイティブ制作もさらにアップデートしていきます。ご興味を持っていただけた方はぜひお気軽にお声がけください！`
        }
      ];
    }

    if (target === 'works') {
      const isVideoWork = /動画|映像|ムービー|PV|MV|YouTube|卒団|Filmora|リール/.test(clean);
      const wType = isVideoWork ? 'video' : 'web';
      const wEyebrow = isVideoWork ? 'MEMORIAL & PROMOTION VIDEO' : 'WEB DESIGN & FULL-STACK DEV';
      const wMeta1 = isVideoWork ? '⏱ 制作期間: 約2〜4週間（企画・構成〜映像編集）' : '⏱ 制作領域: 企画設計・UI/UXデザイン・レスポンシブ実装';
      const wMeta2 = isVideoWork ? '🛠 使用ツール: Filmora / 映像演出・サウンド編集' : '🛠 技術構成: HTML5 / CSS3 / JavaScript / SEO構造化設計';
      return [
        {
          badge: '💼 パターンA：王道プロフェッショナル実績',
          type: wType,
          eyebrow: wEyebrow,
          title: shortCore,
          work_badge: isVideoWork ? '企画・構成・制作担当' : '企画・UI設計・フルスクラッチ開発',
          meta1: wMeta1,
          meta2: wMeta2,
          body: `${clean}。クライアント様の理念やターゲット層の導線を徹底的にヒアリングし、テンプレートに頼らないオリジナル設計で制作。視覚的なインパクトと使いやすさ・伝わりやすさを高次元で両立させたプロジェクトです。`,
          quote: '「想いと熱量をダイレクトに届け、見る人の心を動かすクリエイティブへ」'
        },
        {
          badge: '🔥 パターンB：ストーリー＆熱量重視',
          type: wType,
          eyebrow: wEyebrow,
          title: `${shortCore} プロジェクト`,
          work_badge: isVideoWork ? 'ストーリー設計〜制作' : 'コンセプト設計〜デザイン実装',
          meta1: wMeta1,
          meta2: wMeta2,
          body: `${clean}。現場の空気感やそこに込められたストーリーを細部まで汲み取り、見た瞬間に熱量が伝わる構成を追求。公開後も多くの方から高い評価をいただいた実績です。`,
          quote: '「単なる制作物ではなく、長く愛される一生モノの資産をつくる」'
        },
        {
          badge: '⚡ パターンC：成果・ビジネス貢献重視',
          type: wType,
          eyebrow: wEyebrow,
          title: shortCore,
          work_badge: 'ワンストップ制作',
          meta1: wMeta1,
          meta2: wMeta2,
          body: `${clean}。スマホでの見やすさや表示スピード、SEO対策・お問い合わせ導線まで一貫して最適化し、集客・ブランディングに直結する構成を実現しました。`,
          quote: '「スピード・品質・成果にこだわったワンストップ制作」'
        }
      ];
    }

    if (target && target.startsWith('profile_strength')) {
      return [
        {
          badge: '🔥 パターンA：迫力・アスリート重視',
          title: shortCore.replace(/…$/, ''),
          body: `${clean}。192cmの恵まれたサイズと高い運動量を武器に、勝負どころで確実にチームへ流れを引き寄せる最大の強み。`
        },
        {
          badge: '⚡ パターンB：スマート・戦術解説スタイル',
          title: `${shortCore.slice(0, 18)}による圧倒的優位`,
          body: `${clean}。状況判断の速さと正確なポジショニングで相手の守備を崩し、オフェンス・ディフェンス両面で安定した貢献を生み出す。`
        },
        {
          badge: '🤝 パターンC：チーム貢献・泥臭さ重視',
          title: `チームを勝たせる${shortCore.slice(0, 14)}`,
          body: `${clean}。スタッツに表れにくいハードワークも厭わず、仲間が気持ちよくプレーできる土台を作り続けるインサイドの柱。`
        }
      ];
    }

    if (target === 'gallery') {
      return [
        {
          badge: '🤝 パターンA：温かみのあるオフショット紹介',
          title: '日々の練習 & オフショット',
          body: `${clean}。\n試合中の真剣な表情から、練習後や遠征先で仲間と笑い合うリラックスした瞬間まで、バスケがある日常の風景を切り取っています。`
        },
        {
          badge: '🔥 パターンB：アクティブ・臨場感スタイル',
          title: 'ON & OFF COURT MEMORIES',
          body: `${clean}！\n都内の体育館から地方遠征、練習後のグルメ巡りまで、最高の仲間たちと過ごすリアルな日々をお届けします。`
        },
        {
          badge: '⚡ パターンC：ショート＆スタイリッシュ',
          title: 'コート内外のリアルな日常',
          body: `${clean}。\n1つのボールから広がる出会いと、かけがえのない時間を大切にしています。`
        }
      ];
    }

    // NEWS用
    return [
      {
        badge: '🔥 パターンA：熱量＆臨場感レポート',
        category: inferredCat,
        title: `【最新報告】${shortCore}！`,
        body: `${clean}！コートの上での全力プレーと仲間との熱い連携で、非常に充実した時間となりました。いつも温かい応援や交流をいただきありがとうございます！`
      },
      {
        badge: '🤝 パターンB：親しみ＆感謝スタイル',
        category: inferredCat,
        title: `${shortCore}｜仲間と共に過ごした最高の時間`,
        body: `${clean}。こうした日々の積み重ねや皆様とのご縁が、競技にもクリエイティブ制作にも大きなエネルギーを与えてくれています。これからも全力で駆け抜けます！`
      },
      {
        badge: '💼 パターンC：スマート＆プロフェッショナル告知',
        category: inferredCat,
        title: `TOPICS：${shortCore}`,
        body: `${clean}。活動の詳細や制作実績・お問い合わせについては各ページからもご覧いただけます。今後ともよろしくお願いいたします！`
      }
    ];
  }

  /**
   * 🤖 AI文章作成＆編集モーダル（① ABOUT / ② STATEMENT / ④ VISION / ⑤ GALLERY）
   */
  function initAiWriterModal() {
    if (!aiModal) return;

    const closeAiModal = () => {
      aiModal.classList.remove('is-open');
      aiModal.setAttribute('aria-hidden', 'true');
      activeAiTargetKey = null;
    };

    if (aiBackdrop) aiBackdrop.addEventListener('click', closeAiModal);
    if (aiCloseBtn) aiCloseBtn.addEventListener('click', closeAiModal);
    if (btnAiModalCancel) btnAiModalCancel.addEventListener('click', closeAiModal);

    if (btnAiModalGenerate) {
      btnAiModalGenerate.addEventListener('click', async () => {
        if (!activeAiTargetKey) return;
        const nuance = (aiModalNuance && aiModalNuance.value.trim()) || 'バスケへの情熱と仲間との繋がり';
        await renderModalAiProposals(activeAiTargetKey, nuance);
      });
    }

    if (btnAiModalSave) {
      btnAiModalSave.addEventListener('click', async () => {
        if (!activeAiTargetKey) return;
        const cfg = AI_SECTION_CONFIG[activeAiTargetKey];
        if (!cfg) return;

        if (cfg.titleKey && aiModalEditTitle) {
          textsData[cfg.titleKey] = aiModalEditTitle.value.trim();
        }
        if (cfg.bodyKey && aiModalEditBody) {
          textsData[cfg.bodyKey] = aiModalEditBody.value.trim();
        }
        if (activeAiTargetKey === 'gallery') {
          if (aiModalGalPlace) textsData.gallery_place = aiModalGalPlace.value.trim();
          if (aiModalGalActivity) textsData.gallery_activity = aiModalGalActivity.value.trim();
          if (aiModalGalContact) textsData.gallery_contact = aiModalGalContact.value.trim();
        }

        await saveTextsData();
        renderVisualTexts();
        closeAiModal();
        showToast('文章をサイトに反映しました！', 'success');
      });
    }
  }

  function openAiTextModal(targetKey) {
    const cfg = AI_SECTION_CONFIG[targetKey];
    if (!cfg || !aiModal) return;

    activeAiTargetKey = targetKey;
    if (aiModalTitle) aiModalTitle.textContent = cfg.modalTitle;
    if (aiModalNuance) aiModalNuance.value = '';
    if (aiModalProposals) {
      aiModalProposals.style.display = 'none';
      aiModalProposals.innerHTML = '';
    }

    // ワンタップ例文チップを生成
    if (aiModalChips) {
      aiModalChips.innerHTML = '<span class="chip-label">ワンタップ例：</span>';
      (cfg.chips || []).forEach((chipText) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ai-chip';
        b.textContent = `💡 ${chipText.slice(0, 22)}…`;
        b.addEventListener('click', async () => {
          if (aiModalNuance) aiModalNuance.value = chipText;
          await renderModalAiProposals(targetKey, chipText);
        });
        aiModalChips.appendChild(b);
      });
    }

    // 現在の文章をフォームにセット
    if (cfg.titleKey) {
      aiModalTitleGroup.style.display = 'flex';
      aiModalTitleLabel.textContent = cfg.titleLabel;
      aiModalEditTitle.value = textsData[cfg.titleKey] || '';
    } else {
      aiModalTitleGroup.style.display = 'none';
    }

    aiModalBodyLabel.textContent = cfg.bodyLabel;
    aiModalEditBody.value = textsData[cfg.bodyKey] || '';

    if (targetKey === 'gallery' && aiModalGalleryExtra) {
      aiModalGalleryExtra.style.display = 'grid';
      aiModalGalPlace.value = textsData.gallery_place || '';
      aiModalGalActivity.value = textsData.gallery_activity || '';
      aiModalGalContact.value = textsData.gallery_contact || '';
    } else if (aiModalGalleryExtra) {
      aiModalGalleryExtra.style.display = 'none';
    }

    aiModal.classList.add('is-open');
    aiModal.setAttribute('aria-hidden', 'false');
    if (aiModalNuance) aiModalNuance.focus();
  }

  /**
   * 共通AI 3パターン提案カード描画ヘルパー（モーダル・NEWS・WORKS共通）
   */
  async function renderAiProposalCards(container, loadingMessage, targetKey, nuance, btnLabel, onApply) {
    if (!container) return;
    container.style.display = 'grid';
    container.innerHTML = `<div style="grid-column: 1/-1; color: var(--color-accent); font-weight:700;">${escapeHtml(loadingMessage)}</div>`;

    const proposals = await requestAiProposals(targetKey, nuance);
    container.innerHTML = '';

    proposals.forEach((prop) => {
      const card = document.createElement('div');
      card.className = 'ai-proposal-card';
      card.innerHTML = `
        <span class="ai-prop-badge">${escapeHtml(prop.badge)}</span>
        <div class="ai-prop-title">${escapeHtml(prop.title || '').replace(/\n/g, '<br>')}</div>
        <div class="ai-prop-body">${escapeHtml(prop.body || '').replace(/\n/g, '<br>')}</div>
        <button type="button" class="btn-use-proposal">${escapeHtml(btnLabel)}</button>
      `;
      card.querySelector('.btn-use-proposal').addEventListener('click', () => onApply(prop));
      container.appendChild(card);
    });
  }

  async function renderModalAiProposals(targetKey, nuance) {
    await renderAiProposalCards(
      aiModalProposals,
      '🤖 AIが3パターンの文章を作成中...',
      targetKey,
      nuance,
      'この文章をセットする ✓',
      (prop) => {
        if (aiModalEditTitle && prop.title) aiModalEditTitle.value = prop.title;
        if (aiModalEditBody && prop.body) aiModalEditBody.value = prop.body;
        showToast('下の確認欄にセットしました！「💾 この文章をサイトに反映する」で保存できます', 'success');
      }
    );
  }

  /**
   * ③ NEWS フォーム内インラインAIライター
   */
  async function runNewsInlineAi(nuance) {
    await renderAiProposalCards(
      newsAiProposalsList,
      '🤖 AIがニュース記事を3パターン作成中...',
      'news',
      nuance,
      'この記事を使う ✓',
      (prop) => {
        if (titleInput) titleInput.value = prop.title || '';
        if (descTextarea) descTextarea.value = prop.body || '';
        if (categorySelect && prop.category) categorySelect.value = prop.category;
        inlineSnsState.manual = false;
        updateLivePreview();
        showToast('タイトル・本文とSNS投稿文（インスタ＆X用）を自動作成しました！', 'success');
      }
    );
  }

  /**
   * ③ NEWS セクションを実際のカード見た目そのままに描画
   */
  function renderVisualNewsCards() {
    if (!vmapNewsCardsGrid) return;
    vmapNewsCardsGrid.innerHTML = '';

    newsList.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'vmap-news-card-item';

      const catMeta = CATEGORY_MAP[item.category] || { label: item.category, badgeClass: 'badge-game' };
      const posLabel = idx < 3
        ? `🟢 NEWS ${idx + 1}枚目（最初から表示）`
        : `🟠 NEWS ${idx + 1}枚目（「＋もっと見る」枠）`;

      const curPos = item.position || 'center';
      const objPosCss = resolvePhotoObjectPosition(curPos);

      card.innerHTML = `
        <div class="vmap-news-pos-bar">
          <span>${posLabel}</span>
          <span>${escapeHtml(item.date)}</span>
        </div>
        <div class="news-card-img-wrap" style="height: 185px;">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" style="width:100%;height:100%;object-fit:cover;object-position:${objPosCss};">
          <span class="news-badge ${catMeta.badgeClass}">${escapeHtml(catMeta.label)}</span>
        </div>
        <div class="photo-pos-bar photo-pos-bar-compact" aria-label="ニュース写真の位置調整">
          <span class="photo-pos-label">位置：</span>
          <button type="button" class="photo-pos-btn${curPos === 'top' ? ' is-active' : ''}" data-news-pos="top">🔼 上</button>
          <button type="button" class="photo-pos-btn${curPos === 'center' ? ' is-active' : ''}" data-news-pos="center">⏺ 中</button>
          <button type="button" class="photo-pos-btn${curPos === 'bottom' ? ' is-active' : ''}" data-news-pos="bottom">🔽 下</button>
        </div>
        <div class="news-card-body" style="padding: 16px;">
          <h4 class="news-title" style="font-size: 1rem; margin-bottom: 8px;">${escapeHtml(item.title).replace(/\n/g, '<br>')}</h4>
          <p class="news-desc" style="font-size: 0.82rem; -webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;">${escapeHtml(item.desc)}</p>
        </div>
        <div class="vmap-news-actions-bar">
          <button type="button" class="btn-swap-photo btn-news-photo-only">📸 写真</button>
          <button type="button" class="btn-news-sns">📱 SNS投稿</button>
          <button type="button" class="btn-action-edit btn-news-edit" style="flex:1;">✨ 編集</button>
          <button type="button" class="btn-action-delete btn-news-del">削除</button>
        </div>
      `;

      card.querySelectorAll('[data-news-pos]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          item.position = btn.getAttribute('data-news-pos') || 'center';
          await saveNewsData();
          renderVisualNewsCards();
          showToast(`NEWS ${idx + 1}枚目の写真位置を調整しました！`, 'success');
        });
      });

      card.querySelector('.btn-news-photo-only').addEventListener('click', () => {
        openPhotoPicker(`③ NEWS ${idx + 1}枚目「${item.title}」の写真を変更`, item.image, async (newUrl) => {
          item.image = newUrl;
          await saveNewsData();
          renderVisualNewsCards();
          renderLibraryAdmin();
          showToast(`NEWS ${idx + 1}枚目の写真を変更しました！`, 'success');
        });
      });

      card.querySelector('.btn-news-sns').addEventListener('click', () => {
        openSnsShareModal(item);
      });

      card.querySelector('.btn-news-edit').addEventListener('click', () => {
        startEdit(item.id);
      });

      card.querySelector('.btn-news-del').addEventListener('click', () => {
        deleteItem(item.id);
      });

      vmapNewsCardsGrid.appendChild(card);
    });
  }

  /**
   * ⑤ GALLERY（オフショット写真管理）の描画
   */
  function renderGalleryAdmin() {
    if (!galleryTopGrid || !galleryExtraGrid) return;
    galleryTopGrid.innerHTML = '';
    galleryExtraGrid.innerHTML = '';

    const list = photosData.gallery || [];

    list.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'gallery-admin-card';

      const posLabel = index < 4
        ? `🟢 上段・左から${index + 1}枚目`
        : `🟠 下段（もっと見る）・${index - 3}枚目`;

      const curGalPos = item.position || 'center';
      const galObjPosCss = resolvePhotoObjectPosition(curGalPos);

      card.innerHTML = `
        <div class="gallery-card-top">
          <span>${posLabel}</span>
          <div class="gallery-order-btns">
            <button type="button" class="btn-order-move btn-move-prev" ${index === 0 ? 'disabled' : ''} title="1つ左（前）へ移動">←</button>
            <button type="button" class="btn-order-move btn-move-next" ${index === list.length - 1 ? 'disabled' : ''} title="1つ右（次）へ移動">→</button>
          </div>
        </div>
        <div class="gallery-thumb-wrap">
          <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" style="object-position:${galObjPosCss};" loading="lazy">
        </div>
        <div class="photo-pos-bar photo-pos-bar-compact" aria-label="オフショット写真の位置調整">
          <button type="button" class="photo-pos-btn${curGalPos === 'top' ? ' is-active' : ''}" data-gal-pos="top">🔼 上</button>
          <button type="button" class="photo-pos-btn${curGalPos === 'center' ? ' is-active' : ''}" data-gal-pos="center">⏺ 中</button>
          <button type="button" class="photo-pos-btn${curGalPos === 'bottom' ? ' is-active' : ''}" data-gal-pos="bottom">🔽 下</button>
        </div>
        <div class="gallery-caption-field">
          <input type="text" class="gallery-caption-input" value="${escapeHtml(item.caption || '')}" placeholder="💬 題名・一言（空欄なら非表示）" maxlength="60" aria-label="オフショット写真の題名（任意）">
        </div>
        <div class="gallery-card-actions">
          <button type="button" class="btn-swap-photo">📸 ここの写真を変更</button>
          <button type="button" class="btn-action-delete" title="取り外す">🗑</button>
        </div>
      `;

      card.querySelectorAll('[data-gal-pos]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          item.position = btn.getAttribute('data-gal-pos') || 'center';
          await savePhotosData();
          renderGalleryAdmin();
          showToast(`オフショット ${index + 1}枚目の写真位置を調整しました！`, 'success');
        });
      });

      const captionInput = card.querySelector('.gallery-caption-input');
      if (captionInput) {
        captionInput.addEventListener('change', async () => {
          const nextCaption = captionInput.value.trim();
          if ((item.caption || '') === nextCaption) return;
          item.caption = nextCaption;
          await savePhotosData();
          showToast(
            nextCaption
              ? `オフショット ${index + 1}枚目の題名を保存しました！`
              : `オフショット ${index + 1}枚目の題名を非表示にしました！`,
            'success'
          );
        });
      }

      const swapGalleryItem = async (targetIndex) => {
        if (targetIndex < 0 || targetIndex >= list.length) return;
        [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
        await savePhotosData();
        renderGalleryAdmin();
        renderLibraryAdmin();
        showToast('オフショット写真の順番を入れ替えました', 'success');
      };

      card.querySelector('.btn-move-prev').addEventListener('click', () => swapGalleryItem(index - 1));
      card.querySelector('.btn-move-next').addEventListener('click', () => swapGalleryItem(index + 1));

      card.querySelector('.btn-swap-photo').addEventListener('click', () => {
        openPhotoPicker(`⑤ オフショット（${posLabel}）の写真を変更`, item.src, async (newUrl) => {
          item.src = newUrl;
          await savePhotosData();
          renderGalleryAdmin();
          renderLibraryAdmin();
          showToast(`オフショット写真を差し替えました！`, 'success');
        });
      });

      card.querySelector('.btn-action-delete').addEventListener('click', async () => {
        if (!window.confirm(`「${posLabel}」の写真をギャラリーから取り外しますか？`)) return;
        photosData.gallery.splice(index, 1);
        await savePhotosData();
        renderGalleryAdmin();
        renderLibraryAdmin();
        showToast('ギャラリーから写真を取り外しました', 'success');
      });

      if (index < 4) {
        galleryTopGrid.appendChild(card);
      } else {
        galleryExtraGrid.appendChild(card);
      }
    });
  }

  /**
   * 🗂 全写真フォルダ描画（3,000枚対応：アルバム分類・検索・ページネーション・Cloudinary対応）
   */
  function buildUsageMap() {
    const usageMap = {};
    const addUsage = (url, placeName) => {
      if (!url) return;
      if (!usageMap[url]) usageMap[url] = [];
      usageMap[url].push(placeName);
    };

    if (photosData.slots) {
      if (photosData.slots.hero) addUsage(photosData.slots.hero.src, '📍 ① トップ画面メイン写真');
      if (photosData.slots.statement_1) addUsage(photosData.slots.statement_1.src, '📍 ② STATEMENT 左カード');
      if (photosData.slots.statement_2) addUsage(photosData.slots.statement_2.src, '📍 ② STATEMENT 真ん中カード');
      if (photosData.slots.statement_3) addUsage(photosData.slots.statement_3.src, '📍 ② STATEMENT 右カード');
      if (photosData.slots.vision_1) addUsage(photosData.slots.vision_1.src, '📍 ④ VISION 左（地方遠征）');
      if (photosData.slots.vision_2) addUsage(photosData.slots.vision_2.src, '📍 ④ VISION 右（チーム募集）');
    }

    if (Array.isArray(photosData.gallery)) {
      photosData.gallery.forEach((g, idx) => {
        const label = idx < 4
          ? `📍 ⑤ オフショット 上段${idx + 1}枚目`
          : `📍 ⑤ オフショット 下段${idx - 3}枚目`;
        addUsage(g.src, label);
      });
    }

    if (Array.isArray(newsList)) {
      newsList.forEach((n, idx) => {
        addUsage(n.image, `📍 ③ NEWS ${idx + 1}枚目`);
      });
    }
    return usageMap;
  }

  function renderLibraryAdmin() {
    if (!libraryMediaGrid) return;
    libraryMediaGrid.innerHTML = '';

    const usageMap = buildUsageMap();

    if (libraryCountBadge) {
      libraryCountBadge.textContent = `全 ${imagesMetaList.length} 枚`;
    }

    const q = (currentLibrarySearch || '').toLowerCase();
    const filtered = imagesMetaList.filter((meta) => {
      const places = usageMap[meta.url] || [];
      const isUsed = places.length > 0;
      if (currentLibraryAlbum === 'used' && !isUsed) return false;
      if (currentLibraryAlbum !== 'all' && currentLibraryAlbum !== 'used') {
        if ((meta.category || 'offshot') !== currentLibraryAlbum) return false;
      }
      if (q) {
        const hay = `${meta.filename || ''} ${meta.memo || ''} ${places.join(' ')} ${meta.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const visibleItems = filtered.slice(0, libraryVisibleLimit);
    const loadMoreWrap = document.getElementById('library-load-more-wrap');
    const loadMoreBtn = document.getElementById('btn-library-load-more');
    if (loadMoreWrap && loadMoreBtn) {
      if (filtered.length > libraryVisibleLimit) {
        loadMoreWrap.style.display = 'block';
        loadMoreBtn.innerHTML = `<span>▼ さらに写真を表示する（残り ${filtered.length - libraryVisibleLimit} 枚）</span>`;
      } else {
        loadMoreWrap.style.display = 'none';
      }
    }

    visibleItems.forEach((meta) => {
      const places = usageMap[meta.url] || [];
      const isUsed = places.length > 0;
      const card = document.createElement('div');
      card.className = 'library-media-card';

      const isCloud = meta.source === 'cloudinary' || (meta.url && meta.url.startsWith('http'));
      const sizeText = isCloud ? '☁️ クラウド保管' : (meta.size_kb != null ? `${meta.size_kb} KB` : '軽量化済');
      const usageTagsHtml = isUsed
        ? places.map((p) => `<span class="media-usage-tag">${escapeHtml(p)}</span>`).join('')
        : '<span class="media-unused-tag">ストック中（いつでも使えます）</span>';

      const curCat = meta.category || 'offshot';

      card.innerHTML = `
        <div class="library-media-thumb">
          <img src="${escapeHtml(meta.url)}" alt="${escapeHtml(meta.memo || meta.filename)}" loading="lazy">
        </div>
        <div class="media-usage-tags">${usageTagsHtml}</div>
        <select class="media-album-select-mini" title="アルバム分類を変更">
          <option value="game" ${curCat === 'game' ? 'selected' : ''}>🏀 試合・プレー</option>
          <option value="trip" ${curCat === 'trip' ? 'selected' : ''}>✈️ 遠征・交流</option>
          <option value="team" ${curCat === 'team' ? 'selected' : ''}>👥 チーム・集合</option>
          <option value="offshot" ${curCat === 'offshot' ? 'selected' : ''}>☕ オフショット</option>
          <option value="creative" ${curCat === 'creative' ? 'selected' : ''}>💻 制作実績</option>
        </select>
        <input type="text" class="media-memo-input-mini" value="${escapeHtml(meta.memo || '')}" placeholder="検索メモを入力...">
        <div class="library-media-meta" style="margin-top: auto; padding-top: 4px;">
          <span><strong>${sizeText}</strong></span>
          ${!isUsed && isServerOnline && !isCloud ? '<button type="button" class="btn-action-delete btn-del-lib" style="padding: 2px 8px; font-size: 0.72rem;">削除</button>' : ''}
        </div>
      `;

      // アルバム分類変更
      const catSel = card.querySelector('.media-album-select-mini');
      catSel.addEventListener('change', async () => {
        meta.category = catSel.value;
        await upsertCatalogEntry(meta);
        showToast('写真のアルバム分類を更新しました', 'success');
      });

      // メモ変更
      const memoIn = card.querySelector('.media-memo-input-mini');
      memoIn.addEventListener('change', async () => {
        meta.memo = memoIn.value.trim();
        await upsertCatalogEntry(meta);
        showToast('写真の検索メモを保存しました', 'success');
      });

      const delBtn = card.querySelector('.btn-del-lib');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          if (!window.confirm(`未使用の画像ファイル「${meta.filename}」を削除しますか？`)) return;
          try {
            const res = await fetch(API_DELETE_IMAGE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: meta.url })
            });
            if (res.ok) {
              mediaCatalog = mediaCatalog.filter((c) => c.url !== meta.url);
              await saveMediaCatalog();
              await loadImagesList();
              renderLibraryAdmin();
              showToast(`「${meta.filename}」を削除しました`, 'success');
            }
          } catch (e) {
            showToast('削除に失敗しました', 'error');
          }
        });
      }

      libraryMediaGrid.appendChild(card);
    });
  }

  async function upsertCatalogEntry(meta) {
    const existing = mediaCatalog.find((c) => c.url === meta.url);
    if (existing) {
      existing.category = meta.category || 'offshot';
      existing.memo = meta.memo || '';
      existing.source = meta.source || 'local';
    } else {
      mediaCatalog.unshift({
        url: meta.url,
        filename: meta.filename || meta.url.split('/').pop(),
        category: meta.category || 'offshot',
        memo: meta.memo || '',
        source: meta.source || 'local'
      });
    }
    await saveMediaCatalog();
  }

  async function saveMediaCatalog() {
    await persistResource(API_MEDIA_CATALOG_URL, LS_MEDIA_CATALOG_KEY, mediaCatalog);
  }

  function getCloudinaryConfig() {
    try {
      const raw = localStorage.getItem(LS_CLOUDINARY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.cloudName && parsed.uploadPreset) return parsed;
      }
    } catch (e) { }
    return DEFAULT_CLOUDINARY_CONFIG;
  }

  function updateCloudStatusBadge() {
    const cfg = getCloudinaryConfig();
    const badge = document.getElementById('cloud-mode-badge');
    const subnote = document.getElementById('library-dropzone-subnote');
    if (badge) {
      if (cfg) {
        badge.textContent = `☁️ 現在：Cloudinary クラウド直結中 (${cfg.cloudName})`;
        badge.classList.add('is-cloud-active');
      } else {
        badge.textContent = '💻 現在：ローカル＆GitHub保管';
        badge.classList.remove('is-cloud-active');
      }
    }
    if (subnote && cfg) {
      subnote.textContent = `☁️ Cloudinary (${cfg.cloudName}) に直接アップロードされ、30,000枚以上無料で自動高画質配信されます`;
    }
  }

  function initCloudAndAlbumFilters() {
    updateCloudStatusBadge();

    const btnToggleCloud = document.getElementById('btn-toggle-cloud-settings');
    const cloudBox = document.getElementById('cloud-settings-box');
    const cloudNameInput = document.getElementById('cloudinary-cloud-name');
    const presetInput = document.getElementById('cloudinary-upload-preset');
    const btnSaveCloud = document.getElementById('btn-save-cloudinary');
    const btnClearCloud = document.getElementById('btn-clear-cloudinary');

    const savedCfg = getCloudinaryConfig();
    if (savedCfg && cloudNameInput && presetInput) {
      cloudNameInput.value = savedCfg.cloudName;
      presetInput.value = savedCfg.uploadPreset;
    }

    if (btnToggleCloud && cloudBox) {
      btnToggleCloud.addEventListener('click', () => {
        cloudBox.style.display = cloudBox.style.display === 'none' ? 'block' : 'none';
      });
    }

    if (btnSaveCloud) {
      btnSaveCloud.addEventListener('click', () => {
        const cn = (cloudNameInput && cloudNameInput.value.trim()) || '';
        const up = (presetInput && presetInput.value.trim()) || '';
        if (!cn || !up) {
          showToast('Cloud Name と Upload Preset Name を両方入力してください', 'error');
          return;
        }
        localStorage.setItem(LS_CLOUDINARY_KEY, JSON.stringify({ cloudName: cn, uploadPreset: up }));
        updateCloudStatusBadge();
        if (cloudBox) cloudBox.style.display = 'none';
        showToast('☁️ Cloudinary 外部クラウド連携を有効化しました！（30,000枚以上無料保管モード）', 'success');
      });
    }

    if (btnClearCloud) {
      btnClearCloud.addEventListener('click', () => {
        localStorage.removeItem(LS_CLOUDINARY_KEY);
        if (cloudNameInput) cloudNameInput.value = '';
        if (presetInput) presetInput.value = '';
        updateCloudStatusBadge();
        showToast('ローカル＆GitHub保管モードに戻しました', 'info');
      });
    }

    const btnMigrateAll = document.getElementById('btn-migrate-all-to-cloud');
    if (btnMigrateAll) {
      btnMigrateAll.addEventListener('click', async () => {
        const cn = (cloudNameInput && cloudNameInput.value.trim()) || (getCloudinaryConfig() && getCloudinaryConfig().cloudName) || '';
        const up = (presetInput && presetInput.value.trim()) || (getCloudinaryConfig() && getCloudinaryConfig().uploadPreset) || '';
        if (!cn || !up) {
          showToast('先に上の「① Cloud Name」と「② Upload Preset Name」を入力してください！', 'error');
          if (cloudNameInput) cloudNameInput.focus();
          return;
        }
        localStorage.setItem(LS_CLOUDINARY_KEY, JSON.stringify({ cloudName: cn, uploadPreset: up }));
        updateCloudStatusBadge();
        await migrateAllLocalImagesToCloudinary(cn, up);
      });
    }

    // ライブラリのアルバム絞り込みタブ
    document.querySelectorAll('[data-album-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        currentLibraryAlbum = tab.getAttribute('data-album-filter') || 'all';
        libraryVisibleLimit = 24;
        document.querySelectorAll('[data-album-filter]').forEach((t) => t.classList.toggle('is-active', t === tab));
        renderLibraryAdmin();
      });
    });

    // ライブラリのキーワード検索
    const libSearch = document.getElementById('library-search-input');
    if (libSearch) {
      libSearch.addEventListener('input', () => {
        currentLibrarySearch = libSearch.value.trim();
        libraryVisibleLimit = 24;
        renderLibraryAdmin();
      });
    }

    // さらに表示ボタン
    const btnLoadMore = document.getElementById('btn-library-load-more');
    if (btnLoadMore) {
      btnLoadMore.addEventListener('click', () => {
        libraryVisibleLimit += 24;
        renderLibraryAdmin();
      });
    }

    // ピッカーモーダル内のアルバム絞り込み＆検索
    document.querySelectorAll('[data-picker-album]').forEach((tab) => {
      tab.addEventListener('click', () => {
        currentPickerAlbum = tab.getAttribute('data-picker-album') || 'all';
        document.querySelectorAll('[data-picker-album]').forEach((t) => t.classList.toggle('is-active', t === tab));
        renderPickerGridItems();
      });
    });

    const pickerSearch = document.getElementById('picker-search-input');
    if (pickerSearch) {
      pickerSearch.addEventListener('input', () => {
        currentPickerSearch = pickerSearch.value.trim();
        renderPickerGridItems();
      });
    }
  }

  /**
   * 🚀 images/ フォルダ内の全ローカル写真を Cloudinary へ一括自動移行し、サイト内の全参照URLをクラウドURLに置換
   */
  async function migrateAllLocalImagesToCloudinary(cloudName, uploadPreset) {
    const localItems = imagesMetaList.filter((m) => m.url && !m.url.startsWith('http'));
    if (localItems.length === 0) {
      showToast('すべての写真はすでにCloudinaryクラウドへ移行済みです！', 'success');
      return;
    }

    const btnMigrate = document.getElementById('btn-migrate-all-to-cloud');
    const progBox = document.getElementById('cloud-migrate-progress-box');
    const progSpinner = document.getElementById('cloud-migrate-spinner');
    const progText = document.getElementById('cloud-migrate-status-text');

    if (btnMigrate) btnMigrate.disabled = true;
    if (progBox) progBox.style.display = 'block';
    if (progSpinner) progSpinner.style.display = 'inline-block';

    const urlMapping = {};
    let successCount = 0;

    for (let i = 0; i < localItems.length; i++) {
      const item = localItems[i];
      if (progText) {
        progText.textContent = `☁️ Cloudinaryへ移行中 (${i + 1} / ${localItems.length} 枚目): ${item.filename} ...`;
      }

      try {
        const imgRes = await fetch(item.url);
        if (!imgRes.ok) continue;
        const blob = await imgRes.blob();

        const formData = new FormData();
        formData.append('file', blob, item.filename);
        formData.append('upload_preset', uploadPreset);

        const cRes = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
          method: 'POST',
          body: formData
        });

        if (!cRes.ok) {
          const errJson = await cRes.json().catch(() => ({}));
          const errMsg = (errJson.error && errJson.error.message) || 'Upload Preset が Unsigned になっているか確認してください';
          throw new Error(errMsg);
        }

        const cData = await cRes.json();
        const cloudUrl = cData.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1280/');
        urlMapping[item.url] = cloudUrl;
        successCount++;

        // mediaCatalog 内のエントリをクラウドURLに更新
        const catEntry = mediaCatalog.find((c) => c.url === item.url);
        if (catEntry) {
          catEntry.url = cloudUrl;
          catEntry.source = 'cloudinary';
        } else {
          mediaCatalog.push({
            url: cloudUrl,
            filename: item.filename,
            category: item.category || 'offshot',
            memo: item.memo || item.filename,
            source: 'cloudinary'
          });
        }
      } catch (err) {
        if (progSpinner) progSpinner.style.display = 'none';
        if (progText) progText.textContent = `⚠️ エラー: ${err.message}`;
        if (btnMigrate) btnMigrate.disabled = false;
        showToast(`移行エラー: ${err.message}`, 'error');
        return;
      }
    }

    // サイト内の全参照（① ABOUT / ② STATEMENT / ③ NEWS / ④ VISION / ⑤ GALLERY）を新しいCloudinary URLに一括更新
    if (photosData.slots) {
      Object.values(photosData.slots).forEach((s) => {
        if (s && s.src && urlMapping[s.src]) {
          s.src = urlMapping[s.src];
        }
      });
    }
    if (Array.isArray(photosData.gallery)) {
      photosData.gallery.forEach((g) => {
        if (g && g.src && urlMapping[g.src]) {
          g.src = urlMapping[g.src];
        }
      });
    }
    if (Array.isArray(newsList)) {
      newsList.forEach((n) => {
        if (n && n.image && urlMapping[n.image]) {
          n.image = urlMapping[n.image];
        }
      });
    }

    await saveMediaCatalog();
    await savePhotosData();
    await saveNewsData();
    await loadImagesList();

    renderVisualSlots();
    renderVisualNewsCards();
    renderGalleryAdmin();
    renderLibraryAdmin();

    if (progSpinner) progSpinner.style.display = 'none';
    if (progText) {
      progText.textContent = `✅ 全 ${successCount} 枚の写真を Cloudinary へ移行＆サイト全体のURL切り替えが完了しました！`;
    }
    if (btnMigrate) btnMigrate.disabled = false;
    showToast(`全 ${successCount} 枚の写真をCloudinaryへ一括移行しました！`, 'success');
  }

  function initLibraryUploader() {
    if (!libraryDropzone || !libraryFileInput) return;

    libraryDropzone.addEventListener('click', () => libraryFileInput.click());

    libraryFileInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) await uploadMultipleFiles(files);
      libraryFileInput.value = '';
    });

    ['dragenter', 'dragover'].forEach((ev) => {
      libraryDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        libraryDropzone.classList.add('drag-over');
      });
    });

    ['dragleave', 'dragend', 'drop'].forEach((ev) => {
      libraryDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        libraryDropzone.classList.remove('drag-over');
      });
    });

    libraryDropzone.addEventListener('drop', async (e) => {
      const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
      if (files.length > 0) await uploadMultipleFiles(files);
    });
  }

  async function uploadMultipleFiles(files) {
    if (libraryUploadStatus) libraryUploadStatus.style.display = 'flex';
    let lastUploaded = null;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (libraryUploadStatusText) {
        libraryUploadStatusText.textContent = `${i + 1} / ${files.length} 枚目を高画質軽量化＆保存中...`;
      }
      const res = await uploadSingleFileToServer(file);
      if (res) lastUploaded = res;
    }

    if (libraryUploadStatus) libraryUploadStatus.style.display = 'none';
    await loadImagesList();
    renderLibraryAdmin();

    if (lastUploaded) {
      const kbInfo = lastUploaded.original_kb && lastUploaded.optimized_kb
        ? `（${lastUploaded.original_kb}KB ➔ ${lastUploaded.optimized_kb}KB に軽量化！）`
        : '';
      showToast(`${files.length}枚の写真を保存しました！${kbInfo}`, 'success');
    }
  }

  async function uploadSingleFileToServer(file) {
    if (!file.type.match(/^image\/(jpeg|png|webp|jpg)$/i)) {
      showToast('JPG, PNG, WebP 形式の画像を選択してください', 'error');
      return null;
    }

    const albumSel = document.getElementById('upload-album-select');
    const memoIn = document.getElementById('upload-memo-input');
    const chosenCat = (albumSel && albumSel.value) || 'offshot';
    const chosenMemo = (memoIn && memoIn.value.trim()) || file.name.replace(/\.[^.]+$/, '');

    // 1. Cloudinary 連携が有効な場合は直接 Cloudinary 無料クラウドへアップロード
    const cloudCfg = getCloudinaryConfig();
    if (cloudCfg) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', cloudCfg.uploadPreset);

      const cRes = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudCfg.cloudName)}/image/upload`, {
        method: 'POST',
        body: formData
      });
      if (!cRes.ok) throw new Error('Cloudinary upload failed');
      const cData = await cRes.json();
      // Cloudinary自動高画質・自動WebP/AVIF変換URLに変換
      const optimizedCloudUrl = cData.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1280/');
      const entry = {
        url: optimizedCloudUrl,
        filename: file.name,
        category: chosenCat,
        memo: chosenMemo,
        source: 'cloudinary'
      };
      await upsertCatalogEntry(entry);
      return { filename: file.name, url: optimizedCloudUrl };
    }

    // 2. ローカルサーバー経由で高画質軽量化＆保存
    const base64Data = await readFileAsDataURL(file);
    if (isServerOnline) {
      const res = await fetch(API_UPLOAD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, data: base64Data })
      });
      if (!res.ok) throw new Error('Upload failed');
      const uploaded = await res.json();
      await upsertCatalogEntry({
        url: uploaded.url,
        filename: uploaded.filename,
        category: chosenCat,
        memo: chosenMemo,
        source: 'local'
      });
      return uploaded;
    } else {
      addImageOption(base64Data, true, file.name);
      return { filename: file.name, url: base64Data };
    }
  }

  function initPickerModal() {
    if (!pickerModal) return;

    const closePicker = () => {
      pickerModal.classList.remove('is-open');
      pickerModal.setAttribute('aria-hidden', 'true');
      activePickerCallback = null;
    };

    if (pickerBackdrop) pickerBackdrop.addEventListener('click', closePicker);
    if (pickerCloseBtn) pickerCloseBtn.addEventListener('click', closePicker);

    if (btnPickerUploadTrigger && pickerFileInput) {
      btnPickerUploadTrigger.addEventListener('click', () => pickerFileInput.click());
      pickerFileInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (pickerUploadHint) pickerUploadHint.textContent = '高画質軽量化＆アップロード中...';
        try {
          const uploaded = await uploadSingleFileToServer(file);
          await loadImagesList();
          if (uploaded && uploaded.url) {
            if (activePickerCallback) {
              const cb = activePickerCallback;
              closePicker();
              cb(uploaded.url);
            }
          }
        } catch (err) {
          showToast('アップロードに失敗しました', 'error');
        } finally {
          pickerFileInput.value = '';
        }
      });
    }
  }

  function openPhotoPicker(titleText, currentUrl, onSelectCallback) {
    if (!pickerModal || !pickerGrid) return;
    activePickerCallback = onSelectCallback;
    currentPickerSelectedUrl = currentUrl || '';
    if (pickerTitle) pickerTitle.textContent = titleText || '写真を選択';
    if (pickerUploadHint) pickerUploadHint.textContent = '自動で高画質軽量化されます';

    renderPickerGridItems();

    pickerModal.classList.add('is-open');
    pickerModal.setAttribute('aria-hidden', 'false');
  }

  function renderPickerGridItems() {
    if (!pickerGrid) return;
    pickerGrid.innerHTML = '';

    const q = (currentPickerSearch || '').toLowerCase();
    const filtered = imagesMetaList.filter((meta) => {
      if (currentPickerAlbum !== 'all' && (meta.category || 'offshot') !== currentPickerAlbum) {
        return false;
      }
      if (q) {
        const hay = `${meta.filename || ''} ${meta.memo || ''} ${meta.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.slice(0, 60).forEach((meta) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-photo-option' + (meta.url === currentPickerSelectedUrl ? ' is-selected' : '');
      const labelText = meta.memo || meta.filename;
      btn.innerHTML = `
        <img src="${escapeHtml(meta.url)}" alt="${escapeHtml(labelText)}" loading="lazy">
        <span class="picker-photo-name" title="${escapeHtml(labelText)}">${escapeHtml(labelText)}</span>
      `;
      btn.addEventListener('click', () => {
        const cb = activePickerCallback;
        pickerModal.classList.remove('is-open');
        pickerModal.setAttribute('aria-hidden', 'true');
        activePickerCallback = null;
        if (cb) cb(meta.url);
      });
      pickerGrid.appendChild(btn);
    });
  }

  function createAdminStateSnapshot() {
    return JSON.stringify({
      photosData,
      textsData,
      newsList,
      worksList
    });
  }

  function updateUndoAndPublishUI() {
    if (btnUndoAdmin) {
      const count = undoHistory.length;
      btnUndoAdmin.disabled = count === 0;
      btnUndoAdmin.innerHTML = count > 0
        ? `<span>↩️ 元に戻す (${count})</span>`
        : '<span>↩️ 元に戻す</span>';
    }
    if (unsavedDot) {
      unsavedDot.classList.toggle('is-visible', hasUnpublishedChanges);
    }
    if (btnPublishLive) {
      btnPublishLive.classList.toggle('has-pending', hasUnpublishedChanges);
    }
  }

  function initUndoBaseline() {
    undoHistory = [];
    lastSnapshotJson = createAdminStateSnapshot();
    hasUnpublishedChanges = false;
    updateUndoAndPublishUI();
  }

  function recordUndoCheckpoint() {
    if (isRestoringUndo) return;
    const currentJson = createAdminStateSnapshot();
    if (!lastSnapshotJson) {
      lastSnapshotJson = currentJson;
      return;
    }
    if (currentJson !== lastSnapshotJson) {
      undoHistory.push(lastSnapshotJson);
      if (undoHistory.length > MAX_UNDO_HISTORY) {
        undoHistory.shift();
      }
      lastSnapshotJson = currentJson;
      hasUnpublishedChanges = true;
      updateUndoAndPublishUI();
    }
  }

  async function restorePreviousSnapshot() {
    if (undoHistory.length === 0) return;
    const prevJson = undoHistory.pop();
    if (!prevJson) return;

    isRestoringUndo = true;
    try {
      const parsed = JSON.parse(prevJson);
      if (parsed.photosData) photosData = parsed.photosData;
      if (parsed.textsData) textsData = parsed.textsData;
      if (Array.isArray(parsed.newsList)) newsList = parsed.newsList;
      if (Array.isArray(parsed.worksList)) worksList = parsed.worksList;

      await persistResource(API_PHOTOS_URL, LS_PHOTOS_KEY, photosData);
      await persistResource(API_TEXTS_URL, LS_TEXTS_KEY, textsData);
      await persistResource(API_NEWS_URL, LS_NEWS_KEY, newsList);
      await persistResource(API_WORKS_URL, LS_WORKS_KEY, worksList);

      lastSnapshotJson = createAdminStateSnapshot();
      hasUnpublishedChanges = true;

      renderVisualSlots();
      renderVisualTexts();
      renderVisualNewsCards();
      renderVisualWorksCards();
      renderGalleryAdmin();
      renderLibraryAdmin();
      updateUndoAndPublishUI();
      showToast('↩️ 1つ前の状態に戻しました！', 'success');
    } catch (e) {
      showToast('元に戻す処理でエラーが発生しました', 'error');
    } finally {
      isRestoringUndo = false;
    }
  }

  async function savePhotosData() {
    recordUndoCheckpoint();
    await persistResource(API_PHOTOS_URL, LS_PHOTOS_KEY, photosData);
  }

  async function saveTextsData() {
    recordUndoCheckpoint();
    await persistResource(API_TEXTS_URL, LS_TEXTS_KEY, textsData);
  }

  async function publishToGitHub() {
    syncProfileSpecsFromInputs();
    recordUndoCheckpoint();
    await persistResource(API_PHOTOS_URL, LS_PHOTOS_KEY, photosData);
    await persistResource(API_TEXTS_URL, LS_TEXTS_KEY, textsData);
    await persistResource(API_NEWS_URL, LS_NEWS_KEY, newsList);
    await persistResource(API_WORKS_URL, LS_WORKS_KEY, worksList);
    await persistResource(API_MEDIA_CATALOG_URL, LS_MEDIA_CATALOG_KEY, mediaCatalog);

    // 1. ローカル管理サーバー（server.py）接続中
    if (isServerOnline) {
      btnPublishLive.disabled = true;
      if (btnPublishLiveText) btnPublishLiveText.textContent = '⏳ 保存＆本番へ公開中...';

      try {
        const res = await fetch(API_PUBLISH_URL, { method: 'POST' });
        const data = await res.json();
        hasUnpublishedChanges = false;
        updateUndoAndPublishUI();
        if (btnPublishLiveText) btnPublishLiveText.textContent = '✅ 公開完了！';
        showToast(data.message || 'すべての変更を保存して本番サイトへ公開しました！', 'success');
        setTimeout(() => {
          if (btnPublishLiveText) btnPublishLiveText.textContent = '🚀 保存して本番公開';
        }, 2200);
      } catch (e) {
        showToast('ローカル保存は完了しました（公開時にエラーが発生しました）', 'error');
        if (btnPublishLiveText) btnPublishLiveText.textContent = '🚀 保存して本番公開';
      } finally {
        btnPublishLive.disabled = false;
      }
      return;
    }

    // 2. 本番URL（Vercel クラウド公開API）経由でのワンタップ公開
    btnPublishLive.disabled = true;
    if (btnPublishLiveText) btnPublishLiveText.textContent = '☁️ クラウドから本番へ公開中...';

    try {
      const { res, isJson, data } = await adminApiFetch(API_PUBLISH_URL, {
        method: 'POST',
        body: {
          photos: photosData,
          texts: textsData,
          news: newsList,
          works: worksList,
          mediaCatalog: mediaCatalog
        }
      });

      if (!isJson || !res.ok || !data || !data.ok) {
        const errMsg = (data && (data.error || data.detail)) || `HTTP ${res.status}`;
        throw new Error(errMsg);
      }

      localStorage.removeItem(LS_CLOUD_DIRTY_KEY);
      localStorage.setItem(LS_CLOUD_PUBLISHED_AT_KEY, String(Date.now()));
      setServerStatus(true, '☁️ クラウド本番直結中（PC・スマホからそのまま本番公開OK）');
      hasUnpublishedChanges = false;
      updateUndoAndPublishUI();

      if (btnPublishLiveText) btnPublishLiveText.textContent = '✅ 本番へ公開完了！';
      showToast(data.message || '🚀 本番サイトへ公開しました！約20秒後に全端末へ反映されます✨', 'success');
      setTimeout(() => {
        if (btnPublishLiveText) btnPublishLiveText.textContent = '🚀 保存して本番公開';
      }, 2600);
    } catch (err) {
      const msg = err && err.message ? err.message : 'クラウド公開に失敗しました';
      showToast(`公開エラー：${msg}`, 'error');
      if (btnPublishLiveText) btnPublishLiveText.textContent = '🚀 保存して本番公開';
    } finally {
      btnPublishLive.disabled = false;
    }
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function addImageOption(url, selectNow = false, label = '') {
    if (!availableImages.includes(url)) availableImages.unshift(url);
    if (!imageSelect) return;
    let existingOpt = Array.from(imageSelect.options).find((opt) => opt.value === url);
    if (!existingOpt) {
      const opt = document.createElement('option');
      opt.value = url;
      opt.textContent = label || url.replace(/^images\//, '');
      imageSelect.insertBefore(opt, imageSelect.firstChild);
    }
    if (selectNow) imageSelect.value = url;
  }

  function setServerStatus(online, text) {
    if (!serverStatus) return;
    serverStatus.classList.remove('online', 'offline');
    serverStatus.classList.add(online ? 'online' : 'offline');
    const textEl = serverStatus.querySelector('.status-text');
    if (textEl) textEl.textContent = text;
  }

  function updateLivePreview() {
    if (!dateInput || !prevDate) return;
    const rawDate = dateInput.value;
    const formattedDate = rawDate ? rawDate.replace(/-/g, '.') : '2026.10.05';
    const cat = categorySelect.value || 'GAME';
    const title = titleInput.value.trim() || 'タイトルがここに表示されます';
    const desc = descTextarea.value.trim() || '本文のプレビューがここにリアルタイムで表示されます。';
    const img = imageSelect.value || (availableImages[0] || FALLBACK_IMAGES[0]);

    const catMeta = CATEGORY_MAP[cat] || { label: cat, badgeClass: 'badge-game' };

    prevDate.textContent = formattedDate;
    prevBadge.textContent = catMeta.label;
    prevBadge.className = `news-badge ${catMeta.badgeClass}`;
    prevTitle.textContent = title;
    prevDesc.textContent = desc;
    prevImg.src = img;

    syncInlineSnsPost();
  }

  async function handleFormSubmit(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    const desc = descTextarea.value.trim();
    const rawDate = dateInput.value;
    const cat = categorySelect.value;
    const img = imageSelect.value;

    if (!title || !desc || !rawDate) {
      showToast('日付、タイトル、本文を入力してください（上のAIボックスで自動作成もできます！）', 'error');
      return;
    }

    const formattedDate = rawDate.replace(/-/g, '.');
    const catMeta = CATEGORY_MAP[cat] || { label: cat, badgeClass: 'badge-game' };

    if (editingItemId) {
      const index = newsList.findIndex((item) => item.id === editingItemId);
      if (index !== -1) {
        newsList[index] = {
          ...newsList[index],
          date: formattedDate,
          category: cat,
          badgeClass: catMeta.badgeClass,
          title: title,
          desc: desc,
          image: img
        };
      }
      showToast('お知らせを更新しました！', 'success');
      cancelEdit();
    } else {
      newsList.unshift({
        id: 'news-' + Date.now(),
        date: formattedDate,
        category: cat,
        badgeClass: catMeta.badgeClass,
        title: title,
        desc: desc,
        image: img
      });
      showToast('新しいお知らせを公開しました！', 'success');
    }

    await saveNewsData();
    form.reset();
    initDefaultDate();
    updateLivePreview();
    renderVisualNewsCards();
    renderLibraryAdmin();
    if (vmapNewsEditorBox) vmapNewsEditorBox.style.display = 'none';
  }

  async function saveNewsData() {
    recordUndoCheckpoint();
    await persistResource(API_NEWS_URL, LS_NEWS_KEY, newsList);
  }

  function startEdit(id) {
    const item = newsList.find((x) => x.id === id);
    if (!item) return;

    editingItemId = id;
    editIdInput.value = id;
    dateInput.value = item.date.replace(/\./g, '-');
    categorySelect.value = item.category;
    titleInput.value = item.title;
    descTextarea.value = item.desc;
    if (item.image) imageSelect.value = item.image;

    formModeTitle.textContent = 'お知らせを編集（上のAIライターで書き直しもOK）';
    btnSubmitText.textContent = '変更を保存する';
    inlineSnsState.manual = false;
    if (vmapNewsEditorBox) {
      vmapNewsEditorBox.style.display = 'block';
      vmapNewsEditorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    updateLivePreview();
  }

  function cancelEdit() {
    editingItemId = null;
    inlineSnsState.manual = false;
    if (editIdInput) editIdInput.value = '';
    if (formModeTitle) formModeTitle.textContent = '新しいお知らせを投稿';
    if (btnSubmitText) btnSubmitText.textContent = 'この内容で保存する';
    if (newsAiProposalsList) {
      newsAiProposalsList.style.display = 'none';
      newsAiProposalsList.innerHTML = '';
    }
  }

  async function deleteItem(id) {
    const item = newsList.find((x) => x.id === id);
    if (!item) return;
    if (!window.confirm(`「${item.title}」を削除しますか？`)) return;

    newsList = newsList.filter((x) => x.id !== id);
    await saveNewsData();
    renderVisualNewsCards();
    renderLibraryAdmin();
    updateLivePreview();
    showToast('お知らせを削除しました', 'success');
  }

  /**
   * ⑥ WORKS（制作実績ページ）管理＆AI自動作成
   */
  function initWorksAdminEvents() {
    const btnToggleWorks = document.getElementById('btn-toggle-works-form');
    const worksEditorBox = document.getElementById('vmap-works-editor-box');
    const btnCancelWorks = document.getElementById('btn-cancel-works-edit');
    const btnWorksAiGen = document.getElementById('btn-works-ai-generate');
    const worksAiInput = document.getElementById('works-ai-nuance-input');
    const worksForm = document.getElementById('works-form');

    if (btnToggleWorks && worksEditorBox) {
      btnToggleWorks.addEventListener('click', () => {
        const isHidden = worksEditorBox.style.display === 'none';
        if (isHidden) {
          resetWorksForm();
          worksEditorBox.style.display = 'block';
          worksEditorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (worksAiInput) worksAiInput.focus();
        } else {
          worksEditorBox.style.display = 'none';
        }
      });
    }

    if (btnCancelWorks && worksEditorBox) {
      btnCancelWorks.addEventListener('click', () => {
        resetWorksForm();
        worksEditorBox.style.display = 'none';
      });
    }

    if (btnWorksAiGen) {
      btnWorksAiGen.addEventListener('click', async () => {
        const nuance = (worksAiInput && worksAiInput.value.trim()) || '新しいWebサイト制作プロジェクト';
        await runWorksInlineAi(nuance);
      });
    }

    document.querySelectorAll('[data-works-chip]').forEach((chip) => {
      chip.addEventListener('click', async () => {
        const text = chip.getAttribute('data-works-chip') || '';
        if (worksAiInput) worksAiInput.value = text;
        await runWorksInlineAi(text);
      });
    });

    if (worksForm) {
      worksForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('works-edit-id').value;
        const type = document.getElementById('works-type').value || 'web';
        const eyebrow = document.getElementById('works-eyebrow').value.trim() || (type === 'video' ? 'MEMORIAL & PROMOTION VIDEO' : 'WEB DESIGN & FULL-STACK DEV');
        const badge = document.getElementById('works-badge').value.trim() || '企画・制作担当';
        const title = document.getElementById('works-title').value.trim();
        const meta1 = document.getElementById('works-meta1').value.trim() || '⏱ 制作領域: 企画・デザイン・制作';
        const meta2 = document.getElementById('works-meta2').value.trim() || '🛠 技術構成: フルカスタム制作';
        const desc = document.getElementById('works-desc').value.trim();
        const quote = document.getElementById('works-quote').value.trim();

        if (!title || !desc) {
          showToast('実績タイトルと詳細解説を入力してください（上のAIライターで自動作成もできます！）', 'error');
          return;
        }

        const itemObj = {
          id: editId || ('work-' + Date.now()),
          type,
          eyebrow,
          title,
          badge,
          meta1,
          meta2,
          desc,
          quote
        };

        if (editId) {
          const idx = worksList.findIndex((w) => w.id === editId);
          if (idx !== -1) worksList[idx] = itemObj;
          showToast('制作実績カードを更新しました！', 'success');
        } else {
          worksList.push(itemObj);
          showToast('新しい制作実績カードを追加しました！', 'success');
        }

        await saveWorksData();
        renderVisualWorksCards();
        resetWorksForm();
        if (worksEditorBox) worksEditorBox.style.display = 'none';
      });
    }
  }

  function populateWorksForm(data) {
    document.getElementById('works-type').value = data.type || 'web';
    document.getElementById('works-eyebrow').value = data.eyebrow || '';
    document.getElementById('works-badge').value = data.badge || data.work_badge || '';
    document.getElementById('works-title').value = data.title || '';
    document.getElementById('works-meta1').value = data.meta1 || '';
    document.getElementById('works-meta2').value = data.meta2 || '';
    document.getElementById('works-desc').value = data.desc || data.body || '';
    document.getElementById('works-quote').value = data.quote || '';
  }

  async function runWorksInlineAi(nuance) {
    const listEl = document.getElementById('works-ai-proposals-list');
    await renderAiProposalCards(
      listEl,
      '🤖 AIが制作実績カードを3パターン作成中...',
      'works',
      nuance,
      'この実績カードを使う ✓',
      (prop) => {
        populateWorksForm(prop);
        showToast('全7項目を自動入力しました！「💾 この制作実績カードを保存する」で追加できます', 'success');
      }
    );
  }

  function renderVisualWorksCards() {
    const grid = document.getElementById('vmap-works-cards-grid');
    if (!grid) return;
    grid.innerHTML = '';

    worksList.forEach((w, idx) => {
      const card = document.createElement('article');
      const cardTypeClass = w.type === 'video' ? 'work-card-video' : 'work-card-web';
      card.className = `work-card ${cardTypeClass}`;

      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div class="work-type-eyebrow" style="margin-bottom:0;">${escapeHtml(w.eyebrow || '')}</div>
          <span class="group-pill pill-visible" style="font-size:0.72rem;">WORKS ${idx + 1}枚目</span>
        </div>
        <header class="work-header">
          <h3 class="work-title">${escapeHtml(w.title || '')}</h3>
          <span class="work-badge">${escapeHtml(w.badge || '')}</span>
        </header>
        <div class="work-meta">
          <span>${escapeHtml(w.meta1 || '')}</span>
          <span>${escapeHtml(w.meta2 || '')}</span>
        </div>
        <p class="work-desc">${escapeHtml(w.desc || '').replace(/\n/g, '<br>')}</p>
        ${w.quote ? `<blockquote class="work-quote">${escapeHtml(w.quote)}</blockquote>` : ''}
        <div class="vmap-news-actions-bar" style="margin-top:16px;padding:12px 0 0;">
          <button type="button" class="btn-action-edit btn-work-edit" style="flex:1;">✨ AIで書き直し・編集する</button>
          <button type="button" class="btn-action-delete btn-work-del">削除</button>
        </div>
      `;

      card.querySelector('.btn-work-edit').addEventListener('click', () => {
        const worksEditorBox = document.getElementById('vmap-works-editor-box');
        document.getElementById('works-edit-id').value = w.id;
        populateWorksForm(w);
        document.getElementById('works-form-mode-title').textContent = `制作実績「${w.title}」を編集`;
        document.getElementById('works-submit-text').textContent = '💾 変更を保存する';
        if (worksEditorBox) {
          worksEditorBox.style.display = 'block';
          worksEditorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      card.querySelector('.btn-work-del').addEventListener('click', async () => {
        if (!window.confirm(`制作実績「${w.title}」を削除しますか？`)) return;
        worksList = worksList.filter((item) => item.id !== w.id);
        await saveWorksData();
        renderVisualWorksCards();
        showToast('制作実績カードを削除しました', 'success');
      });

      grid.appendChild(card);
    });
  }

  function resetWorksForm() {
    const formEl = document.getElementById('works-form');
    if (formEl) formEl.reset();
    const idEl = document.getElementById('works-edit-id');
    if (idEl) idEl.value = '';
    const titleEl = document.getElementById('works-form-mode-title');
    if (titleEl) titleEl.textContent = '新しい制作実績カードを作成';
    const subEl = document.getElementById('works-submit-text');
    if (subEl) subEl.textContent = '💾 この制作実績カードを保存する';
    const propList = document.getElementById('works-ai-proposals-list');
    if (propList) {
      propList.style.display = 'none';
      propList.innerHTML = '';
    }
  }

  async function saveWorksData() {
    recordUndoCheckpoint();
    await persistResource(API_WORKS_URL, LS_WORKS_KEY, worksList);
  }

  /* =========================================================================
   * ② NEWS × SNS連動（Instagram / X 投稿文自動作成 ＆ ワンタップコピー・起動）
   * ========================================================================= */
  const SITE_BASE_URL = 'https://daichi-portfolio-lmgl.vercel.app';
  const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/ds.2084/';

  const inlineSnsState = {
    platform: 'instagram',
    tone: 'standard',
    manual: false
  };

  const modalSnsState = {
    item: null,
    platform: 'instagram',
    tone: 'standard'
  };

  const SNS_CATEGORY_PRESETS = {
    GAME: {
      emoji: '🏀',
      leadStandard: '【試合結果・活動報告】',
      leadCasual: '週末の試合レポート🏀',
      leadPassionate: '🔥 GAME REPORT // 勝利の記録',
      ctaIg: '詳しいレポートはプロフィールのサイトリンクからチェックしてください👇',
      tagsIg: ['#島原大智', '#DAICHI33', '#EXCELLENCE', '#社会人バスケ', '#バスケ', '#東京都バスケ', '#バスケットボール'],
      tagsX: ['#島原大智', '#社会人バスケ', '#EXCELLENCE']
    },
    VISIT: {
      emoji: '✈️',
      leadStandard: '【遠征・チーム訪問レポート】',
      leadCasual: '遠征＆合同練習に行ってきました✈️🏀',
      leadPassionate: '🔥 地方遠征＆チーム訪問レポート',
      ctaIg: '練習訪問や合同練習のご相談はDM・プロフィールURLからお気軽にどうぞ！',
      tagsIg: ['#島原大智', '#DAICHI33', '#バスケ遠征', '#社会人バスケ', '#愛媛バスケ', '#バスケで繋がる', '#バスケットボール'],
      tagsX: ['#島原大智', '#バスケ遠征', '#社会人バスケ']
    },
    CREATIVE: {
      emoji: '💻',
      leadStandard: '【Web・映像制作のお知らせ】',
      leadCasual: '制作プロジェクトのご報告💻🎬',
      leadPassionate: '⚡ CREATIVE WORKS UPDATE',
      ctaIg: 'Webサイト・卒団ムービー制作のご相談はDMまたはプロフィールURLから受付中です👇',
      tagsIg: ['#島原大智', '#Web制作', '#映像制作', '#ホームページ制作', '#卒団ムービー', '#ポートフォリオ', '#クリエイター'],
      tagsX: ['#Web制作', '#映像制作', '#ポートフォリオ']
    },
    TEAM: {
      emoji: '🔥',
      leadStandard: '【所属チーム EXCELLENCE 活動報告】',
      leadCasual: 'チーム活動アップデート🔥🏀',
      leadPassionate: '🔥 EXCELLENCE #33 // TEAM UPDATE',
      ctaIg: '活動スケジュールやプロフィール詳細はリンクからご覧いただけます👇',
      tagsIg: ['#島原大智', '#DAICHI33', '#EXCELLENCE', '#社会人バスケ', '#バスケ部', '#インサイド', '#バスケットボール'],
      tagsX: ['#EXCELLENCE', '#社会人バスケ', '#島原大智']
    },
    SPECIAL: {
      emoji: '⭐',
      leadStandard: '【特集記事を公開しました】',
      leadCasual: '注目の特集をサイトにまとめました⭐',
      leadPassionate: '🏆 SPECIAL FEATURE 公開！',
      ctaIg: '現役選手目線の解説・まとめはプロフィールのリンクから読めます👇',
      tagsIg: ['#島原大智', '#WNBA', '#バスケ解説', '#バスケットボール', '#女子バスケ', '#バスケ好きと繋がりたい'],
      tagsX: ['#WNBA', '#バスケ', '#島原大智']
    },
    PRIVATE: {
      emoji: '☕',
      leadStandard: '【Off the Court // オフショット】',
      leadCasual: 'バスケ以外の休日オフショット☕✨',
      leadPassionate: '✨ OFF THE COURT // リフレッシュ記録',
      ctaIg: 'ギャラリーにも写真を載せているのでプロフィールのURLからぜひ👇',
      tagsIg: ['#島原大智', '#オフショット', '#休日の過ごし方', '#バスケ選手の休日', '#東京カフェ', '#DAICHI33'],
      tagsX: ['#オフショット', '#島原大智', '#バスケ']
    },
    INFO: {
      emoji: '📢',
      leadStandard: '【お知らせ】',
      leadCasual: 'ホームページを更新しました📢',
      leadPassionate: '📢 OFFICIAL UPDATE // お知らせ',
      ctaIg: '詳細はプロフィールのホームページリンクからチェックしてください👇',
      tagsIg: ['#島原大智', '#DAICHI33', '#公式ホームページ', '#バスケ', '#Web制作', '#映像制作'],
      tagsX: ['#島原大智', '#お知らせ', '#ポートフォリオ']
    }
  };

  function getSnsTargetUrl(item) {
    const cat = (item && item.category) || 'INFO';
    const title = (item && item.title) || '';
    if (cat === 'CREATIVE') return `${SITE_BASE_URL}/works.html`;
    if (cat === 'SPECIAL' && /WNBA/i.test(title)) return `${SITE_BASE_URL}/wnba.html`;
    return `${SITE_BASE_URL}/#news`;
  }

  function buildSnsPost(item, platform = 'instagram', tone = 'standard') {
    const cat = (item && item.category) || 'INFO';
    const preset = SNS_CATEGORY_PRESETS[cat] || SNS_CATEGORY_PRESETS.INFO;
    const rawTitle = ((item && item.title) || '最新のお知らせ').replace(/\n+/g, ' ').trim();
    const rawDesc = ((item && item.desc) || '').trim();
    const cleanDesc = rawDesc.replace(/\n{3,}/g, '\n\n');
    const url = getSnsTargetUrl(item);

    const lead = tone === 'casual'
      ? preset.leadCasual
      : tone === 'passionate'
        ? preset.leadPassionate
        : preset.leadStandard;

    if (platform === 'instagram') {
      const closing = tone === 'casual'
        ? `よかったらプロフィールのリンクからも覗いてみてください🙌\n感想やご相談もDMでお気軽にどうぞ！`
        : tone === 'passionate'
          ? `コートの上でも、クリエイティブでも、全力で突き進みます。\n${preset.ctaIg}`
          : preset.ctaIg;

      const bodyBlock = cleanDesc
        ? `${cleanDesc}\n\n${closing}`
        : closing;

      const tagsLine = preset.tagsIg.join(' ');
      return `${lead}\n${preset.emoji} ${rawTitle}\n\n${bodyBlock}\n\n.\n.\n${tagsLine}`;
    }

    // X（旧Twitter）用：140文字以内に収まるよう自動整形
    const tagsX = preset.tagsX.join(' ');
    const prefix = tone === 'passionate'
      ? `${preset.emoji} ${rawTitle}`
      : tone === 'casual'
        ? `${rawTitle} ${preset.emoji}`
        : `${preset.emoji} ${rawTitle}`;

    const suffix = `\n\n${url}\n${tagsX}`;
    // XではURLは一律23文字換算、余裕を持って全体138文字以内に調整
    const xEffectiveLen = (str) => str.replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;
    const oneLineDesc = rawDesc.replace(/\s+/g, ' ').trim();

    let candidate = `${prefix}${oneLineDesc ? '\n' + oneLineDesc : ''}${suffix}`;
    if (xEffectiveLen(candidate) <= 138) {
      return candidate;
    }

    // 本文をちょうど収まる長さに自動トリミング
    const baseWithoutDesc = `${prefix}\n${suffix}`;
    const remaining = 138 - xEffectiveLen(baseWithoutDesc) - 1;
    if (remaining >= 18 && oneLineDesc) {
      const trimmed = oneLineDesc.slice(0, remaining) + '…';
      return `${prefix}\n${trimmed}${suffix}`;
    }

    // タイトルが長すぎる場合はタイトルも整える
    const titleMax = Math.max(20, 138 - xEffectiveLen(`${preset.emoji} ${suffix}`) - 1);
    const shortTitle = rawTitle.length > titleMax ? rawTitle.slice(0, titleMax) + '…' : rawTitle;
    return `${preset.emoji} ${shortTitle}${suffix}`;
  }

  function calcXDisplayCount(text) {
    return (text || '').replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;
  }

  async function copyTextToClipboard(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch (_) {
      return false;
    }
  }

  function updateSnsMetaUI({ platform, text, hintEl, countEl, igBtn, xBtn }) {
    if (igBtn) igBtn.style.display = platform === 'instagram' ? 'inline-flex' : 'none';
    if (xBtn) xBtn.style.display = platform === 'x' ? 'inline-flex' : 'none';

    if (platform === 'x') {
      const len = calcXDisplayCount(text);
      if (countEl) {
        countEl.textContent = `${len} / 140文字（URL自動短縮換算）`;
        countEl.classList.toggle('is-over', len > 140);
      }
      if (hintEl) {
        hintEl.textContent = len > 140
          ? '⚠️ 140文字を少し超えています。上の欄で少し短く調整してください。'
          : 'ボタンを押すと、この文章が入った状態でXの投稿画面が開きます！';
      }
    } else {
      const len = (text || '').length;
      if (countEl) {
        countEl.textContent = `${len}文字`;
        countEl.classList.remove('is-over');
      }
      if (hintEl) {
        hintEl.textContent = 'コピーしてInstagramで写真を選び、キャプションに貼り付けるだけ！';
      }
    }
  }

  function syncInlineSnsPost(force = false) {
    const textarea = document.getElementById('news-sns-textarea');
    if (!textarea) return;
    if (!force && inlineSnsState.manual) return;

    const item = {
      title: (titleInput && titleInput.value.trim()) || 'タイトルを入力するとSNS投稿文が自動で完成します',
      desc: (descTextarea && descTextarea.value.trim()) || '',
      category: (categorySelect && categorySelect.value) || 'GAME',
      date: (dateInput && dateInput.value) || ''
    };

    const generated = buildSnsPost(item, inlineSnsState.platform, inlineSnsState.tone);
    textarea.value = generated;

    updateSnsMetaUI({
      platform: inlineSnsState.platform,
      text: generated,
      hintEl: document.getElementById('news-sns-hint'),
      countEl: document.getElementById('news-sns-char-count'),
      igBtn: document.getElementById('btn-news-sns-ig'),
      xBtn: document.getElementById('btn-news-sns-x')
    });
  }

  function syncModalSnsPost() {
    const textarea = document.getElementById('sns-modal-textarea');
    if (!textarea || !modalSnsState.item) return;

    const generated = buildSnsPost(modalSnsState.item, modalSnsState.platform, modalSnsState.tone);
    textarea.value = generated;

    updateSnsMetaUI({
      platform: modalSnsState.platform,
      text: generated,
      hintEl: document.getElementById('sns-modal-hint'),
      countEl: document.getElementById('sns-modal-char-count'),
      igBtn: document.getElementById('btn-modal-sns-ig'),
      xBtn: document.getElementById('btn-modal-sns-x')
    });
  }

  function openSnsShareModal(item) {
    const modal = document.getElementById('sns-share-modal');
    const titleEl = document.getElementById('sns-modal-title');
    if (!modal || !item) return;

    modalSnsState.item = item;
    modalSnsState.platform = 'instagram';
    modalSnsState.tone = 'standard';

    if (titleEl) {
      const cleanTitle = (item.title || '').replace(/\n+/g, ' ');
      titleEl.textContent = `SNS投稿文：「${cleanTitle.slice(0, 28)}${cleanTitle.length > 28 ? '…' : ''}」`;
    }

    document.querySelectorAll('[data-modal-sns-platform]').forEach((b) => {
      const active = b.getAttribute('data-modal-sns-platform') === 'instagram';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-modal-sns-tone]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-modal-sns-tone') === 'standard');
    });

    syncModalSnsPost();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeSnsShareModal() {
    const modal = document.getElementById('sns-share-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function bindSnsComposer({
    state,
    platformAttr,
    toneAttr,
    textareaId,
    hintId,
    countId,
    igBtnId,
    xBtnId,
    copyBtnId,
    refreshBtnId,
    onSync,
    trackManual = false,
    refreshToast = '自動生成の文章に戻しました！'
  }) {
    const ta = document.getElementById(textareaId);
    const hintEl = document.getElementById(hintId);
    const countEl = document.getElementById(countId);
    const igBtn = document.getElementById(igBtnId);
    const xBtn = document.getElementById(xBtnId);
    const copyBtn = document.getElementById(copyBtnId);
    const refreshBtn = document.getElementById(refreshBtnId);

    document.querySelectorAll(`[${platformAttr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.platform = btn.getAttribute(platformAttr) || 'instagram';
        if (trackManual) state.manual = false;
        document.querySelectorAll(`[${platformAttr}]`).forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        onSync();
      });
    });

    document.querySelectorAll(`[${toneAttr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tone = btn.getAttribute(toneAttr) || 'standard';
        if (trackManual) state.manual = false;
        document.querySelectorAll(`[${toneAttr}]`).forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        onSync();
      });
    });

    if (ta) {
      ta.addEventListener('input', () => {
        if (trackManual) state.manual = true;
        updateSnsMetaUI({ platform: state.platform, text: ta.value, hintEl, countEl, igBtn, xBtn });
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        if (trackManual) state.manual = false;
        onSync();
        showToast(refreshToast, 'success');
      });
    }

    if (copyBtn && ta) {
      copyBtn.addEventListener('click', async () => {
        const ok = await copyTextToClipboard(ta.value);
        showToast(ok ? 'SNS投稿文をコピーしました！そのまま貼り付けて使えます 📋' : 'コピーに失敗しました', ok ? 'success' : 'error');
      });
    }

    if (igBtn && ta) {
      igBtn.addEventListener('click', async () => {
        await copyTextToClipboard(ta.value);
        showToast('投稿文をコピーしました！Instagramで写真を選んで貼り付けてください 📸', 'success');
        window.open(INSTAGRAM_PROFILE_URL, '_blank', 'noopener');
      });
    }

    if (xBtn && ta) {
      xBtn.addEventListener('click', () => {
        window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(ta.value)}`, '_blank', 'noopener');
      });
    }
  }

  function initNewsSnsFeature() {
    // 1. Inline SNS Composer (NEWSエディタ内)
    bindSnsComposer({
      state: inlineSnsState,
      platformAttr: 'data-inline-sns-platform',
      toneAttr: 'data-inline-sns-tone',
      textareaId: 'news-sns-textarea',
      hintId: 'news-sns-hint',
      countId: 'news-sns-char-count',
      igBtnId: 'btn-news-sns-ig',
      xBtnId: 'btn-news-sns-x',
      copyBtnId: 'btn-news-sns-copy',
      refreshBtnId: 'btn-news-sns-refresh',
      onSync: () => syncInlineSnsPost(true),
      trackManual: true,
      refreshToast: '記事の内容からSNS投稿文を再作成しました！'
    });

    // 2. Modal SNS Share (各NEWSカードから起動)
    const modalBackdrop = document.getElementById('sns-share-backdrop');
    const modalCloseBtn = document.getElementById('sns-modal-close-btn');
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeSnsShareModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeSnsShareModal);

    document.addEventListener('keydown', (e) => {
      const modal = document.getElementById('sns-share-modal');
      if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
        closeSnsShareModal();
      }
    });

    bindSnsComposer({
      state: modalSnsState,
      platformAttr: 'data-modal-sns-platform',
      toneAttr: 'data-modal-sns-tone',
      textareaId: 'sns-modal-textarea',
      hintId: 'sns-modal-hint',
      countId: 'sns-modal-char-count',
      igBtnId: 'btn-modal-sns-ig',
      xBtnId: 'btn-modal-sns-x',
      copyBtnId: 'btn-modal-sns-copy',
      refreshBtnId: 'btn-modal-sns-refresh',
      onSync: syncModalSnsPost
    });
  }

  /* =========================================================================
   * ③ PROFILE管理（基本スペック・3つの強み・主な大会実績）
   * ========================================================================= */
  const PROFILE_SPEC_FIELDS = [
    { key: 'profile_height', inputId: 'prof-input-height' },
    { key: 'profile_weight', inputId: 'prof-input-weight' },
    { key: 'profile_position', inputId: 'prof-input-position' },
    { key: 'profile_hometown', inputId: 'prof-input-hometown' },
    { key: 'profile_jersey', inputId: 'prof-input-jersey' },
    { key: 'profile_age', inputId: 'prof-input-age' },
    { key: 'profile_shoes', inputId: 'prof-input-shoes' },
    { key: 'profile_team', inputId: 'prof-input-team' }
  ];

  function ensureProfileAchievements() {
    if (!Array.isArray(textsData.profile_achievements)) {
      textsData.profile_achievements = JSON.parse(JSON.stringify(DEFAULT_TEXTS_DATA.profile_achievements));
    }
    return textsData.profile_achievements;
  }

  function syncProfileSpecsFromInputs() {
    PROFILE_SPEC_FIELDS.forEach(({ key, inputId }) => {
      const el = document.getElementById(inputId);
      if (el) {
        const val = el.value.trim();
        if (val) textsData[key] = val;
      }
    });
  }

  function renderProfileAdmin() {
    // 1. 基本スペック入力欄に現在値をセット
    PROFILE_SPEC_FIELDS.forEach(({ key, inputId }) => {
      const el = document.getElementById(inputId);
      if (el && textsData[key] != null) {
        el.value = String(textsData[key]);
      }
    });

    // 2. 主な大会実績リストを描画
    const listEl = document.getElementById('profile-achievements-admin-list');
    if (!listEl) return;
    const list = ensureProfileAchievements();
    listEl.innerHTML = '';

    list.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = `profile-ach-row${item.highlight ? ' is-highlight' : ''}`;
      row.innerHTML = `
        <div class="profile-ach-row-icon">${escapeHtml(item.icon || '🏆')}</div>
        <div class="profile-ach-row-info">
          <div class="profile-ach-row-team">${escapeHtml(item.team || '')}</div>
          <div class="profile-ach-row-badges">
            <span class="profile-ach-badge${item.highlight ? ' is-gold' : ''}">${escapeHtml(item.badge || '')}</span>
            ${item.sub ? `<span class="profile-ach-sub">${escapeHtml(item.sub)}</span>` : ''}
          </div>
        </div>
        <div class="profile-ach-row-actions">
          <button type="button" class="btn-order-move btn-ach-up" ${idx === 0 ? 'disabled' : ''} title="上へ移動">↑</button>
          <button type="button" class="btn-order-move btn-ach-down" ${idx === list.length - 1 ? 'disabled' : ''} title="下へ移動">↓</button>
          <button type="button" class="btn-action-edit btn-ach-edit">編集</button>
          <button type="button" class="btn-action-delete btn-ach-del">削除</button>
        </div>
      `;

      row.querySelector('.btn-ach-up').addEventListener('click', async () => {
        if (idx <= 0) return;
        const tmp = list[idx - 1];
        list[idx - 1] = list[idx];
        list[idx] = tmp;
        await saveTextsData();
        renderProfileAdmin();
        showToast('大会実績の順番を変更しました', 'success');
      });

      row.querySelector('.btn-ach-down').addEventListener('click', async () => {
        if (idx >= list.length - 1) return;
        const tmp = list[idx + 1];
        list[idx + 1] = list[idx];
        list[idx] = tmp;
        await saveTextsData();
        renderProfileAdmin();
        showToast('大会実績の順番を変更しました', 'success');
      });

      row.querySelector('.btn-ach-edit').addEventListener('click', () => {
        startEditAchievement(idx);
      });

      row.querySelector('.btn-ach-del').addEventListener('click', async () => {
        if (!window.confirm(`実績「${item.team} / ${item.badge}」を削除しますか？`)) return;
        list.splice(idx, 1);
        await saveTextsData();
        resetAchievementForm();
        renderProfileAdmin();
        showToast('大会実績を削除しました', 'success');
      });

      listEl.appendChild(row);
    });
  }

  function startEditAchievement(idx) {
    const list = ensureProfileAchievements();
    const item = list[idx];
    if (!item) return;

    const editIdxEl = document.getElementById('prof-ach-edit-idx');
    const iconEl = document.getElementById('prof-ach-icon');
    const teamEl = document.getElementById('prof-ach-team');
    const badgeEl = document.getElementById('prof-ach-badge');
    const subEl = document.getElementById('prof-ach-sub');
    const hlEl = document.getElementById('prof-ach-highlight');
    const headingEl = document.getElementById('prof-ach-form-heading');
    const submitTextEl = document.getElementById('prof-ach-submit-text');
    const cancelBtn = document.getElementById('btn-prof-ach-cancel');

    if (editIdxEl) editIdxEl.value = String(idx);
    if (iconEl) iconEl.value = item.icon || '🏆';
    if (teamEl) teamEl.value = item.team || '';
    if (badgeEl) badgeEl.value = item.badge || '';
    if (subEl) subEl.value = item.sub || '';
    if (hlEl) hlEl.checked = Boolean(item.highlight);
    if (headingEl) headingEl.textContent = `✏️ 大会実績「${item.team}」を編集中`;
    if (submitTextEl) submitTextEl.textContent = '💾 この変更を保存する';
    if (cancelBtn) cancelBtn.style.display = 'inline-flex';
    if (teamEl) teamEl.focus();
  }

  function resetAchievementForm() {
    const formEl = document.getElementById('profile-ach-form');
    const editIdxEl = document.getElementById('prof-ach-edit-idx');
    const headingEl = document.getElementById('prof-ach-form-heading');
    const submitTextEl = document.getElementById('prof-ach-submit-text');
    const cancelBtn = document.getElementById('btn-prof-ach-cancel');

    if (formEl) formEl.reset();
    if (editIdxEl) editIdxEl.value = '';
    if (headingEl) headingEl.textContent = '＋ 新しい大会実績を追加する';
    if (submitTextEl) submitTextEl.textContent = '＋ この大会実績を追加する';
    if (cancelBtn) cancelBtn.style.display = 'none';
  }

  function initProfileAdminEvents() {
    const btnSaveSpecs = document.getElementById('btn-save-profile-specs');
    if (btnSaveSpecs) {
      btnSaveSpecs.addEventListener('click', async () => {
        syncProfileSpecsFromInputs();
        await saveTextsData();
        renderVisualTexts();
        showToast('基本スペック（8項目）を保存しました！', 'success');
      });
    }

    const achForm = document.getElementById('profile-ach-form');
    const cancelBtn = document.getElementById('btn-prof-ach-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', resetAchievementForm);
    }

    if (achForm) {
      achForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editIdxStr = (document.getElementById('prof-ach-edit-idx')?.value || '').trim();
        const icon = document.getElementById('prof-ach-icon')?.value || '🏆';
        const team = (document.getElementById('prof-ach-team')?.value || '').trim();
        const badge = (document.getElementById('prof-ach-badge')?.value || '').trim();
        const sub = (document.getElementById('prof-ach-sub')?.value || '').trim();
        const highlight = Boolean(document.getElementById('prof-ach-highlight')?.checked);

        if (!team || !badge) {
          showToast('チーム・学校名と実績タイトルを入力してください', 'error');
          return;
        }

        const list = ensureProfileAchievements();
        const record = { icon, team, badge, sub, highlight };

        if (editIdxStr !== '' && !Number.isNaN(Number(editIdxStr))) {
          list[Number(editIdxStr)] = record;
          showToast('大会実績を更新しました！', 'success');
        } else {
          list.push(record);
          showToast('新しい大会実績を追加しました！', 'success');
        }

        await saveTextsData();
        resetAchievementForm();
        renderProfileAdmin();
      });
    }
  }

  /* =========================================================================
   * 📥 お問い合わせデータベース管理（Cloud Firestore 連携・CRM＆CSV出力）
   * ========================================================================= */
  let inquiriesList = [];
  let inquiriesStatusFilter = 'all';
  let inquiriesSearchQuery = '';
  let inquiriesConfigured = true;
  let inquiriesLoadError = '';
  let isLoadingInquiries = false;

  const INQUIRY_STATUS_META = {
    new: { label: '🔴 未対応', short: '未対応', badgeClass: 'inq-status-new' },
    replied: { label: '🟡 返信済み', short: '返信済み', badgeClass: 'inq-status-replied' },
    done: { label: '🟢 完了', short: '完了', badgeClass: 'inq-status-done' }
  };

  function getActiveAdminPasscode() {
    return sessionStorage.getItem(SESSION_PASSCODE_KEY) || ADMIN_PASSCODE;
  }

  function formatInquiryDate(inq) {
    if (inq.sentAtJst) return inq.sentAtJst;
    if (!inq.createdAt) return '日時不明';
    const d = new Date(inq.createdAt);
    if (Number.isNaN(d.getTime())) return String(inq.createdAt);
    return d.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });
  }

  function getFilteredInquiries() {
    const q = inquiriesSearchQuery.trim().toLowerCase();
    return inquiriesList.filter((inq) => {
      const st = inq.status || 'new';
      if (inquiriesStatusFilter !== 'all' && st !== inquiriesStatusFilter) return false;
      if (!q) return true;
      const hay = [
        inq.name,
        inq.org,
        inq.email,
        inq.sns,
        inq.category,
        inq.itemsText,
        inq.message,
        inq.memo
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function updateInquiriesSummaryKpis() {
    const totalEl = document.getElementById('inq-kpi-total');
    const newEl = document.getElementById('inq-kpi-new');
    const newCardEl = document.getElementById('inq-kpi-new-card');
    const handledEl = document.getElementById('inq-kpi-handled');
    const topCatEl = document.getElementById('inq-kpi-top-cat');
    const topCatSubEl = document.getElementById('inq-kpi-top-cat-sub');
    const jumpBadgeEl = document.getElementById('jump-inquiries-badge');

    const total = inquiriesList.length;
    const newCount = inquiriesList.filter((i) => (i.status || 'new') === 'new').length;
    const handledCount = total - newCount;

    if (totalEl) totalEl.textContent = `${total} 件`;
    if (newEl) newEl.textContent = `${newCount} 件`;
    if (handledEl) handledEl.textContent = `${handledCount} 件`;
    if (newCardEl) {
      newCardEl.classList.toggle('has-unread', newCount > 0);
    }

    if (jumpBadgeEl) {
      if (newCount > 0) {
        jumpBadgeEl.textContent = String(newCount);
        jumpBadgeEl.style.display = 'inline-flex';
      } else {
        jumpBadgeEl.style.display = 'none';
      }
    }

    if (topCatEl) {
      if (total === 0) {
        topCatEl.textContent = 'データなし';
        if (topCatSubEl) topCatSubEl.textContent = '受信すると自動で集計されます';
      } else {
        const counts = {};
        inquiriesList.forEach((i) => {
          const cat = (i.category || 'お問い合わせ').trim();
          counts[cat] = (counts[cat] || 0) + 1;
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        const [topName, topCount] = sorted[0];
        topCatEl.textContent = topName;
        if (topCatSubEl) {
          const pct = Math.round((topCount / total) * 100);
          topCatSubEl.textContent = `${topCount}件（全体の${pct}%）`;
        }
      }
    }
  }

  function renderInquiriesList() {
    const listEl = document.getElementById('inquiries-list');
    if (!listEl) return;

    updateInquiriesSummaryKpis();

    if (isLoadingInquiries) {
      listEl.innerHTML = '<div class="inquiries-empty-state">🔄 Cloud Firestore から最新のお問い合わせを読み込み中...</div>';
      return;
    }

    if (!inquiriesConfigured) {
      listEl.innerHTML = `
        <div class="inquiries-empty-state">
          <strong>☁️ データベース連携待ち</strong><br>
          本番サイト（Vercel）で <code>FIREBASE_SERVICE_ACCOUNT_JSON</code> が有効になると、ここに受信履歴が自動表示されます。
        </div>
      `;
      return;
    }

    if (inquiriesLoadError) {
      listEl.innerHTML = `
        <div class="inquiries-empty-state inquiries-error-state">
          <strong>⚠️ 読み込みエラー</strong><br>
          ${escapeHtml(inquiriesLoadError)}
        </div>
      `;
      return;
    }

    const filtered = getFilteredInquiries();
    if (filtered.length === 0) {
      const msg =
        inquiriesList.length === 0
          ? 'まだお問い合わせは届いていません。WORKSページのフォームから送信されると、ここに自動保存されます！'
          : '条件に一致するお問い合わせはありません。';
      listEl.innerHTML = `<div class="inquiries-empty-state">${escapeHtml(msg)}</div>`;
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach((inq) => {
      const st = INQUIRY_STATUS_META[inq.status] ? inq.status : 'new';
      const meta = INQUIRY_STATUS_META[st];
      const mailSubject = encodeURIComponent(`Re: 【お問い合わせありがとうございます】${inq.category || 'ご相談の件'}`);
      const mailHref = inq.email ? `mailto:${encodeURIComponent(inq.email)}?subject=${mailSubject}` : '#';

      const card = document.createElement('article');
      card.className = `inquiry-card is-status-${st}`;
      card.innerHTML = `
        <div class="inquiry-card-top">
          <div class="inquiry-card-badges">
            <span class="inq-status-badge ${meta.badgeClass}">${meta.label}</span>
            <span class="inq-category-badge">${escapeHtml(inq.category || 'お問い合わせ')}</span>
          </div>
          <span class="inq-date">🕒 ${escapeHtml(formatInquiryDate(inq))}</span>
        </div>

        <div class="inquiry-card-person">
          <div class="inq-person-main">
            <strong class="inq-name">${escapeHtml(inq.name || '名称未記入')} 様</strong>
            <span class="inq-org">${escapeHtml(inq.org || '個人（未記入）')}</span>
          </div>
          <div class="inq-person-contacts">
            ${inq.email ? `<a href="${mailHref}" class="inq-contact-link">✉️ ${escapeHtml(inq.email)}</a>` : ''}
            ${inq.sns && inq.sns !== '未記入' ? `<span class="inq-contact-chip">📱 ${escapeHtml(inq.sns)}</span>` : ''}
          </div>
        </div>

        <div class="inquiry-card-body">
          <div class="inq-detail-block">
            <div class="inq-detail-label">📋 ご希望要件・構成仕様書</div>
            <div class="inq-detail-text">${escapeHtml(inq.itemsText || '未選択（ご相談のみ）')}</div>
          </div>
          <div class="inq-detail-block">
            <div class="inq-detail-label">💬 ご相談内容・詳細</div>
            <div class="inq-detail-text">${escapeHtml(inq.message || '未記入')}</div>
          </div>
        </div>

        <div class="inquiry-card-footer">
          <div class="inq-status-controls" role="group" aria-label="対応ステータス変更">
            <button type="button" class="inq-st-btn${st === 'new' ? ' is-active' : ''}" data-set-status="new">🔴 未対応</button>
            <button type="button" class="inq-st-btn${st === 'replied' ? ' is-active' : ''}" data-set-status="replied">🟡 返信済み</button>
            <button type="button" class="inq-st-btn${st === 'done' ? ' is-active' : ''}" data-set-status="done">🟢 完了</button>
          </div>

          <div class="inq-memo-row">
            <input type="text" class="form-input inq-memo-input" value="${escapeHtml(inq.memo || '')}" placeholder="📝 対応メモ（例：見積り送付済み・来週MTG予定）">
            <button type="button" class="admin-btn-outline inq-btn-save-memo">💾 メモ保存</button>
            <button type="button" class="admin-btn-outline inq-btn-copy-ai" title="Antigravityの自動HP生成用プロンプトとしてコピー">🤖 HP自動生成用にコピー</button>
            ${inq.email ? `<a href="${mailHref}" class="admin-btn-outline inq-btn-reply">✉️ 返信</a>` : ''}
            <button type="button" class="btn-action-delete inq-btn-delete" title="このデータを削除">🗑 削除</button>
          </div>
        </div>
      `;

      // Status toggle buttons
      card.querySelectorAll('[data-set-status]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const nextStatus = btn.getAttribute('data-set-status');
          if (!nextStatus || nextStatus === inq.status) return;
          btn.disabled = true;
          await updateInquiryOnCloud(inq.id, { status: nextStatus });
        });
      });

      // Memo save button & Enter key
      const memoInput = card.querySelector('.inq-memo-input');
      const saveMemoBtn = card.querySelector('.inq-btn-save-memo');
      const handleSaveMemo = async () => {
        if (!memoInput) return;
        if (saveMemoBtn) saveMemoBtn.disabled = true;
        await updateInquiryOnCloud(inq.id, { memo: memoInput.value.trim() });
        if (saveMemoBtn) saveMemoBtn.disabled = false;
      };
      if (saveMemoBtn) saveMemoBtn.addEventListener('click', handleSaveMemo);
      if (memoInput) {
        memoInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSaveMemo();
          }
        });
      }

      // Copy for Antigravity Auto-HP Generator
      const copyAiBtn = card.querySelector('.inq-btn-copy-ai');
      if (copyAiBtn) {
        copyAiBtn.addEventListener('click', async () => {
          const brief = [
            '以下のクライアントお問い合わせ・ヒアリング内容をもとに、',
            '1. 似た業種パターンの整理',
            '2. 「なぜこの構成・配色・機能にしたか」の提案理由書',
            '3. そのままブラウザで見せられる試作HP（デモサイト）',
            'を作成してください。',
            '',
            '========================================',
            `■ 受信日時: ${formatInquiryDate(inq)}`,
            `■ ご相談種別: ${inq.category || 'お問い合わせ'}`,
            `■ お名前 / 貴社・チーム名: ${inq.name || ''} 様 / ${inq.org || '個人（未記入）'}`,
            `■ ご希望要件・仕様書:\n${inq.itemsText || '未記入'}`,
            `■ ご相談詳細:\n${inq.message || '未記入'}`,
            inq.memo ? `■ 大智さん対応メモ:\n${inq.memo}` : ''
          ]
            .filter(Boolean)
            .join('\n');
          await copyTextToClipboard(brief);
          showToast('🤖 Antigravity自動HP生成用にコピーしました！チャットに貼り付けてください✨', 'success');
        });
      }

      // Delete button
      const delBtn = card.querySelector('.inq-btn-delete');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          if (!window.confirm(`${inq.name || ''}様のお問い合わせデータをデータベースから完全に削除しますか？`)) return;
          delBtn.disabled = true;
          await deleteInquiryOnCloud(inq.id);
        });
      }

      listEl.appendChild(card);
    });
  }

  async function loadInquiriesFromCloud(silent = false) {
    isLoadingInquiries = true;
    inquiriesLoadError = '';
    renderInquiriesList();

    try {
      const { res, isJson, data } = await adminApiFetch(API_INQUIRIES_URL);

      if (!isJson) {
        inquiriesConfigured = false;
        inquiriesList = [];
        isLoadingInquiries = false;
        renderInquiriesList();
        return;
      }

      if (!res.ok || !data.ok) {
        throw new Error((data && (data.error || data.detail)) || `HTTP ${res.status}`);
      }

      inquiriesConfigured = Boolean(data.configured);
      inquiriesList = Array.isArray(data.inquiries) ? data.inquiries : [];
      isLoadingInquiries = false;
      renderInquiriesList();

      if (!silent) {
        showToast(`お問い合わせ ${inquiriesList.length} 件を最新化しました！`, 'success');
      }
    } catch (err) {
      isLoadingInquiries = false;
      inquiriesLoadError = err && err.message ? err.message : '読み込みに失敗しました';
      renderInquiriesList();
      if (!silent) {
        showToast(`お問い合わせの読み込みに失敗しました: ${inquiriesLoadError}`, 'error');
      }
    }
  }

  async function updateInquiryOnCloud(id, patch) {
    try {
      const { res, isJson, data } = await adminApiFetch(API_INQUIRIES_URL, {
        method: 'PATCH',
        body: { id, ...patch }
      });
      if (!isJson || !res.ok || !data || !data.ok) {
        throw new Error((data && data.error) || `HTTP ${res.status}`);
      }
      const idx = inquiriesList.findIndex((item) => item.id === id);
      if (idx !== -1 && data.inquiry) {
        inquiriesList[idx] = { ...inquiriesList[idx], ...data.inquiry };
      }
      renderInquiriesList();
      if (patch.status) {
        const label = (INQUIRY_STATUS_META[patch.status] && INQUIRY_STATUS_META[patch.status].short) || patch.status;
        showToast(`ステータスを「${label}」に更新しました！`, 'success');
      } else {
        showToast('対応メモを保存しました！', 'success');
      }
    } catch (err) {
      showToast(`更新エラー: ${err && err.message ? err.message : '失敗しました'}`, 'error');
      renderInquiriesList();
    }
  }

  async function deleteInquiryOnCloud(id) {
    try {
      const { res, isJson, data } = await adminApiFetch(
        `${API_INQUIRIES_URL}?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      );
      if (!isJson || !res.ok || !data || !data.ok) {
        throw new Error((data && data.error) || `HTTP ${res.status}`);
      }
      inquiriesList = inquiriesList.filter((item) => item.id !== id);
      renderInquiriesList();
      showToast('お問い合わせデータを削除しました', 'success');
    } catch (err) {
      showToast(`削除エラー: ${err && err.message ? err.message : '失敗しました'}`, 'error');
      renderInquiriesList();
    }
  }

  function csvEscapeCell(val) {
    const str = String(val == null ? '' : val).replace(/\r\n/g, '\n');
    return `"${str.replace(/"/g, '""')}"`;
  }

  function exportInquiriesCsv() {
    const rows = getFilteredInquiries();
    if (rows.length === 0) {
      showToast('CSV出力するお問い合わせデータがありません', 'error');
      return;
    }

    const headers = [
      '受信日時(JST)',
      'ステータス',
      'ご相談種別',
      'お名前',
      '貴社名・チーム名',
      'メールアドレス',
      'Instagram/電話番号',
      'ご希望要件・構成仕様書',
      'ご相談内容・詳細',
      '対応メモ',
      'データベースID'
    ];

    const lines = [headers.map(csvEscapeCell).join(',')];
    rows.forEach((inq) => {
      const stLabel =
        (INQUIRY_STATUS_META[inq.status] && INQUIRY_STATUS_META[inq.status].short) || '未対応';
      lines.push(
        [
          formatInquiryDate(inq),
          stLabel,
          inq.category || '',
          inq.name || '',
          inq.org || '',
          inq.email || '',
          inq.sns || '',
          inq.itemsText || '',
          inq.message || '',
          inq.memo || '',
          inq.id || ''
        ]
          .map(csvEscapeCell)
          .join(',')
      );
    });

    // UTF-8 BOM付きでExcel/Numbersでも日本語が文字化けしないように出力
    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `daichi-inquiries-${ymd}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(`お問い合わせ ${rows.length} 件をCSVダウンロードしました 📊`, 'success');
  }

  function initInquiriesAdminEvents() {
    const btnRefresh = document.getElementById('btn-refresh-inquiries');
    const btnCsv = document.getElementById('btn-export-inquiries-csv');
    const btnCopyClientHearing = document.getElementById('btn-copy-client-hearing-url');
    const searchInput = document.getElementById('inquiries-search-input');
    const statusTabs = document.getElementById('inquiries-status-tabs');

    if (btnCopyClientHearing) {
      btnCopyClientHearing.addEventListener('click', async () => {
        const url = 'https://daichi-portfolio-lmgl.vercel.app/hearing.html';
        await copyTextToClipboard(url);
        showToast('📩 お客様入力用ヒアリングURLをコピーしました！そのままLINEやDMに貼れます✨', 'success');
      });
    }

    if (btnRefresh) {
      btnRefresh.addEventListener('click', () => loadInquiriesFromCloud(false));
    }

    if (btnCsv) {
      btnCsv.addEventListener('click', exportInquiriesCsv);
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        inquiriesSearchQuery = searchInput.value || '';
        renderInquiriesList();
      });
    }

    if (statusTabs) {
      statusTabs.querySelectorAll('[data-inq-filter]').forEach((tab) => {
        tab.addEventListener('click', () => {
          inquiriesStatusFilter = tab.getAttribute('data-inq-filter') || 'all';
          statusTabs.querySelectorAll('[data-inq-filter]').forEach((t) => {
            t.classList.toggle('is-active', t === tab);
          });
          renderInquiriesList();
        });
      });
    }
  }

  function initBookmarkCopyButtons() {
    document.querySelectorAll('[data-copy-url]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = btn.getAttribute('data-copy-url') || '';
        const label = btn.getAttribute('data-copy-label') || 'URL';
        if (!url) return;
        let ok = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
            ok = true;
          }
        } catch (_) {}
        if (!ok) {
          try {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            ok = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (_) {}
        }
        showToast(
          ok ? `📋 ${label}をコピーしました！（そのままLINEやメールに貼れます）` : 'コピーに失敗しました',
          ok ? 'success' : 'error'
        );
      });
    });
  }

  function showToast(message, type = 'info') {
    if (!toast) return;
    toast.textContent = message;
    toast.className = `admin-toast show ${type}`;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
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
})();
