/**
 * DAICHI SHIMAHARA #33 - 2-WAY INTERACTIVE HEARING SHEET LOGIC
 * - Client Mode (default: hearing.html): Friendly 4-step wizard -> AWS SES + Cloud Firestore (/api/contact).
 * - Staff Mode (?mode=staff): Live deal cockpit (hours, 3-stage pricing, A/B quotes, free vs paid scope),
 *   Zoom screen-share privacy toggle, localStorage auto-draft, 1-click AI Brief copy & JSON export.
 */

(function () {
  'use strict';

  const DRAFT_STORAGE_KEY = 'ds_hearing_staff_draft_v1';
  const THEME_STORAGE_KEY = 'ds_hearing_theme_v1';
  const SESSION_AUTH_KEY = 'ds_admin_unlocked_v1';
  const STAFF_PASSCODE = '3333';
  const CONTACT_API_URL = '/api/contact';
  const PRODUCTION_BASE_URL = 'https://daichi-portfolio-lmgl.vercel.app';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PROJECT_TYPE_LABELS = {
    web: 'Webサイト・LP制作',
    video: '動画・記念ムービー制作',
    both: 'Webサイト ＋ 動画制作セット'
  };
  const STAGE_CONFIG = {
    monitor: {
      label: '🌱 先着モニター特別価格（1〜3社限定）',
      mult: 0.6,
      note: '実績掲載OK＋公開後の感想1件が条件'
    },
    standard: {
      label: '💼 通常プロ価格（4〜9社目）',
      mult: 1.0,
      note: '制作会社の半額以下＆月額維持費ほぼ¥0の本命帯'
    },
    growth: {
      label: '🚀 値上げ後・インフレ価格（10社目〜）',
      mult: 1.3,
      note: '実績・紹介が回り始めた段階のプレミアム帯'
    }
  };
  const formLoadedAt = Date.now();

  const params = new URLSearchParams(window.location.search);
  const isStaffMode = params.get('mode') === 'staff';
  const isClientMode = !isStaffMode;

  // DOM References
  const bodyEl = document.body;
  const formEl = document.getElementById('hearingForm');
  const layoutEl = document.getElementById('hearingLayout');
  const toastEl = document.getElementById('hearingToast');
  const errorBoxEl = document.getElementById('hearingErrorBox');
  const secBasicEl = document.getElementById('sec-basic');
  const secCoreEl = document.getElementById('sec-core');
  const secWebEl = document.getElementById('sec-web');
  const secVideoEl = document.getElementById('sec-video');
  const secTermsEl = document.getElementById('sec-terms');
  const webOpsFieldGroupEl = document.getElementById('webOpsFieldGroup');

  // Client Wizard DOM
  const wizardStepLabelEl = document.getElementById('wizardStepLabel');
  const wizardEtaLabelEl = document.getElementById('wizardEtaLabel');
  const wizardFillEl = document.getElementById('wizardProgressFill');
  const btnWizardPrev = document.getElementById('btnWizardPrev');
  const btnWizardNext = document.getElementById('btnWizardNext');
  const btnClientSubmit = document.getElementById('btnClientSubmit');
  const clientSubmitNoteEl = document.getElementById('clientSubmitNote');
  let clientWizardStep = 1;

  // Mode header DOM
  const modeBadgeEl = document.getElementById('hearingModeBadge');
  const heroEyebrowEl = document.getElementById('heroEyebrow');
  const heroTitleEl = document.getElementById('heroTitle');
  const heroDescEl = document.getElementById('heroDesc');

  // Cockpit DOM
  const cockpitPlanEl = document.getElementById('cockpitPlanName');
  const cockpitEffortEl = document.getElementById('cockpitEffort');
  const cockpitPriceLabelEl = document.getElementById('cockpitPriceLabel');
  const cockpitAnchorEl = document.getElementById('cockpitAnchorPrice');
  const cockpitPriceEl = document.getElementById('cockpitPriceRange');
  const cockpitPriceHintEl = document.getElementById('cockpitPriceHint');
  const cockpitMonitorBoxEl = document.getElementById('cockpitMonitorScript');
  const cockpitMonitorTextEl = document.getElementById('cockpitMonitorText');
  const cockpitPlanAPriceEl = document.getElementById('cockpitPlanAPrice');
  const cockpitPlanADescEl = document.getElementById('cockpitPlanADesc');
  const cockpitPlanBPriceEl = document.getElementById('cockpitPlanBPrice');
  const cockpitPlanBDescEl = document.getElementById('cockpitPlanBDesc');
  const cockpitFreeListEl = document.getElementById('cockpitFreeList');
  const cockpitPaidListEl = document.getElementById('cockpitPaidList');
  const cockpitSalesTipEl = document.getElementById('cockpitSalesTip');
  let activePriceStage = 'monitor'; // 'monitor' | 'standard' | 'growth'

  // Modal & Gate DOM
  const staffGateEl = document.getElementById('staffPasscodeGate');
  const staffGateFormEl = document.getElementById('staffGateForm');
  const staffGateInputEl = document.getElementById('staffGateInput');
  const staffGateErrorEl = document.getElementById('staffGateError');

  const confirmModalEl = document.getElementById('hearingConfirmModal');
  const confirmListEl = document.getElementById('hearingConfirmList');
  const btnConfirmSubmit = document.getElementById('btnConfirmSubmit');
  const btnConfirmBack = document.getElementById('btnConfirmBack');

  const completeModalEl = document.getElementById('hearingCompleteModal');
  const modalTitleEl = document.getElementById('hearingModalTitle');
  const modalDescEl = document.getElementById('hearingModalDesc');
  const btnCopyReceiptEl = document.getElementById('btnCopySubmittedReceipt');
  const clientWizardBarEl = document.getElementById('clientWizardBar');
  const clientThanksScreenEl = document.getElementById('clientThanksScreen');
  const btnThanksCopyReceiptEl = document.getElementById('btnThanksCopyReceipt');
  const btnThanksNewSubmissionEl = document.getElementById('btnThanksNewSubmission');
  let lastSubmittedReceiptText = '';

  function showToast(message, isError = false) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = `hearing-toast is-show${isError ? ' is-error' : ''}`;
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => {
      toastEl.classList.remove('is-show');
    }, 3200);
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function applyTheme(theme) {
    const safeTheme = theme === 'dark' ? 'dark' : 'light';
    bodyEl.setAttribute('data-hearing-theme', safeTheme);
    const labelEl = document.getElementById('hearingThemeToggleText');
    if (labelEl) {
      labelEl.textContent = safeTheme === 'light' ? '🌙 ダーク' : '☀️ 明るい';
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
    } catch (_) {}
  }

  function initTheme() {
    let saved = 'light';
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') saved = stored;
    } catch (_) {}
    applyTheme(saved);

    const btn = document.getElementById('btnToggleHearingTheme');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = bodyEl.getAttribute('data-hearing-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        showToast(next === 'light' ? '☀️ 明るいモードに切り替えました' : '🌙 ダークモードに切り替えました');
      });
    }
  }

  function initStaffGate() {
    if (!isStaffMode || !staffGateEl) return;
    const isUnlocked = sessionStorage.getItem(SESSION_AUTH_KEY) === 'true';
    if (!isUnlocked) {
      staffGateEl.classList.add('is-locked');
      staffGateEl.setAttribute('aria-hidden', 'false');
      if (staffGateInputEl) setTimeout(() => staffGateInputEl.focus(), 80);
    }

    if (staffGateFormEl) {
      staffGateFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = (staffGateInputEl && staffGateInputEl.value.trim()) || '';
        if (code === STAFF_PASSCODE) {
          sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
          staffGateEl.classList.remove('is-locked');
          staffGateEl.setAttribute('aria-hidden', 'true');
          if (staffGateErrorEl) staffGateErrorEl.style.display = 'none';
          if (staffGateInputEl) staffGateInputEl.value = '';
          showToast('🔓 大智さん商談モードを解除しました！');
        } else {
          if (staffGateErrorEl) staffGateErrorEl.style.display = 'block';
          if (staffGateInputEl) staffGateInputEl.select();
        }
      });
    }
  }

  function applyModeUI() {
    if (isClientMode) {
      bodyEl.setAttribute('data-hearing-mode', 'client');
      document.title = '制作ヒアリングシート // 島原大智 #33';
      if (modeBadgeEl) modeBadgeEl.textContent = '📋 お客様ヒアリングフォーム';
      if (heroEyebrowEl) heroEyebrowEl.textContent = 'DAICHI SHIMAHARA #33 // CLIENT HEARING FORM';
      if (heroTitleEl) heroTitleEl.textContent = '制作ヒアリングシート（ご要望入力フォーム）';
      if (heroDescEl) {
        heroDescEl.innerHTML =
          'わかる範囲でチェック＆ご入力いただくだけで大丈夫です！（<strong>「未定・おまかせ」のままでも送信OK</strong>です✨）いただいた内容をもとに、最適な構成案とお見積もりをご提案いたします。';
      }
    } else {
      bodyEl.setAttribute('data-hearing-mode', 'staff');
    }
  }

  function getCheckedValues(name) {
    return Array.from(formEl.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);
  }

  function getCheckedRadio(name) {
    return formEl.querySelector(`input[name="${name}"]:checked`);
  }

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function syncCardSelectionStyles() {
    formEl.querySelectorAll('.h-choice-card, .h-theme-card, .h-persona-card').forEach((card) => {
      const input = card.querySelector('input[type="radio"]');
      if (input) {
        card.classList.toggle('is-selected', input.checked);
      }
    });
  }

  function syncPersonaPanels() {
    const personaRadio = getCheckedRadio('personaType');
    const activePersona = personaRadio ? personaRadio.value : 'corp';
    formEl.querySelectorAll('[data-persona-panel]').forEach((panel) => {
      const match = panel.getAttribute('data-persona-panel') === activePersona;
      panel.classList.toggle('is-hidden', !match);
    });
  }

  function collectPersonaDetails(personaKey) {
    const map = {
      corp: [
        { label: '一番見てほしい相手', value: getVal('pCorpAudience') },
        { label: '顔出し・ロゴ方針', value: getVal('pCorpPhotoPolicy') },
        { label: '信頼の証拠（数字・実績）', value: getVal('pCorpProof') },
        { label: '採用・求人掲載', value: getVal('pCorpRecruit') }
      ],
      shop: [
        { label: '場所・最寄り駅・営業時間', value: getVal('pShopAccess') },
        { label: '普段の予約・連絡方法', value: getVal('pShopBooking') },
        { label: '推しメニュー・初回体験', value: getVal('pShopMenu') }
      ],
      school: [
        { label: '対象年齢・レベル', value: getVal('pSchoolTarget') },
        { label: '場所・曜日・時間・月謝目安', value: getVal('pSchoolSchedule') },
        { label: '保護者への安心ポイント・講師経歴', value: getVal('pSchoolTrust') }
      ],
      sports: [
        { label: '活動エリア・練習曜日/時間', value: getVal('pSportsArea') },
        { label: '募集対象・今回の目的', value: getVal('pSportsRecruit') },
        { label: '体験の流れ / 卒団対象人数・要素', value: getVal('pSportsFlow') }
      ],
      personal: [
        { label: '肩書き・活動のひとこと紹介', value: getVal('pPersonalRole') },
        { label: 'メインSNS・載せたいリンク', value: getVal('pPersonalSns') },
        { label: '代表実績・経歴', value: getVal('pPersonalCareer') }
      ],
      event: [
        { label: 'イベント名・日時・会場', value: getVal('pEventDatePlace') },
        { label: '参加費・申込方法・定員', value: getVal('pEventEntry') },
        { label: '見どころ・特典・ゲスト', value: getVal('pEventHighlight') }
      ],
      other: [
        { label: '活動・サービス内容', value: getVal('pOtherDetail') }
      ]
    };
    return (map[personaKey] || []).filter((item) => item.value);
  }

  function getStep3Title(projectType) {
    if (projectType === 'video') return 'STEP 3 / 4：動画・記念ムービーの詳細';
    if (projectType === 'both') return 'STEP 3 / 4：Webサイト ＆ 動画の詳細';
    return 'STEP 3 / 4：Webサイトの詳細';
  }

  function formatNgSummary(items, notes) {
    return [...(items || []), notes].filter(Boolean).join(' / ') || '特になし';
  }

  function setModalOpen(modalEl, isOpen) {
    if (!modalEl) return;
    modalEl.classList.toggle('is-open', Boolean(isOpen));
    modalEl.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }

  function validateClientContact(name, email) {
    if (!name) {
      showError('⚠️ 「ご担当者様のお名前」を入力してください。');
      document.getElementById('hClientName')?.focus();
      return false;
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      showError('⚠️ 有効な「メールアドレス」を入力してください（例: info@example.com）。');
      document.getElementById('hClientEmail')?.focus();
      return false;
    }
    return true;
  }

  function syncProjectTypeSections() {
    const typeRadio = getCheckedRadio('projectType');
    const type = typeRadio ? typeRadio.value : 'web';
    if (secWebEl) {
      secWebEl.classList.toggle('is-hidden', type === 'video');
    }
    if (secVideoEl) {
      secVideoEl.classList.toggle('is-hidden', type === 'web');
    }
    if (webOpsFieldGroupEl) {
      webOpsFieldGroupEl.classList.toggle('is-hidden', type === 'video');
    }

    const step3Pill = document.querySelector('[data-wizard-jump="3"]');
    if (step3Pill) {
      step3Pill.textContent = type === 'video' ? '3. 動画詳細' : type === 'both' ? '3. Web＆動画' : '3. サイト詳細';
    }
    if (isClientMode && clientWizardStep === 3 && wizardStepLabelEl) {
      wizardStepLabelEl.textContent = getStep3Title(type);
    }
  }

  /* =========================================================================
   * Client-Only 4-Step Wizard (Staff Mode keeps all sections open)
   * ========================================================================= */
  const WIZARD_STEP_META = {
    1: { title: 'STEP 1 / 4：基本情報・業種', eta: '⏱ 目安：あと約3分', pct: 25, nextLabel: '次へ進む（目的・強みへ） →' },
    2: { title: 'STEP 2 / 4：目的・お悩み・強み', eta: '⏱ 目安：あと約2分', pct: 50, nextLabel: '次へ進む（制作の詳細へ） →' },
    3: { title: 'STEP 3 / 4：サイト・動画の詳細', eta: '⏱ 目安：あと約1分', pct: 75, nextLabel: '最後のステップへ（日程・予算） →' },
    4: { title: 'STEP 4 / 4：日程・ご予算・送信', eta: '🎉 あと30秒で完了！', pct: 100, nextLabel: '' }
  };

  function validateClientStep1() {
    clearError();
    return validateClientContact(getVal('hClientName'), getVal('hClientEmail'));
  }

  function renderClientWizard(scrollToTop = false) {
    if (!isClientMode) return;
    const step = Math.min(Math.max(clientWizardStep, 1), 4);
    clientWizardStep = step;
    const meta = WIZARD_STEP_META[step];

    if (secBasicEl) secBasicEl.classList.toggle('is-wizard-hidden', step !== 1);
    if (secCoreEl) secCoreEl.classList.toggle('is-wizard-hidden', step !== 2);
    if (secWebEl) secWebEl.classList.toggle('is-wizard-hidden', step !== 3);
    if (secVideoEl) secVideoEl.classList.toggle('is-wizard-hidden', step !== 3);
    if (secTermsEl) secTermsEl.classList.toggle('is-wizard-hidden', step !== 4);

    if (wizardStepLabelEl) {
      if (step === 3) {
        const typeRadio = getCheckedRadio('projectType');
        wizardStepLabelEl.textContent = getStep3Title(typeRadio ? typeRadio.value : 'web');
      } else {
        wizardStepLabelEl.textContent = meta.title;
      }
    }
    if (wizardEtaLabelEl) wizardEtaLabelEl.textContent = meta.eta;
    if (wizardFillEl) wizardFillEl.style.width = `${meta.pct}%`;

    document.querySelectorAll('[data-wizard-jump]').forEach((pill) => {
      const pNum = Number(pill.getAttribute('data-wizard-jump'));
      pill.classList.toggle('is-active', pNum === step);
      pill.classList.toggle('is-done', pNum < step);
    });

    if (btnWizardPrev) btnWizardPrev.style.display = step > 1 ? 'inline-flex' : 'none';
    if (btnWizardNext) {
      btnWizardNext.style.display = step < 4 ? 'inline-flex' : 'none';
      const span = btnWizardNext.querySelector('span');
      if (span && meta.nextLabel) span.textContent = meta.nextLabel;
    }
    if (btnClientSubmit) btnClientSubmit.style.display = step === 4 ? 'inline-flex' : 'none';
    if (clientSubmitNoteEl) {
      clientSubmitNoteEl.textContent = step === 4
        ? '※ 送信後、24時間以内に島原大智よりご連絡いたします。未定の項目があってもそのまま送信OKです！'
        : '※ わからない項目は「未定・おまかせ」のまま次へ進んで大丈夫です✨';
    }

    if (scrollToTop) {
      requestAnimationFrame(() => {
        const headerEl = document.querySelector('.hearing-header');
        const wizardBarEl = document.getElementById('clientWizardBar');
        const activeSection =
          step === 1
            ? secBasicEl
            : step === 2
              ? secCoreEl
              : step === 3
                ? (secWebEl && !secWebEl.classList.contains('is-hidden') ? secWebEl : secVideoEl)
                : secTermsEl;
        const targetEl = activeSection || formEl;
        if (targetEl) {
          const headerH = headerEl ? headerEl.getBoundingClientRect().height : 60;
          const barH = wizardBarEl ? wizardBarEl.getBoundingClientRect().height : 100;
          const topY = Math.max(0, window.scrollY + targetEl.getBoundingClientRect().top - headerH - barH - 18);
          window.scrollTo({ top: topY, behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }

  /**
   * Collects all structured hearing data into a clean object ready for AI auto-generation & CRM
   */
  function collectHearingData() {
    const projectTypeRadio = getCheckedRadio('projectType');
    const projectType = projectTypeRadio ? projectTypeRadio.value : 'web';

    const webTypeRadio = getCheckedRadio('webType');
    const webThemeRadio = getCheckedRadio('webTheme');
    const opRadio = getCheckedRadio('operationPlan');
    const operationPlan = opRadio ? opRadio.value : 'minimal';
    const operationPlanLabel = opRadio ? (opRadio.getAttribute('data-label') || operationPlan) : '基本そのまま運用';

    const personaRadio = getCheckedRadio('personaType');
    const personaType = personaRadio ? personaRadio.value : 'corp';
    const personaLabel = personaRadio ? (personaRadio.getAttribute('data-label') || personaType) : '企業・法人';
    const personaDetails = collectPersonaDetails(personaType);

    const selectedFeatures = Array.from(
      formEl.querySelectorAll('input[name="webFeatures"]:checked')
    ).map((el) => ({
      name: el.value,
      tech: el.getAttribute('data-tech') || '',
      scope: el.getAttribute('data-scope') || 'standard',
      hours: Number(el.getAttribute('data-hours') || 0)
    }));

    const strengths = [getVal('hStrength1'), getVal('hStrength2'), getVal('hStrength3')].filter(Boolean);

    const data = {
      schemaVersion: '1.1',
      createdAtJst: new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }),
      mode: isClientMode ? 'client' : 'staff',
      projectType,
      projectTypeLabel: PROJECT_TYPE_LABELS[projectType] || projectType,
      personaType,
      personaLabel,
      personaDetails,
      client: {
        org: getVal('hClientOrg') || '個人（未記入）',
        name: getVal('hClientName'),
        email: getVal('hClientEmail'),
        sns: getVal('hClientSns') || '未記入',
        industry: personaLabel,
        currentUrl: getVal('hCurrentUrl') || 'なし'
      },
      core: {
        goals: getCheckedValues('goals'),
        pains: getCheckedValues('pains'),
        target: getVal('hTarget') || '未定（要提案）',
        primaryCta: getVal('hPrimaryCta'),
        strengths
      },
      web: projectType === 'video' ? null : {
        siteType: webTypeRadio ? webTypeRadio.value : 'lp',
        siteTypeLabel: webTypeRadio ? (webTypeRadio.getAttribute('data-label') || webTypeRadio.value) : '',
        baseHours: webTypeRadio ? Number(webTypeRadio.getAttribute('data-hours') || 14) : 14,
        sections: getCheckedValues('webSections'),
        theme: webThemeRadio ? webThemeRadio.value : 'light-clean',
        themeLabel: webThemeRadio ? (webThemeRadio.getAttribute('data-label') || webThemeRadio.value) : '',
        brandColorAndLogo: getVal('hBrandColor') || '未指定',
        competitor: getVal('hCompetitor') || '特になし',
        referenceUrls: getVal('hRefUrls') || 'なし（プロ提案希望）',
        referenceLikes: getCheckedValues('refLikes'),
        ngItems: getCheckedValues('ngItems'),
        ngNotes: getVal('hNgNotes') || '',
        features: selectedFeatures,
        photoPrep: getVal('hPhotoPrep'),
        copyPrep: getVal('hCopyPrep'),
        domainControl: getVal('hDomainControl')
      },
      video: projectType === 'web' ? null : {
        videoType: getVal('hVideoType'),
        aspect: getVal('hVideoAspect'),
        duration: getVal('hVideoDuration'),
        tone: getVal('hVideoTone'),
        shoot: getVal('hVideoShoot'),
        bgm: getVal('hVideoBgm'),
        mustInclude: getVal('hVideoMust') || '特になし（要相談）',
        referenceUrls: getVal('hVideoRefUrls') || 'なし（プロ提案希望）',
        ngItems: getCheckedValues('videoNgItems'),
        ngNotes: getVal('hVideoNgNotes') || ''
      },
      terms: {
        budget: getVal('hBudget'),
        timeline: getVal('hTimeline'),
        approver: getVal('hApprover'),
        fixedDate: getVal('hFixedDate') || '特になし',
        freeNotes: getVal('hFreeNotes') || '特になし',
        operationPlan: projectType === 'video' ? null : operationPlan,
        operationPlanLabel: projectType === 'video' ? '' : operationPlanLabel,
        promises: getCheckedValues('promises')
      },
      staffPrivateMemo: isClientMode ? '' : getVal('hStaffPrivateMemo')
    };

    data.estimate = computeStaffEstimate(data);
    return data;
  }

  /**
   * Computes live deal effort, tier, reference price band, and free vs paid boundary
   */
  function computeStaffEstimate(data) {
    let totalHours = 0;
    const freeItems = [];
    const paidItems = [];

    if (data.web) {
      totalHours += data.web.baseHours || 14;
      const extraSections = Math.max(0, data.web.sections.length - 6);
      totalHours += extraSections * 2;

      freeItems.push('スマホ完全対応・基本SEO・SSL暗号化・高速公開（Vercel）');
      freeItems.push('デザイン・文言の微調整（2回まで無償）');

      data.web.features.forEach((f) => {
        totalHours += f.hours;
        const techSuffix = f.tech ? ` [${f.tech}]` : '';
        if (f.scope === 'pro') {
          paidItems.push(`${f.name}${techSuffix}`);
        } else if (f.scope === 'standard') {
          paidItems.push(`${f.name}${techSuffix}（※スタンダード〜）`);
        }
      });

      if (data.web.photoPrep.includes('現地撮影')) {
        totalHours += 8;
        paidItems.push('現地写真撮影（交通費・撮影費別途）');
      }
      if (data.web.copyPrep.includes('制作側で作成')) {
        totalHours += 4;
      }
    }

    if (data.video) {
      const vtSel = document.getElementById('hVideoType');
      const vaSel = document.getElementById('hVideoAspect');
      const vsSel = document.getElementById('hVideoShoot');
      const vtHours = vtSel && vtSel.selectedOptions[0] ? Number(vtSel.selectedOptions[0].getAttribute('data-hours') || 14) : 14;
      const vaHours = vaSel && vaSel.selectedOptions[0] ? Number(vaSel.selectedOptions[0].getAttribute('data-hours') || 0) : 0;
      const vsHours = vsSel && vsSel.selectedOptions[0] ? Number(vsSel.selectedOptions[0].getAttribute('data-hours') || 0) : 0;
      totalHours += vtHours + vaHours + vsHours;

      if (!data.web) {
        freeItems.push('構成提案・著作権フリーBGM選定・微調整2回まで');
      }
      if (vaHours > 0) paidItems.push('横長＋縦長の2フォーマット書き出し');
      if (vsHours > 0) paidItems.push('現地動画撮影（撮影費・交通費別途）');
    }

    if (data.terms.timeline.includes('お急ぎ')) {
      paidItems.push('特急スケジュール対応（＋20〜30%目安）');
    }
    if (data.terms.operationPlan === 'support') {
      paidItems.push('公開後の月額保守・更新おまかせプラン（例: 月¥5,000〜¥15,000）');
    }
    if (data.web && data.web.domainControl && data.web.domainControl.includes('わからない')) {
      paidItems.push('⚠️ ドメイン・サーバー権限調査／移管サポート（着工前確認必須）');
    }

    const hasProFeature = Boolean(data.web && data.web.features.some((f) => f.scope === 'pro'));
    // Base Standard (Stage 2) benchmark in 万円
    let planName = 'ライト（LP / 1ページ完結）';
    let stdMin = 12;
    let stdMax = 18;
    let weeksText = '2〜3週間';

    if (data.projectType === 'both') {
      planName = hasProFeature ? 'フルカスタム（Web＋CRM/管理＋動画）' : 'Web＋動画 トータル制作セット';
      stdMin = hasProFeature ? 42 : 28;
      stdMax = hasProFeature ? 65 : 45;
      weeksText = '1.5〜2ヶ月';
    } else if (data.projectType === 'video') {
      planName = totalHours >= 24 ? '本格PV・撮影付きムービー' : 'スタンダード動画・記念ムービー';
      stdMin = totalHours >= 24 ? 14 : 8;
      stdMax = totalHours >= 24 ? 26 : 16;
      weeksText = totalHours >= 24 ? '3〜4週間' : '2〜3週間';
    } else if (hasProFeature || totalHours >= 36) {
      planName = 'フルカスタム（管理画面・DB/CRM付き）';
      stdMin = 35;
      stdMax = 55;
      weeksText = '1〜1.5ヶ月';
    } else if (data.web && (data.web.siteType !== 'lp' || totalHours >= 22)) {
      planName = 'スタンダードHP（複数P・メール通知・解析）';
      stdMin = 20;
      stdMax = 32;
      weeksText = '3〜5週間';
    }

    const stageCfg = STAGE_CONFIG[activePriceStage] || STAGE_CONFIG.monitor;
    const priceMin = Math.max(5, Math.round(stdMin * stageCfg.mult));
    const priceMax = Math.max(priceMin + 3, Math.round(stdMax * stageCfg.mult));
    const hoursMax = Math.round(totalHours * 1.3);
    const hourlyMin = Math.round((priceMin * 10000) / Math.max(hoursMax, 1) / 500) * 500;
    const hourlyMax = Math.round((priceMax * 10000) / Math.max(totalHours, 1) / 500) * 500;

    // 2-Pattern Quote Comparison: Plan A (Minimum lean start) vs Plan B (Recommended full match)
    const planAMin = Math.max(4, Math.round(priceMin * 0.65));
    const planAMax = Math.max(planAMin + 2, Math.round(priceMin * 0.9));
    let planADesc = '1ページ最小構成＋スマホ対応＋メール通知でまず素早く公開';
    let planBDesc = '選択中のご要望＋独自ドメイン・分析・強みを最大限に活かす本命構成';

    if (data.projectType === 'video') {
      planADesc = '支給素材のみでシンプル編集（1フォーマット・微調整2回まで）';
      planBDesc = '演出・テロップ強化＋SNS用カットや撮影/複数比率まで対応';
    } else if (data.projectType === 'both') {
      planADesc = '1ページLP＋ショートPR動画のコンパクト同時スタート案';
      planBDesc = '本格Webサイト＋PR動画＋顧客管理/解析まで一気通貫の本命案';
    } else if (hasProFeature) {
      planADesc = 'まずは見た目＋問い合わせメール通知のみ（管理画面/DBは後日追加）';
      planBDesc = '自社更新管理画面・顧客DB＆CSV・解析まで揃えた維持費¥0プロ構成';
    }

    const planA = { priceText: `¥${planAMin}万〜¥${planAMax}万`, desc: planADesc };
    const planB = { priceText: `¥${priceMin}万〜¥${priceMax}万`, desc: planBDesc };

    if (paidItems.length === 0) {
      paidItems.push('追加ページ作成・大幅な構成変更・3回目以降の修正');
    }

    let salesTip = 'ヒアリング後24時間以内に「デモ画面＋提案理由書」を見せると成約率が跳ね上がります！';
    if (data.web && data.web.domainControl && data.web.domainControl.includes('わからない')) {
      salesTip = '⚠️ 地雷注意！前業者管理のドメイン移管は1〜3週間かかることがあります。着工前に「ドメイン管理会社・契約者名義」の確認を最優先で依頼しましょう！';
    } else if (data.terms.operationPlan === 'support') {
      salesTip = '🔥 継続保守のチャンス！「制作後の写真差し替え・文言修正・アクセス報告を月¥5,000〜¥15,000でおまかせいただけます」と月額プランも合わせて提案しましょう！';
    } else if (hasProFeature) {
      salesTip = '「制作会社だと保守費が月2〜3万円かかるDB・更新機能を、Vercel＋Firebase無料枠で維持費ほぼ¥0で組めます」と伝えると強い武器になります！';
    } else if (data.personaType === 'school') {
      salesTip = 'スクール案件の決裁者は保護者様！トップに「先生の安心感・場所と曜日・体験無料ボタン」を置く構成を提案すると即決されやすいです。';
    } else if (data.personaType === 'event') {
      salesTip = 'イベント・大会は期限が決まっているので即決率◎！来年も同じ大会があれば継続リピート提案まで見据えましょう。';
    } else if (data.personaType === 'corp' && getVal('pCorpAudience').includes('求職者')) {
      salesTip = '採用特化LPは求人媒体（毎月数十万円）より圧倒的にコスパが良いため、社員の雰囲気動画セットで20〜40万円帯が通りやすいです！';
    } else if (data.projectType === 'video') {
      salesTip = 'ネット公開予定なら「市販曲は著作権で消音されるため、雰囲気に合うフリー音源で安全に仕上げます」と先に伝えるとプロ信頼度UP！';
    } else if (data.terms.approver.includes('代表') || data.terms.approver.includes('複数')) {
      salesTip = '決裁者が複数いる案件なので、デモ画面と一緒に「なぜこの構成・色にしたかの提案理由書」を渡すと社内稟議が一発で通りやすくなります！';
    }

    return {
      planName,
      priceStage: activePriceStage,
      priceStageLabel: stageCfg.label,
      stageNote: stageCfg.note,
      standardPriceText: `¥${stdMin}万 〜 ¥${stdMax}万`,
      priceRangeText: `¥${priceMin}万 〜 ¥${priceMax}万`,
      planA,
      planB,
      estimatedHoursMin: totalHours,
      estimatedHoursMax: hoursMax,
      hourlyText: `約 ¥${hourlyMin.toLocaleString()}〜¥${hourlyMax.toLocaleString()}/h`,
      weeksText,
      freeItems,
      paidItems,
      salesTip
    };
  }

  function renderCockpit(data) {
    if (isClientMode) return;
    const est = data.estimate;
    if (cockpitPlanEl) cockpitPlanEl.textContent = est.planName;
    if (cockpitEffortEl) {
      cockpitEffortEl.textContent = `約 ${est.estimatedHoursMin}〜${est.estimatedHoursMax}時間 / ${est.weeksText}`;
    }
    if (cockpitPriceLabelEl) cockpitPriceLabelEl.textContent = est.priceStageLabel;
    if (cockpitPriceEl) cockpitPriceEl.textContent = est.priceRangeText;
    if (cockpitAnchorEl) {
      if (est.priceStage === 'monitor') {
        cockpitAnchorEl.style.display = 'block';
        cockpitAnchorEl.textContent = `通常プロ価格目安：${est.standardPriceText}`;
      } else {
        cockpitAnchorEl.style.display = 'none';
      }
    }
    if (cockpitPriceHintEl) {
      cockpitPriceHintEl.textContent = `※想定時給 ${est.hourlyText}（${est.stageNote}）`;
    }
    if (cockpitMonitorBoxEl && cockpitMonitorTextEl) {
      if (est.priceStage === 'monitor') {
        cockpitMonitorBoxEl.style.display = 'block';
        cockpitMonitorTextEl.textContent =
          `「本来この構成は通常 ${est.standardPriceText} ですが、①制作実績として掲載OK・②公開後の感想を1件いただける条件で、先着3社限定のモニター価格 ${est.priceRangeText} でお受けできます！」`;
      } else {
        cockpitMonitorBoxEl.style.display = 'none';
      }
    }
    if (cockpitPlanAPriceEl) cockpitPlanAPriceEl.textContent = est.planA.priceText;
    if (cockpitPlanADescEl) cockpitPlanADescEl.textContent = est.planA.desc;
    if (cockpitPlanBPriceEl) cockpitPlanBPriceEl.textContent = est.planB.priceText;
    if (cockpitPlanBDescEl) cockpitPlanBDescEl.textContent = est.planB.desc;
    if (cockpitFreeListEl) {
      cockpitFreeListEl.innerHTML = est.freeItems.map((i) => `<li>${escapeHtml(i)}</li>`).join('');
    }
    if (cockpitPaidListEl) {
      cockpitPaidListEl.innerHTML = est.paidItems.map((i) => `<li>${escapeHtml(i)}</li>`).join('');
    }
    if (cockpitSalesTipEl) cockpitSalesTipEl.textContent = est.salesTip;
  }

  /**
   * Builds a clean, Antigravity-ready Markdown + JSON prompt for automatic HP generation (Step ②)
   */
  function buildAiBriefMarkdown(data) {
    const lines = [
      '以下のクライアントヒアリングシートをもとに、以下3点をまとめて作成してください：',
      '1. 業種・目的に合った「似た案件パターンの整理」',
      '2. 「なぜこの構成・配色・機能・導線にしたか」のクライアント向け提案理由書（営業トーク付き）',
      '3. そのままブラウザで見せられる高品質な試作HP（デモサイト）',
      '',
      '========================================',
      `# クライアント制作ヒアリング仕様書（${data.projectTypeLabel}）`,
      `- 作成日時: ${data.createdAtJst}`,
      `- クライアント: ${data.client.org} / ${data.client.name || '未記入'} 様`,
      `- 業種・活動タイプ: ${data.personaLabel}`,
      `- 現在のHP/SNS: ${data.client.currentUrl}`,
      ''
    ];

    if (data.personaDetails && data.personaDetails.length > 0) {
      lines.push(`## 業種専用ヒアリング詳細（${data.personaLabel}）`);
      data.personaDetails.forEach((d) => {
        lines.push(`- ${d.label}: ${d.value}`);
      });
      lines.push('');
    }

    lines.push(
      '## ビジネスの核（設計根拠）',
      `- ゴール: ${data.core.goals.length ? data.core.goals.join(' / ') : '未選択'}`,
      `- 現在の課題: ${data.core.pains.length ? data.core.pains.join(' / ') : '未選択'}`,
      `- ターゲット: ${data.core.target}`,
      `- 一番取ってほしい行動（主CTA）: ${data.core.primaryCta}`,
      `- 3つの強み: ${data.core.strengths.length ? data.core.strengths.join(' ｜ ') : 'ヒアリングから言語化提案'}`,
      ''
    );

    if (data.web) {
      lines.push(
        '## Webサイト・LP 要件',
        `- サイト種別: ${data.web.siteTypeLabel}`,
        `- 必要セクション: ${data.web.sections.join(' / ')}`,
        `- デザイン方向性: ${data.web.themeLabel}`,
        `- 希望カラー・ロゴ: ${data.web.brandColorAndLogo}`,
        `- 意識しているライバル・競合: ${data.web.competitor}`,
        `- 参考サイト・SNS: ${data.web.referenceUrls}`,
        `- 参考サイトの好きなポイント: ${data.web.referenceLikes.length ? data.web.referenceLikes.join(' / ') : '未選択'}`,
        `- 絶対に避けたいこと（NG事項）: ${formatNgSummary(data.web.ngItems, data.web.ngNotes)}`,
        `- 必要機能（バックエンド含む）: ${data.web.features.map((f) => f.name).join(' / ')}`,
        `- 写真素材: ${data.web.photoPrep}`,
        `- 文章作成: ${data.web.copyPrep}`,
        `- ドメイン・サーバー管理状況: ${data.web.domainControl}`,
        ''
      );
    }

    if (data.video) {
      lines.push(
        '## 動画・記念ムービー 要件',
        `- 動画種別: ${data.video.videoType}`,
        `- 画面比率・用途: ${data.video.aspect}`,
        `- 長さ（尺）: ${data.video.duration}`,
        `- テイスト: ${data.video.tone}`,
        `- 撮影・素材: ${data.video.shoot}`,
        `- 公開先＆BGM: ${data.video.bgm}`,
        `- 必須要素: ${data.video.mustInclude}`,
        `- 参考動画・イメージ: ${data.video.referenceUrls}`,
        `- 動画のNG事項: ${formatNgSummary(data.video.ngItems, data.video.ngNotes)}`,
        ''
      );
    }

    lines.push(
      '## スケジュール・ご予算・決裁体制',
      `- ご予算帯: ${data.terms.budget}`,
      `- 希望納期: ${data.terms.timeline}（固定日: ${data.terms.fixedDate}）`,
      `- 最終確認・決裁者: ${data.terms.approver}`,
      ...(data.terms.operationPlanLabel ? [`- 公開後の運用イメージ: ${data.terms.operationPlanLabel}`] : []),
      `- その他ご要望: ${data.terms.freeNotes}`
    );

    if (data.staffPrivateMemo) {
      lines.push('', '## 大智さん商談メモ（非公開・提案の決め手）', data.staffPrivateMemo);
    }

    lines.push(
      '',
      '## 参考試算（自動算出・2パターン見積り案）',
      `- 推奨プラン帯: ${data.estimate.planName}（ステージ: ${data.estimate.priceStageLabel} / 約${data.estimate.estimatedHoursMin}〜${data.estimate.estimatedHoursMax}h）`,
      `- 【A案：シンプル最小】${data.estimate.planA.priceText}（${data.estimate.planA.desc}）`,
      `- 【B案 ★おすすめ本命】${data.estimate.planB.priceText}（${data.estimate.planB.desc}）`,
      '',
      '```json',
      JSON.stringify(data, null, 2),
      '```'
    );

    return lines.join('\n');
  }

  /**
   * Builds compact payload for /api/contact (fits comfortably within 20KB & 3000/5000 char caps)
   */
  function buildCloudSubmitPayload(data, isStaffRecord) {
    const itemsLines = [
      `【制作ジャンル】${data.projectTypeLabel}`,
      `【業種】${data.client.industry}`,
      `【ゴール】${data.core.goals.join(' / ') || '未選択'}`,
      `【主CTA】${data.core.primaryCta}`,
      `【ターゲット】${data.core.target}`
    ];

    if (data.web) {
      itemsLines.push(
        `【Web種別】${data.web.siteTypeLabel}`,
        `【デザイン】${data.web.themeLabel}`,
        `【構成】${data.web.sections.join('・')}`,
        `【機能】${data.web.features.map((f) => f.name).join(' / ')}`
      );
    }

    if (data.video) {
      itemsLines.push(
        `【動画種別】${data.video.videoType}（${data.video.aspect} / ${data.video.duration}）`,
        `【動画テイスト】${data.video.tone} / ${data.video.shoot}`
      );
    }

    itemsLines.push(
      `【ご予算帯】${data.terms.budget}`,
      `【納期】${data.terms.timeline}（固定日: ${data.terms.fixedDate}）`,
      `【決裁者】${data.terms.approver}`
    );

    const msgLines = [
      `■ 現在の課題: ${data.core.pains.join(' / ') || '未記入'}`,
      `■ 3つの強み: ${data.core.strengths.join(' ｜ ') || '未記入'}`,
      `■ 現在のHP/SNS: ${data.client.currentUrl}`
    ];

    if (data.personaDetails && data.personaDetails.length > 0) {
      msgLines.push(
        `■ 業種専用詳細（${data.personaLabel}）:\n` +
        data.personaDetails.map((d) => `  ・${d.label}: ${d.value}`).join('\n')
      );
    }

    if (data.web) {
      msgLines.push(
        `■ カラー・ロゴ: ${data.web.brandColorAndLogo}`,
        `■ 競合・ライバル: ${data.web.competitor}`,
        `■ 参考サイト: ${data.web.referenceUrls}（好き: ${data.web.referenceLikes.join('・') || '未選択'}）`,
        `■ NG事項: ${formatNgSummary(data.web.ngItems, data.web.ngNotes)}`,
        `■ 素材/文章: ${data.web.photoPrep} / ${data.web.copyPrep}`,
        `■ ドメイン管理: ${data.web.domainControl}`
      );
    }
    if (data.video) {
      msgLines.push(
        `■ BGM/公開: ${data.video.bgm}`,
        `■ 動画必須要素: ${data.video.mustInclude}`,
        `■ 参考動画: ${data.video.referenceUrls}`,
        `■ 動画NG事項: ${formatNgSummary(data.video.ngItems, data.video.ngNotes)}`
      );
    }
    if (data.terms.operationPlanLabel) {
      msgLines.push(`■ 公開後の運用: ${data.terms.operationPlanLabel}`);
    }
    msgLines.push(`■ その他ご要望: ${data.terms.freeNotes}`);
    if (isStaffRecord && data.staffPrivateMemo) {
      msgLines.push(`■ 商談メモ（非公開）: ${data.staffPrivateMemo}`);
      msgLines.push(`■ 試算目安: ${data.estimate.planName}（${data.estimate.priceRangeText}）`);
    }

    const emailValue = data.client.email || (isStaffRecord ? 'staff-hearing-memo@example.com' : '');

    return {
      category: `ヒアリングシート // ${data.projectTypeLabel}`,
      name: data.client.name || (isStaffRecord ? `${data.client.org}（商談メモ）` : ''),
      org: data.client.org,
      email: emailValue,
      sns: data.client.sns,
      itemsText: itemsLines.join('\n').slice(0, 2900),
      message: msgLines.join('\n').slice(0, 4800),
      hpWebsite: getVal('hHpWebsite'),
      elapsedMs: Date.now() - formLoadedAt
    };
  }

  function showError(msg) {
    if (!errorBoxEl) {
      showToast(msg, true);
      return;
    }
    errorBoxEl.textContent = msg;
    errorBoxEl.style.display = 'block';
    errorBoxEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function clearError() {
    if (errorBoxEl) {
      errorBoxEl.textContent = '';
      errorBoxEl.style.display = 'none';
    }
  }

  function buildClientReceiptText(data) {
    const lines = [
      '【制作ヒアリングシート 送信控え】',
      `送信日時：${data.createdAtJst}`,
      `制作ジャンル：${data.projectTypeLabel}`,
      `業種タイプ：${data.personaLabel}`,
      `貴社・チーム名：${data.client.org}`,
      `ご担当者様：${data.client.name} 様`,
      `メールアドレス：${data.client.email}`,
      `連絡先/SNS：${data.client.sns}`,
      `ゴール：${data.core.goals.join(' / ') || '未選択'}`,
      `強み：${data.core.strengths.join(' ｜ ') || '未記入'}`
    ];
    if (data.web) {
      lines.push(
        `Web種別：${data.web.siteTypeLabel}`,
        `デザイン方向性：${data.web.themeLabel}`,
        `ドメイン管理：${data.web.domainControl}`
      );
    }
    if (data.video) {
      lines.push(`動画種別：${data.video.videoType}（${data.video.aspect} / ${data.video.duration}）`);
    }
    lines.push(
      `ご予算帯：${data.terms.budget}`,
      `ご希望納期：${data.terms.timeline}（固定日: ${data.terms.fixedDate}）`,
      `その他ご要望：${data.terms.freeNotes}`
    );
    return lines.join('\n');
  }

  function openConfirmModal(data) {
    if (!confirmModalEl || !confirmListEl) return;
    const rows = [
      { label: '制作ジャンル / 業種', value: `${data.projectTypeLabel}（${data.personaLabel}）` },
      { label: 'お名前 / 貴社・チーム名', value: `${data.client.name} 様 / ${data.client.org}` },
      { label: 'ご連絡先', value: `${data.client.email}（SNS・電話: ${data.client.sns}）` },
      { label: '一番のゴール / 主な行動', value: `${data.core.goals.join('・') || '未選択'}\n→ ${data.core.primaryCta}` }
    ];
    if (data.web) {
      rows.push({
        label: 'Webサイト要件',
        value: `${data.web.siteTypeLabel}\nデザイン：${data.web.themeLabel}\nドメイン管理：${data.web.domainControl}`
      });
    }
    if (data.video) {
      rows.push({
        label: '動画要件',
        value: `${data.video.videoType}（${data.video.aspect} / ${data.video.duration}）\nテイスト：${data.video.tone}`
      });
    }
    rows.push({
      label: 'ご予算帯 / 納期',
      value: `${data.terms.budget} ／ ${data.terms.timeline}（固定日: ${data.terms.fixedDate}）`
    });
    if (data.terms.freeNotes && data.terms.freeNotes !== '特になし') {
      rows.push({ label: 'その他ご要望', value: data.terms.freeNotes });
    }

    confirmListEl.innerHTML = rows
      .map((r) => `<div class="h-confirm-row"><dt>${escapeHtml(r.label)}</dt><dd>${escapeHtml(r.value)}</dd></div>`)
      .join('');

    setModalOpen(confirmModalEl, true);
  }

  function closeConfirmModal() {
    setModalOpen(confirmModalEl, false);
  }

  function showClientThanksScreen() {
    if (clientWizardBarEl) clientWizardBarEl.style.display = 'none';
    if (formEl) formEl.style.display = 'none';
    if (clientThanksScreenEl) {
      clientThanksScreenEl.style.display = 'block';
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function resetFromClientThanksScreen() {
    if (formEl) {
      formEl.reset();
      formEl.style.display = '';
    }
    if (clientWizardBarEl) clientWizardBarEl.style.display = '';
    if (clientThanksScreenEl) clientThanksScreenEl.style.display = 'none';
    clientWizardStep = 1;
    clearError();
    refreshAll();
    renderClientWizard(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openCompleteModal(title, desc, showReceiptBtn = false) {
    if (!completeModalEl) return;
    if (modalTitleEl) modalTitleEl.textContent = title;
    if (modalDescEl) modalDescEl.textContent = desc;
    if (btnCopyReceiptEl) btnCopyReceiptEl.style.display = showReceiptBtn ? 'inline-flex' : 'none';
    setModalOpen(completeModalEl, true);
  }

  function closeCompleteModal() {
    setModalOpen(completeModalEl, false);
  }

  async function submitToCloud(isStaffRecord, triggerBtn) {
    clearError();
    const data = collectHearingData();

    if (!isStaffRecord) {
      if (!validateClientContact(data.client.name, data.client.email)) return;
    } else if (!data.client.name && data.client.org === '個人（未記入）') {
      showError('⚠️ データベースに保存するため「貴社名/チーム名」または「ご担当者様のお名前」を入力してください。');
      document.getElementById('hClientOrg')?.focus();
      return;
    }

    const payload = buildCloudSubmitPayload(data, isStaffRecord);
    const origHtml = triggerBtn ? triggerBtn.innerHTML : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.innerHTML = isStaffRecord
        ? '<span>⏳ 保存・送信中...</span>'
        : '<span>⏳ 送信中...</span>';
    }

    try {
      const res = await fetch(CONTACT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok || !resData.ok) {
        throw new Error((resData && resData.error) || `HTTP ${res.status}`);
      }

      if (isStaffRecord) {
        lastSubmittedReceiptText = '';
        openCompleteModal(
          '商談ヒアリング記録をDB＆メールへ保存しました！',
          'Cloud Firestore（管理画面の「📥 お問い合わせ管理」）と Gmail への控え送信が完了しました。続けて「🤖 AI自動HP生成用にコピー」からデモページ作成も進められます！',
          false
        );
      } else {
        closeConfirmModal();
        lastSubmittedReceiptText = buildClientReceiptText(data);
        showClientThanksScreen();
      }
    } catch (err) {
      showError(`⚠️ 送信に失敗しました：${err && err.message ? err.message : '通信エラー'}（少し時間をおいて再度お試しください）`);
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.innerHTML = origHtml;
      }
    }
  }

  /* =========================================================================
   * LocalStorage Auto-Draft (Staff Mode Only)
   * ========================================================================= */
  function saveStaffDraft() {
    if (isClientMode) return;
    const state = {
      priceStage: activePriceStage,
      inputs: {},
      radios: {},
      checkboxes: {}
    };
    formEl.querySelectorAll('input[type="text"], input[type="email"], select, textarea').forEach((el) => {
      if (el.id && el.id !== 'hHpWebsite') state.inputs[el.id] = el.value;
    });
    ['projectType', 'personaType', 'webType', 'webTheme', 'operationPlan'].forEach((name) => {
      const checked = getCheckedRadio(name);
      if (checked) state.radios[name] = checked.value;
    });
    ['goals', 'pains', 'webSections', 'webFeatures', 'refLikes', 'ngItems', 'videoNgItems', 'promises'].forEach((name) => {
      state.checkboxes[name] = getCheckedValues(name);
    });
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function restoreStaffDraft() {
    if (isClientMode) return;
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (state.priceStage && ['monitor', 'standard', 'growth'].includes(state.priceStage)) {
        activePriceStage = state.priceStage;
        document.querySelectorAll('[data-price-stage]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-price-stage') === activePriceStage);
        });
      }
      if (state.inputs) {
        Object.entries(state.inputs).forEach(([id, val]) => {
          const el = document.getElementById(id);
          if (el && typeof val === 'string') el.value = val;
        });
      }
      if (state.radios) {
        Object.entries(state.radios).forEach(([name, val]) => {
          const radio = formEl.querySelector(`input[name="${name}"][value="${CSS.escape(val)}"]`);
          if (radio) radio.checked = true;
        });
      }
      if (state.checkboxes) {
        Object.entries(state.checkboxes).forEach(([name, vals]) => {
          if (!Array.isArray(vals)) return;
          formEl.querySelectorAll(`input[name="${name}"]:not(:disabled)`).forEach((cb) => {
            cb.checked = vals.includes(cb.value);
          });
        });
      }
    } catch (_) {}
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

  function refreshAll() {
    syncCardSelectionStyles();
    syncPersonaPanels();
    syncProjectTypeSections();
    const data = collectHearingData();
    renderCockpit(data);
    saveStaffDraft();
  }

  function initEvents() {
    formEl.addEventListener('change', refreshAll);
    formEl.addEventListener('input', refreshAll);

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      if (isClientMode) {
        if (!validateClientStep1()) {
          clientWizardStep = 1;
          renderClientWizard(true);
          return;
        }
        openConfirmModal(collectHearingData());
      }
    });

    if (btnConfirmSubmit) {
      btnConfirmSubmit.addEventListener('click', () => {
        submitToCloud(false, btnConfirmSubmit);
      });
    }
    ['btnConfirmBack', 'hearingConfirmClose', 'hearingConfirmBackdrop'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', closeConfirmModal);
    });
    [btnCopyReceiptEl, btnThanksCopyReceiptEl].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', async () => {
        if (!lastSubmittedReceiptText) return;
        const ok = await copyToClipboard(lastSubmittedReceiptText);
        if (ok) showToast('📋 送信内容の控えをコピーしました！メモやLINEに貼って保管できます✨');
      });
    });
    if (btnThanksNewSubmissionEl) {
      btnThanksNewSubmissionEl.addEventListener('click', resetFromClientThanksScreen);
    }

    // Copy AI Brief buttons (top, bottom, cockpit)
    ['btnCopyAiBriefTop', 'btnCopyAiBriefBottom', 'btnCopyAiBriefSide'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', async () => {
        const data = collectHearingData();
        const md = buildAiBriefMarkdown(data);
        const ok = await copyToClipboard(md);
        if (ok) {
          showToast('🤖 Antigravity自動HP生成用データをコピーしました！チャットに貼り付けてください✨');
        } else {
          showToast('コピーに失敗しました', true);
        }
      });
    });

    // Copy Clean Client URL (default hearing.html = client mode!)
    ['btnCopyClientUrl', 'btnCopyClientUrlSide'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', async () => {
        const clientUrl = `${PRODUCTION_BASE_URL}/hearing.html`;
        const ok = await copyToClipboard(clientUrl);
        if (ok) {
          showToast('📩 お客様入力用URL（hearing.html）をコピーしました！そのままLINEやDMで送れます✨');
        } else {
          showToast('URLのコピーに失敗しました', true);
        }
      });
    });

    // Download JSON spec file
    const btnDownloadJson = document.getElementById('btnDownloadJson');
    if (btnDownloadJson) {
      btnDownloadJson.addEventListener('click', () => {
        const data = collectHearingData();
        const safeName = (data.client.org !== '個人（未記入）' ? data.client.org : data.client.name || 'client')
          .replace(/[\\/:*?"<>|\s]+/g, '_')
          .slice(0, 30);
        const now = new Date();
        const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hearing-${safeName}-${ymd}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('💾 自動HP生成用JSONファイルを保存しました！');
      });
    }

    // Save staff record to Cloud DB + Email
    const btnSaveToCloudDb = document.getElementById('btnSaveToCloudDb');
    if (btnSaveToCloudDb) {
      btnSaveToCloudDb.addEventListener('click', () => {
        submitToCloud(true, btnSaveToCloudDb);
      });
    }

    // Print / PDF
    const btnPrint = document.getElementById('btnPrintHearing');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => window.print());
    }

    // 3-Stage Pricing Switcher buttons
    document.querySelectorAll('[data-price-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-price-stage');
        if (!next) return;
        activePriceStage = next;
        document.querySelectorAll('[data-price-stage]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        refreshAll();
      });
    });

    // Toggle Cockpit (Zoom Screen Share Privacy Mode)
    const btnToggleCockpit = document.getElementById('btnToggleCockpit');
    if (btnToggleCockpit && layoutEl) {
      btnToggleCockpit.addEventListener('click', () => {
        const hidden = layoutEl.classList.toggle('is-cockpit-hidden');
        const span = btnToggleCockpit.querySelector('span');
        if (span) {
          span.textContent = hidden ? '👁 営業ガイドを表示' : '👁 営業ガイドを隠す';
        }
        showToast(hidden ? '営業ガイドを非表示にしました（Zoom画面共有OK👌）' : '営業ガイドを再表示しました');
      });
    }

    // Reset form
    const btnReset = document.getElementById('btnResetHearing');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (!window.confirm('入力中のヒアリング内容をすべてリセットしますか？')) return;
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        formEl.reset();
        refreshAll();
        showToast('入力内容をリセットしました');
      });
    }

    // Client 4-Step Wizard Navigation
    if (isClientMode) {
      if (btnWizardNext) {
        btnWizardNext.addEventListener('click', () => {
          if (clientWizardStep === 1 && !validateClientStep1()) return;
          clearError();
          clientWizardStep = Math.min(4, clientWizardStep + 1);
          renderClientWizard(true);
        });
      }
      if (btnWizardPrev) {
        btnWizardPrev.addEventListener('click', () => {
          clearError();
          clientWizardStep = Math.max(1, clientWizardStep - 1);
          renderClientWizard(true);
        });
      }
      document.querySelectorAll('[data-wizard-jump]').forEach((pill) => {
        pill.addEventListener('click', () => {
          const target = Number(pill.getAttribute('data-wizard-jump'));
          if (!target || target === clientWizardStep) return;
          if (target > 1 && clientWizardStep === 1 && !validateClientStep1()) return;
          clearError();
          clientWizardStep = target;
          renderClientWizard(true);
        });
      });
    }

    // Modal close handlers
    ['hearingModalClose', 'hearingModalOk', 'hearingModalBackdrop'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', closeCompleteModal);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    applyModeUI();
    initStaffGate();
    restoreStaffDraft();
    initEvents();
    refreshAll();
    renderClientWizard(false);
  });
})();
