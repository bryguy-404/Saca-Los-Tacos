import type { Locale, Shift } from '../lib/content';
import { dateLabel, money, serviceState, timeLabel } from '../lib/schedule';

export function initSchedule() {
  const visit = document.querySelector<HTMLElement>('#visit')!;
  const shifts: Shift[] = JSON.parse(visit.dataset.shifts!);
  if (!shifts.length) return;
  const lang = document.documentElement.lang as Locale;
  const t = (en: string, es: string) => lang === 'es' ? es : en;
  const hero = document.querySelector<HTMLAnchorElement>('.hero-hours')!;
  const label = hero.querySelector('span')!;
  const times = visit.querySelector<HTMLElement>('.service-times')!;
  const note = visit.querySelector<HTMLElement>('.hours-note')!;
  const special = document.querySelector<HTMLElement>('.special')!;
  const initial = { label: label.textContent, href: hero.href, note: note.textContent };
  const hours = (s: Shift) => timeLabel(s.opens, lang) + ' – ' + timeLabel(s.closes, lang);
  let previous = '';

  function refresh() {
    const {next, today, soldOut, open, upcoming} = serviceState(shifts, new Date());
    const key = [next?.date, today, soldOut, open].join('/');
    if (key === previous) return;
    previous = key;
    times.replaceChildren();
    special.hidden = true;
    hero.classList.toggle('sold-out', soldOut);
    if (!next) {
      hero.href = initial.href;
      hero.target = '_blank';
      label.textContent = initial.label;
      note.textContent = initial.note;
      return;
    }
    hero.href = '#visit';
    hero.removeAttribute('target');
    const sold = today ? t('Sold out today', 'Agotado por hoy') : t('Sold out · ', 'Agotado · ') + dateLabel(next.date, lang, true);
    label.textContent = soldOut ? sold :
      open ? t('Open until ', 'Abierto hasta las ') + timeLabel(next.closes, lang) :
      (today ? t('Today', 'Hoy') : dateLabel(next.date, lang, true)) + ' · ' + hours(next);
    note.textContent = soldOut
      ? t('Thanks, SLT fam! See you next time.', '¡Gracias, familia SLT! Nos vemos a la próxima.')
      : t('Goshen time. We serve until closing or until we sell out.', 'Hora de Goshen. Atendemos hasta el cierre o hasta agotar existencias.');
    for (const shift of upcoming) {
      const row = document.createElement('p');
      const date = document.createElement('time');
      date.dateTime = shift.date;
      date.textContent = dateLabel(shift.date, lang);
      const detail = document.createElement('strong');
      detail.textContent = shift.soldOut ? t('Sold out', 'Agotado') : hours(shift);
      row.append(date, detail);
      times.append(row);
    }

    const offer = upcoming.find(s => !s.soldOut && s.special?.[lang]);
    if (offer) {
      special.querySelector('strong')!.textContent = t('Special · ', 'Especial · ') + dateLabel(offer.date, lang);
      special.querySelector('span')!.textContent = offer.special![lang]!;
      special.querySelector('b')!.textContent = offer.specialPrice == null ? '' : money(offer.specialPrice);
      special.hidden = false;
    }
  }
  refresh();
  window.setInterval(() => { if (!document.hidden) refresh(); }, 30_000);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', refresh);
}
