// Keep the editable rehearsal outside dist so it can never be part of a Pages upload.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const read = path => readFileSync(path, 'utf8');
const types = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const assets = {};
function page(file) {
  // Embed just the largest version of each photo, not all responsive candidates.
  const html = read(join('dist', file))
    .replace(/<img [^>]+>/g, img => img.replace(/ (?:srcset|sizes)="[^"]*"/g, ''))
    .replace(/<link rel="stylesheet" href="(\/_astro\/[^"]+)">/g, (_, path) => '<style>' + read('dist' + path) + '</style>')
    .replace(/<script type="module" src="(\/_astro\/[^"]+)"><\/script>/g, (_, path) =>
      '<script type="module">' + read('dist' + path) + '</script>');
  for (const [path] of html.matchAll(/\/(?:fonts|images|_astro)\/[^"'()<>\s]+/g)) {
    const type = types[extname(path)];
    if (!type) throw new Error('Unknown asset type for ' + path);
    assets[path] ??= 'data:' + type + ';base64,' + readFileSync('dist' + decodeURIComponent(path)).toString('base64');
  }
  return html;
}

const data = { en: page('index.html'), es: page('es/index.html'), assets };
const payload = JSON.stringify(data).replaceAll('<', '\\u003c');
const shell = read('scripts/owner-preview.html').replace('/* BUILD_DATA */', () => payload);
mkdirSync('review', { recursive: true });
writeFileSync('review/Saca Los Tacos.html', shell);
console.log('Open review/Saca Los Tacos.html to review both languages and try the owner demo.');
