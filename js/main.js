/**
 * DAICHI SHIMAHARA #33 - Official Profile & Portfolio
 * Client Scripts (Navigation, Header, Accessibility)
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initActiveNavObserver();
  loadDynamicPhotos();
  loadDynamicTexts();
  loadDynamicNews();
  loadDynamicWorks();
  initGalleryLightbox();
  initMobileCollapsible();
  initBackToTop();
  initWnbaTabs();
  initWnbaTeamSpotlight();
  initInsightAccordions();
  initEstimateCalculator();
  initScrollProgressBar();
  initWorksMobileCtaBar();
  initDigitalBusinessCard();
  initTimeOfDayTheme();
});

/**
 * Adds shadow/styling to header on scroll
 */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * Mobile Drawer Menu toggle with keyboard & accessibility support
 */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  const toggleMenu = (forceClose = false) => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const nextState = forceClose ? false : !isExpanded;

    toggleBtn.setAttribute('aria-expanded', String(nextState));
    drawer.classList.toggle('is-open', nextState);
    document.body.style.overflow = nextState ? 'hidden' : '';
  };

  toggleBtn.addEventListener('click', () => toggleMenu());

  // Close when clicking nav links
  const links = drawer.querySelectorAll('a');
  links.forEach(link => {
    link.addEventListener('click', () => {
      toggleMenu(true);
    });
  });

  // Close on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      toggleMenu(true);
      toggleBtn.focus();
    }
  });

  // Close on resize if wider than tablet breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && toggleBtn.getAttribute('aria-expanded') === 'true') {
      toggleMenu(true);
    }
  }, { passive: true });
}

/**
 * Highlights active navigation link based on current scroll position
 */
