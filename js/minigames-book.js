/* =========================================================
   17 ИНТЕРАКТИВНИХ МИНИ-ИГРИЦА ЗА ЦЕЛУ КЊИГУ (Поглавља 1, 2, 4, 5, 6)
   (Поглавље 3 · Кретање има својих 7 игрица у js/minigames.js!)
   Свака игрица враћа cleanup() функцију.
   ========================================================= */
(function (global) {
  if (!global.MiniGames) return;

  function fmt(n, dec = 2) {
    const p = Math.pow(10, dec);
    return String(Math.round(n * p) / p).replace('.', ',');
  }
  function parseN(v) {
    return global.QuizEngine ? global.QuizEngine.parseUserNumber(v) : Number(String(v || '').replace(',', '.'));
  }

  /* Helper: Reusable fast Classification Mini-Game for concept lessons */
  function mountSorterGame(container, { categories, items, winMsg }) {
    let idx = 0;
    let score = 0;

    function render() {
      if (idx >= items.length) {
        container.innerHTML = `
          <div class="game-feedback ok" style="text-align:center;padding:22px;">
            <h3 style="margin:0 0 8px;">🏆 Браво, Нађа! Освојила си ${score} / ${items.length}!</h3>
            <p style="margin:0 0 14px;">${winMsg}</p>
            <button class="btn btn-primary btn-sm" id="sg-restart">🔄 Играј поново</button>
          </div>
        `;
        container.querySelector('#sg-restart').addEventListener('click', () => { idx = 0; score = 0; render(); });
        if (global.Translit) global.Translit.applyToNode(container);
        return;
      }
      const cur = items[idx];
      container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <span class="quiz-q-num">Картица ${idx + 1} / ${items.length}</span>
          <span class="quiz-score-badge">Поени: ${score} ⭐</span>
        </div>
        <div style="background:#fffdf5;border:2.5px solid #fcd34d;border-radius:18px;padding:18px 20px;margin-bottom:14px;text-align:center;">
          <div style="font-size:2rem;margin-bottom:6px;">${cur.ico}</div>
          <div style="font-size:1.15rem;font-weight:900;color:var(--ink);">${cur.text}</div>
        </div>
        <div class="game-controls" style="justify-content:center;">
          ${categories.map((c) => `<button class="ctrl-btn sg-pick" data-cat="${c.id}">${c.label}</button>`).join('')}
        </div>
        <div id="sg-fb"></div>
      `;
      const fb = container.querySelector('#sg-fb');
      container.querySelectorAll('.sg-pick').forEach((btn) => {
        btn.addEventListener('click', () => {
          container.querySelectorAll('.sg-pick').forEach((b) => { b.disabled = true; });
          const ok = btn.dataset.cat === cur.cat;
          if (ok) {
            score++;
            fb.innerHTML = `<div class="game-feedback ok">✅ Тачно! ${cur.why}</div>`;
            Celebrate.celebrateAnswer('Браво, Нађа! ⭐', cur.why);
          } else {
            const rightCat = categories.find((c) => c.id === cur.cat);
            fb.innerHTML = `<div class="game-feedback err">💡 Није баш — тачна група је <strong>${rightCat ? rightCat.label : ''}</strong>! ${cur.why}</div>`;
            Celebrate.playGentleHintTone();
          }
          fb.innerHTML += `<div style="margin-top:10px;"><button class="btn btn-primary btn-sm" id="sg-next">${idx + 1 < items.length ? 'Следећа картица →' : 'Погледај резултат 🏆'}</button></div>`;
          fb.querySelector('#sg-next').addEventListener('click', () => { idx++; render(); });
          if (global.Translit) global.Translit.applyToNode(fb);
        });
      });
      if (global.Translit) global.Translit.applyToNode(container);
    }

    render();
    return () => {};
  }

  /* ==================== GAME 1-1: Сортирај физичке појаве ==================== */
  function game1_1(container) {
    return mountSorterGame(container, {
      categories: [
        { id: 'motion', label: '🚀 Кретање' },
        { id: 'elec', label: '⚡ Електричне/Магнетне' },
        { id: 'light', label: '🌈 Светлосне' },
        { id: 'heat', label: '🔥 Топлотне' },
        { id: 'micro', label: '⚛️ Микросвет' }
      ],
      items: [
        { ico: '⚡', text: 'Наелектрисани чешаљ привлачи танак млаз воде', cat: 'elec', why: 'Електрично деловање чешља на млаз воде!' },
        { ico: '🌈', text: 'Сунчева светлост кроз стаклену призму ствара дугу', cat: 'light', why: 'Разлагање беле светлости је светлосна појава!' },
        { ico: '🧊', text: 'Коцка леда се топи у чаши топле воде', cat: 'heat', why: 'Топљење, кључање и загревање су топлотне појаве!' },
        { ico: '🪐', text: 'Земља се окреће око Сунца целу годину', cat: 'motion', why: 'Промена положаја планете је механичко кретање!' },
        { ico: '🩻', text: 'Рендгенски снимак костију и електрони у атому', cat: 'micro', why: 'Атоми, електрони и рендген припадају микросвету!' },
        { ico: '🧭', text: 'Игла компаса се увек окреће ка северу', cat: 'elec', why: 'Земљино магнетно поље окреће иглу компаса!' }
      ],
      winMsg: 'Савршено разликујеш свих 5 група физичких појава из уџбеника!'
    });
  }

  /* ==================== GAME 1-2: Супстанција · Тело · Појава · Поље ==================== */
  function game1_2(container) {
    return mountSorterGame(container, {
      categories: [
        { id: 'subst', label: '💧 Супстанција' },
        { id: 'body', label: '🍎 Физичко тело' },
        { id: 'phen', label: '🌬️ Физичка појава' },
        { id: 'field', label: '🧲 Физичко поље' }
      ],
      items: [
        { ico: '🪙', text: 'Злато (од ког се праве прстенови)', cat: 'subst', why: 'Злато је материјал/супстанција!' },
        { ico: '💍', text: 'Златни прстен на руци', cat: 'body', why: 'Прстен је конкретан предмет — физичко тело!' },
        { ico: '💧', text: 'Кап воде на листу', cat: 'body', why: 'Вода је супстанција, а кап воде је физичко тело!' },
        { ico: '🌅', text: 'Залазак Сунца и хлађење чаја', cat: 'phen', why: 'Промене и дешавања су физичке појаве!' },
        { ico: '🌍', text: 'Гравитационо поље око Земље', cat: 'field', why: 'Поље је облик материје који делује на даљину!' },
        { ico: '🧴', text: 'Пластика (материјал за флаше)', cat: 'subst', why: 'Пластика је супстанција, а флаша би била тело!' }
      ],
      winMsg: 'Одлично владаш материјом, супстанцијама, телима и пољима!'
    });
  }

  /* ==================== GAME 2-1: Инспектор мерних скала ==================== */
  function game2_1(container) {
    const tasks = [
      { name: 'Медицински термометар', v1: 36, v2: 37, n: 10, unit: '°C', ptrStep: 6, val: 36.6, acc: 0.1 },
      { name: 'Брзиномер аутомобила', v1: 40, v2: 60, n: 4, unit: 'km/h', ptrStep: 3, val: 55, acc: 5 },
      { name: 'Школска мензура', v1: 20, v2: 40, n: 10, unit: 'mL', ptrStep: 7, val: 34, acc: 2 },
      { name: 'Динамометар', v1: 2, v2: 4, n: 4, unit: 'N', ptrStep: 1, val: 2.5, acc: 0.5 }
    ];
    let idx = 0;

    function render() {
      const t = tasks[idx];
      container.innerHTML = `
        <div class="game-controls">
          ${tasks.map((x, i) => `<button class="ctrl-btn ${i === idx ? 'active' : ''}" data-i="${i}">${i + 1}. ${x.name}</button>`).join('')}
        </div>
        <div class="game-canvas-wrap"><canvas id="c-scale" width="800" height="165"></canvas></div>
        <div class="game-controls">
          <span style="font-weight:800;">1) Тачност скале:</span>
          <input type="text" inputmode="decimal" class="quiz-num-input" id="g21-acc" placeholder="Број..." style="width:96px;" />
          <span class="quiz-unit-label no-translit">${t.unit}</span>
          <span style="font-weight:800;margin-left:8px;">2) Очитај црвену стрелицу:</span>
          <input type="text" inputmode="decimal" class="quiz-num-input" id="g21-val" placeholder="Број..." style="width:96px;" />
          <span class="quiz-unit-label no-translit">${t.unit}</span>
          <button class="btn btn-primary btn-sm" id="g21-go">Провери ✓</button>
        </div>
        <div id="g21-fb"></div>
      `;

      const cv = container.querySelector('#c-scale');
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, 800, 165);
      const x0 = 90, x1 = 710, step = (x1 - x0) / t.n;
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(60, 56, 680, 62);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(60, 56, 680, 62);

      for (let i = 0; i <= t.n; i++) {
        const x = x0 + i * step;
        const maj = i === 0 || i === t.n;
        ctx.strokeStyle = maj ? '#0f172a' : '#475569';
        ctx.lineWidth = maj ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(x, 56);
        ctx.lineTo(x, maj ? 104 : 88);
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 18px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${t.v1} ${t.unit}`, x0, 44);
      ctx.fillText(`${t.v2} ${t.unit}`, x1, 44);

      const px = x0 + t.ptrStep * step;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(px, 114); ctx.lineTo(px - 10, 140); ctx.lineTo(px + 10, 140); ctx.closePath();
      ctx.fill();

      container.querySelectorAll('[data-i]').forEach((b) => {
        b.addEventListener('click', () => { idx = Number(b.dataset.i); render(); });
      });
      container.querySelector('#g21-go').addEventListener('click', () => {
        const uAcc = parseN(container.querySelector('#g21-acc').value);
        const uVal = parseN(container.querySelector('#g21-val').value);
        const ok1 = !Number.isNaN(uAcc) && Math.abs(uAcc - t.acc) <= 0.05;
        const ok2 = !Number.isNaN(uVal) && Math.abs(uVal - t.val) <= 0.05;
        const fb = container.querySelector('#g21-fb');
        if (ok1 && ok2) {
          fb.innerHTML = `<div class="game-feedback ok">✅ Савршено! Тачност је (${t.v2}−${t.v1})/${t.n} = <strong>${fmt(t.acc)} ${t.unit}</strong>, а стрелица показује <strong>${fmt(t.val)} ${t.unit}</strong>!</div>`;
          Celebrate.celebrateAnswer('Мајстор скала! 📏', `${t.name}: ${fmt(t.val)} ${t.unit}`);
        } else {
          fb.innerHTML = `<div class="game-feedback err">💡 Поступак: између ${t.v1} и ${t.v2} има ${t.n} поделака → тачност = (${t.v2}−${t.v1})/${t.n} = <strong>${fmt(t.acc)} ${t.unit}</strong>. Стрелица је на ${t.ptrStep}. подеоку → ${t.v1} + ${t.ptrStep}·${fmt(t.acc)} = <strong>${fmt(t.val)} ${t.unit}</strong>!</div>`;
          Celebrate.playGentleHintTone();
        }
        if (global.Translit) global.Translit.applyToNode(fb);
      });
      if (global.Translit) global.Translit.applyToNode(container);
    }
    render();
    return () => {};
  }

  /* ==================== GAME 2-2: Поплочавање плочицама (Површина) ==================== */
  function game2_2(container) {
    let a = 6, b = 4; // in dm
    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">📏 Дужина <span class="math">a</span>: <strong id="g22-a">6</strong> dm <input type="range" id="sl22-a" min="2" max="12" value="6" /></div>
        <div class="ctrl-group">📏 Ширина <span class="math">b</span>: <strong id="g22-b">4</strong> dm <input type="range" id="sl22-b" min="2" max="8" value="4" /></div>
      </div>
      <div class="game-canvas-wrap"><canvas id="c-area" width="800" height="220"></canvas></div>
      <div class="game-controls">
        <span style="font-weight:800;">🎯 Упиши површину у <strong>m²</strong> (пази на 100 dm² = 1 m²!):</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g22-ans" placeholder="Број..." style="width:110px;" />
        <span class="quiz-unit-label no-translit">m²</span>
        <button class="btn btn-primary btn-sm" id="g22-check">Провери ✓</button>
      </div>
      <div id="g22-fb"></div>
    `;
    const cv = container.querySelector('#c-area');
    const ctx = cv.getContext('2d');
    const fb = container.querySelector('#g22-fb');

    function draw() {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 800, 220);
      const cell = 20;
      const ox = 80, oy = 32;
      for (let r = 0; r < b; r++) {
        for (let c = 0; c < a; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#14b8a6' : '#38bdf8';
          ctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
        }
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(ox, oy, a * cell, b * cell);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 15px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`a = ${a} dm (${a * 10} cm)`, 390, 74);
      ctx.fillText(`b = ${b} dm (${b * 10} cm)`, 390, 108);
      ctx.fillStyle = '#0f766e';
      ctx.font = '900 18px JetBrains Mono, monospace';
      ctx.fillText(`S = ${a} · ${b} = ${a * b} dm²`, 390, 152);
    }

    container.querySelector('#sl22-a').addEventListener('input', (e) => { a = Number(e.target.value); container.querySelector('#g22-a').textContent = a; fb.innerHTML = ''; draw(); });
    container.querySelector('#sl22-b').addEventListener('input', (e) => { b = Number(e.target.value); container.querySelector('#g22-b').textContent = b; fb.innerHTML = ''; draw(); });
    container.querySelector('#g22-check').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g22-ans').value);
      const want = (a * b) / 100;
      if (!Number.isNaN(u) && Math.abs(u - want) <= 0.01) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Браво! ${a * b} dm² ÷ 100 = <strong>${fmt(want)} m²</strong> (= ${a * b * 100} cm²)!</div>`;
        Celebrate.celebrateAnswer('Квадратне јединице савладане! 🟦', `S = ${fmt(want)} m²`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 Пошто је <span class="math">1 m² = 100 dm²</span>, подели површину у dm² са 100: <span class="math">${a * b} / 100 = <strong>${fmt(want)} m²</strong></span>!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    draw();
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 2-3: Мензура Лабораторија ==================== */
  function game2_3(container) {
    const objs = [
      { id: 'bolt', name: '🔩 Челични вијак', v1: 30, vol: 24 },
      { id: 'stone', name: '🪨 Речни камен', v1: 40, vol: 36 },
      { id: 'key', name: '🔑 Стари кључ', v1: 50, vol: 18 },
      { id: 'marble', name: '🔮 Стаклени кликер', v1: 35, vol: 15 }
    ];
    let cur = objs[0];
    let dipped = false;

    container.innerHTML = `
      <div class="game-controls">
        ${objs.map((o, i) => `<button class="ctrl-btn ${i === 0 ? 'active' : ''}" data-oid="${o.id}">${o.name}</button>`).join('')}
        <button class="btn btn-coral btn-sm" id="g23-dip">⬇️ Потопи у мензуру!</button>
      </div>
      <div class="game-canvas-wrap"><canvas id="c-menz" width="800" height="205"></canvas></div>
      <div class="game-controls">
        <span style="font-weight:800;">🎯 Израчунај запремину предмета <span class="math">V = V₂ − V₁</span>:</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g23-ans" placeholder="Број..." style="width:110px;" />
        <span class="quiz-unit-label no-translit">cm³</span>
        <button class="btn btn-primary btn-sm" id="g23-check">Провери ✓</button>
      </div>
      <div id="g23-fb"></div>
    `;
    const cv = container.querySelector('#c-menz');
    const ctx = cv.getContext('2d');
    const fb = container.querySelector('#g23-fb');

    function draw() {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 800, 205);
      const level = dipped ? cur.v1 + cur.vol : cur.v1;
      const topY = 20, botY = 188, cx = 210, cw = 84;
      const toY = (v) => botY - (v / 100) * (botY - topY - 8);
      const wy = toY(level);

      ctx.fillStyle = 'rgba(56,189,248,0.58)';
      ctx.fillRect(cx - cw / 2 + 4, wy, cw - 8, botY - wy);
      if (dipped) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(cx, botY - 16, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - cw / 2, topY, cw, botY - topY);

      ctx.font = '700 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'right';
      for (let v = 10; v <= 90; v += 10) {
        const y = toY(v);
        ctx.beginPath(); ctx.moveTo(cx - cw / 2, y); ctx.lineTo(cx - cw / 2 + (v % 20 === 0 ? 18 : 10), y); ctx.stroke();
        if (v % 20 === 0) ctx.fillText(`${v} mL`, cx - cw / 2 - 8, y + 4);
      }

      ctx.textAlign = 'left';
      ctx.font = '800 16px JetBrains Mono, monospace';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`V₁ (пре потапања) = ${cur.v1} mL`, 340, 74);
      ctx.fillStyle = dipped ? '#be123c' : '#94a3b8';
      ctx.fillText(dipped ? `V₂ (после потапања) = ${cur.v1 + cur.vol} mL` : 'Кликни „Потопи у мензуру!“ да очиташ V₂!', 340, 114);
      ctx.fillStyle = '#475569';
      ctx.font = '700 13px Nunito, sans-serif';
      ctx.fillText('Подсетник: 1 mL = 1 cm³!', 340, 154);
    }

    container.querySelectorAll('[data-oid]').forEach((b) => {
      b.addEventListener('click', () => {
        cur = objs.find((x) => x.id === b.dataset.oid);
        dipped = false;
        fb.innerHTML = '';
        container.querySelectorAll('[data-oid]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        container.querySelector('#g23-ans').value = '';
        draw();
      });
    });
    container.querySelector('#g23-dip').addEventListener('click', () => { dipped = !dipped; draw(); });
    container.querySelector('#g23-check').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g23-ans').value);
      if (!Number.isNaN(u) && Math.abs(u - cur.vol) <= 0.1) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Сјајно! V = ${cur.v1 + cur.vol} − ${cur.v1} = <strong>${cur.vol} cm³</strong>!</div>`;
        Celebrate.celebrateAnswer('Тачна запремина! 🧪', `V = ${cur.vol} cm³`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 Одузми почетни ниво од новог: <span class="math">V = ${cur.v1 + cur.vol} − ${cur.v1} = <strong>${cur.vol} cm³</strong></span>!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    draw();
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 2-4: Ко је боље измерио (δ)? ==================== */
  function game2_4(container) {
    const duels = [
      { aName: 'Шандор', aX: 100, aDx: 1, bName: 'Марија', bX: 250, bDx: 2, ans: 'B' }, // 1% vs 0.8%
      { aName: 'Нађа', aX: 500, aDx: 2, bName: 'Лука', bX: 200, bDx: 2, ans: 'A' },     // 0.4% vs 1%
      { aName: 'Мила', aX: 40, aDx: 1, bName: 'Петар', bX: 80, bDx: 1, ans: 'B' }       // 2.5% vs 1.25%
    ];
    let idx = 0;

    function render() {
      const d = duels[idx];
      const dA = (d.aDx / d.aX) * 100;
      const dB = (d.bDx / d.bX) * 100;
      container.innerHTML = `
        <div class="game-controls">
          ${duels.map((_, i) => `<button class="ctrl-btn ${i === idx ? 'active' : ''}" data-i="${i}">Двобој ${i + 1}</button>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:14px;margin-bottom:14px;">
          <div style="background:#f0fdfa;border:2px solid #99f6e4;border-radius:16px;padding:16px;text-align:center;">
            <h4 style="margin:0 0 6px;">👤 ${d.aName}</h4>
            <div class="math" style="font-size:1.15rem;">l = (${d.aX} ± ${d.aDx}) cm</div>
            <button class="btn btn-primary btn-sm" style="margin-top:12px;" data-pick="A">🏆 ${d.aName} је боље измерио/ла!</button>
          </div>
          <div style="background:#fffbeb;border:2px solid #fcd34d;border-radius:16px;padding:16px;text-align:center;">
            <h4 style="margin:0 0 6px;">👤 ${d.bName}</h4>
            <div class="math" style="font-size:1.15rem;">l = (${d.bX} ± ${d.bDx}) cm</div>
            <button class="btn btn-coral btn-sm" style="margin-top:12px;" data-pick="B">🏆 ${d.bName} је боље измерио/ла!</button>
          </div>
        </div>
        <div id="g24-fb"></div>
      `;
      container.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.i); render(); }));
      container.querySelectorAll('[data-pick]').forEach((b) => {
        b.addEventListener('click', () => {
          const ok = b.dataset.pick === d.ans;
          const fb = container.querySelector('#g24-fb');
          const detail = `${d.aName}: δ = (${d.aDx}/${d.aX})·100% = <strong>${fmt(dA)}%</strong> | ${d.bName}: δ = (${d.bDx}/${d.bX})·100% = <strong>${fmt(dB)}%</strong>`;
          if (ok) {
            fb.innerHTML = `<div class="game-feedback ok">✅ Тачно! Мања релативна грешка = квалитетније мерење! (${detail})</div>`;
            Celebrate.celebrateAnswer('Браво! 🎯', 'Мања релативна грешка δ увек побеђује!');
          } else {
            fb.innerHTML = `<div class="game-feedback err">💡 Погледај проценте: ${detail}. Побеђује <strong>МАЊА релативна грешка</strong>!</div>`;
            Celebrate.playGentleHintTone();
          }
          if (global.Translit) global.Translit.applyToNode(fb);
        });
      });
      if (global.Translit) global.Translit.applyToNode(container);
    }
    render();
    return () => {};
  }

  /* ==================== GAME 4-1: Надвлачење конопца (F_R) ==================== */
  function game4_1(container) {
    let fL = 50, fR = 80;
    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">⬅️ Леви тим <span class="math">F₁</span>: <strong id="t41-l">50</strong> N <input type="range" id="s41-l" min="10" max="120" step="10" value="50" /></div>
        <div class="ctrl-group">➡️ Десни тим <span class="math">F₂</span>: <strong id="t41-r">80</strong> N <input type="range" id="s41-r" min="10" max="120" step="10" value="80" /></div>
      </div>
      <div class="game-canvas-wrap"><canvas id="c-tug" width="800" height="170"></canvas></div>
      <div class="game-controls">
        <span style="font-weight:800;">🎯 Упиши интензитет резултантне силе <span class="math">F<sub>R</sub></span>:</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g41-ans" placeholder="Број..." style="width:105px;" />
        <span class="quiz-unit-label no-translit">N</span>
        <button class="btn btn-coral btn-sm" id="g41-go">Провери и повуци! 🪢</button>
      </div>
      <div id="g41-fb"></div>
    `;
    const cv = container.querySelector('#c-tug');
    const ctx = cv.getContext('2d');
    const fb = container.querySelector('#g41-fb');

    function draw(offset = 0) {
      ctx.fillStyle = '#f0fdf4';
      ctx.fillRect(0, 0, 800, 170);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(160 + offset, 95); ctx.lineTo(640 + offset, 95); ctx.stroke();
      // Center flag
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(396 + offset, 76, 8, 38);
      // Teams
      ctx.fillStyle = '#0ea5a4'; ctx.fillRect(120 + offset, 64, 52, 62);
      ctx.fillStyle = '#ff6b4a'; ctx.fillRect(628 + offset, 64, 52, 62);
      ctx.fillStyle = '#fff'; ctx.font = '800 13px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${fL}N`, 146 + offset, 100);
      ctx.fillText(`${fR}N`, 654 + offset, 100);
      ctx.fillStyle = '#334155'; ctx.font = '800 14px Nunito, sans-serif';
      ctx.fillText(fL === fR ? 'РАВНОТЕЖА (F_R = 0)!' : fR > fL ? 'Десни тим је јачи →' : '← Леви тим је јачи', 400, 34);
    }

    container.querySelector('#s41-l').addEventListener('input', (e) => { fL = Number(e.target.value); container.querySelector('#t41-l').textContent = fL; fb.innerHTML = ''; draw(0); });
    container.querySelector('#s41-r').addEventListener('input', (e) => { fR = Number(e.target.value); container.querySelector('#t41-r').textContent = fR; fb.innerHTML = ''; draw(0); });
    container.querySelector('#g41-go').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g41-ans').value);
      const ans = Math.abs(fR - fL);
      const dir = fR === fL ? 'равнотежа!' : fR > fL ? 'удесно' : 'улево';
      draw(fR === fL ? 0 : fR > fL ? 48 : -48);
      if (!Number.isNaN(u) && Math.abs(u - ans) <= 0.1) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Браво! F_R = |${fR} − ${fL}| = <strong>${ans} N</strong> (${dir})!</div>`;
        Celebrate.celebrateAnswer('Тачна резултанта! 🪢', `F_R = ${ans} N`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 Супротни смерови → одузимамо мању од веће: <span class="math">F<sub>R</sub> = |${fR} − ${fL}| = <strong>${ans} N</strong></span> (${dir})!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    draw(0);
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 4-2: Калибриши динамометар (F = k·Δl) ==================== */
  function game4_2(container) {
    let k = 100, F = 6;
    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">🌀 Крутост <span class="math">k</span>: <strong id="t42-k">100</strong> N/m <input type="range" id="s42-k" min="50" max="250" step="50" value="100" /></div>
        <div class="ctrl-group">🍎 Сила <span class="math">F</span>: <strong id="t42-f">6</strong> N <input type="range" id="s42-f" min="2" max="15" step="1" value="6" /></div>
      </div>
      <div class="game-canvas-wrap"><canvas id="c-spr" width="800" height="165"></canvas></div>
      <div class="game-controls">
        <span style="font-weight:800;">🎯 Израчунај издужење <span class="math">Δl = F / k</span> (у <strong>cm</strong>!):</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g42-ans" placeholder="Број..." style="width:105px;" />
        <span class="quiz-unit-label no-translit">cm</span>
        <button class="btn btn-primary btn-sm" id="g42-go">Провери ✓</button>
      </div>
      <div id="g42-fb"></div>
    `;
    const cv = container.querySelector('#c-spr');
    const ctx = cv.getContext('2d');
    const fb = container.querySelector('#g42-fb');

    function draw() {
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, 800, 165);
      const dlCm = (F / k) * 100;
      const len = 120 + dlCm * 12;
      ctx.fillStyle = '#334155'; ctx.fillRect(50, 35, 16, 96);
      ctx.strokeStyle = '#0ea5a4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(66, 83);
      for (let i = 1; i <= 12; i++) {
        ctx.lineTo(66 + (i / 12) * len, 83 + (i % 2 === 0 ? -16 : 16));
      }
      ctx.lineTo(66 + len, 83); ctx.stroke();
      ctx.fillStyle = '#ff6b4a';
      ctx.fillRect(66 + len, 58, 54, 50);
      ctx.fillStyle = '#fff'; ctx.font = '800 14px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${F} N`, 93 + len, 88);
      ctx.fillStyle = '#0f172a'; ctx.textAlign = 'left';
      ctx.fillText(`k = ${k} N/m   |   F = ${F} N`, 520, 44);
    }

    container.querySelector('#s42-k').addEventListener('input', (e) => { k = Number(e.target.value); container.querySelector('#t42-k').textContent = k; fb.innerHTML = ''; draw(); });
    container.querySelector('#s42-f').addEventListener('input', (e) => { F = Number(e.target.value); container.querySelector('#t42-f').textContent = F; fb.innerHTML = ''; draw(); });
    container.querySelector('#g42-go').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g42-ans').value);
      const ans = (F / k) * 100;
      if (!Number.isNaN(u) && Math.abs(u - ans) <= 0.15) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Чиста петица! Δl = ${F} / ${k} = ${fmt(F / k, 3)} m = <strong>${fmt(ans, 1)} cm</strong>!</div>`;
        Celebrate.celebrateAnswer('Тачно издужење опруге! 🌀', `Δl = ${fmt(ans, 1)} cm`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 Подели силу са крутошћу па помножи са 100 (из m у cm): <span class="math">Δl = (${F} / ${k}) m = ${fmt(F / k, 3)} m = <strong>${fmt(ans, 1)} cm</strong></span>!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    draw();
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 4-3: Лабораторија трења ==================== */
  function game4_3(container) {
    const surfs = [
      { id: 'ice', name: '🧊 Глатко клизалиште (лед)', fTr: 8, col: '#bae6fd' },
      { id: 'wood', name: '🪵 Дрвени сто', fTr: 24, col: '#fde68a' },
      { id: 'sand', name: '🪨 Храпава шмиргла', fTr: 56, col: '#fed7aa' },
      { id: 'wheels', name: '🚲 Исти сандук НА ТОЧКОВИМА!', fTr: 4, col: '#bbf7d0' }
    ];
    let cur = surfs[0], pull = 20;
    container.innerHTML = `
      <div class="game-controls">
        ${surfs.map((s, i) => `<button class="ctrl-btn ${i === 0 ? 'active' : ''}" data-s="${s.id}">${s.name}</button>`).join('')}
      </div>
      <div class="game-controls">
        <div class="ctrl-group">💪 Вучна сила <span class="math">F<sub>в</sub></span>: <strong id="t43-p">20</strong> N <input type="range" id="s43-p" min="0" max="70" step="2" value="20" /></div>
        <button class="btn btn-primary btn-sm" id="g43-go">Тестирај кретање! 🚀</button>
      </div>
      <div id="g43-fb"></div>
    `;
    const fb = container.querySelector('#g43-fb');
    function test() {
      if (pull === 0) {
        fb.innerHTML = `<div class="game-feedback info">🛑 Не вучеш сандук → <strong>сила трења мировања је 0 N!</strong></div>`;
      } else if (pull < cur.fTr) {
        fb.innerHTML = `<div class="game-feedback info">🧱 Сандук МИРУЈЕ! Вучеш са ${pull} N (мање од макс. трења ${cur.fTr} N) → <strong>трење мировања = ${pull} N</strong>!</div>`;
      } else if (pull === cur.fTr) {
        fb.innerHTML = `<div class="game-feedback ok">✅ БИНГО! Вучна сила (${pull} N) = сила трења (${cur.fTr} N) → сандук клизи <strong>РАВНОМЕРНО (F_R = 0)</strong>!</div>`;
        Celebrate.celebrateAnswer('Тачна равнотежа трења! 🛷', `F_вучна = F_tr = ${cur.fTr} N!`);
      } else {
        fb.innerHTML = `<div class="game-feedback ok">⚡ Вучна сила (${pull} N) &gt; трење (${cur.fTr} N) → сандук <strong>УБРЗАВА</strong> са F_R = ${pull - cur.fTr} N! Пробај да наместиш тачно F_в = ${cur.fTr} N за равномерно кретање!</div>`;
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    }
    container.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      cur = surfs.find((x) => x.id === b.dataset.s);
      container.querySelectorAll('[data-s]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      test();
    }));
    container.querySelector('#s43-p').addEventListener('input', (e) => { pull = Number(e.target.value); container.querySelector('#t43-p').textContent = pull; });
    container.querySelector('#g43-go').addEventListener('click', test);
    test();
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 4-4: Свемирска вага (Q = m · g) ==================== */
  function game4_4(container) {
    const worlds = [
      { id: 'earth', name: '🌍 Земља', g: 9.81 },
      { id: 'moon', name: '🌙 Месец', g: 1.63 },
      { id: 'mars', name: '🔴 Марс', g: 3.72 },
      { id: 'jup', name: '🟠 Јупитер', g: 24.8 },
      { id: 'fall', name: '🚀 Слободан пад', g: 0 }
    ];
    let w = worlds[0], m = 50;
    container.innerHTML = `
      <div class="game-controls">
        ${worlds.map((x, i) => `<button class="ctrl-btn ${i === 0 ? 'active' : ''}" data-w="${x.id}">${x.name}</button>`).join('')}
        <div class="ctrl-group">⚖️ Маса <span class="math">m</span>: <strong id="t44-m">50</strong> kg <input type="range" id="s44-m" min="10" max="100" step="5" value="50" /></div>
      </div>
      <div id="g44-panel" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;"></div>
    `;
    const panel = container.querySelector('#g44-panel');
    function draw() {
      const Q = m * w.g;
      panel.innerHTML = `
        <div style="background:#f0fdfa;border:2px solid #99f6e4;border-radius:16px;padding:16px;text-align:center;">
          <div style="font-size:0.85rem;font-weight:800;color:var(--teal-dark);">МАСА (m) — УВЕК ИСТА!</div>
          <div style="font-size:1.8rem;font-weight:900;font-family:var(--font-mono);color:var(--ink);">${m} kg</div>
        </div>
        <div style="background:#fff1f2;border:2px solid #fda4af;border-radius:16px;padding:16px;text-align:center;">
          <div style="font-size:0.85rem;font-weight:800;color:#be123c;">ТЕЖИНА (Q = m · g)</div>
          <div style="font-size:1.8rem;font-weight:900;font-family:var(--font-mono);color:#be123c;">${fmt(Q, 1)} N</div>
        </div>
        <div style="background:#fffbeb;border:2px solid #fcd34d;border-radius:16px;padding:16px;text-align:center;">
          <div style="font-size:0.85rem;font-weight:800;color:#92400e;">${w.name}</div>
          <div style="font-size:1.05rem;font-weight:800;margin-top:6px;">${w.id === 'fall' ? 'Бестежинско стање (Q = 0)!' : `g = ${fmt(w.g, 2)} N/kg`}</div>
        </div>
      `;
      if (global.Translit) global.Translit.applyToNode(panel);
    }
    container.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => {
      w = worlds.find((x) => x.id === b.dataset.w);
      container.querySelectorAll('[data-w]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      draw();
    }));
    container.querySelector('#s44-m').addEventListener('input', (e) => { m = Number(e.target.value); container.querySelector('#t44-m').textContent = m; draw(); });
    draw();
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 4-5: Магнети & Промена брзине ==================== */
  function game4_5(container) {
    return mountSorterGame(container, {
      categories: [
        { id: 'acc', label: '⚡ Убрзава' },
        { id: 'brk', label: '🛑 Успорава' },
        { id: 'crv', label: '↪️ Мења правац' },
        { id: 'rep', label: '💥 Одбијају се' },
        { id: 'att', label: '🧲 Привлаче се' }
      ],
      items: [
        { ico: '🍎', text: 'Јабука пада са дрвета наниже (v и mg у истом смеру)', cat: 'acc', why: 'Исти смер силе и брзине → убрзава!' },
        { ico: '🏀', text: 'Лопта бачена право увис (v навише, mg наниже)', cat: 'brk', why: 'Супротан смер силе и брзине → успорава!' },
        { ico: '⚽', text: 'Ветар дува са стране под правим углом на лопту у лету', cat: 'crv', why: 'Сила под углом мења правац кретања!' },
        { ico: '🧲', text: 'Приближимо N пол једног и N пол другог магнета', cat: 'rep', why: 'Истоимени полови (N и N) се одбијају!' },
        { ico: '⚡', text: 'Позитивно (+) стакло и негативна (−) пластика', cat: 'att', why: 'Разноимена наелектрисања (+ и −) се привлаче!' }
      ],
      winMsg: 'Браво! Савршено знаш и силе на даљину и како сила мења брзину!'
    });
  }

  /* ==================== GAME 5-1: Детектив супстанција (ρ = m/V) ==================== */
  function game5_1(container) {
    const samples = [
      { id: 'wood', m: 160, V: 200, rho: 0.8, name: 'Дрво (0,8 g/cm³)' },
      { id: 'al', m: 270, V: 100, rho: 2.7, name: 'Алуминијум (2,7 g/cm³)' },
      { id: 'fe', m: 390, V: 50, rho: 7.8, name: 'Гвожђе (7,8 g/cm³)' },
      { id: 'au', m: 193, V: 10, rho: 19.3, name: 'Злато (19,3 g/cm³)' }
    ];
    let idx = 0;
    function render() {
      const s = samples[idx];
      container.innerHTML = `
        <div class="game-controls">
          ${samples.map((_, i) => `<button class="ctrl-btn ${i === idx ? 'active' : ''}" data-i="${i}">Тајни узорак #${i + 1}</button>`).join('')}
        </div>
        <div style="background:#f8fafc;border:2px solid #cbd5e1;border-radius:16px;padding:16px;margin-bottom:14px;">
          <p style="margin:0 0 8px;font-weight:800;">🔬 Лабораторијски налаз за Тајни узорак #${idx + 1}:</p>
          <div style="display:flex;gap:14px;flex-wrap:wrap;font-family:var(--font-mono);font-weight:800;font-size:1.1rem;">
            <span class="math">Вага: m = ${s.m} g</span>
            <span class="math">Мензура: V = ${s.V} cm³</span>
          </div>
          <p style="margin:10px 0 0;font-size:0.88rem;color:var(--ink-soft);">Табела густина: Дрво 0,8 · Вода 1,0 · Алуминијум 2,7 · Гвожђе 7,8 · Злато 19,3 g/cm³</p>
        </div>
        <div class="game-controls">
          <span style="font-weight:800;">1) Густина <span class="math">ρ = m / V</span>:</span>
          <input type="text" inputmode="decimal" class="quiz-num-input" id="g51-rho" placeholder="Број..." style="width:105px;" />
          <span class="quiz-unit-label no-translit">g/cm³</span>
          <select id="g51-mat" class="quiz-unit-select">
            <option value="">— Изабери материјал —</option>
            ${samples.map((x) => `<option value="${x.id}">${x.name.split(' ')[0]}</option>`).join('')}
          </select>
          <button class="btn btn-primary btn-sm" id="g51-go">Откриј узорак! 🔍</button>
        </div>
        <div id="g51-fb"></div>
      `;
      container.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.i); render(); }));
      container.querySelector('#g51-go').addEventListener('click', () => {
        const uRho = parseN(container.querySelector('#g51-rho').value);
        const uMat = container.querySelector('#g51-mat').value;
        const fb = container.querySelector('#g51-fb');
        if (!Number.isNaN(uRho) && Math.abs(uRho - s.rho) <= 0.05 && uMat === s.id) {
          fb.innerHTML = `<div class="game-feedback ok">✅ БИНГО! ρ = ${s.m} / ${s.V} = <strong>${fmt(s.rho, 1)} g/cm³ (${Math.round(s.rho * 1000)} kg/m³)</strong> → то је <strong>${s.name}</strong>!</div>`;
          Celebrate.celebrateAnswer('Тајни материјал откривен! 🔍', s.name);
        } else {
          fb.innerHTML = `<div class="game-feedback err">💡 Подели масу са запремином: <span class="math">ρ = ${s.m} g / ${s.V} cm³ = <strong>${fmt(s.rho, 1)} g/cm³</strong></span> → <strong>${s.name}</strong>!</div>`;
          Celebrate.playGentleHintTone();
        }
        if (global.Translit) global.Translit.applyToNode(fb);
      });
      if (global.Translit) global.Translit.applyToNode(container);
    }
    render();
    return () => {};
  }

  /* ==================== GAME 5-2: Плива, Лебди или Тоне? ==================== */
  function game5_2(container) {
    const liquids = [
      { id: 'oil', name: '🟡 Уље (850)', rho: 850, col: 'rgba(250,204,21,0.45)' },
      { id: 'water', name: '💧 Чиста вода (1000)', rho: 1000, col: 'rgba(56,189,248,0.42)' },
      { id: 'salt', name: '🧂 Слана вода (1100)', rho: 1100, col: 'rgba(20,184,166,0.42)' },
      { id: 'hg', name: '⚪ Жива (13 600)', rho: 13600, col: 'rgba(148,163,184,0.65)' }
    ];
    const items = [
      { id: 'wood', name: '🪵 Дрво (700)', rho: 700 },
      { id: 'ice', name: '🧊 Лед (920)', rho: 920 },
      { id: 'egg', name: '🥚 Јаје (1050)', rho: 1050 },
      { id: 'fe', name: '🔩 Гвожђе (7800)', rho: 7800 },
      { id: 'au', name: '🪙 Злато (19 300)', rho: 19300 }
    ];
    let liq = liquids[1], item = items[2];
    container.innerHTML = `
      <div class="game-controls">
        <span style="font-weight:800;">Течност:</span>
        ${liquids.map((l, i) => `<button class="ctrl-btn ${i === 1 ? 'active' : ''}" data-l="${l.id}">${l.name}</button>`).join('')}
      </div>
      <div class="game-controls">
        <span style="font-weight:800;">Тело:</span>
        ${items.map((x, i) => `<button class="ctrl-btn ${i === 2 ? 'active' : ''}" data-x="${x.id}">${x.name}</button>`).join('')}
      </div>
      <div class="game-canvas-wrap"><canvas id="c-sink" width="800" height="175"></canvas></div>
      <div id="g52-fb"></div>
    `;
    const cv = container.querySelector('#c-sink');
    const ctx = cv.getContext('2d');
    const fb = container.querySelector('#g52-fb');

    function draw() {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 800, 175);
      ctx.fillStyle = liq.col; ctx.fillRect(220, 48, 360, 112);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.strokeRect(220, 26, 360, 134);

      const floats = item.rho < liq.rho;
      const hovers = item.rho === liq.rho;
      const y = floats ? 34 : hovers ? 92 : 124;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(364, y, 72, 34);
      ctx.fillStyle = '#fff'; ctx.font = '800 12px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${item.rho}`, 400, y + 21);

      fb.innerHTML = floats
        ? `<div class="game-feedback ok">⬆️ <strong>ПЛИВА!</strong> Густина тела (${item.rho} kg/m³) &lt; густина течности (${liq.rho} kg/m³)!</div>`
        : hovers
          ? `<div class="game-feedback info">⏸️ <strong>ЛЕБДИ!</strong> Густине су потпуно једнаке (${item.rho} = ${liq.rho} kg/m³)!</div>`
          : `<div class="game-feedback err">⬇️ <strong>ТОНЕ!</strong> Густина тела (${item.rho} kg/m³) &gt; густина течности (${liq.rho} kg/m³)!</div>`;
      if (global.Translit) global.Translit.applyToNode(fb);
    }

    container.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => {
      liq = liquids.find((x) => x.id === b.dataset.l);
      container.querySelectorAll('[data-l]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      draw();
    }));
    container.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => {
      item = items.find((x) => x.id === b.dataset.x);
      container.querySelectorAll('[data-x]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      draw();
    }));
    draw();
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 6-1: Цигла на 3 стране (p = F / S) ==================== */
  function game6_1(container) {
    // Brick 20 cm x 10 cm x 5 cm, Weight F = 40 N
    const faces = [
      { id: 'big', label: '🧱 Најшира (20 × 10 cm = 200 cm²)', sM2: 0.02, p: 2000 },
      { id: 'mid', label: '🧱 Средња (20 × 5 cm = 100 cm²)', sM2: 0.01, p: 4000 },
      { id: 'sml', label: '📌 Најужа (10 × 5 cm = 50 cm²)', sM2: 0.005, p: 8000 }
    ];
    let cur = faces[0];
    container.innerHTML = `
      <div class="game-controls">
        ${faces.map((f, i) => `<button class="ctrl-btn ${i === 0 ? 'active' : ''}" data-f="${f.id}">${f.label}</button>`).join('')}
      </div>
      <p style="font-weight:800;margin:0 0 10px;">Тежина цигле је <span class="math">F = 40 N</span>. Израчунај притисак <span class="math">p = F / S</span> на снег у паскалима (Pa)!</p>
      <div class="game-controls">
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g61-ans" placeholder="Број..." style="width:120px;" />
        <span class="quiz-unit-label no-translit">Pa</span>
        <button class="btn btn-coral btn-sm" id="g61-go">Провери притисак! ✓</button>
      </div>
      <div id="g61-fb"></div>
    `;
    const fb = container.querySelector('#g61-fb');
    container.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
      cur = faces.find((x) => x.id === b.dataset.f);
      container.querySelectorAll('[data-f]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      container.querySelector('#g61-ans').value = '';
      fb.innerHTML = '';
    }));
    container.querySelector('#g61-go').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g61-ans').value);
      if (!Number.isNaN(u) && Math.abs(u - cur.p) <= 10) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Браво! S = ${fmt(cur.sM2, 3)} m² → p = 40 / ${fmt(cur.sM2, 3)} = <strong>${cur.p} Pa</strong>!</div>`;
        Celebrate.celebrateAnswer('Тачан притисак! 🧱', `p = ${cur.p} Pa`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 Претвори cm² у m² (÷ 10 000): <span class="math">S = ${fmt(cur.sM2, 3)} m²</span> → <span class="math">p = 40 / ${fmt(cur.sM2, 3)} = <strong>${cur.p} Pa</strong></span>!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 6-2: Подморница (p = ρ · g · h) ==================== */
  function game6_2(container) {
    let h = 2, rho = 1000;
    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">🤿 Дубина <span class="math">h</span>: <strong id="t62-h">2</strong> m <input type="range" id="s62-h" min="1" max="10" step="1" value="2" /></div>
        <button class="ctrl-btn active" data-r="1000">💧 Вода (1000)</button>
        <button class="ctrl-btn" data-r="800">🟡 Уље (800)</button>
        <button class="ctrl-btn" data-r="1030">🌊 Море (1030)</button>
      </div>
      <div class="game-controls">
        <span style="font-weight:800;">🎯 Израчунај <span class="math">p = ρ · g · h</span> (узми <span class="math">g = 10 N/kg</span>) у <strong>kPa</strong>:</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g62-ans" placeholder="Број..." style="width:110px;" />
        <span class="quiz-unit-label no-translit">kPa</span>
        <button class="btn btn-primary btn-sm" id="g62-go">Провери ✓</button>
      </div>
      <div id="g62-fb"></div>
    `;
    const fb = container.querySelector('#g62-fb');
    container.querySelector('#s62-h').addEventListener('input', (e) => { h = Number(e.target.value); container.querySelector('#t62-h').textContent = h; fb.innerHTML = ''; });
    container.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
      rho = Number(b.dataset.r);
      container.querySelectorAll('[data-r]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      fb.innerHTML = '';
    }));
    container.querySelector('#g62-go').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g62-ans').value);
      const ansKpa = (rho * 10 * h) / 1000;
      if (!Number.isNaN(u) && Math.abs(u - ansKpa) <= 0.2) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Сјајно! p = ${rho} · 10 · ${h} = ${rho * 10 * h} Pa = <strong>${fmt(ansKpa, 2)} kPa</strong>!</div>`;
        Celebrate.celebrateAnswer('Хидростатика за 5+! 🤿', `p = ${fmt(ansKpa, 2)} kPa`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 <span class="math">p = ${rho} · 10 · ${h} = ${rho * 10 * h} Pa</span> → подели са 1000 за kPa = <strong>${fmt(ansKpa, 2)} kPa</strong>!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  /* ==================== GAME 6-3: Торичели на врху планине ==================== */
  function game6_3(container) {
    const spots = [
      { name: '🌊 Јадранско море (0 m)', alt: 0, cm: 76, kpa: 101.3 },
      { name: '🏔️ Копаоник (2017 m)', alt: 2017, cm: 59, kpa: 79.3 },
      { name: '🏔️ Мон Блан (4808 m)', alt: 4808, cm: 41, kpa: 55.4 },
      { name: '✈️ Висина 5500 m', alt: 5500, cm: 38, kpa: 50.6 },
      { name: '🏔️ Монт Еверест (8848 m)', alt: 8848, cm: 25, kpa: 33.7 }
    ];
    let idx = 0;
    function draw() {
      const s = spots[idx];
      container.innerHTML = `
        <div class="game-controls">
          ${spots.map((x, i) => `<button class="ctrl-btn ${i === idx ? 'active' : ''}" data-i="${i}">${x.name}</button>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;">
          <div style="background:#f0fdfa;border:2px solid #99f6e4;border-radius:16px;padding:15px;text-align:center;">
            <div style="font-size:0.82rem;font-weight:800;color:var(--teal-dark);">НАДМОРСКА ВИСИНА</div>
            <div style="font-size:1.6rem;font-weight:900;font-family:var(--font-mono);">${s.alt} m</div>
          </div>
          <div style="background:#fff1f2;border:2px solid #fda4af;border-radius:16px;padding:15px;text-align:center;">
            <div style="font-size:0.82rem;font-weight:800;color:#be123c;">СТУБ ЖИВЕ (ТОРИЧЕЛИ)</div>
            <div style="font-size:1.6rem;font-weight:900;font-family:var(--font-mono);color:#be123c;">${s.cm} cm Hg</div>
          </div>
          <div style="background:#fffbeb;border:2px solid #fcd34d;border-radius:16px;padding:15px;text-align:center;">
            <div style="font-size:0.82rem;font-weight:800;color:#92400e;">АТМОСФЕРСКИ ПРИТИСАК</div>
            <div style="font-size:1.6rem;font-weight:900;font-family:var(--font-mono);color:#92400e;">${fmt(s.kpa, 1)} kPa</div>
          </div>
        </div>
        <div class="game-feedback info" style="margin-top:12px;">
          💡 Примети како на <strong>5500 m</strong> притисак падне тачно на <strong>ПОЛОВИНУ</strong> (са 76 cm на 38 cm живе)!
        </div>
      `;
      container.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.i); draw(); }));
      if (global.Translit) global.Translit.applyToNode(container);
    }
    draw();
    return () => {};
  }

  /* ==================== GAME 6-4: Ауто-сервис Хидраулична дизалица ==================== */
  function game6_4(container) {
    let s1 = 10, s2 = 200, f1 = 100;
    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">Ужи клип <span class="math">S₁</span>: <strong id="t64-s1">10</strong> cm² <input type="range" id="s64-s1" min="5" max="50" step="5" value="10" /></div>
        <div class="ctrl-group">Шири клип <span class="math">S₂</span>: <strong id="t64-s2">200</strong> cm² <input type="range" id="s64-s2" min="100" max="500" step="50" value="200" /></div>
        <div class="ctrl-group">Сила <span class="math">F₁</span>: <strong id="t64-f1">100</strong> N <input type="range" id="s64-f1" min="50" max="400" step="50" value="100" /></div>
      </div>
      <div class="game-controls">
        <span style="font-weight:800;">🎯 Израчунај силу на ширем клипу <span class="math">F₂ = (S₂ / S₁) · F₁</span>:</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="g64-ans" placeholder="Број..." style="width:120px;" />
        <span class="quiz-unit-label no-translit">N</span>
        <button class="btn btn-coral btn-sm" id="g64-go">Подигни ауто! 🚗</button>
      </div>
      <div id="g64-fb"></div>
    `;
    const fb = container.querySelector('#g64-fb');
    container.querySelector('#s64-s1').addEventListener('input', (e) => { s1 = Number(e.target.value); container.querySelector('#t64-s1').textContent = s1; fb.innerHTML = ''; });
    container.querySelector('#s64-s2').addEventListener('input', (e) => { s2 = Number(e.target.value); container.querySelector('#t64-s2').textContent = s2; fb.innerHTML = ''; });
    container.querySelector('#s64-f1').addEventListener('input', (e) => { f1 = Number(e.target.value); container.querySelector('#t64-f1').textContent = f1; fb.innerHTML = ''; });
    container.querySelector('#g64-go').addEventListener('click', () => {
      const u = parseN(container.querySelector('#g64-ans').value);
      const ans = (s2 / s1) * f1;
      if (!Number.isNaN(u) && Math.abs(u - ans) <= 2) {
        fb.innerHTML = `<div class="game-feedback ok">✅ БРАВО! Увећање је ${fmt(s2 / s1, 2)}× → F₂ = <strong>${fmt(ans, 0)} N</strong>! Ауто је подигнут! 🚗</div>`;
        Celebrate.celebrateAnswer('Хидраулична преса ради! 🚗', `F₂ = ${fmt(ans, 0)} N`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 По Паскаловом закону: <span class="math">F₂ = (${s2} / ${s1}) · ${f1} N = <strong>${fmt(ans, 0)} N</strong></span>!</div>`;
        Celebrate.playGentleHintTone();
      }
      if (global.Translit) global.Translit.applyToNode(fb);
    });
    if (global.Translit) global.Translit.applyToNode(container);
    return () => {};
  }

  global.MiniGames.registerMiniGames({
    'game-1-1': game1_1,
    'game-1-2': game1_2,
    'game-2-1': game2_1,
    'game-2-2': game2_2,
    'game-2-3': game2_3,
    'game-2-4': game2_4,
    'game-4-1': game4_1,
    'game-4-2': game4_2,
    'game-4-3': game4_3,
    'game-4-4': game4_4,
    'game-4-5': game4_5,
    'game-5-1': game5_1,
    'game-5-2': game5_2,
    'game-6-1': game6_1,
    'game-6-2': game6_2,
    'game-6-3': game6_3,
    'game-6-4': game6_4
  });
})(window);
