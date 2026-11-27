/* =========================================================
   ВИЗУЕЛНЕ АНИМАЦИЈЕ ФОРМУЛА ЗА ЦЕЛУ КЊИГУ (Pure Canvas 60fps)
   17 живих интерактивних анимација за Поглавља 1, 2, 4, 5 и 6!
   (Поглавље 3 · Кретање има 7 анимација у js/formula-animations.js)
   ========================================================= */
(function (global) {
  const FA = global.FormulaAnimations;
  if (!FA) return;
  const { tr, fmt, drawArrow, drawRoundRect } = FA.helpers;

  function createLoop(onTick) {
    let playing = true;
    let rafId = null;
    let lastTs = null;
    function frame(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) onTick(dt);
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
    return {
      toggle() {
        playing = !playing;
        lastTs = null;
        return playing;
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  function makeStudio(host, { pill, title, tabs, defaultTab, height = 240 }) {
    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">${pill}</span>
          <h3>${title}</h3>
        </div>
        <div class="fa-controls">
          ${tabs.map((t) => `<button class="fa-tab ${t.id === defaultTab ? 'active' : ''}" data-t="${t.id}">${t.label}</button>`).join('')}
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="${height}"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;
    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');
    return { cv, ctx, hud, playBtn };
  }

  function bindTabs(host, onChange) {
    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onChange(btn.dataset.t);
      });
    });
  }

  /* ==================== 1-1: 5 ГРУПА ПОЈАВА & ОГЛЕД СА ПАПИРОМ ==================== */
  function anim1_1(host) {
    let tab = 'papers';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Оглед из уџбеника',
      title: 'Физичке појаве и изненађујући оглед са 2 листа папира!',
      tabs: [
        { id: 'papers', label: '💨 Два листа папира' },
        { id: 'prism', label: '🌈 Светлост (Призма)' },
        { id: 'orbit', label: '🪐 Кретање & Микросвет' }
      ],
      defaultTab: 'papers'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'papers') {
        const blow = 0.5 + 0.5 * Math.sin(simT * 2.2);
        const gap = 95 - blow * 52;
        const cx = W / 2;

        // Air stream arrows going DOWN between papers
        ctx.fillStyle = `rgba(14,165,164,${0.12 + blow * 0.2})`;
        drawRoundRect(ctx, cx - gap / 2 + 8, 22, Math.max(18, gap - 16), 192, 12);
        ctx.fill();
        for (let i = 0; i < 3; i++) {
          const yy = ((simT * 130 + i * 65) % 165) + 32;
          drawArrow(ctx, cx, yy, cx, yy + 32, '#0ea5a4', 3, 9);
        }

        // Left & Right paper sheets bending INWARD!
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 56, 36);
        ctx.quadraticCurveTo(cx - 56 + blow * 28, 125, cx - gap / 2, 204);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx + 56, 36);
        ctx.quadraticCurveTo(cx + 56 - blow * 28, 125, cx + gap / 2, 204);
        ctx.stroke();

        // Outer air pushing inward!
        drawArrow(ctx, cx - 150, 125, cx - 72, 125, '#ff6b4a', 4, 11);
        drawArrow(ctx, cx + 150, 125, cx + 72, 125, '#ff6b4a', 4, 11);

        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillStyle = '#be123c';
        ctx.textAlign = 'center';
        ctx.fillText(tr('Спољашњи ваздух гура →'), cx - 165, 108);
        ctx.fillText(tr('← Спољашњи ваздух гура'), cx + 165, 108);
        ctx.fillStyle = '#0f766e';
        ctx.fillText(tr('Брз млаз ваздуха → МАЊИ притисак!'), cx, 228);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Оглед:</strong> Када дунеш између папира, они се <strong>ПРИБЛИЖЕ</strong>!</div>
          <div class="fa-eq-chip gold"><strong>Поука:</strong> У физици сваку претпоставку проверавамо <strong>експериментом</strong>!</div>
        `;
      } else if (tab === 'prism') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, W, H);
        // White beam
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(40, 155);
        ctx.lineTo(318, 118);
        ctx.stroke();
        // Prism triangle
        ctx.fillStyle = 'rgba(186,230,253,0.32)';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(360, 42);
        ctx.lineTo(270, 195);
        ctx.lineTo(450, 195);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Rainbow fan!
        const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'];
        cols.forEach((c, i) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(402 + i * 2, 115 + i * 4);
          const wave = Math.sin(simT * 4 - i) * 3;
          ctx.lineTo(720, 74 + i * 22 + wave);
          ctx.stroke();
        });
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(tr('Бела светлост'), 46, 134);
        ctx.fillText(tr('Спектар дуге (7 боја)'), 520, 46);
        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Светлосна појава:</strong> Бела светлост се разлаже на све боје дуге!</div>
          <div class="fa-eq-chip coral"><strong>Веза са медицином:</strong> Светлост, ласери и рендген су електромагнетни таласи.</div>
        `;
      } else {
        ctx.fillStyle = '#0b132b';
        ctx.fillRect(0, 0, W, H);
        // Solar system left
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(190, 120, 26, 0, Math.PI * 2);
        ctx.fill();
        [56, 88].forEach((r, idx) => {
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(190, 120, r, 0, Math.PI * 2);
          ctx.stroke();
          const a = simT * (1.8 - idx * 0.7);
          ctx.fillStyle = idx === 0 ? '#38bdf8' : '#fb7185';
          ctx.beginPath();
          ctx.arc(190 + Math.cos(a) * r, 120 + Math.sin(a) * r, 9 - idx, 0, Math.PI * 2);
          ctx.fill();
        });
        // Atom right
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(560, 120, 14, 0, Math.PI * 2);
        ctx.fill();
        [0, Math.PI / 3, -Math.PI / 3].forEach((rot, i) => {
          ctx.save();
          ctx.translate(560, 120);
          ctx.rotate(rot);
          ctx.strokeStyle = 'rgba(56,189,248,0.45)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 0, 74, 24, 0, 0, Math.PI * 2);
          ctx.stroke();
          const a = simT * 3.4 + i * 2.1;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 74, Math.sin(a) * 24, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        ctx.fillStyle = '#f8fafc';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tr('КОСМОС (планете)'), 190, 224);
        ctx.fillText(tr('МИКРОСВЕТ (електрони у атому)'), 560, 224);
        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Универзалност:</strong> Физика проучава и планете и сићушне атоме!</div>
          <div class="fa-eq-chip gold"><strong>Електрон:</strong> повезује струју, светлост, топлоту и рендген.</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 1-2: ГАЛИЛЕЈ (ВАЗДУХ vs ВАКУУМ) & МАТЕРИЈА ==================== */
  function anim1_2(host) {
    let tab = 'vacuum';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Експеримент vs Посматрање',
      title: 'Галилејев оглед: Ваздух vs Вакуум · Супстанција и Поља',
      tabs: [
        { id: 'vacuum', label: '🌌 Ваздух vs Вакуум' },
        { id: 'fields', label: '🧲 Физичка поља' }
      ],
      defaultTab: 'vacuum'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'vacuum') {
        const p = (simT % 3.2) / 2.2;
        const tFall = Math.min(1, p);
        // Left tube: Air
        ctx.fillStyle = '#e0f2fe';
        drawRoundRect(ctx, 70, 28, 250, 185, 16);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Right tube: Vacuum
        ctx.fillStyle = '#0f172a';
        drawRoundRect(ctx, 440, 28, 250, 185, 16);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.stroke();

        const yHeavy = 54 + tFall * tFall * 134;
        const yFeatherAir = 54 + Math.min(1, tFall * 0.55) * 134;
        const yFeatherVac = yHeavy;

        // Air tube objects
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(145, yHeavy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🪶', 245 + Math.sin(simT * 6) * 10, yFeatherAir + 6);

        // Vacuum tube objects (FALL TOGETHER!)
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(515, yHeavy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText('🪶', 615, yFeatherVac + 6);

        // Dashed sync line in vacuum
        ctx.strokeStyle = '#fbbf24';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(495, yHeavy);
        ctx.lineTo(635, yHeavy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillStyle = '#0369a1';
        ctx.fillText(tr('У ВАЗДУХУ (отпор кочи перо)'), 195, 228);
        ctx.fillStyle = '#1e293b';
        ctx.fillText(tr('У ВАКУУМУ (падају ПОТПУНО ИСТО!)'), 565, 228);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Експеримент:</strong> Уклањањем ваздуха (<strong>вакуум</strong>) кугла и перо падају исто!</div>
          <div class="fa-eq-chip gold"><strong>Галилеј:</strong> Мењамо <strong>један по један услов</strong> да откријемо закон!</div>
        `;
      } else {
        // Magnetic & Gravitational field acting without contact
        ctx.fillStyle = '#fefce8';
        drawRoundRect(ctx, 28, 22, 330, 194, 16);
        ctx.fill();
        ctx.fillStyle = '#f0fdfa';
        drawRoundRect(ctx, 400, 22, 330, 194, 16);
        ctx.fill();

        // Magnet pulling nail through air
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(65, 92, 55, 36);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(120, 92, 55, 36);
        ctx.fillStyle = '#fff';
        ctx.font = '900 16px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('S', 92, 116);
        ctx.fillText('N', 148, 116);

        const pull = 0.5 + 0.5 * Math.sin(simT * 2.8);
        const nailX = 285 - pull * 65;
        ctx.fillStyle = '#475569';
        ctx.fillRect(nailX, 105, 36, 10);
        for (let r = 1; r <= 3; r++) {
          ctx.strokeStyle = `rgba(37,99,235,${0.4 - r * 0.08})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(175, 110, 24 * r + (simT * 18) % 24, -0.7, 0.7);
          ctx.stroke();
        }

        // Earth & Apple (gravity field)
        ctx.fillStyle = '#0ea5a4';
        ctx.beginPath();
        ctx.arc(565, 190, 56, Math.PI, 0);
        ctx.fill();
        const ay = 52 + ((simT * 40) % 72);
        ctx.font = '28px sans-serif';
        ctx.fillText('🍎', 565, ay);
        drawArrow(ctx, 565, ay + 8, 565, ay + 34, '#ff6b4a', 3, 9);

        ctx.fillStyle = '#1e293b';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillText(tr('Магнетно поље (без додира!)'), 193, 200);
        ctx.fillText(tr('Гравитационо поље Земље'), 565, 200);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Материја = Супстанције + Физичка поља</strong></div>
          <div class="fa-eq-chip coral"><strong>Поља делују на даљину:</strong> гравитационо, електрично, магнетно!</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 2-1: ТАЧНОСТ СКАЛЕ (V₂ − V₁) / N ==================== */
  function anim2_1(host) {
    let tab = 'thermo';
    let simT = 0;
    const cfg = {
      thermo: { name: 'Термометар', v1: 36, v2: 37, n: 10, unit: '°C', acc: 0.1 },
      speedo: { name: 'Брзиномер', v1: 20, v2: 40, n: 4, unit: 'km/h', acc: 5 },
      ruler: { name: 'Лењир', v1: 2, v2: 3, n: 10, unit: 'cm', acc: 0.1 }
    };
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Очитавање скале',
      title: 'Како израчунати тачност инструмента: (V₂ − V₁) / N',
      tabs: [
        { id: 'thermo', label: '🌡️ Термометар (0,1 °C)' },
        { id: 'speedo', label: '🚗 Брзиномер (5 km/h)' },
        { id: 'ruler', label: '📏 Лењир (1 mm)' }
      ],
      defaultTab: 'thermo'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      const c = cfg[tab];
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      const x0 = 90, x1 = W - 90, span = x1 - x0;
      const stepPx = span / c.n;
      const hiIdx = Math.floor((simT * 2.2) % c.n);

      // Scale bar
      ctx.fillStyle = '#f1f5f9';
      drawRoundRect(ctx, 56, 72, W - 112, 86, 16);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Highlighted single smallest interval!
      ctx.fillStyle = 'rgba(14,165,164,0.28)';
      ctx.fillRect(x0 + hiIdx * stepPx, 76, stepPx, 78);

      for (let i = 0; i <= c.n; i++) {
        const tx = x0 + i * stepPx;
        const isMajor = i === 0 || i === c.n;
        const isMid = c.n === 10 && i === 5;
        ctx.strokeStyle = isMajor ? '#0f172a' : '#475569';
        ctx.lineWidth = isMajor ? 4 : isMid ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(tx, 74);
        ctx.lineTo(tx, isMajor ? 132 : isMid ? 120 : 108);
        ctx.stroke();

        if (i < c.n) {
          ctx.fillStyle = i === hiIdx ? '#0f766e' : '#94a3b8';
          ctx.font = '800 12px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(i + 1), tx + stepPx / 2, 146);
        }
      }

      // Labels V1 and V2
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 18px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${c.v1} ${c.unit}`, x0, 56);
      ctx.fillText(`${c.v2} ${c.unit}`, x1, 56);

      // Animated pointer arrow over highlighted interval
      const px = x0 + (hiIdx + 0.5) * stepPx;
      drawArrow(ctx, px, 206, px, 164, '#ff6b4a', 3.5, 10);
      ctx.fillStyle = '#be123c';
      ctx.font = '800 14px Nunito, sans-serif';
      ctx.fillText(tr(`1 подеок = ${fmt(c.acc, 1)} ${c.unit} (број размака N = ${c.n})`), W / 2, 226);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Формула:</strong> <span class="math">(${c.v2} − ${c.v1}) / ${c.n} = ${fmt(c.acc, 1)} ${c.unit}</span></div>
        <div class="fa-eq-chip gold"><strong>Важно:</strong> Броји <strong>размаке (${c.n})</strong> између два суседна броја, НЕ цртице!</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 2-2: ЗАШТО ЈЕ 1 m² = 100 dm² = 10 000 cm² ==================== */
  function anim2_2(host) {
    let tab = 'grid';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Замка квадратних јединица!',
      title: 'Зашто је 1 m² = 100 dm² = 10 000 cm² (а НЕ 100)?',
      tabs: [
        { id: 'grid', label: '🟦 1 m² = 10 × 10 dm²' },
        { id: 'rect', label: '📐 Површина S = a · b' }
      ],
      defaultTab: 'grid'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'grid') {
        const sx = 64, sy = 36, size = 160;
        const filled = Math.min(100, Math.floor((simT * 28) % 120));
        const cell = size / 10;

        for (let r = 0; r < 10; r++) {
          for (let col = 0; col < 10; col++) {
            const idx = r * 10 + col;
            ctx.fillStyle = idx < filled ? '#14b8a6' : '#e2e8f0';
            ctx.fillRect(sx + col * cell + 1, sy + r * cell + 1, cell - 2, cell - 2);
          }
        }
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx, sy, size, size);

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('1 m = 10 dm = 100 cm', sx + size / 2, 24);

        // Right explanation box
        ctx.fillStyle = '#ffffff';
        drawRoundRect(ctx, 270, 32, 460, 174, 16);
        ctx.fill();
        ctx.strokeStyle = '#99f6e4';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = '900 16px Nunito, sans-serif';
        ctx.fillStyle = '#0f766e';
        ctx.fillText(tr(`Попуњено квадратића: ${filled} / 100 dm²`), 294, 68);

        ctx.font = '700 15px JetBrains Mono, monospace';
        ctx.fillStyle = '#1e293b';
        ctx.fillText('1 m² = 10 dm · 10 dm = 100 dm²', 294, 108);
        ctx.fillStyle = '#be123c';
        ctx.fillText('1 m² = 100 cm · 100 cm = 10 000 cm²!', 294, 144);
        ctx.fillStyle = '#475569';
        ctx.font = '700 13px Nunito, sans-serif';
        ctx.fillText(tr('Сваки корак (m² → dm² → cm² → mm²) множиш са 100!'), 294, 182);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>1 m² = 100 dm²</strong> (10 редова × 10 колона)</div>
          <div class="fa-eq-chip coral"><strong>1 m² = 10 000 cm²</strong> (100 × 100!)</div>
        `;
      } else {
        const a = 2 + Math.floor((simT * 0.7) % 5); // 2..6
        const b = 3;
        const cell = 38;
        const ox = 110, oy = 56;
        for (let r = 0; r < b; r++) {
          for (let c = 0; c < a; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#38bdf8' : '#0ea5a4';
            ctx.fillRect(ox + c * cell + 2, oy + r * cell + 2, cell - 4, cell - 4);
          }
        }
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(ox, oy, a * cell, b * cell);

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 15px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`a = ${a} m`, ox + (a * cell) / 2, oy - 12);
        ctx.textAlign = 'right';
        ctx.fillText(`b = ${b} m`, ox - 12, oy + (b * cell) / 2 + 5);

        ctx.textAlign = 'left';
        ctx.font = '900 22px JetBrains Mono, monospace';
        ctx.fillStyle = '#0f766e';
        ctx.fillText(`S = a · b = ${a} · ${b} = ${a * b} m²`, 410, 118);
        ctx.font = '700 15px JetBrains Mono, monospace';
        ctx.fillStyle = '#b45309';
        ctx.fillText(`O = 2·(${a} + ${b}) = ${2 * (a + b)} m`, 410, 152);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Површина:</strong> <span class="math">S = ${a} m · ${b} m = ${a * b} m²</span></div>
          <div class="fa-eq-chip gold"><strong>У dm²:</strong> <span class="math">${a * b * 100} dm²</span></div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 2-3: МЕНЗУРА V = V₂ − V₁ & 1 dm³ = 1 L ==================== */
  function anim2_3(host) {
    let tab = 'menzura';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Неправилна тела & Запремина',
      title: 'Мензура: V = V₂ − V₁ (и зашто је 1 mL = 1 cm³)',
      tabs: [
        { id: 'menzura', label: '🧪 Потапање камена' },
        { id: 'liter', label: '🧊 1 dm³ = 1 L = 1000 cm³' }
      ],
      defaultTab: 'menzura'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'menzura') {
        const cyc = (simT % 4.5) / 4.5;
        const drop = cyc < 0.25 ? 0 : cyc < 0.6 ? (cyc - 0.25) / 0.35 : cyc < 0.85 ? 1 : 1 - (cyc - 0.85) / 0.15;
        const V1 = 30, Vstone = 36;
        const curV = V1 + drop * Vstone;

        const cx = 190, topY = 26, botY = 212, cw = 84;
        const volToY = (v) => botY - (v / 100) * (botY - topY - 12);

        // Water
        const wy = volToY(curV);
        ctx.fillStyle = 'rgba(56,189,248,0.55)';
        ctx.fillRect(cx - cw / 2 + 4, wy, cw - 8, botY - wy);

        // Stone suspended by thread
        const stoneY = 44 + drop * (botY - 68);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, 10);
        ctx.lineTo(cx, stoneY);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(cx, stoneY, 18, 13, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Cylinder outline + ticks
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - cw / 2, topY, cw, botY - topY);
        ctx.font = '700 11px JetBrains Mono, monospace';
        ctx.fillStyle = '#334155';
        ctx.textAlign = 'right';
        for (let v = 10; v <= 90; v += 20) {
          const ty = volToY(v);
          ctx.beginPath();
          ctx.moveTo(cx - cw / 2, ty);
          ctx.lineTo(cx - cw / 2 + 16, ty);
          ctx.stroke();
          ctx.fillText(`${v}`, cx - cw / 2 - 6, ty + 4);
        }

        // V1 and V2 dashed markers
        const y1 = volToY(V1), y2 = volToY(curV);
        ctx.strokeStyle = '#0ea5a4';
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(cx + cw / 2, y1);
        ctx.lineTo(340, y1);
        ctx.stroke();
        ctx.strokeStyle = '#ff6b4a';
        ctx.beginPath();
        ctx.moveTo(cx + cw / 2, y2);
        ctx.lineTo(340, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Live formula box right
        ctx.fillStyle = '#ffffff';
        drawRoundRect(ctx, 355, 34, 375, 174, 16);
        ctx.fill();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = '800 14px Nunito, sans-serif';
        ctx.fillStyle = '#0f766e';
        ctx.fillText(tr(`Почетни ниво: V₁ = ${V1} mL`), 378, 72);
        ctx.fillStyle = '#be123c';
        ctx.fillText(tr(`Тренутни ниво: V₂ = ${fmt(curV, 0)} mL`), 378, 106);
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 19px JetBrains Mono, monospace';
        ctx.fillText(`V = V₂ − V₁ = ${fmt(curV - V1, 0)} cm³`, 378, 148);
        ctx.font = '700 13px Nunito, sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.fillText(tr('Очи увек у равни доњег дела менискуса!'), 378, 184);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Формула:</strong> <span class="math">V = V₂ − V₁ = 66 − 30 = 36 cm³</span></div>
          <div class="fa-eq-chip gold"><strong>Златна веза:</strong> <span class="math">1 mL = 1 cm³</span> · <span class="math">1 L = 1 dm³</span></div>
        `;
      } else {
        // 1 dm cube = 10x10x10 cm³ = 1 Liter!
        ctx.fillStyle = '#0ea5a4';
        ctx.fillRect(110, 74, 110, 110);
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.moveTo(110, 74);
        ctx.lineTo(155, 40);
        ctx.lineTo(265, 40);
        ctx.lineTo(220, 74);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.moveTo(220, 74);
        ctx.lineTo(265, 40);
        ctx.lineTo(265, 150);
        ctx.lineTo(220, 184);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.font = '900 17px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('1 dm³ = 1 L', 165, 134);

        drawArrow(ctx, 290, 115, 360, 115, '#ff6b4a', 5, 13);

        ctx.fillStyle = '#ffffff';
        drawRoundRect(ctx, 380, 42, 345, 152, 16);
        ctx.fill();
        ctx.strokeStyle = '#fcd34d';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 15px JetBrains Mono, monospace';
        ctx.fillText('1 dm³ = 10·10·10 cm³ = 1000 cm³', 398, 86);
        ctx.fillStyle = '#0f766e';
        ctx.fillText('1 m³ = 1000 dm³ = 1000 L', 398, 124);
        ctx.fillStyle = '#b45309';
        ctx.fillText('1 cm³ = 1 mL = 1000 mm³', 398, 162);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Сваки кубни корак:</strong> <span class="math">× 1000</span> (три нуле!)</div>
          <div class="fa-eq-chip gold"><strong>Литар воде:</strong> <span class="math">1 L = 1 dm³</span> има масу <span class="math">1 kg</span>!</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 2-4: ГРЕШКЕ МЕРЕЊА x_sr ± Δx & δ ==================== */
  function anim2_4(host) {
    let tab = 'abs';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Грешке мерења',
      title: 'Средња вредност, апсолутна (Δx) и релативна грешка (δ)',
      tabs: [
        { id: 'abs', label: '📏 x = x_sr ± Δx' },
        { id: 'rel', label: '🏆 Квалитет мерења (δ)' }
      ],
      defaultTab: 'abs'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'abs') {
        // Number line 800 .. 806 mm (exact textbook door example!)
        const x0 = 90, x1 = W - 90;
        const mapX = (v) => x0 + ((v - 799.5) / 7) * (x1 - x0);
        const yLine = 128;

        // Shaded interval 803 ± 3 = [800, 806]
        const pulse = 0.5 + 0.5 * Math.sin(simT * 2.5);
        ctx.fillStyle = `rgba(14,165,164,${0.12 + pulse * 0.14})`;
        drawRoundRect(ctx, mapX(800), yLine - 36, mapX(806) - mapX(800), 72, 12);
        ctx.fill();

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x0, yLine);
        ctx.lineTo(x1, yLine);
        ctx.stroke();

        ctx.font = '700 12px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        for (let v = 800; v <= 806; v++) {
          const px = mapX(v);
          ctx.fillStyle = '#334155';
          ctx.fillRect(px - 1, yLine - 7, 2, 14);
          ctx.fillText(`${v}`, px, yLine + 28);
        }

        // 3 measurements: 801, 802, 805
        [801, 802, 805].forEach((m, i) => {
          const px = mapX(m);
          ctx.fillStyle = '#6366f1';
          ctx.beginPath();
          ctx.arc(px, yLine - 22, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#3730a3';
          ctx.font = '800 12px Nunito, sans-serif';
          ctx.fillText(`d${i + 1}`, px, yLine - 36);
        });

        // Mean 802.7
        const xm = mapX(802.7);
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.arc(xm, yLine, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '900 13px JetBrains Mono, monospace';
        ctx.fillText('d_sr = 802,7', xm, yLine + 52);

        // Max deviation arrow to 805 (+2.3 -> rounds UP to 3 mm!)
        drawArrow(ctx, xm, yLine - 56, mapX(805), yLine - 56, '#ff6b4a', 3.5, 10);
        ctx.fillStyle = '#be123c';
        ctx.font = '900 13px Nunito, sans-serif';
        ctx.fillText(tr('Највеће одступање: 2,3 mm → заокружи НА ВИШЕ = 3 mm!'), W / 2, 42);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Запис:</strong> <span class="math">d = (803 ± 3) mm</span></div>
          <div class="fa-eq-chip coral"><strong>Правило:</strong> Δx на 1 значајну цифру <strong>УВЕК НА ВЕЋИ БРОЈ</strong>!</div>
        `;
      } else {
        // Sandor (0.55%) vs Marija (0.44%)
        const barW = 460;
        const sProg = Math.min(1, (simT % 3.5) / 1.4);
        ctx.textAlign = 'left';
        ctx.font = '800 15px Nunito, sans-serif';
        ctx.fillStyle = '#334155';
        ctx.fillText(tr('Шандор: δ = 0,55%'), 64, 72);
        ctx.fillStyle = '#fecdd3';
        drawRoundRect(ctx, 64, 84, barW * 0.85 * sProg, 34, 10);
        ctx.fill();

        ctx.fillStyle = '#065f46';
        ctx.fillText(tr('Марија: δ = 0,44%  🏆 КВАЛИТЕТНИЈЕ!'), 64, 152);
        ctx.fillStyle = '#34d399';
        drawRoundRect(ctx, 64, 164, barW * 0.68 * sProg, 34, 10);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 16px JetBrains Mono, monospace';
        ctx.fillText('δ = (Δx / x_sr) · 100%', 510, 128);

        hud.innerHTML = `
          <div class="fa-eq-chip ok"><strong>Квалитет мерења:</strong> МАЊА релативна грешка δ = БОЉЕ мерење!</div>
          <div class="fa-eq-chip gold"><strong>Јединица:</strong> δ нема јединицу (изражава се у <span class="math">%</span>).</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 4-1: РЕЗУЛТАНТА СИЛА F_R & ИНЕРЦИЈА ==================== */
  function anim4_1(host) {
    let tab = 'same';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Резултанта и Инерција',
      title: 'Сабирање сила (F_R) и Први Њутнов закон (F_R = 0)',
      tabs: [
        { id: 'same', label: '➡️➡️ Исти смер (+)' },
        { id: 'opp', label: '⬅️➡️ Супротни (−)' },
        { id: 'zero', label: '⚖️ Равнотежа (F_R = 0)' }
      ],
      defaultTab: 'same'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 168, W, 72);

      let f1 = 40, f2 = 30, fr = 70, shift = 0;
      if (tab === 'same') {
        fr = 70;
        shift = Math.min(220, ((simT * 95) % 260));
      } else if (tab === 'opp') {
        f1 = 60; f2 = 25; fr = 35;
        shift = Math.min(180, ((simT * 55) % 220));
      } else {
        f1 = 50; f2 = 50; fr = 0;
        shift = 0;
      }

      const bx = 250 + shift;
      // Crate
      ctx.fillStyle = '#f59e0b';
      drawRoundRect(ctx, bx - 36, 114, 72, 54, 10);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '900 15px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ТЕЛО', bx, 147);

      // Force vectors from point of application
      if (tab === 'same') {
        drawArrow(ctx, bx + 36, 130, bx + 36 + f1 * 2.2, 130, '#0ea5a4', 4, 11);
        drawArrow(ctx, bx + 36, 152, bx + 36 + f2 * 2.2, 152, '#6366f1', 4, 11);
        drawArrow(ctx, bx, 82, bx + fr * 2.2, 82, '#ff6b4a', 5.5, 13);
        ctx.fillStyle = '#be123c';
        ctx.font = '900 14px JetBrains Mono, monospace';
        ctx.fillText(`F_R = ${f1} + ${f2} = ${fr} N →`, bx + fr * 1.1, 68);
      } else if (tab === 'opp') {
        drawArrow(ctx, bx + 36, 140, bx + 36 + f1 * 2.2, 140, '#0ea5a4', 4.5, 11);
        drawArrow(ctx, bx - 36, 140, bx - 36 - f2 * 2.2, 140, '#6366f1', 4.5, 11);
        drawArrow(ctx, bx, 82, bx + fr * 2.2, 82, '#ff6b4a', 5.5, 13);
        ctx.fillStyle = '#be123c';
        ctx.font = '900 14px JetBrains Mono, monospace';
        ctx.fillText(`F_R = ${f1} − ${f2} = ${fr} N → (смер јаче!)`, bx + 50, 68);
      } else {
        drawArrow(ctx, bx + 36, 140, bx + 36 + f1 * 2.2, 140, '#0ea5a4', 4.5, 11);
        drawArrow(ctx, bx - 36, 140, bx - 36 - f2 * 2.2, 140, '#0ea5a4', 4.5, 11);
        ctx.fillStyle = '#047857';
        ctx.font = '900 16px Nunito, sans-serif';
        ctx.fillText(tr('F_R = 50 − 50 = 0 N → РАВНОТЕЖА (мирује или v = const)!'), W / 2, 66);
      }

      hud.innerHTML = tab === 'same'
        ? `<div class="fa-eq-chip teal"><strong>Исти смер:</strong> <span class="math">F<sub>R</sub> = F₁ + F₂ = 70 N</span></div><div class="fa-eq-chip gold">Силе се <strong>сабирају</strong>!</div>`
        : tab === 'opp'
          ? `<div class="fa-eq-chip coral"><strong>Супротни смерови:</strong> <span class="math">F<sub>R</sub> = 60 − 25 = 35 N</span></div><div class="fa-eq-chip gold">Смер <strong>јаче силе</strong>!</div>`
          : `<div class="fa-eq-chip ok"><strong>Први Њутнов закон:</strong> <span class="math">F<sub>R</sub> = 0</span> ⇒ мирује ИЛИ равномерно праволинијски!</div>`;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 4-2: ХУКОВ ЗАКОН F = k · Δl & ГРАФИК ==================== */
  function anim4_2(host) {
    let tab = 'k50';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Еластична сила',
      title: 'Опруга и Хуков закон: F = k · Δl + График F(Δl)',
      tabs: [
        { id: 'k50', label: '🌀 Мека опруга (k = 50 N/m)' },
        { id: 'k100', label: '🔩 Тврђа опруга (k = 100 N/m)' }
      ],
      defaultTab: 'k50'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      const k = tab === 'k50' ? 50 : 100;
      const F = 1 + ((simT * 1.1) % 4); // 1..5 N smoothly
      const dlCm = (F / k) * 100; // cm

      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      // Left: Ceiling + Coil Spring + Weight
      ctx.fillStyle = '#334155';
      ctx.fillRect(90, 18, 120, 10);
      const topY = 28;
      const baseLen = 65;
      const stretchPx = dlCm * 8.5;
      const endY = topY + baseLen + stretchPx;

      // Dashed l0 mark
      ctx.strokeStyle = '#94a3b8';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(68, topY + baseLen);
      ctx.lineTo(230, topY + baseLen);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw spring zig-zag
      ctx.strokeStyle = '#0ea5a4';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(150, topY);
      const coils = 9;
      for (let i = 1; i <= coils; i++) {
        const y = topY + (i / coils) * (endY - topY);
        const x = 150 + (i % 2 === 0 ? -16 : 16);
        ctx.lineTo(i === coils ? 150 : x, y);
      }
      ctx.stroke();

      // Weight block
      ctx.fillStyle = '#ff6b4a';
      drawRoundRect(ctx, 124, endY, 52, 34, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 13px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${fmt(F, 1)} N`, 150, endY + 22);

      // Δl bracket
      drawArrow(ctx, 212, topY + baseLen, 212, endY, '#be123c', 3, 8);
      ctx.fillStyle = '#be123c';
      ctx.textAlign = 'left';
      ctx.fillText(`Δl = ${fmt(dlCm, 1)} cm`, 222, (topY + baseLen + endY) / 2 + 5);

      // Right: Live F(Δl) straight line graph!
      const gx = 420, gy = 198, gw = 290, gh = 155;
      drawArrow(ctx, gx, gy, gx + gw, gy, '#1e293b', 2.5, 8);
      drawArrow(ctx, gx, gy, gx, gy - gh, '#1e293b', 2.5, 8);
      ctx.font = '800 12px JetBrains Mono, monospace';
      ctx.fillStyle = '#334155';
      ctx.fillText('Δl [cm]', gx + gw - 36, gy + 20);
      ctx.fillText('F [N]', gx - 42, gy - gh + 8);

      // Line for current k
      const maxDl = 11;
      const maxF = 6;
      const px = gx + (dlCm / maxDl) * (gw - 20);
      const py = gy - (F / maxF) * (gh - 18);

      ctx.strokeStyle = '#0ea5a4';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      const fullDl = Math.min(maxDl, (5.5 / k) * 100);
      const fullF = (k * fullDl) / 100;
      ctx.lineTo(gx + (fullDl / maxDl) * (gw - 20), gy - (fullF / maxF) * (gh - 18));
      ctx.stroke();

      ctx.fillStyle = '#ff6b4a';
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Хуков закон:</strong> <span class="math">F = k · Δl = ${k} · ${fmt(dlCm / 100, 3)} = ${fmt(F, 1)} N</span></div>
        <div class="fa-eq-chip gold"><strong>График F(Δl):</strong> права кроз (0,0) — веће k значи стрмију праву!</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 4-3: ТРЕЊЕ (КЛИЗАЊЕ vs КОТРЉАЊЕ) & ПОВРШИНА ==================== */
  function anim4_3(host) {
    let tab = 'wheels';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Сила трења',
      title: 'Трење клизања vs Котрљања · Да ли површина мења трење?',
      tabs: [
        { id: 'wheels', label: '🚲 Клизање vs Точкови' },
        { id: 'area', label: '🧱 Широка vs Уска страна' }
      ],
      defaultTab: 'wheels'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'wheels') {
        const p = (simT % 3.4) / 3.4;
        // Top lane: sliding crate (big friction -> stops early!)
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(40, 86, W - 80, 10);
        const x1 = 100 + Math.min(1, p * 1.6) * (2 - Math.min(1, p * 1.6)) * 210;
        ctx.fillStyle = '#fb923c';
        drawRoundRect(ctx, x1, 46, 62, 40, 6);
        ctx.fill();
        drawArrow(ctx, x1, 66, x1 - 70, 66, '#ef4444', 4.5, 11);
        ctx.fillStyle = '#be123c';
        ctx.font = '800 12px Nunito, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(tr('Клизање: ВЕЛИКО трење → брзо стаје!'), 420, 68);

        // Bottom lane: rolling cart (tiny friction -> glides far!)
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(40, 192, W - 80, 10);
        const x2 = 100 + p * 540;
        ctx.fillStyle = '#0ea5a4';
        drawRoundRect(ctx, x2, 144, 62, 36, 8);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(x2 + 14, 184, 8, 0, Math.PI * 2);
        ctx.arc(x2 + 48, 184, 8, 0, Math.PI * 2);
        ctx.fill();
        drawArrow(ctx, x2, 162, x2 - 22, 162, '#10b981', 3, 8);
        ctx.fillStyle = '#047857';
        ctx.fillText(tr('Котрљање (точкови): МАЛО трење → клизи далеко!'), 390, 134);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Правило:</strong> <span class="math">F<sub>котрљања</sub> ≪ F<sub>клизања</sub> &lt; F<sub>мировања,max</sub></span></div>
          <div class="fa-eq-chip gold">Зато точкови и куглични лежајеви драстично штеде снагу!</div>
        `;
      } else {
        const pullX = 20 * Math.sin(simT * 2.2);
        // Brick lying flat (large area) vs standing up (small area) — SAME friction force!
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(40, 174, W - 80, 12);

        // Flat brick
        ctx.fillStyle = '#f97316';
        ctx.fillRect(140 + pullX, 134, 110, 40);
        drawArrow(ctx, 250 + pullX, 154, 320 + pullX, 154, '#0ea5a4', 4, 10);
        drawArrow(ctx, 140 + pullX, 170, 70 + pullX, 170, '#ef4444', 4, 10);

        // Tall brick
        ctx.fillStyle = '#f97316';
        ctx.fillRect(510 + pullX, 64, 40, 110);
        drawArrow(ctx, 550 + pullX, 118, 620 + pullX, 118, '#0ea5a4', 4, 10);
        drawArrow(ctx, 510 + pullX, 170, 440 + pullX, 170, '#ef4444', 4, 10);

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 15px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tr('ИСТА ЦИГЛА: F_tr = 12 N (широка)  =  F_tr = 12 N (уска)!'), W / 2, 36);
        ctx.fillStyle = '#be123c';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillText(tr('Сила трења НЕ ЗАВИСИ од додирне површине!'), W / 2, 214);

        hud.innerHTML = `
          <div class="fa-eq-chip coral"><strong>ЗАМКА:</strong> Површина НЕ мења трење (мења само притисак p = F/S)!</div>
          <div class="fa-eq-chip teal"><strong>Равномерно:</strong> <span class="math">F<sub>tr</sub> = F<sub>вучна</sub></span></div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 4-4: МАСА vs ТЕЖИНА Q = m · g (ЗЕМЉА · МЕСЕЦ · ПАД) ==================== */
  function anim4_4(host) {
    let tab = 'earth';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Маса vs Тежина',
      title: 'Иста маса m = 60 kg — али колика је тежина Q = m · g?',
      tabs: [
        { id: 'earth', label: '🌍 Земља (9,81)' },
        { id: 'moon', label: '🌙 Месец (1,63)' },
        { id: 'fall', label: '🚀 Бестежинско (Q = 0)' }
      ],
      defaultTab: 'earth'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      const m = 60;
      const g = tab === 'earth' ? 9.81 : tab === 'moon' ? 1.635 : 9.81;
      const Q = tab === 'fall' ? 0 : Math.round(m * g * 10) / 10;

      ctx.fillStyle = tab === 'earth' ? '#e0f2fe' : tab === 'moon' ? '#1e293b' : '#0b132b';
      ctx.fillRect(0, 0, W, H);

      // Ground or falling lift
      const fallY = tab === 'fall' ? Math.sin(simT * 2.2) * 18 : 0;
      if (tab !== 'fall') {
        ctx.fillStyle = tab === 'earth' ? '#4ade80' : '#94a3b8';
        ctx.fillRect(0, 190, W, 50);
      }

      // Scale platform + Astronaut
      const cx = 220;
      const py = 172 + fallY;
      ctx.fillStyle = '#fbbf24';
      drawRoundRect(ctx, cx - 50, py, 100, 18, 6);
      ctx.fill();
      ctx.font = '52px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👩‍🚀', cx, py - 8);

      // Vectors mg and Q
      const lenG = tab === 'moon' ? 28 : 74;
      drawArrow(ctx, cx - 22, py - 24, cx - 22, py - 24 + lenG, '#38bdf8', 4, 10);
      if (Q > 0) {
        drawArrow(ctx, cx + 22, py + 8, cx + 22, py + 8 + lenG * 0.8, '#ff6b4a', 4, 10);
      }

      // Data readout card right
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 360, 32, 370, 174, 16);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.font = '900 17px JetBrains Mono, monospace';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`m = ${m} kg  (УВЕК ИСТО!)`, 386, 74);
      ctx.fillStyle = '#be123c';
      ctx.fillText(`Q = ${fmt(Q, 1)} N`, 386, 114);
      ctx.fillStyle = '#334155';
      ctx.font = '700 13px Nunito, sans-serif';
      ctx.fillText(
        tr(tab === 'earth'
          ? 'На Земљи: Q = 60 · 9,81 = 588,6 N'
          : tab === 'moon'
            ? 'На Месецу је тежина 6 пута мања (98,1 N)!'
            : 'У слободном паду не притиска вагу → Q = 0 N!'),
        386, 154
      );
      ctx.fillStyle = '#64748b';
      ctx.fillText(tr('Плава стрелица = сила теже mg | Црвена = тежина Q'), 386, 184);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Маса (m):</strong> <span class="math">60 kg</span> (непроменљива!)</div>
        <div class="fa-eq-chip coral"><strong>Тежина (Q):</strong> <span class="math">${fmt(Q, 1)} N</span> (${tab === 'fall' ? 'бестежинско стање!' : `g = ${fmt(g, 2)} N/kg`})</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 4-5: МАГНЕТИ & ПРОМЕНА БРЗИНЕ СИЛОМ ==================== */
  function anim4_5(host) {
    let tab = 'accel';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Сила мења брзину & Магнети',
      title: 'Како смер силе F мења брзину v? · Магнетни полови',
      tabs: [
        { id: 'accel', label: '⚡ F и v исти смер' },
        { id: 'brake', label: '🛑 F супротно од v' },
        { id: 'curve', label: '↪️ F под углом' },
        { id: 'magnet', label: '🧲 N и S полови' }
      ],
      defaultTab: 'accel'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'magnet') {
        const phase = Math.sin(simT * 2.2);
        const attract = (Math.floor(simT / 3) % 2) === 0;
        const gap = attract ? 58 - phase * 22 : 95 + phase * 30;
        const cx = W / 2;
        // Left magnet [S|N]
        ctx.fillStyle = '#ef4444'; ctx.fillRect(cx - gap - 90, 96, 45, 44);
        ctx.fillStyle = '#2563eb'; ctx.fillRect(cx - gap - 45, 96, 45, 44);
        // Right magnet [S|N] if attract, else [N|S]
        ctx.fillStyle = attract ? '#ef4444' : '#2563eb'; ctx.fillRect(cx + gap, 96, 45, 44);
        ctx.fillStyle = attract ? '#2563eb' : '#ef4444'; ctx.fillRect(cx + gap + 45, 96, 45, 44);

        ctx.fillStyle = '#fff';
        ctx.font = '900 18px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('S', cx - gap - 68, 124);
        ctx.fillText('N', cx - gap - 22, 124);
        ctx.fillText(attract ? 'S' : 'N', cx + gap + 22, 124);
        ctx.fillText(attract ? 'N' : 'S', cx + gap + 68, 124);

        if (attract) {
          drawArrow(ctx, cx - gap + 6, 118, cx - 8, 118, '#10b981', 4, 10);
          drawArrow(ctx, cx + gap - 6, 118, cx + 8, 118, '#10b981', 4, 10);
        } else {
          drawArrow(ctx, cx - gap - 10, 74, cx - gap - 64, 74, '#ef4444', 4, 10);
          drawArrow(ctx, cx + gap + 10, 74, cx + gap + 64, 74, '#ef4444', 4, 10);
        }
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 16px Nunito, sans-serif';
        ctx.fillText(tr(attract ? 'Разноимени полови (N ↔ S) се ПРИВЛАЧЕ!' : 'Истоимени полови (N ↔ N) се ОДБИЈАЈУ!'), cx, 42);
        hud.innerHTML = `<div class="fa-eq-chip teal"><strong>Магнети и Наелектрисања:</strong> разноимени привлаче, истоимени одбијају!</div>`;
      } else {
        const p = (simT % 2.8) / 2.8;
        let x, y, vx, vy, fx, fy, msg;
        if (tab === 'accel') {
          x = 90 + p * p * 540; y = 128;
          vx = 35 + p * 85; vy = 0; fx = 65; fy = 0;
          msg = 'F у истом смеру као v → тело УБРЗАВА!';
        } else if (tab === 'brake') {
          x = 90 + (1 - (1 - p) * (1 - p)) * 540; y = 128;
          vx = Math.max(12, 110 * (1 - p)); vy = 0; fx = -65; fy = 0;
          msg = 'F супротно од v → тело УСПОРАВА!';
        } else {
          x = 120 + p * 500;
          y = 66 + p * p * 125;
          vx = 70; vy = p * 55; fx = 0; fy = 62;
          msg = 'F под углом на v → путања се КРИВИ (мења правац)!';
          // Draw parabolic trail
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          for (let k = 0; k <= 20; k++) {
            const pk = k / 20;
            const tx = 120 + pk * 500, ty = 66 + pk * pk * 125;
            if (k === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = '#0ea5a4';
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        drawArrow(ctx, x, y - 6, x + vx, y - 6 + vy, '#2563eb', 4, 10);
        drawArrow(ctx, x, y + 8, x + fx, y + 8 + fy, '#ff6b4a', 4, 10);

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 15px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tr(msg), W / 2, 34);
        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Плава стрелица:</strong> брзина <span class="vec">v</span></div>
          <div class="fa-eq-chip coral"><strong>Црвена стрелица:</strong> сила <span class="vec">F</span></div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 5-1: ГУСТИНА ρ = m / V & ТРИ КОЦКЕ ИСТЕ V ==================== */
  function anim5_1(host) {
    let tab = 'cubes';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Густина супстанције',
      title: 'Иста запремина V = 100 cm³, али потпуно различита маса m!',
      tabs: [
        { id: 'cubes', label: '🧊 Дрво · Алуминијум · Злато' },
        { id: 'cut', label: '✂️ Пресецање (ρ остаје исто!)' }
      ],
      defaultTab: 'cubes'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'cubes') {
        const items = [
          { name: 'Дрво', rho: 0.8, col: '#b45309', x: 140 },
          { name: 'Алуминијум', rho: 2.7, col: '#94a3b8', x: 380 },
          { name: 'Злато', rho: 19.3, col: '#eab308', x: 620 }
        ];
        const activeIdx = Math.floor((simT * 0.7) % 3);

        items.forEach((it, idx) => {
          const lift = idx === activeIdx ? -8 * Math.abs(Math.sin(simT * 4)) : 0;
          // Identical size cube (70x70)!
          ctx.fillStyle = it.col;
          drawRoundRect(ctx, it.x - 35, 68 + lift, 70, 70, 10);
          ctx.fill();
          ctx.strokeStyle = idx === activeIdx ? '#0f172a' : 'rgba(15,23,42,0.25)';
          ctx.lineWidth = idx === activeIdx ? 3 : 1.5;
          ctx.stroke();

          ctx.fillStyle = '#fff';
          ctx.font = '800 12px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('100 cm³', it.x, 108 + lift);

          ctx.fillStyle = '#0f172a';
          ctx.font = '900 14px Nunito, sans-serif';
          ctx.fillText(tr(it.name), it.x, 165);
          ctx.font = '800 13px JetBrains Mono, monospace';
          ctx.fillStyle = '#0f766e';
          ctx.fillText(`m = ${fmt(it.rho * 100, 0)} g`, it.x, 188);
          ctx.fillStyle = '#be123c';
          ctx.fillText(`ρ = ${fmt(it.rho, 1)} g/cm³`, it.x, 208);
          ctx.fillStyle = '#64748b';
          ctx.font = '700 11px JetBrains Mono, monospace';
          ctx.fillText(`(${Math.round(it.rho * 1000)} kg/m³)`, it.x, 226);
        });

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Троугао:</strong> <span class="math">ρ = m / V</span> · <span class="math">m = ρ · V</span> · <span class="math">V = m / ρ</span></div>
          <div class="fa-eq-chip gold"><strong>Магија:</strong> <span class="math">1 g/cm³ = 1000 kg/m³</span></div>
        `;
      } else {
        const split = 0.5 + 0.5 * Math.sin(simT * 2.2);
        const gap = split * 42;
        ctx.fillStyle = '#eab308';
        drawRoundRect(ctx, 210 - gap, 72, 110, 74, 8);
        ctx.fill();
        drawRoundRect(ctx, 324 + gap, 72, 110, 74, 8);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('m/2, V/2', 265 - gap, 114);
        ctx.fillText('m/2, V/2', 379 + gap, 114);

        ctx.font = '900 16px Nunito, sans-serif';
        ctx.fillStyle = '#0f766e';
        ctx.fillText(tr('Пресецањем на пола: и m и V су 2× мањи → ρ = m / V остаје ИСТО!'), W / 2, 194);

        hud.innerHTML = `
          <div class="fa-eq-chip ok"><strong>Златно правило:</strong> Густина НЕ зависи од величине комада супстанције!</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 5-2: ПЛИВАЊЕ, ЛЕБДЕЊЕ, ТОЊЕЊЕ & ТЕЧНИ СЕНДВИЧ ==================== */
  function anim5_2(host) {
    let tab = 'compare';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Тоњење, Пливање, Лебдење',
      title: 'Упореди ρ_тела и ρ_течности (Вода 1000 kg/m³)',
      tabs: [
        { id: 'compare', label: '⚖️ Плива · Лебди · Тоне' },
        { id: 'sandwich', label: '🍯 Течни сендвич' }
      ],
      defaultTab: 'compare'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'compare') {
        // Water tank
        ctx.fillStyle = 'rgba(56,189,248,0.34)';
        ctx.fillRect(60, 72, W - 120, 138);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.strokeRect(60, 52, W - 120, 158);

        const bob = Math.sin(simT * 3) * 5;
        // 1) Floating wood (rho = 700 < 1000)
        ctx.fillStyle = '#b45309';
        drawRoundRect(ctx, 140, 56 + bob, 72, 34, 8);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tr('ПЛИВА (ρ < ρ_f)'), 176, 38);

        // 2) Hovering egg in salt water (rho = 1000 = 1000)
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.ellipse(380, 134 + bob * 0.7, 26, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(tr('ЛЕБДИ (ρ = ρ_f)'), 380, 38);

        // 3) Sinking iron (rho = 7800 > 1000)
        ctx.fillStyle = '#475569';
        drawRoundRect(ctx, 548, 174, 72, 34, 8);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(tr('ТОНЕ (ρ > ρ_f)'), 584, 38);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>ρ_t &lt; ρ_f:</strong> плива</div>
          <div class="fa-eq-chip gold"><strong>ρ_t = ρ_f:</strong> лебди</div>
          <div class="fa-eq-chip coral"><strong>ρ_t &gt; ρ_f:</strong> тоне</div>
        `;
      } else {
        // Liquid sandwich beaker!
        const bx = 130, bw = 150;
        ctx.fillStyle = '#facc15'; ctx.fillRect(bx, 54, bw, 46);  // oil 850
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(bx, 100, bw, 52); // water 1000
        ctx.fillStyle = '#d97706'; ctx.fillRect(bx, 152, bw, 54); // syrup 1300
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
        ctx.strokeRect(bx, 38, bw, 168);

        // Floating cork & sinking bolt
        const b = Math.sin(simT * 3) * 3;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(bx + 26, 46 + b, 34, 18); // cork on top of oil
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(bx + 90, 186, 30, 16); // bolt at bottom of syrup

        ctx.textAlign = 'left';
        ctx.font = '800 15px Nunito, sans-serif';
        ctx.fillStyle = '#a16207'; ctx.fillText(tr('1. Уље (850 kg/m³) — најређе, ГОРЕ!'), 316, 82);
        ctx.fillStyle = '#0369a1'; ctx.fillText(tr('2. Вода (1000 kg/m³) — У СРЕДИНИ!'), 316, 130);
        ctx.fillStyle = '#92400e'; ctx.fillText(tr('3. Сируп (1300 kg/m³) — најгушћи, НА ДНУ!'), 316, 182);

        hud.innerHTML = `
          <div class="fa-eq-chip gold"><strong>Течни сендвич:</strong> Већа густина иде ниже, мања иде на врх!</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 6-1: ПРИТИСАК ЧВРСТИХ ТЕЛА p = F / S ==================== */
  function anim6_1(host) {
    let tab = 'flat';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Притисак p = F / S',
      title: 'Иста сила F = 20 N на великој vs малој површини S!',
      tabs: [
        { id: 'flat', label: '🧱 Широка страна (мали p)' },
        { id: 'edge', label: '📌 Уска страна (ВЕЛИКИ p!)' }
      ],
      defaultTab: 'flat'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      const isFlat = tab === 'flat';
      const F = 20;
      const S = isFlat ? 0.02 : 0.005; // 200 cm² vs 50 cm² -> 4x pressure!
      const pVal = F / S; // 1000 Pa vs 4000 Pa
      const press = 0.5 + 0.5 * Math.sin(simT * 2.2);
      const sink = (isFlat ? 10 : 38) * (0.4 + 0.6 * press);

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      // Soft foam cushion deforming under brick
      const cx = 220;
      const bw = isFlat ? 140 : 42;
      const bh = isFlat ? 42 : 112;
      const foamTop = 148;

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(60, foamTop);
      ctx.lineTo(cx - bw / 2 - 14, foamTop);
      ctx.quadraticCurveTo(cx - bw / 2, foamTop + sink, cx - bw / 2, foamTop + sink);
      ctx.lineTo(cx + bw / 2, foamTop + sink);
      ctx.quadraticCurveTo(cx + bw / 2, foamTop + sink, cx + bw / 2 + 14, foamTop);
      ctx.lineTo(380, foamTop);
      ctx.lineTo(380, 212);
      ctx.lineTo(60, 212);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Brick
      ctx.fillStyle = '#ea580c';
      drawRoundRect(ctx, cx - bw / 2, foamTop + sink - bh, bw, bh, 6);
      ctx.fill();
      drawArrow(ctx, cx, foamTop + sink - bh - 34, cx, foamTop + sink - bh - 4, '#be123c', 4.5, 11);

      // Readout right
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 410, 34, 320, 174, 16);
      ctx.fill();
      ctx.strokeStyle = isFlat ? '#99f6e4' : '#fda4af';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '800 15px JetBrains Mono, monospace';
      ctx.fillStyle = '#334155';
      ctx.fillText(`F = ${F} N (ИСТА СИЛА!)`, 432, 74);
      ctx.fillText(`S = ${fmt(S, 3)} m² (${S * 10000} cm²)`, 432, 108);
      ctx.font = '900 20px JetBrains Mono, monospace';
      ctx.fillStyle = isFlat ? '#0f766e' : '#be123c';
      ctx.fillText(`p = F/S = ${pVal} Pa`, 432, 150);
      ctx.font = '700 13px Nunito, sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText(tr(isFlat ? 'Већа S → сунђер се мало удуби!' : '4× мања S → 4× ВЕЋИ притисак!'), 432, 184);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Формула:</strong> <span class="math">p = F / S = ${F} / ${fmt(S, 3)} = ${pVal} Pa</span></div>
        <div class="fa-eq-chip coral"><strong>Пази:</strong> <span class="math">1 m² = 10 000 cm²</span>!</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 6-2: ХИДРОСТАТИЧКИ ПРИТИСАК p = ρgh & СПОЈЕНИ СУДОВИ ==================== */
  function anim6_2(host) {
    let tab = 'jets';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Хидростатика',
      title: 'Дубље = Већи притисак (p = ρ · g · h) · Спојени судови',
      tabs: [
        { id: 'jets', label: '💦 Млазеви на 3 дубине' },
        { id: 'vessels', label: '🧪 Спојени судови' }
      ],
      defaultTab: 'jets'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      if (tab === 'jets') {
        // Tall tank on left with 3 holes at h = 0.2m, 0.5m, 0.8m
        ctx.fillStyle = 'rgba(14,165,233,0.45)';
        ctx.fillRect(92, 46, 120, 160);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeRect(92, 34, 120, 172);

        const holes = [
          { y: 84, reach: 130, lbl: 'h₁ = 0,2 m → мали p' },
          { y: 130, reach: 235, lbl: 'h₂ = 0,5 m → средњи p' },
          { y: 176, reach: 345, lbl: 'h₃ = 0,8 m → НАЈВЕЋИ p!' }
        ];
        holes.forEach((h, i) => {
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(212, h.y);
          ctx.quadraticCurveTo(212 + h.reach * 0.55, h.y + 4, 212 + h.reach, 206);
          ctx.stroke();

          // Animated droplets
          const dp = (simT * 1.4 + i * 0.3) % 1;
          const dx = 212 + dp * h.reach;
          const dy = h.y + dp * dp * (206 - h.y);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(dx, dy, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#0f172a';
          ctx.font = '800 12px Nunito, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(tr(h.lbl), 212 + h.reach * 0.65, h.y - 8);
        });

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Формула:</strong> <span class="math">p = ρ · g · h</span> (расте линеарно са дубином h!)</div>
          <div class="fa-eq-chip gold"><strong>Најдубља рупа:</strong> најјачи млаз јер је притисак највећи!</div>
        `;
      } else {
        // 4 communicating vessels filling smoothly to EXACT same horizontal level!
        const lvl = 178 - (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(simT * 1.5))) * 96;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(110, 186, 520, 18); // bottom connecting pipe

        // 4 distinct shapes: narrow, wide, tilted, bulbous
        const xs = [130, 270, 430, 580];
        const ws = [28, 76, 36, 48];
        xs.forEach((x, i) => {
          ctx.fillStyle = 'rgba(56,189,248,0.72)';
          ctx.fillRect(x, lvl, ws[i], 188 - lvl);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x, 46, ws[i], 142);
        });
        // Dashed equal level line!
        ctx.strokeStyle = '#ff6b4a';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(86, lvl);
        ctx.lineTo(664, lvl);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#be123c';
        ctx.font = '900 14px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tr('ИСТИ НИВО h у свим судовима → ИСТИ ПРИТИСАК НА ДНУ!'), W / 2, 30);

        hud.innerHTML = `
          <div class="fa-eq-chip teal"><strong>Спојени судови:</strong> Облик суда НЕ утиче на ниво ни на притисак!</div>
          <div class="fa-eq-chip coral"><strong>U-цев (2 течности):</strong> <span class="math">h₁ / h₂ = ρ₂ / ρ₁</span></div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 6-3: ТОРИЧЕЛИЈЕВ ОГЛЕД (76 cm Hg) & ВИСИНА ==================== */
  function anim6_3(host) {
    let tab = 'sea';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Атмосферски притисак',
      title: 'Торичелијев барометар: 76 cm живе = 101 325 Pa',
      tabs: [
        { id: 'sea', label: '🌊 Ниво мора (76 cm)' },
        { id: 'mnt', label: '⛰️ Висина 5,5 km (38 cm!)' }
      ],
      defaultTab: 'sea'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      const isSea = tab === 'sea';
      const targetCm = isSea ? 76 : 38;
      const pKpa = isSea ? 101.3 : 50.6;
      const curCm = targetCm + Math.sin(simT * 2.5) * 1.2;

      ctx.fillStyle = isSea ? '#e0f2fe' : '#e2e8f0';
      ctx.fillRect(0, 0, W, H);

      // Dish of mercury
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(120, 174, 180, 34);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.strokeRect(120, 168, 180, 42);

      // Inverted 1m glass tube
      const tubeTop = 28, tubeBot = 188;
      ctx.fillStyle = '#0f172a'; // vacuum at top!
      ctx.fillRect(195, tubeTop, 30, tubeBot - tubeTop);

      const hgH = (curCm / 100) * (tubeBot - tubeTop - 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(197, tubeBot - hgH, 26, hgH);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.strokeRect(195, tubeTop, 30, tubeBot - tubeTop);

      // Atmospheric air arrows pressing down on mercury surface
      drawArrow(ctx, 152, 118, 152, 166, '#0ea5a4', 4, 10);
      drawArrow(ctx, 268, 118, 268, 166, '#0ea5a4', 4, 10);

      // Right info panel
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 356, 30, 374, 178, 16);
      ctx.fill();
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.fillText(tr('Изнад живе у врху цеви је ВАКУУМ!'), 380, 62);
      ctx.font = '900 20px JetBrains Mono, monospace';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`h = ${fmt(targetCm, 0)} cm Hg`, 380, 102);
      ctx.fillStyle = '#be123c';
      ctx.fillText(`p_at ≈ ${fmt(pKpa, 1)} kPa`, 380, 138);
      ctx.font = '700 13px Nunito, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(tr(isSea ? 'Нормалан притисак: 101 325 Pa (0 °C, море)' : 'На 5,5 km висине притисак падне на ПОЛОВИНУ!'), 380, 178);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Торичели:</strong> <span class="math">p<sub>at</sub> = 101 325 Pa = 1013 mbar</span></div>
        <div class="fa-eq-chip gold"><strong>Висина:</strong> Што си више, притисак је <strong>мањи</strong>!</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  /* ==================== 6-4: ПАСКАЛОВ ЗАКОН & ХИДРАУЛИЧНА ПРЕСА ==================== */
  function anim6_4(host) {
    let tab = 'x10';
    let simT = 0;
    const { cv, ctx, hud, playBtn } = makeStudio(host, {
      pill: '🎬 Визуелно објашњење · Паскалов закон',
      title: 'Хидраулична преса: p₁ = p₂ ⇒ F₁ / S₁ = F₂ / S₂',
      tabs: [
        { id: 'x10', label: '⚙️ Увећање 10× (S₂ = 10·S₁)' },
        { id: 'x25', label: '🚗 Увећање 25× (S₂ = 25·S₁)' }
      ],
      defaultTab: 'x10'
    });

    function draw() {
      const W = cv.width, H = cv.height;
      const mult = tab === 'x10' ? 10 : 25;
      const F1 = 200;
      const F2 = F1 * mult;
      const push = 0.5 + 0.5 * Math.sin(simT * 2.1);

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      const ySmall = 86 + push * 44;
      const yBig = 128 - push * 26;

      // Hydraulic fluid connecting both pistons
      ctx.fillStyle = 'rgba(14,165,164,0.42)';
      ctx.fillRect(140, ySmall, 56, 206 - ySmall);
      ctx.fillRect(140, 178, 360, 28);
      ctx.fillRect(340, yBig, 160, 206 - yBig);

      // Animated pressure wave dots flowing left -> right!
      for (let i = 0; i < 6; i++) {
        const px = 168 + ((simT * 90 + i * 58) % 290);
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.arc(px, 192, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chamber walls
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(140, 62); ctx.lineTo(140, 206); ctx.lineTo(500, 206); ctx.lineTo(500, 62);
      ctx.moveTo(196, 62); ctx.lineTo(196, 178); ctx.lineTo(340, 178); ctx.lineTo(340, 62);
      ctx.stroke();

      // Small piston & arrow F1 down
      ctx.fillStyle = '#ff6b4a';
      ctx.fillRect(142, ySmall - 14, 52, 16);
      drawArrow(ctx, 168, ySmall - 52, 168, ySmall - 18, '#be123c', 4, 10);

      // Big piston & Car & arrow F2 up
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(342, yBig - 14, 156, 16);
      ctx.font = '38px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚗', 420, yBig - 20);
      drawArrow(ctx, 420, yBig + 42, 420, yBig + 6, '#10b981', 5, 11);

      // Live summary box right
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 526, 36, 212, 168, 16);
      ctx.fill();
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = '800 13px JetBrains Mono, monospace';
      ctx.fillStyle = '#be123c'; ctx.fillText(`F₁ = ${F1} N`, 544, 72);
      ctx.fillStyle = '#0f766e'; ctx.fillText(`S₂ = ${mult} · S₁`, 544, 102);
      ctx.font = '900 17px JetBrains Mono, monospace';
      ctx.fillStyle = '#1d4ed8'; ctx.fillText(`F₂ = ${F2} N!`, 544, 142);
      ctx.font = '700 12px Nunito, sans-serif';
      ctx.fillStyle = '#64748b'; ctx.fillText(tr('Притисак је ИСТИ: p₁ = p₂!'), 544, 180);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Паскалов закон:</strong> <span class="math">p₁ = p₂</span> ⇒ <span class="math">F₂ = ${mult} · ${F1} = ${F2} N</span></div>
        <div class="fa-eq-chip gold"><strong>Мала сила на уском → ОГРОМНА сила на широком клипу!</strong></div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    bindTabs(host, (t) => { tab = t; simT = 0; draw(); });
    const loop = createLoop((dt) => { simT += dt; draw(); });
    playBtn.addEventListener('click', () => { playBtn.textContent = loop.toggle() ? '⏸' : '▶'; });
    draw();
    return () => loop.destroy();
  }

  FA.registerAnimations({
    '1-1': anim1_1,
    '1-2': anim1_2,
    '2-1': anim2_1,
    '2-2': anim2_2,
    '2-3': anim2_3,
    '2-4': anim2_4,
    '4-1': anim4_1,
    '4-2': anim4_2,
    '4-3': anim4_3,
    '4-4': anim4_4,
    '4-5': anim4_5,
    '5-1': anim5_1,
    '5-2': anim5_2,
    '6-1': anim6_1,
    '6-2': anim6_2,
    '6-3': anim6_3,
    '6-4': anim6_4
  });
})(window);
