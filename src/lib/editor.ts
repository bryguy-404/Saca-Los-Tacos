import { z } from 'astro/zod';

// Prices typed on a phone may include a dollar sign. Preserve existing numeric entries.
export const menuPrice = z.preprocess(value => {
  if (typeof value !== 'string') return value;
  const amount = value.trim();
  if (!amount) return undefined;
  return /^\$?\d+(?:\.\d{1,2})?$/.test(amount)
    ? Number(amount.replace('$', '')) : value;
}, z.number().nonnegative().multipleOf(0.01).nullish());

const period = z.enum(['AM', 'PM']).optional();

// The CMS uses separate AM/PM selectors. Keep reading earlier HH:mm records.
function normalizeTime(value: string, period?: 'AM' | 'PM') {
  if (!period) return /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : null;
  const match = /^(0?[1-9]|1[0-2])(?::([0-5]\d))?$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]) % 12 + (period === 'PM' ? 12 : 0);
  return String(hour).padStart(2, '0') + ':' + (match[2] ?? '00');
}

export const serviceShift = z.object({
  date: z.iso.date(),
  opens: z.string(),
  opensPeriod: period,
  closes: z.string(),
  closesPeriod: period,
  soldOut: z.boolean().default(false),
  special: z.object({ en: z.string().trim().nullish(), es: z.string().trim().nullish() }).nullish(),
  specialPrice: menuPrice,
}).refine(s => (s.special?.en && s.special.es) || (!s.special?.en && !s.special?.es && s.specialPrice == null),
  'Enter both translations for a special or clear the special and its price')
  .transform(({ opensPeriod, closesPeriod, ...shift }, ctx) => {
    const opens = normalizeTime(shift.opens, opensPeriod);
    const closes = normalizeTime(shift.closes, closesPeriod);
    if (!opens || !closes) {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid opening and closing time' });
      return z.NEVER;
    }
    return { ...shift, opens, closes };
  }).refine(s => s.opens < s.closes, 'Closing must be after opening on the same date');