function initActiveNavObserver() {
  const sections = document.querySelectorAll('section[id]');
  const desktopLinks = document.querySelectorAll('.nav-links a');
  const mobileLinks = document.querySelectorAll('.mobile-nav-links a');

  if (!sections.length || (!desktopLinks.length && !mobileLinks.length)) return;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        setActiveLink(desktopLinks, id);
        setActiveLink(mobileLinks, id);
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  function setActiveLink(links, targetId) {
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${targetId}` || (targetId === 'wnba' && href === 'wnba.html')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }
}

function isLocalPreviewHost() {
  const host = (window.location && window.location.hostname) || '';
  return host === 'localhost' || host === '127.0.0.1';
}

/**
 * Shared Data Loader Helper (Local API on localhost -> Static JSON -> LocalStorage fallback)
 * Skips local /api/* probes in production to avoid wasted 404 round-trips.
 */
async function fetchDataWithFallback(apiPath, jsonPath, storageKey) {
  if (isLocalPreviewHost()) {
    try {
      const res = await fetch(apiPath, { cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) return await res.json();
    } catch (e) {}
  }

  try {
    const jsonRes = await fetch(jsonPath, { cache: 'no-store' });
    if (jsonRes.ok) return await jsonRes.json();
  } catch (e) {}

  if (storageKey) {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
  }
  return null;
}

function resolveObjectPosition(pos) {
  if (pos === 'top') return 'center 15%';
  if (pos === 'center') return 'center center';
  if (pos === 'bottom') return 'center 85%';
  return '';
}

/**
 * Loads dynamic photos configuration from /api/photos, data/photos.json, or localStorage
 */
async function loadDynamicPhotos() {
  const hasSlotOrGallery = document.querySelector('[data-photo-slot]') || document.getElementById('galleryMainGrid');
  if (!hasSlotOrGallery) return;

  const photoData = await fetchDataWithFallback('/api/photos', 'data/photos.json', 'ds_portfolio_photos_data');
  if (!photoData) return;

  // 1. Update Fixed Section Photo Slots (ABOUT, STATEMENT, VISION)
  if (photoData.slots && typeof photoData.slots === 'object') {
    Object.entries(photoData.slots).forEach(([slotKey, slotInfo]) => {
      if (!slotInfo || !slotInfo.src) return;
      const imgEl = document.querySelector(`img[data-photo-slot="${slotKey}"]`);
      if (imgEl) {
        imgEl.src = slotInfo.src;
        if (slotInfo.alt) imgEl.alt = slotInfo.alt;
        const objPos = resolveObjectPosition(slotInfo.position);
        if (objPos) imgEl.style.objectPosition = objPos;
      }
    });
  }

  // 2. Update Off-Shot Gallery Photos (Top 4 + Slide-down Extra Drawer)
  if (Array.isArray(photoData.gallery) && photoData.gallery.length > 0) {
    const mainGrid = document.getElementById('galleryMainGrid');
    const extraGrid = document.getElementById('galleryExtraGrid');
    const moreWrap = document.querySelector('.gallery-more-wrap');
    const moreBtn = document.getElementById('galleryMoreToggleBtn');

    if (mainGrid) {
      const topPhotos = photoData.gallery.slice(0, 4);
      const extraPhotos = photoData.gallery.slice(4);

      const renderPhotoItem = (p, extraClass = '') => {
        const src = escapeHtml(p.src || '');
        const alt = escapeHtml(p.alt || '島原大智 オフショット写真');
        const caption = escapeHtml((p.caption || '').trim());
        const objPos = resolveObjectPosition(p.position);
        const posStyle = objPos ? ` style="object-position: ${objPos};"` : '';
        return `
          <div class="collage-photo-item${extraClass}" tabindex="0" role="img" aria-label="${alt}">
            <img src="${src}" alt="${alt}" data-caption="${caption}"${posStyle} loading="lazy" decoding="async">
          </div>
        `;
      };

      mainGrid.innerHTML = topPhotos.map((p) => renderPhotoItem(p)).join('');
      if (extraGrid) {
        extraGrid.innerHTML = extraPhotos.map((p) => renderPhotoItem(p, ' gallery-photo-extra')).join('');
      }

      if (moreWrap && moreBtn) {
        if (extraPhotos.length > 0) {
          moreWrap.style.display = 'flex';
          const textEl = moreBtn.querySelector('.more-btn-text');
          const defaultLabel = `オフショット写真をもっと見る（＋${extraPhotos.length}枚）`;
          moreBtn.setAttribute('data-default-label', defaultLabel);
          if (!moreBtn.classList.contains('is-open') && textEl) {
            textEl.textContent = defaultLabel;
          }
        } else {
          moreWrap.style.display = 'none';
        }
      }
    }
  }
}

/**
 * Loads dynamic site texts from /api/texts, data/site_texts.json, or localStorage
 */
async function loadDynamicTexts() {
  const textSlots = document.querySelectorAll('[data-text-slot]');
  const achievementsGrid = document.getElementById('profileAchievementsGrid');
  if (!textSlots.length && !achievementsGrid) return;

  const textData = await fetchDataWithFallback('/api/texts', 'data/site_texts.json', 'ds_portfolio_texts_data');
  if (!textData || typeof textData !== 'object') return;

  textSlots.forEach((el) => {
    const key = el.getAttribute('data-text-slot');
    const val = key ? textData[key] : null;
    if ((typeof val === 'string' || typeof val === 'number') && String(val).trim() !== '') {
      el.innerHTML = escapeHtml(String(val)).replace(/\n/g, '<br>');
    }
  });

  if (achievementsGrid && Array.isArray(textData.profile_achievements) && textData.profile_achievements.length > 0) {
    achievementsGrid.innerHTML = textData.profile_achievements.map((item) => {
      const icon = escapeHtml(item.icon || '🏆');
      const team = escapeHtml(item.team || '');
      const badge = escapeHtml(item.badge || '');
      const sub = escapeHtml(item.sub || '');
      const isHighlight = Boolean(item.highlight);
      return `
        <div class="achievement-item${isHighlight ? ' highlight-achievement' : ''}">
          <div class="achievement-icon-wrap" aria-hidden="true">${icon}</div>
          <div class="achievement-info">
            <div class="achievement-team">${team}</div>
            <div class="achievement-desc">
              <span class="achieve-badge${isHighlight ? ' badge-gold' : ''}">${badge}</span>
              ${sub ? `<span class="achieve-sub">${sub}</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
}

/**
 * Loads dynamic works from /api/works, data/works.json, or localStorage
 */
async function loadDynamicWorks() {
  const worksGrid = document.querySelector('.works-grid');
  if (!worksGrid) return;

  const works = await fetchDataWithFallback('/api/works', 'data/works.json', 'ds_portfolio_works_data');
  if (works && Array.isArray(works) && works.length > 0) {
    worksGrid.innerHTML = works.map((w) => {
      const cardTypeClass = w.type === 'video' ? 'work-card-video' : 'work-card-web';
      const eyebrow = escapeHtml(w.eyebrow || (w.type === 'video' ? 'MEMORIAL & PROMOTION VIDEO' : 'WEB DESIGN & FULL-STACK DEV'));
      const title = escapeHtml(w.title || '');
      const badge = escapeHtml(w.badge || '');
      const meta1 = escapeHtml(w.meta1 || '');
      const meta2 = escapeHtml(w.meta2 || '');
      const desc = escapeHtml(w.desc || '').replace(/\n/g, '<br>');
      const quote = escapeHtml(w.quote || '');
      const imgUrl = w.image ? escapeHtml(w.image) : '';
      const imgLabel = escapeHtml(w.imageLabel || (w.type === 'video' ? 'MEMORIAL FILM // PRODUCTION' : 'PC & MOBILE RESPONSIVE'));

      let visualHtml = '';
      if (imgUrl) {
        if (w.type === 'video') {
          visualHtml = `
            <div class="work-visual-frame work-visual-cinema">
              <div class="work-visual-img-wrap">
                <img src="${imgUrl}" alt="${title}" loading="lazy" decoding="async">
                <span class="work-cinema-badge">🎬 ${imgLabel}</span>
              </div>
            </div>
          `;
        } else {
          visualHtml = `
            <div class="work-visual-frame work-visual-browser">
              <div class="work-browser-bar" aria-hidden="true">
                <span class="wb-dot wb-red"></span>
                <span class="wb-dot wb-yellow"></span>
                <span class="wb-dot wb-green"></span>
                <span class="wb-url">${imgLabel}</span>
              </div>
              <div class="work-visual-img-wrap">
                <img src="${imgUrl}" alt="${title}" loading="lazy" decoding="async">
              </div>
            </div>
          `;
        }
      }

      return `
        <article class="work-card ${cardTypeClass}">
          ${visualHtml}
          <div class="work-type-eyebrow">${eyebrow}</div>
          <header class="work-header">
            <h3 class="work-title">${title}</h3>
            <span class="work-badge">${badge}</span>
          </header>
          <div class="work-meta">
            <span>${meta1}</span>
            <span>${meta2}</span>
          </div>
          <p class="work-desc">${desc}</p>
          ${quote ? `<blockquote class="work-quote">${quote}</blockquote>` : ''}
        </article>
      `;
    }).join('');
  }
}

/**
 * Loads dynamic news from API, data/news.json, or localStorage
 */
async function loadDynamicNews() {
  const newsGrid = document.querySelector('.news-grid');
  if (!newsGrid) return;

  const items = await fetchDataWithFallback('/api/news', 'data/news.json', 'ds_portfolio_news_data');
  if (items && Array.isArray(items) && items.length > 0) {
    renderNewsCards(newsGrid, items);
  }
}

function renderNewsCards(container, items) {
  // Only display up to 6 items on the front page
  const displayItems = items.slice(0, 6);
  const extraCount = Math.max(0, displayItems.length - 3);

  const cardsHtml = displayItems.map((item, idx) => {
    const cat = escapeHtml(item.category || 'INFO');
    const badgeClass = escapeHtml(item.badgeClass || 'badge-game');
    const date = escapeHtml(item.date || '');
    const rawTitle = item.title || '';
    const title = escapeHtml(rawTitle).replace(/\n/g, '<br>');
    const desc = escapeHtml(item.desc || '');
    const image = escapeHtml(item.image || 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093955/avfuiwgqjdvtjwek0hhc.jpg');
    const isoDate = date.replace(/\./g, '-');
    const extraClass = idx >= 3 ? ' news-card-extra' : '';

    const linkStart = (item.category === 'SPECIAL') ? '<a href="wnba.html" style="display:contents;color:inherit;text-decoration:none;">' : '';
    const linkEnd = (item.category === 'SPECIAL') ? '</a>' : '';

    const mobileMoreCard = idx === 3 && extraCount > 0 ? `
      <button type="button" class="news-mobile-more-card" data-news-mobile-more aria-label="過去のニュース（4枚目以降）をもっと見る">
        <span class="news-mobile-more-arrow" aria-hidden="true">&rarr;</span>
        <span class="news-mobile-more-title">過去のニュースを<br>もっと見る</span>
        <span class="news-mobile-more-count">＋${extraCount}件を表示</span>
      </button>
    ` : '';

    return `${mobileMoreCard}
      <article class="news-card${extraClass}">
        ${linkStart}
        <div class="news-card-img-wrap">
          <img src="${image}" alt="${escapeHtml(rawTitle.replace(/\n/g, ' '))}"${resolveObjectPosition(item.position) ? ` style="object-position: ${resolveObjectPosition(item.position)};"` : ''} loading="lazy" decoding="async">
          <span class="news-badge ${badgeClass}">${cat}</span>
        </div>
        <div class="news-card-body">
          <time class="news-date" datetime="${isoDate}">${date}</time>
          <h3 class="news-title">${title}</h3>
          <p class="news-desc">${desc}</p>
        </div>
        ${linkEnd}
      </article>
    `;
  }).join('');

  container.innerHTML = cardsHtml;

  const desktopMoreWrap = document.querySelector('.news-desktop-more-wrap');
  const desktopMoreBtnText = document.querySelector('#newsMoreToggleBtn .more-btn-text');
  if (desktopMoreWrap) {
    desktopMoreWrap.style.display = extraCount > 0 ? '' : 'none';
  }
  if (desktopMoreBtnText && extraCount > 0 && !container.classList.contains('show-all-news')) {
    desktopMoreBtnText.textContent = `過去のニュースをもっと見る（＋${extraCount}件）`;
  }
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

/**
 * Shared Clipboard Helper (Clipboard API with textarea fallback)
 */
async function copyTextToClipboard(text) {
  if (!text) return false;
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
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch (_) {
    return false;
  }
}

/**
 * Gallery Full-Screen Lightbox Viewer (Click / Keyboard / Touch Swipe)
 */
function initGalleryLightbox() {
  const gallerySection = document.getElementById('gallery');
  const lightbox = document.getElementById('galleryLightbox');
  if (!gallerySection || !lightbox) return;

  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxCloseBtn');
  const prevBtn = document.getElementById('lightboxPrevBtn');
  const nextBtn = document.getElementById('lightboxNextBtn');
  const imgEl = document.getElementById('lightboxImg');
  const captionEl = document.getElementById('lightboxCaption');
  const counterEl = document.getElementById('lightboxCounter');

  let currentPhotos = [];
  let currentIndex = 0;
  let touchStartX = 0;

  const collectPhotos = () => {
    return Array.from(gallerySection.querySelectorAll('.collage-photo-item img')).map((img) => ({
      src: img.currentSrc || img.src,
      alt: img.alt || '島原大智 オフショット写真',
      caption: (img.getAttribute('data-caption') || '').trim()
    }));
  };

  const renderSlide = (idx) => {
    if (!currentPhotos.length) return;
    currentIndex = (idx + currentPhotos.length) % currentPhotos.length;
    const item = currentPhotos[currentIndex];
    if (imgEl) {
      imgEl.src = item.src;
      imgEl.alt = item.alt;
    }
    if (captionEl) {
      const hasCaption = Boolean(item.caption);
      captionEl.textContent = item.caption || '';
      captionEl.style.display = hasCaption ? 'inline' : 'none';
      const barEl = captionEl.closest('.lightbox-caption-bar');
      if (barEl) barEl.classList.toggle('has-caption', hasCaption);
    }
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${currentPhotos.length}`;
  };

  const openAt = (clickedItem) => {
    const items = Array.from(gallerySection.querySelectorAll('.collage-photo-item'));
    const idx = items.indexOf(clickedItem);
    currentPhotos = collectPhotos();
    if (!currentPhotos.length) return;

    renderSlide(idx >= 0 ? idx : 0);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  // Event delegation works seamlessly with dynamically loaded Cloudinary gallery photos
  gallerySection.addEventListener('click', (e) => {
    const photoItem = e.target.closest('.collage-photo-item');
    if (photoItem) openAt(photoItem);
  });

  gallerySection.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const photoItem = e.target.closest('.collage-photo-item');
      if (photoItem) {
        e.preventDefault();
        openAt(photoItem);
      }
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (backdrop) backdrop.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    else if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });

  // Mobile swipe navigation inside lightbox
  lightbox.addEventListener('touchstart', (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      touchStartX = e.changedTouches[0].clientX;
    }
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    if (!lightbox.classList.contains('is-open') || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) {
      if (dx < 0) renderSlide(currentIndex + 1);
      else renderSlide(currentIndex - 1);
    }
  }, { passive: true });
}

