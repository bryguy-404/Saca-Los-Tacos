import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goshenNow, serviceState, money, timeLabel } from '../src/lib/schedule.ts';

const thursday = { date: '2026-12-10', opens: '17:00', closes: '21:00', soldOut: false,
  special: { en: 'Half torta', es: 'Media torta' }, specialPrice: 7.50 };
const friday = { date: '2026-12-11', opens: '17:15', closes: '23:00', soldOut: false };
const at = iso => serviceState([friday, thursday], new Date(iso));

test('Goshen service starts and ends on the minute, even after UTC midnight', () => {
  assert.equal(at('2026-12-10T21:59Z').open, false);
  assert.equal(at('2026-12-10T22:00Z').open, true);
  assert.equal(at('2026-12-11T01:59Z').next.special.es, 'Media torta');
  const closed = at('2026-12-11T02:00Z');
  assert.equal(closed.next, friday);
  assert.equal(closed.open, false);
  assert.equal(at('2026-12-12T04:00Z').next, undefined);
  assert.equal(goshenNow(new Date('2026-07-01T04:00Z')).time, '00:00');
});

test('sold out takes precedence until local midnight and does not carry over', () => {
  const shifts = [{ ...thursday, soldOut: true }, friday];
  for (const instant of ['2026-12-10T23:00Z', '2026-12-11T04:59Z']) {
    const state = serviceState(shifts, new Date(instant));
    assert.ok(state.soldOut && !state.open);
  }
  const tomorrow = serviceState(shifts, new Date('2026-12-11T05:00Z'));
  assert.equal(tomorrow.soldOut, false);
  assert.equal(tomorrow.next, friday);
});

test('both locales use the same dollar amount and preserve non-hour opening times', () => {
  assert.equal(money(thursday.specialPrice), '$7.50');
  assert.equal(timeLabel(friday.opens, 'en'), '5:15 PM');
  assert.equal(timeLabel(friday.opens, 'es'), '5:15 p. m.');
  assert.equal(timeLabel('12:00', 'es'), '12 p. m.');
});
