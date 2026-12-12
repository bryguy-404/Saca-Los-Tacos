import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inquiryLink } from '../src/lib/inquiry.ts';

const address = 'events@example.test';

test('both drafts keep the inquiry details and encode the venue as plain text', () => {
  const form = new FormData();
  form.set('date', '2027-01-14');
  form.set('place', 'Salón A & B #2, Goshen');
  form.set('guests', '45');
  for (const [lang, type, label] of [
    ['es', 'Almuerzo de empresa entre semana', 'Número de personas'],
    ['en', 'Private event', 'Guest count'],
  ]) {
    form.set('type', type);
    const link = new URL(inquiryLink(address, lang, form));
    assert.equal(link.protocol, 'mailto:');
    assert.equal(link.pathname, address);
    assert.deepEqual([...link.searchParams.keys()], ['subject', 'body']);
    const text = link.searchParams.get('body');
    for (const expected of [type, '2027-01-14', label + ': 45', 'Salón A & B #2, Goshen']) {
      assert.ok(text.includes(expected));
    }
  }
});

test('the static Spanish email link has prompts without dummy guest details', () => {
  const link = new URL(inquiryLink(address, 'es'));
  assert.match(link.searchParams.get('body'), /Fecha del evento: \r\nNúmero de personas: \r\nLugar del evento: \r\n/);
});
