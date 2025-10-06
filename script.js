// UI interactions, improved looping carousel, hamburger nav, reveal on scroll, modal and year
document.addEventListener('DOMContentLoaded', function () {
  // Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Modal (booking)
  const modal = document.getElementById('modal');
  const bookBtn = document.getElementById('bookBtn');
  const closeModal = document.getElementById('closeModal');

  bookBtn && bookBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    modal.focus && modal.focus();
  });
  closeModal && closeModal.addEventListener('click', () => modal.classList.add('hidden'));
  modal && modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  // Mobile nav hamburger
  const navToggle = document.getElementById('navToggle');
  const root = document.documentElement;
  const mainNav = document.getElementById('mainNav');

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      document.body.classList.toggle('nav-open');
      // set focus into nav for keyboard users
      if (!expanded) mainNav.querySelector('a')?.focus();
    });
  }

  // Close nav when clicking a link
  mainNav?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      navToggle && navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Reveal on scroll (IntersectionObserver)
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          // optional: unobserve after reveal for performance
          obs.unobserve(e.target);
        }
      });
    }, {threshold: 0.12});
    revealEls.forEach(el => obs.observe(el));
  } else {
    // fallback
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Carousel (looping) ---------- */
  const track = document.querySelector('.carousel-track');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');

  if (track) {
    const items = Array.from(track.querySelectorAll('.carousel-item'));
    let idx = 0;

    // Calculate visible count based on current width
    const visibleCount = () => {
      if (window.innerWidth < 640) return 1;
      if (window.innerWidth < 980) return 2;
      return 3;
    };

    // Compute slide width (including gap)
    function getItemWidth() {
      if (!items[0]) return 0;
      const style = window.getComputedStyle(items[0]);
      const marginRight = parseFloat(style.marginRight || 0) || 12;
      return items[0].getBoundingClientRect().width + marginRight;
    }

    // Clamp helper
    function maxIndex() {
      return Math.max(0, items.length - visibleCount());
    }

    function slideTo(i, animate = true) {
      const width = getItemWidth();
      const maxIdx = maxIndex();
      // wrap (loop)
      if (i > maxIdx) i = 0;
      if (i < 0) i = maxIdx;
      idx = i;
      if (!animate) track.style.transition = 'none';
      else track.style.transition = '';
      const x = -(width * idx);
      track.style.transform = `translateX(${x}px)`;
      // restore transition after forcing no-animate
      if (!animate) requestAnimationFrame(()=> {
        track.style.transition = '';
      });
    }

    // Prev / Next handlers (looping)
    prevBtn && prevBtn.addEventListener('click', () => slideTo(idx - 1));
    nextBtn && nextBtn.addEventListener('click', () => slideTo(idx + 1));

    // Make keyboard accessible
    prevBtn && prevBtn.addEventListener('keyup', (e) => { if (e.key === 'Enter') slideTo(idx -1); });
    nextBtn && nextBtn.addEventListener('keyup', (e) => { if (e.key === 'Enter') slideTo(idx +1); });

    // Resize handling: try to keep same item index visible
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(()=> {
        // clamp index if reduced
        const m = maxIndex();
        if (idx > m) idx = m;
        slideTo(idx, false);
      }, 120);
    });

    // Touch / swipe support
    let startX = 0, currentX = 0, isDown = false;
    track.addEventListener('pointerdown', (e) => {
      isDown = true;
      startX = e.clientX;
      track.style.cursor = 'grabbing';
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      currentX = e.clientX;
    });
    window.addEventListener('pointerup', () => {
      if (!isDown) return;
      isDown = false;
      track.style.cursor = '';
      const dx = currentX - startX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) slideTo(idx + 1);
        else slideTo(idx - 1);
      }
      startX = currentX = 0;
    });

    // initial layout
    slideTo(0, false);
  }

  // Smooth scroll for anchor links (only for internal links)
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const href = this.getAttribute('href');
      if (href === '#' || href === '') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });

  // Accessibility: trap focus into modal when opened (basic)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // close modal & nav on Esc
      if (!modal.classList.contains('hidden')) modal.classList.add('hidden');
      if (document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        navToggle && navToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });

});

