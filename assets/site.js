(() => {
  const header = document.querySelector('.header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menu = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav-links');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  import('./smoke.js').catch(() => {});

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.dataset.words.split('|').map((word) => word.trim()).filter(Boolean);
    if (reduced || words.length < 2) return;
    let index = 0;
    setInterval(() => {
      el.classList.add('swap');
      setTimeout(() => {
        index = (index + 1) % words.length;
        el.textContent = words[index];
        el.classList.remove('swap');
      }, 260);
    }, 3400);
  });

  const dock = document.querySelector('[data-buy-dock]');
  if (dock) {
    const target = document.querySelector('#buy');
    const toggle = () => {
      const pastHero = window.scrollY > 520;
      const rect = target?.getBoundingClientRect();
      const formVisible = rect && rect.top < window.innerHeight - 120 && rect.bottom > 120;
      dock.classList.toggle('visible', pastHero && !formVisible);
    };
    toggle();
    window.addEventListener('scroll', toggle, { passive: true });
    dock.querySelector('[data-buy-jump]')?.addEventListener('click', () => {
      target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        const old = button.textContent;
        button.textContent = 'Copied';
        setTimeout(() => { button.textContent = old; }, 1400);
      } catch (_) {}
    });
  });
})();
