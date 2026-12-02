/* Abdulmatin Samadi · portfolio scripts (no dependencies) */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const root = document.documentElement;

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } },
  };

  /* Toast */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  /* Theme */
  function initTheme() {
    const btn = $('#themeToggle');
    if (!btn) return;
    const metaTheme = $('meta[name="theme-color"]');
    const apply = (theme) => {
      root.setAttribute('data-theme', theme);
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0F172A' : '#FFFFFF');
    };
    apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      storage.set('theme', next);
      apply(next);
    });
  }

  /* Header: background once the page is scrolled, active nav link */
  function initHeader() {
    const header = $('#nav');
    const update = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', update, { passive: true });
    update();

    const links = $$('.nav-link');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const on = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', on);
          if (on) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((section) => observer.observe(section));
  }

  /* Reveal sections as they scroll into view */
  function initReveal() {
    const items = $$('.reveal');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => observer.observe(el));
  }

  /* Mobile menu */
  function initMobileMenu() {
    const burger = $('#burger');
    const menu = $('#mobileMenu');
    const header = $('#nav');
    if (!burger || !menu) return;
    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      menu.toggleAttribute('inert', !open);
      if (header) header.classList.toggle('menu-open', open);
    };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  /* Swap an image with a short fade */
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

  /* Project galleries */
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
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.classList.contains('lb-stage')) dialog.close();
    });
    dialog.addEventListener('close', () => document.body.classList.remove('lb-open'));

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

  /* Contact form: opens the visitor's email app with the message filled in */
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
      const ok = $$('[required]', form).map(validate).every(Boolean);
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
      const subject = `Message from ${name} (portfolio)`;
      const body = `${String(data.get('message')).trim()}\n\n${name}\n${email}`;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = 'Your email app should open now with the message ready to send.';
      note.className = 'form-note success';
      form.reset();
    });

    form.addEventListener('input', (e) => {
      const field = e.target;
      if (field.hasAttribute('required') && field.closest('.field').classList.contains('invalid')) validate(field);
    });
  }

  /* Copy email */
  function initCopy() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          btn.classList.add('copied');
          toast('Email copied');
          setTimeout(() => btn.classList.remove('copied'), 1800);
        } catch {
          toast('Could not copy. Please copy it manually.');
        }
      });
    });
  }

  initTheme();
  initHeader();
  initReveal();
  initMobileMenu();
  initGalleries();
  initContactForm();
  initCopy();
})();
