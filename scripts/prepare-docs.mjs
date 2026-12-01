import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFile, writeFile, cp, mkdir } from 'node:fs/promises';
// Vite retains nested HTML entry paths. Provide the local production-preview entry point.
const html = await readFile('build/docs/index.html', 'utf8');
await writeFile(
  'build/index.html',
  html.replaceAll('../assets/', './assets/').replaceAll('../examples/', './examples/'),
);
await mkdir('build/downloads', { recursive: true });
for (const name of ['unpolished.css', 'unpolished.min.css', 'tokens.json'])
  await cp('dist/' + name, 'build/downloads/' + name);

await cp('QUALITY.md', 'build/downloads/QUALITY.md');
const cache = await mkdtemp(join(tmpdir(), 'unpolished-pack-'));
try {
  execFileSync(
    'npm',
    ['pack', '--ignore-scripts', '--cache', cache, '--pack-destination', 'build/downloads'],
    { stdio: 'pipe' },
  );
} finally {
  await rm(cache, { recursive: true, force: true });
}
