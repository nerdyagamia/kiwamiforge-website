(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // Scroll progress bar & nav scroll-spy
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = document.querySelectorAll('main section[id]');
  const spyLinks = document.querySelectorAll('.nav-links a[href^="#"]:not(.btn)');

  const updateScroll = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }

    let current = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) current = sec.id;
    });

    spyLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Scroll reveal animations
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  // Interactive forge ember canvas in hero
  const canvas = document.getElementById('emberCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999 };
    const emberCount = 34;

    const resize = () => {
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    hero.addEventListener('pointerleave', () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    const embers = Array.from({ length: emberCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.25 + Math.random() * 0.5,
      hue: Math.random() > 0.4 ? '230, 57, 70' : '244, 162, 97',
    }));

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of embers) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 110) {
          const push = (110 - dist) / 110;
          p.x += (dx / dist) * push * 1.4;
          p.y += (dy / dist) * push * 1.4;
        }
        p.x += p.vx;
        p.y -= p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // 3D tilt hover effect on cards
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 6;
        const ry = (x - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Feature category filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const featureCards = document.querySelectorAll('#featuresGrid .card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      featureCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
        if (match) card.classList.add('visible');
      });
    });
  });

  // 2D <-> 3D PCB compare slider
  const compareWrap = document.getElementById('compareWrap');
  const compareRange = document.getElementById('compareRange');
  if (compareWrap && compareRange) {
    const setPos = (val) => {
      const clamped = Math.min(100, Math.max(0, Number(val)));
      compareWrap.style.setProperty('--pos', `${clamped}%`);
      compareRange.value = String(clamped);
    };
    compareRange.addEventListener('input', (e) => setPos(e.target.value));
  }

  // Live theme switcher (preview + site accent tint)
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

      if (btn.dataset.accent) {
        document.documentElement.style.setProperty('--accent', btn.dataset.accent);
      }
      if (btn.dataset.accentHover) {
        document.documentElement.style.setProperty('--accent-hover', btn.dataset.accentHover);
      }

      if (themePreviewImg) {
        themePreviewImg.classList.add('fading');
        setTimeout(() => {
          themePreviewImg.src = btn.dataset.img;
          themePreviewImg.alt = `KiwamiForge ${btn.dataset.label} preview`;
          themePreviewImg.dataset.caption = `KiwamiForge — ${btn.dataset.label}`;
          themePreviewImg.classList.remove('fading');
        }, 160);
      }
    });
  });

  // Lightbox gallery with next/prev + keyboard navigation
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const gallery = Array.from(document.querySelectorAll('.zoomable'));
  let currentIndex = 0;

  const showImage = (idx) => {
    if (!lightbox || !lightboxImg || gallery.length === 0) return;
    currentIndex = (idx + gallery.length) % gallery.length;
    const item = gallery[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || item.alt;
    if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${gallery.length}`;
  };

  const openLightbox = (idx) => {
    if (!lightbox) return;
    showImage(idx);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  gallery.forEach((img, idx) => {
    img.addEventListener('click', () => openLightbox(idx));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showImage(currentIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showImage(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
    if (e.key === 'ArrowRight') showImage(currentIndex + 1);
  });
})();
