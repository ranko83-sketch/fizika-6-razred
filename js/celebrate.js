/* =========================================================
   Positive Animations, Confetti Burst & Web Audio Chimes
   Powered by Google Flow celebration.mp4 + Canvas Confetti
   ========================================================= */
(function (global) {
  let soundEnabled = localStorage.getItem('nadja_fizika_sound') !== 'off';
  let audioCtx = null;
  let toastTimer = null;

  const PRAISE_TITLES = [
    'Браво, Нађо! 🌟',
    'Сјајно, чиста петица! 🚀',
    'Тачно као штоперица! ⏱️',
    'Мајсторски урађено! 🏆',
    'Физика ти иде од руке! ✨',
    'Одличан погодак! 🎯'
  ];

  const PRAISE_SUBS = [
    'Сваки задатак си све ближа петици на контролном!',
    'Формуле и бројеви су ти у малом прсту!',
    'Звездица Физичарка навија за тебе!',
    'Овако се осваја 5+ из физике!',
    'Супер размишљање — само тако настави!'
  ];

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSuccessChime(grand = false) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = grand
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.35);
    });
  }

  function playGentleHintTone() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    [349.23, 311.13].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.25);
    });
  }

  // ---------- Confetti Engine ----------
  let particles = [];
  let rafId = null;

  function launchConfetti(count = 75) {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ffb800', '#0ea5a4', '#ff6b4a', '#10b981', '#6366f1', '#f472b6', '#38bdf8'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI;
      const speed = 5 + Math.random() * 11;
      particles.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * (0.35 + Math.random() * 0.25),
        vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : -1) + (Math.random() - 0.5) * 8,
        vy: -6 - Math.random() * 11,
        size: 6 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        shape: Math.random() < 0.35 ? 'star' : 'rect',
        life: 1
      });
    }

    if (!rafId) {
      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.32;
          p.vx *= 0.99;
          p.rot += p.vrot;
          p.life -= 0.013;

          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === 'star') {
            drawStar(ctx, 0, 0, 5, p.size * 0.75, p.size * 0.34);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
          }
          ctx.restore();
        });
        particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 40);
        if (particles.length > 0) {
          rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(tick);
    }
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  function celebrateAnswer(customTitle, customSub) {
    playSuccessChime(false);
    launchConfetti(65);

    const toast = document.getElementById('celebration-toast');
    const video = document.getElementById('toast-video');
    const titleEl = document.getElementById('toast-title');
    const subEl = document.getElementById('toast-sub');
    if (!toast) return;

    const title = customTitle || PRAISE_TITLES[Math.floor(Math.random() * PRAISE_TITLES.length)];
    const sub = customSub || PRAISE_SUBS[Math.floor(Math.random() * PRAISE_SUBS.length)];

    titleEl.textContent = Translit.formatText(title);
    subEl.textContent = Translit.formatText(sub);
    toast.classList.remove('hidden');

    if (video) {
      try {
        video.currentTime = 0;
        video.play().catch(() => {});
      } catch (e) {}
    }

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      hideToast();
    }, 4200);
  }

  function hideToast() {
    const toast = document.getElementById('celebration-toast');
    const video = document.getElementById('toast-video');
    if (toast) toast.classList.add('hidden');
    if (video) {
      try { video.pause(); } catch (e) {}
    }
  }

  function showVictoryModal({ ribbon, title, message, stars = 3, nextLabel, onNext }) {
    playSuccessChime(true);
    launchConfetti(140);
    setTimeout(() => launchConfetti(80), 450);

    const modal = document.getElementById('victory-modal');
    const video = document.getElementById('victory-video');
    const rEl = document.getElementById('victory-ribbon');
    const tEl = document.getElementById('victory-title');
    const mEl = document.getElementById('victory-msg');
    const sEl = document.getElementById('victory-stars');
    const nextBtn = document.getElementById('victory-next');

    if (!modal) return;
    rEl.textContent = Translit.formatText(ribbon || '🏆 ОДЛИЧАН РЕЗУЛТАТ!');
    tEl.textContent = Translit.formatText(title || 'Браво, Нађо!');
    mEl.textContent = Translit.formatText(message || 'Одлично си савладала овај део градива!');
    sEl.textContent = '⭐'.repeat(Math.max(1, stars)) + '☆'.repeat(Math.max(0, 3 - stars));

    if (nextLabel && onNext) {
      nextBtn.style.display = 'inline-flex';
      nextBtn.textContent = Translit.formatText(nextLabel);
      nextBtn.onclick = () => {
        closeVictoryModal();
        onNext();
      };
    } else {
      nextBtn.style.display = 'none';
    }

    modal.classList.remove('hidden');
    if (video) {
      try {
        video.currentTime = 0;
        video.play().catch(() => {});
      } catch (e) {}
    }
  }

  function closeVictoryModal() {
    const modal = document.getElementById('victory-modal');
    const video = document.getElementById('victory-video');
    if (modal) modal.classList.add('hidden');
    if (video) {
      try { video.pause(); } catch (e) {}
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    localStorage.setItem('nadja_fizika_sound', soundEnabled ? 'on' : 'off');
    updateSoundIcon();
    if (soundEnabled) playSuccessChime(false);
  }

  function updateSoundIcon() {
    const el = document.getElementById('sound-icon');
    if (el) el.textContent = soundEnabled ? '🔊' : '🔇';
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateSoundIcon();
    const closeBtn = document.getElementById('toast-close');
    if (closeBtn) closeBtn.addEventListener('click', hideToast);
    const vClose = document.getElementById('victory-close');
    const vBack = document.getElementById('victory-backdrop');
    if (vClose) vClose.addEventListener('click', closeVictoryModal);
    if (vBack) vBack.addEventListener('click', closeVictoryModal);
  });

  global.Celebrate = {
    celebrateAnswer,
    hideToast,
    showVictoryModal,
    closeVictoryModal,
    launchConfetti,
    playGentleHintTone,
    toggleSound,
    updateSoundIcon
  };
})(window);
