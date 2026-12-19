// Saher Iqbal · portfolio
document.documentElement.classList.add('js');

// Header border once the page scrolls
const head = document.querySelector('.site-head');
const onScroll = () => head.classList.toggle('scrolled', window.scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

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
