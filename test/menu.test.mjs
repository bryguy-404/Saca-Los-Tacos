import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import menu from '../src/data/menu.json' with { type: 'json' };
import { menuItems } from '../src/lib/editor.ts';

const dish = { group: 'birria', name: { en: 'Dish', es: 'Platillo' }, description: { en: 'Good.', es: 'Rico.' } };
const parse = change => menuItems.safeParse({ items: [{ ...dish, ...change }] });

test('every menu card photo is a real file in the food library', () => {
  for (const item of menuItems.parse(menu).items) {
    if (item.photo) assert.ok(existsSync(new URL('../src/assets' + item.photo, import.meta.url)), item.photo);
  }
});

test('a cleared photo becomes a color card and the crop defaults to the middle', () => {
  for (const photo of ['', null, undefined]) {
    const [item] = parse({ photo, photoFocus: '' }).data.items;
    assert.equal(item.photo, undefined);
    assert.equal(item.photoFocus, 'center');
  }
  assert.equal(parse({ photo: '/photos/new.JPEG', photoFocus: 'bottom' }).data.items[0].photoFocus, 'bottom');
});

test('reject card photos outside the library and unknown crops', () => {
  for (const photo of ['https://example.com/a.jpg', '/photos/../images/logo.jpg', '/images/logo.jpg', '/photos/a.svg']) {
    assert.equal(parse({ photo }).success, false);
  }
  assert.equal(parse({ photoFocus: 'left' }).success, false);
});
