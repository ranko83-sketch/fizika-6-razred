/* =========================================================
   ЦЕНТРАЛНИ РЕГИСТАР ЦЕЛЕ КЊИГЕ — ФИЗИКА 6. РАЗРЕД
   6 поглавља · 24 мала дела лекција (укључујући свих 7 делова
   поглавља 3 „Кретање“ из js/lessons-data.js без губитка података!)
   ========================================================= */
(function (global) {
  const extra = global.BOOK_EXTRA_LESSONS || {};
  const ch3Raw = global.LESSONS_DATA || [];

  // Map existing Chapter 3 (Кретање) lessons 1..7 -> '3-1'..'3-7' with full compatibility!
  const ch3Lessons = ch3Raw.map((l, idx) => ({
    ...l,
    legacyId: l.id,
    id: `3-${idx + 1}`,
    animKey: l.id, // matches FormulaAnimations 1..7 AND '3-1'..'3-7'
    chapterId: 'ch3',
    chapterNum: 3,
    partNum: idx + 1,
    totalInChapter: ch3Raw.length
  }));

  const BOOK_CHAPTERS = [
    {
      id: 'ch1',
      num: 1,
      icon: '🔭',
      color: '#0ea5a4',
      accentClass: 'ch-teal',
      shortTitle: 'Физика као наука',
      title: '1. Физика као природна наука',
      subtitle: 'Пет група физичких појава, материја (супстанције и поља), посматрање, експеримент и Галилеј.',
      image: 'media/ch1_science.jpg',
      hasKontrolni: false,
      kontrolniKey: null,
      sidebarFormulas: [
        ['Материја = Супст. + Поља', '5 група појава'],
        ['Посматрање vs Оглед', 'Вакуум']
      ],
      lessons: [extra['1-1'], extra['1-2']].filter(Boolean)
    },
    {
      id: 'ch2',
      num: 2,
      icon: '📏',
      color: '#6366f1',
      accentClass: 'ch-indigo',
      shortTitle: 'Величине и мерења',
      title: '2. Физичке величине и мерења',
      subtitle: 'SI систем, префикси, време, дужина, површина (m²), запремина (m³ / L), мензура, маса и грешке мерења.',
      image: 'media/ch2_measure.jpg',
      hasKontrolni: true,
      kontrolniKey: 'ch2',
      sidebarFormulas: [
        ['1 m² = 10 000 cm²', '1 dm³ = 1 L'],
        ['V = V₂ − V₁', 'x = x_sr ± Δx'],
        ['δ = (Δx / x_sr) · 100%', 'm, c, d, k']
      ],
      lessons: [extra['2-1'], extra['2-2'], extra['2-3'], extra['2-4']].filter(Boolean)
    },
    {
      id: 'ch3',
      num: 3,
      icon: '🚀',
      color: '#ff6b4a',
      accentClass: 'ch-coral',
      hotBadge: '🔥 АКТУЕЛНИ КОНТРОЛНИ!',
      shortTitle: 'Кретање',
      title: '3. Кретање',
      subtitle: 'Референтно тело, путања, v = s/t, магични број 3,6, вектори, графици, средња и релативна брзина + тест са слике!',
      image: 'media/illus_3_speed.jpg',
      hasKontrolni: true,
      kontrolniKey: 'ch3',
      sidebarFormulas: [
        ['v = s / t', 's = v · t'],
        ['t = s / v', '÷ 3,6 / × 3,6'],
        ['v_sr = s_ук / t_ук', 'v_r = v₁ ± v₂']
      ],
      lessons: ch3Lessons
    },
    {
      id: 'ch4',
      num: 4,
      icon: '🧲',
      color: '#f59e0b',
      accentClass: 'ch-gold',
      shortTitle: 'Силе и деловања',
      title: '4. Силе — Узајамно деловање два тела',
      subtitle: 'Њутнови закони, резултанта F_R, еластична сила (F = k·Δl), трење, гравитација и тежина (Q = mg), магнети и струја.',
      image: 'media/ch4_forces.jpg',
      hasKontrolni: true,
      kontrolniKey: 'ch4',
      sidebarFormulas: [
        ['F_R = F₁ ± F₂', 'F_R = 0 ⇔ v = const'],
        ['F = k · Δl', 'Q = m · g'],
        ['g = 9,81 N/kg', 'F_tr = F_вучна (v=const)']
      ],
      lessons: [extra['4-1'], extra['4-2'], extra['4-3'], extra['4-4'], extra['4-5']].filter(Boolean)
    },
    {
      id: 'ch5',
      num: 5,
      icon: '🧪',
      color: '#10b981',
      accentClass: 'ch-emerald',
      shortTitle: 'Густина тела',
      title: '5. Густина тела',
      subtitle: 'Троугао густине ρ = m/V, претварање g/cm³ ↔ kg/m³, средња густина, течни сендвич, пливање, тоњење и лебдење.',
      image: 'media/ch5_density.jpg',
      hasKontrolni: true,
      kontrolniKey: 'ch5',
      sidebarFormulas: [
        ['ρ = m / V', 'm = ρ · V'],
        ['V = m / ρ', '1 g/cm³ = 1000 kg/m³'],
        ['ρ_воде = 1000 kg/m³', 'ρ_t ≶ ρ_f']
      ],
      lessons: [extra['5-1'], extra['5-2']].filter(Boolean)
    },
    {
      id: 'ch6',
      num: 6,
      icon: '🌊',
      color: '#0284c7',
      accentClass: 'ch-sky',
      shortTitle: 'Притисак',
      title: '6. Притисак',
      subtitle: 'Притисак чврстих тела (p = F/S), хидростатички притисак (p = ρgh), спојени судови, Торичели, Паскалов закон и преса.',
      image: 'media/ch6_pressure.jpg',
      hasKontrolni: true,
      kontrolniKey: 'ch6',
      sidebarFormulas: [
        ['p = F / S [Pa]', 'p = ρ · g · h'],
        ['p_at = 101 325 Pa', '76 cm Hg'],
        ['F₁ / S₁ = F₂ / S₂', '1 kPa = 1000 Pa']
      ],
      lessons: [extra['6-1'], extra['6-2'], extra['6-3'], extra['6-4']].filter(Boolean)
    }
  ];

  // Flatten all 24 lessons in textbook order
  const ALL_LESSONS = [];
  BOOK_CHAPTERS.forEach((ch) => {
    ch.lessons.forEach((l) => {
      if (!l.animKey) l.animKey = l.id;
      ALL_LESSONS.push(l);
    });
  });

  function normalizeLessonId(id) {
    if (typeof id === 'number' || /^\d+$/.test(String(id))) {
      return `3-${Number(id)}`;
    }
    return String(id);
  }

  function getChapter(chId) {
    return BOOK_CHAPTERS.find((c) => c.id === chId) || BOOK_CHAPTERS[0];
  }

  function getLesson(lessonId) {
    const norm = normalizeLessonId(lessonId);
    return ALL_LESSONS.find((l) => l.id === norm) || ALL_LESSONS[0];
  }

  function getChapterOfLesson(lessonId) {
    const l = getLesson(lessonId);
    return getChapter(l.chapterId);
  }

  function getNextLesson(lessonId) {
    const norm = normalizeLessonId(lessonId);
    const idx = ALL_LESSONS.findIndex((l) => l.id === norm);
    return idx >= 0 && idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null;
  }

  function getPrevLesson(lessonId) {
    const norm = normalizeLessonId(lessonId);
    const idx = ALL_LESSONS.findIndex((l) => l.id === norm);
    return idx > 0 ? ALL_LESSONS[idx - 1] : null;
  }

  function getNextInChapter(lessonId) {
    const l = getLesson(lessonId);
    const ch = getChapter(l.chapterId);
    const idx = ch.lessons.findIndex((x) => x.id === l.id);
    return idx >= 0 && idx < ch.lessons.length - 1 ? ch.lessons[idx + 1] : null;
  }

  function getPrevInChapter(lessonId) {
    const l = getLesson(lessonId);
    const ch = getChapter(l.chapterId);
    const idx = ch.lessons.findIndex((x) => x.id === l.id);
    return idx > 0 ? ch.lessons[idx - 1] : null;
  }

  global.BookIndex = {
    CHAPTERS: BOOK_CHAPTERS,
    ALL_LESSONS,
    normalizeLessonId,
    getChapter,
    getLesson,
    getChapterOfLesson,
    getNextLesson,
    getPrevLesson,
    getNextInChapter,
    getPrevInChapter
  };
})(window);
