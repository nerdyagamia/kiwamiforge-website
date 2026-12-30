(() => {
  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Theme switcher
  const themeButtons = document.querySelectorAll('.theme-btn');
  const themePreviewImg = document.getElementById('themePreviewImg');

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      themeButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      if (themePreviewImg) {
        themePreviewImg.src = btn.dataset.img;
        themePreviewImg.alt = `KiwamiForge ${btn.dataset.label} preview`;
      }
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  document.querySelectorAll('.zoomable').forEach((img) => {
    img.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // Interactive before/after compare sliders
  document.querySelectorAll('.compare-wrap').forEach((wrap) => {
    const range = wrap.querySelector('.compare-range');
    if (!range) return;
    const setPos = (val) => {
      const clamped = Math.min(100, Math.max(0, Number(val)));
      wrap.style.setProperty('--pos', `${clamped}%`);
      range.value = String(clamped);
    };
    range.addEventListener('input', (e) => setPos(e.target.value));
  });

  // Team toggle
  const teamToggle = document.getElementById('teamToggle');
  const teamList = document.getElementById('teamList');
  if (teamToggle && teamList) {
    teamToggle.addEventListener('click', () => {
      const willShow = teamList.hasAttribute('hidden');
      if (willShow) {
        teamList.removeAttribute('hidden');
        teamToggle.setAttribute('aria-expanded', 'true');
        teamToggle.textContent = 'Hide Team Members';
      } else {
        teamList.setAttribute('hidden', '');
        teamToggle.setAttribute('aria-expanded', 'false');
        teamToggle.textContent = 'Show Team Members';
      }
    });
  }

  // Ambient anime petals & forge embers background animation
  const canvas = document.getElementById('animeParticles');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3.5 + Math.random() * 4.5,
      vx: 0.35 + Math.random() * 0.5,
      vy: 0.45 + Math.random() * 0.65,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      alpha: 0.32 + Math.random() * 0.38,
    }));

    const embers = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.3 + Math.random() * 0.65,
      alpha: 0.25 + Math.random() * 0.5,
      color: Math.random() > 0.4 ? '230, 57, 70' : '244, 162, 97',
    }));

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (const e of embers) {
        e.x += e.vx;
        e.y -= e.vy;
        if (e.y < -10) {
          e.y = height + 10;
          e.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${e.color}, ${e.alpha})`;
        ctx.fill();
      }

      for (const p of petals) {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y > height + 16 || p.x > width + 16) {
          p.y = -16;
          p.x = Math.random() * width * 0.9;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(255, 165, 195, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
