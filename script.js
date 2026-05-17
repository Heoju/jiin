/* =========================================================
   HEO JIIN — folio interactions
   ========================================================= */
(() => {
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Clock (Singapore time, UTC+8) ---------- */
  const clocks = $$('[data-clock]');
  const fmt = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const now = new Date();
    const sgt = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60 * 1000);
    const t = `${fmt(sgt.getHours())}:${fmt(sgt.getMinutes())}:${fmt(sgt.getSeconds())} SGT`;
    clocks.forEach(el => el.textContent = t);
  };
  tick(); setInterval(tick, 1000);

  /* ---------- Custom cursor ---------- */
  const cursor = $('.cursor');
  const cursorLabel = $('[data-cursor-label]');
  let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  let tx = cx, ty = cy;

  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
    }, { passive: true });

    const loop = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (cursor) cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const setHover = (label) => {
      if (!cursor) return;
      cursor.classList.add('is-hover');
      if (label && cursorLabel) cursorLabel.textContent = label;
    };
    const clearHover = () => {
      if (!cursor) return;
      cursor.classList.remove('is-hover');
      if (cursorLabel) cursorLabel.textContent = '';
    };

    $$('a, button, [data-hover]').forEach(el => {
      const label = el.getAttribute('data-hover') ||
        (el.closest('.work') ? 'view' :
         el.tagName === 'A' ? 'open' : '');
      el.addEventListener('mouseenter', () => setHover(label));
      el.addEventListener('mouseleave', clearHover);
    });

    document.addEventListener('mouseleave', () => { if (cursor) cursor.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { if (cursor) cursor.style.opacity = 1; });
  }

  /* ---------- Floating work preview ---------- */
  const works = $('[data-works]');
  const preview = $('[data-preview]');
  const previewImg = $('[data-preview-img]');

  if (works && preview && previewImg && matchMedia('(hover: hover)').matches) {
    let pxTarget = 0, pyTarget = 0;
    let px = 0, py = 0;
    let visible = false;

    const items = $$('.work', works);

    items.forEach(item => {
      const src = item.dataset.img;
      item.addEventListener('mouseenter', () => {
        if (src && previewImg.getAttribute('src') !== src) {
          previewImg.setAttribute('src', src);
        }
        preview.classList.add('is-on');
        visible = true;
      });
      item.addEventListener('mouseleave', () => {
        preview.classList.remove('is-on');
        visible = false;
      });
    });

    works.addEventListener('mousemove', (e) => {
      pxTarget = e.clientX;
      pyTarget = e.clientY;
    }, { passive: true });

    const previewLoop = () => {
      px += (pxTarget - px) * 0.14;
      py += (pyTarget - py) * 0.14;
      if (visible) {
        preview.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) scale(1)`;
      }
      requestAnimationFrame(previewLoop);
    };
    requestAnimationFrame(previewLoop);
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const reveal = $$('.section-head, .work, .case__head, .case__cover, .case__body, .about__lead, .about__sheet, .about__skills, .about__index, .rec-list, .rec-list li, .contact__big, .contact__links li, .contact__note');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    reveal.forEach(el => io.observe(el));
  } else {
    reveal.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Smooth anchor with offset for fixed bar ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const tgt = document.getElementById(id);
    if (!tgt) return;
    e.preventDefault();
    const top = tgt.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top, behavior: 'smooth' });
    history.replaceState(null, '', `#${id}`);
  });

  /* ---------- Subtle parallax on hero numbers ---------- */
  const bignums = $$('.hero__bignum');
  if (bignums.length) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      bignums.forEach((b, i) => {
        b.style.transform = `translateY(${y * (i % 2 === 0 ? -0.04 : -0.07)}px)`;
      });
    }, { passive: true });
  }
})();
