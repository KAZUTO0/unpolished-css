import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeFile, cp, mkdir } from 'node:fs/promises';
// Keep all documentation routes under /docs/ so relative examples and downloads resolve.
await writeFile(
  'build/index.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Unpolished CSS</title><script>location.replace('./docs/' + location.search + location.hash);</script><meta http-equiv="refresh" content="0;url=./docs/"></head><body><a href="./docs/">Open Unpolished CSS documentation</a></body></html>`,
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
