import { execFileSync } from 'node:child_process';
import { accessSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const archive = resolve('saca-los-tacos-cloudflare.zip');
const temporary = `${archive}.${process.pid}.zip`;

for (const file of ['index.html', 'es/index.html', '_headers', 'robots.txt']) {
  accessSync(resolve('dist', file));
}

// Always start fresh so deleted assets disappear from the next upload.
try {
  execFileSync('zip', ['-qrXD', temporary, '.', '-x', '.DS_Store', '*/.DS_Store'], {
    cwd: 'dist',
    stdio: 'inherit',
  });
  renameSync(temporary, archive);
} finally {
  rmSync(temporary, { force: true });
}

console.log(`Cloudflare Pages upload ready at ${archive}`);
