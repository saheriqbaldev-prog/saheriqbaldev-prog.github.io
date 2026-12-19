// Saher Iqbal · portfolio
document.documentElement.classList.add('js');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Smooth scrolling (Lenis). Off for people who ask for less motion.
const lenis = !reduceMotion && window.Lenis ? new window.Lenis({ autoRaf: true, lerp: 0.09 }) : null;

// In-page links glide to their section, update the address bar and move focus there
if (lenis) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const id = a && a.getAttribute('href');
    const target = id && id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target);
    history.pushState(null, '', id);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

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

// Headline: find where the browser breaks the lines, then wrap each line so it can slide up
function splitLines(el) {
  const items = [];
  [...el.childNodes].forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) { items.push({ node }); return; }
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { items.push({ space: true }); return; }
      const span = document.createElement('span');
      span.textContent = part;
      items.push({ node: span });
    });
  });
  el.textContent = '';
  items.forEach((it) => el.append(it.space ? ' ' : it.node));
  const lines = [];
  let top = null;
  let space = false;
  items.forEach((it) => {
    if (it.space) { space = true; return; }
    const t = it.node.getBoundingClientRect().top;
    if (top === null || Math.abs(t - top) > 8) { lines.push([]); top = t; space = false; }
    const line = lines[lines.length - 1];
    if (space && line.length) line.push(' ');
    line.push(it.node);
    space = false;
  });
  el.textContent = '';
  lines.forEach((parts, i) => {
    const line = document.createElement('span');
    const inner = document.createElement('span');
    line.className = 'line';
    inner.className = 'line-in';
    inner.style.setProperty('--i', i);
    inner.append(...parts);
    line.append(inner);
    el.append(line);
    if (i < lines.length - 1) el.append(' ');
  });
  el.classList.add('lines');
  return lines.length;
}
function playLines(el, count) {
  el.classList.add('lines-play');
  // Afterwards the lines go back to normal text, so the headline rewraps on resize
  setTimeout(() => el.classList.add('lines-done'), (count - 1) * 110 + 1100);
}

const headline = document.querySelector('.headline');
const canSplit = headline && !reduceMotion;
const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(2500)]);

if (root.classList.contains('intro-on')) {
  // Intro: hold the page still, let the bar fill, then lift the curtain and bring the hero in
  root.style.overflow = 'hidden';
  if (lenis) lenis.stop();
  Promise.all([wait(1500), fontsReady]).then(() => {
    const count = canSplit ? splitLines(headline) : 0;
    root.classList.add('intro-out');
    // The curtain lifts from the bottom: the lower hero items start now, the headline once it is uncovered
    setTimeout(() => root.classList.remove('intro-hold'), 60);
    if (count) setTimeout(() => playLines(headline, count), 400);
    setTimeout(() => {
      root.classList.remove('intro-on', 'intro-out');
      root.style.overflow = '';
      if (lenis) lenis.start();
      const intro = document.querySelector('.intro');
      if (intro) intro.remove();
    }, 1000);
  });
} else if (canSplit) {
  fontsReady.then(() => playLines(headline, splitLines(headline)));
}

document.getElementById('year').textContent = new Date().getFullYear();
