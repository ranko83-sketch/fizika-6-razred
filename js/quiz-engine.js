/* =========================================================
   Interactive End-of-Lesson Quiz Engine (ALL 6 CHAPTERS / 24 LESSONS)
   - Positive Google Flow celebration on correct answers
   - Detailed step-by-step explanation when answer is wrong!
   - Retry support + end-of-quiz mistake summary & stars
   - Dynamic New-Problems Generator ("Генериши нове задатке")!
   ========================================================= */
(function (global) {
  function parseUserNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    const cleaned = String(raw).trim().replace(/\s+/g, '').replace(',', '.');
    if (cleaned === '') return NaN;
    return Number(cleaned);
  }

  function renderLessonQuiz(container, lesson, onLessonComplete) {
    let setNumber = 1;
    let isGeneratedSet = false;
    let currentQuestions = lesson.quiz;

    const chapter = global.BookIndex ? global.BookIndex.getChapterOfLesson(lesson.id) : null;
    const nextInCh = global.BookIndex ? global.BookIndex.getNextInChapter(lesson.id) : null;
    const nextAny = global.BookIndex ? global.BookIndex.getNextLesson(lesson.id) : null;
    const partLabel = lesson.partNum ? `${lesson.chapterNum}.${lesson.partNum}` : String(lesson.id);

    function goNextAction() {
      if (nextInCh) {
        global.App.openLesson(nextInCh.id);
      } else if (chapter && chapter.hasKontrolni) {
        global.App.openKontrolni(chapter.kontrolniKey);
      } else if (nextAny) {
        global.App.openLesson(nextAny.id);
      } else {
        global.App.openHome();
      }
    }

    function getNextBtnMeta() {
      if (nextInCh) {
        return { cls: 'btn-primary', label: `Следећи део (${nextInCh.chapterNum}.${nextInCh.partNum}) →` };
      }
      if (chapter && chapter.hasKontrolni) {
        return { cls: 'btn-coral', label: `📝 Контролни за: ${chapter.shortTitle}! →` };
      }
      if (nextAny) {
        return { cls: 'btn-primary', label: `Следеће поглавље (${nextAny.chapterNum}.1) →` };
      }
      return { cls: 'btn-gold', label: '🏆 Назад на почетну мапу' };
    }

    function mountCurrentSet(scrollToQuiz = false) {
      const state = {
        answers: {},
        finishedCelebrated: false
      };

      const letters = ['А', 'Б', 'В', 'Г'];

      function generateFreshSet() {
        if (!global.QuizGenerator) return;
        const fresh = global.QuizGenerator.generateLessonQuiz(lesson.id);
        if (fresh && fresh.length > 0) {
          setNumber++;
          isGeneratedSet = true;
          currentQuestions = fresh;
          mountCurrentSet(true);
        }
      }

      function restoreBaseSet() {
        setNumber = 1;
        isGeneratedSet = false;
        currentQuestions = lesson.quiz;
        mountCurrentSet(true);
      }

      function getScore() {
        let ok = 0;
        let answered = 0;
        currentQuestions.forEach((q) => {
          if (state.answers[q.id]) {
            answered++;
            if (state.answers[q.id].correct) ok++;
          }
        });
        return { ok, answered, total: currentQuestions.length };
      }

      function updateHeaderBadge() {
        const { ok, total } = getScore();
        const badge = container.querySelector('.quiz-score-badge');
        if (badge) {
          badge.textContent = Translit.formatText(`Тачно: ${ok} / ${total}`);
        }
        renderSummaryIfDone();
      }

      function renderSummaryIfDone() {
        const summaryHost = container.querySelector('#quiz-summary-host');
        if (!summaryHost) return;
        const { ok, answered, total } = getScore();
        if (answered < total) {
          summaryHost.innerHTML = '';
          return;
        }

        const ratio = ok / total;
        const stars = ratio === 1 ? 3 : ratio >= 0.7 ? 2 : 1;
        const wrongQs = currentQuestions.filter((q) => !state.answers[q.id]?.correct);
        const nextMeta = getNextBtnMeta();

        let reviewHtml = '';
        if (wrongQs.length > 0) {
          reviewHtml = `
            <div style="margin-top:14px;">
              <p style="font-weight:800;color:#9f1239;margin:0 0 8px;">📌 Задаци које вреди још једном погледати (${wrongQs.length}):</p>
              ${wrongQs.map((wq, i) => `
                <div style="background:#fff;border:1.5px solid #fda4af;border-radius:14px;padding:12px 14px;margin-bottom:8px;">
                  <div style="font-weight:800;margin-bottom:5px;">${i + 1}. ${wq.text}</div>
                  <div style="font-size:0.92rem;color:#334155;">${wq.explainWrong}</div>
                </div>
              `).join('')}
            </div>
          `;
        } else {
          reviewHtml = `<p style="font-weight:800;color:#047857;margin:8px 0 0;">🎉 Сви задаци у комплету ${setNumber} су решени БЕЗ ГРЕШКЕ!</p>`;
        }

        summaryHost.innerHTML = `
          <div class="quiz-summary-panel">
            <h3>🏁 Резултат дела ${partLabel} (Комплет ${setNumber}): ${ok} од ${total} тачно (${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)})</h3>
            ${reviewHtml}
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <button class="btn btn-gold" id="btn-gen-new-after">🎲 Генериши нове задатке (Комплет ${setNumber + 1})</button>
              ${wrongQs.length > 0 ? `<button class="btn btn-soft btn-sm" id="btn-retry-wrong">🔄 Покушај поново нетачне</button>` : ''}
              ${isGeneratedSet ? `<button class="btn btn-soft btn-sm" id="btn-back-base">📘 Врати основне задатке</button>` : ''}
              <button class="btn ${nextMeta.cls}" id="btn-go-next-lesson">${nextMeta.label}</button>
            </div>
          </div>
        `;

        Translit.applyToNode(summaryHost);

        summaryHost.querySelector('#btn-gen-new-after').addEventListener('click', generateFreshSet);

        const backBaseBtn = summaryHost.querySelector('#btn-back-base');
        if (backBaseBtn) backBaseBtn.addEventListener('click', restoreBaseSet);

        const retryWrongBtn = summaryHost.querySelector('#btn-retry-wrong');
        if (retryWrongBtn) {
          retryWrongBtn.addEventListener('click', () => {
            wrongQs.forEach((wq) => {
              delete state.answers[wq.id];
              const card = container.querySelector(`[data-qid="${wq.id}"]`);
              if (card) resetQuestionCard(card, wq);
            });
            state.finishedCelebrated = false;
            updateHeaderBadge();
          });
        }

        summaryHost.querySelector('#btn-go-next-lesson').addEventListener('click', goNextAction);

        if (onLessonComplete) {
          onLessonComplete(lesson.id, stars, ok, total);
        }

        if (!state.finishedCelebrated && ratio >= 0.7) {
          state.finishedCelebrated = true;
          setTimeout(() => {
            Celebrate.showVictoryModal({
              ribbon: ratio === 1 ? '🏆 ЧИСТА ПЕТИЦА!' : '🌟 ОДЛИЧАН НАПРЕДАК!',
              title: ratio === 1 ? 'Браво, Нађо! Све тачно!' : `Супер, Нађо! (${ok}/${total})`,
              message: ratio === 1
                ? `Савршено си савладала „${lesson.shortTitle}“! Можеш генерисати нове задатке или наставити даље.`
                : `Одлично урађено! Погледај објашњења испод или пробај нове задатке.`,
              stars,
              nextLabel: nextMeta.label,
              onNext: goNextAction
            });
          }, 550);
        }
      }

      function renderExplanation(card, q, isCorrect, userDisplay) {
        const expHost = card.querySelector('.q-explanation-host');
        if (!expHost) return;

        card.classList.remove('answered-ok', 'answered-wrong');
        card.classList.add(isCorrect ? 'answered-ok' : 'answered-wrong');

        if (isCorrect) {
          expHost.innerHTML = `
            <div class="explanation-box is-right">
              <div class="explanation-title">✅ Тачно! Браво, Нађо!</div>
              <div>${q.explainRight}</div>
              ${q.trick ? `<div class="explanation-trick">💡 Запамти: ${q.trick}</div>` : ''}
            </div>
          `;
        } else {
          expHost.innerHTML = `
            <div class="explanation-box is-wrong">
              <div class="explanation-title">💡 Није баш тако — хајде да погледамо заједно зашто!</div>
              <div style="font-size:0.9rem;color:#9f1239;margin-bottom:6px;">
                Твој одговор: <strong>${userDisplay}</strong>
              </div>
              <div class="explanation-steps">${q.explainWrong}</div>
              ${q.trick ? `<div class="explanation-trick">🌟 Трик за памћење: ${q.trick}</div>` : ''}
              <div class="explanation-actions">
                <button class="btn btn-soft btn-sm btn-try-again">🔄 Покушај овај задатак поново</button>
              </div>
            </div>
          `;
          const retryBtn = expHost.querySelector('.btn-try-again');
          if (retryBtn) {
            retryBtn.addEventListener('click', () => {
              delete state.answers[q.id];
              resetQuestionCard(card, q);
              updateHeaderBadge();
            });
          }
        }
        Translit.applyToNode(expHost);
      }

      function resetQuestionCard(card, q) {
        card.classList.remove('answered-ok', 'answered-wrong');
        const expHost = card.querySelector('.q-explanation-host');
        if (expHost) expHost.innerHTML = '';

        if (q.type === 'mc') {
          card.querySelectorAll('.quiz-opt-btn').forEach((b) => {
            b.disabled = false;
            b.classList.remove('selected-ok', 'selected-wrong');
          });
        } else {
          const inp = card.querySelector('.quiz-num-input');
          const btn = card.querySelector('.btn-check-num');
          if (inp) {
            inp.disabled = false;
            inp.value = '';
            inp.focus();
          }
          if (btn) btn.disabled = false;
        }
      }

      container.innerHTML = `
        <div class="quiz-header">
          <div>
            <h2>🎯 Задаци на крају дела ${partLabel} <span class="quiz-set-tag">${isGeneratedSet ? `🎲 Комплет ${setNumber} · Нови задаци` : '📘 Комплет 1 · Из књиге и практикума'}</span></h2>
            <p style="margin:3px 0 0;color:var(--ink-muted);font-size:0.92rem;">
              За сваки тачан одговор чека те анимација прославе, за нетачан детаљно објашњење — а увек можеш генерисати потпуно нове задатке!
            </p>
          </div>
          <div class="quiz-header-actions">
            ${isGeneratedSet ? `<button class="btn btn-soft btn-sm" id="btn-hdr-base">📘 Основни</button>` : ''}
            <button class="btn btn-gold btn-sm" id="btn-hdr-gen-new">🎲 Нови задаци</button>
            <div class="quiz-score-badge">Тачно: 0 / ${currentQuestions.length}</div>
          </div>
        </div>
        <div class="quiz-list"></div>
        <div id="quiz-summary-host"></div>
      `;

      container.querySelector('#btn-hdr-gen-new').addEventListener('click', generateFreshSet);
      const hdrBase = container.querySelector('#btn-hdr-base');
      if (hdrBase) hdrBase.addEventListener('click', restoreBaseSet);

      const listEl = container.querySelector('.quiz-list');

      currentQuestions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = 'quiz-card';
        card.dataset.qid = q.id;

        let interactiveHtml = '';
        if (q.type === 'mc') {
          interactiveHtml = `
            <div class="quiz-options">
              ${q.options.map((opt, oi) => `
                <button class="quiz-opt-btn" data-oi="${oi}">
                  <span class="quiz-opt-letter">${letters[oi]}</span>
                  <span>${opt}</span>
                </button>
              `).join('')}
            </div>
          `;
        } else {
          interactiveHtml = `
            <div class="quiz-input-row">
              <input type="text" inputmode="decimal" class="quiz-num-input" placeholder="${q.placeholder || 'Упиши број...'}" aria-label="Упиши одговор" />
              <span class="quiz-unit-label no-translit">${q.unit || ''}</span>
              <button class="btn btn-primary btn-sm btn-check-num">Провери ✓</button>
            </div>
          `;
        }

        card.innerHTML = `
          <div class="quiz-q-top">
            <span class="quiz-q-num">Задатак ${idx + 1} од ${currentQuestions.length}</span>
          </div>
          <p class="quiz-q-text">${q.text}</p>
          ${interactiveHtml}
          <div class="q-explanation-host"></div>
        `;

        if (q.type === 'mc') {
          card.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              const chosen = Number(btn.dataset.oi);
              const isCorrect = chosen === q.correctIndex;
              card.querySelectorAll('.quiz-opt-btn').forEach((b) => {
                b.disabled = true;
              });
              btn.classList.add(isCorrect ? 'selected-ok' : 'selected-wrong');
              if (!isCorrect) {
                const rightBtn = card.querySelector(`.quiz-opt-btn[data-oi="${q.correctIndex}"]`);
                if (rightBtn) rightBtn.classList.add('selected-ok');
              }
              state.answers[q.id] = { correct: isCorrect, userDisplay: q.options[chosen] };
              renderExplanation(card, q, isCorrect, q.options[chosen]);
              if (isCorrect) {
                Celebrate.celebrateAnswer();
              } else {
                Celebrate.playGentleHintTone();
              }
              updateHeaderBadge();
            });
          });
        } else {
          const inp = card.querySelector('.quiz-num-input');
          const checkBtn = card.querySelector('.btn-check-num');
          const submitNum = () => {
            const val = parseUserNumber(inp.value);
            if (Number.isNaN(val)) {
              inp.focus();
              inp.style.borderColor = '#fb7185';
              return;
            }
            inp.style.borderColor = '';
            const tol = q.tolerance ?? 0.05;
            const isCorrect = Math.abs(val - q.answer) <= tol;
            inp.disabled = true;
            checkBtn.disabled = true;
            const display = `${inp.value.trim()} ${q.unit || ''}`.trim();
            state.answers[q.id] = { correct: isCorrect, userDisplay: display };
            renderExplanation(card, q, isCorrect, display);
            if (isCorrect) {
              Celebrate.celebrateAnswer();
            } else {
              Celebrate.playGentleHintTone();
            }
            updateHeaderBadge();
          };
          checkBtn.addEventListener('click', submitNum);
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') submitNum();
          });
        }

        listEl.appendChild(card);
      });

      Translit.applyToNode(container);
      if (scrollToQuiz) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    mountCurrentSet(false);
  }

  global.QuizEngine = {
    renderLessonQuiz,
    parseUserNumber
  };
})(window);
