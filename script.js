
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const state = {
    opened: false,
    musicUnlocked: false,
    floatTimer: null,
    sparkleTimer: null
  };

  const letterParagraphs = [
    "Level 20 unlocked 🎮",
    'Congraatss cipaa🥳🥳 new achievement unlocked being "kepala dua". Mwehehehee smoga di new chapter ini cipaa makin bahagia, makin kuat, dan tetap jadi orang yang nyenengin diri sendiri of course dan bisa nyenengin banyak orang jugaa. Jangan lupa nikmatin proses hidup juga ya, nggak harus selalu sempurna dan ga harus menuhin ekspektasi orang" cukup jadi diri sendiri aja. May all the good things finding you at the right time, kuliah lancar, rezeki aman, hati tenang, dikelilingi orng" baik dan mimpi satu-satu tercapai.',
    'Sorry aku gabisa kasih apa" cmn bisa kasih sedikit effort ini. aku cmn bisa doain cipa dari jauh aja, Wishing you a year full of little miracles and pretty moments. Wish u best😊',
    'With warm wishes,',
    'The prince a.k.a kimoyy'
  ];

  function safeSetText(el, text) {
    if (!el) return;
    el.textContent = text;
  }

  function createParagraph(text, className = '') {
    const p = document.createElement('p');
    if (className) p.className = className;
    p.textContent = text;
    return p;
  }

  function fillLetter() {
    const typeLine = $('#typeLine');
    const typedBody = $('#typedBody');
    if (!typedBody) return;

    typedBody.innerHTML = '';
    letterParagraphs.slice(1).forEach((line, idx) => {
      const className = idx === letterParagraphs.length - 2 ? 'closing' : '';
      const p = createParagraph(line, className);
      typedBody.appendChild(p);
    });

    if (typeLine) {
      const title = letterParagraphs[0];
      let i = 0;
      const step = () => {
        typeLine.textContent = title.slice(0, i);
        i += 1;
        if (i <= title.length) {
          window.setTimeout(step, 28);
        }
      };
      step();
    }
  }

  function revealOnView() {
    const items = $$('.reveal');
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      }
    }, { threshold: 0.12 });

    items.forEach((el) => io.observe(el));
    const hero = $('.hero');
    if (hero) hero.classList.add('is-visible');
  }

  function setupScrollButtons() {
    const reader = $('#letterReader');
    if (!reader) return;

    const jump = (delta) => reader.scrollBy({ top: delta, behavior: 'smooth' });

    const bind = (id, fn) => {
      const btn = $(id);
      if (btn) btn.addEventListener('click', fn);
    };

    bind('#scrollUp', () => jump(-190));
    bind('#scrollDown', () => jump(190));
    bind('#scrollTop', () => reader.scrollTo({ top: 0, behavior: 'smooth' }));
    bind('#scrollBottom', () => reader.scrollTo({ top: reader.scrollHeight, behavior: 'smooth' }));
  }

  function setupCardTilt() {
    const cards = $$('.polaroid');
    const finePointer = window.matchMedia('(pointer:fine)').matches;
    if (!finePointer) return;

    cards.forEach((card) => {
      const base = getComputedStyle(card).transform;
      card.dataset.baseTransform = base && base !== 'none' ? base : '';
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) translateY(-2px) scale(1.01)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = card.dataset.baseTransform || '';
      });
    });
  }

  function setupCanvas() {
    const canvas = $('#particleCanvas');
    const ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
    if (!canvas || !ctx) return;

    let w = 0, h = 0, dpr = 1;
    const bubbles = [];
    const twinkles = [];
    const ripples = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = Math.floor(window.innerWidth * dpr);
      h = canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bubbles.length = 0;
      twinkles.length = 0;
      ripples.length = 0;

      const bubbleCount = Math.max(12, Math.min(24, Math.round(window.innerWidth / 88)));
      const twinkleCount = Math.max(18, Math.min(36, Math.round(window.innerWidth / 58)));

      for (let i = 0; i < bubbleCount; i++) {
        bubbles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: 1 + Math.random() * 4,
          vx: -0.08 + Math.random() * 0.16,
          vy: -0.14 - Math.random() * 0.28,
          a: 0.12 + Math.random() * 0.22
        });
      }

      for (let i = 0; i < twinkleCount; i++) {
        twinkles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          s: 0.6 + Math.random() * 1.8,
          p: Math.random() * Math.PI * 2
        });
      }

      for (let i = 0; i < 7; i++) {
        ripples.push({
          x: Math.random() * window.innerWidth,
          y: window.innerHeight * (0.25 + Math.random() * 0.7),
          r: 20 + Math.random() * 80,
          dr: 0.14 + Math.random() * 0.3,
          a: 0.04 + Math.random() * 0.08
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const grd = ctx.createLinearGradient(0, 0, 0, window.innerHeight);
      grd.addColorStop(0, 'rgba(255,255,255,0.10)');
      grd.addColorStop(0.56, 'rgba(120, 204, 147, 0.08)');
      grd.addColorStop(1, 'rgba(36, 89, 59, 0.10)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const y = (i + 1) * window.innerHeight / 9;
        ctx.beginPath();
        for (let x = -20; x <= window.innerWidth + 20; x += 22) {
          const wave = Math.sin((x * 0.012) + (performance.now() * 0.0008) + i) * (4 + i * 0.4);
          if (x === -20) ctx.moveTo(x, y + wave);
          else ctx.lineTo(x, y + wave);
        }
        ctx.stroke();
      }

      for (const b of bubbles) {
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < -10) b.y = window.innerHeight + 10;
        if (b.x < -10) b.x = window.innerWidth + 10;
        if (b.x > window.innerWidth + 10) b.x = -10;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${b.a})`;
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const t of twinkles) {
        t.p += 0.02;
        const s = t.s + Math.sin(t.p) * 0.35;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${0.22 + Math.sin(t.p * 2) * 0.08})`;
        ctx.arc(t.x, t.y, s, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const r of ripples) {
        r.r += r.dr;
        r.a *= 0.9986;
        if (r.r > Math.max(window.innerWidth, window.innerHeight) * 0.9) {
          r.x = Math.random() * window.innerWidth;
          r.y = window.innerHeight * (0.35 + Math.random() * 0.6);
          r.r = 20;
          r.a = 0.04 + Math.random() * 0.08;
        }
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255,255,255,${r.a})`;
        ctx.lineWidth = 1.2;
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize, { passive: true });
    resize();
    draw();
  }

  function spawnFloater(symbol = null, x = null, y = null, size = null) {
    const layer = $('#floatLayer');
    if (!layer) return;
    const el = document.createElement('span');
    el.className = 'floater';
    const symbols = ['🐸', '💚', '✨', '🪷', '🎮', '💌', '🎂'];
    el.textContent = symbol || symbols[(Math.random() * symbols.length) | 0];
    const left = x ?? Math.random() * window.innerWidth;
    const top = y ?? window.innerHeight + 30;
    const fontSize = size ?? (16 + Math.random() * 18);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.fontSize = `${fontSize}px`;
    el.style.animationDuration = `${7 + Math.random() * 5}s`;
    el.style.opacity = `${0.5 + Math.random() * 0.45}`;
    el.style.setProperty('--dx', `${-30 + Math.random() * 60}px`);
    el.style.transform = `rotate(${Math.random() * 60 - 30}deg)`;
    layer.appendChild(el);
    window.setTimeout(() => el.remove(), 13000);
  }

  function setupFloaters() {
    const initial = 12;
    for (let i = 0; i < initial; i++) {
      window.setTimeout(() => spawnFloater(), 160 * i);
    }
    state.floatTimer = window.setInterval(() => spawnFloater(), 900);
  }

  function setupCursorSparkles() {
    const sparkButton = $('#sparkButton');
    const floaters = $('#floatLayer');
    if (!sparkButton || !floaters) return;

    const burst = (x, y, n = 12) => {
      const symbols = ['✨', '💚', '🐸', '🪷', '💌'];
      for (let i = 0; i < n; i++) {
        window.setTimeout(() => {
          spawnFloater(symbols[(Math.random() * symbols.length) | 0], x + (Math.random() * 160 - 80), y + (Math.random() * 60 - 30), 14 + Math.random() * 16);
        }, i * 36);
      }
    };

    const clickBurst = (ev) => {
      const x = ev.clientX ?? (window.innerWidth - 80);
      const y = ev.clientY ?? (window.innerHeight - 90);
      burst(x, y, 10);
    };

    document.addEventListener('pointerdown', clickBurst, { passive: true });

    sparkButton.addEventListener('click', (ev) => {
      ev.stopPropagation();
      burst(window.innerWidth - 90, window.innerHeight - 100, 14);
    });

    $$('.mini-card').forEach((card) => {
      card.addEventListener('click', () => {
        const float = card.getAttribute('data-float') || '✨';
        burst(window.innerWidth * (0.35 + Math.random() * 0.3), window.innerHeight * (0.45 + Math.random() * 0.2), 8);
        spawnFloater(float, window.innerWidth * 0.5, window.innerHeight * 0.55, 26);
      });
    });
  }

  function setupOpenAndMusic() {
    const intro = $('#intro');
    const openBtn = $('#openBtn');
    const musicOpenBtn = $('#musicOpenBtn');
    const audioUnlockBtn = $('#audioUnlockBtn');
    const audioPrompt = $('#audioPrompt');
    const audio = $('#bgMusic');
    const musicBtn = $('#musicBtn');

    if (!audio) return;

    const setMusicUI = (playing) => {
      if (musicBtn) {
        musicBtn.classList.toggle('is-paused', !playing);
        const icon = musicBtn.querySelector('.music-icon');
        const label = musicBtn.querySelector('.music-label');
        if (icon) icon.textContent = playing ? '⏸' : '▶';
        if (label) label.textContent = playing ? 'musik on' : 'putar lagu';
        musicBtn.setAttribute('aria-pressed', String(playing));
      }
    };

    const playMusic = async () => {
      try {
        await audio.play();
        state.musicUnlocked = true;
        if (audioPrompt) audioPrompt.classList.add('hidden');
        setMusicUI(true);
        return true;
      } catch (err) {
        if (audioPrompt) audioPrompt.classList.remove('hidden');
        setMusicUI(false);
        return false;
      }
    };

    const pauseMusic = () => {
      audio.pause();
      setMusicUI(false);
    };

    const openPage = async () => {
      if (state.opened) return;
      state.opened = true;
      if (intro) intro.classList.add('hidden');
      document.body.classList.add('opened');
      window.setTimeout(() => {
        if (intro && intro.parentNode) intro.remove();
      }, 550);

      await playMusic();
      safeSetText($('.eyebrow'), $('.eyebrow')?.textContent || '');
    };

    if (openBtn) openBtn.addEventListener('click', openPage);
    if (musicOpenBtn) musicOpenBtn.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      await playMusic();
    });
    if (audioUnlockBtn) audioUnlockBtn.addEventListener('click', playMusic);

    if (musicBtn) {
      musicBtn.addEventListener('click', async () => {
        if (audio.paused) await playMusic();
        else pauseMusic();
      });
    }

    audio.loop = true;
    audio.preload = 'auto';

    window.addEventListener('load', () => {
      window.setTimeout(() => {
        if (!state.opened) {
          // Try politely; if the browser blocks it, the prompt stays.
          playMusic();
        }
      }, 350);
    });

    const unlockOnce = () => {
      if (!state.musicUnlocked) playMusic();
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, unlockOnce, { passive: true, once: true });
    });

    audio.addEventListener('ended', () => {
      // Loop already set; this is an extra safeguard for quirky browsers.
      audio.currentTime = 0;
      audio.play().catch(() => {});
    });
  }

  function boot() {
    fillLetter();
    revealOnView();
    setupScrollButtons();
    setupCardTilt();
    setupCanvas();
    setupFloaters();
    setupCursorSparkles();
    setupOpenAndMusic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
