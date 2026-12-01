import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
const root = resolve(import.meta.dirname, '..');
const tmp = await mkdtemp(join(tmpdir(), 'unpolished-package-'));
try {
  const packed = JSON.parse(
    execFileSync(
      'npm',
      [
        'pack',
        '--ignore-scripts',
        '--json',
        '--cache',
        join(tmp, 'cache'),
        '--pack-destination',
        tmp,
      ],
      { cwd: root, encoding: 'utf8' },
    ),
  );
  const tarball = join(tmp, packed[0].filename);
  await writeFile(join(tmp, 'package.json'), JSON.stringify({ type: 'module', private: true }));
  execFileSync(
    'npm',
    [
      'install',
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--cache',
      join(tmp, 'cache'),
      tarball,
    ],
    { cwd: tmp, encoding: 'utf8' },
  );
  const pkg = JSON.parse(
    await readFile(join(tmp, 'node_modules/unpolished-css/package.json'), 'utf8'),
  );
  const imports = [
    'unpolished-css',
    'unpolished-css/core',
    'unpolished-css/min.css',
    'unpolished-css/tokens.json',
    'unpolished-css/custom-data.json',
  ];
  for (const file of packed[0].files) {
    if (file.path.startsWith('dist/components/') && file.path.endsWith('.css'))
      imports.push('unpolished-css/components/' + file.path.split('/').pop().replace('.css', ''));
    if (file.path.startsWith('dist/themes/') && file.path.endsWith('.css'))
      imports.push('unpolished-css/themes/' + file.path.split('/').pop().replace('.css', ''));
  }
  const check =
    'import { access } from "node:fs/promises"; for (const name of ' +
    JSON.stringify(imports) +
    ') await access(new URL(import.meta.resolve(name))); const api = await import("unpolished-css/js"); if (typeof api.enhance !== "function" || typeof api.toast !== "function") throw new Error("Missing JS API");';
  await writeFile(join(tmp, 'verify.mjs'), check);
  execFileSync(process.execPath, ['verify.mjs'], { cwd: tmp, stdio: 'pipe' });
  const cli = join(tmp, 'node_modules/unpolished-css/packages/cli/index.mjs');
  const starter = join(tmp, 'starter');
  for (const args of [
    ['init', '--dir', starter],
    ['doctor', '--dir', starter],
    ['add', 'buttons', '--dir', starter],
    ['theme', 'pastel', '--dir', starter],
  ])
    execFileSync(process.execPath, [cli, ...args], { cwd: tmp, stdio: 'pipe' });
  let refused = false;
  try {
    execFileSync(process.execPath, [cli, 'init', '--dir', starter], { cwd: tmp, stdio: 'pipe' });
  } catch {
    refused = true;
  }
  if (!refused) throw new Error('CLI overwrote a starter');
  console.log(
    'CLI init, doctor, add, theme and overwrite protection verified from installed tarball.',
  );
  console.log(
    'Installed ' +
      pkg.name +
      '@' +
      pkg.version +
      ' tarball offline; verified ' +
      imports.length +
      ' CSS/data exports, SSR-safe JS, and no runtime dependencies.',
  );
  if (Object.keys(pkg.dependencies ?? {}).length) throw new Error('Unexpected runtime dependency');
} finally {
  await rm(tmp, { recursive: true, force: true });
}
