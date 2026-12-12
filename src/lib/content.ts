import { z } from 'astro/zod';
import menuData from '../data/menu.json';
import serviceData from '../data/service.json';

const text = z.string().trim().min(1);
const pair = z.object({ en: text, es: text });
const price = z.number().nonnegative().multipleOf(0.01).nullish();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour time, e.g. 17:00');
const shift = z.object({
  date: z.iso.date(),
  opens: time,
  closes: time,
  soldOut: z.boolean().default(false),
  special: z.object({ en: z.string().trim().optional(), es: z.string().trim().optional() }).nullish(),
  specialPrice: price,
}).refine(s => s.opens < s.closes, 'Closing must be after opening on the same date')
  .refine(s => (s.special?.en && s.special.es) || (!s.special?.en && !s.special?.es && s.specialPrice == null),
    'Enter both translations for a special or clear the special and its price');

export const service = z.object({
  street: text, cityState: text, zip: z.string().regex(/^\d{5}$/),
  shifts: z.array(shift).default([]).refine(
    shifts => new Set(shifts.map(s => s.date)).size === shifts.length,
    'Keep one service entry per date',
  ),
}).parse(serviceData);

export const { items: menu } = z.object({
  items: z.array(z.object({
    group: z.enum(['classics', 'birria', 'drinks']),
    name: pair, description: pair, price,
  })).min(1),
}).parse(menuData);

export type Locale = 'en' | 'es';
export type Shift = z.infer<typeof shift>;
export const phone = '(574) 326-4334';
export const dial = 'tel:+1' + phone.replace(/\D/g, '');
export const email = 'Sacalostacosllc@gmail.com';
export const facebook = 'https://www.facebook.com/sacalostacosllc/';
export const directions = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent([service.street, service.cityState, service.zip].join(' '));
