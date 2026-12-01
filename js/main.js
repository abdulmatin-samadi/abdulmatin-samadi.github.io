/* =========================================================
   Abdulmatin Samadi — Portfolio interactions
   Vanilla JS, no dependencies.
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const root = document.documentElement;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } },
  };

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }

  /* ---------- Theme (dark / light) ---------- */
  function initTheme() {
    const btn = $('#themeToggle');
    if (!btn) return;
    const metaTheme = $('meta[name="theme-color"]');

    const apply = (theme) => {
      root.setAttribute('data-theme', theme);
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0B1020' : '#F5F7FC');
      document.dispatchEvent(new CustomEvent('themechange'));
    };

    apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      storage.set('theme', next);

      // Circular reveal from the toggle button (where supported)
      if (!document.startViewTransition || reduceMotion) { apply(next); return; }
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(() => apply(next));
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    });
  }

  /* ---------- Navigation: active link + sliding indicator ---------- */
  function initNav() {
    const links = $$('.nav-link');
    const indicator = $('.nav-indicator');
    if (!links.length) return;

    const moveIndicator = (link) => {
      if (!indicator) return;
      if (!link || !link.offsetWidth) { indicator.style.opacity = '0'; return; }
      indicator.style.opacity = '1';
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    };

    const setActive = (id) => {
      let active = null;
      links.forEach((link) => {
        const on = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('active', on);
        if (on) { link.setAttribute('aria-current', 'true'); active = link; }
        else link.removeAttribute('aria-current');
      });
      moveIndicator(active);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });

    $$('main section[id]').forEach((section) => observer.observe(section));
    window.addEventListener('resize', () => moveIndicator($('.nav-link.active')), { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const burger = $('#burger');
    const menu = $('#mobileMenu');
    if (!burger || !menu) return;

    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      menu.toggleAttribute('inert', !open);
      document.body.classList.toggle('menu-open', open);
    };

    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  /* ---------- Typing effect ---------- */
  function initTyping() {
    const el = $('#typed');
    if (!el) return;
    const roles = ['Python Backend Developer', 'Full Stack Developer', 'Django Developer', 'AI Enthusiast', 'REST API Builder'];

    if (reduceMotion) {
      let i = 0;
      setInterval(() => { i = (i + 1) % roles.length; el.textContent = roles[i]; }, 3000);
      return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;

    const tick = () => {
      const word = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      el.textContent = word.slice(0, charIndex);

      let delay = deleting ? 38 : 80;
      if (!deleting && charIndex === word.length) { delay = 1900; deleting = true; }
      else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 380; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2200); // first role is already shown in the HTML
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Counters, skill bars, rings ---------- */
  function animateNumber(el, to, duration = 1600) {
    if (reduceMotion) { el.textContent = to; return; }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function initCounters() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateNumber(entry.target, Number(entry.target.dataset.count));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach((el) => { el.textContent = '0'; observer.observe(el); });
  }

  function initSkills() {
    const CIRCUMFERENCE = 2 * Math.PI * 52;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const level = Number(el.dataset.level);
        const fill = $('.bar-fill', el);
        const ring = $('.ring-fill', el);
        const num = $('.pct-num', el);
        if (fill) fill.style.width = `${level}%`;
        if (ring) ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - level / 100));
        if (num) animateNumber(num, level);
        observer.unobserve(el);
      });
    }, { threshold: 0.35 });
    $$('[data-level]').forEach((el) => observer.observe(el));
  }

  /* ---------- Particle network background ---------- */
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const LINK_DIST = 130;
    const MOUSE_DIST = 170;
    let w = 0, h = 0, particles = [], rafId = 0;
    let rgb = '148, 163, 184';
    const mouse = { x: -9999, y: -9999 };

    const readColor = () => {
      rgb = getComputedStyle(root).getPropertyValue('--particle').trim() || rgb;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(80, Math.floor((w * h) / (w < 640 ? 26000 : 17000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.5 + 0.5,
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; else if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; else if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, 0.55)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK_DIST) {
            ctx.strokeStyle = `rgba(${rgb}, ${(1 - d / LINK_DIST) * 0.18})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }

        const mx = p.x - mouse.x, my = p.y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < MOUSE_DIST) {
          ctx.strokeStyle = `rgba(59, 130, 246, ${(1 - md / MOUSE_DIST) * 0.45})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      readColor();
      resize();
      frame();
    };
    if (document.readyState === 'complete') setTimeout(start, 200);
    else window.addEventListener('load', () => setTimeout(start, 200), { once: true });

    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200); }, { passive: true });
    document.addEventListener('themechange', readColor);
    document.addEventListener('visibilitychange', () => {
      if (!started) return;
      cancelAnimationFrame(rafId);
      if (!document.hidden) rafId = requestAnimationFrame(frame);
    });
    if (finePointer) {
      window.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
      document.addEventListener('pointerleave', () => { mouse.x = -9999; mouse.y = -9999; });
    }
  }

  /* ---------- Cursor glow + card spotlight ---------- */
  function initPointerEffects() {
    if (!finePointer) return;
    const glow = $('.cursor-glow');
    let tx = 0, ty = 0, gx = 0, gy = 0, running = false;

    const follow = () => {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = `translate(${gx - 300}px, ${gy - 300}px)`;
      if (Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3) requestAnimationFrame(follow);
      else running = false;
    };

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      if (glow && !reduceMotion) {
        glow.style.opacity = '1';
        if (!running) { running = true; requestAnimationFrame(follow); }
      }
      const card = e.target.closest ? e.target.closest('.spotlight') : null;
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => { if (glow) glow.style.opacity = '0'; });
  }

  /* ---------- Hero parallax ---------- */
  function initHeroParallax() {
    const hero = $('.hero');
    const scene = $('#heroVisual');
    if (!hero || !scene || !finePointer || reduceMotion) return;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      scene.style.setProperty('--px', x.toFixed(3));
      scene.style.setProperty('--py', y.toFixed(3));
    });
    hero.addEventListener('pointerleave', () => {
      scene.style.setProperty('--px', '0');
      scene.style.setProperty('--py', '0');
    });
  }

  /* ---------- Swap an <img> source with a short fade ---------- */
  function swapImage(img, src, alt) {
    if (img.getAttribute('src') === src) { img.alt = alt; return; }
    img.classList.add('swap');
    const next = new Image();
    next.src = src;
    const done = () => {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.src = src;
      img.alt = alt;
      requestAnimationFrame(() => img.classList.remove('swap'));
    };
    (next.decode ? next.decode() : Promise.resolve()).then(done, done);
  }

  /* ---------- Project galleries + full-screen viewer ---------- */
  function initGalleries() {
    const dialog = $('#lightbox');
    const viewer = dialog && typeof dialog.showModal === 'function' ? createViewer(dialog) : null;

    $$('.gallery').forEach((gallery) => {
      const main = $('.gallery-main', gallery);
      const mainImg = $('img', main);
      const count = $('.gallery-count', gallery);
      const thumbs = $$('.thumb', gallery);
      const items = thumbs.map((t) => ({ src: t.dataset.full, caption: t.dataset.caption }));
      let current = 0;

      const show = (i) => {
        current = i;
        thumbs.forEach((t, k) => {
          t.classList.toggle('active', k === i);
          t.setAttribute('aria-pressed', String(k === i));
        });
        swapImage(mainImg, items[i].src, items[i].caption);
        if (count) count.textContent = `${i + 1} / ${items.length}`;
      };

      thumbs.forEach((t, i) => t.addEventListener('click', () => show(i)));
      main.addEventListener('click', () => {
        if (viewer) viewer.open(gallery.dataset.gallery, items, current, show);
        else window.open(items[current].src, '_blank', 'noopener');
      });
    });
  }

  function createViewer(dialog) {
    const img = $('.lb-img', dialog);
    const caption = $('.lb-caption', dialog);
    const title = $('.lb-title', dialog);
    const counter = $('.lb-counter', dialog);
    const dots = $('.lb-dots', dialog);
    let items = [];
    let index = 0;
    let onChange = null;

    const render = () => {
      const item = items[index];
      swapImage(img, item.src, item.caption);
      caption.textContent = item.caption;
      counter.textContent = `${index + 1} / ${items.length}`;
      $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === index));
      // preload the neighbours so arrows feel instant
      [index + 1, index - 1].forEach((k) => { const n = items[(k + items.length) % items.length]; if (n) new Image().src = n.src; });
      if (onChange) onChange(index);
    };
    const go = (step) => { index = (index + step + items.length) % items.length; render(); };

    $('.lb-prev', dialog).addEventListener('click', () => go(-1));
    $('.lb-next', dialog).addEventListener('click', () => go(1));
    $('.lb-close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });
    // click on the dark area (not the image or buttons) closes
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.classList.contains('lb-stage')) dialog.close();
    });
    dialog.addEventListener('close', () => document.body.classList.remove('lb-open'));

    // swipe on touch screens
    let startX = null;
    dialog.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      startX = null;
    }, { passive: true });

    return {
      open(name, list, start, change) {
        items = list;
        index = start;
        onChange = change;
        title.textContent = name;
        dots.innerHTML = items.map(() => '<i></i>').join('');
        img.src = items[index].src;
        render();
        document.body.classList.add('lb-open');
        dialog.showModal();
        $('.lb-next', dialog).focus();
      },
    };
  }

  /* ---------- Project filters ---------- */
  function initFilters() {
    const buttons = $$('.filter');
    const cards = $$('.project');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        cards.forEach((card) => {
          const show = filter === 'all' || card.dataset.cat.split(' ').includes(filter);
          card.classList.remove('pop');
          card.hidden = !show;
          if (show) {
            card.classList.add('in');
            void card.offsetWidth; // restart animation
            card.classList.add('pop');
          }
        });
      });
    });
  }

  /* ---------- Scroll-driven UI ---------- */
  function initScroll() {
    const bar = $('.scroll-progress');
    const nav = $('#nav');
    const toTop = $('#toTop');
    const timeline = $('.timeline');
    const tlProgress = $('.tl-progress');
    const tlItems = $$('.tl-item');
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      if (nav) nav.classList.toggle('scrolled', y > 20);
      if (toTop) toTop.classList.toggle('show', y > innerHeight * 0.9);

      if (timeline && tlProgress) {
        const line = innerHeight * 0.6;
        const r = timeline.getBoundingClientRect();
        const p = Math.min(Math.max((line - r.top) / r.height, 0), 1);
        tlProgress.style.transform = `scaleY(${p})`;
        tlItems.forEach((item) => {
          const dot = $('.tl-dot', item);
          if (dot) item.classList.toggle('active', dot.getBoundingClientRect().top < line);
        });
      }
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  }

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    const note = $('.form-note', form);
    const to = form.dataset.email;

    const validate = (field) => {
      const valid = field.checkValidity() && field.value.trim() !== '';
      field.closest('.field').classList.toggle('invalid', !valid);
      if (valid) field.removeAttribute('aria-invalid');
      else field.setAttribute('aria-invalid', 'true');
      return valid;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const required = $$('[required]', form);
      const ok = required.map(validate).every(Boolean);
      if (!ok) {
        note.textContent = 'Please fill in the highlighted fields.';
        note.className = 'form-note error';
        const firstInvalid = $('[aria-invalid="true"]', form);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get('name')).trim();
      const email = String(data.get('email')).trim();
      const subject = String(data.get('subject') || '').trim() || `Portfolio inquiry from ${name}`;
      const body = `${String(data.get('message')).trim()}\n\n— ${name} (${email})`;

      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = 'Thanks! Your email app is opening with the message ready to send.';
      note.className = 'form-note success';
      toast('✨ Message ready — opening your email app');
      form.reset();
    });

    form.addEventListener('input', (e) => {
      const field = e.target;
      if (field.hasAttribute('required') && field.closest('.field').classList.contains('invalid')) validate(field);
    });
  }

  /* ---------- Small helpers: copy email ---------- */
  function initMisc() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          btn.classList.add('copied');
          toast('📋 Email copied to clipboard');
          setTimeout(() => btn.classList.remove('copied'), 1800);
        } catch {
          toast('Could not copy — please copy it manually');
        }
      });
    });
  }

  /* ---------- Boot ---------- */
  initTheme();
  initNav();
  initMobileMenu();
  initTyping();
  initReveal();
  initCounters();
  initSkills();
  initParticles();
  initPointerEffects();
  initHeroParallax();
  initGalleries();
  initFilters();
  initScroll();
  initContactForm();
  initMisc();
})();
