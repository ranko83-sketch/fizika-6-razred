/* =========================================================
   ВИШЕПОГЛАВНИ КОНТРОЛНИ ТРЕНИНГ — ЦЕЛА КЊИГА (6. РАЗРЕД)!
   • Поглавље 3 (КРЕТАЊЕ): 100% са Нађине слике + бесконачни тестови (ПОДРАЗУМЕВАНО!)
   • Поглавље 2 (МЕРЕЊА): скале, m², мензура/литри, грешке δ
   • Поглавље 4 (СИЛЕ): резултанта F_R, Хуков закон, трење, Q = m·g
   • Поглавље 5 (ГУСТИНА): g/cm³↔kg/m³, ρ=m/V, m=ρ·V, мензура
   • Поглавље 6 (ПРИТИСАК): p=F/S, p=ρgh, дубина h, хидраулична преса
   Обавезно проверава: Корак 1 (подаци/претварање) + Корак 2 (формула) + Корак 3 (број + јединица)!
   ========================================================= */
(function (global) {
  const lastPickVal = {};
  function pickNew(slotKey, arr) {
    if (!arr || arr.length === 0) return undefined;
    if (arr.length === 1) return arr[0];
    const prev = lastPickVal[slotKey];
    const candidates = prev === undefined ? arr : arr.filter((x) => JSON.stringify(x) !== prev);
    const pool = candidates.length > 0 ? candidates : arr;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    lastPickVal[slotKey] = JSON.stringify(chosen);
    return chosen;
  }

  function fmt(num) {
    const rounded = Math.round(num * 1000) / 1000;
    return String(rounded).replace('.', ',');
  }

  function parseNum(raw) {
    const cleaned = String(raw || '').trim().replace(/\s+/g, '').replace(',', '.');
    return cleaned === '' ? NaN : Number(cleaned);
  }

  function shuffleOptions(opts) {
    const arr = opts.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ===================== CHAPTER 3: КРЕТАЊЕ (EXACT PHOTO + RANDOM) ===================== */
  function buildConvertProblem(kmh) {
    const ms = Math.round((kmh / 3.6) * 100) / 100;
    return {
      num: 1,
      statement: `1. Претворити ${fmt(kmh)} km/h у m/s.`,
      step1Label: 'Корак 1 · Шта мењамо?',
      step1Options: [
        { val: 'ok', text: '1 km = 1000 m и 1 h = 3600 s (делимо са 3,6)' },
        { val: 'bad1', text: 'Множимо број са 3,6' },
        { val: 'bad2', text: 'Делимо са 60' }
      ],
      step2Label: 'Корак 2 · Формула претварања',
      step2Options: [
        { val: 'ok', text: `v = ${fmt(kmh)} · (1000 m / 3600 s) = ${fmt(kmh)} / 3,6 m/s` },
        { val: 'bad1', text: `v = ${fmt(kmh)} · 3,6 m/s` },
        { val: 'bad2', text: `v = ${fmt(kmh)} · 1000 m/s` }
      ],
      answerVal: ms,
      answerUnit: 'm/s',
      altAnswers: [],
      unitChoices: ['m/s', 'km/h', 'm', 's'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">v = ${fmt(kmh)} km/h<br>v [m/s] = ?</div><div class="notebook-steps">1 km = 1000 m, &nbsp; 1 h = 3600 s<br><span class="math">v = ${fmt(kmh)} / 3,6 m/s = <strong>${fmt(ms)} m/s</strong></span></div></div>`,
      trick: 'Из km/h у m/s УВЕК ДЕЛИШ са 3,6 — добијени број мора бити мањи!'
    };
  }

  function buildFindSpeedProblem(subj, s, t) {
    const v = Math.round((s / t) * 100) / 100;
    return {
      num: 2,
      statement: `2. ${subj} пређе пут од ${fmt(s)} m за време од ${fmt(t)} s. Колика је брзина?`,
      step1Label: 'Корак 1 · Дато и шта се тражи',
      step1Options: [
        { val: 'ok', text: `s = ${fmt(s)} m, t = ${fmt(t)} s, тражи се v = ? (јединице усклађене!)` },
        { val: 'bad1', text: `v = ${fmt(s)} m, t = ${fmt(t)} s, тражи се s = ?` },
        { val: 'bad2', text: `s = ${fmt(s)} m, v = ${fmt(t)} s, тражи се t = ?` }
      ],
      step2Label: 'Корак 2 · Изабери тачну формулу',
      step2Options: [
        { val: 'ok', text: 'v = s / t' },
        { val: 'bad1', text: 'v = s · t' },
        { val: 'bad2', text: 'v = t / s' }
      ],
      answerVal: v,
      answerUnit: 'm/s',
      altAnswers: [{ val: Math.round(v * 3.6 * 100) / 100, unit: 'km/h' }],
      unitChoices: ['m/s', 'km/h', 'm', 's'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">s = ${fmt(s)} m<br>t = ${fmt(t)} s<br>v = ?</div><div class="notebook-steps">Формула: <span class="math">v = s / t</span><br>Замена: <span class="math">v = ${fmt(s)} m / ${fmt(t)} s = <strong>${fmt(v)} m/s</strong></span></div></div>`,
      trick: 'Брзина је ПУТ кроз ВРЕМЕ (v = s / t)!'
    };
  }

  function buildFindDistanceProblem(subj, vMs, tH) {
    const vKmh = Math.round(vMs * 3.6 * 100) / 100;
    const sKm = Math.round(vKmh * tH * 100) / 100;
    const tS = Math.round(tH * 3600);
    const sM = Math.round(vMs * tS);
    return {
      num: 3,
      statement: `3. Колики ће пут прећи ${subj} крећући се сталном брзином ${fmt(vMs)} m/s за време од ${fmt(tH)} h?`,
      step1Label: 'Корак 1 · Претварање јединица (ОБАВЕЗНО!)',
      step1Options: [
        { val: 'ok', text: `v = ${fmt(vMs)} · 3,6 = ${fmt(vKmh)} km/h (или t = ${fmt(tH)} · 3600 = ${tS} s)` },
        { val: 'bad1', text: 'Не треба претварање, одмах множимо m/s и h' },
        { val: 'bad2', text: `v = ${fmt(vMs)} / 3,6 km/h` }
      ],
      step2Label: 'Корак 2 · Изабери тачну формулу',
      step2Options: [
        { val: 'ok', text: 's = v · t' },
        { val: 'bad1', text: 's = v / t' },
        { val: 'bad2', text: 's = t / v' }
      ],
      answerVal: sKm,
      answerUnit: 'km',
      altAnswers: [{ val: sM, unit: 'm' }],
      unitChoices: ['km', 'm', 'm/s', 'h'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">v = ${fmt(vMs)} m/s = ${fmt(vKmh)} km/h<br>t = ${fmt(tH)} h<br>s = ?</div><div class="notebook-steps"><span class="math">v = ${fmt(vMs)} · 3,6 = ${fmt(vKmh)} km/h</span><br><span class="math">s = v · t = ${fmt(vKmh)} · ${fmt(tH)} = <strong>${fmt(sKm)} km</strong></span> (или <strong>${sM} m</strong>)</div></div>`,
      trick: 'Прихватамо и km и m — само да су јединице усклађене!'
    };
  }

  function buildFindTimeProblem(subj, vMs, sKm) {
    const vKmh = Math.round(vMs * 3.6 * 100) / 100;
    const tH = Math.round((sKm / vKmh) * 100) / 100;
    return {
      num: 4,
      statement: `4. ${subj} лети сталном брзином ${fmt(vMs)} m/s. За колико сати прелети ${fmt(sKm)} km?`,
      step1Label: 'Корак 1 · Претварање јединица (ОБАВЕЗНО!)',
      step1Options: [
        { val: 'ok', text: `v = ${fmt(vMs)} · 3,6 = ${fmt(vKmh)} km/h (да се слаже са km и сатима!)` },
        { val: 'bad1', text: 'Не треба претварање, делимо km са m/s' },
        { val: 'bad2', text: `v = ${fmt(vMs)} / 3,6 km/h` }
      ],
      step2Label: 'Корак 2 · Изабери тачну формулу',
      step2Options: [
        { val: 'ok', text: 't = s / v' },
        { val: 'bad1', text: 't = v / s' },
        { val: 'bad2', text: 't = s · v' }
      ],
      answerVal: tH,
      answerUnit: 'h',
      altAnswers: [],
      unitChoices: ['h', 's', 'min', 'km'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">v = ${fmt(vMs)} m/s = ${fmt(vKmh)} km/h<br>s = ${fmt(sKm)} km<br>t = ?</div><div class="notebook-steps"><span class="math">v = ${fmt(vMs)} · 3,6 = ${fmt(vKmh)} km/h</span><br><span class="math">t = s / v = ${fmt(sKm)} / ${fmt(vKmh)} = <strong>${fmt(tH)} h</strong></span></div></div>`,
      trick: 'За време t пут s увек иде ГОРЕ: t = s / v!'
    };
  }

  function getCh3PhotoProblems() {
    return [
      buildConvertProblem(81),
      buildFindSpeedProblem('Путнички аутомобил', 500, 25),
      buildFindDistanceProblem('мотоциклиста', 10, 2.5),
      buildFindTimeProblem('Авион', 250, 3150)
    ];
  }

  function genCh3Random() {
    const p1 = buildConvertProblem(pickNew('ch3_p1', [36, 45, 54, 63, 72, 90, 108, 126, 144, 162]));
    const p2s = pickNew('ch3_p2', [
      { subj: 'Путнички аутомобил', s: 600, t: 30 },
      { subj: 'Аутобус', s: 450, t: 30 },
      { subj: 'Тркачки ауто', s: 800, t: 20 },
      { subj: 'Воз', s: 900, t: 36 },
      { subj: 'Теретни камион', s: 360, t: 24 },
      { subj: 'Мотоцикл', s: 500, t: 25 }
    ]);
    const p3s = pickNew('ch3_p3', [
      { subj: 'мотоциклиста', vMs: 15, tH: 2 },
      { subj: 'бициклиста', vMs: 5, tH: 3.5 },
      { subj: 'аутомобил', vMs: 20, tH: 1.5 },
      { subj: 'брод', vMs: 10, tH: 4.5 },
      { subj: 'воз', vMs: 25, tH: 2 },
      { subj: 'аутобус', vMs: 12, tH: 2.5 }
    ]);
    const p4s = pickNew('ch3_p4', [
      { subj: 'Авион', vMs: 200, sKm: 2160 },
      { subj: 'Авион', vMs: 250, sKm: 2250 },
      { subj: 'Брзи воз', vMs: 50, sKm: 450 },
      { subj: 'Авион', vMs: 150, sKm: 1890 },
      { subj: 'Млазни авион', vMs: 300, sKm: 2700 },
      { subj: 'Супербрзи воз', vMs: 100, sKm: 900 }
    ]);
    return [p1, buildFindSpeedProblem(p2s.subj, p2s.s, p2s.t), buildFindDistanceProblem(p3s.subj, p3s.vMs, p3s.tH), buildFindTimeProblem(p4s.subj, p4s.vMs, p4s.sKm)];
  }

  /* ===================== CHAPTER 2: МЕРЕЊА ===================== */
  function genCh2Exam() {
    const dim = pickNew('ch2_p1', [
      { a: 150, b: 80 }, { a: 200, b: 80 }, { a: 210, b: 100 },
      { a: 250, b: 100 }, { a: 180, b: 60 }, { a: 240, b: 80 }
    ]);
    const aCm = dim.a, bCm = dim.b;
    const sM2 = Math.round((aCm / 100) * (bCm / 100) * 100) / 100;
    const p1 = {
      num: 1,
      statement: `1. Собна врата имају странице a = ${aCm} cm и b = ${bCm} cm. Израчунај њихову површину у m².`,
      step1Label: 'Корак 1 · Претварање у метре',
      step1Options: [
        { val: 'ok', text: `a = ${fmt(aCm / 100)} m, b = ${fmt(bCm / 100)} m (или 1 m² = 10 000 cm²)` },
        { val: 'bad1', text: '1 m² = 100 cm²' },
        { val: 'bad2', text: `a = ${aCm * 100} m` }
      ],
      step2Label: 'Корак 2 · Формула површине',
      step2Options: [
        { val: 'ok', text: 'S = a · b' },
        { val: 'bad1', text: 'S = 2 · (a + b)' },
        { val: 'bad2', text: 'S = a / b' }
      ],
      answerVal: sM2, answerUnit: 'm²', altAnswers: [{ val: aCm * bCm, unit: 'cm²' }], unitChoices: ['m²', 'dm²', 'cm²', 'm'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">a = ${fmt(aCm / 100)} m<br>b = ${fmt(bCm / 100)} m<br>S = ?</div><div class="notebook-steps"><span class="math">S = a · b = ${fmt(aCm / 100)} · ${fmt(bCm / 100)} = <strong>${fmt(sM2)} m²</strong></span></div></div>`,
      trick: 'Претвори странице у метре пре множења (или подели cm² са 10 000)!'
    };

    const men = pickNew('ch2_p2', [
      { v1: 30, dv: 24 }, { v1: 40, dv: 28 }, { v1: 45, dv: 36 },
      { v1: 50, dv: 25 }, { v1: 35, dv: 45 }, { v1: 60, dv: 32 }
    ]);
    const v1 = men.v1, dv = men.dv;
    const p2 = {
      num: 2,
      statement: `2. У мензури је ${v1} mL воде. Потапањем камена ниво порасте на ${v1 + dv} mL. Колика је запремина камена?`,
      step1Label: 'Корак 1 · Однос јединица',
      step1Options: [
        { val: 'ok', text: `V₁ = ${v1} mL, V₂ = ${v1 + dv} mL и важи 1 mL = 1 cm³` },
        { val: 'bad1', text: '1 mL = 1000 cm³' },
        { val: 'bad2', text: `V = V₁ + V₂` }
      ],
      step2Label: 'Корак 2 · Формула за запремину мензуром',
      step2Options: [
        { val: 'ok', text: 'V = V₂ − V₁' },
        { val: 'bad1', text: 'V = V₂ + V₁' },
        { val: 'bad2', text: 'V = V₂ / V₁' }
      ],
      answerVal: dv, answerUnit: 'cm³', altAnswers: [{ val: dv, unit: 'mL' }], unitChoices: ['cm³', 'mL', 'L', 'm³'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">V₁ = ${v1} mL<br>V₂ = ${v1 + dv} mL<br>V = ?</div><div class="notebook-steps"><span class="math">V = V₂ − V₁ = ${v1 + dv} − ${v1} = <strong>${dv} cm³</strong></span></div></div>`,
      trick: 'Мензура: одузимаш почетни од коначног нивоа (1 mL = 1 cm³)!'
    };

    const aq = pickNew('ch2_p3', [
      { a: 4, b: 3, c: 2 }, { a: 5, b: 3, c: 2 }, { a: 5, b: 4, c: 2 },
      { a: 5, b: 4, c: 3 }, { a: 6, b: 3, c: 2 }, { a: 6, b: 4, c: 3 }
    ]);
    const aD = aq.a, bD = aq.b, cD = aq.c;
    const volL = aD * bD * cD;
    const p3 = {
      num: 3,
      statement: `3. Акваријум има димензије ${aD * 10} cm, ${bD * 10} cm и ${cD * 10} cm. Колико ЛИТАРА воде стаје у њега?`,
      step1Label: 'Корак 1 · Претварање за литре',
      step1Options: [
        { val: 'ok', text: `1 L = 1 dm³, па је a = ${aD} dm, b = ${bD} dm, c = ${cD} dm` },
        { val: 'bad1', text: '1 L = 1 cm³' },
        { val: 'bad2', text: '1 L = 1 m³' }
      ],
      step2Label: 'Корак 2 · Формула запремине квадра',
      step2Options: [
        { val: 'ok', text: 'V = a · b · c' },
        { val: 'bad1', text: 'V = a + b + c' },
        { val: 'bad2', text: 'V = a · b' }
      ],
      answerVal: volL, answerUnit: 'L', altAnswers: [{ val: volL, unit: 'dm³' }], unitChoices: ['L', 'dm³', 'cm³', 'm³'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">a = ${aD} dm<br>b = ${bD} dm<br>c = ${cD} dm<br>V = ?</div><div class="notebook-steps"><span class="math">V = ${aD} · ${bD} · ${cD} = ${volL} dm³ = <strong>${volL} L</strong></span></div></div>`,
      trick: '1 литар = 1 кубни дециметар (dm³)!'
    };

    const errSet = pickNew('ch2_p4', [
      { x: 200, dx: 4, d: 2 }, { x: 250, dx: 5, d: 2 }, { x: 500, dx: 5, d: 1 },
      { x: 100, dx: 3, d: 3 }, { x: 400, dx: 8, d: 2 }, { x: 100, dx: 4, d: 4 }
    ]);
    const p4 = {
      num: 4,
      statement: `4. Резултат мерења дужине гласи l = (${errSet.x} ± ${errSet.dx}) cm. Израчунај релативну грешку δ у процентима.`,
      step1Label: 'Корак 1 · Шта је x_sr, а шта Δx?',
      step1Options: [
        { val: 'ok', text: `l_sr = ${errSet.x} cm, апсолутна грешка Δl = ${errSet.dx} cm` },
        { val: 'bad1', text: `l_sr = ${errSet.dx} cm, Δl = ${errSet.x} cm` },
        { val: 'bad2', text: 'Релативна грешка има јединицу cm' }
      ],
      step2Label: 'Корак 2 · Формула релативне грешке',
      step2Options: [
        { val: 'ok', text: 'δ = (Δl / l_sr) · 100%' },
        { val: 'bad1', text: 'δ = (l_sr / Δl) · 100%' },
        { val: 'bad2', text: 'δ = l_sr − Δl' }
      ],
      answerVal: errSet.d, answerUnit: '%', altAnswers: [], unitChoices: ['%', 'cm', 'mm', 'm'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">l_sr = ${errSet.x} cm<br>Δl = ${errSet.dx} cm<br>δ = ?</div><div class="notebook-steps"><span class="math">δ = (${errSet.dx} / ${errSet.x}) · 100% = <strong>${fmt(errSet.d)}%</strong></span></div></div>`,
      trick: 'δ нема јединицу (изражава се у %) — мања грешка нагоре, средња вредност доле!'
    };
    return [p1, p2, p3, p4];
  }

  /* ===================== CHAPTER 4: СИЛЕ ===================== */
  function genCh4Exam() {
    const fSet = pickNew('ch4_p1', [
      { f1: 20, f2: 50, f3: 35 }, { f1: 30, f2: 60, f3: 45 }, { f1: 40, f2: 70, f3: 55 },
      { f1: 25, f2: 65, f3: 40 }, { f1: 35, f2: 55, f3: 30 }, { f1: 45, f2: 55, f3: 50 }
    ]);
    const f1 = fSet.f1, f2 = fSet.f2, f3 = fSet.f3;
    const fr = Math.abs(f1 + f2 - f3);
    const p1 = {
      num: 1,
      statement: `1. На тело дуж истог правца делују F₁ = ${f1} N и F₂ = ${f2} N удесно, а F₃ = ${f3} N улево. Колика је резултанта F_R?`,
      step1Label: 'Корак 1 · Груписање по смеровима',
      step1Options: [
        { val: 'ok', text: `Удесно: F₁ + F₂ = ${f1 + f2} N; улево (супротно): F₃ = ${f3} N` },
        { val: 'bad1', text: 'Све три силе се сабирају без обзира на смер' },
        { val: 'bad2', text: 'Све три силе се множе' }
      ],
      step2Label: 'Корак 2 · Формула резултантне силе',
      step2Options: [
        { val: 'ok', text: 'F_R = (F₁ + F₂) − F₃' },
        { val: 'bad1', text: 'F_R = F₁ + F₂ + F₃' },
        { val: 'bad2', text: 'F_R = (F₁ + F₂) / F₃' }
      ],
      answerVal: fr, answerUnit: 'N', altAnswers: [], unitChoices: ['N', 'kN', 'kg', 'm/s'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">F₁ = ${f1} N →<br>F₂ = ${f2} N →<br>F₃ = ${f3} N ←<br>F_R = ?</div><div class="notebook-steps"><span class="math">F<sub>R</sub> = (${f1} + ${f2}) − ${f3} = <strong>${fr} N</strong></span> (удесно)</div></div>`,
      trick: 'Исти смер сабираш (+), супротни одузимаш (−)!'
    };

    const spr = pickNew('ch4_p2', [
      { k: 50, dl: 4 }, { k: 100, dl: 5 }, { k: 200, dl: 8 },
      { k: 100, dl: 10 }, { k: 50, dl: 12 }, { k: 250, dl: 4 }
    ]);
    const k = spr.k, dlCm = spr.dl;
    const fSpr = Math.round(k * (dlCm / 100) * 100) / 100;
    const p2 = {
      num: 2,
      statement: `2. Опруга крутости k = ${k} N/m истегнута је за Δl = ${dlCm} cm. Колика еластична сила делује у опрузи?`,
      step1Label: 'Корак 1 · Претварање јединица',
      step1Options: [
        { val: 'ok', text: `Δl = ${dlCm} cm = ${fmt(dlCm / 100)} m (да се слаже са N/m!)` },
        { val: 'bad1', text: 'Не треба претварати cm у m' },
        { val: 'bad2', text: `Δl = ${dlCm * 100} m` }
      ],
      step2Label: 'Корак 2 · Формула еластичне силе',
      step2Options: [
        { val: 'ok', text: 'F = k · Δl' },
        { val: 'bad1', text: 'F = k / Δl' },
        { val: 'bad2', text: 'F = Δl / k' }
      ],
      answerVal: fSpr, answerUnit: 'N', altAnswers: [], unitChoices: ['N', 'N/m', 'cm', 'kg'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">k = ${k} N/m<br>Δl = ${fmt(dlCm / 100)} m<br>F = ?</div><div class="notebook-steps"><span class="math">F = k · Δl = ${k} · ${fmt(dlCm / 100)} = <strong>${fmt(fSpr)} N</strong></span></div></div>`,
      trick: 'Уз k у N/m издужење Δl УВЕК претвори у метре!'
    };

    const trSet = pickNew('ch4_p3', [
      { a1: 200, a2: 150 }, { a1: 250, a2: 200 }, { a1: 300, a2: 250 },
      { a1: 180, a2: 120 }, { a1: 220, a2: 180 }, { a1: 350, a2: 150 }
    ]);
    const a1 = trSet.a1, a2 = trSet.a2;
    const p3 = {
      num: 3,
      statement: `3. Два дечака гурају аутомобил РАВНОМЕРНО праволинијски у истом смеру силама ${a1} N и ${a2} N. Колика је сила трења?`,
      step1Label: 'Корак 1 · Услов равномерног кретања',
      step1Options: [
        { val: 'ok', text: 'Равномерно праволинијски ⇒ F_R = 0, па је F_tr = F_вучна' },
        { val: 'bad1', text: 'Сила трења је увек 0 N' },
        { val: 'bad2', text: 'Сила трења је мања од вучне силе' }
      ],
      step2Label: 'Корак 2 · Формула',
      step2Options: [
        { val: 'ok', text: 'F_tr = F₁ + F₂' },
        { val: 'bad1', text: 'F_tr = F₁ − F₂' },
        { val: 'bad2', text: 'F_tr = F₁ · F₂' }
      ],
      answerVal: a1 + a2, answerUnit: 'N', altAnswers: [], unitChoices: ['N', 'kg', 'Pa', 'm/s'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">F₁ = ${a1} N<br>F₂ = ${a2} N<br>v = const<br>F_tr = ?</div><div class="notebook-steps">Због <span class="math">F<sub>R</sub> = 0</span>:<br><span class="math">F<sub>tr</sub> = ${a1} + ${a2} = <strong>${a1 + a2} N</strong></span></div></div>`,
      trick: 'Чим пише „равномерно“ → сила трења једнака је укупној вучној сили!'
    };

    const m = pickNew('ch4_p4', [10, 20, 30, 40, 50, 60]);
    const qVal = Math.round(m * 9.81 * 100) / 100;
    const p4 = {
      num: 4,
      statement: `4. Израчунај тежину Q ученика масе m = ${m} kg који мирно стоји на поду (g = 9,81 N/kg).`,
      step1Label: 'Корак 1 · Дато и шта се тражи',
      step1Options: [
        { val: 'ok', text: `m = ${m} kg, g = 9,81 N/kg, тражи се тежина Q [N] = ?` },
        { val: 'bad1', text: 'Тежина се изражава у килограмима (kg)' },
        { val: 'bad2', text: 'g = 3,6 N/kg' }
      ],
      step2Label: 'Корак 2 · Формула за тежину',
      step2Options: [
        { val: 'ok', text: 'Q = m · g' },
        { val: 'bad1', text: 'Q = m / g' },
        { val: 'bad2', text: 'Q = g / m' }
      ],
      answerVal: qVal, answerUnit: 'N', altAnswers: [], unitChoices: ['N', 'kg', 'Pa', 'N/kg'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">m = ${m} kg<br>g = 9,81 N/kg<br>Q = ?</div><div class="notebook-steps"><span class="math">Q = m · g = ${m} · 9,81 = <strong>${fmt(qVal)} N</strong></span></div></div>`,
      trick: 'Маса је у kg, а тежина Q = m·g је СИЛА у њутнима (N)!'
    };
    return [p1, p2, p3, p4];
  }

  /* ===================== CHAPTER 5: ГУСТИНА ===================== */
  function genCh5Exam() {
    const mat = pickNew('ch5_p1', [
      { n: 'алуминијума', g: 2.7 }, { n: 'гвожђа', g: 7.8 }, { n: 'живе', g: 13.6 },
      { n: 'дрвета', g: 0.8 }, { n: 'бакра', g: 8.9 }, { n: 'леда', g: 0.9 }
    ]);
    const p1 = {
      num: 1,
      statement: `1. Претвори густину ${mat.n} од ${fmt(mat.g)} g/cm³ у основну SI јединицу kg/m³.`,
      step1Label: 'Корак 1 · Веза јединица густине',
      step1Options: [
        { val: 'ok', text: '1 g/cm³ = 1000 kg/m³ (множимо са 1000)' },
        { val: 'bad1', text: 'Делимо са 1000' },
        { val: 'bad2', text: 'Множимо са 3,6' }
      ],
      step2Label: 'Корак 2 · Поступак претварања',
      step2Options: [
        { val: 'ok', text: `ρ = ${fmt(mat.g)} · 1000 kg/m³` },
        { val: 'bad1', text: `ρ = ${fmt(mat.g)} / 1000 kg/m³` },
        { val: 'bad2', text: `ρ = ${fmt(mat.g)} · 100 kg/m³` }
      ],
      answerVal: Math.round(mat.g * 1000), answerUnit: 'kg/m³', altAnswers: [], unitChoices: ['kg/m³', 'g/cm³', 'kg', 'm³'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">ρ = ${fmt(mat.g)} g/cm³<br>ρ [kg/m³] = ?</div><div class="notebook-steps"><span class="math">ρ = ${fmt(mat.g)} · 1000 = <strong>${Math.round(mat.g * 1000)} kg/m³</strong></span></div></div>`,
      trick: 'Из g/cm³ у kg/m³ УВЕК множиш са 1000!'
    };

    const s2 = pickNew('ch5_p2', [
      { m: 540, v: 200, r: 2.7 }, { m: 390, v: 50, r: 7.8 }, { m: 160, v: 200, r: 0.8 },
      { m: 1360, v: 100, r: 13.6 }, { m: 270, v: 100, r: 2.7 }, { m: 450, v: 500, r: 0.9 }
    ]);
    const p2 = {
      num: 2,
      statement: `2. Комад метала масе m = ${s2.m} g има запремину V = ${s2.v} cm³. Израчунај његову густину.`,
      step1Label: 'Корак 1 · Дато и провера јединица',
      step1Options: [
        { val: 'ok', text: `m = ${s2.m} g, V = ${s2.v} cm³ → јединице су усклађене за g/cm³!` },
        { val: 'bad1', text: 'Морамо множити масу и запремину' },
        { val: 'bad2', text: 'Јединица густине је g · cm³' }
      ],
      step2Label: 'Корак 2 · Формула густине',
      step2Options: [
        { val: 'ok', text: 'ρ = m / V' },
        { val: 'bad1', text: 'ρ = m · V' },
        { val: 'bad2', text: 'ρ = V / m' }
      ],
      answerVal: s2.r, answerUnit: 'g/cm³', altAnswers: [{ val: Math.round(s2.r * 1000), unit: 'kg/m³' }], unitChoices: ['g/cm³', 'kg/m³', 'g', 'cm³'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">m = ${s2.m} g<br>V = ${s2.v} cm³<br>ρ = ?</div><div class="notebook-steps"><span class="math">ρ = m / V = ${s2.m} / ${s2.v} = <strong>${fmt(s2.r)} g/cm³</strong></span> (${Math.round(s2.r * 1000)} kg/m³)</div></div>`,
      trick: 'Густина је МАСА кроз ЗАПРЕМИНУ (ρ = m / V)!'
    };

    const mSet3 = pickNew('ch5_p3', [
      { r: 0.8, v: 200 }, { r: 2.7, v: 100 }, { r: 7.8, v: 100 },
      { r: 2.7, v: 200 }, { r: 7.8, v: 200 }, { r: 0.8, v: 250 }
    ]);
    const r3 = mSet3.r, v3 = mSet3.v;
    const m3 = Math.round(r3 * v3);
    const p3 = {
      num: 3,
      statement: `3. Колика је маса тела запремине V = ${v3} cm³ направљеног од материјала густине ρ = ${fmt(r3)} g/cm³?`,
      step1Label: 'Корак 1 · Шта је дато?',
      step1Options: [
        { val: 'ok', text: `ρ = ${fmt(r3)} g/cm³, V = ${v3} cm³, тражи се m [g] = ?` },
        { val: 'bad1', text: 'Тражи се запремина V' },
        { val: 'bad2', text: 'Делимо густину са запремином' }
      ],
      step2Label: 'Корак 2 · Формула за масу',
      step2Options: [
        { val: 'ok', text: 'm = ρ · V' },
        { val: 'bad1', text: 'm = ρ / V' },
        { val: 'bad2', text: 'm = V / ρ' }
      ],
      answerVal: m3, answerUnit: 'g', altAnswers: [{ val: m3 / 1000, unit: 'kg' }], unitChoices: ['g', 'kg', 'cm³', 'g/cm³'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">ρ = ${fmt(r3)} g/cm³<br>V = ${v3} cm³<br>m = ?</div><div class="notebook-steps"><span class="math">m = ρ · V = ${fmt(r3)} · ${v3} = <strong>${m3} g</strong></span></div></div>`,
      trick: 'Из троугла густине: m = ρ · V!'
    };

    const liqSet = pickNew('ch5_p4', [
      { mm: 50, v4: 100, r4: 0.8 }, { mm: 60, v4: 100, r4: 1.0 }, { mm: 50, v4: 100, r4: 1.2 },
      { mm: 70, v4: 200, r4: 0.8 }, { mm: 80, v4: 200, r4: 1.1 }, { mm: 65, v4: 100, r4: 0.9 }
    ]);
    const mm = liqSet.mm, v4 = liqSet.v4, r4 = liqSet.r4;
    const mLiq = Math.round(v4 * r4);
    const p4 = {
      num: 4,
      statement: `4. Празна мензура има масу ${mm} g, а са ${v4} cm³ течности има масу ${mm + mLiq} g. Израчунај густину течности.`,
      step1Label: 'Корак 1 · Маса саме течности (ОБАВЕЗНО!)',
      step1Options: [
        { val: 'ok', text: `m_t = m_mt − m_m = ${mm + mLiq} − ${mm} = ${mLiq} g` },
        { val: 'bad1', text: `Користимо целу масу ${mm + mLiq} g` },
        { val: 'bad2', text: `m_t = ${mm + mLiq} + ${mm} g` }
      ],
      step2Label: 'Корак 2 · Формула густине',
      step2Options: [
        { val: 'ok', text: 'ρ = m_t / V' },
        { val: 'bad1', text: 'ρ = m_t · V' },
        { val: 'bad2', text: 'ρ = V / m_t' }
      ],
      answerVal: r4, answerUnit: 'g/cm³', altAnswers: [{ val: Math.round(r4 * 1000), unit: 'kg/m³' }], unitChoices: ['g/cm³', 'kg/m³', 'g', 'cm³'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">m_m = ${mm} g<br>m_mt = ${mm + mLiq} g<br>V = ${v4} cm³<br>ρ = ?</div><div class="notebook-steps"><span class="math">m<sub>t</sub> = ${mm + mLiq} − ${mm} = ${mLiq} g</span><br><span class="math">ρ = ${mLiq} / ${v4} = <strong>${fmt(r4)} g/cm³</strong></span></div></div>`,
      trick: 'Никад не дели укупну масу са мензуром — прво одузми празну мензуру!'
    };
    return [p1, p2, p3, p4];
  }

  /* ===================== CHAPTER 6: ПРИТИСАК ===================== */
  function genCh6Exam() {
    const s1 = pickNew('ch6_p1', [
      { f: 500, sCm: 2500, ans: 2000 }, { f: 600, sCm: 2000, ans: 3000 }, { f: 400, sCm: 500, ans: 8000 },
      { f: 800, sCm: 4000, ans: 2000 }, { f: 900, sCm: 1500, ans: 6000 }, { f: 750, sCm: 2500, ans: 3000 }
    ]);
    const p1 = {
      num: 1,
      statement: `1. Сандук тежине F = ${s1.f} N ослања се на површину S = ${s1.sCm} cm². Израчунај притисак на под (у Pa).`,
      step1Label: 'Корак 1 · Претварање cm² у m² (ОБАВЕЗНО!)',
      step1Options: [
        { val: 'ok', text: `S = ${s1.sCm} / 10 000 = ${fmt(s1.sCm / 10000)} m²` },
        { val: 'bad1', text: `S = ${s1.sCm} / 100 = ${s1.sCm / 100} m²` },
        { val: 'bad2', text: 'Не треба претварати cm² у m²' }
      ],
      step2Label: 'Корак 2 · Формула притиска',
      step2Options: [
        { val: 'ok', text: 'p = F / S' },
        { val: 'bad1', text: 'p = F · S' },
        { val: 'bad2', text: 'p = S / F' }
      ],
      answerVal: s1.ans, answerUnit: 'Pa', altAnswers: [{ val: s1.ans / 1000, unit: 'kPa' }], unitChoices: ['Pa', 'kPa', 'N', 'm²'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">F = ${s1.f} N<br>S = ${fmt(s1.sCm / 10000)} m²<br>p = ?</div><div class="notebook-steps"><span class="math">p = F / S = ${s1.f} / ${fmt(s1.sCm / 10000)} = <strong>${s1.ans} Pa</strong></span></div></div>`,
      trick: 'За Pa увек претвори cm² у m² дељењем са 10 000!'
    };

    const h2Cm = pickNew('ch6_p2', [40, 50, 60, 80, 100, 120]);
    const h2 = h2Cm / 100;
    const p2Ans = Math.round(1000 * 9.81 * h2);
    const p2 = {
      num: 2,
      statement: `2. Израчунај хидростатички притисак воде (ρ = 1000 kg/m³) на дубини h = ${h2Cm} cm (g = 9,81 N/kg).`,
      step1Label: 'Корак 1 · Претварање дубине у метре',
      step1Options: [
        { val: 'ok', text: `h = ${h2Cm} cm = ${fmt(h2)} m, ρ = 1000 kg/m³, g = 9,81 N/kg` },
        { val: 'bad1', text: `Убацујемо h = ${h2Cm} cm директно` },
        { val: 'bad2', text: 'ρ_воде = 1 kg/m³' }
      ],
      step2Label: 'Корак 2 · Формула хидростатичког притиска',
      step2Options: [
        { val: 'ok', text: 'p = ρ · g · h' },
        { val: 'bad1', text: 'p = ρ / (g · h)' },
        { val: 'bad2', text: 'p = ρ · h' }
      ],
      answerVal: p2Ans, answerUnit: 'Pa', altAnswers: [{ val: p2Ans / 1000, unit: 'kPa' }], unitChoices: ['Pa', 'kPa', 'N', 'm'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">ρ = 1000 kg/m³<br>g = 9,81 N/kg<br>h = ${fmt(h2)} m<br>p = ?</div><div class="notebook-steps"><span class="math">p = 1000 · 9,81 · ${fmt(h2)} = <strong>${p2Ans} Pa</strong></span></div></div>`,
      trick: 'Дубину h увек претвори у метре (÷ 100)!'
    };

    const h3 = pickNew('ch6_p3', [2, 3, 4, 5, 6, 8]);
    const p3Given = 1000 * 10 * h3;
    const p3 = {
      num: 3,
      statement: `3. На којој дубини у води (ρ = 1000 kg/m³, g = 10 N/kg) хидростатички притисак износи ${p3Given / 1000} kPa?`,
      step1Label: 'Корак 1 · Претварање kPa у Pa',
      step1Options: [
        { val: 'ok', text: `p = ${p3Given / 1000} kPa = ${p3Given} Pa` },
        { val: 'bad1', text: `p = ${p3Given / 1000} Pa` },
        { val: 'bad2', text: '1 kPa = 100 Pa' }
      ],
      step2Label: 'Корак 2 · Формула за дубину h',
      step2Options: [
        { val: 'ok', text: 'h = p / (ρ · g)' },
        { val: 'bad1', text: 'h = p · ρ · g' },
        { val: 'bad2', text: 'h = (ρ · g) / p' }
      ],
      answerVal: h3, answerUnit: 'm', altAnswers: [{ val: h3 * 100, unit: 'cm' }], unitChoices: ['m', 'cm', 'Pa', 'kPa'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">p = ${p3Given} Pa<br>ρ = 1000 kg/m³<br>g = 10 N/kg<br>h = ?</div><div class="notebook-steps"><span class="math">h = ${p3Given} / (1000 · 10) = <strong>${h3} m</strong></span></div></div>`,
      trick: 'Прво претвори kPa у Pa (× 1000), па подели са (ρ · g)!'
    };

    const pressSet = pickNew('ch6_p4', [
      { s1: 10, mult: 15, f1: 50 }, { s1: 10, mult: 20, f1: 100 }, { s1: 20, mult: 15, f1: 120 },
      { s1: 20, mult: 25, f1: 50 }, { s1: 15, mult: 20, f1: 60 }, { s1: 10, mult: 25, f1: 80 }
    ]);
    const s1p = pressSet.s1, mult = pressSet.mult;
    const s2p = s1p * mult, f1p = pressSet.f1;
    const f2p = f1p * mult;
    const p4 = {
      num: 4,
      statement: `4. Ужи клип хидрауличне пресе има површину S₁ = ${s1p} cm², а шири S₂ = ${s2p} cm². Ако на ужи клип делује сила F₁ = ${f1p} N, колика се сила F₂ добија на ширем клипу?`,
      step1Label: 'Корак 1 · Паскалов закон за пресу',
      step1Options: [
        { val: 'ok', text: `Обе површине су у cm² (усклађене!) и важи p₁ = p₂` },
        { val: 'bad1', text: 'На ширем клипу је сила мања' },
        { val: 'bad2', text: 'Притисак на ширем клипу је већи' }
      ],
      step2Label: 'Корак 2 · Формула хидрауличне пресе',
      step2Options: [
        { val: 'ok', text: 'F₂ = F₁ · (S₂ / S₁)' },
        { val: 'bad1', text: 'F₂ = F₁ · (S₁ / S₂)' },
        { val: 'bad2', text: 'F₂ = F₁ + S₂ − S₁' }
      ],
      answerVal: f2p, answerUnit: 'N', altAnswers: [], unitChoices: ['N', 'kN', 'Pa', 'cm²'],
      fullSolutionHtml: `<div class="solution-notebook"><div class="notebook-given">S₁ = ${s1p} cm²<br>S₂ = ${s2p} cm²<br>F₁ = ${f1p} N<br>F₂ = ?</div><div class="notebook-steps"><span class="math">F₂ = ${f1p} · (${s2p} / ${s1p}) = <strong>${f2p} N</strong></span></div></div>`,
      trick: 'Колико пута већи клип (S₂/S₁), толико пута већа сила!'
    };
    return [p1, p2, p3, p4];
  }

  const EXAM_CONFIGS = {
    ch3: {
      key: 'ch3',
      tabLabel: '🚀 3. Кретање (Са слике!)',
      title: 'Контролни Тренинг: Кретање',
      tag: '🎯 100% по слици за твој контролни + нови тестови!',
      image: 'media/illus_8_kontrolni.jpg',
      hasPhotoMode: true,
      reviewLessonId: '3-3',
      reviewLabel: '📖 Понови 3.3 (Формуле & 3,6)',
      getInitial: getCh3PhotoProblems,
      generateRandom: genCh3Random
    },
    ch2: {
      key: 'ch2',
      tabLabel: '📏 2. Мерења',
      title: 'Контролни Тренинг: Величине и мерења',
      tag: '📏 Површина (m²), Мензура, Литри и Грешке мерења',
      image: 'media/ch2_measure.jpg',
      hasPhotoMode: false,
      reviewLessonId: '2-2',
      reviewLabel: '📖 Понови Поглавље 2',
      getInitial: genCh2Exam,
      generateRandom: genCh2Exam
    },
    ch4: {
      key: 'ch4',
      tabLabel: '🧲 4. Силе',
      title: 'Контролни Тренинг: Силе',
      tag: '🧲 Резултанта F_R, Хуков закон (F = k·Δl), Трење и Тежина (Q = mg)',
      image: 'media/ch4_forces.jpg',
      hasPhotoMode: false,
      reviewLessonId: '4-1',
      reviewLabel: '📖 Понови Поглавље 4',
      getInitial: genCh4Exam,
      generateRandom: genCh4Exam
    },
    ch5: {
      key: 'ch5',
      tabLabel: '🧪 5. Густина',
      title: 'Контролни Тренинг: Густина тела',
      tag: '🧪 g/cm³ ↔ kg/m³, ρ = m/V, m = ρ·V и Мерење мензуром',
      image: 'media/ch5_density.jpg',
      hasPhotoMode: false,
      reviewLessonId: '5-1',
      reviewLabel: '📖 Понови Поглавље 5',
      getInitial: genCh5Exam,
      generateRandom: genCh5Exam
    },
    ch6: {
      key: 'ch6',
      tabLabel: '🌊 6. Притисак',
      title: 'Контролни Тренинг: Притисак',
      tag: '🌊 p = F/S, Хидростатички p = ρgh, Дубина и Хидраулична преса',
      image: 'media/ch6_pressure.jpg',
      hasPhotoMode: false,
      reviewLessonId: '6-1',
      reviewLabel: '📖 Понови Поглавље 6',
      getInitial: genCh6Exam,
      generateRandom: genCh6Exam
    }
  };

  const lastStatementsByCh = {};
  function generateFresh(chKey, excludeStatements) {
    const cfg = EXAM_CONFIGS[chKey];
    if (!cfg) return [];
    const prevSet = new Set(excludeStatements || lastStatementsByCh[chKey] || []);
    let candidate = cfg.generateRandom();
    for (let attempt = 0; attempt < 8; attempt++) {
      const hasOverlap = prevSet.size > 0 && candidate.some((p) => prevSet.has(p.statement));
      if (!hasOverlap) break;
      candidate = cfg.generateRandom();
    }
    lastStatementsByCh[chKey] = candidate.map((p) => p.statement);
    return candidate;
  }

  function renderKontrolniView(root, onSaveBestGrade, initialChapterKey = 'ch3') {
    let activeKey = EXAM_CONFIGS[initialChapterKey] ? initialChapterKey : 'ch3';
    let mode = activeKey === 'ch3' ? 'photo' : 'random';
    let problems = EXAM_CONFIGS[activeKey].getInitial();
    lastStatementsByCh[activeKey] = problems.map((p) => p.statement);
    let results = {};

    function switchChapter(key) {
      activeKey = EXAM_CONFIGS[key] ? key : 'ch3';
      mode = activeKey === 'ch3' ? 'photo' : 'random';
      problems = EXAM_CONFIGS[activeKey].getInitial();
      lastStatementsByCh[activeKey] = problems.map((p) => p.statement);
      results = {};
      draw();
    }

    function draw() {
      const cfg = EXAM_CONFIGS[activeKey];
      root.innerHTML = `
        <div class="lesson-topbar">
          <button class="btn btn-soft btn-sm" id="btn-back-home">← Назад на почетну (Цела књига)</button>
          <div style="font-weight:800;color:var(--coral-dark);">📝 Контролни Тренинг · Свих 5 рачунских поглавља</div>
        </div>

        <!-- Chapter Selector Tabs for Kontrolni -->
        <div class="kontrolni-chapter-tabs">
          ${['ch3', 'ch2', 'ch4', 'ch5', 'ch6'].map((k) => `
            <button class="k-ch-tab ${k === activeKey ? 'active' : ''}" data-kch="${k}">
              ${EXAM_CONFIGS[k].tabLabel}
            </button>
          `).join('')}
        </div>

        <div class="lesson-hero">
          <div>
            <span class="hero-tag" style="background:var(--coral-light);color:var(--coral-dark);">${cfg.tag}</span>
            <h1>${cfg.title}</h1>
            <p class="lead">
              Сваки задатак се проверава <strong>корак по корак</strong> (подаци и претварање + формула + тачно решење са јединицом). Ако негде погрешиш, одмах добијаш цело школско објашњење!
            </p>
            <div class="mode-switcher">
              ${cfg.hasPhotoMode ? `<button class="btn ${mode === 'photo' ? 'btn-coral' : 'btn-soft'}" id="btn-mode-photo">📸 Задаци са твоје слике</button>` : ''}
              <button class="btn ${mode === 'random' ? 'btn-primary' : 'btn-soft'}" id="btn-mode-random">🎲 Нови контролни (други бројеви!)</button>
            </div>
          </div>
          <div>
            <img src="${cfg.image}" alt="${cfg.title}" />
          </div>
        </div>

        <div class="kontrolni-sheet">
          <div class="sheet-header">
            <div class="student-line">Име и презиме ученика: <strong>Нађа ⭐</strong> · ${cfg.title} ${cfg.hasPhotoMode && mode === 'photo' ? '(Примери са слике!)' : '(Вежбовна варијанта)'}</div>
            <div class="teacher-warning">
              ⚠️ На контролном ОБАВЕЗНО напиши цео поступак на папиру преко формула (1. Дато и претварање → 2. Формула словима → 3. Замена бројева → 4. Резултат са мерном јединицом)! Изабери сва 3 корака испод да би се решење бодовало:
            </div>
          </div>

          <div id="kontrolni-problems-host" class="kontrolni-grid"></div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:20px;padding-top:16px;border-top:2px solid var(--border);">
            <button class="btn btn-gold" id="btn-grade-all">🏆 Оцени цео контролни (Оцена 1–5)</button>
            <button class="btn btn-soft" id="btn-new-random">🔄 Генериши нови тест</button>
          </div>
          <div id="kontrolni-grade-host"></div>
        </div>
      `;

      root.querySelector('#btn-back-home').addEventListener('click', () => global.App.openHome());
      root.querySelectorAll('[data-kch]').forEach((b) => {
        b.addEventListener('click', () => switchChapter(b.dataset.kch));
      });

      const photoBtn = root.querySelector('#btn-mode-photo');
      if (photoBtn) {
        photoBtn.addEventListener('click', () => {
          mode = 'photo';
          problems = getCh3PhotoProblems();
          results = {};
          draw();
        });
      }
      const triggerRandom = () => {
        mode = 'random';
        const currentStmts = problems.map((p) => p.statement);
        problems = generateFresh(activeKey, currentStmts);
        results = {};
        draw();
      };
      root.querySelector('#btn-mode-random').addEventListener('click', triggerRandom);
      root.querySelector('#btn-new-random').addEventListener('click', triggerRandom);

      const host = root.querySelector('#kontrolni-problems-host');
      problems.forEach((p) => {
        const s1Opts = shuffleOptions(p.step1Options);
        const s2Opts = shuffleOptions(p.step2Options);
        const card = document.createElement('div');
        card.className = 'kontrolni-problem';
        card.dataset.pnum = p.num;

        card.innerHTML = `
          <p class="kp-statement">${p.statement}</p>
          <div class="step-grid">
            <div class="step-box" data-step="1">
              <label>${p.step1Label}</label>
              <select class="kp-s1">
                <option value="">— Изабери корак 1 —</option>
                ${s1Opts.map((o) => `<option value="${o.val}">${o.text}</option>`).join('')}
              </select>
            </div>
            <div class="step-box" data-step="2">
              <label>${p.step2Label}</label>
              <select class="kp-s2">
                <option value="">— Изабери формулу —</option>
                ${s2Opts.map((o) => `<option value="${o.val}">${o.text}</option>`).join('')}
              </select>
            </div>
            <div class="step-box" data-step="3">
              <label>Корак 3 · Решење и јединица</label>
              <div class="inline-pair">
                <input type="text" inputmode="decimal" class="kp-val" placeholder="Број..." />
                <select class="kp-unit no-translit">
                  ${p.unitChoices.map((u) => `<option value="${u}">${u}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button class="btn btn-primary btn-sm kp-check-btn">Провери задатак ${p.num} ✓</button>
          </div>
          <div class="kp-feedback"></div>
        `;

        const checkOne = (silentCelebration = false) => {
          const s1El = card.querySelector('.kp-s1');
          const s2El = card.querySelector('.kp-s2');
          const valEl = card.querySelector('.kp-val');
          const unitEl = card.querySelector('.kp-unit');
          const b1 = card.querySelector('[data-step="1"]');
          const b2 = card.querySelector('[data-step="2"]');
          const b3 = card.querySelector('[data-step="3"]');
          const fb = card.querySelector('.kp-feedback');

          const ok1 = s1El.value === 'ok';
          const ok2 = s2El.value === 'ok';
          const userNum = parseNum(valEl.value);
          const userUnit = unitEl.value;
          const mainTol = Math.max(0.12, Math.abs(p.answerVal) * 0.005);

          let ok3 = !Number.isNaN(userNum) && Math.abs(userNum - p.answerVal) <= mainTol && userUnit === p.answerUnit;
          if (!ok3 && p.altAnswers && p.altAnswers.length) {
            for (const alt of p.altAnswers) {
              const altTol = Math.max(0.15, Math.abs(alt.val) * 0.005);
              if (!Number.isNaN(userNum) && Math.abs(userNum - alt.val) <= altTol && userUnit === alt.unit) {
                ok3 = true;
              }
            }
          }

          [b1, b2, b3].forEach((b) => b.classList.remove('step-ok', 'step-bad'));
          b1.classList.add(ok1 ? 'step-ok' : 'step-bad');
          b2.classList.add(ok2 ? 'step-ok' : 'step-bad');
          b3.classList.add(ok3 ? 'step-ok' : 'step-bad');

          const allOk = ok1 && ok2 && ok3;
          results[p.num] = allOk;
          card.classList.toggle('solved', allOk);

          if (allOk) {
            fb.innerHTML = `
              <div class="explanation-box is-right">
                <div class="explanation-title">✅ Савршено! Сви кораци и формуле су тачни — пуни бодови на контролном!</div>
                ${p.fullSolutionHtml}
              </div>
            `;
            if (!silentCelebration) {
              Celebrate.celebrateAnswer(`Браво, Нађа! Задатак ${p.num} је за 5+!`, 'Одличан поступак са формулама и јединицама!');
            }
          } else {
            const issues = [];
            if (!ok1) issues.push('• <strong>Корак 1 (подаци / претварање јединица):</strong> провери да ли су јединице усклађене и да ли си изабрала тачан однос.');
            if (!ok2) issues.push('• <strong>Корак 2 (формула):</strong> изабрана формула није одговарајућа за тражену величину!');
            if (!ok3) {
              if (Number.isNaN(userNum)) {
                issues.push('• <strong>Корак 3 (решење):</strong> ниси уписала бројну вредност решења.');
              } else if (Math.abs(userNum - p.answerVal) <= mainTol && userUnit !== p.answerUnit) {
                issues.push(`• <strong>Корак 3 (јединица!):</strong> број <span class="math">${fmt(userNum)}</span> је тачан, али си изабрала погрешну јединицу (<span class="math">${userUnit}</span> уместо <span class="math">${p.answerUnit}</span>)!`);
              } else {
                issues.push(`• <strong>Корак 3 (рачун):</strong> добила си <span class="math">${valEl.value} ${userUnit}</span>, а тачно решење је <span class="math">${fmt(p.answerVal)} ${p.answerUnit}</span>.`);
              }
            }

            fb.innerHTML = `
              <div class="explanation-box is-wrong">
                <div class="explanation-title">💡 Хајде да поправимо грешку у задатку ${p.num}!</div>
                <div style="margin-bottom:8px;font-size:0.93rem;">${issues.join('<br>')}</div>
                <div style="font-weight:800;margin-top:8px;">📖 Комплетан тачан поступак за контролни:</div>
                ${p.fullSolutionHtml}
                <div class="explanation-trick">🌟 Трик: ${p.trick}</div>
              </div>
            `;
            if (!silentCelebration) Celebrate.playGentleHintTone();
          }
          Translit.applyToNode(fb);
          return allOk;
        };

        card.querySelector('.kp-check-btn').addEventListener('click', () => checkOne(false));
        card.querySelector('.kp-val').addEventListener('keydown', (e) => {
          if (e.key === 'Enter') checkOne(false);
        });
        card.__checkOne = checkOne;
        host.appendChild(card);
      });

      root.querySelector('#btn-grade-all').addEventListener('click', () => {
        let correctCount = 0;
        host.querySelectorAll('.kontrolni-problem').forEach((card) => {
          if (card.__checkOne(true)) correctCount++;
        });
        const gradeMap = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5 };
        const grade = gradeMap[correctCount] || 1;
        const gradeText = {
          5: '🏆 ЧИСТА ПЕТИЦА (5)! Нађа, потпуно си спремна за овај контролни!',
          4: '🌟 ВРЛО ДОБАР (4)! Још само један детаљ и биће чиста 5!',
          3: '👍 ДОБАР (3)! Погледај објашњења изнад и пробај још један тест!',
          2: '💪 ДОВОЉАН (2)! Не брини — прочитај црвене кутијице изнад, одмах ће ти бити јасно!',
          1: '💡 Хајде прво да поновимо лекцију и формуле, па се враћамо на чисту 5!'
        }[grade];

        if (onSaveBestGrade) onSaveBestGrade(grade, activeKey);

        const gHost = root.querySelector('#kontrolni-grade-host');
        gHost.innerHTML = `
          <div class="quiz-summary-panel" style="margin-top:18px;">
            <h3>📋 Оцена са пробног контролног: <span style="color:var(--coral);font-size:1.5rem;">${grade}</span> (${correctCount} / 4 задатка)</h3>
            <p style="font-weight:700;margin:6px 0 12px;">${gradeText}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-coral btn-sm" id="btn-another-exam">🎲 Пробај нови тест за вежбу!</button>
              ${correctCount < 4 ? `<button class="btn btn-soft btn-sm" id="btn-review-ch">${cfg.reviewLabel}</button>` : ''}
            </div>
          </div>
        `;
        Translit.applyToNode(gHost);

        gHost.querySelector('#btn-another-exam').addEventListener('click', () => {
          triggerRandom();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        const rBtn = gHost.querySelector('#btn-review-ch');
        if (rBtn) rBtn.addEventListener('click', () => global.App.openLesson(cfg.reviewLessonId));

        if (grade >= 4) {
          Celebrate.showVictoryModal({
            ribbon: grade === 5 ? '🏆 ОЦЕНА 5 — ЧИСТА ПЕТИЦА!' : '🌟 ОЦЕНА 4 — СЈАЈНО!',
            title: grade === 5 ? 'Браво, Нађа! Спремна си за контролни!' : 'Одличан резултат, Нађа!',
            message: gradeText,
            stars: grade === 5 ? 3 : 2,
            nextLabel: '🎲 Генериши још један тест!',
            onNext: () => {
              triggerRandom();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          });
        } else {
          Celebrate.playGentleHintTone();
        }
      });

      Translit.applyToNode(root);
    }

    draw();
  }

  global.Kontrolni = {
    renderKontrolniView,
    EXAM_CONFIGS,
    generateFresh
  };
})(window);
