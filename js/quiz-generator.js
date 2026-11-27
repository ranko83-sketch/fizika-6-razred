/* =========================================================
   ДИНАМИЧКИ ГЕНЕРАТОР НОВИХ ЗАДАТАКА ЗА СВИХ 7 ЛЕКЦИЈА!
   Сваким кликом на „Генериши нове задатке“ креира свеж сет
   са новим бројевима, измешаним понуђеним одговорима и
   комплетним објашњењем поступка за сваки задатак!
   ========================================================= */
(function (global) {
  let genSeq = 1;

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

  function fmt(num) {
    const rounded = Math.round(num * 100) / 100;
    return String(rounded).replace('.', ',');
  }

  function uid(prefix) {
    return `${prefix}_${genSeq++}_${Math.floor(Math.random() * 10000)}`;
  }

  // Shuffle MC options while tracking the correct index cleanly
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

  /* ===================== LESSON 1 GENERATOR ===================== */
  function genLesson1() {
    const pool = [
      {
        text: 'Нађа се вози лифтом нагоре са својим ранцем на леђима. У односу на које тело ранац МИРУЈЕ?',
        options: ['У односу на Нађу и под лифта', 'У односу на спратове зграде', 'У односу на приземље', 'У односу на дрво испред зграде'],
        correctIndex: 0,
        explainRight: 'Браво! Ранац не мења свој положај у односу на Нађу и лифт — дакле у односу на њих мирује!',
        explainWrong: 'Тело <strong>мирује</strong> у односу на оно референтно тело од кога НЕ мења положај. Пошто је ранац на Нађиним леђима у лифту, њихово растојање је стално исто → мирује у односу на <strong>Нађу и под лифта</strong>.',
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
        trick: 'Кад се два тела крећу потпуно исто, једно у односу на друго мирују (нпр. два друга који трче раме уз раме)!'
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
        explainWrong: 'У физици су и кретање и мировање <strong>релативни</strong>! Кућа мирује у односу на <strong>Земљу</strong>, али се креће у односу на <strong>Сунце</strong>. Зато увек морамо навести референтно тело!',
        trick: 'Без референтног тела реченица о кретању у физици није завршена!'
      }
    ];
    return shuffle(pool).slice(0, 4).map(makeMC);
  }

  /* ===================== LESSON 2 GENERATOR ===================== */
  function genLesson2() {
    const leg1 = pick([200, 300, 400, 600, 750, 800]);
    const leg2 = pick([150, 200, 300, 400, 500]);
    const total1 = leg1 + leg2 + leg2; // goes leg1, then returns leg2, then goes leg2 again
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

    const kmVal = pick([1.2, 1.5, 2.4, 3.5, 4.2, 0.8]);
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
        explainWrong: 'Казаљка се врти око центра сата на сталном растојању → путања њеног врха је <strong>кружница</strong> (кружно кретање).',
        trick: 'Све што се врти око осе (казаљка, вентилатор, рингишпил) има кружну путању!'
      },
      {
        text: 'Када лопту бациш косо увис ка кошу, какво је њено кретање по облику путање?',
        options: ['Криволинијско', 'Праволинијско', 'Кружно', 'Лопта мирује'],
        correctIndex: 0,
        explainRight: 'Одлично! Лопта лети по лучној (кривој) линији — то је криволинијско кретање!',
        explainWrong: 'Лопта бачена косо навише иде по луку (параболи), што је крива линија → <strong>криволинијско кретање</strong>.',
        trick: 'Све што лети у луку (лопта, млаз воде, скок у даљ) је криволинијско кретање!'
      },
      {
        text: 'Која од наведених ствари ЈЕСТЕ физичка величина?',
        options: ['Пређени пут (s)', 'Путања тела', 'Облик линије', 'Референтно тело'],
        correctIndex: 0,
        explainRight: 'Тачно! Пређени пут можемо измерити (у метрима), па је физичка величина — путања је само линија!',
        explainWrong: '<strong>Пређени пут (<span class="math">s</span>)</strong> је дужина дела путање и мери се у метрима → <strong>јесте физичка величина</strong>. Путања и референтно тело нису физичке величине.',
        trick: 'Ако има број и јединицу (нпр. 350 m) — то је физичка величина!'
      },
      {
        text: 'Шта је основна јединица за пређени пут у Међународном систему јединица (SI)?',
        options: ['Метар (m)', 'Километар (km)', 'Центиметар (cm)', 'Секунда (s)'],
        correctIndex: 0,
        explainRight: 'Браво! Основна SI јединица за дужину и пређени пут је метар (m)!',
        explainWrong: 'У SI систему основна јединица за дужину и пређени пут је <strong>метар (<span class="math">m</span>)</strong>. Километар је већа, а центиметар мања јединица.',
        trick: 'SI основне јединице у овом поглављу: пут → m, време → s, брзина → m/s!'
      }
    ];

    return [numQ1, ...shuffle(mcPool).slice(0, 2).map(makeMC), numQ2];
  }

  /* ===================== LESSON 3 GENERATOR (TEST CORE!) ===================== */
  function genLesson3() {
    // Q1: km/h -> m/s OR m/s -> km/h
    const toMs = Math.random() < 0.65;
    let q1;
    if (toMs) {
      const kmh = pick([18, 27, 36, 45, 54, 63, 72, 90, 99, 108, 126, 144, 162]);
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
        explainWrong: `Када претвараш из <span class="math">km/h</span> у <span class="math">m/s</span>, делиш са <span class="math">3,6</span> (јер је <span class="math">1000 m / 3600 s = 1 / 3,6 m/s</span>):<br><span class="math">v = ${fmt(kmh)} · 1000 m / 3600 s = ${fmt(kmh)} / 3,6 = <strong>${fmt(ms)} m/s</strong></span>.`,
        trick: 'Из km/h у m/s УВЕК ДЕЛИШ са 3,6 — резултат је мањи број!'
      };
    } else {
      const ms = pick([5, 8, 10, 12, 15, 20, 25, 30, 35, 40]);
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

    // Q2: Find speed v = s / t (m and s)
    const p2 = pick([
      { subj: 'Аутобус', s: 600, t: 30 },
      { subj: 'Тркачки аутомобил', s: 750, t: 25 },
      { subj: 'Воз', s: 900, t: 36 },
      { subj: 'Бициклиста', s: 240, t: 30 },
      { subj: 'Атлетичар', s: 200, t: 25 },
      { subj: 'Путнички аутомобил', s: 450, t: 18 },
      { subj: 'Скутер', s: 360, t: 24 }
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
      trick: 'Увек прво провери: да ли се тражи брзина (v = s / t), пут (s = v · t) или време (t = s / v)?'
    };

    // Q3: Find distance s = v · t with unit conversion (m/s and h -> km!)
    const p3 = pick([
      { subj: 'мотоциклиста', vMs: 15, tH: 2 },
      { subj: 'бициклиста', vMs: 5, tH: 3.5 },
      { subj: 'аутомобил', vMs: 20, tH: 1.5 },
      { subj: 'мотоциклиста', vMs: 25, tH: 2 },
      { subj: 'брод', vMs: 10, tH: 4.5 },
      { subj: 'аутобус', vMs: 15, tH: 3 },
      { subj: 'воз', vMs: 30, tH: 2.5 }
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

    // Q4: Find time t = s / v with unit conversion (m/s and km -> h!)
    const p4 = pick([
      { subj: 'Авион', vMs: 200, sKm: 2160 },
      { subj: 'Авион', vMs: 250, sKm: 2250 },
      { subj: 'Брзи воз', vMs: 50, sKm: 450 },
      { subj: 'Авион', vMs: 200, sKm: 2880 },
      { subj: 'Авион', vMs: 150, sKm: 1890 },
      { subj: 'Авион', vMs: 250, sKm: 1800 },
      { subj: 'Аутомобил', vMs: 25, sKm: 270 }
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

    // Q5: Minutes to hours speed problem
    const p5 = pick([
      { subj: 'Тркач', sKm: 3, min: 15 },  // 0.25 h -> 12 km/h
      { subj: 'Бициклиста', sKm: 4, min: 20 }, // 1/3 h -> 12 km/h
      { subj: 'Бициклиста', sKm: 9, min: 30 }, // 0.5 h -> 18 km/h
      { subj: 'Скутер', sKm: 15, min: 30 }, // 0.5 h -> 30 km/h
      { subj: 'Аутобус', sKm: 10, min: 15 } // 0.25 h -> 40 km/h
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

  /* ===================== LESSON 4 GENERATOR ===================== */
  function genLesson4() {
    // Procedural vector scale problem
    const scale = pick([
      { perCm: 4, l1: 2, v2: 12 },   // 8 -> 2cm, 12 -> 3cm
      { perCm: 5, l1: 2, v2: 15 },   // 10 -> 2cm, 15 -> 3cm
      { perCm: 6, l1: 1.5, v2: 18 }, // 9 -> 1.5cm, 18 -> 3cm
      { perCm: 10, l1: 2, v2: 35 },  // 20 -> 2cm, 35 -> 3.5cm
      { perCm: 20, l1: 2, v2: 50 }   // 40 -> 2cm, 50 -> 2.5cm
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
      explainWrong: `Прво нађи размеру (колико m/s стаје у 1 cm):<br>• <span class="math">${fmt(v1)} / ${fmt(scale.l1)} = ${scale.perCm} m/s</span> по 1 cm.<br>• За <span class="math">${scale.v2} m/s</span>: <span class="math">${scale.v2} / ${scale.perCm} = <strong>${fmt(l2)} cm</strong></span>!`,
      trick: 'Увек прво израчунај колико m/s представља 1 cm!'
    };

    // Procedural scalar multiplication k * v
    const baseV = pick([10, 12, 15, 20]);
    const kVal = pick([-0.5, -1.5, -2, -0.4, 0.5, 2]);
    const dirs = pick([
      ['исток–запад', 'запад–исток'],
      ['север–југ', 'југ–север'],
      ['лево–десно', 'десно–лево']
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
      explainWrong: `• Интензитет је увек позитиван: <span class="math">${fmt(Math.abs(kVal))} · ${baseV} m/s = <strong>${fmt(newInt)} m/s</strong></span>.<br>• ${kVal < 0 ? `Због знака <strong>минус (−)</strong>, смер се обрће у <strong>${newDir}</strong>!` : `Пошто је број позитиван, смер остаје исти (<strong>${newDir}</strong>)!`}`,
      trick: 'Минус испред вектора значи ОКРЕНИ СТРЕЛИЦУ, а интензитет је увек позитиван број!'
    });

    const mcPool = [
      {
        text: 'Која од следећих величина је СКАЛАРНА (није вектор)?',
        options: ['Време (t) и пређени пут (s)', 'Вектор брзине (<span class="vec">v</span>)', 'Релативна брзина (<span class="vec">v</span>_r)', 'Све су векторске'],
        correctIndex: 0,
        explainRight: 'Одлично! Време, маса, запремина, температура и пређени пут су скаларне величине!',
        explainWrong: '<strong>Скаларне величине</strong> имају само број и јединицу мере (немају правац и смер): <strong>време, маса, пређени пут, запремина, температура</strong>.',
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
        explainWrong: 'Вектор брзине одређују сва три појма (интензитет, правац, смер). У кривини се стално мења правац тангенте → <strong>вектор брзине се мења</strong>!',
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
        explainWrong: 'Да би два вектора била једнака, морају имати исти интензитет, исти правац И <strong>исти смер</strong>. Кад иду у сусрет, смерови су супротни → <strong>вектори нису једнаки</strong>!',
        trick: 'Једнаки вектори = исте дужине + паралелни + показују на ИСТУ страну!'
      }
    ];

    return [qScale, qMult, ...shuffle(mcPool).slice(0, 2).map(makeMC)];
  }

  /* ===================== LESSON 5 GENERATOR ===================== */
  function genLesson5() {
    // Q1: Area under v-t graph (v in m/s, t in min -> m)
    const v1 = pick([2, 3, 4, 5, 6, 8]);
    const min1 = pick([2, 3, 5, 10]);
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

    // Q2: Read uniform speed from s-t graph point
    const tPt = pick([4, 5, 6, 8, 10]);
    const vPt = pick([3, 4, 5, 6, 8, 10]);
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
        explainWrong: 'На <span class="math">v(t)</span> графику вертикална оса показује брзину. Ако је линија на самој <span class="math">t</span>-оси, значи да је <span class="math">v = 0</span> → <strong>тело мирује</strong>!',
        trick: 'На v–t графику: на самој оси = стоји (v=0), изнад осе = креће се равномерно!'
      },
      {
        text: 'Шта се у физици УВЕК наноси на хоризонталну (x) осу код s–t и v–t графика?',
        options: ['Време (t)', 'Брзина (v)', 'Пређени пут (s)', 'Маса (m)'],
        correctIndex: 0,
        explainRight: 'Браво! Време t увек иде на хоризонталну осу!',
        explainWrong: 'По правилу цртања графика у физици, независна променљива <strong>време (<span class="math">t</span>)</strong> увек се наноси на <strong>хоризонталну осу</strong>!',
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
        explainWrong: '• Док се креће равномерно: пут расте → <strong>коса права нагоре</strong>.<br>• Док одмара (мирује): време тече, али пут остаје исти → <strong>хоризонтална права</strong>!',
        trick: 'На s–t графику: узбрдо = иде, равно = стоји (пауза)!'
      }
    ];

    return [q1, q2, ...shuffle(mcPool).slice(0, 2).map(makeMC)];
  }

  /* ===================== LESSON 6 GENERATOR ===================== */
  function genLesson6() {
    // Q1: Average speed with pauses (clean integer!)
    const p1 = pick([
      { s: 300, tDrive: 4, pCount: 2, pEach: 1 }, // 300 / 6 = 50
      { s: 480, tDrive: 6, pCount: 2, pEach: 1 }, // 480 / 8 = 60
      { s: 360, tDrive: 5, pCount: 1, pEach: 1 }, // 360 / 6 = 60
      { s: 400, tDrive: 6, pCount: 2, pEach: 1 }, // 400 / 8 = 50
      { s: 240, tDrive: 4, pCount: 2, pEach: 1 }, // 240 / 6 = 40
      { s: 450, tDrive: 7, pCount: 2, pEach: 1 }  // 450 / 9 = 50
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

    // Q2: Two segments with minutes summing to 30 min (0.5 h) or 60 min (1 h)
    const p2 = pick([
      { s1: 4, m1: 10, s2: 8, m2: 20 },  // 12 / 0.5 = 24
      { s1: 5, m1: 15, s2: 10, m2: 15 }, // 15 / 0.5 = 30
      { s1: 6, m1: 20, s2: 12, m2: 40 }, // 18 / 1 = 18
      { s1: 2, m1: 10, s2: 7, m2: 20 },  // 9 / 0.5 = 18
      { s1: 8, m1: 25, s2: 16, m2: 35 }  // 24 / 1 = 24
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
      trick: '30 min = 0,5 h (дељење са 0,5 је исто што и × 2), а 60 min = 1 h!'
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
        explainWrong: 'У Галилејевом експерименту (уџбеник стр. 58): низ косину куглица <strong>убрзава</strong>, а на хоризонталном делу (кад је трење мало) креће се <strong>равномерно</strong>!',
        trick: 'Косина = убрзавање; раван део = равномерно!'
      },
      {
        text: 'Ауто прву половину ПУТА иде 40 km/h, а другу половину ПУТА 60 km/h. Да ли је средња брзина 50 km/h?',
        options: [
          'Не — средња брзина се НЕ рачуна као (v₁+v₂)/2 кад су путеви једнаки, него увек преко s_ук / t_ук (и биће мања од 50 km/h)',
          'Да, увек је тачно (40 + 60) / 2 = 50 km/h',
          'Да, али само у лето',
          'Биће 100 km/h'
        ],
        correctIndex: 0,
        explainRight: 'Мајсторски! Ниси упала у класичну замку — ауто дуже путује споријим делом па је v_sr = 48 km/h (< 50)!',
        explainWrong: 'Велика замка! Пошто ауто споријом брзином (40 km/h) путује <strong>дуже време</strong> него бржом (60 km/h), средња брзина није обичан просек него <span class="math">v<sub>sr</sub> = s<sub>ук</sub> / t<sub>ук</sub> = 48 km/h</span>!',
        trick: 'УВЕК користи главну формулу v_sr = s_ук / t_ук, никад „напамет просек“!'
      }
    ];

    return [q1, q2, ...mcPool.map(makeMC)];
  }

  /* ===================== LESSON 7 GENERATOR ===================== */
  function genLesson7() {
    // Q1: Chasing (same direction: t = d / (v1 - v2))
    const c1 = pick([
      { v1: 8, v2: 3, d: 30 },  // vr=5, t=6s
      { v1: 7, v2: 2, d: 35 },  // vr=5, t=7s
      { v1: 9, v2: 3, d: 24 },  // vr=6, t=4s
      { v1: 10, v2: 4, d: 48 }, // vr=6, t=8s
      { v1: 6, v2: 1, d: 25 }   // vr=5, t=5s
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

    // Q2: Meeting (opposite directions -> minutes!)
    const c2 = pick([
      { v1: 30, v2: 50, d: 20 }, // vr=80, t=0.25h = 15 min
      { v1: 45, v2: 75, d: 20 }, // vr=120, t=1/6h = 10 min
      { v1: 40, v2: 80, d: 30 }, // vr=120, t=0.25h = 15 min
      { v1: 35, v2: 65, d: 20 }, // vr=100, t=0.2h = 12 min
      { v1: 50, v2: 70, d: 60 }  // vr=120, t=0.5h = 30 min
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

    // Q3: Reverse overtaking
    const vFast = pick([70, 80, 90, 100, 110]);
    const vRel = pick([15, 20, 25, 30]);
    const vSlow = vFast - vRel;
    const q3 = {
      id: uid('l7o'),
      type: 'number',
      text: `Брзи аутомобил (${vFast} km/h) престиже камион у истом смеру. Брзина аута у односу на камион је ${vRel} km/h. Колика је брзина камиона у односу на земљу (у km/h)?`,
      answer: vSlow,
      tolerance: 0.1,
      unit: 'km/h',
      placeholder: 'Упиши број...',
      explainRight: `Тачно! ${vFast} − v_k = ${vRel} → v_k = ${vSlow} km/h!`,
      explainWrong: `Исти смер (претицање): <span class="math">v<sub>r</sub> = v<sub>аута</sub> − v<sub>камиона</sub></span><br>• <span class="math">${vRel} = ${vFast} − v<sub>камиона</sub></span><br>• <span class="math">v<sub>камиона</sub> = ${vFast} − ${vRel} = <strong>${vSlow} km/h</strong></span>.`,
      trick: 'Камион кога ауто престиже мора бити спорији од аута!'
    };

    // Q4: Away (opposite directions moving apart)
    const va1 = pick([3, 4, 5]);
    const va2 = pick([2, 3, 4]);
    const tAway = pick([5, 6, 8, 10]);
    const dAway = (va1 + va2) * tAway;
    const q4 = {
      id: uid('l7a'),
      type: 'number',
      text: `Два друга крену са истог места у СУПРОТНИМ смеровима брзинама ${va1} m/s и ${va2} m/s. На коликом растојању (у m) ће бити после ${tAway} секунди?`,
      answer: dAway,
      tolerance: 0.1,
      unit: 'm',
      placeholder: 'Упиши број...',
      explainRight: `Чиста петица! Супротни смерови → v_r = ${va1} + ${va2} = ${va1 + va2} m/s → d = ${va1 + va2} · ${tAway} = ${dAway} m!`,
      explainWrong: `Удаљавају се у <strong>супротним смеровима</strong> → сабирамо брзине:<br>• <span class="math">v<sub>r</sub> = ${va1} + ${va2} = ${va1 + va2} m/s</span><br>• <span class="math">d = v<sub>r</sub> · t = ${va1 + va2} m/s · ${tAway} s = <strong>${dAway} m</strong></span>.`,
      trick: 'И сусрет И удаљавање су супротни смерови — у оба случаја се брзине САБИРАЈУ!'
    };

    return [q1, q2, q3, q4];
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
    return fn ? fn() : [];
  }

  global.QuizGenerator = {
    generateLessonQuiz,
    registerGenerators,
    helpers: { pick, shuffle, fmt, uid, makeMC }
  };
})(window);
