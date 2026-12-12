import { test } from 'node:test';
import assert from 'node:assert/strict';
import { menuPrice, serviceShift } from '../src/lib/editor.ts';
import { timeLabel } from '../src/lib/schedule.ts';

const example = { date: '2026-12-17', opens: '5:15', opensPeriod: 'PM', closes: '9', closesPeriod: 'PM' };

test('a shared AM/PM schedule displays the correct time in both languages', () => {
  const shift = serviceShift.parse({ ...example, special: { en: 'Half torta', es: 'Media torta' }, specialPrice: '$7.50' });
  assert.equal(shift.opens, '17:15');
  assert.equal(shift.closes, '21:00');
  assert.equal(timeLabel(shift.opens, 'en'), '5:15 PM');
  assert.equal(timeLabel(shift.opens, 'es'), '5:15 p. m.');
  assert.equal(shift.specialPrice, 7.5);
  assert.equal(shift.special.es, 'Media torta');
  assert.equal(shift.soldOut, false);
});

test('noon, midnight and legacy records stay unambiguous', () => {
  const shift = serviceShift.parse({ ...example, opens: '12', opensPeriod: 'AM', closes: '12:00' });
  assert.equal(shift.opens, '00:00');
  assert.equal(shift.closes, '12:00');
  const old = serviceShift.parse({ date: example.date, opens: '17:15', closes: '21:00', soldOut: true });
  assert.equal(old.opens, '17:15');
  assert.equal(old.soldOut, true);
});

test('reject invalid hours, missing translations and prices without specials', () => {
  for (const change of [{ opens: '0' }, { opens: '17:15' }, { opens: '5:60' }, { closes: '4' },
    { special: { en: 'Half torta' } }, { specialPrice: '7.50' }]) {
    assert.equal(serviceShift.safeParse({ ...example, ...change }).success, false);
  }
  assert.equal(serviceShift.safeParse({ ...example, special: { en: '', es: '' }, specialPrice: '' }).success, true);
});

test('allow decimal amounts and blanks while rejecting invalid or fractional cents', () => {
  for (const input of [7.5, '$7.50', '7.50']) assert.equal(menuPrice.parse(input), 7.5);
  assert.equal(menuPrice.parse(''), undefined);
  assert.equal(menuPrice.parse('0'), 0);
  for (const input of ['7.555', 'free', '-4', '3x']) assert.equal(menuPrice.safeParse(input).success, false);
});
