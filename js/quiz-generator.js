/* =========================================================
   ДИНАМИЧКИ ГЕНЕРАТОР НОВИХ ЗАДАТАКА ЗА СВИХ 24 ЛЕКЦИЈЕ!
   • Анти-дупликат механизам: прати претходне текстове и базе,
     тако да сваки клик на „🎲 Нови задаци“ мења 100% задатака!
   • Детаљан школски поступак + нула спојлера у placeholder-у!
   ========================================================= */
(function (global) {
  let genSeq = 1;
  let activeLessonId = null;
  const lastSlotChoice = {};
  const usedPoolIndices = {};
  const lastPoolBatch = {};
  const baseTextsByLesson = {};
  const lastShownTextsByLesson = {};

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Pick a random item from `arr` guaranteeing it does not repeat the previous draw for this slot
  function pickNew(slotKey, arr) {
    if (!arr || arr.length <= 1) return arr ? arr[0] : undefined;
    const key = `${activeLessonId || 'g'}:${slotKey}`;
    const prevIdx = lastSlotChoice[key];
    const candidates = [];
    for (let i = 0; i < arr.length; i++) {
      if (i !== prevIdx) candidates.push(i);
    }
    const chosenIdx = candidates[Math.floor(Math.random() * candidates.length)];
    lastSlotChoice[key] = chosenIdx;
    return arr[chosenIdx];
  }

  // Draw `count` MC items from `pool`, exhausting unused items and never repeating the immediately preceding batch
  function pickPoolDisjoint(poolKey, pool, count) {
    if (!pool || !pool.length) return [];
    const key = `${activeLessonId || 'g'}:${poolKey}`;
    const prevBatch = lastPoolBatch[key] || new Set();
    let used = usedPoolIndices[key] || new Set();

    const freshIdxs = [];
    for (let i = 0; i < pool.length; i++) {
      if (!used.has(i) && !prevBatch.has(i)) freshIdxs.push(i);
    }

    let pickedIdxs;
    if (freshIdxs.length >= count) {
      pickedIdxs = shuffle(freshIdxs).slice(0, count);
      pickedIdxs.forEach((i) => used.add(i));
    } else {
      pickedIdxs = shuffle(freshIdxs);
      const resetSet = new Set(pickedIdxs);
      const disjointRest = [];
      const fallbackRest = [];
      for (let i = 0; i < pool.length; i++) {
        if (resetSet.has(i)) continue;
        if (!prevBatch.has(i)) disjointRest.push(i);
        else fallbackRest.push(i);
      }
      const need = count - pickedIdxs.length;
      pickedIdxs = pickedIdxs.concat(shuffle(disjointRest).slice(0, need));
      if (pickedIdxs.length < count) {
        pickedIdxs = pickedIdxs.concat(shuffle(fallbackRest).slice(0, count - pickedIdxs.length));
      }
      used = new Set(pickedIdxs);
    }

    if (used.size >= pool.length) {
      used = new Set(pickedIdxs);
    }
    usedPoolIndices[key] = used;
    lastPoolBatch[key] = new Set(pickedIdxs);
    return pickedIdxs.map((i) => makeMC(pool[i]));
  }

  function seedBaseTexts(lessonId, texts) {
    baseTextsByLesson[lessonId] = Array.from(texts || []);
  }

  function fmt(num) {
    const rounded = Math.round(num * 100) / 100;
    return String(rounded).replace('.', ',');
  }

  function uid(prefix) {
    return `${prefix}_${genSeq++}_${Math.floor(Math.random() * 10000)}`;
  }

  function makeMC(q) {
    const indexed = q.options.map((text, idx) => ({ text, ok: idx === q.correctIndex }));
    const mixed = shuffle(indexed);
    return {
      id: uid('mc'),
      type: 'mc',
      text: q.text,
      options: mixed.map((x) => x.text),
      correctIndex: mixed.findIndex((x) => x.ok),
      explainRight: q.explainRight,
      explainWrong: q.explainWrong,
      trick: q.trick
    };
  }

  /* ===================== LESSON 3-1 GENERATOR (9 distinct questions, draws 4 disjoint) ===================== */
  function genLesson1() {
    const pool = [
      {
        text: 'Нађа се вози лифтом нагоре са својим ранцем на леђима. У односу на које тело ранац МИРУЈЕ?',
        options: ['У односу на Нађу и под лифта', 'У односу на спратове зграде', 'У односу на приземље', 'У односу на дрво испред зграде'],
        correctIndex: 0,
        explainRight: 'Браво! Ранац не мења свој положај у односу на Нађу и лифт — дакле у односу на њих мирује!',
        explainWrong: 'Тело <strong>мирује</strong> у односу на оно референтно тело од кога НЕ мења положај. Пошто је ранац на Нађиним леђима у лифту → мирује у односу на <strong>Нађу и под лифта</strong>.',
        trick: 'Питај се: да ли се мења растојање између ранца и тог тела? Ако НЕ — мирује!'
      },
      {
        text: 'Чамац плови низ реку. У односу на речну воду (која га носи) чамац без веслања:',
        options: ['Мирује (не мења положај у односу на воду око себе)', 'Креће се великом брзином', 'Иде узводно', 'Нема референтно тело'],
        correctIndex: 0,
        explainRight: 'Сјајно! Вода носи чамац истом брзином, па чамац у односу на саму воду мирује, док се у односу на обалу креће!',
        explainWrong: 'Када чамац слободно плута, вода га носи заједно са собом — дакле у односу на <strong>воду</strong> не мења положај (<strong>мирује</strong>), а у односу на <strong>обалу</strong> се креће!',
        trick: 'Увек пажљиво прочитај: „У односу на КОГА?“ — вода или обала дају супротан одговор!'
      },
      {
        text: 'Два авиона лете један поред другог потпуно истом брзином у истом смеру. Како изгледа други авион пилоту првог авиона?',
        options: ['Изгледа као да мирује у месту', 'Изгледа као да лети двоструко брже', 'Изгледа као да иде уназад', 'Не може се видети'],
        correctIndex: 0,
        explainRight: 'Тачно! Пошто су стално на истом међусобном растојању, један у односу на други МИРУЈУ!',
        explainWrong: 'Пошто оба авиона лете истом брзином и у истом смеру, њихов међусобни положај се НЕ мења → пилот види други авион као да <strong>мирује</strong>!',
        trick: 'Кад се два тела крећу потпуно исто, једно у односу на друго мирују!'
      },
      {
        text: 'На покретним степеницама у тржном центру стојиш мирно на једном степенику. У односу на СТЕПЕНИК ти:',
        options: ['Мирујеш', 'Крећеш се нагоре', 'Крећеш се кружно', 'Убрзаваш'],
        correctIndex: 0,
        explainRight: 'Одлично! Твој положај у односу на сам степеник на ком стојиш се не мења — дакле мирујеш!',
        explainWrong: 'У односу на <strong>под тржног центра</strong> се крећеш нагоре, али у односу на <strong>степеник</strong> на ком стојиш не мењаш положај → <strong>мирујеш</strong>!',
        trick: 'Степеник иде заједно са тобом, па је растојање између вас увек 0!'
      },
      {
        text: 'Шта је механичко кретање тела?',
        options: [
          'Промена положаја тела у односу на референтно тело током времена',
          'Само кретање машина и аутомобила',
          'Промена температуре тела током дана',
          'Повећање масе тела'
        ],
        correctIndex: 0,
        explainRight: 'Чиста петица! Тачна дефиниција механичког кретања из уџбеника!',
        explainWrong: 'По дефиницији из уџбеника: <strong>механичко кретање</strong> је <strong>промена положаја једног тела у односу на друго (референтно) тело током времена</strong>.',
        trick: 'Механичко кретање = промена ПОЛОЖАЈА + РЕФЕРЕНТНО ТЕЛО + ВРЕМЕ!'
      },
      {
        text: 'Аутобус полази са станице. Нађа седи у аутобусу, а њена мама стоји на станици. Ко се креће у односу на МАМУ?',
        options: ['И аутобус и Нађа', 'Само аутобус, а Нађа мирује', 'Само мама', 'Нико се не креће'],
        correctIndex: 0,
        explainRight: 'Браво! За маму на станици удаљавају се и аутобус и Нађа у њему!',
        explainWrong: 'Референтно тело је <strong>мама на станици</strong>. Пошто се и аутобус и Нађа удаљавају од станице, за маму се крећу <strong>и аутобус и Нађа</strong>!',
        trick: 'Увек се стави у ципеле референтног тела (маме) и погледај шта се од тебе удаљава!'
      },
      {
        text: 'Да ли је тврдња „Кућа мирује“ потпуна у физици?',
        options: [
          'Није потпуна — мора се рећи у односу на које референтно тело мирује',
          'Јесте, кућа увек апсолутно мирује у целом свемиру',
          'Јесте, јер кућа нема точкове',
          'Није, јер кућа може да падне'
        ],
        correctIndex: 0,
        explainRight: 'Сјајно! У односу на Земљу кућа мирује, али у односу на Сунце се креће заједно са Земљом!',
        explainWrong: 'У физици су и кретање и мировање <strong>релативни</strong>! Кућа мирује у односу на <strong>Земљу</strong>, али се креће у односу на <strong>Сунце</strong>.',
        trick: 'Без референтног тела реченица о кретању у физици није завршена!'
      },
      {
        text: 'Воз стоји на станици, а ти седиш у њему и кроз прозор гледаш други воз који полази поред тебе. Понекад ти се чини да се твој воз креће уназад. Зашто?',
        options: [
          'Јер смо несвесно узели суседни воз као референтно тело уместо перона',
          'Јер је ветар гурнуо наш воз',
          'Јер шине мењају облик',
          'Јер Земља стане на секунду'
        ],
        correctIndex: 0,
        explainRight: 'Мајсторски! Твоје очи су узеле други воз као референтно тело — чим погледаш у перон, видиш да наш воз мирује!',
        explainWrong: 'Ова честа оптичка варка настаје јер твој мозак као <strong>референтно тело</strong> узме суседни воз уместо непомичног перона!',
        trick: 'Увек провери поглед на земљу или зграду (непомично референтно тело)!'
      },
      {
        text: 'Спушташ се чамцем низ реку поред шуме. У односу на дрво на обали ти се крећеш, а зашто се чини да се дрвеће креће уназад?',
        options: [
          'У односу на чамац (референтно тело), обала заиста мења положај у супротном смеру',
          'Дрвеће ноћу мења место',
          'Вода зауставља време',
          'Река тече узводно'
        ],
        correctIndex: 0,
        explainRight: 'Браво! Ако за референтно тело узмеш чамац, дрво на обали мења положај уназад у односу на тебе!',
        explainWrong: 'Кретање је <strong>релативно</strong>: у односу на <strong>чамац</strong>, обала и дрвеће мењају свој положај током времена (зато „пролазе поред прозора“)!',
        trick: 'Зависи шта изабереш као референтно тело — чамац или обалу!'
      }
    ];
    return pickPoolDisjoint('l1', pool, 4);
  }

  /* ===================== LESSON 3-2 GENERATOR (5 fresh distinct questions) ===================== */
  function genLesson2() {
    const leg1 = pickNew('leg1', [220, 320, 420, 560, 640, 750, 820, 950]);
    const leg2 = pickNew('leg2', [120, 180, 240, 310, 360, 450, 520, 610]);
    const total1 = leg1 + leg2 + leg2;
    const numQ1 = {
      id: uid('l2n'),
      type: 'number',
      text: `Нађа крене од куће, пређе ${leg1} m до парка, затим се врати ${leg2} m назад по заборављену флашицу, па поново пређе ${leg2} m до парка. Колики је укупан пређени пут (у метрима)?`,
      answer: total1,
      tolerance: 0.1,
      unit: 'm',
      placeholder: 'Упиши број...',
      explainRight: `Браво! ${leg1} m + ${leg2} m + ${leg2} m = ${total1} m — пређени пут се увек сабира!`,
      explainWrong: `Пређени пут се УВЕК сабира, чак и када се враћаш назад!<br>• <span class="math">s<sub>1</sub> = ${leg1} m</span><br>• Повратак: <span class="math">s<sub>2</sub> = ${leg2} m</span><br>• Поновни одлазак: <span class="math">s<sub>3</sub> = ${leg2} m</span><br>• <strong>Укупно:</strong> <span class="math">s = ${leg1} + ${leg2} + ${leg2} = <strong>${total1} m</strong></span>.`,
      trick: 'Кораци уназад не бришу пређени пут — увек све деонице сабери!'
    };

    const kmVal = pickNew('km', [0.7, 1.3, 1.8, 2.4, 2.9, 3.6, 4.3, 5.2]);
    const mAns = Math.round(kmVal * 1000);
    const numQ2 = {
      id: uid('l2k'),
      type: 'number',
      text: `Бициклиста је прешао стазу дужине ${fmt(kmVal)} km. Колико је то метара (m)?`,
      answer: mAns,
      tolerance: 0.1,
      unit: 'm',
      placeholder: 'Упиши број...',
      explainRight: `Тачно! Пошто је 1 km = 1000 m, ${fmt(kmVal)} km = ${fmt(kmVal)} · 1000 m = ${mAns} m!`,
      explainWrong: `Један километар има тачно <strong>1000 метара</strong> (<span class="math">1 km = 1000 m</span>):<br><span class="math">s = ${fmt(kmVal)} km = ${fmt(kmVal)} · 1000 m = <strong>${mAns} m</strong></span>.`,
      trick: 'Префикс „кило“ (k) увек значи × 1000!'
    };

    const mcPool = [
      {
        text: 'Каква је путања врха казаљке на зидном сату у односу на бројчаник?',
        options: ['Кружна (кружница)', 'Праволинијска', 'Тачка', 'Изломљена права'],
        correctIndex: 0,
        explainRight: 'Браво! Врх казаљке описује савршену кружницу око центра сата!',
        explainWrong: 'Казаљка се врти око центра сата на сталном растојању → путања њеног врха је <strong>кружница</strong>.',
        trick: 'Све што се врти око осе (казаљка, вентилатор, рингишпил) има кружну путању!'
      },
      {
        text: 'Када лопту бациш косо увис ка кошу, какво је њено кретање по облику путање?',
        options: ['Криволинијско', 'Праволинијско', 'Кружно', 'Лопта мирује'],
        correctIndex: 0,
        explainRight: 'Одлично! Лопта лети по лучној (кривој) линији — то је криволинијско кретање!',
        explainWrong: 'Лопта бачена косо навише иде по луку (параболи) → <strong>криволинијско кретање</strong>.',
        trick: 'Све што лети у луку (лопта, млаз воде, скок у даљ) је криволинијско кретање!'
      },
      {
        text: 'Која од наведених ствари ЈЕСТЕ физичка величина?',
        options: ['Пређени пут (s)', 'Путања тела', 'Облик линије', 'Референтно тело'],
        correctIndex: 0,
        explainRight: 'Тачно! Пређени пут можемо измерити (у метрима), па је физичка величина — путања је само линија!',
        explainWrong: '<strong>Пређени пут (<span class="math">s</span>)</strong> је дужина дела путање и мери се у метрима → <strong>јесте физичка величина</strong>.',
        trick: 'Ако има број и јединицу (нпр. 350 m) — то је физичка величина!'
      },
      {
        text: 'Шта је основна јединица за пређени пут у Међународном систему јединица (SI)?',
        options: ['Метар (m)', 'Километар (km)', 'Центиметар (cm)', 'Секунда (s)'],
        correctIndex: 0,
        explainRight: 'Браво! Основна SI јединица за дужину и пређени пут је метар (m)!',
        explainWrong: 'У SI систему основна јединица за дужину и пређени пут је <strong>метар (<span class="math">m</span>)</strong>.',
        trick: 'SI основне јединице: пут → m, време → s, брзина → m/s!'
      },
      {
        text: 'Нађа крене са старта, истрчи један пун круг атлетске стазе дужине 400 m и врати се тачно на старт. Колики је њен пређени пут?',
        options: ['400 m (пређени пут је дужина пређене линије)', '0 m јер се вратила на старт', '200 m', '100 m'],
        correctIndex: 0,
        explainRight: 'Браво! Чак и кад се вратиш на старт, пређени пут је укупна дужина коју су твоје патике прешле (400 m)!',
        explainWrong: '<strong>Пређени пут</strong> је дужина дела путање коју тело заиста пређе — никад се не поништава повратком на почетак → <strong>400 m</strong>!',
        trick: 'Пређени пут је оно што бројач корака/километража забележи — само расте!'
      },
      {
        text: 'Да ли малог мрава који прелази двориште од 10 метара можемо сматрати МАТЕРИЈАЛНОМ ТАЧКОМ?',
        options: ['Да, јер су димензије мрава занемарљиве у поређењу са 10 метара', 'Не, мрав је сувише лаган', 'Не, само се планете сматрају материјалном тачком', 'Само док спава'],
        correctIndex: 0,
        explainRight: 'Сјајно! Величина мрава (неколико mm) занемарљива је према 10 m, па га можемо замислити као тачку!',
        explainWrong: 'Тело посматрамо као <strong>материјалну тачку</strong> увек када су његове димензије занемарљиве према растојању које прелази!',
        trick: 'Чак и воз од 150 m на путу Београд–Ниш (240 km) јесте материјална тачка!'
      },
      {
        text: 'Скијаш се спушта вијугавом слалом-стазом низ планину и оставља траг у снегу. Шта представља тај траг у снегу?',
        options: ['Путању (трајекторију) скијаша', 'Материјалну тачку', 'Време спуштања', 'Масу скијаша'],
        correctIndex: 0,
        explainRight: 'Тачно! Видљиви траг у снегу, траг креди по табли или млаз авиона приказују путању!',
        explainWrong: 'Линија коју тело опише при кретању зове се <strong>путања (трајекторија)</strong> — дужина тог трага је <em>пређени пут</em>!',
        trick: 'Траг скија у снегу = путања; колико метара има траг = пређени пут!'
      }
    ];

    return [numQ1, ...pickPoolDisjoint('l2mc', mcPool, 3), numQ2];
  }

  /* ===================== LESSON 3-3 GENERATOR (5 fresh computational questions) ===================== */
  function genLesson3() {
    const modeConv = pickNew('cdir', ['toMs1', 'toKmh', 'toMs2']);
    let q1;
    if (modeConv !== 'toKmh') {
      const kmh = pickNew('kmh', [18, 27, 36, 45, 54, 63, 72, 90, 99, 108, 126, 144, 162, 180]);
      const ms = Math.round((kmh / 3.6) * 100) / 100;
      q1 = {
        id: uid('l3c1'),
        type: 'number',
        text: `📝 Претвори ${fmt(kmh)} km/h у m/s.`,
        answer: ms,
        tolerance: 0.06,
        unit: 'm/s',
        placeholder: 'Упиши број...',
        explainRight: `Сјајно! ${fmt(kmh)} / 3,6 = ${fmt(ms)} m/s!`,
        explainWrong: `Када претвараш из <span class="math">km/h</span> у <span class="math">m/s</span>, делиш са <span class="math">3,6</span>:<br><span class="math">v = ${fmt(kmh)} · 1000 m / 3600 s = ${fmt(kmh)} / 3,6 = <strong>${fmt(ms)} m/s</strong></span>.`,
        trick: 'Из km/h у m/s УВЕК ДЕЛИШ са 3,6 — резултат је мањи број!'
      };
    } else {
      const ms = pickNew('ms', [4, 5, 8, 12, 15, 20, 25, 30, 35, 40, 45, 50]);
      const kmh = Math.round(ms * 3.6 * 100) / 100;
      q1 = {
        id: uid('l3c2'),
        type: 'number',
        text: `📝 Претвори ${fmt(ms)} m/s у km/h.`,
        answer: kmh,
        tolerance: 0.1,
        unit: 'km/h',
        placeholder: 'Упиши број...',
        explainRight: `Одлично! ${fmt(ms)} · 3,6 = ${fmt(kmh)} km/h!`,
        explainWrong: `Када претвараш из <span class="math">m/s</span> у <span class="math">km/h</span>, множиш са <span class="math">3,6</span>:<br><span class="math">v = ${fmt(ms)} · 3,6 km/h = <strong>${fmt(kmh)} km/h</strong></span>.`,
        trick: 'Из m/s у km/h УВЕК МНОЖИШ са 3,6 — резултат је већи број!'
      };
    }

    const p2 = pickNew('v2', [
      { subj: 'Аутобус', s: 600, t: 30 },
      { subj: 'Тркачки аутомобил', s: 750, t: 25 },
      { subj: 'Воз', s: 900, t: 36 },
      { subj: 'Бициклиста', s: 240, t: 30 },
      { subj: 'Атлетичар', s: 200, t: 25 },
      { subj: 'Путнички аутомобил', s: 450, t: 18 },
      { subj: 'Скутер', s: 360, t: 24 },
      { subj: 'Трамвај', s: 540, t: 45 },
      { subj: 'Мотоцикл', s: 840, t: 28 }
    ]);
    const v2 = p2.s / p2.t;
    const q2 = {
      id: uid('l3v'),
      type: 'number',
      text: `📝 ${p2.subj} пређе пут од ${p2.s} m за време од ${p2.t} s. Колика је његова брзина (у m/s)?`,
      answer: v2,
      tolerance: 0.05,
      unit: 'm/s',
      placeholder: 'Упиши број...',
      explainRight: `Браво! v = s / t = ${p2.s} m / ${p2.t} s = ${fmt(v2)} m/s!`,
      explainWrong: `Решавамо преко формуле:<br>• <strong>Дато:</strong> <span class="math">s = ${p2.s} m</span>, <span class="math">t = ${p2.t} s</span>, <span class="math">v = ?</span><br>• <strong>Формула:</strong> <span class="math">v = s / t</span><br>• <strong>Замена:</strong> <span class="math">v = ${p2.s} m / ${p2.t} s = <strong>${fmt(v2)} m/s</strong></span>.`,
      trick: 'v = s / t (пут горе, време доле)!'
    };

    const p3 = pickNew('s3', [
      { subj: 'мотоциклиста', vMs: 15, tH: 2 },
      { subj: 'бициклиста', vMs: 5, tH: 3.5 },
      { subj: 'аутомобил', vMs: 20, tH: 1.5 },
      { subj: 'мотоциклиста', vMs: 25, tH: 2 },
      { subj: 'брод', vMs: 10, tH: 4.5 },
      { subj: 'аутобус', vMs: 15, tH: 3 },
      { subj: 'воз', vMs: 30, tH: 2.5 },
      { subj: 'трактор', vMs: 5, tH: 4 },
      { subj: 'камион', vMs: 20, tH: 3.5 }
    ]);
    const v3Kmh = Math.round(p3.vMs * 3.6 * 100) / 100;
    const s3Km = Math.round(v3Kmh * p3.tH * 100) / 100;
    const q3 = {
      id: uid('l3s'),
      type: 'number',
      text: `📝 Колики ће пут (у km) прећи ${p3.subj} крећући се сталном брзином ${p3.vMs} m/s за време од ${fmt(p3.tH)} h?`,
      answer: s3Km,
      tolerance: 0.1,
      unit: 'km',
      placeholder: 'Упиши број...',
      explainRight: `Мајсторски! ${p3.vMs} m/s = ${fmt(v3Kmh)} km/h → s = ${fmt(v3Kmh)} · ${fmt(p3.tH)} = ${fmt(s3Km)} km!`,
      explainWrong: `Пази на мешане јединице (<span class="math">m/s</span> и <span class="math">h</span>)! Прво претворимо брзину у <span class="math">km/h</span>:<br>• <span class="math">v = ${p3.vMs} · 3,6 km/h = ${fmt(v3Kmh)} km/h</span><br>• <strong>Формула:</strong> <span class="math">s = v · t</span><br>• <strong>Замена:</strong> <span class="math">s = ${fmt(v3Kmh)} km/h · ${fmt(p3.tH)} h = <strong>${fmt(s3Km)} km</strong></span>.`,
      trick: 'Чим видиш m/s и h заједно — ПРВО претвори брзину у km/h (× 3,6)!'
    };

    const p4 = pickNew('t4', [
      { subj: 'Авион', vMs: 200, sKm: 2160 },
      { subj: 'Авион', vMs: 250, sKm: 2250 },
      { subj: 'Брзи воз', vMs: 50, sKm: 450 },
      { subj: 'Авион', vMs: 200, sKm: 2880 },
      { subj: 'Авион', vMs: 150, sKm: 1890 },
      { subj: 'Авион', vMs: 250, sKm: 1800 },
      { subj: 'Аутомобил', vMs: 25, sKm: 270 },
      { subj: 'Хеликоптер', vMs: 50, sKm: 630 }
    ]);
    const v4Kmh = Math.round(p4.vMs * 3.6 * 100) / 100;
    const t4H = Math.round((p4.sKm / v4Kmh) * 100) / 100;
    const q4 = {
      id: uid('l3t'),
      type: 'number',
      text: `📝 ${p4.subj} се креће сталном брзином ${p4.vMs} m/s. За колико сати (h) пређе пут од ${p4.sKm} km?`,
      answer: t4H,
      tolerance: 0.05,
      unit: 'h',
      placeholder: 'Упиши број...',
      explainRight: `Чиста петица! ${p4.vMs} m/s = ${fmt(v4Kmh)} km/h → t = ${p4.sKm} / ${fmt(v4Kmh)} = ${fmt(t4H)} h!`,
      explainWrong: `Пошто је пут у <span class="math">km</span> и траже се сати (<span class="math">h</span>), претварамо брзину у <span class="math">km/h</span>:<br>• <span class="math">v = ${p4.vMs} · 3,6 = ${fmt(v4Kmh)} km/h</span><br>• <strong>Формула:</strong> <span class="math">t = s / v</span><br>• <strong>Замена:</strong> <span class="math">t = ${p4.sKm} km / (${fmt(v4Kmh)} km/h) = <strong>${fmt(t4H)} h</strong></span>.`,
      trick: 'За време t пут s увек иде ГОРЕ, а брзина v ДОЛЕ: t = s / v!'
    };

    const p5 = pickNew('m5', [
      { subj: 'Тркач', sKm: 3, min: 15 },
      { subj: 'Бициклиста', sKm: 4, min: 20 },
      { subj: 'Бициклиста', sKm: 9, min: 30 },
      { subj: 'Скутер', sKm: 15, min: 30 },
      { subj: 'Аутобус', sKm: 10, min: 15 },
      { subj: 'Комби', sKm: 12, min: 20 },
      { subj: 'Возило', sKm: 18, min: 15 },
      { subj: 'Електрични тротинет', sKm: 6, min: 15 }
    ]);
    const v5Kmh = Math.round((p5.sKm / (p5.min / 60)) * 100) / 100;
    const q5 = {
      id: uid('l3m'),
      type: 'number',
      text: `${p5.subj} пређе пут од ${p5.sKm} km за ${p5.min} минута. Колика је његова брзина у km/h?`,
      answer: v5Kmh,
      tolerance: 0.1,
      unit: 'km/h',
      placeholder: 'Упиши број...',
      explainRight: `Сјајно! ${p5.min} min = ${fmt(p5.min / 60)} h, па је v = ${p5.sKm} / (${p5.min}/60) = ${fmt(v5Kmh)} km/h!`,
      explainWrong: `Прво претвори минуте у сате (<span class="math">1 h = 60 min</span>):<br>• <span class="math">t = ${p5.min} min = ${p5.min}/60 h</span><br>• <span class="math">v = s / t = ${p5.sKm} km / (${p5.min}/60 h) = <strong>${fmt(v5Kmh)} km/h</strong></span>.`,
      trick: '15 min = 1/4 сата (×4), 20 min = 1/3 сата (×3), 30 min = 1/2 сата (×2)!'
    };

    return [q1, q2, q3, q4, q5];
  }

  /* ===================== LESSON 3-4 GENERATOR (5 distinct questions) ===================== */
  function genLesson4() {
    const scale = pickNew('sc', [
      { perCm: 4, l1: 2, v2: 12 },
      { perCm: 5, l1: 2, v2: 15 },
      { perCm: 6, l1: 1.5, v2: 18 },
      { perCm: 10, l1: 2, v2: 35 },
      { perCm: 20, l1: 2, v2: 50 },
      { perCm: 8, l1: 2.5, v2: 32 },
      { perCm: 3, l1: 3, v2: 15 }
    ]);
    const v1 = scale.perCm * scale.l1;
    const l2 = scale.v2 / scale.perCm;
    const qScale = {
      id: uid('l4sc'),
      type: 'number',
      text: `На цртежу вектор брзине од ${fmt(v1)} m/s има дужину ${fmt(scale.l1)} cm. Колику дужину (у cm) на истој слици има вектор брзине од ${fmt(scale.v2)} m/s?`,
      answer: l2,
      tolerance: 0.05,
      unit: 'cm',
      placeholder: 'Упиши број...',
      explainRight: `Браво! 1 cm представља ${scale.perCm} m/s, па ${scale.v2} m/s има дужину ${scale.v2} / ${scale.perCm} = ${fmt(l2)} cm!`,
      explainWrong: `Прво нађи размеру:<br>• <span class="math">${fmt(v1)} / ${fmt(scale.l1)} = ${scale.perCm} m/s</span> по 1 cm.<br>• За <span class="math">${scale.v2} m/s</span>: <span class="math">${scale.v2} / ${scale.perCm} = <strong>${fmt(l2)} cm</strong></span>!`,
      trick: 'Увек прво израчунај колико m/s представља 1 cm!'
    };

    const baseV = pickNew('bv', [8, 10, 12, 15, 20, 25]);
    const kVal = pickNew('kv', [-0.5, -1.5, -2, -0.4, 0.5, 2, -3]);
    const dirs = pickNew('dirs', [
      ['исток–запад', 'запад–исток'],
      ['север–југ', 'југ–север'],
      ['лево–десно', 'десно–лево'],
      ['југ–север', 'север–југ']
    ]);
    const newInt = Math.round(Math.abs(kVal) * baseV * 10) / 10;
    const newDir = kVal < 0 ? dirs[1] : dirs[0];
    const wrongDir = kVal < 0 ? dirs[0] : dirs[1];

    const qMult = makeMC({
      text: `Вектор <span class="vec">v</span> има интензитет ${baseV} m/s и смер ${dirs[0]}. Шта представља вектор ${fmt(kVal)}<span class="vec">v</span>?`,
      options: [
        `Интензитет ${fmt(newInt)} m/s, смер ${newDir}`,
        `Интензитет ${fmt(newInt)} m/s, смер ${wrongDir}`,
        `Интензитет −${fmt(newInt)} m/s, смер ${dirs[0]}`,
        `Интензитет ${baseV} m/s, смер ${newDir}`
      ],
      correctIndex: 0,
      explainRight: `Тачно! Интензитет је ${fmt(Math.abs(kVal))} · ${baseV} = ${fmt(newInt)} m/s, а знак ${kVal < 0 ? 'минус ОБРЋЕ смер' : 'плус ЧУВА исти смер'}!`,
      explainWrong: `• Интензитет је увек позитиван: <span class="math">${fmt(Math.abs(kVal))} · ${baseV} m/s = <strong>${fmt(newInt)} m/s</strong></span>.<br>• ${kVal < 0 ? `Због знака <strong>минус (−)</strong>, смер се обрће у <strong>${newDir}</strong>!` : `Пошто је број позитиван, смер остаје <strong>${newDir}</strong>!`}`,
      trick: 'Минус испред вектора значи ОКРЕНИ СТРЕЛИЦУ, а интензитет је увек позитиван број!'
    });

    const mcPool = [
      {
        text: 'Која од следећих величина је СКАЛАРНА (није вектор)?',
        options: ['Време (t) и пређени пут (s)', 'Вектор брзине (<span class="vec">v</span>)', 'Релативна брзина (<span class="vec">v</span>_r)', 'Све су векторске'],
        correctIndex: 0,
        explainRight: 'Одлично! Време, маса, запремина, температура и пређени пут су скаларне величине!',
        explainWrong: '<strong>Скаларне величине</strong> имају само број и јединицу мере: <strong>време, маса, пређени пут, запремина, температура</strong>.',
        trick: 'Да ли има смисла рећи „5 секунди ка северу“? НЕ! Значи време је скалар!'
      },
      {
        text: 'Када аутомобил скреће у кривини сталним интензитетом 50 km/h, да ли се мења његов ВЕКТОР брзине <span class="vec">v</span>?',
        options: [
          'Да — мењају се правац и смер вектора брзине (дуж тангенте)',
          'Не — јер је број 50 km/h исти',
          'Вектор брзине не постоји у кривини',
          'Мења се само јединица мере'
        ],
        correctIndex: 0,
        explainRight: 'Сјајно! Вектор чине интензитет, правац И смер — чим скренеш, вектор брзине се променио!',
        explainWrong: 'У кривини се стално мења правац тангенте → <strong>вектор брзине се мења</strong>!',
        trick: 'У кривини се мења правац тангенте → вектор брзине се увек мења!'
      },
      {
        text: 'Два аутомобила иду један другом у сусрет истом брзином од 60 km/h. Да ли су њихови ВЕКТОРИ брзина једнаки?',
        options: [
          'Нису — имају исти интензитет и правац, али СУПРОТАН смер!',
          'Јесу — јер оба имају 60 km/h',
          'Нису — јер имају различите масе',
          'Јесу — јер су на истом путу'
        ],
        correctIndex: 0,
        explainRight: 'Браво! Исти интензитет, исти правац, али супротан смер → вектори су супротни (<span class="vec">v</span>₁ = −<span class="vec">v</span>₂)!',
        explainWrong: 'За једнаке векторе потребни су исти интензитет, исти правац И <strong>исти смер</strong>.',
        trick: 'Једнаки вектори = исте дужине + паралелни + показују на ИСТУ страну!'
      },
      {
        text: 'Два паралелна ауто-пута воде паралелно, а на оба возе аутомобили брзином 80 km/h ка ИСТОКУ. Шта важи за њихове векторе брзине?',
        options: [
          'Једнаки су — имају исти интензитет, паралелне правце и ИСТИ смер',
          'Супротни су',
          'Нису упоредиви јер нису на истој траци',
          'Збир им је 0'
        ],
        correctIndex: 0,
        explainRight: 'Тачно! Вектор смеш паралелно померити: исти интензитет + исти правац + исти смер = ЈЕДНАКИ вектори!',
        explainWrong: 'Ако су правци паралелни, смерови исти, а интензитети једнаки — ти вектори су <strong>једнаки</strong> чак и кад нису на истој правој!',
        trick: 'Иста дужина + паралелност + исти стреличасти врх = исти вектор!'
      },
      {
        text: 'Шта показује СТРЕЛИЦА (врх) при цртању вектора брзине?',
        options: ['Смер кретања тела', 'Дужину путање у километрима', 'Време кретања', 'Масу тела'],
        correctIndex: 0,
        explainRight: 'Одлично! Носач линије је правац, дужина представља интензитет, а стрелица показује СМЕР!',
        explainWrong: 'Код вектора: дужина цртежа је <strong>интензитет</strong>, носач (права линија) је <strong>правац</strong>, а врх стрелице је <strong>смер</strong>!',
        trick: 'Дуж без стрелице има само правац — стрелица бира један од 2 смера!'
      },
      {
        text: 'Како се зове права која додирује криву путању само у једној тачки и показује правац брзине у том тренутку?',
        options: ['Тангента на путању', 'Дијагонала квадрата', 'Обим круга', 'Тежишна дуж'],
        correctIndex: 0,
        explainRight: 'Браво! Тренутна брзина у кривини увек је усмерена дуж тангенте на путању!',
        explainWrong: 'Вектор брзине у свакој тачки криволинијске путање има правац <strong>тангенте</strong> на путању у тој тачки.',
        trick: 'Тангента = „додирује“ криву у једној тачки и показује куда тело наставља да одлети!'
      }
    ];

    return [qScale, qMult, ...pickPoolDisjoint('l4mc', mcPool, 3)];
  }

  /* ===================== LESSON 3-5 GENERATOR (4 fresh questions) ===================== */
  function genLesson5() {
    const v1 = pickNew('v1', [2, 3, 4, 5, 6, 8, 9]);
    const min1 = pickNew('m1', [2, 3, 4, 5, 10, 12]);
    const tSec1 = min1 * 60;
    const sAns1 = v1 * tSec1;
    const q1 = {
      id: uid('l5a'),
      type: 'number',
      text: `На v(t) графику хоризонтална права стоји на константној брзини v = ${v1} m/s. Колики пут (у метрима) тело пређе за ${min1} минута?`,
      answer: sAns1,
      tolerance: 1,
      unit: 'm',
      placeholder: 'Упиши број...',
      explainRight: `Браво! t = ${min1} min = ${tSec1} s, па површина испод v–t графика даје s = ${v1} · ${tSec1} = ${sAns1} m!`,
      explainWrong: `Прво претвори минуте у секунде, па израчунај површину правоугаоника испод графика (<span class="math">s = v · t</span>):<br>• <span class="math">t = ${min1} · 60 s = ${tSec1} s</span><br>• <span class="math">s = ${v1} m/s · ${tSec1} s = <strong>${sAns1} m</strong></span>.`,
      trick: 'Површина правоугаоника испод v–t графика је увек једнака пређеном путу s!'
    };

    const tPt = pickNew('tp', [3, 4, 5, 6, 8, 10, 12]);
    const vPt = pickNew('vp', [3, 4, 5, 6, 7, 9, 11]);
    const sPt = tPt * vPt;
    const q2 = {
      id: uid('l5s'),
      type: 'number',
      text: `На s(t) графику равномерног кретања коса права креће из (0, 0) и пролази кроз тачку t = ${tPt} s, s = ${sPt} m. Колика је брзина тела (у m/s)?`,
      answer: vPt,
      tolerance: 0.05,
      unit: 'm/s',
      placeholder: 'Упиши број...',
      explainRight: `Одлично! Са s(t) графика очитамо тачку (${tPt} s, ${sPt} m) → v = s / t = ${sPt} / ${tPt} = ${vPt} m/s!`,
      explainWrong: `За равномерно кретање са <span class="math">s(t)</span> графика само поделимо очитани пут са очитаним временом:<br>• <span class="math">v = s / t = ${sPt} m / ${tPt} s = <strong>${vPt} m/s</strong></span>!`,
      trick: 'Са s–t графика брзину налазиш дељењем висине (s) са ширином (t)!'
    };

    const mcPool = [
      {
        text: 'На v(t) графику линија лежи тачно НА ХОРИЗОНТАЛНОЈ t-оси (висина 0) од 3. до 6. секунде. Шта тело ради тада?',
        options: ['Тело мирује (v = 0)', 'Тело се креће равномерно', 'Тело убрзава', 'Тело иде уназад'],
        correctIndex: 0,
        explainRight: 'Тачно! Кад је на v(t) графику висина 0, брзина је v = 0 — тело мирује!',
        explainWrong: 'На <span class="math">v(t)</span> графику вертикална оса показује брзину. На самој <span class="math">t</span>-оси је <span class="math">v = 0</span> → <strong>тело мирује</strong>!',
        trick: 'На v–t графику: на самој оси = стоји (v=0), изнад осе = креће се равномерно!'
      },
      {
        text: 'Шта се у физици УВЕК наноси на хоризонталну (x) осу код s–t и v–t графика?',
        options: ['Време (t)', 'Брзина (v)', 'Пређени пут (s)', 'Маса (m)'],
        correctIndex: 0,
        explainRight: 'Браво! Време t увек иде на хоризонталну осу!',
        explainWrong: 'Независна променљива <strong>време (<span class="math">t</span>)</strong> увек се наноси на <strong>хоризонталну осу</strong>!',
        trick: 'Време тече с лева надесно — зато је t увек на хоризонталној оси!'
      },
      {
        text: 'Како на s(t) графику изгледа кретање тела које се креће равномерно, па затим СТАНЕ да се одмори?',
        options: [
          'Прво коса права нагоре, а затим хоризонтална (равна) права',
          'Прво хоризонтална права, а затим вертикална',
          'Све време је коса права без прекида',
          'Пада назад на нулу'
        ],
        correctIndex: 0,
        explainRight: 'Сјајно! Док се креће пут расте (коса права), а док стоји пут мирује на истој висини (хоризонтална права)!',
        explainWrong: 'Док се креће пут расте (<strong>коса права нагоре</strong>); док одмара пут остаје исти (<strong>хоризонтална права</strong>)!',
        trick: 'На s–t графику: узбрдо = иде, равно = стоји (пауза)!'
      },
      {
        text: 'На s(t) графику нацртана су два тркача из истог старта: црвена права је мање нагнута (блажа), а зелена је СТРМИЈА. Ко је бржи?',
        options: [
          'Тркач са стрмијом (зеленом) правом, јер за исто време пређе већи пут',
          'Тркач са блажом (црвеном) правом',
          'Иду истом брзином',
          'Не може се знати са графика'
        ],
        correctIndex: 0,
        explainRight: 'Браво! Стрмија права на s(t) графику увек значи већу брзину!',
        explainWrong: 'На <span class="math">s(t)</span> графику нагиб праве представља брзину — <strong>стрмија права = већа брзина</strong>!',
        trick: 'Што се линија брже пење увис на s–t графику, тело је БРЖЕ!'
      },
      {
        text: 'Ауто вози 40 km/h, а бицикл 15 km/h на истом v(t) графику (оба равномерно). Како изгледају њихове хоризонталне линије?',
        options: [
          'Линија аута је хоризонтална и постављена ВИШЕ (на 40) од линије бицикла (на 15)',
          'Линија аута иде вертикално право увис',
          'Обе се налазе на истој висини',
          'Линија бицикла је виша од линије аута'
        ],
        correctIndex: 0,
        explainRight: 'Одлично! Оба возе равномерно (хоризонталне праве), али већа брзина стоји на већој висини v-осе!',
        explainWrong: 'На <span class="math">v(t)</span> графику равномерно кретање даје <strong>хоризонталну праву</strong> на висини те брзине → 40 је више од 15!',
        trick: 'v(t) график равномерног кретања = равна полица на висини брзине!'
      },
      {
        text: 'На v(t) графику два различита возила: како упоредити које је прешло ВЕЋИ пут за 5 секунди?',
        options: [
          'Поредимо површине правоугаоника испод њихових линија до t = 5 s (већа површина = већи пут)',
          'Само меримо дужину t-осе',
          'Одузмемо њихове масе',
          'Пут не може да се види на v(t) графику'
        ],
        correctIndex: 0,
        explainRight: 'Мајсторски! Површина испод v(t) графика директно је једнака пређеном путу!',
        explainWrong: 'Геометријски трик: <span class="math">s = v · t</span> је баш формула за <strong>површину правоугаоника</strong> испод v(t) линије!',
        trick: 'На v–t графику: Пут s = Површина испод линије!'
      }
    ];

    return [q1, q2, ...pickPoolDisjoint('l5mc', mcPool, 2)];
  }

  /* ===================== LESSON 3-6 GENERATOR (5 fresh distinct questions) ===================== */
  function genLesson6() {
    const p1 = pickNew('avg1', [
      { s: 300, tDrive: 4, pCount: 2, pEach: 1 }, // 300 / 6 = 50
      { s: 480, tDrive: 6, pCount: 2, pEach: 1 }, // 480 / 8 = 60
      { s: 360, tDrive: 5, pCount: 1, pEach: 1 }, // 360 / 6 = 60
      { s: 400, tDrive: 6, pCount: 2, pEach: 1 }, // 400 / 8 = 50
      { s: 240, tDrive: 4, pCount: 2, pEach: 1 }, // 240 / 6 = 40
      { s: 450, tDrive: 7, pCount: 2, pEach: 1 }, // 450 / 9 = 50
      { s: 560, tDrive: 6, pCount: 2, pEach: 1 }, // 560 / 8 = 70
      { s: 640, tDrive: 7, pCount: 1, pEach: 1 }  // 640 / 8 = 80
    ]);
    const tTotal1 = p1.tDrive + p1.pCount * p1.pEach;
    const vsr1 = p1.s / tTotal1;
    const q1 = {
      id: uid('l6p'),
      type: 'number',
      text: `Аутомобил прелази ${p1.s} km тако што вози ${p1.tDrive} h и прави ${p1.pCount === 1 ? 'једну паузу од 1 h' : `${p1.pCount} паузе по ${p1.pEach} h`}. Колика је средња брзина на целом путу (у km/h)?`,
      answer: vsr1,
      tolerance: 0.1,
      unit: 'km/h',
      placeholder: 'Упиши број...',
      explainRight: `Браво! t_ук = ${p1.tDrive} + ${p1.pCount * p1.pEach} = ${tTotal1} h → v_sr = ${p1.s} / ${tTotal1} = ${fmt(vsr1)} km/h!`,
      explainWrong: `Паузе ОБАВЕЗНО улазе у укупно време!<br>• <strong>Укупан пут:</strong> <span class="math">s<sub>ук</sub> = ${p1.s} km</span><br>• <strong>Укупно време:</strong> <span class="math">t<sub>ук</sub> = ${p1.tDrive} h + ${p1.pCount * p1.pEach} h = ${tTotal1} h</span><br>• <strong>Средња брзина:</strong> <span class="math">v<sub>sr</sub> = ${p1.s} km / ${tTotal1} h = <strong>${fmt(vsr1)} km/h</strong></span>.`,
      trick: 'Никад не избацуј паузе из имениоца — време паузе смањује средњу брзину!'
    };

    const p2 = pickNew('avg2', [
      { s1: 4, m1: 10, s2: 8, m2: 20 },  // 12 / 0.5 = 24
      { s1: 5, m1: 15, s2: 10, m2: 15 }, // 15 / 0.5 = 30
      { s1: 6, m1: 20, s2: 12, m2: 40 }, // 18 / 1 = 18
      { s1: 2, m1: 10, s2: 7, m2: 20 },  // 9 / 0.5 = 18
      { s1: 8, m1: 25, s2: 16, m2: 35 }, // 24 / 1 = 24
      { s1: 10, m1: 20, s2: 15, m2: 40 }, // 25 / 1 = 25
      { s1: 7, m1: 15, s2: 9, m2: 15 }   // 16 / 0.5 = 32
    ]);
    const sUk2 = p2.s1 + p2.s2;
    const tMin2 = p2.m1 + p2.m2;
    const tH2 = tMin2 / 60;
    const vsr2 = sUk2 / tH2;
    const q2 = {
      id: uid('l6s'),
      type: 'number',
      text: `Бициклиста првих ${p2.s1} km пређе за ${p2.m1} минута, а наредних ${p2.s2} km за ${p2.m2} минута. Колика је његова средња брзина (у km/h)?`,
      answer: vsr2,
      tolerance: 0.1,
      unit: 'km/h',
      placeholder: 'Упиши број...',
      explainRight: `Сјајно! s_ук = ${sUk2} km, t_ук = ${tMin2} min = ${fmt(tH2)} h → v_sr = ${sUk2} / ${fmt(tH2)} = ${fmt(vsr2)} km/h!`,
      explainWrong: `Сабирамо све путеве горе, а сва времена доле:<br>• <span class="math">s<sub>ук</sub> = ${p2.s1} + ${p2.s2} = ${sUk2} km</span><br>• <span class="math">t<sub>ук</sub> = ${p2.m1} + ${p2.m2} = ${tMin2} min = ${fmt(tH2)} h</span><br>• <span class="math">v<sub>sr</sub> = ${sUk2} km / ${fmt(tH2)} h = <strong>${fmt(vsr2)} km/h</strong></span>.`,
      trick: '30 min = 0,5 h (дељење са 0,5 је × 2), а 60 min = 1 h!'
    };

    const p3 = pickNew('avg3', [
      { v1: 10, t1: 4, v2: 15, t2: 6 }, // (40+90)/10 = 13
      { v1: 12, t1: 5, v2: 8, t2: 5 },  // (60+40)/10 = 10
      { v1: 6, t1: 4, v2: 12, t2: 4 },  // (24+48)/8 = 9
      { v1: 18, t1: 5, v2: 12, t2: 5 }, // (90+60)/10 = 15
      { v1: 5, t1: 2, v2: 11, t2: 4 }   // (10+44)/6 = 9
    ]);
    const sTot3 = p3.v1 * p3.t1 + p3.v2 * p3.t2;
    const tTot3 = p3.t1 + p3.t2;
    const vsr3 = sTot3 / tTot3;
    const q3 = {
      id: uid('l6v'),
      type: 'number',
      text: `Возило се ${p3.t1} s креће брзином ${p3.v1} m/s, а затим још ${p3.t2} s брзином ${p3.v2} m/s. Колика је средња брзина (у m/s)?`,
      answer: vsr3,
      tolerance: 0.1,
      unit: 'm/s',
      placeholder: 'Упиши број...',
      explainRight: `Тачно! s₁ = ${p3.v1 * p3.t1} m, s₂ = ${p3.v2 * p3.t2} m → v_sr = ${sTot3} / ${tTot3} = ${fmt(vsr3)} m/s!`,
      explainWrong: `1) Нађи путеве: <span class="math">s₁ = ${p3.v1}·${p3.t1} = ${p3.v1 * p3.t1} m</span>, <span class="math">s₂ = ${p3.v2}·${p3.t2} = ${p3.v2 * p3.t2} m</span>.<br>2) <span class="math">v<sub>sr</sub> = (${p3.v1 * p3.t1} + ${p3.v2 * p3.t2}) / (${p3.t1} + ${p3.t2}) = <strong>${fmt(vsr3)} m/s</strong></span>!`,
      trick: 'Прво израчунај s₁ = v₁·t₁ и s₂ = v₂·t₂, па онда s_ук / t_ук!'
    };

    const mcPool = [
      {
        text: 'Када куглица на Галилејевом жлебу сиђе са стрме равни на раван (хоризонталан) део без трења, како се креће?',
        options: [
          'Низ стрму раван убрзава (неравномерно), а на равном делу иде равномерно',
          'Убрзава и на стрмом и на равном делу',
          'Одмах стане чим стигне на раван део',
          'Иде равномерно и низ стрму раван'
        ],
        correctIndex: 0,
        explainRight: 'Одлично! Низ стрму раван куглица убрзава, а на хоризонталном делу наставља скоро равномерно!',
        explainWrong: 'У Галилејевом експерименту низ косину куглица <strong>убрзава</strong>, а на хоризонталном делу (кад је трење мало) креће се <strong>равномерно</strong>!',
        trick: 'Косина = убрзавање; раван део = равномерно!'
      },
      {
        text: 'Ауто прву половину ПУТА иде 40 km/h, а другу половину ПУТА 60 km/h. Да ли је средња брзина 50 km/h?',
        options: [
          'Не — средња брзина се НЕ рачуна као (v₁+v₂)/2 кад су путеви једнаки, него увек преко s_ук / t_ук (и биће 48 km/h)',
          'Да, увек је тачно (40 + 60) / 2 = 50 km/h',
          'Да, али само у лето',
          'Биће 100 km/h'
        ],
        correctIndex: 0,
        explainRight: 'Мајсторски! Ауто дуже путује споријим делом па је v_sr = 48 km/h (< 50)!',
        explainWrong: 'Пошто ауто споријом брзином (40 km/h) путује <strong>дуже време</strong>, средња брзина је <span class="math">v<sub>sr</sub> = s<sub>ук</sub> / t<sub>ук</sub> = 48 km/h</span>!',
        trick: 'УВЕК користи главну формулу v_sr = s_ук / t_ук!'
      },
      {
        text: 'Шта показује БРЗИНОМЕР у аутомобилу у било ком моменту вожње?',
        options: [
          'Тренутну брзину аутомобила у том тренутку',
          'Средњу брзину од јутрос',
          'Укупан пређени пут у метрима',
          'Време до следеће станице'
        ],
        correctIndex: 0,
        explainRight: 'Тачно! Казаљка брзиномера показује тренутну брзину баш у том часу!',
        explainWrong: 'Брзиномер показује <strong>тренутну брзину</strong> (брзину у датом тренутку), док километар-сат броји укупан пут.',
        trick: 'Тренутна брзина = брзина на скали баш САДА!'
      },
      {
        text: 'Како се креће лопта када је испустимо да пада са терасе ка земљи?',
        options: [
          'Убрзано (неравномерно праволинијско кретање — брзина расте током пада)',
          'Равномерно истом брзином од 0 m/s',
          'Кружно око терасе',
          'Успорено док не стане у ваздуху'
        ],
        correctIndex: 0,
        explainRight: 'Браво! При слободном паду брзина непрестано расте → неравномерно убрзано кретање!',
        explainWrong: 'Због Земљине теже тело при паду прелази све веће путеве у свакој наредној секунди → <strong>неравномерно (убрзано) кретање</strong>.',
        trick: 'Пад низбрдо/наниже = убрзано; бачено навише = успорено!'
      },
      {
        text: 'Када је кретање тела УСПОРЕНО, како изгледају путеви које пређе у свакој наредној секунди?',
        options: [
          'Сваке наредне секунде пређе СВЕ КРАЋИ пут',
          'Сваке наредне секунде пређе све дужи пут',
          'Прелази потпуно исте путеве',
          'Одмах прелази 0 m у 1. секунди'
        ],
        correctIndex: 0,
        explainRight: 'Сјајно! Како брзина опада при кочењу, пређени пут у свакој наредној секунди је све мањи!',
        explainWrong: 'При успореном кретању (нпр. воз који кочи) брзина опада, па тело за исту секунду пређе <strong>све мањи пут</strong>.',
        trick: 'Кочење = краћи кораци у свакој новој секунди!'
      }
    ];

    return [q1, q2, q3, ...pickPoolDisjoint('l6mc', mcPool, 2)];
  }

  /* ===================== LESSON 3-7 GENERATOR (5 fresh distinct questions) ===================== */
  function genLesson7() {
    const c1 = pickNew('c1', [
      { v1: 8, v2: 3, d: 30 },
      { v1: 7, v2: 2, d: 35 },
      { v1: 9, v2: 3, d: 24 },
      { v1: 10, v2: 4, d: 48 },
      { v1: 6, v2: 1, d: 25 },
      { v1: 11, v2: 5, d: 54 },
      { v1: 12, v2: 4, d: 72 }
    ]);
    const vr1 = c1.v1 - c1.v2;
    const t1 = c1.d / vr1;
    const q1 = {
      id: uid('l7c'),
      type: 'number',
      text: `Бициклиста вози брзином ${c1.v1} m/s за другом који трчи у ИСТОМ смеру брзином ${c1.v2} m/s. Ако су на почетку удаљени ${c1.d} m, за колико секунди ће га стићи?`,
      answer: t1,
      tolerance: 0.05,
      unit: 's',
      placeholder: 'Упиши број...',
      explainRight: `Браво! Исти смер → v_r = ${c1.v1} − ${c1.v2} = ${vr1} m/s → t = ${c1.d} / ${vr1} = ${t1} s!`,
      explainWrong: `Крећу се у <strong>истом смеру</strong> → одузимамо брзине:<br>• <span class="math">v<sub>r</sub> = ${c1.v1} − ${c1.v2} = ${vr1} m/s</span><br>• <span class="math">t = d / v<sub>r</sub> = ${c1.d} m / (${vr1} m/s) = <strong>${t1} s</strong></span>.`,
      trick: 'Исти смер = ОДУЗИМАМО (−)!'
    };

    const c2 = pickNew('c2', [
      { v1: 30, v2: 50, d: 20 },
      { v1: 45, v2: 75, d: 20 },
      { v1: 40, v2: 80, d: 30 },
      { v1: 35, v2: 65, d: 20 },
      { v1: 50, v2: 70, d: 60 },
      { v1: 25, v2: 35, d: 15 },
      { v1: 55, v2: 65, d: 40 }
    ]);
    const vr2 = c2.v1 + c2.v2;
    const tMin2 = Math.round((c2.d / vr2) * 60 * 10) / 10;
    const q2 = {
      id: uid('l7m'),
      type: 'number',
      text: `Два аутомобила крећу један другом У СУСРЕТ са растојања ${c2.d} km брзинама ${c2.v1} km/h и ${c2.v2} km/h. После колико МИНУТА ће се срести?`,
      answer: tMin2,
      tolerance: 0.1,
      unit: 'min',
      placeholder: 'Упиши број...',
      explainRight: `Сјајно! v_r = ${c2.v1} + ${c2.v2} = ${vr2} km/h → t = ${c2.d} / ${vr2} h = ${fmt(tMin2)} min!`,
      explainWrong: `Иду <strong>у сусрет</strong> (супротни смерови) → сабирамо брзине:<br>• <span class="math">v<sub>r</sub> = ${c2.v1} + ${c2.v2} = ${vr2} km/h</span><br>• <span class="math">t = d / v<sub>r</sub> = ${c2.d} / ${vr2} h = ${fmt(c2.d / vr2)} h</span><br>• У минутима: <span class="math">${fmt(c2.d / vr2)} · 60 = <strong>${fmt(tMin2)} min</strong></span>!`,
      trick: 'Супротни смерови = САБИРАМО (+), и на крају претвори сате у минуте (× 60)!'
    };

    const c3 = pickNew('c3', [
      { f: 70, r: 15 },
      { f: 85, r: 25 },
      { f: 90, r: 20 },
      { f: 100, r: 30 },
      { f: 110, r: 35 },
      { f: 95, r: 25 },
      { f: 120, r: 40 }
    ]);
    const vSlow = c3.f - c3.r;
    const q3 = {
      id: uid('l7o'),
      type: 'number',
      text: `Брзи аутомобил (${c3.f} km/h) престиже камион у истом смеру. Брзина аута у односу на камион је ${c3.r} km/h. Колика је брзина камиона у односу на земљу (у km/h)?`,
      answer: vSlow,
      tolerance: 0.1,
      unit: 'km/h',
      placeholder: 'Упиши број...',
      explainRight: `Тачно! ${c3.f} − v_k = ${c3.r} → v_k = ${vSlow} km/h!`,
      explainWrong: `Исти смер (претицање): <span class="math">v<sub>r</sub> = v<sub>аута</sub> − v<sub>камиона</sub></span><br>• <span class="math">v<sub>камиона</sub> = ${c3.f} − ${c3.r} = <strong>${vSlow} km/h</strong></span>.`,
      trick: 'Камион кога ауто престиже мора бити спорији од аута!'
    };

    const c4 = pickNew('c4', [
      { va1: 3, va2: 2, t: 5 },
      { va1: 4, va2: 3, t: 6 },
      { va1: 5, va2: 3, t: 8 },
      { va1: 6, va2: 4, t: 10 },
      { va1: 7, va2: 2, t: 4 },
      { va1: 5, va2: 4, t: 9 }
    ]);
    const dAway = (c4.va1 + c4.va2) * c4.t;
    const q4 = {
      id: uid('l7a'),
      type: 'number',
      text: `Два друга крену са истог места у СУПРОТНИМ смеровима брзинама ${c4.va1} m/s и ${c4.va2} m/s. На коликом растојању (у m) ће бити после ${c4.t} секунди?`,
      answer: dAway,
      tolerance: 0.1,
      unit: 'm',
      placeholder: 'Упиши број...',
      explainRight: `Чиста петица! Супротни смерови → v_r = ${c4.va1} + ${c4.va2} = ${c4.va1 + c4.va2} m/s → d = ${c4.va1 + c4.va2} · ${c4.t} = ${dAway} m!`,
      explainWrong: `Удаљавају се у <strong>супротним смеровима</strong> → сабирамо брзине:<br>• <span class="math">v<sub>r</sub> = ${c4.va1} + ${c4.va2} = ${c4.va1 + c4.va2} m/s</span><br>• <span class="math">d = v<sub>r</sub> · t = ${c4.va1 + c4.va2} m/s · ${c4.t} s = <strong>${dAway} m</strong></span>.`,
      trick: 'И сусрет И удаљавање су супротни смерови — у оба случаја се брзине САБИРАЈУ!'
    };

    const mcPool = [
      {
        text: 'Када се два аутомобила крећу ИСТИМ правцем и ИСТИМ смером, како рачунамо интензитет релативне брзине?',
        options: ['Одузимамо мању брзину од веће (|v₁ − v₂|)', 'Сабирамо брзине (v₁ + v₂)', 'Множимо брзине (v₁ · v₂)', 'Делимо брзине (v₁ / v₂)'],
        correctIndex: 0,
        explainRight: 'Браво! Кад иду у истом смеру, спорије бежи док га бржи стиже → брзине се одузимају!',
        explainWrong: 'У <strong>истом смеру</strong> разлика брзина одређује колико се брзо растојање мења → <span class="math">v<sub>r</sub> = |v₁ − v₂|</span>.',
        trick: 'Исти смер = ОДУЗИМАМО (−); Супротни смерови = САБИРАМО (+)!'
      },
      {
        text: 'Седиш у возу који иде 90 km/h на исток. Поред тебе у СУСЕДНОМ колосеку воз иде 90 km/h на запад. Коликом брзином ти пролеће тај воз поред прозора?',
        options: ['180 km/h (брзине се сабирају)', '0 km/h', '90 km/h', '45 km/h'],
        correctIndex: 0,
        explainRight: 'Сјајно! Супротни смерови → 90 + 90 = 180 km/h!',
        explainWrong: 'Воз иде у супротном смеру (исток vs запад) → <span class="math">v<sub>r</sub> = 90 + 90 = <strong>180 km/h</strong></span>!',
        trick: 'Возови у мимоилажењу зато „протутње“ тако муњевито — брзине се сабирају!'
      },
      {
        text: 'Ти трчиш 6 km/h поред пријатеља који такође трчи у истом смеру 6 km/h. Колика је ваша међусобна релативна брзина?',
        options: ['0 km/h (међусобно мирујете)', '12 km/h', '6 km/h', '36 km/h'],
        correctIndex: 0,
        explainRight: 'Тачно! Пошто иста брзина и исти смер значе |6 − 6| = 0, ви међусобно мирујете!',
        explainWrong: 'За исти смер важи <span class="math">v<sub>r</sub> = 6 − 6 = <strong>0 km/h</strong></span>!',
        trick: 'Зато можете да трчите једно поред другог и мирно разговарате!'
      },
      {
        text: 'Два бициклиста возе један поред другог у ИСТОМ смеру брзинама 20 km/h и 12 km/h. Коликом брзином се бржи удаљава од споријег?',
        options: ['8 km/h (20 − 12)', '32 km/h (20 + 12)', '20 km/h', '12 km/h'],
        correctIndex: 0,
        explainRight: 'Тачно! Исти смер → v_r = 20 − 12 = 8 km/h!',
        explainWrong: 'У <strong>истом смеру</strong> одузимамо брзине: <span class="math">20 − 12 = <strong>8 km/h</strong></span>.',
        trick: 'Разлика брзина (20 − 12) показује колико метара/километара предности добије сваког сата!'
      }
    ];

    return [q1, q2, q3, q4, ...pickPoolDisjoint('l7mc', mcPool, 1)];
  }

  const extraGenerators = {};

  function registerGenerators(obj) {
    Object.assign(extraGenerators, obj || {});
  }

  function generateLessonQuiz(lessonId) {
    const map = {
      1: genLesson1, '3-1': genLesson1,
      2: genLesson2, '3-2': genLesson2,
      3: genLesson3, '3-3': genLesson3,
      4: genLesson4, '3-4': genLesson4,
      5: genLesson5, '3-5': genLesson5,
      6: genLesson6, '3-6': genLesson6,
      7: genLesson7, '3-7': genLesson7
    };
    const fn = extraGenerators[lessonId] || map[lessonId];
    if (!fn) return [];

    activeLessonId = String(lessonId);
    const prevTexts = new Set(lastShownTextsByLesson[activeLessonId] || baseTextsByLesson[activeLessonId] || []);

    let result = fn();
    // Safety retry if any slot still collided with immediately preceding set
    for (let attempt = 0; attempt < 6; attempt++) {
      if (!result.some((q) => prevTexts.has(q.text))) break;
      result = fn();
    }

    lastShownTextsByLesson[activeLessonId] = result.map((q) => q.text);
    activeLessonId = null;
    return result;
  }

  global.QuizGenerator = {
    generateLessonQuiz,
    registerGenerators,
    seedBaseTexts,
    helpers: { pick, shuffle, pickNew, pickPoolDisjoint, fmt, uid, makeMC }
  };
})(window);
