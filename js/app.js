/* =========================================================
   Главни контролер апликације „Физика са Нађом · 6. разред“
   ЦЕЛА КЊИГА: 6 поглавља · 24 мала дела · Визуелне анимације
   HD Widescreen Desktop Shell + Accordion Chapter Sidebar
   ========================================================= */
(function (global) {
  const STORAGE_KEY = 'nadja_fizika_kretanje_v1';

  let progress = loadProgress();
  let cleanups = [];
  let currentRoute = { type: 'home', id: null, chapterId: 'ch3' };
  let expandedChapterId = 'ch3';

  function loadProgress() {
    let p = { stars: {}, bestKontrolni: 0, bestKontrolniByCh: {} };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        p = { ...p, ...parsed };
      }
    } catch (e) {}

    // Seamlessly migrate legacy numeric Ch3 stars (1..7 -> '3-1'..'3-7')
    const stars = p.stars || {};
    let migrated = false;
    for (let i = 1; i <= 7; i++) {
      if (stars[i] && !stars[`3-${i}`]) {
        stars[`3-${i}`] = stars[i];
        delete stars[i];
        migrated = true;
      }
    }
    p.stars = stars;
    p.bestKontrolniByCh = p.bestKontrolniByCh || {};
    if (p.bestKontrolni && !p.bestKontrolniByCh.ch3) {
      p.bestKontrolniByCh.ch3 = p.bestKontrolni;
      migrated = true;
    }
    if (migrated) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
    }
    return p;
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
    updateHeaderStats();
    renderSidebar();
  }

  function getTotalLessons() {
    return global.BookIndex ? global.BookIndex.ALL_LESSONS.length : 24;
  }

  function getChapterDoneCount(ch) {
    return ch.lessons.filter((l) => (progress.stars[l.id] || 0) > 0).length;
  }

  function getAllDoneCount() {
    if (!global.BookIndex) return 0;
    return global.BookIndex.ALL_LESSONS.filter((l) => (progress.stars[l.id] || 0) > 0).length;
  }

  function updateHeaderStats() {
    const validIds = new Set((global.BookIndex?.ALL_LESSONS || []).map((l) => l.id));
    let totalStars = 0;
    let doneCount = 0;
    validIds.forEach((id) => {
      const s = progress.stars[id] || 0;
      totalStars += s;
      if (s > 0) doneCount++;
    });
    const tsEl = document.getElementById('total-stars');
    const dlEl = document.getElementById('done-lessons');
    if (tsEl) tsEl.textContent = String(totalStars);
    if (dlEl) dlEl.textContent = `${doneCount}/${getTotalLessons()}`;
  }

  function cleanupCurrentView() {
    cleanups.forEach((fn) => {
      if (typeof fn === 'function') {
        try { fn(); } catch (e) {}
      }
    });
    cleanups = [];
  }

  function getPortalUrl() {
    const h = window.location.hostname;
    const p = window.location.pathname || '';
    if ((h === '127.0.0.1' || h === 'localhost') && /\/nadja-[^/]+\//.test(p)) {
      return '../nadja-skola/index.html';
    }
    return 'https://ranko83-sketch.github.io/nadja-6-razred/';
  }

  /* ===================== MOBILE DRAWER & CANVAS ZOOM HELPERS ===================== */
  function openMobileDrawer() {
    const sb = document.getElementById('app-sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.add('mobile-open');
    if (bd) bd.classList.remove('hidden');
  }

  function closeMobileDrawer() {
    const sb = document.getElementById('app-sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('mobile-open');
    if (bd) bd.classList.add('hidden');
  }

  function attachMobileCanvasZoom(container) {
    if (!container) return;
    container.querySelectorAll('.fa-canvas-box, .game-canvas-wrap').forEach((box) => {
      if (!box.querySelector('canvas') || box.querySelector('.mob-canvas-zoom-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mob-canvas-zoom-btn';
      btn.innerHTML = '🔍 Увећај шему';
      btn.addEventListener('click', () => {
        const zoomed = box.classList.toggle('is-zoomed');
        btn.innerHTML = Translit.formatText(zoomed ? '↙ Врати величину' : '🔍 Увећај шему');
        btn.setAttribute('aria-pressed', zoomed ? 'true' : 'false');
      });
      box.appendChild(btn);
      if (global.Translit) global.Translit.applyToNode(btn);
    });
  }

  /* ===================== PERSISTENT HD ACCORDION SIDEBAR ===================== */
  function renderSidebar() {
    const sb = document.getElementById('app-sidebar');
    if (!sb || !global.BookIndex) return;

    const totalL = getTotalLessons();
    const doneAll = getAllDoneCount();
    const pctAll = Math.round((doneAll / totalL) * 100);
    const activeChapter = BookIndex.getChapter(currentRoute.chapterId || expandedChapterId || 'ch3');
    const bestOverall = Math.max(progress.bestKontrolni || 0, ...Object.values(progress.bestKontrolniByCh || {}), 0);

    sb.innerHTML = `
      <div class="sb-inner">
        <div class="sb-mobile-head">
          <strong>📚 Садржај књиге</strong>
          <button type="button" class="sb-mobile-close" id="sb-mobile-close" aria-label="Затвори мени">✕</button>
        </div>
        <a class="sb-nav-item sb-portal-link" id="sb-portal-link" href="${getPortalUrl()}" title="Врати се на избор свих књига">
          <span class="sb-ico">🏫</span>
          <span class="sb-lbl">← Избор књига (Сви предмети)</span>
        </a>
        <button class="sb-nav-item sb-home ${currentRoute.type === 'home' ? 'active' : ''}" id="sb-home">
          <span class="sb-ico">📚</span>
          <span class="sb-lbl">Цела књига (6 погл.)</span>
        </button>

        <div class="sb-section-title">🗺️ Напредак (${doneAll}/${totalL} делова)</div>
        <div class="sb-progress-mini">
          <div class="sb-progress-mini-fill" style="width:${pctAll}%;"></div>
        </div>

        <nav class="sb-chapter-tree">
          ${BookIndex.CHAPTERS.map((ch) => {
            const doneCh = getChapterDoneCount(ch);
            const isExpanded = expandedChapterId === ch.id;
            const isChActive = currentRoute.type === 'chapter' && currentRoute.id === ch.id;
            return `
              <div class="sb-chapter-group ${isExpanded ? 'expanded' : ''}">
                <div class="sb-ch-header ${isChActive ? 'active' : ''}" data-chid="${ch.id}">
                  <button class="sb-ch-open" data-open-ch="${ch.id}" title="${ch.title}">
                    <span class="sb-ch-ico">${ch.icon}</span>
                    <span class="sb-ch-name">${ch.num}. ${ch.shortTitle}</span>
                    <span class="sb-ch-count">${doneCh}/${ch.lessons.length}</span>
                  </button>
                  <button class="sb-ch-toggle" data-toggle-ch="${ch.id}" aria-label="Прикажи делове">${isExpanded ? '▾' : '▸'}</button>
                </div>
                ${isExpanded ? `
                  <div class="sb-ch-parts">
                    ${ch.lessons.map((l) => {
                      const st = progress.stars[l.id] || 0;
                      const isActive = currentRoute.type === 'lesson' && currentRoute.id === l.id;
                      return `
                        <button class="sb-lesson-btn ${isActive ? 'active' : ''} ${st > 0 ? 'done' : ''}" data-lid="${l.id}">
                          <span class="sb-lnum">${st > 0 ? '✓' : `${l.chapterNum}.${l.partNum}`}</span>
                          <span class="sb-ltitle">${l.shortTitle}</span>
                          <span class="sb-lstars">${st > 0 ? '⭐'.repeat(st) : ''}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </nav>

        <button class="sb-kontrolni-btn ${currentRoute.type === 'kontrolni' ? 'active' : ''}" id="sb-kontrolni">
          <span>📝 Контролни Тренинг</span>
          ${bestOverall ? `<span class="sb-grade-pill">Оцена ${bestOverall}</span>` : `<span class="sb-grade-pill">5 поглавља</span>`}
        </button>

        <div class="sb-formula-box">
          <div class="sb-formula-title">📐 Формуле · ${activeChapter.num}. ${activeChapter.shortTitle}</div>
          ${activeChapter.sidebarFormulas.map((row) => `
            <div class="sb-f-row">
              ${row.map((f) => `<span class="math">${f}</span>`).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const sbClose = sb.querySelector('#sb-mobile-close');
    if (sbClose) sbClose.addEventListener('click', closeMobileDrawer);
    sb.querySelector('#sb-home').addEventListener('click', () => { closeMobileDrawer(); openHome(); });
    sb.querySelector('#sb-kontrolni').addEventListener('click', () => {
      closeMobileDrawer();
      const kKey = activeChapter.hasKontrolni ? activeChapter.kontrolniKey : 'ch3';
      openKontrolni(kKey);
    });
    sb.querySelectorAll('[data-open-ch]').forEach((btn) => {
      btn.addEventListener('click', () => { closeMobileDrawer(); openChapter(btn.dataset.openCh); });
    });
    sb.querySelectorAll('[data-toggle-ch]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const chId = btn.dataset.toggleCh;
        expandedChapterId = expandedChapterId === chId ? null : chId;
        renderSidebar();
      });
    });
    sb.querySelectorAll('.sb-lesson-btn').forEach((btn) => {
      btn.addEventListener('click', () => { closeMobileDrawer(); openLesson(btn.dataset.lid); });
    });

    if (global.Translit) global.Translit.applyToNode(sb);
  }

  /* ===================== HOME VIEW (ALL 6 CHAPTERS) ===================== */
  function openHome() {
    cleanupCurrentView();
    closeMobileDrawer();
    currentRoute = { type: 'home', id: null, chapterId: expandedChapterId || 'ch3' };
    renderSidebar();

    const root = document.getElementById('app-root');
    const totalL = getTotalLessons();
    const doneAll = getAllDoneCount();
    const pct = Math.round((doneAll / totalL) * 100);
    const ch3Grade = progress.bestKontrolniByCh?.ch3 || progress.bestKontrolni || 0;

    root.innerHTML = `
      <!-- Hero with Google Flow Animation -->
      <section class="hero-card">
        <div>
          <span class="hero-tag">✨ Цела књига · Физика за 6. разред (са Нађом)</span>
          <h1>Освоји ЦЕЛУ физику 6. разреда — поглавље по поглавље!</h1>
          <p>
            Свих <strong>6 поглавља уџбеника и практикума</strong> подељено је у <strong>${totalL} малих, јасних делова</strong> — са илустрацијама, живим анимацијама формула, мини-игрицама, бесконачним генератором нових задатака и <strong>Контролним Тренингом</strong> за свако рачунско поглавље!
          </p>
          <div class="hero-cta-row">
            <button class="btn btn-coral" id="hero-ch3-btn">🚀 Поглавље 3: Кретање (за контролни!)</button>
            <button class="btn btn-primary" id="hero-kontrolni-btn">📝 Контролни Тренинг (са слике + 5 погл.)</button>
          </div>
          <div class="hero-progress-bar-wrap">
            <div class="hero-progress-head">
              <span>Твој укупни напредак кроз целу књигу</span>
              <span>${doneAll} / ${totalL} делова (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>
        </div>
        <div class="hero-media-box">
          <video src="media/hero_motion.mp4" autoplay muted loop playsinline></video>
          <span class="media-badge">🎬 Анимација · Google Flow</span>
        </div>
      </section>

      <!-- 6 Chapters Roadmap -->
      <div class="section-head">
        <div>
          <h2>📚 6 поглавља уџбеника (свако подељено на мале делове!)</h2>
          <p>Изабери било које поглавље да видиш све његове мале делове, анимације формула, игрице и задатке!</p>
        </div>
      </div>

      <section class="chapters-grid" id="chapters-grid"></section>

      <!-- Kontrolni Spotlight Banner -->
      <section class="kontrolni-banner" style="margin-top:26px;">
        <img src="media/illus_8_kontrolni.jpg" alt="Контролни тренинг са Звездицом Физичарком" />
        <div>
          <h3>📝 Специјални Контролни Тренинг (Кретање са слике + још 4 поглавља!)</h3>
          <div class="kontrolni-rule-quote">
            <strong>Правило наставника:</strong> „Задатке решавати искључиво преко формула. Тачно решење задатка без формула и поступка решавања неће се бодовати.“
          </div>
          <p style="margin:0 0 12px;color:var(--ink-soft);font-size:0.95rem;">
            Вежбај тачно сва 4 задатка са твоје слике за <strong>Кретање</strong>, плус бесконачне пробне контролне за <strong>Мерења, Силе, Густину и Притисак</strong> — са оценом 1–5 и објашњењем сваке грешке!
            ${ch3Grade ? `<br>🏆 Твоја најбоља оцена из Кретања: <strong>${ch3Grade}</strong>` : ''}
          </p>
          <button class="btn btn-coral" id="banner-kontrolni-btn">Отвори Контролни Тренинг →</button>
        </div>
      </section>
    `;

    root.querySelector('#hero-ch3-btn').addEventListener('click', () => openChapter('ch3'));
    root.querySelector('#hero-kontrolni-btn').addEventListener('click', () => openKontrolni('ch3'));
    root.querySelector('#banner-kontrolni-btn').addEventListener('click', () => openKontrolni('ch3'));

    const grid = root.querySelector('#chapters-grid');
    BookIndex.CHAPTERS.forEach((ch) => {
      const doneCh = getChapterDoneCount(ch);
      const chPct = Math.round((doneCh / ch.lessons.length) * 100);
      const card = document.createElement('article');
      card.className = `chapter-card ${ch.accentClass} ${doneCh === ch.lessons.length ? 'completed' : ''}`;
      card.innerHTML = `
        <div class="lesson-thumb">
          <img src="${ch.image}" alt="${ch.title}" loading="lazy" />
          <span class="lesson-num-badge">${ch.icon} Поглавље ${ch.num}</span>
          ${ch.hotBadge ? `<span class="lesson-hot-badge">${ch.hotBadge}</span>` : `<span class="chapter-parts-pill">${ch.lessons.length} дела</span>`}
        </div>
        <div class="lesson-card-body">
          <h3>${ch.title}</h3>
          <p>${ch.subtitle}</p>
          <div class="ch-mini-parts-list">
            ${ch.lessons.map((l) => {
              const st = progress.stars[l.id] || 0;
              return `<button class="ch-part-chip ${st > 0 ? 'done' : ''}" data-jump-lesson="${l.id}" title="${l.title}">${st > 0 ? '✓ ' : ''}${l.chapterNum}.${l.partNum} ${l.shortTitle}</button>`;
            }).join('')}
          </div>
          <div class="chapter-card-progress">
            <div class="progress-track" style="height:8px;"><div class="progress-fill" style="width:${chPct}%;"></div></div>
            <span>${doneCh}/${ch.lessons.length}</span>
          </div>
          <div class="lesson-card-footer">
            <span style="font-size:0.84rem;color:var(--ink-muted);font-weight:800;">${ch.hasKontrolni ? '📝 Има Контролни' : '🧪 Уводно поглавље'}</span>
            <span style="color:var(--teal-dark);font-weight:900;">Отвори поглавље →</span>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-jump-lesson]');
        if (chip) {
          e.stopPropagation();
          openLesson(chip.dataset.jumpLesson);
          return;
        }
        openChapter(ch.id);
      });
      grid.appendChild(card);
    });

    Translit.applyToNode(root);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ===================== CHAPTER VIEW (BITE-SIZED PARTS!) ===================== */
  function openChapter(chId) {
    cleanupCurrentView();
    closeMobileDrawer();
    const ch = BookIndex.getChapter(chId);
    expandedChapterId = ch.id;
    currentRoute = { type: 'chapter', id: ch.id, chapterId: ch.id };
    renderSidebar();

    const root = document.getElementById('app-root');
    const doneCh = getChapterDoneCount(ch);
    const chPct = Math.round((doneCh / ch.lessons.length) * 100);
    const nextUnfinished = ch.lessons.find((l) => !(progress.stars[l.id] > 0)) || ch.lessons[0];
    const bestChGrade = progress.bestKontrolniByCh?.[ch.id] || 0;

    root.innerHTML = `
      <div class="lesson-topbar">
        <button class="btn btn-soft btn-sm" id="btn-back-book">← Сва поглавља (Цела књига)</button>
        <div class="chapter-switcher-pills">
          ${BookIndex.CHAPTERS.map((c) => `
            <button class="step-tab ${c.id === ch.id ? 'active' : ''}" data-sw-ch="${c.id}">${c.icon} ${c.num}. ${c.shortTitle}</button>
          `).join('')}
        </div>
      </div>

      <section class="lesson-hero">
        <div>
          <span class="hero-tag">${ch.icon} Поглавље ${ch.num} од 6 · ${ch.lessons.length} мала дела</span>
          <h1>${ch.title}</h1>
          <p class="lead">${ch.subtitle}</p>
          <div class="hero-cta-row">
            <button class="btn btn-primary" id="ch-start-btn">🚀 Крени од дела ${nextUnfinished.chapterNum}.${nextUnfinished.partNum}</button>
            ${ch.hasKontrolni ? `<button class="btn btn-coral" id="ch-kontrolni-btn">📝 Контролни: ${ch.shortTitle}${bestChGrade ? ` (Најбоља: ${bestChGrade})` : ''}</button>` : ''}
          </div>
          <div class="hero-progress-bar-wrap" style="margin-top:16px;">
            <div class="hero-progress-head">
              <span>Напредак кроз поглавље ${ch.num}</span>
              <span>${doneCh} / ${ch.lessons.length} делова (${chPct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${chPct}%;"></div></div>
          </div>
        </div>
        <div>
          <img src="${ch.image}" alt="${ch.title}" />
        </div>
      </section>

      <div class="section-head">
        <div>
          <h2>🗺️ Мали делови поглавља „${ch.shortTitle}“</h2>
          <p>Сваки део има 3 јасне картице, живу анимацију формуле, школски пример, мини-игру и задатке са генератором нових примера!</p>
        </div>
      </div>

      <section class="lessons-grid" id="ch-lessons-grid"></section>
    `;

    root.querySelector('#btn-back-book').addEventListener('click', openHome);
    root.querySelectorAll('[data-sw-ch]').forEach((b) => b.addEventListener('click', () => openChapter(b.dataset.swCh)));
    root.querySelector('#ch-start-btn').addEventListener('click', () => openLesson(nextUnfinished.id));
    const kBtn = root.querySelector('#ch-kontrolni-btn');
    if (kBtn) kBtn.addEventListener('click', () => openKontrolni(ch.kontrolniKey));

    const grid = root.querySelector('#ch-lessons-grid');
    ch.lessons.forEach((lesson) => {
      const st = progress.stars[lesson.id] || 0;
      const card = document.createElement('article');
      card.className = `lesson-card ${st > 0 ? 'completed' : ''}`;
      card.innerHTML = `
        <div class="lesson-thumb">
          <img src="${lesson.image}" alt="${lesson.shortTitle}" loading="lazy" />
          <span class="lesson-num-badge">Део ${lesson.chapterNum}.${lesson.partNum} (${lesson.partNum}/${lesson.totalInChapter})</span>
          ${lesson.hotBadge ? `<span class="lesson-hot-badge">${lesson.hotBadge}</span>` : ''}
        </div>
        <div class="lesson-card-body">
          <h3>${lesson.shortTitle}</h3>
          <p>${lesson.subtitle}</p>
          <div class="lesson-card-tags">
            <span class="tag-chip game">${lesson.gameTag}</span>
            <span class="tag-chip quiz">🎯 ${lesson.quiz.length}+ задатака</span>
          </div>
          <div class="lesson-card-footer">
            <span class="stars-row">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</span>
            <span style="color:var(--teal-dark);">${st > 0 ? 'Понови →' : 'Започни →'}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => openLesson(lesson.id));
      grid.appendChild(card);
    });

    Translit.applyToNode(root);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ===================== LESSON VIEW ===================== */
  function openLesson(id) {
    cleanupCurrentView();
    closeMobileDrawer();
    const lesson = BookIndex.getLesson(id);
    const ch = BookIndex.getChapter(lesson.chapterId);
    expandedChapterId = ch.id;
    currentRoute = { type: 'lesson', id: lesson.id, chapterId: ch.id };
    renderSidebar();

    const prevInCh = BookIndex.getPrevInChapter(lesson.id);
    const nextInCh = BookIndex.getNextInChapter(lesson.id);
    const nextAny = BookIndex.getNextLesson(lesson.id);

    const root = document.getElementById('app-root');

    root.innerHTML = `
      <div class="lesson-topbar">
        <div class="lesson-breadcrumb">
          <button class="btn btn-soft btn-sm" id="btn-back-book">📚 Цела књига</button>
          <span class="bc-sep">›</span>
          <button class="btn btn-soft btn-sm" id="btn-back-ch">${ch.icon} ${ch.num}. ${ch.shortTitle}</button>
        </div>
        <div class="lesson-stepper">
          <button class="step-tab active" data-jump="#sec-learn">1. 📖 Научи</button>
          <button class="step-tab" data-jump="#sec-formula-anim">2. 🎬 Анимација формуле</button>
          <button class="step-tab" data-jump="#sec-game">3. 🎮 Мини-игра</button>
          <button class="step-tab" data-jump="#sec-quiz">4. 🎯 Задаци (${lesson.quiz.length}+)</button>
        </div>
      </div>

      <!-- Lesson Hero -->
      <section class="lesson-hero" id="sec-learn">
        <div>
          <span class="hero-tag">${ch.icon} Поглавље ${ch.num}: ${ch.shortTitle} · Део ${lesson.partNum} од ${lesson.totalInChapter}</span>
          <h1>${lesson.title}</h1>
          <p class="lead">${lesson.subtitle}</p>
          <div class="lesson-card-tags">
            ${lesson.formulas.map((f) => `<span class="math">${f}</span>`).join('')}
          </div>
        </div>
        <div>
          <img src="${lesson.image}" alt="${lesson.shortTitle}" />
          <p style="margin:7px 0 0;font-size:0.82rem;color:var(--ink-muted);text-align:center;font-weight:700;">
            ${lesson.imageCaption}
          </p>
        </div>
      </section>

      <!-- Bite-sized Concept Columns (3 balanced columns on HD!) -->
      <section class="concept-grid">
        ${lesson.cards.map((c) => `
          <div class="concept-card ${c.type || ''}">
            <h3><span>${c.icon}</span> ${c.title}</h3>
            ${c.html}
          </div>
        `).join('')}
      </section>

      <!-- HD Widescreen Learning Studio: Live Visual Formula Animation + Worked School Example side-by-side! -->
      <section class="learn-studio-grid" id="sec-formula-anim">
        <div class="formula-anim-studio" id="formula-anim-host"></div>

        <div class="worked-example">
          <h4>📘 ${lesson.workedExample.title}</h4>
          <p style="margin:0 0 10px;font-weight:800;">${lesson.workedExample.question}</p>
          <div class="solution-notebook">
            <div class="notebook-given">${String(lesson.workedExample.given).replace(/\n/g, '<br>')}</div>
            <div class="notebook-steps">${lesson.workedExample.steps}</div>
          </div>
        </div>
      </section>

      <!-- Interactive Mini-Game -->
      <section class="minigame-section" id="sec-game">
        <div class="minigame-head">
          <div>
            <h2>${lesson.minigame.title}</h2>
            <p style="margin:4px 0 0;color:var(--ink-soft);font-size:0.94rem;">${lesson.minigame.desc}</p>
          </div>
        </div>
        <div id="minigame-host"></div>
      </section>

      <!-- End-of-Part Quiz with Dynamic New-Problems Generator -->
      <section class="quiz-section" id="sec-quiz"></section>

      <!-- Prev / Next Navigation -->
      <div class="lesson-nav-footer">
        ${prevInCh
          ? `<button class="btn btn-soft" id="btn-prev-l">← Претходни део (${prevInCh.chapterNum}.${prevInCh.partNum})</button>`
          : `<button class="btn btn-soft" id="btn-ch-f">← Назад на поглавље ${ch.num}</button>`}
        ${nextInCh
          ? `<button class="btn btn-primary" id="btn-next-l">Следећи део (${nextInCh.chapterNum}.${nextInCh.partNum}) →</button>`
          : ch.hasKontrolni
            ? `<button class="btn btn-coral" id="btn-go-k">📝 Контролни за ${ch.shortTitle}! →</button>`
            : nextAny
              ? `<button class="btn btn-primary" id="btn-next-any">Следеће поглавље (${nextAny.chapterNum}.1) →</button>`
              : `<button class="btn btn-gold" id="btn-home-end">🏆 Назад на почетну мапу</button>`}
      </div>
    `;

    root.querySelector('#btn-back-book').addEventListener('click', openHome);
    root.querySelector('#btn-back-ch').addEventListener('click', () => openChapter(ch.id));

    root.querySelectorAll('.step-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('.step-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const target = root.querySelector(btn.dataset.jump);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const prevBtn = root.querySelector('#btn-prev-l');
    if (prevBtn) prevBtn.addEventListener('click', () => openLesson(prevInCh.id));
    const chF = root.querySelector('#btn-ch-f');
    if (chF) chF.addEventListener('click', () => openChapter(ch.id));
    const nextBtn = root.querySelector('#btn-next-l');
    if (nextBtn) nextBtn.addEventListener('click', () => openLesson(nextInCh.id));
    const goK = root.querySelector('#btn-go-k');
    if (goK) goK.addEventListener('click', () => openKontrolni(ch.kontrolniKey));
    const nextAnyBtn = root.querySelector('#btn-next-any');
    if (nextAnyBtn && nextAny) nextAnyBtn.addEventListener('click', () => openLesson(nextAny.id));
    const homeEnd = root.querySelector('#btn-home-end');
    if (homeEnd) homeEnd.addEventListener('click', openHome);

    // Mount Live Visual Formula Animation!
    const animHost = root.querySelector('#formula-anim-host');
    if (global.FormulaAnimations && animHost) {
      const animCleanup = FormulaAnimations.mountFormulaAnimation(lesson.animKey || lesson.id, animHost);
      if (animCleanup) cleanups.push(animCleanup);
      attachMobileCanvasZoom(animHost);
    }

    // Mount Mini-Game
    const mgHost = root.querySelector('#minigame-host');
    const mgCleanup = MiniGames.mountMiniGame(lesson.minigame.id, mgHost);
    if (mgCleanup) cleanups.push(mgCleanup);
    attachMobileCanvasZoom(mgHost);

    // Mount End-of-Lesson Quiz
    const qHost = root.querySelector('#sec-quiz');
    QuizEngine.renderLessonQuiz(qHost, lesson, (lessonId, stars) => {
      const prev = progress.stars[lessonId] || 0;
      if (stars > prev) {
        progress.stars[lessonId] = stars;
        saveProgress();
      }
    });

    Translit.applyToNode(root);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ===================== KONTROLNI VIEW ===================== */
  function openKontrolni(chapterKey = 'ch3') {
    cleanupCurrentView();
    closeMobileDrawer();
    const targetCh = (typeof chapterKey === 'string' && chapterKey.startsWith('ch')) ? chapterKey : 'ch3';
    currentRoute = { type: 'kontrolni', id: targetCh, chapterId: targetCh };
    expandedChapterId = targetCh;
    renderSidebar();

    const root = document.getElementById('app-root');
    Kontrolni.renderKontrolniView(root, (grade, chKey) => {
      const k = chKey || 'ch3';
      progress.bestKontrolniByCh = progress.bestKontrolniByCh || {};
      if (grade > (progress.bestKontrolniByCh[k] || 0)) {
        progress.bestKontrolniByCh[k] = grade;
      }
      if (k === 'ch3' && grade > (progress.bestKontrolni || 0)) {
        progress.bestKontrolni = grade;
      }
      saveProgress();
    }, targetCh);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ===================== INIT ===================== */
  document.addEventListener('DOMContentLoaded', () => {
    updateHeaderStats();

    const portalBtn = document.getElementById('btn-portal-back');
    if (portalBtn) portalBtn.href = getPortalUrl();
    document.getElementById('btn-home').addEventListener('click', () => { closeMobileDrawer(); openHome(); });
    document.getElementById('btn-kontrolni-top').addEventListener('click', () => { closeMobileDrawer(); openKontrolni('ch3'); });
    const mobMenuBtn = document.getElementById('btn-mobile-menu');
    const sbBackdrop = document.getElementById('sidebar-backdrop');
    if (mobMenuBtn) {
      mobMenuBtn.addEventListener('click', () => {
        const sb = document.getElementById('app-sidebar');
        if (sb && sb.classList.contains('mobile-open')) closeMobileDrawer();
        else openMobileDrawer();
      });
    }
    if (sbBackdrop) sbBackdrop.addEventListener('click', closeMobileDrawer);
    document.getElementById('btn-script-toggle').addEventListener('click', () => {
      Translit.toggleScript();
    });
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      Celebrate.toggleSound();
    });

    const isNativeHost = Boolean(window.chrome && window.chrome.webview);
    const fsBtn = document.getElementById('btn-fullscreen-toggle');
    const closeNativeBtn = document.getElementById('btn-native-close');

    if (fsBtn) {
      const supportsFs = isNativeHost || Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
      if (!supportsFs) {
        fsBtn.style.display = 'none';
      }
      fsBtn.addEventListener('click', () => {
        if (isNativeHost) {
          window.chrome.webview.postMessage('toggle-fullscreen');
        } else if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }

    if (closeNativeBtn && isNativeHost) {
      closeNativeBtn.classList.remove('hidden');
      closeNativeBtn.addEventListener('click', () => {
        window.chrome.webview.postMessage('close-app');
      });
    }

    const drawer = document.getElementById('formula-drawer');
    document.getElementById('btn-formula-sheet').addEventListener('click', () => {
      drawer.classList.toggle('hidden');
      Translit.applyToNode(drawer);
    });
    document.getElementById('drawer-close').addEventListener('click', () => {
      drawer.classList.add('hidden');
    });

    openHome();
    Translit.setScript(Translit.getScript());
  });

  global.App = {
    openHome,
    openChapter,
    openLesson,
    openKontrolni
  };
})(window);
