// Saher Iqbal · portfolio
document.documentElement.classList.add('js');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Header border and reading progress bar
const head = document.querySelector('.site-head');
const bar = document.querySelector('.progress');
const onScroll = () => {
  head.classList.toggle('scrolled', window.scrollY > 8);
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Items that sit side by side come in one after another
document.querySelectorAll('.hero-text, .more-grid, .skill-grid').forEach((group) => {
  [...group.children].forEach((el, i) => el.style.setProperty('--d', `${i * 0.09}s`));
});

// Fade sections in as they come into view
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add('in'));
}

// Project screenshots tilt a little toward the mouse
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.project-media').forEach((media) => {
    media.addEventListener('pointermove', (e) => {
      const r = media.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      media.style.transform = `perspective(1200px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
    });
    media.addEventListener('pointerleave', () => { media.style.transform = ''; });
  });
}

// Cards glow where the mouse is
if (finePointer) {
  document.querySelectorAll('.skill, .mcard').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

// Screenshot switcher (TeamCRM Portals)
document.querySelectorAll('.thumbs').forEach((group) => {
  const main = group.parentElement.querySelector('.gallery-main');
  group.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-src]');
    if (!btn || btn.classList.contains('on')) return;
    group.querySelectorAll('button').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('on');
    btn.setAttribute('aria-pressed', 'true');
    main.style.opacity = '0';
    const next = new Image();
    next.onload = () => { main.src = btn.dataset.src; main.alt = btn.dataset.alt; main.style.opacity = '1'; };
    next.src = btn.dataset.src;
  });
});

document.getElementById('year').textContent = new Date().getFullYear();
