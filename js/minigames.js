/* =========================================================
   7 Интерактивних мини-игрица за 7 делова лекције КРЕТАЊЕ
   Свака игрица враћа cleanup() функцију да не цуре анимације!
   ========================================================= */
(function (global) {
  const extraGames = {};

  function registerMiniGames(obj) {
    Object.assign(extraGames, obj || {});
  }

  function mountMiniGame(gameId, container) {
    if (extraGames[gameId]) {
      return extraGames[gameId](container);
    }
    switch (gameId) {
      case 'game-reference': return mountGame1Reference(container);
      case 'game-trajectory': return mountGame2Trajectory(container);
      case 'game-speed': return mountGame3Speed(container);
      case 'game-vectors': return mountGame4Vectors(container);
      case 'game-graphs': return mountGame5Graphs(container);
      case 'game-galileo': return mountGame6Galileo(container);
      case 'game-relative': return mountGame7Relative(container);
      default: return () => {};
    }
  }

  /* =========================================================
     ИГРИЦА 1: Промени камеру! (Референтно тело)
     ========================================================= */
  function mountGame1Reference(container) {
    let camera = 'bench'; // 'bench' | 'bus' | 'cyclist'
    let t = 0;
    let rafId = null;
    let challengeIdx = 0;

    const challenges = [
      { ref: 'клупе у парку', target: 'путник у аутобусу', answer: 'moves', explain: 'У односу на клупу, аутобус са путником пролази поред ње — растојање се мења, па се путник КРЕЋЕ!' },
      { ref: 'шипке у аутобусу', target: 'путник који се држи за шипку', answer: 'rests', explain: 'Путник стоји уз шипку и не помера се од ње — у односу на шипку он МИРУЈЕ!' },
      { ref: 'аутобуса', target: 'Нађа која седи на клупи', answer: 'moves', explain: 'Када је камера у аутобусу, изгледа да клупа са Нађом јури уназад — у односу на аутобус Нађа се КРЕЋЕ!' },
      { ref: 'клупе у парку', target: 'дрво поред клупе', answer: 'rests', explain: 'И клупа и дрво су учвршћени за тло — растојање између њих се не мења, па дрво МИРУЈЕ!' }
    ];

    container.innerHTML = `
      <div class="game-controls">
        <span style="font-weight:800;">🎥 Постави камеру (референтно тело):</span>
        <button class="ctrl-btn active" data-cam="bench">🪑 Клупа у парку</button>
        <button class="ctrl-btn" data-cam="bus">🚌 Шипка у аутобусу</button>
        <button class="ctrl-btn" data-cam="cyclist">🚲 Бициклиста</button>
      </div>
      <div class="game-canvas-wrap">
        <canvas id="c-ref" width="840" height="260"></canvas>
      </div>
      <div id="ref-live-status" class="game-feedback info" style="margin-top:0;margin-bottom:14px;"></div>
      <div id="ref-challenge-box" style="background:#fffdf5;border:2px solid #fde08d;border-radius:16px;padding:16px;"></div>
    `;

    const canvas = container.querySelector('#c-ref');
    const ctx = canvas.getContext('2d');
    const statusEl = container.querySelector('#ref-live-status');
    const chBox = container.querySelector('#ref-challenge-box');

    function updateStatus() {
      const msgs = {
        bench: '🎥 Референтно тело = <strong>Клупа у парку</strong>: Нађа и дрвеће МИРУЈУ, а аутобус, путник у њему и бициклиста се КРЕЋУ!',
        bus: '🎥 Референтно тело = <strong>Шипка у аутобусу</strong>: Аутобус и путник МИРУЈУ, а клупа, Нађа и дрвеће „јуре“ уназад!',
        cyclist: '🎥 Референтно тело = <strong>Бициклиста</strong>: Бициклиста мирује на екрану, аутобус га престиже напред, а парк и клупа беже уназад!'
      };
      statusEl.innerHTML = msgs[camera];
      Translit.applyToNode(statusEl);
    }

    container.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        camera = btn.dataset.cam;
        container.querySelectorAll('[data-cam]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        updateStatus();
      });
    });

    function renderChallenge() {
      const ch = challenges[challengeIdx];
      chBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong>🎯 Изазов ${challengeIdx + 1} / ${challenges.length}</strong>
          <small style="color:var(--ink-muted);font-weight:700;">Промени камеру изнад да провериш уживо!</small>
        </div>
        <p style="margin:0 0 12px;font-weight:800;font-size:1.02rem;">
          У односу на <span style="color:var(--teal-dark);">${ch.ref}</span>, да ли <span style="color:var(--coral-dark);">${ch.target}</span> мирује или се креће?
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" data-ans="moves">🏃 Креће се</button>
          <button class="btn btn-soft btn-sm" data-ans="rests">🧘 Мирује</button>
        </div>
        <div id="ref-ch-fb"></div>
      `;
      Translit.applyToNode(chBox);

      chBox.querySelectorAll('[data-ans]').forEach((b) => {
        b.addEventListener('click', () => {
          const ok = b.dataset.ans === ch.answer;
          const fb = chBox.querySelector('#ref-ch-fb');
          fb.innerHTML = `
            <div class="game-feedback ${ok ? 'ok' : 'err'}">
              ${ok ? '✅ Браво, Нађа!' : '💡 Није баш тако — погледај зашто:'} ${ch.explain}
              <div style="margin-top:8px;">
                <button class="btn btn-soft btn-sm" id="btn-ref-next">${challengeIdx < challenges.length - 1 ? 'Следећи изазов →' : '🔄 Понови изазове'}</button>
              </div>
            </div>
          `;
          Translit.applyToNode(fb);
          if (ok) Celebrate.celebrateAnswer('Тачно референтно тело! 🎥', ch.explain);
          else Celebrate.playGentleHintTone();

          fb.querySelector('#btn-ref-next').addEventListener('click', () => {
            challengeIdx = (challengeIdx + 1) % challenges.length;
            renderChallenge();
          });
        });
      });
    }

    function drawScene() {
      t += 0.016;
      const W = canvas.width;
      const H = canvas.height;
      const vBus = 115;
      const vBike = 55;
      const camX = camera === 'bench' ? 0 : camera === 'bus' ? t * vBus : t * vBike;

      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#bae6fd');
      sky.addColorStop(0.65, '#e0f2fe');
      sky.addColorStop(1, '#dcfce7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(760, 46, 26, 0, Math.PI * 2);
      ctx.fill();

      // Park grass
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, 150, W, 110);

      // Road
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 182, W, 62);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.setLineDash([24, 18]);
      const dashOff = ((-camX) % 42 + 42) % 42;
      ctx.beginPath();
      ctx.moveTo(dashOff - 42, 213);
      ctx.lineTo(W + 42, 213);
      ctx.stroke();
      ctx.setLineDash([]);

      // Repeating trees
      for (let i = -1; i < 7; i++) {
        const tx = ((i * 170 - camX) % (W + 220) + (W + 220)) % (W + 220) - 80;
        ctx.fillStyle = '#92400e';
        ctx.fillRect(tx - 6, 118, 12, 42);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(tx, 108, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bench + Nadja
      const benchWorldX = 240;
      const bx = ((benchWorldX - camX) % (W + 200) + (W + 200)) % (W + 200) - 60;
      ctx.fillStyle = '#b45309';
      ctx.fillRect(bx - 34, 152, 68, 10);
      ctx.fillRect(bx - 34, 140, 68, 8);
      ctx.fillRect(bx - 28, 160, 6, 16);
      ctx.fillRect(bx + 22, 160, 6, 16);
      // Nadja on bench
      ctx.fillStyle = '#ff6b4a';
      ctx.beginPath();
      ctx.roundRect(bx - 11, 134, 22, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(bx, 123, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#162447';
      ctx.font = 'bold 12px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(Translit.formatText('Нађа (клупа)'), bx, 106);

      // Bus + Passenger
      const busWorldX = 120 + t * vBus;
      let busX = camera === 'bus'
        ? 410
        : ((busWorldX - camX) % (W + 260) + (W + 260)) % (W + 260) - 130;

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(busX - 74, 134, 148, 66, 14);
      ctx.fill();
      // Bus window
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.roundRect(busX - 58, 144, 114, 30, 6);
      ctx.fill();
      // Handrail pole inside bus
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(busX - 10, 144);
      ctx.lineTo(busX - 10, 174);
      ctx.stroke();
      // Passenger holding pole
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(busX - 24, 158, 14, 16);
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(busX - 17, 152, 7, 0, Math.PI * 2);
      ctx.fill();
      // Wheels
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(busX - 42, 200, 13, 0, Math.PI * 2);
      ctx.arc(busX + 42, 200, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(busX - 42, 200, 5, 0, Math.PI * 2);
      ctx.arc(busX + 42, 200, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#162447';
      ctx.fillText(Translit.formatText('Аутобус + путник'), busX, 126);

      // Cyclist
      const bikeWorldX = 480 + t * vBike;
      let bikeX = camera === 'cyclist'
        ? 410
        : ((bikeWorldX - camX) % (W + 240) + (W + 240)) % (W + 240) - 100;
      ctx.strokeStyle = '#0ea5a4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bikeX - 16, 224, 11, 0, Math.PI * 2);
      ctx.arc(bikeX + 16, 224, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bikeX - 16, 224);
      ctx.lineTo(bikeX, 208);
      ctx.lineTo(bikeX + 16, 224);
      ctx.stroke();
      ctx.fillStyle = '#0ea5a4';
      ctx.fillRect(bikeX - 6, 194, 12, 16);
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(bikeX, 187, 7, 0, Math.PI * 2);
      ctx.fill();

      // Camera badge
      ctx.fillStyle = 'rgba(22,36,71,0.82)';
      ctx.beginPath();
      ctx.roundRect(14, 14, 235, 30, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.font = 'bold 13px Nunito, sans-serif';
      const camLabel = camera === 'bench' ? 'Камера: Клупа (тло)' : camera === 'bus' ? 'Камера: Шипка у аутобусу' : 'Камера: Бициклиста';
      ctx.fillText(Translit.formatText('🎥 ' + camLabel), 26, 34);

      rafId = requestAnimationFrame(drawScene);
    }

    updateStatus();
    renderChallenge();
    drawScene();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  /* =========================================================
     ИГРИЦА 2: Детектор материјалне тачке & Нађина шетња
     ========================================================= */
  function mountGame2Trajectory(container) {
    let tab = 'detector'; // 'detector' | 'walk'
    let dIdx = 0;
    let dScore = 0;

    const cases = [
      { icon: '🚗🏠', text: 'Аутомобил улази у уску гаражу.', isPoint: false, reason: 'При паркирању у гаражу ВЕОМА су важни величина и облик аутомобила — НИЈЕ материјална тачка!' },
      { icon: '🚗🛣️', text: 'Исти аутомобил путује од Суботице до Врања (500 km).', isPoint: true, reason: 'Пут од 500 km је хиљадама пута дужи од аутомобила — ЈЕСТЕ материјална тачка!' },
      { icon: '🌍☀️', text: 'Планета Земља на својој путањи око Сунца.', isPoint: true, reason: 'Орбита Земље око Сунца је огромна у односу на величину Земље — ЈЕСТЕ материјална тачка!' },
      { icon: '🌍🔄', text: 'Земља док посматрамо њену ротацију око сопствене осе.', isPoint: false, reason: 'За ротацију око сопствене осе битан је облик и полупречник Земље — НИЈЕ материјална тачка!' },
      { icon: '✈️☁️', text: 'Авион у лету високо на небу, посматран са тла.', isPoint: true, reason: 'Са тла је авион веома далеко и прелази огроман пут — ЈЕСТЕ материјална тачка (Практ. 3.1)!' },
      { icon: '💡🏫', text: 'Сијалица која осветљава учионицу изблиза.', isPoint: false, reason: 'У учионици смо близу сијалице, па видимо њен облик и величину — НИЈЕ материјална тачка!' }
    ];

    // Walk map state
    const nodes = {
      kuca: { label: '🏠 Кућа', x: 110, y: 155 },
      pekara: { label: '🥐 Пекара', x: 320, y: 72 },
      park: { label: '🌳 Парк', x: 470, y: 195 },
      skola: { label: '🏫 Школа', x: 690, y: 120 }
    };
    const edges = {
      'kuca-pekara': 200, 'pekara-kuca': 200,
      'pekara-skola': 300, 'skola-pekara': 300,
      'kuca-park': 250, 'park-kuca': 250,
      'park-skola': 250, 'skola-park': 250,
      'kuca-skola': 500, 'skola-kuca': 500,
      'pekara-park': 150, 'park-pekara': 150
    };
    let pathLog = ['kuca'];
    let totalDist = 0;

    function render() {
      container.innerHTML = `
        <div class="game-controls">
          <button class="ctrl-btn ${tab === 'detector' ? 'active' : ''}" id="t-det">⚫ А: Детектор материјалне тачке</button>
          <button class="ctrl-btn ${tab === 'walk' ? 'active' : ''}" id="t-walk">🗺️ Б: Нађина шетња (Путања и пут s)</button>
        </div>
        <div id="g2-body"></div>
      `;

      container.querySelector('#t-det').addEventListener('click', () => { tab = 'detector'; render(); });
      container.querySelector('#t-walk').addEventListener('click', () => { tab = 'walk'; render(); });

      const body = container.querySelector('#g2-body');
      if (tab === 'detector') {
        const c = cases[dIdx];
        body.innerHTML = `
          <div style="background:#f8fafc;border:2px solid var(--border);border-radius:18px;padding:22px;text-align:center;">
            <div style="font-size:2.6rem;margin-bottom:6px;">${c.icon}</div>
            <div style="font-size:0.86rem;font-weight:800;color:var(--ink-muted);margin-bottom:6px;">Сценарио ${dIdx + 1} од ${cases.length} · Погођено: ${dScore}</div>
            <p style="font-size:1.15rem;font-weight:800;margin:0 0 16px;">${c.text}</p>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
              <button class="btn btn-primary" data-pick="true">⚫ ЈЕСТЕ материјална тачка</button>
              <button class="btn btn-coral" data-pick="false">📦 НИЈЕ материјална тачка</button>
            </div>
            <div id="det-fb"></div>
          </div>
        `;
        body.querySelectorAll('[data-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pick = btn.dataset.pick === 'true';
            const ok = pick === c.isPoint;
            if (ok) dScore++;
            body.querySelectorAll('[data-pick]').forEach((b) => (b.disabled = true));
            const fb = body.querySelector('#det-fb');
            fb.innerHTML = `
              <div class="game-feedback ${ok ? 'ok' : 'err'}" style="text-align:left;margin-top:14px;">
                ${ok ? '✅ Браво!' : '💡 Обрати пажњу:'} ${c.reason}
                <div style="margin-top:10px;">
                  <button class="btn btn-soft btn-sm" id="det-next">${dIdx < cases.length - 1 ? 'Следећи сценарио →' : '🔄 Почни поново'}</button>
                </div>
              </div>
            `;
            Translit.applyToNode(fb);
            if (ok) Celebrate.celebrateAnswer('Тачна процена! ⚫', c.reason);
            else Celebrate.playGentleHintTone();
            fb.querySelector('#det-next').addEventListener('click', () => {
              if (dIdx < cases.length - 1) dIdx++;
              else { dIdx = 0; dScore = 0; }
              render();
            });
          });
        });
      } else {
        body.innerHTML = `
          <div class="game-feedback info" style="margin-top:0;margin-bottom:12px;">
            🎯 <strong>Мисија (као задатак 3.6 из књиге!):</strong> Нађа креће од <strong>🏠 Куће</strong>. Кликни места на мапи тако да оде до <strong>🏫 Школе</strong>, врати се до <strong>🏠 Куће</strong> по свеску и поново стигне у <strong>🏫 Школу</strong> (тачно <strong>s = 1500 m</strong>)!
          </div>
          <div class="game-canvas-wrap">
            <canvas id="c-walk" width="800" height="250"></canvas>
          </div>
          <div class="game-controls">
            <span style="font-weight:800;">Кликни где Нађа иде следеће:</span>
            ${Object.entries(nodes).map(([k, n]) => `<button class="ctrl-btn" data-go="${k}">${n.label}</button>`).join('')}
            <button class="btn btn-soft btn-sm" id="walk-reset">🔄 Почни из почетка</button>
          </div>
          <div id="walk-readout" class="game-feedback ${totalDist === 1500 && pathLog[pathLog.length - 1] === 'skola' ? 'ok' : 'info'}">
            <strong>Твоја путања:</strong> ${pathLog.map((k) => nodes[k].label).join(' → ')}<br>
            <strong>Укупан пређени пут:</strong> <span class="math">s = ${totalDist} m</span>
            ${totalDist === 1500 && pathLog[pathLog.length - 1] === 'skola' && pathLog.includes('kuca') && pathLog.length >= 4
              ? '<br>🎉 <strong>МИСИЈА ИСПУЊЕНА!</strong> Видиш како се пут при повратку САБИРА, а не одузима!'
              : ''}
          </div>
        `;
        drawWalkCanvas(body.querySelector('#c-walk'));
        const handleMoveTo = (target) => {
          const cur = pathLog[pathLog.length - 1];
          if (!target || target === cur) return;
          const d = edges[`${cur}-${target}`] || 250;
          pathLog.push(target);
          totalDist += d;
          render();
          if (totalDist === 1500 && target === 'skola' && pathLog.length >= 4) {
            Celebrate.celebrateAnswer('Браво! Пређени пут је 1500 m! 🗺️', 'Сјајно си показала да се пређени пут увек сабира!');
          }
        };
        const walkCv = body.querySelector('#c-walk');
        if (walkCv) {
          walkCv.style.cursor = 'pointer';
          walkCv.addEventListener('click', (ev) => {
            const rect = walkCv.getBoundingClientRect();
            const mx = (ev.clientX - rect.left) * (walkCv.width / rect.width);
            const my = (ev.clientY - rect.top) * (walkCv.height / rect.height);
            let hit = null;
            let best = 42;
            Object.entries(nodes).forEach(([k, n]) => {
              const dist = Math.hypot(mx - n.x, my - n.y);
              if (dist < best) { best = dist; hit = k; }
            });
            if (hit) handleMoveTo(hit);
          });
        }
        body.querySelectorAll('[data-go]').forEach((btn) => {
          btn.addEventListener('click', () => handleMoveTo(btn.dataset.go));
        });
        body.querySelector('#walk-reset').addEventListener('click', () => {
          pathLog = ['kuca'];
          totalDist = 0;
          render();
        });
      }
      Translit.applyToNode(container);
    }

    function drawWalkCanvas(cv) {
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#f0fdf4';
      ctx.fillRect(0, 0, cv.width, cv.height);

      // Draw available roads with distances
      const pairs = [
        ['kuca', 'pekara', 200],
        ['pekara', 'skola', 300],
        ['kuca', 'park', 250],
        ['park', 'skola', 250],
        ['kuca', 'skola', 500],
        ['pekara', 'park', 150]
      ];
      pairs.forEach(([a, b, dist]) => {
        const na = nodes[a];
        const nb = nodes[b];
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();
        ctx.setLineDash([]);

        const mx = (na.x + nb.x) / 2;
        const my = (na.y + nb.y) / 2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(mx - 28, my - 12, 56, 22, 8);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${dist} m`, mx, my + 4);
      });

      // Draw glowing walked path
      if (pathLog.length > 1) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        pathLog.forEach((k, i) => {
          const n = nodes[k];
          if (i === 0) ctx.moveTo(n.x, n.y);
          else ctx.lineTo(n.x, n.y);
        });
        ctx.stroke();
      }

      // Draw nodes
      const cur = pathLog[pathLog.length - 1];
      Object.entries(nodes).forEach(([k, n]) => {
        const active = k === cur;
        ctx.fillStyle = active ? '#ff6b4a' : '#0ea5a4';
        ctx.beginPath();
        ctx.arc(n.x, n.y, active ? 24 : 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = '#162447';
        ctx.font = 'bold 15px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(Translit.formatText(n.label), n.x, n.y + 40);
      });
    }

    render();
    return () => {};
  }

  /* =========================================================
     ИГРИЦА 3: Златни троугао формула & Брзински претварач
     ========================================================= */
  function mountGame3Speed(container) {
    let selectedVar = 'v';
    const arcadePool = [
      { fromVal: 36, fromUnit: 'km/h', toUnit: 'm/s', ans: 10 },
      { fromVal: 72, fromUnit: 'km/h', toUnit: 'm/s', ans: 20 },
      { fromVal: 81, fromUnit: 'km/h', toUnit: 'm/s', ans: 22.5 },
      { fromVal: 108, fromUnit: 'km/h', toUnit: 'm/s', ans: 30 },
      { fromVal: 54, fromUnit: 'km/h', toUnit: 'm/s', ans: 15 },
      { fromVal: 10, fromUnit: 'm/s', toUnit: 'km/h', ans: 36 },
      { fromVal: 25, fromUnit: 'm/s', toUnit: 'km/h', ans: 90 },
      { fromVal: 250, fromUnit: 'm/s', toUnit: 'km/h', ans: 900 },
      { fromVal: 20, fromUnit: 'm/s', toUnit: 'km/h', ans: 72 },
      { fromVal: 15, fromUnit: 'm/s', toUnit: 'km/h', ans: 54 }
    ];
    let qIdx = 2; // Start right on 81 km/h -> m/s (from Nadja's test photo!)
    let streak = 0;

    function fmtNum(x) { return String(x).replace('.', ','); }

    function render() {
      const q = arcadePool[qIdx];
      const formulaInfo = {
        s: { f: 's = v · t', desc: 'Покријеш s горе → остају v и t једно поред другог → МНОЖИШ их!' },
        v: { f: 'v = s / t', desc: 'Покријеш v доле лево → остаје s ГОРЕ, а t ДОЛЕ → ДЕЛИШ s са t!' },
        t: { f: 't = s / v', desc: 'Покријеш t доле десно → остаје s ГОРЕ, а v ДОЛЕ → ДЕЛИШ s са v!' }
      }[selectedVar];

      container.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:18px;">
          <!-- Interactive Formula Triangle -->
          <div style="background:#fffdf4;border:2px solid #fcd34d;border-radius:18px;padding:18px;text-align:center;">
            <h3 style="margin:0 0 8px;font-family:var(--font-head);">🔺 Златни троугао (Кликни шта тражиш!)</h3>
            <div style="display:flex;flex-direction:column;align-items:center;gap:8px;margin:14px 0;">
              <button class="ctrl-btn ${selectedVar === 's' ? 'active' : ''}" data-tri="s" style="width:min(120px,100%);font-size:1.3rem;padding:12px;">s <small style="font-size:0.75rem;">(пут)</small></button>
              <div style="width:min(190px,100%);height:3px;background:var(--ink);border-radius:2px;"></div>
              <div style="display:flex;gap:10px;align-items:center;max-width:100%;">
                <button class="ctrl-btn ${selectedVar === 'v' ? 'active' : ''}" data-tri="v" style="width:min(105px,42vw);font-size:1.25rem;padding:11px;">v <small style="font-size:0.72rem;">(брзина)</small></button>
                <span style="font-weight:900;font-size:1.3rem;">·</span>
                <button class="ctrl-btn ${selectedVar === 't' ? 'active' : ''}" data-tri="t" style="width:min(105px,42vw);font-size:1.25rem;padding:11px;">t <small style="font-size:0.72rem;">(време)</small></button>
              </div>
            </div>
            <div class="formula-card-inline" style="font-size:1.35rem;margin-bottom:8px;">${formulaInfo.f}</div>
            <p style="margin:0;font-size:0.9rem;color:var(--ink-soft);font-weight:700;">${formulaInfo.desc}</p>
          </div>

          <!-- Speed Unit Conversion Arcade -->
          <div style="background:#f0fdfa;border:2px solid #99e2df;border-radius:18px;padding:18px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <h3 style="margin:0;font-family:var(--font-head);">⚡ Аркада претварања (3,6!)</h3>
              <span class="tag-chip quiz">🔥 Низ: ${streak}</span>
            </div>
            <p style="margin:0 0 12px;font-size:0.9rem;color:var(--ink-soft);">
              Претвори брзину користећи чаробни број <strong>3,6</strong>:
            </p>
            <div style="background:#fff;border:2px solid #cbd5e1;border-radius:14px;padding:14px;text-align:center;margin-bottom:12px;">
              <div style="font-size:1.35rem;font-weight:900;font-family:var(--font-mono);color:var(--ink);">
                ${fmtNum(q.fromVal)} ${q.fromUnit} = ? ${q.toUnit}
              </div>
              <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:4px;">
                ${q.fromUnit === 'km/h' ? 'Подсетник: из km/h у m/s → делиш са 3,6!' : 'Подсетник: из m/s у km/h → множиш са 3,6!'}
              </div>
            </div>
            <div class="quiz-input-row">
              <input type="text" inputmode="decimal" class="quiz-num-input" id="arcade-in" placeholder="Упиши број..." style="flex:1;min-width:110px;" />
              <span class="quiz-unit-label no-translit">${q.toUnit}</span>
              <button class="btn btn-primary btn-sm" id="arcade-check">Провери ✓</button>
            </div>
            <div id="arcade-fb"></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-tri]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedVar = b.dataset.tri;
          render();
        });
      });

      const inp = container.querySelector('#arcade-in');
      const chk = container.querySelector('#arcade-check');
      const fb = container.querySelector('#arcade-fb');

      const check = () => {
        const val = QuizEngine.parseUserNumber(inp.value);
        if (Number.isNaN(val)) {
          inp.focus();
          return;
        }
        const ok = Math.abs(val - q.ans) <= 0.08;
        if (ok) {
          streak++;
          fb.innerHTML = `
            <div class="game-feedback ok">
              ✅ Тачно! <span class="math">${fmtNum(q.fromVal)} ${q.fromUnit} = ${fmtNum(q.ans)} ${q.toUnit}</span>!
              <div style="margin-top:8px;"><button class="btn btn-primary btn-sm" id="arc-next">Следећа брзина →</button></div>
            </div>
          `;
          Celebrate.celebrateAnswer('Брзински мајстор! ⚡', `${fmtNum(q.fromVal)} ${q.fromUnit} = ${fmtNum(q.ans)} ${q.toUnit}!`);
        } else {
          streak = 0;
          const formulaStr = q.fromUnit === 'km/h'
            ? `${fmtNum(q.fromVal)} · (1000 m / 3600 s) = ${fmtNum(q.fromVal)} / 3,6 = <strong>${fmtNum(q.ans)} m/s</strong>`
            : `${fmtNum(q.fromVal)} · 3,6 = <strong>${fmtNum(q.ans)} km/h</strong>`;
          fb.innerHTML = `
            <div class="game-feedback err">
              💡 Није сасвим тачно! Погледај поступак:<br>
              <span class="math">${formulaStr}</span>
              <div style="margin-top:8px;"><button class="btn btn-soft btn-sm" id="arc-next">Пробај следећу →</button></div>
            </div>
          `;
          Celebrate.playGentleHintTone();
        }
        Translit.applyToNode(fb);
        fb.querySelector('#arc-next').addEventListener('click', () => {
          qIdx = (qIdx + 1) % arcadePool.length;
          render();
        });
      };

      chk.addEventListener('click', check);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });

      Translit.applyToNode(container);
    }

    render();
    return () => {};
  }

  /* =========================================================
     ИГРИЦА 4: Векторски стрелац & Вектор/Скалар сортирач
     ========================================================= */
  function mountGame4Vectors(container) {
    let tab = 'draw';
    const vecTargets = [
      { labelHtml: '0,5 <span class="vec">v</span>', labelText: '0,5 v', mult: 0.5, hint: 'Пола дужине (2 коцкице), ИСТИ смер (удесно)!' },
      { labelHtml: '−1,5 <span class="vec">v</span>', labelText: '−1,5 v', mult: -1.5, hint: '1,5 × 4 = 6 коцкица дужине, али због МИНУСА смер је УЛЕВО!' },
      { labelHtml: '−0,75 <span class="vec">v</span>', labelText: '−0,75 v', mult: -0.75, hint: '0,75 × 4 = 3 коцкице дужине, смер УЛЕВО (минус обрће смер)!' },
      { labelHtml: '2 <span class="vec">v</span>', labelText: '2 v', mult: 2, hint: 'Двоструко дужи (8 коцкица), ИСТИ смер (удесно)!' }
    ];
    let tIdx = 0;
    let userLen = 4;
    let userDir = 1; // +1 right, -1 left

    const sortItems = [
      { name: 'Брзина аутомобила (<span class="vec">v</span>)', kind: 'vector', why: 'Има интензитет, правац и смер → ВЕКТОР!' },
      { name: 'Време путовања (t = 25 s)', kind: 'scalar', why: 'Време нема правац ни смер → СКАЛАР!' },
      { name: 'Интензитет брзине (v = 20 m/s)', kind: 'scalar', why: 'Пази! Сам интензитет (само број + јединица без смера) је СКАЛАР!' },
      { name: 'Пређени пут (s = 500 m)', kind: 'scalar', why: 'Пут је само дужина дела путање → СКАЛАР!' },
      { name: 'Маса тела (m = 45 kg)', kind: 'scalar', why: 'Маса нема правац ни смер → СКАЛАР!' },
      { name: 'Релативна брзина (<span class="vec">v</span><sub>bp</sub>)', kind: 'vector', why: 'Свака брзина као вектор има и правац и смер → ВЕКТОР!' }
    ];
    let sIdx = 0;

    function drawArrow(ctx, x1, y, x2, color, label) {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();

      const dir = x2 >= x1 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x2, y);
      ctx.lineTo(x2 - dir * 14, y - 9);
      ctx.lineTo(x2 - dir * 14, y + 9);
      ctx.closePath();
      ctx.fill();

      // Start dot
      ctx.beginPath();
      ctx.arc(x1, y, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 14px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, (x1 + x2) / 2, y - 16);
    }

    function render() {
      container.innerHTML = `
        <div class="game-controls">
          <button class="ctrl-btn ${tab === 'draw' ? 'active' : ''}" id="v-tab-draw">🎯 А: Конструиши вектор (k · <span class="vec">v</span>)</button>
          <button class="ctrl-btn ${tab === 'sort' ? 'active' : ''}" id="v-tab-sort">⚖️ Б: Вектор или Скалар?</button>
        </div>
        <div id="g4-body"></div>
      `;
      container.querySelector('#v-tab-draw').addEventListener('click', () => { tab = 'draw'; render(); });
      container.querySelector('#v-tab-sort').addEventListener('click', () => { tab = 'sort'; render(); });

      const body = container.querySelector('#g4-body');
      if (tab === 'draw') {
        const target = vecTargets[tIdx];
        body.innerHTML = `
          <div class="game-feedback info" style="margin-top:0;margin-bottom:12px;">
            🎯 <strong>Задатак ${tIdx + 1} / ${vecTargets.length} (као Практ. 3.4 & 3.5):</strong>
            Задати вектор <span class="math"><span class="vec">v</span></span> има дужину <strong>4 коцкице удесно</strong>. Подеси свој вектор да представља <span class="math" style="font-size:1.1rem;">${target.labelHtml}</span>!
          </div>
          <div class="game-canvas-wrap">
            <canvas id="c-vec" width="800" height="220"></canvas>
          </div>
          <div class="game-controls">
            <div class="ctrl-group">
              <span>Дужина (коцкице): <strong id="v-len-lbl">${userLen}</strong></span>
              <input type="range" id="v-len" min="1" max="8" step="1" value="${userLen}" />
            </div>
            <button class="ctrl-btn ${userDir === 1 ? 'active' : ''}" id="v-dir-r">➡️ Удесно (+)</button>
            <button class="ctrl-btn ${userDir === -1 ? 'active' : ''}" id="v-dir-l">⬅️ Улево (−)</button>
            <button class="btn btn-primary btn-sm" id="v-check">Провери вектор ✓</button>
          </div>
          <div id="v-fb"></div>
        `;

        const cv = body.querySelector('#c-vec');
        const drawGrid = () => {
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          const step = 40;
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1;
          for (let x = 0; x <= cv.width; x += step) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cv.height); ctx.stroke();
          }
          for (let y = 0; y <= cv.height; y += step) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cv.width, y); ctx.stroke();
          }
          // Reference vector v (4 cells right)
          drawArrow(ctx, 240, 65, 240 + 4 * step, '#0ea5a4', Translit.formatText('Задати вектор v (4 коцкице)'));
          // User vector
          const ox = 400;
          drawArrow(ctx, ox, 155, ox + userDir * userLen * step, '#ff6b4a', Translit.formatText(`Твој вектор (${userLen} коцкице, ${userDir > 0 ? 'удесно' : 'улево'})`));
        };
        drawGrid();

        body.querySelector('#v-len').addEventListener('input', (e) => {
          userLen = Number(e.target.value);
          body.querySelector('#v-len-lbl').textContent = userLen;
          drawGrid();
        });
        body.querySelector('#v-dir-r').addEventListener('click', () => { userDir = 1; render(); });
        body.querySelector('#v-dir-l').addEventListener('click', () => { userDir = -1; render(); });
        body.querySelector('#v-check').addEventListener('click', () => {
          const wantLen = Math.abs(target.mult) * 4;
          const wantDir = target.mult >= 0 ? 1 : -1;
          const ok = userLen === wantLen && userDir === wantDir;
          const fb = body.querySelector('#v-fb');
          fb.innerHTML = `
            <div class="game-feedback ${ok ? 'ok' : 'err'}">
              ${ok ? `✅ Мајсторски! Твој вектор је тачно ${target.labelHtml}!` : `💡 Није баш тако! ${target.hint}`}
              <div style="margin-top:8px;">
                <button class="btn btn-soft btn-sm" id="v-next">${tIdx < vecTargets.length - 1 ? 'Следећи вектор →' : '🔄 Понови векторе'}</button>
              </div>
            </div>
          `;
          Translit.applyToNode(fb);
          if (ok) Celebrate.celebrateAnswer(`Савршен вектор ${target.labelText}! ➡️`, target.hint);
          else Celebrate.playGentleHintTone();
          fb.querySelector('#v-next').addEventListener('click', () => {
            tIdx = (tIdx + 1) % vecTargets.length;
            render();
          });
        });
      } else {
        const it = sortItems[sIdx];
        body.innerHTML = `
          <div style="background:#f8fafc;border:2px solid var(--border);border-radius:18px;padding:22px;text-align:center;">
            <div style="font-size:0.86rem;font-weight:800;color:var(--ink-muted);margin-bottom:6px;">Картица ${sIdx + 1} од ${sortItems.length}</div>
            <p style="font-size:1.2rem;font-weight:900;margin:0 0 16px;">${it.name}</p>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
              <button class="btn btn-primary" data-k="vector">➡️ ВЕКТОР (има правац и смер)</button>
              <button class="btn btn-gold" data-k="scalar">⚖️ СКАЛАР (само број и јединица)</button>
            </div>
            <div id="sort-fb"></div>
          </div>
        `;
        body.querySelectorAll('[data-k]').forEach((b) => {
          b.addEventListener('click', () => {
            const ok = b.dataset.k === it.kind;
            body.querySelectorAll('[data-k]').forEach((x) => (x.disabled = true));
            const fb = body.querySelector('#sort-fb');
            fb.innerHTML = `
              <div class="game-feedback ${ok ? 'ok' : 'err'}" style="text-align:left;margin-top:12px;">
                ${ok ? '✅ Тачно!' : '💡 Погледај зашто:'} ${it.why}
                <div style="margin-top:8px;"><button class="btn btn-soft btn-sm" id="s-next">Следећа картица →</button></div>
              </div>
            `;
            Translit.applyToNode(fb);
            if (ok) Celebrate.celebrateAnswer('Тачно сортирано! ⚖️', it.why);
            else Celebrate.playGentleHintTone();
            fb.querySelector('#s-next').addEventListener('click', () => {
              sIdx = (sIdx + 1) % sortItems.length;
              render();
            });
          });
        });
      }
      Translit.applyToNode(container);
    }

    render();
    return () => {};
  }

  /* =========================================================
     ИГРИЦА 5: Живи График Лабораторија (s-t и v-t)
     ========================================================= */
  function mountGame5Graphs(container) {
    let v1 = 2; // 0..5 s
    let v2 = 0; // 5..10 s (pause!)
    let v3 = 1; // 10..15 s
    let simT = 15; // seconds (0..15)
    let playing = false;
    let rafId = null;
    let lastTs = null;

    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">1. етапа (0–5 s): <strong id="gv1">2</strong> m/s <input type="range" id="sl-v1" min="0" max="4" step="1" value="2" /></div>
        <div class="ctrl-group">2. етапа (5–10 s): <strong id="gv2">0</strong> m/s <input type="range" id="sl-v2" min="0" max="4" step="1" value="0" /></div>
        <div class="ctrl-group">3. етапа (10–15 s): <strong id="gv3">1</strong> m/s <input type="range" id="sl-v3" min="0" max="4" step="1" value="1" /></div>
        <button class="btn btn-primary btn-sm" id="g5-play">▶ Покрени уживо!</button>
        <button class="btn btn-soft btn-sm" id="g5-preset">🏫 Пример „Драгица“ (2, 0, 1)</button>
      </div>
      <div class="game-canvas-wrap">
        <canvas id="c-graphs" width="840" height="330"></canvas>
      </div>
      <div id="g5-summary" class="game-feedback info" style="margin-top:0;"></div>
    `;

    const cv = container.querySelector('#c-graphs');
    const ctx = cv.getContext('2d');
    const sumEl = container.querySelector('#g5-summary');

    function distAt(tSec) {
      const t1 = Math.min(tSec, 5);
      const t2 = Math.max(0, Math.min(tSec - 5, 5));
      const t3 = Math.max(0, Math.min(tSec - 10, 5));
      return v1 * t1 + v2 * t2 + v3 * t3;
    }

    function draw() {
      const W = cv.width;
      const H = cv.height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      const sTotalMax = Math.max(20, distAt(15) + 4);
      const sNow = distAt(simT);

      // Top animated track
      ctx.fillStyle = '#f0fdf4';
      ctx.fillRect(0, 0, W, 76);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(45, 52);
      ctx.lineTo(W - 45, 52);
      ctx.stroke();

      const runnerX = 45 + (sNow / Math.max(1, sTotalMax)) * (W - 90);
      ctx.fillStyle = '#ff6b4a';
      ctx.beginPath();
      ctx.arc(runnerX, 38, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Н', runnerX, 42);
      ctx.fillStyle = '#162447';
      ctx.font = 'bold 12px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`t = ${simT.toFixed(1)} s   |   s = ${sNow.toFixed(1)} m`, 45, 20);

      // Left chart: s(t)
      drawAxes(ctx, 56, 95, 340, 200, 's [m]', 't [s]', sTotalMax, 15);
      // Plot s(t)
      ctx.strokeStyle = '#ff6b4a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i <= 150; i++) {
        const tt = (i / 150) * simT;
        const ss = distAt(tt);
        const px = 56 + (tt / 15) * 340;
        const py = 295 - (ss / sTotalMax) * 200;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Right chart: v(t) + shaded area
      drawAxes(ctx, 470, 95, 340, 200, 'v [m/s]', 't [s]', 4.5, 15);
      const segs = [
        { a: 0, b: 5, v: v1, col: 'rgba(14,165,164,0.22)' },
        { a: 5, b: 10, v: v2, col: 'rgba(245,158,11,0.25)' },
        { a: 10, b: 15, v: v3, col: 'rgba(99,102,241,0.22)' }
      ];
      segs.forEach((sg) => {
        if (simT <= sg.a) return;
        const endT = Math.min(simT, sg.b);
        const x1 = 470 + (sg.a / 15) * 340;
        const x2 = 470 + (endT / 15) * 340;
        const yTop = 295 - (sg.v / 4.5) * 200;
        if (sg.v > 0) {
          ctx.fillStyle = sg.col;
          ctx.fillRect(x1, yTop, x2 - x1, 295 - yTop);
        }
        ctx.strokeStyle = '#0ea5a4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, yTop);
        ctx.lineTo(x2, yTop);
        ctx.stroke();
      });

      const s1 = v1 * 5, s2 = v2 * 5, s3 = v3 * 5;
      sumEl.innerHTML = `
        🟦 <strong>Површина испод v–t графика</strong> = <span class="math">${s1} m + ${s2} m + ${s3} m = <strong>${s1 + s2 + s3} m</strong></span> — потпуно исто као крајња висина на <span class="math">s–t</span> графику!
        ${v2 === 0 ? '<br>👀 Погледај 2. етапу (5–10 s): пошто је <span class="math">v = 0</span> (пауза), на <span class="math">s–t</span> графику линија је ХОРИЗОНТАЛНА!' : ''}
      `;
      Translit.applyToNode(sumEl);
    }

    function drawAxes(ctx, ox, oy, w, h, yLbl, xLbl, yMax, xMax) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const gx = ox + (i / 3) * w;
        ctx.beginPath(); ctx.moveTo(gx, oy); ctx.lineTo(gx, oy + h); ctx.stroke();
      }
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox, oy + h);
      ctx.lineTo(ox + w + 8, oy + h);
      ctx.stroke();

      ctx.fillStyle = '#162447';
      ctx.font = 'bold 12px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(yLbl, ox + 6, oy + 12);
      ctx.textAlign = 'right';
      ctx.fillText(xLbl, ox + w + 6, oy + h - 8);
      ctx.textAlign = 'center';
      [0, 5, 10, 15].forEach((tx) => {
        ctx.fillText(String(tx), ox + (tx / xMax) * w, oy + h + 16);
      });
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(yMax)), ox - 6, oy + 10);
      ctx.fillText('0', ox - 6, oy + h + 4);
    }

    function step(ts) {
      if (!playing) return;
      if (lastTs === null) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      simT += dt * 3.5;
      if (simT >= 15) {
        simT = 15;
        playing = false;
      }
      draw();
      if (playing) rafId = requestAnimationFrame(step);
    }

    ['v1', 'v2', 'v3'].forEach((k) => {
      const sl = container.querySelector(`#sl-${k}`);
      sl.addEventListener('input', () => {
        if (k === 'v1') v1 = Number(sl.value);
        if (k === 'v2') v2 = Number(sl.value);
        if (k === 'v3') v3 = Number(sl.value);
        container.querySelector(`#g${k}`).textContent = sl.value;
        simT = 15;
        playing = false;
        draw();
      });
    });

    container.querySelector('#g5-play').addEventListener('click', () => {
      simT = 0;
      playing = true;
      lastTs = null;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(step);
    });

    container.querySelector('#g5-preset').addEventListener('click', () => {
      v1 = 2; v2 = 0; v3 = 1;
      container.querySelector('#sl-v1').value = 2; container.querySelector('#gv1').textContent = '2';
      container.querySelector('#sl-v2').value = 0; container.querySelector('#gv2').textContent = '0';
      container.querySelector('#sl-v3').value = 1; container.querySelector('#gv3').textContent = '1';
      simT = 0;
      playing = true;
      lastTs = null;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(step);
    });

    draw();
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  /* =========================================================
     ИГРИЦА 6: Галилејев Жлеб Симулатор
     ========================================================= */
  function mountGame6Galileo(container) {
    let angleDeg = 20;
    let running = false;
    let t = 0;
    let rafId = null;
    let lastTs = null;
    let dots = [];
    let logs = [];
    const rampLenM = 1.6; // 1.6 meters inclined plane

    container.innerHTML = `
      <div class="game-controls">
        <div class="ctrl-group">📐 Нагиб стрме равни: <strong id="gal-ang">20°</strong>
          <input type="range" id="sl-ang" min="10" max="40" step="10" value="20" />
        </div>
        <button class="btn btn-coral btn-sm" id="gal-go">🚀 Пусти куглицу!</button>
        <div class="ctrl-group" style="font-family:var(--font-mono);">⏱️ t = <strong id="gal-t">0,00 s</strong></div>
      </div>
      <div class="game-canvas-wrap">
        <canvas id="c-gal" width="840" height="260"></canvas>
      </div>
      <div id="gal-table-host"></div>
    `;

    const cv = container.querySelector('#c-gal');
    const ctx = cv.getContext('2d');
    const tEl = container.querySelector('#gal-t');
    const tableHost = container.querySelector('#gal-table-host');

    function getAccel() {
      // Simplified rolling sphere acceleration: a = (5/7) g sin(theta)
      return (5 / 7) * 9.81 * Math.sin((angleDeg * Math.PI) / 180);
    }

    function renderTable() {
      if (logs.length === 0) {
        tableHost.innerHTML = `<div class="game-feedback info" style="margin-top:0;">Пусти куглицу за најмање 2 различита угла (нпр. 10° и 30°) и упореди средње брзине <span class="math">v<sub>sr</sub> = s / t</span>!</div>`;
        Translit.applyToNode(tableHost);
        return;
      }
      tableHost.innerHTML = `
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;border:2px solid var(--border);font-size:0.92rem;">
            <thead>
              <tr style="background:var(--teal-light);text-align:left;">
                <th style="padding:9px 12px;">Нагиб равни</th>
                <th style="padding:9px 12px;">Пут низ раван <span class="math">s</span></th>
                <th style="padding:9px 12px;">Време <span class="math">t</span></th>
                <th style="padding:9px 12px;">Средња брзина <span class="math">v<sub>sr</sub> = s / t</span></th>
              </tr>
            </thead>
            <tbody>
              ${logs.map((r) => `
                <tr style="border-top:1px solid var(--border);">
                  <td style="padding:8px 12px;font-weight:800;">${r.angle}°</td>
                  <td style="padding:8px 12px;font-family:var(--font-mono);">${r.s.toFixed(2).replace('.', ',')} m</td>
                  <td style="padding:8px 12px;font-family:var(--font-mono);">${r.t.toFixed(2).replace('.', ',')} s</td>
                  <td style="padding:8px 12px;font-family:var(--font-mono);font-weight:800;color:var(--teal-dark);">${r.vsr.toFixed(2).replace('.', ',')} m/s</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ${logs.length >= 2 ? `<div class="game-feedback ok">✅ Закључак потврђен експериментом: <strong>Већи нагиб → краће време → већа средња брзина!</strong> (А на хоризонталном делу тачкице су на једнаким размацима = равномерно кретање!)</div>` : ''}
      `;
      Translit.applyToNode(tableHost);
    }

    function drawFrame(sRamp, sFlat) {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, W, H);

      const floorY = 225;
      const pivotX = 430;
      const rampPx = 340;
      const rad = (angleDeg * Math.PI) / 180;
      const topX = pivotX - Math.cos(rad) * rampPx;
      const topY = floorY - Math.sin(rad) * rampPx;

      // Support pillar
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(topX + 4, topY, 12, floorY - topY);

      // Wooden inclined ramp + horizontal groove
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(pivotX, floorY);
      ctx.lineTo(W - 35, floorY);
      ctx.stroke();

      // Inner groove highlight
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(pivotX, floorY);
      ctx.lineTo(W - 35, floorY);
      ctx.stroke();

      // Strobe dots showing acceleration vs uniform!
      dots.forEach((d) => {
        ctx.fillStyle = d.flat ? '#0ea5a4' : '#ff6b4a';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Compute ball position
      let bx, by;
      if (sFlat <= 0) {
        const frac = Math.min(1, sRamp / rampLenM);
        bx = topX + frac * (pivotX - topX);
        by = topY + frac * (floorY - topY) - 14;
      } else {
        bx = Math.min(W - 45, pivotX + (sFlat / rampLenM) * rampPx);
        by = floorY - 14;
      }

      // Metallic silver marble
      const grad = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 13);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, '#cbd5e1');
      grad.addColorStop(1, '#475569');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();

      // Labels
      ctx.fillStyle = '#ff6b4a';
      ctx.font = 'bold 12px Nunito, sans-serif';
      ctx.fillText(Translit.formatText('Стрми део: УБРЗАВА (размаци расту!)'), 18, 28);
      ctx.fillStyle = '#0ea5a4';
      ctx.fillText(Translit.formatText('Раван део: РАВНОМЕРНО (једнаки размаци!)'), 460, 195);
    }

    function launch() {
      running = true;
      t = 0;
      lastTs = null;
      dots = [];
      let nextDot = 0.14;
      let logged = false;
      const a = getAccel();
      const tEndRamp = Math.sqrt((2 * rampLenM) / a);
      const vBottom = a * tEndRamp;

      const tick = (ts) => {
        if (!running) return;
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        t += dt;

        let sRamp = 0, sFlat = 0;
        if (t <= tEndRamp) {
          sRamp = 0.5 * a * t * t;
          tEl.textContent = `${t.toFixed(2).replace('.', ',')} s`;
        } else {
          sRamp = rampLenM;
          sFlat = vBottom * (t - tEndRamp);
          tEl.textContent = `${tEndRamp.toFixed(2).replace('.', ',')} s`;
          if (!logged) {
            logged = true;
            const vsr = rampLenM / tEndRamp;
            logs = logs.filter((x) => x.angle !== angleDeg);
            logs.push({ angle: angleDeg, s: rampLenM, t: tEndRamp, vsr });
            logs.sort((a1, b1) => a1.angle - b1.angle);
            renderTable();
            if (logs.length === 2) {
              Celebrate.celebrateAnswer('Браво, физичарко! 🧪', 'Открила си Галилејево правило: већи нагиб = већа средња брзина!');
            }
          }
        }

        if (t >= nextDot) {
          nextDot += 0.16;
          const floorY = 225, pivotX = 430, rampPx = 340;
          const rad = (angleDeg * Math.PI) / 180;
          const topX = pivotX - Math.cos(rad) * rampPx;
          const topY = floorY - Math.sin(rad) * rampPx;
          if (sFlat <= 0) {
            const frac = sRamp / rampLenM;
            dots.push({ x: topX + frac * (pivotX - topX), y: topY + frac * (floorY - topY) - 14, flat: false });
          } else {
            const fx = pivotX + (sFlat / rampLenM) * rampPx;
            if (fx < cv.width - 45) dots.push({ x: fx, y: floorY - 14, flat: true });
          }
        }

        drawFrame(sRamp, sFlat);
        if (sFlat < rampLenM * 1.1) {
          rafId = requestAnimationFrame(tick);
        } else {
          running = false;
        }
      };
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    }

    container.querySelector('#sl-ang').addEventListener('input', (e) => {
      angleDeg = Number(e.target.value);
      container.querySelector('#gal-ang').textContent = `${angleDeg}°`;
      running = false;
      dots = [];
      drawFrame(0, 0);
    });
    container.querySelector('#gal-go').addEventListener('click', launch);

    renderTable();
    drawFrame(0, 0);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  /* =========================================================
     ИГРИЦА 7: Тркачка Стаза Релативне Брзине
     ========================================================= */
  function mountGame7Relative(container) {
    let mode = 'toward'; // 'toward' | 'same' | 'away'
    let v1 = 6; // m/s cyclist
    let v2 = 2; // m/s runner
    let d0 = 40; // meters
    let simT = 0;
    let running = false;
    let rafId = null;
    let lastTs = null;

    function getVr() {
      return mode === 'same' ? Math.abs(v1 - v2) : (v1 + v2);
    }

    container.innerHTML = `
      <div class="game-controls">
        <button class="ctrl-btn active" data-rm="toward">🤝 У сусрет (+)</button>
        <button class="ctrl-btn" data-rm="same">🏃‍♂️ Исти смер (−)</button>
        <button class="ctrl-btn" data-rm="away">↔️ Удаљавање (+)</button>
      </div>
      <div class="game-controls">
        <div class="ctrl-group">🚲 Бициклиста <span class="math">v₁</span>: <strong id="rv1">6</strong> m/s <input type="range" id="rsl1" min="2" max="10" step="1" value="6" /></div>
        <div class="ctrl-group">🏃 Пешак <span class="math">v₂</span>: <strong id="rv2">2</strong> m/s <input type="range" id="rsl2" min="1" max="5" step="1" value="2" /></div>
        <div class="ctrl-group">📏 Растојање <span class="math">d</span>: <strong id="rd0">40</strong> m <input type="range" id="rsld" min="20" max="80" step="10" value="40" /></div>
      </div>
      <div class="game-canvas-wrap">
        <canvas id="c-rel" width="840" height="220"></canvas>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <span style="font-weight:800;">🎯 Предвиди релативну брзину <span class="math">v<sub>r</sub></span>:</span>
        <input type="text" inputmode="decimal" class="quiz-num-input" id="rel-guess" placeholder="Број..." style="width:110px;" />
        <span class="quiz-unit-label no-translit">m/s</span>
        <button class="btn btn-coral btn-sm" id="rel-go">🚀 Провери и покрени!</button>
      </div>
      <div id="rel-fb"></div>
    `;

    const cv = container.querySelector('#c-rel');
    const ctx = cv.getContext('2d');
    const fb = container.querySelector('#rel-fb');

    function draw() {
      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#f0fdf4';
      ctx.fillRect(0, 0, W, H);
      // Path
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 145, W, 44);
      // Central reference tree
      ctx.fillStyle = '#92400e';
      ctx.fillRect(W / 2 - 7, 92, 14, 54);
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(W / 2, 76, 30, 0, Math.PI * 2);
      ctx.fill();

      const scale = 6.5; // px per meter
      let x1, x2, curDist;
      if (mode === 'toward') {
        const start1 = W / 2 - (d0 / 2) * scale;
        const start2 = W / 2 + (d0 / 2) * scale;
        x1 = start1 + v1 * simT * scale;
        x2 = start2 - v2 * simT * scale;
        curDist = Math.max(0, d0 - (v1 + v2) * simT);
      } else if (mode === 'away') {
        x1 = W / 2 - 20 - v1 * simT * scale;
        x2 = W / 2 + 20 + v2 * simT * scale;
        curDist = (v1 + v2) * simT;
      } else {
        const start1 = 90;
        const start2 = 90 + d0 * scale;
        x1 = start1 + v1 * simT * scale;
        x2 = start2 + v2 * simT * scale;
        curDist = Math.max(0, d0 - (v1 - v2) * simT);
      }

      x1 = Math.max(40, Math.min(W - 40, x1));
      x2 = Math.max(40, Math.min(W - 40, x2));

      // Cyclist
      ctx.fillStyle = '#0ea5a4';
      ctx.beginPath();
      ctx.roundRect(x1 - 22, 128, 44, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚲', x1, 151);

      // Runner
      ctx.fillStyle = '#ff6b4a';
      ctx.beginPath();
      ctx.roundRect(x2 - 22, 128, 44, 34, 10);
      ctx.fill();
      ctx.fillText('🏃', x2, 151);

      // Live readout
      ctx.fillStyle = 'rgba(22,36,71,0.86)';
      ctx.beginPath();
      ctx.roundRect(14, 14, 330, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`t = ${simT.toFixed(1)} s  |  d = ${curDist.toFixed(1)} m  |  v_r = ${getVr()} m/s`, 26, 36);
    }

    function startSim() {
      simT = 0;
      running = true;
      lastTs = null;
      const vr = getVr();
      const maxT = mode === 'away' ? 5 : (vr > 0 ? Math.min(12, d0 / vr) : 4);
      const tick = (ts) => {
        if (!running) return;
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        simT += dt * 1.4;
        if (simT >= maxT) {
          simT = maxT;
          running = false;
        }
        draw();
        if (running) rafId = requestAnimationFrame(tick);
      };
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    }

    container.querySelectorAll('[data-rm]').forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.dataset.rm;
        container.querySelectorAll('[data-rm]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        simT = 0;
        running = false;
        fb.innerHTML = '';
        draw();
      });
    });

    container.querySelector('#rsl1').addEventListener('input', (e) => {
      v1 = Number(e.target.value); container.querySelector('#rv1').textContent = v1; simT = 0; running = false; draw();
    });
    container.querySelector('#rsl2').addEventListener('input', (e) => {
      v2 = Number(e.target.value); container.querySelector('#rv2').textContent = v2; simT = 0; running = false; draw();
    });
    container.querySelector('#rsld').addEventListener('input', (e) => {
      d0 = Number(e.target.value); container.querySelector('#rd0').textContent = d0; simT = 0; running = false; draw();
    });

    container.querySelector('#rel-go').addEventListener('click', () => {
      const guess = QuizEngine.parseUserNumber(container.querySelector('#rel-guess').value);
      const vr = getVr();
      const formula = mode === 'same' ? `v_r = |${v1} − ${v2}| = ${vr} m/s` : `v_r = ${v1} + ${v2} = ${vr} m/s`;
      const meetTime = vr > 0 && mode !== 'away' ? ` Време до сусрета/сустизања: <span class="math">t = ${d0} / ${vr} = ${(d0 / vr).toFixed(1).replace('.', ',')} s</span>.` : '';

      if (!Number.isNaN(guess) && Math.abs(guess - vr) <= 0.05) {
        fb.innerHTML = `<div class="game-feedback ok">✅ Браво! Тачно си израчунала: <span class="math">${formula}</span>!${meetTime}</div>`;
        Celebrate.celebrateAnswer('Тачна релативна брзина! 🤝', `${formula}`);
      } else {
        fb.innerHTML = `<div class="game-feedback err">💡 Погледај правило: ${mode === 'same' ? 'у ИСТОМ смеру брзине се ОДУЗИМАЈУ' : 'у СУПРОТНИМ смеровима брзине се САБИРАЈУ'} → <span class="math">${formula}</span>.${meetTime}</div>`;
        Celebrate.playGentleHintTone();
      }
      Translit.applyToNode(fb);
      startSim();
    });

    draw();
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  global.MiniGames = {
    mountMiniGame,
    registerMiniGames
  };
})(window);
