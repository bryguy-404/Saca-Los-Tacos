import { z } from 'astro/zod';
import { menuPrice, serviceShift } from './editor';
import menuData from '../data/menu.json';
import serviceData from '../data/service.json';

const text = z.string().trim().min(1);
const pair = z.object({ en: text, es: text });

export const service = z.object({
  street: text, cityState: text, zip: z.string().regex(/^\d{5}$/),
  shifts: z.array(serviceShift).default([]).refine(
    shifts => new Set(shifts.map(s => s.date)).size === shifts.length,
    'Keep one service entry per date',
  ),
}).parse(serviceData);

export const { items: menu } = z.object({
  items: z.array(z.object({
    group: z.enum(['classics', 'birria', 'drinks']),
    name: pair, description: pair, price: menuPrice,
  })).min(1),
}).parse(menuData);

export type Locale = 'en' | 'es';
export type Shift = z.infer<typeof serviceShift>;
export const phone = '(574) 326-4334';
export const dial = 'tel:+1' + phone.replace(/\D/g, '');
export const email = 'Sacalostacosllc@gmail.com';
export const facebook = 'https://www.facebook.com/sacalostacosllc/';
export const directions = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent([service.street, service.cityState, service.zip].join(' '));
