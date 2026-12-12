import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import photos from '../src/data/photos.json' with { type: 'json' };
import { localizePhoto, photoSettings } from '../src/lib/photos.ts';

test('each fixed placement uses a real food photo with bilingual text', () => {
  const content = photoSettings.parse(photos);
  for (const photo of Object.values(content).flat()) {
    assert.ok(existsSync(new URL('../src/assets' + photo.image, import.meta.url)), photo.image);
    const en = localizePhoto(photo, 'en');
    const es = localizePhoto(photo, 'es');
    assert.equal(en.image, es.image);
    assert.equal(en.caption, photo.captionEn);
    assert.equal(es.caption, photo.captionEs);
    assert.equal(en.alt, photo.altEn);
    assert.equal(es.alt, photo.altEs);
  }
});

test('replacing a slideshow photo leaves other uses of the original photo alone', () => {
  const updated = structuredClone(photos);
  updated.slideshow[1].image = '/photos/phone-shot.JPEG';
  updated.slideshow[1].captionEs = 'Un taco nuevo';
  const data = photoSettings.parse(updated);
  assert.equal(localizePhoto(data.slideshow[1], 'es').caption, 'Un taco nuevo');
  assert.equal(localizePhoto(data.slideshow[1], 'en').image, '/photos/phone-shot.JPEG');
  assert.deepEqual(data.menu, photos.menu);
});

test('reject missing slots, incomplete text, unsafe paths and unsupported photo types', () => {
  for (const group of ['slideshow', 'feature', 'menu']) {
    const changed = structuredClone(photos);
    changed[group].pop();
    assert.equal(photoSettings.safeParse(changed).success, false);
  }
  for (const change of [
    { altEn: '  ' }, { altEs: '' }, { captionEn: undefined }, { captionEs: 'a'.repeat(37) },
    { image: 'https://example.com/image.jpg' }, { image: '/photos/../images/logo.jpg' },
    { image: '/photos/example.svg' }, { image: '/images/logo.jpg' },
  ]) {
    const changed = structuredClone(photos);
    Object.assign(changed.feature[0], change);
    assert.equal(photoSettings.safeParse(changed).success, false);
  }
});
