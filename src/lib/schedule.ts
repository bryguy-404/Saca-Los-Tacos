import type { Locale, Shift } from './content';

const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Indiana/Indianapolis',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function goshenNow(now: Date) {
  const parts = Object.fromEntries(clock.formatToParts(now).map(p => [p.type, p.value]));
  return { day: [parts.year, parts.month, parts.day].join('-'), time: parts.hour + ':' + parts.minute };
}

export function serviceState(shifts: Shift[], now: Date) {
  const { day, time } = goshenNow(now);
  const upcoming = shifts.filter(s => s.date > day || (s.date === day && (s.soldOut || s.closes > time)))
    .sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];
  const today = next?.date === day;
  const soldOut = next?.soldOut === true;
  const open = today && !soldOut && time >= next.opens;
  return { today, soldOut, open, next, upcoming };
}

export function dateLabel(date: string, lang: Locale, short = false) {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-MX' : 'en-US', {
    timeZone: 'UTC', weekday: short ? 'short' : 'long', month: 'short', day: 'numeric',
  }).format(new Date(date + 'T12:00:00Z'));
}

export function timeLabel(time: string, lang: Locale) {
  const [hour, minute] = time.split(':');
  const n = Number(hour);
  const suffix = lang === 'en' ? (n < 12 ? 'AM' : 'PM') : (n < 12 ? 'a. m.' : 'p. m.');
  return (n % 12 || 12) + (minute === '00' ? '' : ':' + minute) + ' ' + suffix;
}

export const money = (value: number) => '$' + value.toFixed(2);