/**
 * Collapsible "タップで開く（もっと見る）" Sections & Grid Expanders
 */
function initMobileCollapsible() {
  // 1. Section-level collapsible boxes (STATEMENT, PROFILE, WNBA 15 Teams)
  const moreBtns = document.querySelectorAll('.section-more-btn[data-more-target]');
  moreBtns.forEach(btn => {
    const targetId = btn.getAttribute('data-more-target');
    const targetEl = document.getElementById(targetId);
    const iconEl = btn.querySelector('.more-btn-icon');
    const textEl = btn.querySelector('.more-btn-text');
    if (!targetEl || !textEl) return;

    const defaultText = textEl.textContent.trim();

    btn.addEventListener('click', () => {
      const isCollapsed = targetEl.classList.contains('is-collapsed-box');
      if (isCollapsed) {
        targetEl.classList.remove('is-collapsed-box');
        btn.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        if (iconEl) iconEl.textContent = '－';
        textEl.textContent = '閉じる（折りたたむ）';
      } else {
        targetEl.classList.add('is-collapsed-box');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        if (iconEl) iconEl.textContent = '＋';
        textEl.textContent = defaultText;
      }
    });
  });

  // 2. NEWS "過去のニュースをもっと見る（＋3件）"（PCは下部ボタン／スマホは横スワイプ右端の矢印カード）
  const newsMoreBtn = document.getElementById('newsMoreToggleBtn');
  const newsGrid = document.querySelector('.news-grid');
  if (newsGrid) {
    const iconEl = newsMoreBtn ? newsMoreBtn.querySelector('.more-btn-icon') : null;
    const textEl = newsMoreBtn ? newsMoreBtn.querySelector('.more-btn-text') : null;
    const defaultText = textEl ? textEl.textContent.trim() : '過去のニュースをもっと見る（＋3件）';

    const syncNewsMoreState = (isExpanded) => {
      newsGrid.classList.toggle('show-all-news', isExpanded);
      if (newsMoreBtn) {
        newsMoreBtn.classList.toggle('is-open', isExpanded);
        newsMoreBtn.setAttribute('aria-expanded', String(isExpanded));
      }
      if (iconEl) iconEl.textContent = isExpanded ? '－' : '＋';
      if (textEl) textEl.textContent = isExpanded ? '過去のニュースを折りたたむ' : defaultText;
    };

    if (newsMoreBtn) {
      newsMoreBtn.addEventListener('click', () => {
        syncNewsMoreState(!newsGrid.classList.contains('show-all-news'));
      });
    }

    // スマホ横スワイプ右端の「→ もっと見る」カード押下時：4枚目以降を展開し4枚目へスムーズスライド
    newsGrid.addEventListener('click', (e) => {
      const mobileMoreBtn = e.target.closest('[data-news-mobile-more]');
      if (!mobileMoreBtn) return;
      syncNewsMoreState(true);
      requestAnimationFrame(() => {
        const firstExtra = newsGrid.querySelector('.news-card-extra');
        if (firstExtra) {
          firstExtra.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    });
  }

  // 3. GALLERY "オフショット写真をもっと見る（＋4枚）" (Smooth slide-down drawer)
  const galleryMoreBtn = document.getElementById('galleryMoreToggleBtn');
  const galleryDrawer = document.getElementById('galleryExtraDrawer');
  if (galleryMoreBtn && galleryDrawer) {
    const iconEl = galleryMoreBtn.querySelector('.more-btn-icon');
    const textEl = galleryMoreBtn.querySelector('.more-btn-text');
    const defaultText = textEl ? textEl.textContent.trim() : 'オフショット写真をもっと見る（＋4枚）';

    galleryMoreBtn.addEventListener('click', () => {
      const isExpanded = galleryDrawer.classList.toggle('is-open');
      galleryDrawer.setAttribute('aria-hidden', String(!isExpanded));
      galleryMoreBtn.classList.toggle('is-open', isExpanded);
      galleryMoreBtn.setAttribute('aria-expanded', String(isExpanded));
      const dynamicDefault = galleryMoreBtn.getAttribute('data-default-label') || defaultText;
      if (iconEl) iconEl.textContent = isExpanded ? '－' : '＋';
      if (textEl) textEl.textContent = isExpanded ? 'オフショット写真を折りたたむ' : dynamicDefault;
    });
  }
}

/**
 * Floating Back-to-Top Button
 */
function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;

  const onScroll = () => {
    if (window.scrollY > 360) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * Interactive WNBA Special Tabs with keyboard & ARIA accessibility
 */
function initWnbaTabs() {
  const tabNav = document.querySelector('.wnba-tab-nav');
  if (!tabNav) return;

  const tabButtons = tabNav.querySelectorAll('.wnba-tab-btn');
  const panels = document.querySelectorAll('.wnba-tab-panel');

  if (!tabButtons.length || !panels.length) return;

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      switchTab(btn);
    });

    // Keyboard navigation (ArrowLeft / ArrowRight)
    btn.addEventListener('keydown', (e) => {
      let targetIndex = null;
      if (e.key === 'ArrowRight') {
        targetIndex = (index + 1) % tabButtons.length;
      } else if (e.key === 'ArrowLeft') {
        targetIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      }

      if (targetIndex !== null) {
        e.preventDefault();
        tabButtons[targetIndex].focus();
        switchTab(tabButtons[targetIndex]);
      }
    });
  });

  function switchTab(selectedBtn) {
    const targetTab = selectedBtn.getAttribute('data-tab');
    if (!targetTab) return;

    // Update buttons
    tabButtons.forEach(btn => {
      const isSelected = btn === selectedBtn;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    // Update panels
    panels.forEach(panel => {
      const isTarget = panel.id === `wnba-tab-${targetTab}`;
      if (isTarget) {
        panel.classList.add('active');
        panel.removeAttribute('hidden');
      } else {
        panel.classList.remove('active');
        panel.setAttribute('hidden', '');
      }
    });
  }
}

/**
 * Interactive WNBA 15 Teams Featured Player Spotlight
 */
function initWnbaTeamSpotlight() {
  const pills = document.querySelectorAll('.wnba-team-pill[data-team]');
  const spotlight = document.getElementById('wnbaTeamSpotlight');
  if (!pills.length || !spotlight) return;

  const logoWrap = document.getElementById('spotlightLogoWrap');
  const confEl = document.getElementById('spotlightConf');
  const teamEnEl = document.getElementById('spotlightTeamEn');
  const teamJpEl = document.getElementById('spotlightTeamJp');
  const posEl = document.getElementById('spotlightPlayerPos');
  const tagEl = document.getElementById('spotlightPlayerTag');
  const playerJpEl = document.getElementById('spotlightPlayerJp');
  const playerEnEl = document.getElementById('spotlightPlayerEn');
  const descEl = document.getElementById('spotlightPlayerDesc');
  const closeBtn = document.getElementById('spotlightCloseBtn');

  const teamData = {
    GSV: {
      conf: 'WESTERN CONFERENCE // 2026 CHAMPIONS',
      teamEn: 'GOLDEN STATE VALKYRIES',
      teamJp: 'ゴールデンステイト・ヴァルキリーズ',
      logo: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093999/ojig6g9il5fkcxleu9rm.png',
      playerJp: 'ギャビー・ウィリアムズ #1',
      playerEn: 'Gabby Williams (#1)',
      pos: 'F / 180cm',
      tag: '2026 FINALS MVP',
      desc: '創設2年目のヴァルキリーズを球団史上初のWNBA制覇へ導いた2026ファイナルMVP。驚異の身体能力とスティール力で攻守を支配する万能エース。（共演：ケイラ・ソーントン（#5）、ティファニー・ヘイズ（#15）、ヴェロニカ・バートン（#22））'
    },
    ATL: {
      conf: 'EASTERN CONFERENCE // 2026 FINALIST',
      teamEn: 'ATLANTA DREAM',
      teamJp: 'アトランタ・ドリーム',
      logo: 'https://res.cloudinary.com/gsdhsesj/image/upload/f_auto,q_auto,w_1280/v1795093976/wyml2o7ja3md23jbmmld.png',
      playerJp: 'ライアン・ハワード #10',
      playerEn: 'Rhyne Howard (#10)',
      pos: 'G-F / 188cm',
      tag: 'FRANCHISE SCORER',
      desc: '2026年シーズン30勝14敗の快進撃でファイナル進出を果たしたドリームの絶対的エース。今季加入したエンジェル・リース（#5）やアリシャ・グレイ（#15）と共に東西頂上決戦第7戦までの死闘を演じた。'
    },
    TOR: {
      conf: 'EASTERN CONFERENCE // 2026 EXPANSION',
      teamEn: 'TORONTO TEMPO',
      teamJp: 'トロント・テンポ',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/tor.png',
      playerJp: 'マリーナ・メイブリー #3',
      playerEn: 'Marina Mabrey (#3)',
      pos: 'G / 180cm',
      tag: 'INAUGURAL ACE SCORER',
      desc: '2026年拡張ドラフトで新設トロントへ電撃加入した初代エース。カナダ代表キア・ナース（#11）やブリトニー・サイクス（#20）、ニャラ・サバリー（#8）らと共にカナダ初のWNBAフランチャイズを牽引する。'
    },
    POR: {
      conf: 'WESTERN CONFERENCE // 2026 EXPANSION',
      teamEn: 'PORTLAND FIRE',
      teamJp: 'ポートランド・ファイア',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/por.png',
      playerJp: 'ブリジット・カールトン #6',
      playerEn: 'Bridget Carleton (#6)',
      pos: 'F / 185cm',
      tag: 'EXPANSION #1 PICK',
      desc: '2026年拡張ドラフト全体1位指名でポートランドの初代フランチャイズプレイヤーに就任。超高確率の3Pシュートと戦術理解度で、カルラ・レイテ（#0）やエミリー・エングストラー（#21）ら新天地ロスターを束ねる。'
    },
    NYL: {
      conf: 'EASTERN CONFERENCE',
      teamEn: 'NEW YORK LIBERTY',
      teamJp: 'ニューヨーク・リバティ',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/ny.png',
      playerJp: 'サブリナ・イオネスク #20',
      playerEn: 'Sabrina Ionescu (#20)',
      pos: 'G / 180cm',
      tag: '2026 CUP CHAMPION',
      desc: '2026年も契約延長でニューヨークの顔として君臨し、今季コミッショナーズカップ制覇を達成。ブレアナ・スチュワート（#30）、ジョンケル・ジョーンズ（#35）との「ビッグ3」で圧倒的な攻撃力を誇る。'
    },
    MIN: {
      conf: 'WESTERN CONFERENCE',
      teamEn: 'MINNESOTA LYNX',
      teamJp: 'ミネソタ・リンクス',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/min.png',
      playerJp: 'ナフィーサ・コリアー #24',
      playerEn: 'Napheesa Collier (#24)',
      pos: 'F / 185cm',
      tag: '2-WAY SUPERSTAR',
      desc: '2026年レギュラーシーズンでリーグトップクラスの33勝11敗を記録したリンクスの絶対的支柱。ケイラ・マクブライド（#21）やコートニー・ウィリアムズ（#10）と共に華麗なフットワークと鉄壁の守備で攻守を完遂する。'
    },
    LVA: {
      conf: 'WESTERN CONFERENCE',
      teamEn: 'LAS VEGAS ACES',
      teamJp: 'ラスベガス・エーシズ',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/lv.png',
      playerJp: 'エイジャ・ウィルソン #22',
      playerEn: "A'ja Wilson (#22)",
      pos: 'C-F / 193cm',
      tag: 'FRANCHISE QUEEN',
      desc: '2026年シーズンも31勝13敗の強豪エーシズを牽引する現代WNBA最強のセンター。チェルシー・グレイ（#12）やジャッキー・ヤング（#0）とのコンビネーションと無双のミドルジャンパーで君臨する。'
    },
    IND: {
      conf: 'EASTERN CONFERENCE',
      teamEn: 'INDIANA FEVER',
      teamJp: 'インディアナ・フィーバー',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/ind.png',
      playerJp: 'ケイトリン・クラーク #22',
      playerEn: 'Caitlin Clark (#22)',
      pos: 'G / 183cm',
      tag: 'GENERATIONAL PLAYMAKER',
      desc: 'プロ3年目の2026年シーズンもアリヤ・ボストン（#7）、ケルシー・ミッチェル（#0）と共に28勝16敗の快進撃を演出。ロゴ付近からの超長距離3Pと高速パスで全米の観客動員記録を塗り替え続ける。'
    },
    SEA: {
      conf: 'WESTERN CONFERENCE',
      teamEn: 'SEATTLE STORM',
      teamJp: 'シアトル・ストーム',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/sea.png',
      playerJp: 'フロージェ・ジョンソン #4',
      playerEn: "Flau'jae Johnson (#4)",
      pos: 'G / 178cm',
      tag: '2026 SCORING LEADER',
      desc: '2026年シーズン、新体制となったシアトルでチーム得点王として躍動する新世代スターガード。フランスの超大型若手ドミニク・マロンガ（#14）やエジ・マグベゴー（#13）と共に新時代のストームを牽引する。'
    },
    CON: {
      conf: 'EASTERN CONFERENCE',
      teamEn: 'CONNECTICUT SUN',
      teamJp: 'コネチカット・サン',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/conn.png',
      playerJp: 'ブリトニー・グライナー #42',
      playerEn: 'Brittney Griner (#42)',
      pos: 'C / 206cm',
      tag: 'DOMINANT PAINT FORCE',
      desc: '206cmの規格外のサイズとウイングスパンでペイントエリアに君臨する絶対的センター。圧倒的なリムプロテクトとダンクも叩き込むインサイドの決定力で、ダイアモンド・ミラー（#1）やアリヤ・エドワーズ（#3）ら若手陣を牽引する。'
    },
    PHX: {
      conf: 'WESTERN CONFERENCE',
      teamEn: 'PHOENIX MERCURY',
      teamJp: 'フェニックス・マーキュリー',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/phx.png',
      playerJp: 'アリッサ・トーマス #25',
      playerEn: 'Alyssa Thomas (#25)',
      pos: 'F / 188cm',
      tag: 'TRIPLE-DOUBLE ENGINE',
      desc: 'トリプルダブルを量産する「ザ・エンジン」。2026年ロスターではカリア・クーパー（#2）、ケルシー・プラム（#0）と超攻撃的布陣を形成し、フィジカルと視野の広さでゲームを組み立てる。'
    },
    CHI: {
      conf: 'EASTERN CONFERENCE',
      teamEn: 'CHICAGO SKY',
      teamJp: 'シカゴ・スカイ',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/chi.png',
      playerJp: 'カミラ・カルドーゾ #10',
      playerEn: 'Kamilla Cardoso (#10)',
      pos: 'C / 201cm',
      tag: '201CM PAINT TOWER',
      desc: '201cmの圧倒的な高さを誇る2026年シカゴの大黒柱。今季はベテラン司令塔スカイラー・ディギンズ（#4）やナターシャ・クラウド（#9）、コートニー・ヴァンダースルート（#22）ら実力派ガード陣からのパスを受けゴール下を制圧する。'
    },
    LAS: {
      conf: 'WESTERN CONFERENCE',
      teamEn: 'LOS ANGELES SPARKS',
      teamJp: 'ロサンゼルス・スパークス',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/la.png',
      playerJp: 'ネカ・オグミケ #30',
      playerEn: 'Nneka Ogwumike (#30)',
      pos: 'F / 188cm',
      tag: 'FRANCHISE LEGEND // FINAL SEASON',
      desc: 'かつてMVPと王座をロサンゼルスにもたらし、今シーズン限りでの現役引退を迎えた偉大なるレジェンド。卓越したフットワークとリーダーシップで、ディアリカ・ハンビー（#5）やアリエル・アトキンス（#7）らに魂を託しラストイヤーを駆け抜けた。'
    },
    WAS: {
      conf: 'EASTERN CONFERENCE',
      teamEn: 'WASHINGTON MYSTICS',
      teamJp: 'ワシントン・ミスティクス',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/wsh.png',
      playerJp: 'キキ・イリアフェン #44',
      playerEn: 'Kiki Iriafen (#44)',
      pos: 'F / 191cm',
      tag: 'RISING FRONTCOURT STAR',
      desc: '2026年シーズンに東地区2位（28勝16敗）へと大躍進したワシントンの若き主軸。201cmの新星ローレン・ベッツ（#51）やシャキーラ・オースティン（#0）、ソニア・シトロン（#22）と共にリーグ屈指の若手フロントコートを形成。'
    },
    DAL: {
      conf: 'WESTERN CONFERENCE',
      teamEn: 'DALLAS WINGS',
      teamJp: 'ダラス・ウィングス',
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/dal.png',
      playerJp: 'ペイジ・ベッカーズ #5',
      playerEn: 'Paige Bueckers (#5)',
      pos: 'G / 183cm',
      tag: 'FRANCHISE #1 SCORER',
      desc: '2026年シーズンにチーム得点王としてダラスを27勝17敗のプレーオフ進出へ導いた天才ガード。大学時代の盟友アジ・ファッド（#35）やアリケ・オグンボワレ（#24）と共にリーグ最強クラスのバックコート陣を牽引する。'
    }
  };

  let activeTeamCode = null;

  const closeSpotlight = () => {
    activeTeamCode = null;
    spotlight.setAttribute('hidden', '');
    pills.forEach(p => {
      p.classList.remove('is-selected');
      p.setAttribute('aria-expanded', 'false');
    });
  };

  const selectTeam = (code, pillEl) => {
    if (activeTeamCode === code && !spotlight.hasAttribute('hidden')) {
      closeSpotlight();
      return;
    }

    const data = teamData[code];
    if (!data) return;

    activeTeamCode = code;

    pills.forEach(p => {
      const isMatch = p === pillEl;
      p.classList.toggle('is-selected', isMatch);
      p.setAttribute('aria-expanded', String(isMatch));
    });

    const pillLogo = pillEl ? pillEl.querySelector('.team-pill-logo-wrap') : null;
    if (logoWrap && pillLogo) {
      logoWrap.innerHTML = pillLogo.innerHTML;
    }
    if (confEl) confEl.textContent = data.conf;
    if (teamEnEl) teamEnEl.textContent = data.teamEn;
    if (teamJpEl) teamJpEl.textContent = data.teamJp;
    if (posEl) posEl.textContent = data.pos;
    if (tagEl) tagEl.textContent = data.tag;
    if (playerJpEl) playerJpEl.textContent = data.playerJp;
    if (playerEnEl) playerEnEl.textContent = data.playerEn;
    if (descEl) descEl.textContent = data.desc;

    spotlight.removeAttribute('hidden');
    // Retrigger pop animation
    spotlight.style.animation = 'none';
    void spotlight.offsetWidth;
    spotlight.style.animation = '';
  };

  pills.forEach(pill => {
    const code = pill.getAttribute('data-team');
    pill.addEventListener('click', () => selectTeam(code, pill));
    pill.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectTeam(code, pill);
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeSpotlight);
  }
}

/**
 * Expandable Accordions for #33 Player Insight Cards
 */
function initInsightAccordions() {
  const cards = document.querySelectorAll('.insight-card.expandable');
  if (!cards.length) return;

  cards.forEach(card => {
    const toggle = () => {
      const isOpen = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', String(isOpen));

      const toggleText = card.querySelector('.toggle-text');
      if (toggleText) {
        toggleText.textContent = isOpen ? '閉じる' : '詳しく見る';
      }

      const ballPrompt = card.querySelector('.ball-click-prompt');
      if (ballPrompt) {
        ballPrompt.textContent = isOpen ? 'タップして折りたたむ ▲' : 'ボールをタップして解説を展開';
      }
    };

    card.addEventListener('click', () => {
      toggle();
    });

    // Keyboard support: Enter / Space toggles card
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

/**
 * Interactive Estimate Sheet & Inquiry Form System
 */
function initEstimateCalculator() {
  const form = document.getElementById('estimateContactForm');
  if (!form) return;

  // Set today's date
  const dateEl = document.getElementById('quotationDate');
  if (dateEl) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    dateEl.textContent = `${y}.${m}.${d}`;
  }

  // Tab switching
  const tabBtns = document.querySelectorAll('.estimate-tab-btn');
  const panels = document.querySelectorAll('.category-panel');
  const categoryTag = document.getElementById('quotationCategory');
  const speedBlock = document.getElementById('blockDeliverySpeed');
  let currentCategory = 'web';

  const categoryLabels = {
    web: 'WEB DEVELOPMENT // Webサイト制作',
    movie: 'VIDEO CREATIVE // プロモーション動画',
    team: 'BASKETBALL // 練習のお誘い・チーム連携'
  };

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-category');
      if (!cat || cat === currentCategory) return;
      currentCategory = cat;

      tabBtns.forEach(b => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });

      panels.forEach(p => {
        const match = p.getAttribute('data-panel') === cat;
        p.classList.toggle('active', match);
        if (match) {
          p.removeAttribute('hidden');
        } else {
          p.setAttribute('hidden', '');
        }
      });

      if (categoryTag) {
        categoryTag.textContent = categoryLabels[cat] || cat;
      }

      // Hide delivery speed for team collaboration
      if (speedBlock) {
        speedBlock.style.display = (cat === 'team') ? 'none' : 'block';
      }

      updateQuotation();
    });
  });

  // Client Name Sync
  const nameInput = document.getElementById('senderName');
  const orgInput = document.getElementById('senderOrg');
  const clientEl = document.getElementById('quotationClient');

  const updateClientName = () => {
    if (!clientEl) return;
    const name = nameInput ? nameInput.value.trim() : '';
    const org = orgInput ? orgInput.value.trim() : '';
    if (org && name) {
      clientEl.textContent = `${org} ${name} 様`;
    } else if (org) {
      clientEl.textContent = `${org} 御中`;
    } else if (name) {
      clientEl.textContent = `${name} 様`;
    } else {
      clientEl.textContent = 'お客様';
    }
  };

  if (nameInput) nameInput.addEventListener('input', updateClientName);
  if (orgInput) orgInput.addEventListener('input', updateClientName);

  // Form input changes trigger recalculation
  form.addEventListener('change', updateQuotation);
  form.addEventListener('input', (e) => {
    if (e.target.id === 'teamName' || e.target.id === 'teamLocation') {
      updateQuotation();
    }
  });

  const SPEC_CATEGORY_CONFIG = {
    web: {
      planInput: 'web_plan',
      planDefaultSpec: '基本構成',
      planBadge: '基本プラン',
      optionInput: 'web_options',
      optionBadge: '追加機能',
      scheduleLabel: '希望進行スケジュール'
    },
    movie: {
      planInput: 'movie_plan',
      planDefaultSpec: '動画制作',
      planBadge: '基本スタイル',
      optionInput: 'movie_options',
      optionBadge: '撮影・演出',
      scheduleLabel: '希望納品スケジュール'
    },
    team: {
      planInput: 'team_plan',
      planDefaultSpec: '連携希望',
      planBadge: '活動スタイル',
      optionInput: 'team_options',
      optionBadge: '参加・連携',
      scheduleLabel: null
    }
  };

  function buildCategorySpecItems(category) {
    const cfg = SPEC_CATEGORY_CONFIG[category];
    if (!cfg) return [];
    const items = [];

    const checkedPlan = form.querySelector(`input[name="${cfg.planInput}"]:checked`);
    if (checkedPlan) {
      items.push({
        name: checkedPlan.getAttribute('data-title'),
        status: checkedPlan.getAttribute('data-spec') || cfg.planDefaultSpec,
        badge: cfg.planBadge
      });
    }

    form.querySelectorAll(`input[name="${cfg.optionInput}"]:checked`).forEach((opt) => {
      const isWebStandard = category === 'web' && opt.value === 'responsive';
      const defaultStatus = category === 'web'
        ? (isWebStandard ? '標準対応' : '希望する')
        : (opt.getAttribute('data-spec') || '希望する');
      items.push({
        name: opt.getAttribute('data-title'),
        status: defaultStatus,
        badge: isWebStandard ? '標準仕様' : cfg.optionBadge
      });
    });

    if (cfg.scheduleLabel) {
      const speedSelect = document.getElementById('deliverySpeed');
      if (speedSelect) {
        const selectedOpt = speedSelect.options[speedSelect.selectedIndex];
        items.push({
          name: cfg.scheduleLabel,
          status: selectedOpt.getAttribute('data-spec') || selectedOpt.text,
          badge: '納期・時期'
        });
      }
    }

    if (category === 'team') {
      const teamName = document.getElementById('teamName')?.value.trim();
      const teamLocation = document.getElementById('teamLocation')?.value.trim();
      if (teamName || teamLocation) {
        items.push({
          name: 'チーム名・活動拠点',
          status: [teamName, teamLocation].filter(Boolean).join(' / '),
          badge: 'チーム情報'
        });
      }
    }

    return items;
  }

  // Spec Sheet Calculation & Dynamic Update (No Price Figures)
  function updateQuotation() {
    const itemsTbody = document.getElementById('quotationItems');
    if (!itemsTbody) return;

    itemsTbody.innerHTML = '';
    const itemsList = buildCategorySpecItems(currentCategory);

    // Render Table Rows (with XSS escaping)
    itemsList.forEach(item => {
      const tr = document.createElement('tr');
      const tdName = document.createElement('td');
      tdName.innerHTML = `
        <div class="item-name-cell">
          <span>${escapeHtml(item.name)}</span>
          <span class="item-badge-pill">[${escapeHtml(item.badge)}]</span>
        </div>
      `;

      const tdStatus = document.createElement('td');
      tdStatus.className = 'text-right';
      tdStatus.innerHTML = `<span style="color:var(--color-accent); font-weight:700; font-size:0.82rem;">${escapeHtml(item.status)}</span>`;

      tr.appendChild(tdName);
      tr.appendChild(tdStatus);
      itemsTbody.appendChild(tr);
    });
  }

  // Initial calculation
  updateQuotation();

  // Helper: Build full inquiry & spec sheet text
  const buildSpecSummaryText = () => {
    const client = clientEl ? clientEl.textContent : 'お客様';
    const category = categoryLabels[currentCategory] || '';
    const name = nameInput?.value.trim() || '未記入';
    const org = orgInput?.value.trim() || '未記入';
    const email = document.getElementById('senderEmail')?.value.trim() || '未記入';
    const sns = document.getElementById('senderSns')?.value.trim() || '未記入';
    const msg = document.getElementById('senderMessage')?.value.trim() || '特になし';

    const itemsText = Array.from(document.querySelectorAll('#quotationItems tr'))
      .map(tr => {
        const itemName = tr.querySelector('.item-name-cell span:first-child')?.textContent.trim();
        const status = tr.querySelector('td.text-right')?.textContent.trim();
        return `・${itemName} → 【${status}】`;
      })
      .join('\n');

    const fullText = `【島原大智 ポートフォリオ ご相談・構成仕様書】
宛名: ${client}
ご相談種別: ${category}
----------------------------------------
■ ご希望要件・構成内容:
${itemsText}
----------------------------------------
■ お問い合わせ者情報:
お名前: ${name}
貴社・チーム名: ${org}
メールアドレス: ${email}
連絡先/SNS: ${sns}

■ ご相談・メッセージ詳細:
${msg}
----------------------------------------
※お見積もりや日程の詳細は、ヒアリングの上で個別にご案内いたします。`;

    return { client, category, name, org, email, sns, msg, itemsText, fullText };
  };

  // Copy Request Specification to Clipboard
  const copyBtn = document.getElementById('copyEstimateBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const { fullText } = buildSpecSummaryText();
      const ok = await copyTextToClipboard(fullText);
      if (ok) {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#10B981" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span style="color:#10B981;">コピー完了！</span>
        `;
        setTimeout(() => {
          copyBtn.innerHTML = originalText;
        }, 2200);
      } else {
        alert('クリップボードへのコピーに失敗しました。');
      }
    });
  }

  // Instagram DM buttons: Auto-copy spec sheet to clipboard before opening DM (@ds.2084)
  ['instaDmSpecBtn', 'instaDmFormBtn', 'modalInstaDmBtn'].forEach(btnId => {
    const dmBtn = document.getElementById(btnId);
    if (!dmBtn) return;
    dmBtn.addEventListener('click', () => {
      const { fullText } = buildSpecSummaryText();
      copyTextToClipboard(fullText);
      const spanEl = dmBtn.querySelector('span');
      if (spanEl) {
        const origLabel = spanEl.textContent;
        spanEl.textContent = '✓ 仕様書をコピーしました！DMに貼り付けて送信してください';
        setTimeout(() => {
          spanEl.textContent = origLabel;
        }, 3500);
      }
    });
  });

  // Smooth Scroll to Standalone Contact Form
  const scrollToFormBtn = document.getElementById('scrollToFormBtn');
  if (scrollToFormBtn) {
    scrollToFormBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('contactFormBox');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => {
          if (nameInput) nameInput.focus();
        }, 600);
      }
    });
  }

  // 3-Step Inquiry Flow: Input -> Pop-out Confirmation Modal -> FormSubmit AJAX + Completion Modal
  const submitBtn = document.getElementById('submitEstimateBtn');
  const contactFormEl = document.getElementById('standaloneContactForm');
  const confirmModal = document.getElementById('contactConfirmModal');
  const confirmBackdrop = document.getElementById('confirmPopoutBackdrop');
  const confirmCloseBtn = document.getElementById('confirmPopoutCloseBtn');
  const confirmList = document.getElementById('confirmSummaryList');
  const backToEditBtn = document.getElementById('btnBackToEditForm');
  const confirmSendBtn = document.getElementById('btnConfirmSendForm');
  const validationErrorEl = document.getElementById('contactValidationError');
  const stepItems = document.querySelectorAll('#contactProgressSteps [data-form-step]');

  const modal = document.getElementById('estimateModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalDoneBtn = document.getElementById('modalDoneBtn');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalSummary = document.getElementById('modalQuoteSummary');

  // Primary: Vercel Serverless Function -> Amazon SES (/api/contact)
  // Fallback (local dev only when /api/contact is unavailable): FormSubmit encrypted endpoint
  const SES_CONTACT_API = '/api/contact';
  const FORMSUBMIT_FALLBACK_ENDPOINT = 'https://formsubmit.co/ajax/81ab606e2bddeb1c409be07675266889';
  const formLoadedAt = Date.now();

  let pendingPayload = null;
  let lastSendSucceeded = false;

  const setFormStepUI = (activeStep) => {
    stepItems.forEach((el) => {
      const stepNum = Number(el.getAttribute('data-form-step'));
      el.classList.toggle('is-active', stepNum === activeStep);
      el.classList.toggle('is-done', stepNum < activeStep);
    });
  };

  const showValidationError = (message) => {
    if (!validationErrorEl) {
      alert(message);
      return;
    }
    validationErrorEl.textContent = message;
    validationErrorEl.style.display = 'block';
  };

  const clearValidationError = () => {
    if (validationErrorEl) {
      validationErrorEl.textContent = '';
      validationErrorEl.style.display = 'none';
    }
  };

  const openConfirmModal = () => {
    if (!confirmModal) return;
    confirmModal.classList.add('is-open');
    confirmModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setFormStepUI(2);
  };

  const closeConfirmModal = (resetToStep1 = true) => {
    if (confirmModal) {
      confirmModal.classList.remove('is-open');
      confirmModal.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
    if (resetToStep1) setFormStepUI(1);
  };

  const closeModal = () => {
    if (modal) {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
    if (lastSendSucceeded) {
      if (contactFormEl) contactFormEl.reset();
      pendingPayload = null;
      lastSendSucceeded = false;
      setFormStepUI(1);
    }
  };

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (confirmCloseBtn) confirmCloseBtn.addEventListener('click', () => closeConfirmModal(true));
  if (confirmBackdrop) confirmBackdrop.addEventListener('click', () => closeConfirmModal(true));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (confirmModal && confirmModal.classList.contains('is-open') && !confirmSendBtn?.disabled) {
      closeConfirmModal(true);
    } else if (modal && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // STEP 1 -> STEP 2: Validate input & pop out confirmation modal
  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      clearValidationError();

      const name = nameInput?.value.trim();
      const emailInput = document.getElementById('senderEmail');
      const email = emailInput?.value.trim();

      if (!name) {
        showValidationError('⚠️ 「お名前」を入力してください。');
        nameInput?.focus();
        return;
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showValidationError('⚠️ 有効な「メールアドレス」を入力してください（例: name@example.com）。');
        emailInput?.focus();
        return;
      }

      const spec = buildSpecSummaryText();
      const org = orgInput?.value.trim() || '個人（未記入）';
      const sns = document.getElementById('senderSns')?.value.trim() || '未記入';
      const msg = document.getElementById('senderMessage')?.value.trim() || '未記入';

      pendingPayload = { name, email, org, sns, msg, spec };

      if (confirmList) {
        const rows = [
          { label: 'ご相談種別', value: spec.category },
          { label: 'ご希望要件・構成仕様書', value: spec.itemsText || '未選択（ご相談のみ）' },
          { label: 'お名前', value: `${name} 様` },
          { label: '貴社名 / チーム名', value: org },
          { label: 'メールアドレス', value: email },
          { label: 'Instagram ID / お電話番号', value: sns },
          { label: 'ご相談内容・ご要望詳細', value: msg }
        ];
        confirmList.innerHTML = rows.map((r) => `
          <div class="confirm-summary-row">
            <dt>${escapeHtml(r.label)}</dt>
            <dd>${escapeHtml(r.value).replace(/\n/g, '<br>')}</dd>
          </div>
        `).join('');
      }

      openConfirmModal();
    });
  }

  // STEP 2 -> STEP 1: Close pop-out modal and edit
  if (backToEditBtn) {
    backToEditBtn.addEventListener('click', () => {
      closeConfirmModal(true);
    });
  }

  // Helper: Deliver inquiry via Amazon SES + Cloud Firestore (with local dev fallback)
  async function deliverContactRequest({ name, email, org, sns, msg, spec }) {
    const jsonHeaders = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    const hpWebsite = document.getElementById('hpWebsite')?.value || '';
    const elapsedMs = Date.now() - formLoadedAt;

    try {
      const res = await fetch(SES_CONTACT_API, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({
          category: spec.category,
          name,
          org,
          email,
          sns,
          itemsText: spec.itemsText,
          message: msg,
          hpWebsite,
          elapsedMs
        })
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        return { sendSucceeded: Boolean(data && data.ok), deliveryProvider: 'aws-ses', serverErrorMessage: '' };
      }

      if (res.status === 404) {
        // Local static server preview fallback
        const fbRes = await fetch(FORMSUBMIT_FALLBACK_ENDPOINT, {
          method: 'POST',
          headers: jsonHeaders,
          body: JSON.stringify({
            _subject: `【ポートフォリオ問い合わせ】${name}様（${spec.category}）`,
            _template: 'table',
            _captcha: 'false',
            _replyto: email,
            ご相談種別: spec.category,
            お名前: `${name} 様`,
            貴社名_チーム名: org,
            メールアドレス: email,
            Instagram_電話番号: sns,
            ご希望要件_構成仕様書: spec.itemsText,
            ご相談内容_詳細: msg
          })
        });
        return { sendSucceeded: fbRes.ok, deliveryProvider: 'formsubmit', serverErrorMessage: '' };
      }

      const errData = await res.json().catch(() => ({}));
      return {
        sendSucceeded: false,
        deliveryProvider: 'aws-ses',
        serverErrorMessage: (errData && errData.error) || ''
      };
    } catch (err) {
      console.warn('Contact delivery error:', err);
      return { sendSucceeded: false, deliveryProvider: 'aws-ses', serverErrorMessage: '' };
    }
  }

  // STEP 2 -> STEP 3: Officially submit via Amazon SES + Cloud Firestore API
  if (confirmSendBtn) {
    confirmSendBtn.addEventListener('click', async () => {
      if (!pendingPayload) {
        closeConfirmModal(true);
        return;
      }

      const { name, email, org, spec } = pendingPayload;
      const originalBtnHtml = confirmSendBtn.innerHTML;
      confirmSendBtn.disabled = true;
      if (backToEditBtn) backToEditBtn.disabled = true;
      confirmSendBtn.innerHTML = '<span>送信中... しばらくお待ちください</span>';

      let result = { sendSucceeded: false, deliveryProvider: 'aws-ses', serverErrorMessage: '' };
      try {
        result = await deliverContactRequest(pendingPayload);
      } finally {
        confirmSendBtn.disabled = false;
        if (backToEditBtn) backToEditBtn.disabled = false;
        confirmSendBtn.innerHTML = originalBtnHtml;
      }

      const { sendSucceeded, deliveryProvider, serverErrorMessage } = result;

      lastSendSucceeded = sendSucceeded;
      closeConfirmModal(false);
      setFormStepUI(3);

      // Build summary for completion modal
      if (modalSummary) {
        const statusNote = sendSucceeded
          ? (deliveryProvider === 'aws-ses'
            ? '✓ 島原大智本人宛にメール送信が完了しました<br>（Amazon SES経由・24時間以内にご返信いたします）'
            : '✓ 島原大智本人宛にメール送信が完了しました<br>（24時間以内にご返信いたします）')
          : (serverErrorMessage
            ? `※ ${escapeHtml(serverErrorMessage)}<br>お急ぎの場合は下のInstagram DMボタンよりご連絡ください。`
            : '※ 通信環境により自動送信が完了できませんでした。<br>下のInstagram DMボタン（仕様書自動コピー済）よりそのままご連絡ください。');

        modalSummary.innerHTML = `
          <div style="margin-bottom:6px;"><strong>ご相談種別:</strong> ${escapeHtml(spec.category)}</div>
          <div style="margin-bottom:6px;"><strong>お名前:</strong> ${escapeHtml(name)} 様（${escapeHtml(org)}）</div>
          <div style="margin-bottom:6px;"><strong>ご連絡先:</strong> ${escapeHtml(email)}</div>
          <div style="margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.1); color:${sendSucceeded ? 'var(--color-accent)' : '#FF7B72'}; font-weight:700;">
            ${statusNote}
          </div>
        `;
      }

      // Open Completion Modal
      if (modal) {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    });
  }
}

/**
 * ③ Top Gold Scroll Progress Bar (GPU-accelerated, zero layout thrash)
 */
function initScrollProgressBar() {
  if (document.getElementById('scrollProgressBar')) return;

  const bar = document.createElement('div');
  bar.id = 'scrollProgressBar';
  bar.className = 'scroll-progress-bar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<div class="scroll-progress-fill" id="scrollProgressFill"></div>';
  document.body.prepend(bar);

  const fill = document.getElementById('scrollProgressFill');
  let ticking = false;

  const update = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (fill) {
      fill.style.transform = `scaleX(${ratio})`;
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/**
 * ① Works Page Mobile Sticky Quick-CTA Bar (auto-hides when #contact is in view)
 */
function initWorksMobileCtaBar() {
  const bar = document.getElementById('worksMobileCtaBar');
  const contactSection = document.getElementById('contact');
  if (!bar) return;

  let contactInView = false;

  const syncBar = () => {
    const shouldShow = window.scrollY > 240 && !contactInView;
    bar.classList.toggle('is-visible', shouldShow);
    bar.setAttribute('aria-hidden', String(!shouldShow));
    document.body.classList.toggle('has-mobile-cta-bar', shouldShow);
  };

  if (contactSection && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      contactInView = entries.some((entry) => entry.isIntersecting);
      syncBar();
    }, { threshold: 0.08 });
    obs.observe(contactSection);
  }

  window.addEventListener('scroll', syncBar, { passive: true });
  syncBar();
}

/**
 * ② Digital Business Card (Offline QR Code Modal) & 1-Tap Native Share
 */
function initDigitalBusinessCard() {
  const SHARE_URL = 'https://daichi-portfolio-lmgl.vercel.app/';
  const SHARE_TITLE = '島原大智 (DAICHI SHIMAHARA #33) 公式ポートフォリオ';
  const SHARE_TEXT = '192cm現役バスケ選手（EXCELLENCE #33）× Web・映像クリエイター 島原大智の公式ホームページ';

  const showFloatingNotice = (msg) => {
    let el = document.getElementById('siteFloatingNotice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'siteFloatingNotice';
      el.className = 'site-floating-notice';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-show'), 2800);
  };

  const shareSite = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    const ok = await copyTextToClipboard(SHARE_URL);
    showFloatingNotice(ok ? '✓ サイトURLをコピーしました！そのままLINEやSNSに貼れます' : 'URLのコピーに失敗しました');
  };

  let modal = document.getElementById('digitalCardModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'digitalCardModal';
    modal.className = 'digital-card-modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '島原大智 デジタル名刺・QRコード');
    modal.innerHTML = `
      <div class="digital-card-backdrop" id="digitalCardBackdrop"></div>
      <div class="digital-card-sheet">
        <button type="button" class="digital-card-close" id="digitalCardCloseBtn" aria-label="閉じる">&times;</button>
        <div class="digital-card-head">
          <span class="digital-card-pill">DIGITAL CARD // #33</span>
          <h3 class="digital-card-name">DAICHI <span>SHIMAHARA</span></h3>
          <p class="digital-card-role">島原 大智｜EXCELLENCE #33 ・ Web＆映像クリエイター</p>
        </div>
        <div class="digital-card-qr-box">
          <img src="images/qr-daichi.svg" alt="島原大智 公式ポートフォリオ QRコード" width="210" height="210">
        </div>
        <p class="digital-card-scan-hint">📱 スマホのカメラで読み取ると公式ページが開きます</p>
        <div class="digital-card-url-pill">daichi-portfolio-lmgl.vercel.app</div>
        <div class="digital-card-actions">
          <button type="button" class="dcard-btn dcard-btn-primary" id="dcardShareBtn">
            <span>📤 LINE・AirDropで共有する</span>
          </button>
          <button type="button" class="dcard-btn dcard-btn-secondary" id="dcardCopyBtn">
            <span>🔗 URLをコピー</span>
          </button>
        </div>
        <a href="https://www.instagram.com/ds.2084/" target="_blank" rel="noopener noreferrer" class="dcard-ig-link">
          Instagram @ds.2084 を開く ↗
        </a>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const openModal = () => {
    // Close mobile nav drawer if currently open
    const mobileNav = document.getElementById('mobile-nav');
    const menuToggle = document.querySelector('.menu-toggle');
    if (mobileNav && mobileNav.classList.contains('is-open')) {
      mobileNav.classList.remove('is-open');
      if (menuToggle) {
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-digital-card]').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  document.querySelectorAll('[data-share-site]').forEach((btn) => {
    btn.addEventListener('click', shareSite);
  });

  const closeBtn = document.getElementById('digitalCardCloseBtn');
  const backdrop = document.getElementById('digitalCardBackdrop');
  const shareBtn = document.getElementById('dcardShareBtn');
  const copyBtn = document.getElementById('dcardCopyBtn');

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  if (shareBtn) shareBtn.addEventListener('click', shareSite);
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyTextToClipboard(SHARE_URL);
      showFloatingNotice(ok ? '✓ URLをコピーしました！' : 'コピーに失敗しました');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Auto-open when visiting .../#card directly (bookmarkable on home screen!)
  if (window.location.hash === '#card') {
    openModal();
  }
}

/**
 * Time-of-Day Ambient Theme (Auto: Day 6-15 / Sunset 16-18 / Night 19-5 + Manual Preview Switcher)
 */
function initTimeOfDayTheme() {
  const STORAGE_KEY = 'ds_time_theme_mode';

  const getAutoTheme = () => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 16) return 'day';
    if (hour >= 16 && hour < 19) return 'sunset';
    return 'night';
  };

  const applyTheme = (mode) => {
    const resolved = mode === 'auto' ? getAutoTheme() : mode;
    document.documentElement.setAttribute('data-time-theme', resolved);
    document.querySelectorAll('[data-theme-mode]').forEach((btn) => {
      const isActive = btn.getAttribute('data-theme-mode') === mode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  };

  let savedMode = 'auto';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && ['auto', 'day', 'sunset', 'night'].includes(stored)) {
      savedMode = stored;
    }
  } catch (_) {}

  // Inject subtle atmosphere switcher inside site footer
  const footerContainer = document.querySelector('.footer-container');
  if (footerContainer && !document.getElementById('timeThemeSwitcher')) {
    const wrap = document.createElement('div');
    wrap.id = 'timeThemeSwitcher';
    wrap.className = 'time-theme-switcher';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', '時間帯の背景テーマ切替');
    wrap.innerHTML = `
      <span class="time-theme-label">ATMOSPHERE</span>
      <button type="button" class="time-theme-btn" data-theme-mode="auto">🕒 自動</button>
      <button type="button" class="time-theme-btn" data-theme-mode="day">☀️ 昼</button>
      <button type="button" class="time-theme-btn" data-theme-mode="sunset">🌇 夕方</button>
      <button type="button" class="time-theme-btn" data-theme-mode="night">🌙 夜</button>
    `;
    const footerNote = footerContainer.querySelector('.footer-note');
    if (footerNote) {
      footerContainer.insertBefore(wrap, footerNote);
    } else {
      footerContainer.appendChild(wrap);
    }

    wrap.querySelectorAll('[data-theme-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-theme-mode') || 'auto';
        try { localStorage.setItem(STORAGE_KEY, mode); } catch (_) {}
        applyTheme(mode);
      });
    });
  }

  applyTheme(savedMode);
}



