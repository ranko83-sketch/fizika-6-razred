/* =========================================================
   ВИЗУЕЛНЕ АНИМАЦИЈЕ ФОРМУЛА (Pure Canvas 60fps)
   Свака од 7 лекција добија живу интерактивну анимацију
   која визуелно и корак-по-корак објашњава главну формулу!
   ========================================================= */
(function (global) {
  function tr(str) {
    return (global.Translit && global.Translit.formatText) ? global.Translit.formatText(str) : str;
  }

  function fmt(num, dec = 1) {
    const p = Math.pow(10, dec);
    const v = Math.round(num * p) / p;
    return String(v).replace('.', ',');
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lw = 4, head = 12) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 3) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * (head * 0.65), y2 - Math.sin(ang) * (head * 0.65));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.44), y2 - head * Math.sin(ang - 0.44));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.44), y2 - head * Math.sin(ang + 0.44));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawMiniCar(ctx, x, y, color, label, facingRight = true) {
    ctx.save();
    ctx.translate(x, y);
    if (!facingRight) ctx.scale(-1, 1);

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 28, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = color;
    drawRoundRect(ctx, -28, -10, 56, 20, 7);
    ctx.fill();

    // Cabin
    ctx.fillStyle = color;
    drawRoundRect(ctx, -16, -22, 30, 15, 6);
    ctx.fill();

    // Window
    ctx.fillStyle = '#e0f2fe';
    drawRoundRect(ctx, -11, -19, 21, 9, 4);
    ctx.fill();

    // Headlight
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(26, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Wheels
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-15, 11, 6.5, 0, Math.PI * 2);
    ctx.arc(15, 11, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-15, 11, 2.5, 0, Math.PI * 2);
    ctx.arc(15, 11, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (label) {
      ctx.save();
      ctx.font = '800 12px Nunito, Segoe UI, sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.fillText(tr(label), x, y - 29);
      ctx.restore();
    }
  }

  function createLoop(onTick) {
    let rafId = null;
    let lastTs = null;
    let playing = true;

    function step(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) onTick(dt);
      rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);

    return {
      isPlaying: () => playing,
      toggle: () => {
        playing = !playing;
        lastTs = null;
        return playing;
      },
      destroy: () => {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  /* =========================================================
     ЛЕКЦИЈА 1: Референтно тело и промена положаја d(t)
     ========================================================= */
  function mountLesson1Anim(host) {
    let refMode = 'tree'; // 'tree' | 'seat'
    let simT = 0;

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · Референтно тело</span>
          <h3>Како зависи кретање од референтног тела?</h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab active" data-ref="tree">🌳 У односу на ДРВО</button>
          <button class="fa-tab" data-ref="seat">🚂 У односу на СЕДИШТЕ</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');

    function renderHud(distM) {
      if (refMode === 'tree') {
        hud.innerHTML = `
          <div class="fa-eq-chip active"><strong>Референтно тело:</strong> 🌳 Дрво</div>
          <div class="fa-eq-chip coral"><strong>Растојање d(t):</strong> <span class="math">${fmt(distM, 0)} m</span> (мења се!)</div>
          <div class="fa-eq-chip ok"><strong>Закључак:</strong> Нађа се <strong>КРЕЋЕ</strong>! 🚀</div>
        `;
      } else {
        hud.innerHTML = `
          <div class="fa-eq-chip active"><strong>Референтно тело:</strong> 🚂 Седиште у возу</div>
          <div class="fa-eq-chip teal"><strong>Растојање d(t):</strong> <span class="math">0 m</span> (стално исто!)</div>
          <div class="fa-eq-chip gold"><strong>Закључак:</strong> Нађа <strong>МИРУЈЕ</strong>! 🪑</div>
        `;
      }
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    function draw() {
      const W = cv.width, H = cv.height;
      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#dbeafe');
      sky.addColorStop(0.7, '#f0fdfa');
      sky.addColorStop(1, '#dcfce7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Ground & rail track
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, 178, W, 72);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 186, W, 8);
      ctx.fillStyle = '#475569';
      for (let rx = 0; rx < W; rx += 26) {
        ctx.fillRect(rx, 192, 10, 5);
      }

      const cycle = (simT % 6) / 6; // 0..1
      const distM = cycle * 120; // 0..120m

      let treeX, trainX;
      if (refMode === 'tree') {
        treeX = 115;
        trainX = 180 + cycle * 470;
      } else {
        trainX = W / 2;
        treeX = 640 - cycle * 560;
      }

      // Draw tree
      ctx.fillStyle = '#92400e';
      ctx.fillRect(treeX - 8, 128, 16, 56);
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(treeX, 114, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(treeX + 12, 120, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 12px Nunito, sans-serif';
      ctx.fillStyle = '#14532d';
      ctx.textAlign = 'center';
      ctx.fillText(tr(refMode === 'tree' ? '⭐ РЕФ. ТЕЛО (Дрво)' : '🌳 Дрво пролази'), treeX, 76);

      // Draw train wagon
      ctx.save();
      ctx.translate(trainX, 146);
      ctx.fillStyle = '#0ea5a4';
      drawRoundRect(ctx, -95, -42, 190, 72, 16);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-95, 10, 190, 8);

      // Windows
      ctx.fillStyle = '#e0f2fe';
      drawRoundRect(ctx, -74, -30, 52, 32, 8);
      ctx.fill();
      drawRoundRect(ctx, -8, -30, 76, 32, 8);
      ctx.fill();

      // Seat inside wagon
      ctx.fillStyle = refMode === 'seat' ? '#ff6b4a' : '#7c3aed';
      drawRoundRect(ctx, 12, -11, 26, 13, 4);
      ctx.fill();
      drawRoundRect(ctx, 32, -24, 7, 26, 3);
      ctx.fill();

      // Nadja sitting on seat
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(24, -18, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(21, -19, 1.5, 0, Math.PI * 2);
      ctx.arc(27, -19, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Wheels
      ctx.fillStyle = '#1e293b';
      [-62, -22, 22, 62].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(wx, 34, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(wx, 34, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
      });
      ctx.restore();

      const nadjaX = trainX + 24;
      const nadjaY = 128;

      // Distance measurement ruler!
      if (refMode === 'tree') {
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = '#ff6b4a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(treeX, 52);
        ctx.lineTo(nadjaX, 52);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ff6b4a';
        ctx.beginPath();
        ctx.arc(treeX, 52, 5, 0, Math.PI * 2);
        ctx.arc(nadjaX, 52, 5, 0, Math.PI * 2);
        ctx.fill();

        const mid = (treeX + nadjaX) / 2;
        ctx.fillStyle = '#fff';
        drawRoundRect(ctx, mid - 66, 22, 132, 24, 9);
        ctx.fill();
        ctx.strokeStyle = '#ff6b4a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = '800 13px JetBrains Mono, monospace';
        ctx.fillStyle = '#be123c';
        ctx.textAlign = 'center';
        ctx.fillText(`d(t) = ${Math.round(distM)} m ↑`, mid, 38);
        ctx.restore();
      } else {
        // Highlight Nadja <-> Seat fixed distance 0 m
        ctx.save();
        ctx.strokeStyle = '#0ea5a4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(nadjaX, nadjaY + 4, 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        drawRoundRect(ctx, nadjaX - 96, 28, 192, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillStyle = '#0f766e';
        ctx.textAlign = 'center';
        ctx.fillText(tr('d(Нађа ↔ Седиште) = 0 m (исто!)'), nadjaX, 46);
        ctx.restore();
      }

      // Label Nadja
      ctx.font = '800 12px Nunito, sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'center';
      ctx.fillText(tr('Нађа'), nadjaX, 95);

      renderHud(distM);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        refMode = btn.dataset.ref;
        draw();
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      draw();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    draw();
    return () => loop.destroy();
  }

  /* =========================================================
     ЛЕКЦИЈА 2: Пређени пут се УВЕК сабира (s = s₁ + s₂ + s₃) & 3 путање
     ========================================================= */
  function mountLesson2Anim(host) {
    let tab = 'sum'; // 'sum' | 'shapes'
    let simT = 0;

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · Путања и пређени пут</span>
          <h3>Зашто се пут УВЕК сабира (<span class="math">s = s₁ + s₂ + s₃</span>)?</h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab active" data-t="sum">📏 Повратак кући (s₁+s₂+s₃)</button>
          <button class="fa-tab" data-t="shapes">🌀 3 облика путање</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');

    function drawSum() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      const xHome = 110;
      const xSchool = 650;
      const span = xSchool - xHome;

      // Cycle: 0..3s go to school, 3..6s return home, 6..9s back to school, 9..10.5s pause
      const cyc = simT % 10.5;
      let leg = 1;
      let progress = 0;
      let s1 = 0, s2 = 0, s3 = 0;
      let xNow = xHome;
      let yNow = 128;

      if (cyc < 3) {
        leg = 1;
        progress = cyc / 3;
        s1 = progress * 500;
        xNow = xHome + progress * span;
        yNow = 104;
      } else if (cyc < 6) {
        leg = 2;
        progress = (cyc - 3) / 3;
        s1 = 500;
        s2 = progress * 500;
        xNow = xSchool - progress * span;
        yNow = 136;
      } else if (cyc < 9) {
        leg = 3;
        progress = (cyc - 6) / 3;
        s1 = 500;
        s2 = 500;
        s3 = progress * 500;
        xNow = xHome + progress * span;
        yNow = 168;
      } else {
        leg = 3;
        s1 = 500; s2 = 500; s3 = 500;
        xNow = xSchool;
        yNow = 168;
      }

      // Base road line
      ctx.fillStyle = '#f1f5f9';
      drawRoundRect(ctx, xHome - 20, 86, span + 40, 102, 16);
      ctx.fill();

      // House & School landmarks
      ctx.font = '32px Segoe UI Emoji, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏠', xHome - 48, 146);
      ctx.fillText('🏫', xSchool + 48, 146);
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(tr('Кућа (0 m)'), xHome - 48, 174);
      ctx.fillText(tr('Школа (500 m)'), xSchool + 48, 174);

      // Leg 1 ribbon (teal)
      if (s1 > 0) {
        const ex = xHome + (s1 / 500) * span;
        drawArrow(ctx, xHome, 104, ex, 104, '#0ea5a4', 6, 12);
        ctx.font = '800 12px JetBrains Mono, monospace';
        ctx.fillStyle = '#0f766e';
        ctx.fillText(`s1 = ${Math.round(s1)} m`, (xHome + ex) / 2, 95);
      }
      // Leg 2 ribbon (coral - going BACK still ADDS!)
      if (s2 > 0) {
        const ex = xSchool - (s2 / 500) * span;
        drawArrow(ctx, xSchool, 136, ex, 136, '#ff6b4a', 6, 12);
        ctx.font = '800 12px JetBrains Mono, monospace';
        ctx.fillStyle = '#c2410c';
        ctx.fillText(`+ s2 = ${Math.round(s2)} m (повратак!)`, (xSchool + ex) / 2, 127);
      }
      // Leg 3 ribbon (gold)
      if (s3 > 0) {
        const ex = xHome + (s3 / 500) * span;
        drawArrow(ctx, xHome, 168, ex, 168, '#f59e0b', 6, 12);
        ctx.font = '800 12px JetBrains Mono, monospace';
        ctx.fillStyle = '#b45309';
        ctx.fillText(`+ s3 = ${Math.round(s3)} m`, (xHome + ex) / 2, 159);
      }

      // Nadja dot
      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.arc(xNow, yNow, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Odometer box at top
      const total = Math.round(s1 + s2 + s3);
      ctx.fillStyle = '#162447';
      drawRoundRect(ctx, W / 2 - 140, 14, 280, 44, 12);
      ctx.fill();
      ctx.font = '800 16px JetBrains Mono, monospace';
      ctx.fillStyle = '#ffd13b';
      ctx.textAlign = 'center';
      ctx.fillText(`s = ${total} m  (${fmt(total / 1000, 2)} km)`, W / 2, 42);

      // Step counter note at bottom
      ctx.font = '700 13px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.fillText(tr('Чак и када се враћаш назад, бројач корака САМО РАСТЕ — пређени пут се никада не одузима!'), W / 2, 224);

      hud.innerHTML = `
        <div class="fa-eq-chip ${leg === 1 ? 'teal' : ''}"><strong>s₁:</strong> <span class="math">${Math.round(s1)} m</span></div>
        <div class="fa-eq-chip ${leg === 2 ? 'coral' : ''}"><strong>+ s₂:</strong> <span class="math">${Math.round(s2)} m</span></div>
        <div class="fa-eq-chip ${leg === 3 ? 'gold' : ''}"><strong>+ s₃:</strong> <span class="math">${Math.round(s3)} m</span></div>
        <div class="fa-eq-chip ok"><strong>Укупно s:</strong> <span class="math">${total} m</span></div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    function drawShapes() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);
      const p = (simT % 4) / 4;

      // 3 panels
      const colW = W / 3;
      [0, 1, 2].forEach((i) => {
        ctx.fillStyle = '#ffffff';
        drawRoundRect(ctx, i * colW + 12, 16, colW - 24, H - 32, 16);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // 1. Straight
      ctx.font = '800 14px Rubik, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.textAlign = 'center';
      ctx.fillText(tr('1. Праволинијско'), colW * 0.5, 44);
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(38, 145);
      ctx.lineTo(colW - 38, 145);
      ctx.stroke();
      ctx.setLineDash([]);
      const x1 = 38 + p * (colW - 76);
      drawArrow(ctx, x1, 145, Math.min(colW - 28, x1 + 36), 145, '#0ea5a4', 4, 10);
      ctx.fillStyle = '#0ea5a4';
      ctx.beginPath();
      ctx.arc(x1, 145, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 12px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.fillText(tr('Путања = права линија'), colW * 0.5, 206);

      // 2. Curved (parabola)
      ctx.font = '800 14px Rubik, sans-serif';
      ctx.fillStyle = '#c2410c';
      ctx.fillText(tr('2. Криволинијско'), colW * 1.5, 44);
      ctx.strokeStyle = '#fed7aa';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      const c2L = colW + 38, c2R = colW * 2 - 38;
      for (let t = 0; t <= 1.001; t += 0.05) {
        const px = c2L + t * (c2R - c2L);
        const py = 178 - Math.sin(t * Math.PI) * 95;
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const bx = c2L + p * (c2R - c2L);
      const by = 178 - Math.sin(p * Math.PI) * 95;
      ctx.fillStyle = '#ff6b4a';
      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 12px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.fillText(tr('Путања = крива линија'), colW * 1.5, 206);

      // 3. Circular
      ctx.font = '800 14px Rubik, sans-serif';
      ctx.fillStyle = '#4f46e5';
      ctx.fillText(tr('3. Кружно'), colW * 2.5, 44);
      const cx = colW * 2.5, cy = 128, r = 52;
      ctx.strokeStyle = '#c7d2fe';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const ang = p * Math.PI * 2 - Math.PI / 2;
      const px3 = cx + Math.cos(ang) * r;
      const py3 = cy + Math.sin(ang) * r;
      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.arc(px3, py3, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 12px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.fillText(tr('Путања = кружница'), colW * 2.5, 206);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Путања:</strong> замишљена линија (НИЈЕ физ. величина)</div>
        <div class="fa-eq-chip gold"><strong>Пређени пут (s):</strong> дужина путање (ЈЕСТЕ физ. величина, [m])</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tab = btn.dataset.t;
        simT = 0;
        tab === 'sum' ? drawSum() : drawShapes();
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      if (tab === 'sum') drawSum(); else drawShapes();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    drawSum();
    return () => loop.destroy();
  }

  /* =========================================================
     ЛЕКЦИЈА 3: Живи доказ v = s/t, s = v·t, t = s/v И магичног броја 3,6!
     ========================================================= */
  function mountLesson3Anim(host) {
    let tab = 'formula'; // 'formula' | 'magic36'
    let vMs = 20; // 10, 20, 22.5, 25
    let simT = 0;

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · СРЦЕ КОНТРОЛНОГ</span>
          <h3>Формула <span class="math">v = s / t</span> и зашто баш <span class="math">3,6</span>?</h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab active" data-t="formula">🚗 v = s / t уживо</button>
          <button class="fa-tab" data-t="magic36">✨ Зашто баш 3,6?</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-subbar" id="fa-speed-presets">
        <span>Изабери брзину:</span>
        <button class="fa-chip-btn" data-v="10">10 m/s (36 km/h)</button>
        <button class="fa-chip-btn active" data-v="20">20 m/s (72 km/h)</button>
        <button class="fa-chip-btn" data-v="22.5">22,5 m/s (81 km/h ⭐)</button>
        <button class="fa-chip-btn" data-v="25">25 m/s (90 km/h)</button>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');

    function drawFormulaMode() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      const maxS = 500; // meters (exact problem 2 from Kontrolni photo!)
      const totalDuration = maxS / vMs; // e.g., 500 / 20 = 25s
      // Play 4x real-time so it feels lively & snappy
      const animPeriod = totalDuration / 4 + 1.4;
      const elapsedSim = Math.min(totalDuration, (simT % animPeriod) * 4);
      const sNow = Math.min(maxS, vMs * elapsedSim);

      const x0 = 70, x1 = W - 70;
      const trackW = x1 - x0;
      const carX = x0 + (sNow / maxS) * trackW;

      // Sky & Road
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, W, 138);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 138, W, 56);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.moveTo(0, 166);
      ctx.lineTo(W, 166);
      ctx.stroke();
      ctx.setLineDash([]);

      // Distance bar s growing underneath road
      ctx.fillStyle = '#e2e8f0';
      drawRoundRect(ctx, x0, 206, trackW, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#0ea5a4';
      drawRoundRect(ctx, x0, 206, Math.max(12, (sNow / maxS) * trackW), 20, 10);
      ctx.fill();

      // Ruler ticks 0..500m
      ctx.font = '700 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      for (let m = 0; m <= 500; m += 100) {
        const tx = x0 + (m / maxS) * trackW;
        ctx.fillRect(tx - 1, 194, 2, 10);
        ctx.fillText(`${m} m`, tx, 240);
      }

      // Live glowing s-ribbon above car
      ctx.strokeStyle = '#0ea5a4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, 96);
      ctx.lineTo(carX, 96);
      ctx.stroke();
      ctx.fillStyle = '#0ea5a4';
      ctx.beginPath();
      ctx.arc(x0, 96, 4.5, 0, Math.PI * 2);
      ctx.arc(carX, 96, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Car
      drawMiniCar(ctx, carX, 146, '#ff6b4a', `v = ${fmt(vMs)} m/s`, true);

      // Stopwatch card top-left + Distance card top-right
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 22, 14, 215, 58, 14);
      ctx.fill();
      ctx.strokeStyle = '#99e2df';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = '800 12px Nunito, sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText(tr('ПРЕЂЕНИ ПУТ (s)'), 36, 35);
      ctx.font = '800 20px JetBrains Mono, monospace';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(`s = ${fmt(sNow, 0)} m`, 36, 60);

      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 254, 14, 210, 58, 14);
      ctx.fill();
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '800 12px Nunito, sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText(tr('ШТОПЕРИЦА (t)'), 268, 35);
      ctx.font = '800 20px JetBrains Mono, monospace';
      ctx.fillStyle = '#b45309';
      ctx.fillText(`t = ${fmt(elapsedSim, 1)} s`, 268, 60);

      ctx.fillStyle = '#162447';
      drawRoundRect(ctx, 480, 14, 258, 58, 14);
      ctx.fill();
      ctx.font = '800 12px Nunito, sans-serif';
      ctx.fillStyle = '#93c5fd';
      ctx.fillText(tr('КОЛИЧНИК s / t ЈЕ УВЕК ИСТИ!'), 494, 35);
      ctx.font = '800 19px JetBrains Mono, monospace';
      ctx.fillStyle = '#ffd13b';
      const liveRatio = elapsedSim > 0.1 ? (sNow / elapsedSim) : vMs;
      ctx.fillText(`v = ${fmt(liveRatio, 1)} m/s`, 494, 60);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>v = s / t:</strong> <span class="math">${fmt(sNow, 0)} / ${fmt(Math.max(0.1, elapsedSim), 1)} = ${fmt(vMs)} m/s</span></div>
        <div class="fa-eq-chip coral"><strong>s = v · t:</strong> <span class="math">${fmt(vMs)} · ${fmt(elapsedSim, 1)} = ${fmt(sNow, 0)} m</span></div>
        <div class="fa-eq-chip gold"><strong>t = s / v:</strong> <span class="math">500 / ${fmt(vMs)} = ${fmt(totalDuration, 1)} s</span></div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    function drawMagic36() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      const kmh = Math.round(vMs * 3.6 * 10) / 10;
      const p = (simT * (vMs / 20) * 0.28) % 1;
      const x0 = 90, x1 = W - 90;
      const xPos = x0 + p * (x1 - x0);

      // Two parallel synchronized lanes proving km/h and m/s are the EXACT SAME SPEED!
      ctx.fillStyle = '#f1f5f9';
      drawRoundRect(ctx, 24, 18, W - 48, 118, 16);
      ctx.fill();

      // Dashed vertical alignment line proving they stay neck-and-neck!
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(xPos, 24);
      ctx.lineTo(xPos, 130);
      ctx.stroke();
      ctx.setLineDash([]);

      drawMiniCar(ctx, xPos, 56, '#ff6b4a', `${fmt(kmh)} km/h`, true);
      drawMiniCar(ctx, xPos, 112, '#0ea5a4', `${fmt(vMs)} m/s`, true);

      // Visual Proof box below: 1 km / 1 h = 1000 m / 3600 s = 1 / 3,6
      ctx.fillStyle = '#162447';
      drawRoundRect(ctx, 24, 148, W - 48, 88, 16);
      ctx.fill();

      const stepIdx = Math.floor((simT * 0.65) % 4);
      const boxes = [
        { x: 42, w: 155, top: `${fmt(kmh)} km`, bot: '1 h', hi: stepIdx === 0 },
        { x: 222, w: 175, top: `${fmt(kmh)} · 1000 m`, bot: '3600 s', hi: stepIdx === 1 },
        { x: 422, w: 145, top: `${fmt(kmh)} m`, bot: '3,6 s', hi: stepIdx === 2 },
        { x: 592, w: 126, top: `= ${fmt(vMs)} m/s`, bot: 'ИСТА БРЗИНА!', hi: stepIdx === 3 }
      ];

      boxes.forEach((b, i) => {
        ctx.fillStyle = b.hi ? 'rgba(255, 209, 59, 0.22)' : 'rgba(255, 255, 255, 0.06)';
        drawRoundRect(ctx, b.x, 160, b.w, 64, 10);
        ctx.fill();
        if (b.hi) {
          ctx.strokeStyle = '#ffd13b';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.textAlign = 'center';
        const cx = b.x + b.w / 2;
        if (i < 3) {
          ctx.font = '800 14px JetBrains Mono, monospace';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(b.top, cx, 184);
          ctx.strokeStyle = '#ffd13b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(b.x + 14, 193);
          ctx.lineTo(b.x + b.w - 14, 193);
          ctx.stroke();
          ctx.fillStyle = '#93c5fd';
          ctx.fillText(b.bot, cx, 214);
        } else {
          ctx.font = '800 16px JetBrains Mono, monospace';
          ctx.fillStyle = '#34d399';
          ctx.fillText(b.top, cx, 189);
          ctx.font = '800 12px Nunito, sans-serif';
          ctx.fillStyle = '#fde68a';
          ctx.fillText(tr(b.bot), cx, 212);
        }
        if (i < 3) {
          ctx.font = '900 18px sans-serif';
          ctx.fillStyle = '#ffd13b';
          ctx.fillText('=', b.x + b.w + 12, 198);
        }
      });

      hud.innerHTML = `
        <div class="fa-eq-chip coral"><strong>km/h → m/s (÷ 3,6):</strong> <span class="math">${fmt(kmh)} / 3,6 = ${fmt(vMs)} m/s</span></div>
        <div class="fa-eq-chip teal"><strong>m/s → km/h (× 3,6):</strong> <span class="math">${fmt(vMs)} · 3,6 = ${fmt(kmh)} km/h</span></div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tab = btn.dataset.t;
        simT = 0;
        tab === 'formula' ? drawFormulaMode() : drawMagic36();
      });
    });

    host.querySelectorAll('.fa-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-chip-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        vMs = Number(btn.dataset.v);
        simT = 0;
        tab === 'formula' ? drawFormulaMode() : drawMagic36();
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      if (tab === 'formula') drawFormulaMode(); else drawMagic36();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    drawFormulaMode();
    return () => loop.destroy();
  }

  /* =========================================================
     ЛЕКЦИЈА 4: Вектор брзине (тангента на кривој + k · v⃗)
     ========================================================= */
  function mountLesson4Anim(host) {
    let tab = 'tangent'; // 'tangent' | 'scale'
    let kTarget = -0.6;
    let kCurrent = -0.6;
    let simT = 0;

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · Вектор брзине</span>
          <h3>Правац тангенте и множење вектора <span class="math">k · <span class="vec">v</span></span></h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab active" data-t="tangent">🌀 Тангента уживо</button>
          <button class="fa-tab" data-t="scale">✖️ Множење k · v</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-subbar" id="fa-k-bar" style="display:none;">
        <span>Помножи вектор <span class="math"><span class="vec">v</span> = 10 m/s</span> са бројем k:</span>
        <button class="fa-chip-btn" data-k="2">k = +2</button>
        <button class="fa-chip-btn" data-k="1">k = +1</button>
        <button class="fa-chip-btn" data-k="0.5">k = +0,5</button>
        <button class="fa-chip-btn active" data-k="-0.6">k = −0,6 ⭐</button>
        <button class="fa-chip-btn" data-k="-1.5">k = −1,5</button>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const kBar = host.querySelector('#fa-k-bar');
    const playBtn = host.querySelector('#fa-play');

    function drawTangent() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      // Left panel: Straight line (constant direction)
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 16, 16, 336, 218, 16);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '800 14px Rubik, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.textAlign = 'center';
      ctx.fillText(tr('Праволинијско: правац = сама стаза'), 184, 42);

      // Straight track
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(46, 138);
      ctx.lineTo(322, 138);
      ctx.stroke();

      const p1 = (simT * 0.25) % 1;
      const sx = 58 + p1 * 210;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(sx, 138, 10, 0, Math.PI * 2);
      ctx.fill();
      // Forward red velocity arrow (strictly LEFT -> RIGHT!)
      drawArrow(ctx, sx + 12, 138, sx + 74, 138, '#e11d48', 5, 13);
      ctx.font = '800 13px JetBrains Mono, monospace';
      ctx.fillStyle = '#be123c';
      ctx.fillText('v →', sx + 44, 122);

      // Right panel: Curved loop (tangent rotates dynamically!)
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, 368, 16, 376, 218, 16);
      ctx.fill();
      ctx.strokeStyle = '#99e2df';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '800 14px Rubik, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText(tr('Криволинијско: вектор је ТАНГЕНТА на криву!'), 556, 42);

      const cx = 556, cy = 138, rx = 118, ry = 56;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Particle moving clockwise around ellipse
      const ang = simT * 1.15;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      // Exact derivative = tangent vector!
      const dx = -Math.sin(ang) * rx;
      const dy = Math.cos(ang) * ry;
      const mag = Math.hypot(dx, dy);
      const ux = dx / mag;
      const uy = dy / mag;

      // Dashed infinite tangent line
      ctx.save();
      ctx.strokeStyle = 'rgba(14, 165, 164, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(px - ux * 65, py - uy * 65);
      ctx.lineTo(px + ux * 95, py + uy * 95);
      ctx.stroke();
      ctx.restore();

      // Particle + exact forward tangent arrow
      ctx.fillStyle = '#0ea5a4';
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      drawArrow(ctx, px, py, px + ux * 66, py + uy * 66, '#e11d48', 5, 13);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>1. Интензитет (v):</strong> дужина стрелице</div>
        <div class="fa-eq-chip gold"><strong>2. Правац:</strong> права линија / тангента</div>
        <div class="fa-eq-chip coral"><strong>3. Смер:</strong> врх стрелице (увек напред!)</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    function drawScale() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      kCurrent += (kTarget - kCurrent) * 0.14;
      const ox = W / 2;
      const unitPx = 120; // length of original vector v (10 m/s)

      // Grid lines
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1.5;
      for (let gx = 40; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 20); ctx.lineTo(gx, H - 20); ctx.stroke();
      }

      // Origin vertical axis
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(ox, 28); ctx.lineTo(ox, H - 24); ctx.stroke();
      ctx.setLineDash([]);

      // Top: original vector v = 10 m/s (pointing right)
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.textAlign = 'left';
      ctx.fillText(tr('Почетни вектор v = 10 m/s (смер: ➡ исток)'), 36, 56);
      drawArrow(ctx, ox, 78, ox + unitPx, 78, '#0ea5a4', 6, 14);
      ctx.fillStyle = '#0ea5a4';
      ctx.beginPath(); ctx.arc(ox, 78, 5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '800 14px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('v (10 m/s)', ox + unitPx / 2, 66);

      // Bottom: scaled vector k · v
      const neg = kTarget < 0;
      const vecColor = neg ? '#e11d48' : '#f59e0b';
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.fillStyle = neg ? '#be123c' : '#b45309';
      ctx.textAlign = 'left';
      ctx.fillText(tr(`Нови вектор ${fmt(kTarget)}·v  (${neg ? 'МИНУС ОБРЋЕ СМЕР ⬅!' : 'ПЛУС ЧУВА ИСТИ СМЕР ➡!'})`), 36, 152);

      const ex = ox + kCurrent * unitPx;
      drawArrow(ctx, ox, 180, ex, 180, vecColor, 7, 15);
      ctx.fillStyle = vecColor;
      ctx.beginPath(); ctx.arc(ox, 180, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '800 14px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${fmt(kTarget)}·v  (|v| = ${fmt(Math.abs(kTarget) * 10)} m/s)`, (ox + ex) / 2, 166);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Интензитет:</strong> <span class="math">${fmt(Math.abs(kTarget))} · 10 = ${fmt(Math.abs(kTarget) * 10)} m/s</span> (увек +!)</div>
        <div class="fa-eq-chip gold"><strong>Правац:</strong> ИСТИ</div>
        <div class="fa-eq-chip ${neg ? 'coral' : 'ok'}"><strong>Смер:</strong> ${neg ? '⬅ СУПРОТАН (због минуса!)' : '➡ ИСТИ'}</div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tab = btn.dataset.t;
        kBar.style.display = tab === 'scale' ? 'flex' : 'none';
        tab === 'tangent' ? drawTangent() : drawScale();
      });
    });

    host.querySelectorAll('.fa-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-chip-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        kTarget = Number(btn.dataset.k);
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      if (tab === 'tangent') drawTangent(); else drawScale();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    drawTangent();
    return () => loop.destroy();
  }

  /* =========================================================
     ЛЕКЦИЈА 5: Синхронизовани s–t, v–t и Површина испод v–t = ПРЕЂЕНИ ПУТ!
     ========================================================= */
  function mountLesson5Anim(host) {
    let simT = 0;
    let speedPreset = 4; // 2, 4, 6 m/s

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · Графици s–t и v–t</span>
          <h3>Зашто је површина испод <span class="math">v–t</span> графика = <span class="math">s</span>?</h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab" data-v="2">Спорије (2 m/s)</button>
          <button class="fa-tab active" data-v="4">Средње (4 m/s)</button>
          <button class="fa-tab" data-v="6">Брже (6 m/s)</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // 10-second timeline: 0..4s move at speedPreset, 4..7s PAUSE (v=0), 7..10s move at speedPreset
      const tMax = 10;
      const tNow = (simT * 1.15) % (tMax + 1.5);
      const tClamped = Math.min(tMax, tNow);

      function distAt(t) {
        if (t <= 4) return speedPreset * t;
        if (t <= 7) return speedPreset * 4;
        return speedPreset * 4 + speedPreset * (t - 7);
      }
      function velAt(t) {
        return (t > 4 && t <= 7) ? 0 : speedPreset;
      }

      const sNow = distAt(tClamped);
      const vNow = velAt(tClamped);
      const sMax = 6 * 7; // 42m max scale for clean comparison

      // Left Graph: s(t)
      const g1 = { x: 56, y: 34, w: 300, h: 174 };
      // Right Graph: v(t)
      const g2 = { x: 432, y: 34, w: 300, h: 174 };

      function drawAxes(g, yLabel, maxY) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(g.x, g.y, g.w, g.h);
        // Grid
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
          const gy = g.y + g.h - (i / 4) * g.h;
          ctx.beginPath(); ctx.moveTo(g.x, gy); ctx.lineTo(g.x + g.w, gy); ctx.stroke();
        }
        // Pause band highlight (4s..7s)
        ctx.fillStyle = 'rgba(255, 107, 74, 0.08)';
        ctx.fillRect(g.x + (4 / tMax) * g.w, g.y, (3 / tMax) * g.w, g.h);

        // Axes
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y - 6);
        ctx.lineTo(g.x, g.y + g.h);
        ctx.lineTo(g.x + g.w + 8, g.y + g.h);
        ctx.stroke();

        ctx.font = '800 12px JetBrains Mono, monospace';
        ctx.fillStyle = '#1e293b';
        ctx.textAlign = 'left';
        ctx.fillText(yLabel, g.x + 6, g.y + 12);
        ctx.textAlign = 'right';
        ctx.fillText('t [s]', g.x + g.w + 4, g.y + g.h + 18);

        // Ticks on t-axis
        ctx.font = '700 12px JetBrains Mono, monospace';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        [0, 4, 7, 10].forEach((tt) => {
          const tx = g.x + (tt / tMax) * g.w;
          ctx.fillText(String(tt), tx, g.y + g.h + 15);
        });
        ctx.textAlign = 'right';
        ctx.fillText(String(maxY), g.x - 6, g.y + 9);
        ctx.fillText('0', g.x - 6, g.y + g.h + 4);
      }

      drawAxes(g1, 's [m]', sMax);
      drawAxes(g2, 'v [m/s]', 8);

      // Pause label
      ctx.font = '800 11.5px Nunito, sans-serif';
      ctx.fillStyle = '#be123c';
      ctx.textAlign = 'center';
      ctx.fillText(tr('ПАУЗА'), g1.x + (5.5 / tMax) * g1.w, g1.y + 24);
      ctx.fillText(tr('ПАУЗА (v=0)'), g2.x + (5.5 / tMax) * g2.w, g2.y + 24);

      // Plot s(t) up to tClamped
      ctx.strokeStyle = '#0ea5a4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let tt = 0; tt <= tClamped; tt += 0.1) {
        const px = g1.x + (tt / tMax) * g1.w;
        const py = g1.y + g1.h - (distAt(tt) / sMax) * g1.h;
        if (tt === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      const sDotX = g1.x + (tClamped / tMax) * g1.w;
      const sDotY = g1.y + g1.h - (sNow / sMax) * g1.h;
      ctx.fillStyle = '#0ea5a4';
      ctx.beginPath(); ctx.arc(sDotX, sDotY, 6, 0, Math.PI * 2); ctx.fill();

      // Plot shaded AREA under v(t) up to tClamped!
      const vH = (speedPreset / 8) * g2.h;
      const yV = g2.y + g2.h - vH;
      // Segment 1 (0..4s)
      const t1 = Math.min(4, tClamped);
      if (t1 > 0) {
        const w1 = (t1 / tMax) * g2.w;
        ctx.fillStyle = 'rgba(14, 165, 164, 0.28)';
        ctx.fillRect(g2.x, yV, w1, vH);
        ctx.strokeStyle = '#0ea5a4';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(g2.x, yV); ctx.lineTo(g2.x + w1, yV); ctx.stroke();
        if (t1 > 1.2) {
          ctx.font = '800 12px JetBrains Mono, monospace';
          ctx.fillStyle = '#0f766e';
          ctx.textAlign = 'center';
          ctx.fillText(`s1=${fmt(speedPreset * t1, 0)}m`, g2.x + w1 / 2, yV + vH / 2 + 4);
        }
      }
      // Pause segment (4..7s) on t-axis (v=0)
      if (tClamped > 4) {
        const t2 = Math.min(7, tClamped);
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(g2.x + (4 / tMax) * g2.w, g2.y + g2.h);
        ctx.lineTo(g2.x + (t2 / tMax) * g2.w, g2.y + g2.h);
        ctx.stroke();
      }
      // Segment 3 (7..10s)
      if (tClamped > 7) {
        const t3 = tClamped - 7;
        const xStart3 = g2.x + (7 / tMax) * g2.w;
        const w3 = (t3 / tMax) * g2.w;
        ctx.fillStyle = 'rgba(245, 158, 11, 0.30)';
        ctx.fillRect(xStart3, yV, w3, vH);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(xStart3, yV); ctx.lineTo(xStart3 + w3, yV); ctx.stroke();
        if (t3 > 1) {
          ctx.font = '800 12px JetBrains Mono, monospace';
          ctx.fillStyle = '#b45309';
          ctx.textAlign = 'center';
          ctx.fillText(`s2=${fmt(speedPreset * t3, 0)}m`, xStart3 + w3 / 2, yV + vH / 2 + 4);
        }
      }

      // Graph titles
      ctx.font = '800 13px Rubik, sans-serif';
      ctx.fillStyle = '#162447';
      ctx.textAlign = 'center';
      ctx.fillText(tr('s(t): Коса права = креће се · Равна = стоји'), g1.x + g1.w / 2, 20);
      ctx.fillText(tr('v(t): Обојена ПОВРШИНА = пређени пут s!'), g2.x + g2.w / 2, 20);

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Тренутно v:</strong> <span class="math">${vNow} m/s</span></div>
        <div class="fa-eq-chip gold"><strong>Време t:</strong> <span class="math">${fmt(tClamped, 1)} s</span></div>
        <div class="fa-eq-chip ok"><strong>Површина испод v–t = s:</strong> <span class="math">${fmt(sNow, 1)} m</span></div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        speedPreset = Number(btn.dataset.v);
        simT = 0;
        draw();
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      draw();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    draw();
    return () => loop.destroy();
  }

  /* =========================================================
     ЛЕКЦИЈА 6: Средња брзина v_sr (Трка са паузама vs Стална v_sr!)
     ========================================================= */
  function mountLesson6Anim(host) {
    let withPauses = true;
    let simT = 0;

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · Средња брзина</span>
          <h3>Зашто пауза смањује <span class="math">v<sub>sr</sub> = s<sub>ук</sub> / t<sub>ук</sub></span>?</h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab active" data-p="yes">☕ Са 2 паузе (v_sr = 50)</button>
          <button class="fa-tab" data-p="no">💨 Без пауза (v_sr = 62,5)</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      const totalKm = 500;
      const tTotal = withPauses ? 10 : 8; // hours
      const vSr = totalKm / tTotal; // 50 or 62.5 km/h

      const animPeriod = tTotal / 1.4 + 1.6;
      const tH = Math.min(tTotal, (simT % animPeriod) * 1.4);

      // Car 1 (real uneven car: drives 62.5 km/h during driving hours, stops during 2 pause hours)
      let sReal = 0;
      let isPausedNow = false;
      if (withPauses) {
        // 0..3h drive, 3..4h pause1, 4..7h drive, 7..8h pause2, 8..10h drive (total drive=8h @ 62.5 km/h = 500 km)
        if (tH <= 3) sReal = 62.5 * tH;
        else if (tH <= 4) { sReal = 62.5 * 3; isPausedNow = true; }
        else if (tH <= 7) sReal = 62.5 * (tH - 1);
        else if (tH <= 8) { sReal = 62.5 * 6; isPausedNow = true; }
        else sReal = 62.5 * (tH - 2);
      } else {
        sReal = 62.5 * tH;
      }
      // Car 2 (equivalent steady car at v_sr!)
      const sSteady = vSr * tH;

      const x0 = 64, x1 = W - 64;
      const trackW = x1 - x0;

      // Two highway lanes
      [82, 168].forEach((ly) => {
        ctx.fillStyle = '#334155';
        drawRoundRect(ctx, 24, ly - 16, W - 48, 36, 10);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.moveTo(34, ly + 2); ctx.lineTo(W - 34, ly + 2); ctx.stroke();
        ctx.setLineDash([]);
      });

      // Finish line at 500 km
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x1, 56); ctx.lineTo(x1, 198); ctx.stroke();
      ctx.font = '800 12px Nunito, sans-serif';
      ctx.fillStyle = '#047857';
      ctx.textAlign = 'center';
      ctx.fillText('🏁 500 km', x1, 48);

      // Pause markers on Lane 1
      if (withPauses) {
        [3 * 62.5, 6 * 62.5].forEach((km) => {
          const px = x0 + (km / totalKm) * trackW;
          ctx.fillStyle = '#fff1f2';
          ctx.beginPath(); ctx.arc(px, 46, 13, 0, Math.PI * 2); ctx.fill();
          ctx.font = '14px Segoe UI Emoji, sans-serif';
          ctx.fillText('☕', px, 51);
        });
      }

      const xReal = x0 + (sReal / totalKm) * trackW;
      const xSteady = x0 + (sSteady / totalKm) * trackW;

      drawMiniCar(
        ctx,
        xReal,
        78,
        '#ff6b4a',
        isPausedNow ? '⏸ ПАУЗА (v = 0!)' : 'Ауто 1: 62,5 km/h',
        true
      );
      drawMiniCar(
        ctx,
        xSteady,
        164,
        '#0ea5a4',
        `Ауто 2 (стално v_sr = ${fmt(vSr)} km/h)`,
        true
      );

      // Simultaneous arrival banner!
      if (tH >= tTotal - 0.05) {
        ctx.fillStyle = '#065f46';
        drawRoundRect(ctx, W / 2 - 210, 206, 420, 34, 10);
        ctx.fill();
        ctx.font = '800 13px Nunito, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(tr(`🏁 СТИГЛИ У ИСТИ ТРЕНУТАК за ${tTotal} h! Зато је v_sr = ${fmt(vSr)} km/h!`), W / 2, 228);
      } else {
        ctx.font = '800 13px JetBrains Mono, monospace';
        ctx.fillStyle = '#1e293b';
        ctx.textAlign = 'center';
        ctx.fillText(`t = ${fmt(tH, 1)} h / ${tTotal} h   |   ${tr(isPausedNow ? '⏰ Сат тече и док ауто стоји!' : 'Вожња у току...')}`, W / 2, 226);
      }

      hud.innerHTML = `
        <div class="fa-eq-chip teal"><strong>Укупан пут:</strong> <span class="math">s<sub>ук</sub> = 500 km</span></div>
        <div class="fa-eq-chip coral"><strong>Укупно време:</strong> <span class="math">t<sub>ук</sub> = ${withPauses ? '8 + 1 + 1 = 10 h' : '8 h'}</span></div>
        <div class="fa-eq-chip ok"><strong>Средња брзина:</strong> <span class="math">v<sub>sr</sub> = 500 / ${tTotal} = ${fmt(vSr)} km/h</span></div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        withPauses = btn.dataset.p === 'yes';
        simT = 0;
        draw();
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      draw();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    draw();
    return () => loop.destroy();
  }

  /* =========================================================
     ЛЕКЦИЈА 7: Релативна брзина v_r = v₁ + v₂ vs v₁ − v₂
     ========================================================= */
  function mountLesson7Anim(host) {
    let mode = 'toward'; // 'toward' | 'same' | 'away'
    let simT = 0;
    const v1 = 6; // m/s
    const v2 = 2; // m/s
    const d0 = 40; // m

    host.innerHTML = `
      <div class="fa-head">
        <div>
          <span class="fa-pill">🎬 Визуелно објашњење · Релативна брзина</span>
          <h3>Када се брзине сабирају (<span class="math">+</span>), а када одузимају (<span class="math">−</span>)?</h3>
        </div>
        <div class="fa-controls">
          <button class="fa-tab active" data-m="toward">🤝 У сусрет (+)</button>
          <button class="fa-tab" data-m="same">🏃 Исти смер (−)</button>
          <button class="fa-tab" data-m="away">↔️ Удаљавање (+)</button>
          <button class="fa-icon-btn" id="fa-play" title="Пауза / Пусти">⏸</button>
        </div>
      </div>
      <div class="fa-canvas-box">
        <canvas id="fa-canvas" width="760" height="250"></canvas>
      </div>
      <div class="fa-formula-hud" id="fa-hud"></div>
    `;

    const cv = host.querySelector('#fa-canvas');
    const ctx = cv.getContext('2d');
    const hud = host.querySelector('#fa-hud');
    const playBtn = host.querySelector('#fa-play');

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f0fdf4';
      ctx.fillRect(0, 0, W, H);

      // Road
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 146, W, 50);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.moveTo(0, 171); ctx.lineTo(W, 171); ctx.stroke();
      ctx.setLineDash([]);

      const vr = mode === 'same' ? (v1 - v2) : (v1 + v2); // 4 or 8 m/s
      const tEnd = mode === 'away' ? 5 : (d0 / vr); // 5s (toward: 40/8=5s, same: 40/4=10s)
      const speedMul = mode === 'same' ? 1.8 : 1.0;
      const period = tEnd / speedMul + 1.4;
      const t = Math.min(tEnd, (simT % period) * speedMul);

      const pxPerM = 11.5;
      let x1m, x2m, dir1 = true, dir2 = true;
      if (mode === 'toward') {
        x1m = 10 + v1 * t;
        x2m = 50 - v2 * t;
        dir1 = true; dir2 = false;
      } else if (mode === 'same') {
        x1m = 6 + v1 * t;
        x2m = 46 + v2 * t; // wait: keep in bounds -> scale
        // Normalize nicely for 10s chase
        x1m = 4 + v1 * t * 0.85;
        x2m = 4 + (d0 + v2 * t) * 0.85;
        dir1 = true; dir2 = true;
      } else {
        x1m = 33 - v1 * t * 0.7;
        x2m = 33 + v2 * t * 0.7;
        dir1 = false; dir2 = true;
      }

      const x1 = x1m * pxPerM;
      const x2 = x2m * pxPerM;
      const gapNow = mode === 'away' ? (vr * t) : Math.max(0, d0 - vr * t);

      // Cars & velocity arrows
      drawMiniCar(ctx, x1, 152, '#0ea5a4', `v₁ = ${v1} m/s`, dir1);
      drawMiniCar(ctx, x2, 152, '#ff6b4a', `v₂ = ${v2} m/s`, dir2);

      drawArrow(ctx, x1, 112, x1 + (dir1 ? 56 : -56), 112, '#0ea5a4', 4.5, 11);
      drawArrow(ctx, x2, 112, x2 + (dir2 ? 26 : -26), 112, '#ff6b4a', 4.5, 11);

      // Glowing live distance bracket d(t) between cars!
      const leftX = Math.min(x1, x2);
      const rightX = Math.max(x1, x2);
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(leftX, 68);
      ctx.lineTo(rightX, 68);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftX, 60); ctx.lineTo(leftX, 76);
      ctx.moveTo(rightX, 60); ctx.lineTo(rightX, 76);
      ctx.stroke();

      const mid = (leftX + rightX) / 2;
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, mid - 72, 24, 144, 32, 10);
      ctx.fill();
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '800 13px JetBrains Mono, monospace';
      ctx.fillStyle = '#3730a3';
      ctx.textAlign = 'center';
      ctx.fillText(`d(t) = ${fmt(gapNow, 1)} m`, mid, 45);

      // Bottom explanation
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.fillStyle = '#1e293b';
      const note = mode === 'toward'
        ? `Сваке секунде растојање се смањује за ${v1} + ${v2} = ${vr} m → сусрет за ${fmt(d0 / vr, 0)} s!`
        : mode === 'same'
          ? `Плави приђе ${v1} m, али црвени побегне ${v2} m → приближавање је ${v1} − ${v2} = ${vr} m/s!`
          : `Оба се удаљавају на супротне стране → растојање расте за ${v1} + ${v2} = ${vr} m сваке секунде!`;
      ctx.fillText(tr(note), W / 2, 228);

      hud.innerHTML = `
        <div class="fa-eq-chip ${mode === 'same' ? 'coral' : 'teal'}">
          <strong>Формула:</strong> <span class="math">v<sub>r</sub> = v<sub>1</sub> ${mode === 'same' ? '−' : '+'} v<sub>2</sub> = ${v1} ${mode === 'same' ? '−' : '+'} ${v2} = ${vr} m/s</span>
        </div>
        <div class="fa-eq-chip gold">
          <strong>${mode === 'away' ? 'После 5 s:' : 'Време t = d / v_r:'}</strong>
          <span class="math">${mode === 'away' ? `d = ${vr} · 5 = ${vr * 5} m` : `${d0} / ${vr} = ${fmt(d0 / vr, 0)} s`}</span>
        </div>
      `;
      if (global.Translit) global.Translit.applyToNode(hud);
    }

    host.querySelectorAll('.fa-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        host.querySelectorAll('.fa-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.m;
        simT = 0;
        draw();
      });
    });

    const loop = createLoop((dt) => {
      simT += dt;
      draw();
    });

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '⏸' : '▶';
    });

    draw();
    return () => loop.destroy();
  }

  const extraAnims = {};

  function registerAnimations(obj) {
    Object.assign(extraAnims, obj || {});
  }

  function mountFormulaAnimation(lessonId, container) {
    if (!container) return null;
    const map = {
      1: mountLesson1Anim, '3-1': mountLesson1Anim,
      2: mountLesson2Anim, '3-2': mountLesson2Anim,
      3: mountLesson3Anim, '3-3': mountLesson3Anim,
      4: mountLesson4Anim, '3-4': mountLesson4Anim,
      5: mountLesson5Anim, '3-5': mountLesson5Anim,
      6: mountLesson6Anim, '3-6': mountLesson6Anim,
      7: mountLesson7Anim, '3-7': mountLesson7Anim
    };
    const fn = extraAnims[lessonId] || map[lessonId];
    if (!fn) return null;
    const cleanup = fn(container);
    if (global.Translit) global.Translit.applyToNode(container);
    return cleanup;
  }

  global.FormulaAnimations = {
    mountFormulaAnimation,
    registerAnimations,
    helpers: { tr, fmt, drawArrow, drawRoundRect }
  };
})(window);
