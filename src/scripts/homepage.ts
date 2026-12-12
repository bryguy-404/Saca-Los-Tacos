import { initHeroMotion } from './hero-motion';
import { initSchedule } from './service';
import { initCatering } from './catering';

const es = document.documentElement.lang === 'es';
initHeroMotion();
initSchedule();
initCatering();

// Keep the selected section when switching between the two static homepages.
const language = document.querySelector<HTMLAnchorElement>('.languages a');
const otherPage = language?.getAttribute('href') ?? '/';
let category = 'all';
function updateLanguageLink() {
  if (!language) return;
  const sections = ['#food', '#menu', '#catering', '#visit'];
  const active = sections.find(hash => {
    const bounds = document.querySelector(hash)!.getBoundingClientRect();
    return bounds.top <= innerHeight * .5 && bounds.bottom > innerHeight * .5;
  });
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const section = atEnd ? '#visit' : active ?? '';
  const query = section === '#menu' && category !== 'all' ? '?filter=' + category : '';
  language.setAttribute('href', otherPage + query + section);
}
language?.addEventListener('pointerdown', updateLanguageLink);
language?.addEventListener('click', updateLanguageLink);
language?.addEventListener('focus', updateLanguageLink);

const navToggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
const nav = document.querySelector<HTMLElement>('#navigation');
navToggle?.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') !== 'true';
  navToggle.setAttribute('aria-expanded', String(open));
  nav?.classList.toggle('is-open', open);
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navToggle?.setAttribute('aria-expanded', 'false');
  nav.classList.remove('is-open');
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggle?.getAttribute('aria-expanded') === 'true') {
    navToggle.setAttribute('aria-expanded', 'false'); nav?.classList.remove('is-open'); navToggle.focus();
  }
});
const filters = document.querySelector<HTMLElement>('.menu-filters');
const menuItems = Array.from(document.querySelectorAll<HTMLElement>('.menu-item'));
filters?.querySelectorAll<HTMLButtonElement>('button').forEach(button => button.addEventListener('click', () => {
  filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  category = button.dataset.filter ?? 'all';
  menuItems.forEach(item => { item.hidden = category !== 'all' && item.dataset.group !== category; });
  const status = document.querySelector('.menu-status');
  const count = menuItems.filter(item => !item.hidden).length;
  const message = es ? (count === 1 ? 'opción en el menú.' : 'opciones en el menú.')
    : (count === 1 ? 'menu item shown.' : 'menu items shown.');
  if (status) status.textContent = count + ' ' + message;
}));
if (filters) {
  filters.hidden = false;
  const filter = new URLSearchParams(location.search).get('filter');
  Array.from(filters.querySelectorAll('button')).find(button => button.dataset.filter === filter)?.click();
}
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealItems = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
const showAll = () => revealItems.forEach(item => item.classList.remove('will-reveal'));
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.remove('will-reveal'); observer.unobserve(entry.target); }
  }), { threshold: 0.02 });
  revealItems.forEach(item => {
    if (item.getBoundingClientRect().top > window.innerHeight) item.classList.add('will-reveal');
    observer.observe(item);
  });
  motion.addEventListener('change', () => { if (motion.matches) { showAll(); observer.disconnect(); } });
  document.addEventListener('focusin', event => { if (event.target instanceof Element) event.target.closest('.reveal')?.classList.remove('will-reveal'); });
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    const target = link.getAttribute('href');
    if (target && target.length > 1) document.querySelector(target)?.querySelectorAll('.reveal').forEach(item => item.classList.remove('will-reveal'));
  }));
}
